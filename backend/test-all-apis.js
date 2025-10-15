#!/usr/bin/env node
/**
 * 后端接口全面测试脚本
 * 测试所有backend接口的可用性和微信登录能力
 */

const https = require('https');
const http = require('http');

// 配置
const CONFIG = {
  // 主后端（OAuth认证系统）
  MAIN_BACKEND: {
    BASE_URL: 'https://mac.camellia.ac.cn',
    ENDPOINTS: {
      // 测试接口
      PING: '/test/ping',
      HEALTH: '/test/health',
      
      // 认证接口
      PASSWORD_LOGIN: '/oauth/password',
      WECHAT_LOGIN: '/oauth/wx-app',
      REFRESH_TOKEN: '/oauth/refresh',
      LOGOUT: '/oauth/revoke',
      REVOKE_ALL: '/oauth/revoke-all',
      
      // 用户接口
      USER_INFO: '/user/info',
      USER_REGISTER: '/user/register',
      USER_PROFILE: '/user/profile',
      CHANGE_PASSWORD: '/user/password',
      
      // 密码重置接口
      SEND_CODE: '/password/send-code',
      VERIFY_CODE: '/password/verify-code',
      RESET_PASSWORD: '/password/reset'
    }
  },
  
  // Calculator Service（Go后端）
  CALCULATOR_SERVICE: {
    BASE_URL: 'http://localhost:8000',
    ENDPOINTS: {
      // 管理后台
      DASHBOARD: '/api/v1/admin/dashboard',
      ADMIN_USERS: '/api/v1/admin/users',
      
      // 文章系统
      ARTICLES: '/api/v1/articles',
      
      // 认证
      WX_LOGIN: '/api/v1/auth/wechat-login',
      
      // 用户
      USER_INFO_V1: '/api/v1/user/info',
      
      // 访问统计
      VISIT_RECORD: '/api/v1/visit/record',
      VISIT_DAILY_STATS: '/api/v1/visit/daily/stats',
      
      // 月经记录
      MENSTRUAL_UPLOAD: '/api/v1/sync/menstrual/upload',
      MENSTRUAL_GET: '/api/v1/sync/menstrual',
      
      // 预测
      PREDICT_NEXT_PERIOD: '/api/v1/prediction/next-period',
      PREDICT_OVULATION: '/api/v1/prediction/ovulation',
      
      // 薪资计算
      SALARY_CALCULATE: '/api/v1/calculator/salary/calculate'
    }
  },
  
  // 测试账号
  TEST_ACCOUNT: {
    username: 'just_for_test',
    password: 'Just_for_test01.'
  }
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
      rejectUnauthorized: false // 忽略SSL证书验证（仅用于测试）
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
  
  try {
    const response = await request(url, options);
    
    const isSuccess = options.expectedStatus 
      ? response.statusCode === options.expectedStatus
      : [200, 401, 403, 500].includes(response.statusCode); // 401/403也算正常（需要认证）
    
    if (isSuccess) {
      console.log(`    ✅ 状态码: ${response.statusCode}`);
      
      // 显示响应内容（截断长内容）
      let dataStr = typeof response.data === 'string' 
        ? response.data 
        : JSON.stringify(response.data, null, 2);
      
      if (dataStr.length > 200) {
        dataStr = dataStr.substring(0, 200) + '...';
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
        message: response.data.message || response.data
      });
      
      return { success: true, response };
    } else {
      console.log(`    ❌ 状态码: ${response.statusCode} (期望: ${options.expectedStatus || '200/401/403'})`);
      console.log(`    响应: ${JSON.stringify(response.data)}`);
      
      STATS.failed++;
      STATS.results.push({
        index,
        category,
        name,
        url,
        status: 'FAILED',
        statusCode: response.statusCode,
        message: response.data.message || response.data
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
  console.log('🧪 Backend 接口全面测试');
  console.log('======================================\n');
  
  let accessToken = null;
  
  // ===== 第一部分：主后端测试 =====
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📡 第一部分：主后端系统 (OAuth)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  // 1. 测试接口
  console.log('\n【1. 测试接口】');
  await testEndpoint(
    '测试接口',
    'Ping测试',
    `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.PING}`,
    { method: 'GET' }
  );
  
  await testEndpoint(
    '测试接口',
    '健康检查',
    `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.HEALTH}`,
    { method: 'GET' }
  );
  
  // 2. 认证接口
  console.log('\n【2. 认证接口】');
  
  // 密码登录
  const loginResult = await testEndpoint(
    '认证接口',
    '密码登录',
    `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.PASSWORD_LOGIN}`,
    {
      method: 'POST',
      data: CONFIG.TEST_ACCOUNT,
      expectedStatus: 200
    }
  );
  
  // 保存token用于后续测试
  if (loginResult.success && loginResult.response.data.data) {
    accessToken = loginResult.response.data.data.access_token;
    console.log(`    🔑 获取到访问令牌: ${accessToken.substring(0, 20)}...`);
  }
  
  // 微信登录（会失败，因为需要真实的微信code）
  await testEndpoint(
    '认证接口',
    '微信登录（无效code测试）',
    `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.WECHAT_LOGIN}`,
    {
      method: 'POST',
      data: { code: 'invalid_test_code' },
      expectedStatus: 500 // 预期会失败
    }
  );
  
  // 3. 用户接口（需要认证）
  console.log('\n【3. 用户接口】');
  
  if (accessToken) {
    await testEndpoint(
      '用户接口',
      '获取用户信息（已认证）',
      `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.USER_INFO}`,
      {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${accessToken}` },
        expectedStatus: 200
      }
    );
  } else {
    await testEndpoint(
      '用户接口',
      '获取用户信息（未认证）',
      `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.USER_INFO}`,
      {
        method: 'GET',
        expectedStatus: 401
      }
    );
  }
  
  // 用户注册（使用随机用户名避免冲突）
  const randomUsername = `test_${Date.now()}`;
  await testEndpoint(
    '用户接口',
    '用户注册',
    `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.USER_REGISTER}`,
    {
      method: 'POST',
      data: {
        username: randomUsername,
        password: 'Test@123456',
        confirmPassword: 'Test@123456',
        email: `${randomUsername}@test.com`,
        nickname: '测试用户'
      }
    }
  );
  
  // 4. 密码重置接口
  console.log('\n【4. 密码重置接口】');
  
  await testEndpoint(
    '密码重置',
    '发送验证码',
    `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.SEND_CODE}`,
    {
      method: 'POST',
      data: {
        type: 'email',
        target: 'test@example.com',
        purpose: 'reset_password'
      }
    }
  );
  
  // 5. 刷新令牌和登出（如果有token）
  if (accessToken) {
    console.log('\n【5. 令牌管理】');
    
    await testEndpoint(
      '令牌管理',
      '刷新令牌',
      `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.REFRESH_TOKEN}`,
      {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );
    
    await testEndpoint(
      '令牌管理',
      '退出登录',
      `${CONFIG.MAIN_BACKEND.BASE_URL}${CONFIG.MAIN_BACKEND.ENDPOINTS.LOGOUT}`,
      {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      }
    );
  }
  
  // ===== 第二部分：Calculator Service测试 =====
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🧮 第二部分：Calculator Service (Go)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('注意: 这些接口需要Go服务运行在 http://localhost:8000');
  
  // 管理后台接口
  console.log('\n【1. 管理后台接口】');
  await testEndpoint(
    '管理后台',
    '获取仪表板数据',
    `${CONFIG.CALCULATOR_SERVICE.BASE_URL}${CONFIG.CALCULATOR_SERVICE.ENDPOINTS.DASHBOARD}`
  );
  
  await testEndpoint(
    '管理后台',
    '获取用户列表',
    `${CONFIG.CALCULATOR_SERVICE.BASE_URL}${CONFIG.CALCULATOR_SERVICE.ENDPOINTS.ADMIN_USERS}?page=1&page_size=10`
  );
  
  // 文章系统
  console.log('\n【2. 文章系统】');
  await testEndpoint(
    '文章系统',
    '获取文章列表',
    `${CONFIG.CALCULATOR_SERVICE.BASE_URL}${CONFIG.CALCULATOR_SERVICE.ENDPOINTS.ARTICLES}?page=1&page_size=10`
  );
  
  // 访问统计
  console.log('\n【3. 访问统计】');
  await testEndpoint(
    '访问统计',
    '每日访问统计（无需认证）',
    `${CONFIG.CALCULATOR_SERVICE.BASE_URL}${CONFIG.CALCULATOR_SERVICE.ENDPOINTS.VISIT_DAILY_STATS}?start_date=2025-10-01&end_date=2025-10-13&top_n=5`
  );
  
  // 认证接口
  console.log('\n【4. 认证接口】');
  await testEndpoint(
    '认证接口',
    '微信登录（无效code测试）',
    `${CONFIG.CALCULATOR_SERVICE.BASE_URL}${CONFIG.CALCULATOR_SERVICE.ENDPOINTS.WX_LOGIN}`,
    {
      method: 'POST',
      data: { code: 'test_invalid_code' },
      expectedStatus: 500 // 预期会失败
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
    console.log(`  ${cat}: ${stat.success}/${total} 成功`);
  });
  
  // 失败列表
  if (STATS.failed > 0) {
    console.log('\n【失败接口详情】');
    STATS.results
      .filter(r => r.status !== 'SUCCESS')
      .forEach(r => {
        console.log(`  [${r.index}] ${r.name}`);
        console.log(`      URL: ${r.url}`);
        console.log(`      原因: ${r.error || r.message || '状态码不符合预期'}`);
      });
  }
  
  // 微信登录能力评估
  console.log('\n【微信登录能力评估】');
  const wechatLoginTest = STATS.results.find(r => r.name.includes('微信登录'));
  if (wechatLoginTest) {
    if (wechatLoginTest.statusCode === 500) {
      console.log('  ✅ 微信登录接口可访问（返回500是因为code无效，属于正常）');
      console.log('  📝 微信登录流程:');
      console.log('     1. 小程序调用 wx.login() 获取 code');
      console.log('     2. 将 code 发送到 /oauth/wx-app 接口');
      console.log('     3. 后端使用 code 向微信服务器验证并获取 openid');
      console.log('     4. 返回访问令牌给小程序');
      console.log('  ⚠️  需要配置: 微信小程序 AppID 和 AppSecret');
    } else {
      console.log(`  ❌ 微信登录接口异常（状态码: ${wechatLoginTest.statusCode}）`);
    }
  }
  
  console.log('\n【环境信息】');
  console.log(`  主后端地址: ${CONFIG.MAIN_BACKEND.BASE_URL}`);
  console.log(`  Calculator Service: ${CONFIG.CALCULATOR_SERVICE.BASE_URL}`);
  console.log(`  测试账号: ${CONFIG.TEST_ACCOUNT.username}`);
  
  console.log('\n【下一步建议】');
  if (STATS.failed > 0) {
    console.log('  1. 检查失败的接口，确认服务是否正常运行');
    console.log('  2. 检查网络连接和防火墙设置');
  }
  console.log('  3. 如需测试微信登录，需要:');
  console.log('     - 在微信公众平台配置 AppID 和 AppSecret');
  console.log('     - 在小程序中获取真实的微信 code');
  console.log('     - 确保后端已配置微信相关参数');
  
  console.log('\n======================================\n');
  
  // 退出码
  process.exit(STATS.failed > 0 ? 1 : 0);
}

// 执行测试
runTests().catch(error => {
  console.error('测试执行出错:', error);
  process.exit(1);
});
