/**
 * API统一请求封装
 * 基于backend/config.js的配置进行API调用
 */

const config = require('./config.js');

/**
 * 统一的API请求方法
 * @param {string} category - API分类 (AUTH, USER, PASSWORD, TEST)
 * @param {string} endpoint - 端点名称
 * @param {Object} options - 请求选项
 * @param {string} options.method - 请求方法 (GET, POST, PUT, DELETE)
 * @param {Object} options.data - 请求数据
 * @param {Object} options.header - 请求头
 * @param {boolean} options.needAuth - 是否需要认证
 * @param {Function} options.success - 成功回调
 * @param {Function} options.fail - 失败回调
 */
const request = (category, endpoint, options = {}) => {
  const url = config.getApiUrl(category, endpoint);
  
  if (!url) {
    console.error('❌ API地址获取失败');
    if (options.fail) {
      options.fail(new Error('API地址配置错误'));
    }
    return;
  }

  // 构建请求头
  let header = {
    'Content-Type': 'application/json',
    ...options.header
  };

  // 如果需要认证，添加token
  if (options.needAuth) {
    const token = wx.getStorageSync('access_token');
    const tokenType = wx.getStorageSync('token_type') || 'Bearer';
    
    if (token) {
      header['Authorization'] = `${tokenType} ${token}`;
      console.log('🔐 设置认证头: Authorization =', `${tokenType} ${token.substring(0, 20)}...`);
    } else {
      console.warn('⚠️ 需要认证但未找到token');
    }
  }

  console.log(`🌐 API请求: ${options.method || 'GET'} ${url}`);
  
  wx.request({
    url: url,
    method: options.method || 'GET',
    data: options.data,
    header: header,
    timeout: options.timeout || 30000, // 支持自定义超时，默认30秒
    success: (res) => {
      console.log(`✅ API响应: ${url}`, res.data);
      
      // 统一处理token过期
      if ((res.data.code === 401 || res.statusCode === 401 || res.statusCode === 403) && options.needAuth) {
        console.log('🔄 Token过期或权限不足，尝试刷新');
        // 这里可以触发token刷新逻辑
        if (typeof getApp === 'function') {
          const app = getApp();
          if (app.refreshTokenAndRetry) {
            app.refreshTokenAndRetry(() => {
              request(category, endpoint, options);
            });
            return;
          }
        }
      }
      
      if (options.success) {
        options.success(res);
      }
    },
    fail: (err) => {
      console.log(`❌ API请求失败: ${url}`, err);
      
      // 处理网络层面的403错误（比如JWT过期）
      if ((err.statusCode === 401 || err.statusCode === 403) && options.needAuth) {
        console.log('🔄 网络层403/401错误，可能是token过期');
        // 这里可以触发token刷新逻辑
        if (typeof getApp === 'function') {
          const app = getApp();
          if (app.refreshTokenAndRetry) {
            app.refreshTokenAndRetry(() => {
              request(category, endpoint, options);
            });
            return;
          }
        }
      }
      
      if (options.fail) {
        options.fail(err);
      }
    }
  });
};

// 认证相关API
const authApi = {
  // 用户名密码登录
  passwordLogin: (data, options = {}) => {
    return request('AUTH', 'PASSWORD_LOGIN', {
      method: 'POST',
      data: data,
      timeout: 45000, // 登录超时45秒
      ...options
    });
  },

  // 微信登录
  wechatLogin: (data, options = {}) => {
    return request('AUTH', 'WECHAT_LOGIN', {
      method: 'POST',
      data: data,
      timeout: 45000, // 微信登录超时45秒
      ...options
    });
  },

  // 刷新令牌
  refreshToken: (options = {}) => {
    return request('AUTH', 'REFRESH_TOKEN', {
      method: 'POST',
      needAuth: true,
      timeout: 30000, // 刷新token超时30秒
      ...options
    });
  },

  // 退出登录
  logout: (options = {}) => {
    return request('AUTH', 'LOGOUT', {
      method: 'DELETE',
      needAuth: true,
      ...options
    });
  }
};

// 用户相关API
const userApi = {
  // 获取用户信息
  getInfo: (options = {}) => {
    return request('USER', 'INFO', {
      method: 'GET',
      needAuth: true,
      timeout: 20000, // 获取用户信息超时20秒
      ...options
    });
  },

  // 用户注册
  register: (data, options = {}) => {
    return request('USER', 'REGISTER', {
      method: 'POST',
      data: data,
      ...options
    });
  },

  // 更新用户资料
  updateProfile: (data, options = {}) => {
    return request('USER', 'PROFILE', {
      method: 'PUT',
      data: data,
      needAuth: true,
      ...options
    });
  },

  // 修改密码
  changePassword: (data, options = {}) => {
    return request('USER', 'CHANGE_PASSWORD', {
      method: 'PUT',
      data: data,
      needAuth: true,
      ...options
    });
  }
};

// 密码相关API
const passwordApi = {
  // 发送验证码
  sendCode: (data, options = {}) => {
    return request('PASSWORD', 'SEND_CODE', {
      method: 'POST',
      data: data,
      ...options
    });
  },

  // 重置密码
  reset: (data, options = {}) => {
    return request('PASSWORD', 'RESET', {
      method: 'POST',
      data: data,
      ...options
    });
  }
};

// 测试相关API
const testApi = {
  // 测试连接
  ping: (options = {}) => {
    return request('TEST', 'PING', {
      method: 'GET',
      ...options
    });
  }
};

module.exports = {
  request,
  authApi,
  userApi,
  passwordApi,
  testApi,
  config
};