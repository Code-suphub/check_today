#!/usr/bin/env node
/**
 * 使用测试Token测试所有后端接口
 */

const https = require('https');
const http = require('http');

// 测试Token（与Go服务中定义的一致）
const TEST_TOKEN = 'test-token-for-development-only-do-not-use-in-production';

// 配置
const CONFIG = {
  BASE_URL: 'http://localhost:10001',
  TEST_TOKEN: TEST_TOKEN
};

// 统计
const STATS = {
  total: 0,
  success: 0,
  failed: 0,
  results: []
};

// HTTP请求封装
function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      rejectUnauthorized: false
    };

    const req = client.request(requestOptions, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: jsonData
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: data
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (options.data) {
      req.write(JSON.stringify(options.data));
    }

    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

// 测试接口
async function testEndpoint(category, name, url, options = {}) {
  STATS.total++;
  const index = STATS.total;
  
  console.log(`\n[${index}] 测试: ${name}`);
  console.log(`    URL: ${options.method || 'GET'} ${url}`);
  if (options.needAuth) {
    console.log(`    🔐 使用测试Token认证`);
  }
  
  try {
    const response = await request(url, options);
    
    const isSuccess = options.expectedStatus 
      ? response.statusCode === options.expectedStatus
      : response.statusCode === 200;
    
    if (isSuccess) {
      console.log(`    ✅ 状态码: ${response.statusCode}`);
      
      let dataStr = typeof response.data === 'string' 
        ? response.data 
        : JSON.stringify(response.data, null, 2);
      
      if (dataStr.length > 300) {
        dataStr = dataStr.substring(0, 300) + '...';
      }
      
      console.log(`    响应: ${dataStr}`);
      
      STATS.success++;
      STATS.results.push({
        index,
        category,
        name,
        url,
        status: 'SUCCESS',
        statusCode: response.statusCode,
        data: response.data
      });
      
      return { success: true, response };
    } else {
      console.log(`    ❌ 状态码: ${response.statusCode} (期望: ${options.expectedStatus || 200})`);
      console.log(`    响应: ${JSON.stringify(response.data)}`);
      
      STATS.failed++;
      STATS.results.push({
        index,
        category,
        name,
        url,
        status: 'FAILED',
        statusCode: response.statusCode,
        data: response.data
      });
      
      return { success: false, response };
    }
  } catch (error) {
    console.log(`    ❌ 请求失败: ${error.message}`);
    
    STATS.failed++;
    STATS.results.push({
      index,
      category,
      name,
      url,
      status: 'ERROR',
      error: error.message
    });
    
    return { success: false, error };
  }
}

// 主测试流程
async function runTests() {
  console.log('======================================');
  console.log('🔐 使用测试Token测试所有接口');
  console.log('======================================');
  console.log(`测试Token: ${TEST_TOKEN.substring(0, 30)}...`);
  console.log(`服务地址: ${CONFIG.BASE_URL}\n`);
  
  // ===== 无需认证的接口 =====
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📡 第一部分：公开接口（无需认证）');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  console.log('\n【1. 管理后台】');
  await testEndpoint(
    '管理后台',
    '获取仪表板数据',
    `${CONFIG.BASE_URL}/api/v1/admin/dashboard`
  );
  
  await testEndpoint(
    '管理后台',
    '获取用户列表',
    `${CONFIG.BASE_URL}/api/v1/admin/users?page=1&page_size=10`
  );
  
  console.log('\n【2. 文章系统】');
  await testEndpoint(
    '文章系统',
    '获取文章列表',
    `${CONFIG.BASE_URL}/api/v1/articles?page=1&page_size=10`
  );
  
  console.log('\n【3. 访问统计】');
  await testEndpoint(
    '访问统计',
    '每日访问统计',
    `${CONFIG.BASE_URL}/api/v1/visit/daily/stats?start_date=2025-10-01&end_date=2025-10-13&top_n=5`
  );
  
  console.log('\n【4. 微信登录】');
  await testEndpoint(
    '认证',
    '微信登录（无效code测试）',
    `${CONFIG.BASE_URL}/api/v1/auth/wechat-login`,
    {
      method: 'POST',
      data: { code: 'test_invalid_code' },
      expectedStatus: 500
    }
  );
  
  // ===== 需要认证的接口 =====
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔐 第二部分：需要认证的接口（使用测试Token）');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  const authHeaders = {
    'Authorization': `Bearer ${TEST_TOKEN}`
  };
  
  // 用户接口
  console.log('\n【1. 用户管理】');
  await testEndpoint(
    '用户管理',
    '获取用户信息',
    `${CONFIG.BASE_URL}/api/v1/user/info`,
    {
      method: 'GET',
      headers: authHeaders,
      needAuth: true
    }
  );
  
  await testEndpoint(
    '用户管理',
    '更新用户信息',
    `${CONFIG.BASE_URL}/api/v1/user/info`,
    {
      method: 'PUT',
      headers: authHeaders,
      data: {
        nickname: '更新的测试用户',
        age: 25
      },
      needAuth: true
    }
  );
  
  // 访问统计（需要认证）
  console.log('\n【2. 访问统计（需认证）】');
  await testEndpoint(
    '访问统计',
    '记录访问',
    `${CONFIG.BASE_URL}/api/v1/visit/record`,
    {
      method: 'POST',
      headers: authHeaders,
      data: {
        calculator_id: 'test-calculator',
        page_path: '/pages/test/index'
      },
      needAuth: true
    }
  );
  
  await testEndpoint(
    '访问统计',
    '用户访问统计',
    `${CONFIG.BASE_URL}/api/v1/visit/user/stats?start_date=2025-10-01&end_date=2025-10-13`,
    {
      method: 'GET',
      headers: authHeaders,
      needAuth: true
    }
  );
  
  await testEndpoint(
    '访问统计',
    '计算器访问统计',
    `${CONFIG.BASE_URL}/api/v1/visit/calculator/test-calculator/stats?start_date=2025-10-01`,
    {
      method: 'GET',
      headers: authHeaders,
      needAuth: true
    }
  );
  
  // 月经记录同步
  console.log('\n【3. 月经记录同步】');
  await testEndpoint(
    '月经记录',
    '上传月经记录',
    `${CONFIG.BASE_URL}/api/v1/sync/menstrual/upload`,
    {
      method: 'POST',
      headers: authHeaders,
      data: {
        records: [
          {
            start_date: '2025-10-01',
            end_date: '2025-10-05',
            cycle_length: 28
          }
        ]
      },
      needAuth: true
    }
  );
  
  await testEndpoint(
    '月经记录',
    '获取月经记录',
    `${CONFIG.BASE_URL}/api/v1/sync/menstrual/records?start_date=2025-01-01&end_date=2025-12-31`,
    {
      method: 'GET',
      headers: authHeaders,
      needAuth: true
    }
  );
  
  // 月经周期预测
  console.log('\n【4. 月经周期预测】');
  await testEndpoint(
    '周期预测',
    '预测下次月经',
    `${CONFIG.BASE_URL}/api/v1/prediction/next-period`,
    {
      method: 'POST',
      headers: authHeaders,
      data: {
        cycle_length: 28,
        period_length: 5,
        age: 25
      },
      needAuth: true
    }
  );
  
  await testEndpoint(
    '周期预测',
    '预测排卵期',
    `${CONFIG.BASE_URL}/api/v1/prediction/ovulation`,
    {
      method: 'POST',
      headers: authHeaders,
      data: {
        cycle_length: 28,
        age: 25
      },
      needAuth: true
    }
  );
  
  await testEndpoint(
    '周期预测',
    '获取预测历史',
    `${CONFIG.BASE_URL}/api/v1/prediction/history?page=1&page_size=10`,
    {
      method: 'GET',
      headers: authHeaders,
      needAuth: true
    }
  );
  
  // 薪资计算
  console.log('\n【5. 薪资计算】');
  await testEndpoint(
    '薪资计算',
    '计算薪资',
    `${CONFIG.BASE_URL}/api/v1/calculator/salary`,
    {
      method: 'POST',
      headers: authHeaders,
      data: {
        year: 2025,
        month: 10,
        base_salary: 10000,
        city_code: 'beijing'
      },
      needAuth: true
    }
  );
  
  await testEndpoint(
    '薪资计算',
    '获取薪资记录',
    `${CONFIG.BASE_URL}/api/v1/calculator/salary/records?page=1&page_size=10`,
    {
      method: 'GET',
      headers: authHeaders,
      needAuth: true
    }
  );
  
  // ===== 测试报告 =====
  console.log('\n\n======================================');
  console.log('📊 测试结果汇总');
  console.log('======================================');
  console.log(`总计: ${STATS.total} 个接口`);
  console.log(`✅ 成功: ${STATS.success} 个`);
  console.log(`❌ 失败: ${STATS.failed} 个`);
  console.log(`成功率: ${((STATS.success / STATS.total) * 100).toFixed(2)}%`);
  
  // 分类统计
  console.log('\n【分类统计】');
  const categories = {};
  STATS.results.forEach(r => {
    if (!categories[r.category]) {
      categories[r.category] = { success: 0, failed: 0 };
    }
    if (r.status === 'SUCCESS') {
      categories[r.category].success++;
    } else {
      categories[r.category].failed++;
    }
  });
  
  Object.keys(categories).forEach(cat => {
    const stat = categories[cat];
    const total = stat.success + stat.failed;
    const icon = stat.success === total ? '✅' : '⚠️';
    console.log(`  ${icon} ${cat}: ${stat.success}/${total} 成功`);
  });
  
  // 失败列表
  if (STATS.failed > 0) {
    console.log('\n【失败接口详情】');
    STATS.results
      .filter(r => r.status !== 'SUCCESS')
      .forEach(r => {
        console.log(`  [${r.index}] ${r.name}`);
        console.log(`      URL: ${r.url}`);
        console.log(`      原因: ${r.error || r.data?.message || '状态码不符合预期'}`);
      });
  }
  
  // 测试Token说明
  console.log('\n【测试Token说明】');
  console.log(`  Token值: ${TEST_TOKEN}`);
  console.log(`  用户ID: 999999`);
  console.log(`  OpenID: test-openid-999999`);
  console.log(`  ⚠️  此Token仅用于开发测试，生产环境已禁用`);
  
  console.log('\n【使用方法】');
  console.log('  1. 在HTTP请求头中添加:');
  console.log(`     Authorization: Bearer ${TEST_TOKEN}`);
  console.log('  2. 测试token会自动通过认证，无需真实登录');
  console.log('  3. 所有需要用户ID的操作都会使用测试用户(999999)');
  
  console.log('\n【curl示例】');
  console.log('  # 获取用户信息');
  console.log(`  curl -H "Authorization: Bearer ${TEST_TOKEN}" \\`);
  console.log(`       http://localhost:8000/api/v1/user/info`);
  
  console.log('\n======================================\n');
  
  // 退出码
  process.exit(STATS.failed > 0 ? 1 : 0);
}

// 执行测试
runTests().catch(error => {
  console.error('测试执行出错:', error);
  process.exit(1);
});
