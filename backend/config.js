/**
 * 后端配置管理
 * 统一管理所有API接口地址和域名配置
 */

// 环境配置
const ENV = {
  DEVELOPMENT: 'development',
  PRODUCTION: 'production',
  TEST: 'test'
};

// 当前环境（可以通过小程序环境自动判断）
const getCurrentEnv = () => {
  // 生产环境部署时，强制使用生产配置
  return ENV.PRODUCTION;
  
  try {
    const accountInfo = wx.getAccountInfoSync();
    const envVersion = accountInfo.miniProgram.envVersion;
    
    switch (envVersion) {
      case 'develop':
        return ENV.DEVELOPMENT;
      case 'trial':
        return ENV.TEST;
      case 'release':
        return ENV.PRODUCTION;
      default:
        return ENV.DEVELOPMENT;
    }
  } catch (error) {
    console.log('获取环境信息失败，使用生产环境', error);
    return ENV.PRODUCTION;  // 生产环境默认
  }
};

// 域名配置
const DOMAINS = {
  [ENV.DEVELOPMENT]: {
    // 开发环境 - 使用域名（需要在开发工具中跳过域名校验）
    BASE_URL: 'https://mac.camellia.ac.cn:8080',
    WS_URL: 'wss://mac.camellia.ac.cn:8080',
    DESCRIPTION: '开发环境 - 使用域名（HTTP）'
  },
  [ENV.TEST]: {
    // 测试环境 - 可以使用内网穿透或测试域名
    BASE_URL: 'https://mac.camellia.ac.cn:8080',
    WS_URL: 'wss://mac.camellia.ac.cn:8080',
    DESCRIPTION: '测试环境'
  },
  [ENV.PRODUCTION]: {
    // 生产环境 - 通过Cloudflare代理，使用标准端口
    BASE_URL: 'https://mac.camellia.ac.cn',
    WS_URL: 'wss://mac.camellia.ac.cn',
    DESCRIPTION: '生产环境 - Cloudflare代理'
  }
};

// API接口路径配置
const API_PATHS = {
  // 认证相关
  AUTH: {
    PASSWORD_LOGIN: '/oauth/password',          // 用户名密码登录
    WECHAT_LOGIN: '/oauth/wx-app',             // 微信小程序登录
    REFRESH_TOKEN: '/oauth/refresh',           // 刷新令牌
    LOGOUT: '/oauth/revoke'                    // 退出登录
  },
  
  // 用户相关
  USER: {
    INFO: '/user/info',                        // 获取用户信息
    REGISTER: '/user/register',                // 用户注册
    PROFILE: '/user/profile',                  // 更新用户资料
    CHANGE_PASSWORD: '/user/password'          // 修改密码
  },
  
  // 密码相关
  PASSWORD: {
    SEND_CODE: '/password/send-code',          // 发送验证码
    RESET: '/password/reset-pwd'               // 重置密码
  },
  
  // 测试相关
  TEST: {
    PING: '/test/ping'                         // 测试连接
  },
  
  // 计算器相关
  CALCULATOR: {
    SALARY: '/api/v1/calculator/salary',                    // 计算薪资
    SAVE_RECORD: '/api/v1/calculator/salary/save',         // 保存薪资记录
    GET_RECORDS: '/api/v1/calculator/salary/records',      // 获取薪资记录
    CITY_RATES: '/api/v1/calculator/city-rates',           // 获取城市费率
    YEAR_SUMMARY: '/api/v1/calculator/salary/year-summary', // 获取年度汇总
    MULTI_YEAR: '/api/v1/calculator/salary/multi-year-comparison', // 多年度对比
    INSURANCE_BREAKDOWN: '/api/v1/calculator/salary/insurance-breakdown', // 五险一金明细
    EXPORT_YEAR: '/api/v1/calculator/salary/export'        // 导出年度数据
  }
};

// 获取当前环境的完整API地址
const getApiUrl = (category, endpoint) => {
  const currentEnv = getCurrentEnv();
  const baseUrl = DOMAINS[currentEnv].BASE_URL;
  const path = API_PATHS[category][endpoint];
  
  if (!path) {
    console.error(`API路径不存在: ${category}.${endpoint}`);
    return null;
  }
  
  return `${baseUrl}${path}`;
};

// 获取当前环境配置
const getCurrentConfig = () => {
  const currentEnv = getCurrentEnv();
  return {
    env: currentEnv,
    config: DOMAINS[currentEnv],
    baseUrl: DOMAINS[currentEnv].BASE_URL
  };
};

// 打印当前配置信息（用于调试）
const logCurrentConfig = () => {
  const config = getCurrentConfig();
  console.log('🔧 当前后端配置:');
  console.log('环境:', config.env);
  console.log('域名:', config.baseUrl);
  console.log('描述:', config.config.DESCRIPTION);
};

// 导出配置
module.exports = {
  ENV,
  DOMAINS,
  API_PATHS,
  getApiUrl,
  getCurrentConfig,
  logCurrentConfig,
  
  // 便捷方法
  getAuthUrl: (endpoint) => getApiUrl('AUTH', endpoint),
  getUserUrl: (endpoint) => getApiUrl('USER', endpoint),
  getPasswordUrl: (endpoint) => getApiUrl('PASSWORD', endpoint),
  getTestUrl: (endpoint) => getApiUrl('TEST', endpoint),
  getCalculatorUrl: (endpoint) => getApiUrl('CALCULATOR', endpoint)
};