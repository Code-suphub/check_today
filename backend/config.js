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
    console.log('获取环境信息失败，使用开发环境', error);
    return ENV.DEVELOPMENT;
  }
};

// 域名配置
const DOMAINS = {
  [ENV.DEVELOPMENT]: {
    // 开发环境 - 使用IP地址（需要在开发工具中跳过域名校验）
    // BASE_URL: 'http://172.26.23.227:8080',
    // WS_URL: 'ws://172.26.23.227:8080',
    BASE_URL: 'http://mac.camellia.ac.cn:8080',
    WS_URL: 'ws://mac.camellia.ac.cn:8080',
    DESCRIPTION: '开发环境 - 内网IP'
  },
  [ENV.TEST]: {
    // 测试环境 - 可以使用内网穿透或测试域名
    BASE_URL: 'https://mac.camellia.ac.cn:8080',
    WS_URL: 'wss://mac.camellia.ac.cn:8080',
    DESCRIPTION: '测试环境'
  },
  [ENV.PRODUCTION]: {
    // 生产环境 - 正式域名
    BASE_URL: 'https://mac.camellia.ac.cn:8080',
    WS_URL: 'wss://mac.camellia.ac.cn:8080',
    DESCRIPTION: '生产环境'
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
  getTestUrl: (endpoint) => getApiUrl('TEST', endpoint)
};