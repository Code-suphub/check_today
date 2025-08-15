/**
 * 文件名: services/error-handler.js
 * 功能描述: 错误处理和恢复服务，提供全局错误捕获、友好错误提示、自动恢复功能等
 * 创建日期: 2025/7/22
 * 最后修改日期: 2025/7/22
 * 主要依赖: wx API, utils/util.js
 * 关联文件: app.js, services/calculator.js, services/config-manager.js
 */

// 导入工具函数
const util = require('../utils/util.js');

/**
 * 错误类型枚举
 * 用于分类不同类型的错误，便于针对性处理
 */
const ErrorType = {
  // 网络错误
  NETWORK: 'network_error',
  // 计算错误
  CALCULATION: 'calculation_error',
  // 配置错误
  CONFIG: 'config_error',
  // 数据错误
  DATA: 'data_error',
  // 权限错误
  PERMISSION: 'permission_error',
  // 系统错误
  SYSTEM: 'system_error',
  // 未知错误
  UNKNOWN: 'unknown_error'
};

/**
 * 错误严重程度枚举
 * 用于标识错误的严重程度，决定处理策略
 */
const ErrorSeverity = {
  // 轻微错误，不影响主要功能
  LOW: 'low',
  // 中等错误，影响部分功能
  MEDIUM: 'medium',
  // 严重错误，影响核心功能
  HIGH: 'high',
  // 致命错误，应用无法继续运行
  FATAL: 'fatal'
};

/**
 * 错误处理策略枚举
 * 定义不同类型错误的处理策略
 */
const ErrorStrategy = {
  // 忽略错误，仅记录日志
  IGNORE: 'ignore',
  // 重试操作
  RETRY: 'retry',
  // 使用备用方案
  FALLBACK: 'fallback',
  // 重置状态
  RESET: 'reset',
  // 提示用户
  NOTIFY: 'notify',
  // 重启应用
  RESTART: 'restart'
};

/**
 * 错误配置
 * 针对不同类型和严重程度的错误定义处理策略
 */
const ERROR_CONFIG = {
  // 网络错误处理策略
  [ErrorType.NETWORK]: {
    [ErrorSeverity.LOW]: {
      strategy: ErrorStrategy.RETRY,
      maxRetries: 3,
      retryDelay: 1000,
      message: '网络连接不稳定，正在重试...'
    },
    [ErrorSeverity.MEDIUM]: {
      strategy: ErrorStrategy.FALLBACK,
      message: '网络连接失败，正在使用本地数据...'
    },
    [ErrorSeverity.HIGH]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '网络连接异常，请检查网络设置后重试'
    },
    [ErrorSeverity.FATAL]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '无法连接服务器，请稍后重试'
    }
  },  
// 计算错误处理策略
  [ErrorType.CALCULATION]: {
    [ErrorSeverity.LOW]: {
      strategy: ErrorStrategy.IGNORE,
      message: '计算结果可能存在轻微误差'
    },
    [ErrorSeverity.MEDIUM]: {
      strategy: ErrorStrategy.FALLBACK,
      message: '计算过程中出现异常，使用简化模式计算'
    },
    [ErrorSeverity.HIGH]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '无法完成计算，请检查输入参数'
    },
    [ErrorSeverity.FATAL]: {
      strategy: ErrorStrategy.RESET,
      message: '计算引擎异常，已重置计算器'
    }
  },

  // 配置错误处理策略
  [ErrorType.CONFIG]: {
    [ErrorSeverity.LOW]: {
      strategy: ErrorStrategy.FALLBACK,
      message: '使用默认配置继续'
    },
    [ErrorSeverity.MEDIUM]: {
      strategy: ErrorStrategy.FALLBACK,
      message: '配置加载异常，使用备用配置'
    },
    [ErrorSeverity.HIGH]: {
      strategy: ErrorStrategy.RETRY,
      maxRetries: 2,
      retryDelay: 2000,
      message: '配置加载失败，正在重试...'
    },
    [ErrorSeverity.FATAL]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '核心配置损坏，请重新安装应用'
    }
  },

  // 数据错误处理策略
  [ErrorType.DATA]: {
    [ErrorSeverity.LOW]: {
      strategy: ErrorStrategy.IGNORE,
      message: '部分非关键数据异常，不影响使用'
    },
    [ErrorSeverity.MEDIUM]: {
      strategy: ErrorStrategy.FALLBACK,
      message: '数据异常，使用备用数据'
    },
    [ErrorSeverity.HIGH]: {
      strategy: ErrorStrategy.RESET,
      message: '数据严重异常，已重置数据'
    },
    [ErrorSeverity.FATAL]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '核心数据损坏，请重新安装应用'
    }
  },

  // 权限错误处理策略
  [ErrorType.PERMISSION]: {
    [ErrorSeverity.LOW]: {
      strategy: ErrorStrategy.IGNORE,
      message: '部分功能需要额外授权'
    },
    [ErrorSeverity.MEDIUM]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '需要授权才能使用该功能'
    },
    [ErrorSeverity.HIGH]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '权限不足，无法使用该功能'
    },
    [ErrorSeverity.FATAL]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '应用缺少必要权限，请在设置中授权'
    }
  },

  // 系统错误处理策略
  [ErrorType.SYSTEM]: {
    [ErrorSeverity.LOW]: {
      strategy: ErrorStrategy.IGNORE,
      message: '系统资源不足，部分功能可能受限'
    },
    [ErrorSeverity.MEDIUM]: {
      strategy: ErrorStrategy.FALLBACK,
      message: '系统异常，使用低性能模式'
    },
    [ErrorSeverity.HIGH]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '系统错误，请重启应用'
    },
    [ErrorSeverity.FATAL]: {
      strategy: ErrorStrategy.RESTART,
      message: '严重系统错误，正在重启应用'
    }
  },

  // 未知错误处理策略
  [ErrorType.UNKNOWN]: {
    [ErrorSeverity.LOW]: {
      strategy: ErrorStrategy.IGNORE,
      message: '发生轻微异常，不影响使用'
    },
    [ErrorSeverity.MEDIUM]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '应用发生异常，部分功能可能受限'
    },
    [ErrorSeverity.HIGH]: {
      strategy: ErrorStrategy.NOTIFY,
      message: '应用发生严重异常，请重启应用'
    },
    [ErrorSeverity.FATAL]: {
      strategy: ErrorStrategy.RESTART,
      message: '应用崩溃，正在尝试恢复'
    }
  }
};

/**
 * 错误日志结构
 * @typedef {Object} ErrorLog
 * @property {string} id - 错误唯一标识
 * @property {string} type - 错误类型
 * @property {string} severity - 错误严重程度
 * @property {string} message - 错误消息
 * @property {Object} context - 错误上下文
 * @property {string} stack - 错误堆栈
 * @property {number} timestamp - 错误发生时间戳
 * @property {string} page - 错误发生页面
 * @property {string} version - 应用版本
 */

/**
 * 错误处理器类
 * 提供全局错误捕获、处理和恢复功能
 */
class ErrorHandler {
  constructor() {
    // 错误日志存储
    this.errorLogs = [];
    // 最大错误日志数量
    this.maxErrorLogs = 100;
    // 重试计数器
    this.retryCounters = {};
    // 是否已初始化
    this.initialized = false;
    // 错误处理回调
    this.errorHandlers = {};
    // 错误恢复状态
    this.recoveryStatus = {
      inProgress: false,
      lastRecoveryTime: 0,
      recoveryCount: 0
    };
  }

  /**
   * 初始化错误处理器
   * 设置全局错误监听和未捕获异常处理
   */
  init() {
    if (this.initialized) {
      return;
    }

    // 设置全局错误监听
    wx.onError(this.handleGlobalError.bind(this));
    
    // 设置Promise未捕获异常处理
    wx.onUnhandledRejection(this.handleUnhandledRejection.bind(this));
    
    // 设置页面错误监听
    this.setupPageErrorListener();
    
    // 设置网络状态监听
    this.setupNetworkListener();
    
    this.initialized = true;
    console.log('ErrorHandler initialized');
  }

  /**
   * 设置页面错误监听
   * 为每个页面添加错误捕获
   */
  setupPageErrorListener() {
    // 保存原始Page构造函数
    const originalPage = Page;
    
    // 重写Page构造函数，注入错误处理
    Page = (config) => {
      // 保存原始onError回调
      const originalOnError = config.onError || function() {};
      
      // 注入新的onError回调
      config.onError = (error) => {
        // 调用原始onError
        originalOnError.call(this, error);
        // 处理页面错误
        this.handleError({
          type: ErrorType.UNKNOWN,
          severity: ErrorSeverity.MEDIUM,
          message: error.message || '页面发生错误',
          error: error,
          context: {
            page: getCurrentPages().pop().route
          }
        });
      };
      
      // 调用原始Page构造函数
      return originalPage(config);
    };
  }

  /**
   * 设置网络状态监听
   * 监听网络状态变化，处理网络错误
   */
  setupNetworkListener() {
    wx.onNetworkStatusChange((res) => {
      if (!res.isConnected) {
        this.handleError({
          type: ErrorType.NETWORK,
          severity: ErrorSeverity.MEDIUM,
          message: '网络连接已断开',
          context: {
            networkType: res.networkType
          }
        });
      } else {
        // 网络恢复，尝试重新加载失败的资源
        this.recoverFromNetworkError();
      }
    });
  }

  /**
   * 处理全局错误
   * @param {string} error - 错误信息
   */
  handleGlobalError(error) {
    this.handleError({
      type: ErrorType.UNKNOWN,
      severity: ErrorSeverity.HIGH,
      message: error,
      context: {
        global: true
      }
    });
  }

  /**
   * 处理未捕获的Promise异常
   * @param {Object} res - 异常信息
   */
  handleUnhandledRejection(res) {
    this.handleError({
      type: ErrorType.UNKNOWN,
      severity: ErrorSeverity.MEDIUM,
      message: res.reason?.message || '未处理的Promise异常',
      error: res.reason,
      context: {
        promise: true
      }
    });
  }

  /**
   * 处理错误
   * 根据错误类型和严重程度选择处理策略
   * @param {Object} options - 错误处理选项
   * @param {string} options.type - 错误类型
   * @param {string} options.severity - 错误严重程度
   * @param {string} options.message - 错误消息
   * @param {Error} [options.error] - 原始错误对象
   * @param {Object} [options.context] - 错误上下文
   * @param {Function} [options.callback] - 处理完成回调
   */
  handleError(options) {
    // 生成错误日志
    const errorLog = this.createErrorLog(options);
    
    // 记录错误日志
    this.logError(errorLog);
    
    // 获取错误处理配置
    const errorConfig = this.getErrorConfig(options.type, options.severity);
    
    // 如果没有找到配置，使用默认处理策略
    if (!errorConfig) {
      this.notifyUser('应用发生异常，请稍后重试');
      console.error('未找到错误处理配置:', options);
      return;
    }
    
    // 根据策略处理错误
    switch (errorConfig.strategy) {
      case ErrorStrategy.IGNORE:
        // 忽略错误，仅记录日志
        console.log('忽略错误:', errorLog.message);
        break;
        
      case ErrorStrategy.RETRY:
        // 重试操作
        this.retryOperation(errorLog, errorConfig);
        break;
        
      case ErrorStrategy.FALLBACK:
        // 使用备用方案
        this.useFallback(errorLog, errorConfig);
        break;
        
      case ErrorStrategy.RESET:
        // 重置状态
        this.resetState(errorLog, errorConfig);
        break;
        
      case ErrorStrategy.NOTIFY:
        // 提示用户
        this.notifyUser(errorConfig.message || errorLog.message);
        break;
        
      case ErrorStrategy.RESTART:
        // 重启应用
        this.restartApp(errorLog, errorConfig);
        break;
        
      default:
        // 默认提示用户
        this.notifyUser('应用发生异常，请稍后重试');
    }
    
    // 调用回调函数
    if (typeof options.callback === 'function') {
      options.callback(errorLog);
    }
    
    // 调用错误类型对应的处理函数
    if (this.errorHandlers[options.type]) {
      this.errorHandlers[options.type](errorLog, errorConfig);
    }
  }

  /**
   * 创建错误日志
   * @param {Object} options - 错误处理选项
   * @returns {ErrorLog} 错误日志对象
   */
  createErrorLog(options) {
    return {
      id: util.generateUUID(),
      type: options.type || ErrorType.UNKNOWN,
      severity: options.severity || ErrorSeverity.MEDIUM,
      message: options.message || '未知错误',
      context: options.context || {},
      stack: options.error?.stack || '',
      timestamp: Date.now(),
      page: getCurrentPages().length > 0 ? getCurrentPages().pop().route : '',
      version: wx.getSystemInfoSync().version
    };
  }

  /**
   * 记录错误日志
   * @param {ErrorLog} errorLog - 错误日志对象
   */
  logError(errorLog) {
    // 添加到内存日志
    this.errorLogs.unshift(errorLog);
    
    // 限制日志数量
    if (this.errorLogs.length > this.maxErrorLogs) {
      this.errorLogs.pop();
    }
    
    // 输出到控制台
    console.error('[ErrorHandler]', errorLog);
    
    // 存储到本地
    this.saveErrorLogs();
    
    // 严重错误上报到服务器
    if (errorLog.severity === ErrorSeverity.HIGH || 
        errorLog.severity === ErrorSeverity.FATAL) {
      this.reportErrorToServer(errorLog);
    }
  }

  /**
   * 保存错误日志到本地存储
   */
  saveErrorLogs() {
    try {
      wx.setStorageSync('errorLogs', this.errorLogs.slice(0, 20));
    } catch (e) {
      console.error('保存错误日志失败:', e);
    }
  }

  /**
   * 上报错误到服务器
   * @param {ErrorLog} errorLog - 错误日志对象
   */
  reportErrorToServer(errorLog) {
    // 避免敏感信息上传
    const safeLog = { ...errorLog };
    delete safeLog.context.userInfo;
    
    // 上报错误
    wx.request({
      url: 'https://api.example.com/error-report',
      method: 'POST',
      data: safeLog,
      fail: () => {
        // 上报失败，存储到本地，稍后重试
        const pendingReports = wx.getStorageSync('pendingErrorReports') || [];
        pendingReports.push(safeLog);
        wx.setStorageSync('pendingErrorReports', pendingReports.slice(0, 50));
      }
    });
  }

  /**
   * 获取错误处理配置
   * @param {string} type - 错误类型
   * @param {string} severity - 错误严重程度
   * @returns {Object|null} 错误处理配置
   */
  getErrorConfig(type, severity) {
    if (ERROR_CONFIG[type] && ERROR_CONFIG[type][severity]) {
      return ERROR_CONFIG[type][severity];
    }
    
    // 如果找不到特定配置，尝试使用未知错误的配置
    if (ERROR_CONFIG[ErrorType.UNKNOWN] && ERROR_CONFIG[ErrorType.UNKNOWN][severity]) {
      return ERROR_CONFIG[ErrorType.UNKNOWN][severity];
    }
    
    return null;
  }

  /**
   * 重试操作
   * @param {ErrorLog} errorLog - 错误日志对象
   * @param {Object} config - 错误处理配置
   */
  retryOperation(errorLog, config) {
    const retryKey = `${errorLog.type}_${errorLog.context.operation || 'unknown'}`;
    
    // 初始化重试计数器
    if (!this.retryCounters[retryKey]) {
      this.retryCounters[retryKey] = 0;
    }
    
    // 检查是否超过最大重试次数
    if (this.retryCounters[retryKey] >= (config.maxRetries || 3)) {
      // 重试失败，使用备用策略
      this.notifyUser('操作失败，请稍后重试');
      // 重置重试计数器
      delete this.retryCounters[retryKey];
      return;
    }
    
    // 增加重试计数
    this.retryCounters[retryKey]++;
    
    // 显示重试消息
    if (config.message) {
      this.notifyUser(config.message);
    }
    
    // 延迟重试
    setTimeout(() => {
      // 执行重试操作
      if (errorLog.context.retry && typeof errorLog.context.retry === 'function') {
        errorLog.context.retry();
      } else {
        console.warn('未提供重试函数:', errorLog);
      }
    }, config.retryDelay || 1000);
  }

  /**
   * 使用备用方案
   * @param {ErrorLog} errorLog - 错误日志对象
   * @param {Object} config - 错误处理配置
   */
  useFallback(errorLog, config) {
    // 显示备用方案消息
    if (config.message) {
      this.notifyUser(config.message);
    }
    
    // 执行备用方案
    if (errorLog.context.fallback && typeof errorLog.context.fallback === 'function') {
      errorLog.context.fallback();
    } else {
      console.warn('未提供备用方案:', errorLog);
    }
  }

  /**
   * 重置状态
   * @param {ErrorLog} errorLog - 错误日志对象
   * @param {Object} config - 错误处理配置
   */
  resetState(errorLog, config) {
    // 显示重置消息
    if (config.message) {
      this.notifyUser(config.message);
    }
    
    // 执行重置操作
    if (errorLog.context.reset && typeof errorLog.context.reset === 'function') {
      errorLog.context.reset();
    } else {
      // 默认重置操作
      this.performDefaultReset(errorLog.type);
    }
  }

  /**
   * 执行默认重置操作
   * @param {string} errorType - 错误类型
   */
  performDefaultReset(errorType) {
    switch (errorType) {
      case ErrorType.CALCULATION:
        // 重置计算器状态
        try {
          const calculator = require('./calculator.js');
          calculator.resetState();
        } catch (e) {
          console.error('重置计算器状态失败:', e);
        }
        break;
        
      case ErrorType.CONFIG:
        // 重置配置
        try {
          const configManager = require('./config-manager.js');
          configManager.resetToDefault();
        } catch (e) {
          console.error('重置配置失败:', e);
        }
        break;
        
      case ErrorType.DATA:
        // 清除本地缓存数据
        try {
          wx.clearStorageSync();
        } catch (e) {
          console.error('清除本地缓存失败:', e);
        }
        break;
        
      default:
        // 默认只清除错误相关的存储
        try {
          wx.removeStorageSync('errorLogs');
          wx.removeStorageSync('pendingErrorReports');
        } catch (e) {
          console.error('清除错误日志失败:', e);
        }
    }
  }

  /**
   * 提示用户
   * @param {string} message - 提示消息
   */
  notifyUser(message) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 3000
    });
  }

  /**
   * 重启应用
   * @param {ErrorLog} errorLog - 错误日志对象
   * @param {Object} config - 错误处理配置
   */
  restartApp(errorLog, config) {
    // 显示重启消息
    if (config.message) {
      this.notifyUser(config.message);
    }
    
    // 保存必要的状态
    this.saveAppState();
    
    // 延迟重启，给用户时间看到提示
    setTimeout(() => {
      // 重启小程序
      wx.reLaunch({
        url: '/pages/index/index',
        fail: (error) => {
          console.error('重启应用失败:', error);
          // 如果重启失败，提示用户手动重启
          wx.showModal({
            title: '应用异常',
            content: '请关闭并重新打开应用',
            showCancel: false
          });
        }
      });
    }, 1500);
  }

  /**
   * 保存应用状态
   * 在重启前保存必要的状态信息
   */
  saveAppState() {
    try {
      // 获取当前页面路径和参数
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      
      if (currentPage) {
        const appState = {
          path: currentPage.route,
          options: currentPage.options,
          timestamp: Date.now()
        };
        
        // 保存到本地存储
        wx.setStorageSync('appState', appState);
      }
    } catch (e) {
      console.error('保存应用状态失败:', e);
    }
  }

  /**
   * 从网络错误中恢复
   * 网络恢复后重新加载失败的资源
   */
  recoverFromNetworkError() {
    // 避免重复恢复
    if (this.recoveryStatus.inProgress) {
      return;
    }
    
    // 设置恢复状态
    this.recoveryStatus.inProgress = true;
    this.recoveryStatus.lastRecoveryTime = Date.now();
    this.recoveryStatus.recoveryCount++;
    
    // 通知用户
    this.notifyUser('网络已恢复，正在更新数据...');
    
    // 重新加载配置
    try {
      const configManager = require('./config-manager.js');
      configManager.refreshConfig();
    } catch (e) {
      console.error('重新加载配置失败:', e);
    }
    
    // 重新加载失败的请求
    this.retryPendingRequests();
    
    // 上报之前失败的错误报告
    this.retryErrorReports();
    
    // 恢复完成
    setTimeout(() => {
      this.recoveryStatus.inProgress = false;
    }, 5000);
  }

  /**
   * 重试待处理的请求
   */
  retryPendingRequests() {
    try {
      // 获取待处理的请求
      const pendingRequests = wx.getStorageSync('pendingRequests') || [];
      
      if (pendingRequests.length === 0) {
        return;
      }
      
      // 清空待处理请求
      wx.setStorageSync('pendingRequests', []);
      
      // 重试每个请求
      pendingRequests.forEach(request => {
        wx.request({
          ...request,
          fail: (error) => {
            console.error('重试请求失败:', error);
            // 失败的请求重新加入队列
            const updatedPendingRequests = wx.getStorageSync('pendingRequests') || [];
            updatedPendingRequests.push(request);
            wx.setStorageSync('pendingRequests', updatedPendingRequests.slice(0, 50));
          }
        });
      });
    } catch (e) {
      console.error('重试待处理请求失败:', e);
    }
  }

  /**
   * 重试错误报告
   */
  retryErrorReports() {
    try {
      // 获取待处理的错误报告
      const pendingReports = wx.getStorageSync('pendingErrorReports') || [];
      
      if (pendingReports.length === 0) {
        return;
      }
      
      // 清空待处理报告
      wx.setStorageSync('pendingErrorReports', []);
      
      // 批量上报错误
      wx.request({
        url: 'https://api.example.com/error-reports/batch',
        method: 'POST',
        data: { reports: pendingReports },
        fail: (error) => {
          console.error('重试错误报告失败:', error);
          // 失败的报告重新加入队列
          wx.setStorageSync('pendingErrorReports', pendingReports.slice(0, 50));
        }
      });
    } catch (e) {
      console.error('重试错误报告失败:', e);
    }
  }

  /**
   * 注册错误处理回调
   * @param {string} errorType - 错误类型
   * @param {Function} handler - 处理函数
   */
  registerErrorHandler(errorType, handler) {
    if (typeof handler === 'function') {
      this.errorHandlers[errorType] = handler;
    }
  }

  /**
   * 获取错误日志
   * @param {number} [limit=10] - 返回的日志数量限制
   * @returns {Array<ErrorLog>} 错误日志数组
   */
  getErrorLogs(limit = 10) {
    return this.errorLogs.slice(0, limit);
  }

  /**
   * 清除错误日志
   */
  clearErrorLogs() {
    this.errorLogs = [];
    wx.removeStorageSync('errorLogs');
    wx.removeStorageSync('pendingErrorReports');
  }
}

// 创建单例实例
const errorHandler = new ErrorHandler();

module.exports = {
  ErrorType,
  ErrorSeverity,
  ErrorStrategy,
  errorHandler
};