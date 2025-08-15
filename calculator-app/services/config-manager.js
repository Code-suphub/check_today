/**
 * 文件名: services/config-manager.js
 * 文件功能描述: 配置文件管理系统，负责配置文件的加载、版本控制和更新
 * 创建日期: 2025/7/22
 * 最后修改日期: 2025/7/22
 * 主要依赖: app.js
 * 关联文件: /config/* 目录下的所有配置文件
 */

// 获取应用实例
let app;
try {
  app = (typeof global !== 'undefined' && global.getApp) ? global.getApp() : null;
} catch (e) {
  app = null;
}

if (!app) {
  app = {
    getUserInfo: function() {
      return {
        settings: {},
        version: '1.0.0'
      };
    }
  };
}

/**
 * 配置文件管理系统
 * 
 * 本模块负责管理小程序的所有配置文件的加载、缓存和更新管理。
 * 
 * 主要功能：
 * 1. 配置文件加载机制
 * 2. 配置文件缓存管理
 * 3. 配置文件版本管理
 * 4. 配置文件更新策略
 * 5. 配置文件依赖关系处理
 * 6. 错误处理和降级机制
 * 
 * 使用方法：
 * const configManager = require('./services/config-manager.js');
 * const taxConfig = await configManager.getConfig('tax.personalIncomeTax');
 */

/**
 * 配置文件管理器
 */
const configManager = {
  /**
   * 配置文件缓存
   * 用于存储已加载的配置文件，避免重复加载
   * @private
   */
  _configCache: {},

  /**
   * 配置文件依赖关系图
   * 用于管理配置文件之间的依赖关系，确保按正确顺序加载
   * @private
   */
  _dependencyGraph: {},

  /**
   * 初始化配置管理系统
   * @returns {Promise<void>}
   */
  init: async function() {
    console.log('初始化配置管理系统');
    
    // 加载核心配置
    await this.loadCoreConfig();
    
    // 检查配置更新
    await this.checkConfigUpdates();
    
    console.log('配置管理系统初始化完成');
  },

  /**
   * 加载核心配置
   * 加载核心配置文件，这些文件是应用启动必需的
   * @returns {Promise<void>}
   */
  loadCoreConfig: async function() {
    try {
      // 加载核心配置文件列表
      const coreConfigs = [
        'tax.personalIncomeTax',
        'finance.mortgage',
        'insurance.socialInsurance'
      ];
      
      // 并行加载核心配置
      await Promise.all(coreConfigs.map(configPath => this.getConfig(configPath)));
      
      console.log('核心配置加载完成');
    } catch (error) {
      console.error('加载核心配置失败', error);
      // 使用默认配置
      this._loadDefaultConfig();
    }
  },

  /**
   * 加载默认配置
   * 当无法加载配置文件时，使用内置的默认配置
   * @private
   */
  _loadDefaultConfig: function() {
    console.warn('使用默认配置');
    
    // 设置默认配置
    this._configCache['tax.personalIncomeTax'] = {
      version: '1.0.0',
      data: {
        deductions: {
          basic: 5000
        },
        brackets: [
          { rate: 0.03, quick: 0, min: 0, max: 36000 },
          { rate: 0.1, quick: 2520, min: 36000, max: 144000 },
          { rate: 0.2, quick: 16920, min: 144000, max: 300000 },
          { rate: 0.25, quick: 31920, min: 300000, max: 420000 },
          { rate: 0.3, quick: 52920, min: 420000, max: 660000 },
          { rate: 0.35, quick: 85920, min: 660000, max: 960000 },
          { rate: 0.45, quick: 181920, min: 960000, max: Infinity }
        ]
      }
    };
  },

  /**
   * 检查配置更新
   * 检查服务器是否有新版本的配置文件
   * @returns {Promise<void>}
   */
  checkConfigUpdates: async function() {
    try {
      // 获取系统信息
      const systemInfo = {};
      
      // 检查网络状态
      if (!this._isNetworkAvailable()) {
        console.log('网络不可用，跳过配置更新检查');
        return;
      }
      
      // 获取当前配置版本
      const currentVersion = this.getConfigVersion();
      
      // 模拟请求服务器检查更新
      console.log('检查配置更新');
      
      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟有新版本
      const hasUpdate = Math.random() > 0.7;
      
      if (hasUpdate) {
        console.log('发现新版本配置，开始更新');
        await this._updateConfigs();
      } else {
        console.log('配置已是最新版本');
      }
    } catch (error) {
      console.error('检查配置更新失败', error);
    }
  },

  /**
   * 更新配置
   * 从服务器下载并更新配置文件
   * @private
   * @returns {Promise<void>}
   */
  _updateConfigs: async function() {
    try {
      // 模拟下载配置文件
      console.log('下载配置文件');
      
      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟更新成功
      console.log('配置文件更新成功');
      
      // 清除缓存，强制重新加载
      this._clearCache();
    } catch (error) {
      console.error('更新配置文件失败', error);
      throw error;
    }
  },

  /**
   * 检查网络是否可用
   * @private
   * @returns {boolean} 网络是否可用
   */
  _isNetworkAvailable: function() {
    // 模拟网络检查
    // 实际应用中应该使用wx.getNetworkType API
    return true;
  },

  /**
   * 获取配置
   * 根据配置路径获取配置数据，支持点号分隔的路径
   * @param {string} path - 配置路径，如'tax.personalIncomeTax'
   * @returns {Promise<Object>} 配置数据
   */
  getConfig: async function(path) {
    try {
      // 检查缓存
      if (this._configCache[path]) {
        console.log(`使用缓存的配置: ${path}`);
        return this._configCache[path].data;
      }
      
      console.log(`加载配置: ${path}`);
      
      // 解析路径
      const configType = path.split('.')[0];
      
      // 构建文件路径
      const filePath = `/config/${path.replace(/\\./g, '/')}.json`;
      
      // 加载配置文件
      // 实际应用中应该使用wx.request或wx.getFileSystemManager
      // 这里使用模拟数据加载
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          try {
            // 获取模拟配置数据
            const configData = this._getMockConfig(path);
            
            // 缓存配置
            this._configCache[path] = {
              version: configData.version,
              timestamp: Date.now(),
              data: configData.data
            };
            
            resolve(configData.data);
          } catch (error) {
            reject(error);
          }
        }, 100);
      });
    } catch (error) {
      console.error(`加载配置失败: ${path}`, error);
      throw error;
    }
  },

  /**
   * 获取模拟配置
   * 用于测试环境
   * @private
   * @param {string} path - 配置路径
   * @returns {Object} 模拟配置数据
   */
  _getMockConfig: function(path) {
    // 根据路径返回不同的模拟数据
    switch(path) {
      case 'tax.personalIncomeTax':
        return {
          version: '1.0.0',
          data: {
            deductions: {
              basic: 5000
            },
            brackets: [
              { rate: 0.03, quick: 0, min: 0, max: 36000 },
              { rate: 0.1, quick: 2520, min: 36000, max: 144000 },
              { rate: 0.2, quick: 16920, min: 144000, max: 300000 },
              { rate: 0.25, quick: 31920, min: 300000, max: 420000 },
              { rate: 0.3, quick: 52920, min: 420000, max: 660000 },
              { rate: 0.35, quick: 85920, min: 660000, max: 960000 },
              { rate: 0.45, quick: 181920, min: 960000, max: Infinity }
            ]
          }
        };
      
      case 'finance.mortgage':
        return {
          version: '1.0.0',
          data: {
            rates: {
              commercial: {
                lt5y: 4.75,
                gt5y: 4.9
              },
              providentFund: {
                lt5y: 2.75,
                gt5y: 3.25
              }
            }
          }
        };
      
      case 'insurance.socialInsurance':
        return {
          version: '1.0.0',
          data: {
            pension: {
              employee: 0.08,
              employer: 0.16
            },
            medical: {
              employee: 0.02,
              employer: 0.1
            },
            unemployment: {
              employee: 0.005,
              employer: 0.015
            },
            workInjury: {
              employee: 0,
              employer: 0.005
            },
            maternity: {
              employee: 0,
              employer: 0.01
            }
          }
        };
      
      default:
        // 返回空配置
        return {
          version: '1.0.0',
          data: {}
        };
    }
  },

  /**
   * 获取同步配置
   * 同步获取配置数据，仅当配置已缓存时有效
   * @param {string} path - 配置路径
   * @returns {Object|null} 配置数据，未缓存时返回null
   */
  getConfigSync: function(path) {
    // 检查缓存
    if (this._configCache[path]) {
      return this._configCache[path].data;
    }
    
    // 未缓存时返回null
    return null;
  },

  /**
   * 预加载配置
   * 预先加载指定的配置文件，提高后续访问速度
   * @param {Array<string>} paths - 配置路径数组
   * @returns {Promise<void>}
   */
  preloadConfigs: async function(paths) {
    try {
      console.log(`预加载配置: ${paths.join(', ')}`);
      
      // 并行加载所有配置
      await Promise.all(paths.map(path => this.getConfig(path)));
      
      console.log('预加载配置完成');
    } catch (error) {
      console.error('预加载配置失败', error);
      throw error;
    }
  },

  /**
   * 清除缓存
   * 清除所有缓存的配置数据
   * @private
   */
  _clearCache: function() {
    console.log('清除配置缓存');
    this._configCache = {};
  },

  /**
   * 清除本地存储
   * 清除本地存储中的所有配置数据
   */
  clearLocalStorage: function() {
    try {
      // 实际应用中应该使用wx.clearStorageSync
      console.log('清除本地存储');
    } catch (e) {
      console.error('清除本地存储失败', e);
    }
  },

  /**
   * 获取配置版本
   * 返回当前配置的版本控制信息
   * 
   * @returns {String} 配置版本号
   */
  getConfigVersion: function() {
    // 简单返回时间戳作为版本号
    // 实际应用中应该实现更复杂的版本管理机制
    return new Date().getTime().toString();
  },

  /**
   * 设置配置
   * @param {string} path - 配置路径
   * @param {Object} data - 配置数据
   * @returns {Promise<void>}
   */
  setConfig: async function(path, data) {
    try {
      console.log(`设置配置: ${path}`);
      this._configCache[path] = {
        version: '1.0.0',
        timestamp: Date.now(),
        data: data
      };
      console.log(`配置设置成功: ${path}`);
    } catch (error) {
      console.error(`设置配置失败: ${path}`, error);
      throw error;
    }
  },

  /**
   * 获取所有计算器
   * 返回所有可用的计算器列表，用于搜索功能
   * 
   * @returns {Array<Object>} 计算器列表
   */
  getAllCalculators: function() {
    // 模拟数据，实际应用中应该从配置文件加载
    // 这里返回一个包含所有计算器信息的数组
    return [
      {
        id: 'personalIncomeTax',
        name: '个人所得税计算器',
        description: '计算个人所得税和税后收入',
        category: 'tax',
        categoryName: '税务',
        icon: '/assets/icons/tax.png',
        pagePath: '/pages/calculators/tax/personal-income-tax/index'
      },
      {
        id: 'mortgageLoan',
        name: '房贷计算器',
        description: '计算房贷月供和总利息',
        category: 'finance',
        categoryName: '金融',
        icon: '/assets/icons/mortgage.png',
        pagePath: '/pages/calculators/finance/mortgage/index'
      },
      {
        id: 'depositInterest',
        name: '存款利息计算器',
        description: '计算存款利息收益',
        category: 'finance',
        categoryName: '金融',
        icon: '/assets/icons/deposit.png',
        pagePath: '/pages/calculators/finance/deposit/index'
      },
      {
        id: 'socialInsurance',
        name: '社保计算器',
        description: '计算社保缴纳金额',
        category: 'insurance',
        categoryName: '保险',
        icon: '/assets/icons/insurance.png',
        pagePath: '/pages/calculators/insurance/social-insurance/index'
      },
      {
        id: 'electricityFee',
        name: '电费计算器',
        description: '计算电费金额',
        category: 'life',
        categoryName: '生活',
        icon: '/assets/icons/electricity.png',
        pagePath: '/pages/calculators/life/electricity/index'
      },
      {
        id: 'baseConverter',
        name: '进制转换器',
        description: '在不同进制间转换数字',
        category: 'tools',
        categoryName: '数学工具',
        icon: '/assets/icons/tools.png',
        pagePath: '/pages/calculators/tools/base-converter/index'
      }
    ];
  },

  /**
   * 设置配置
   * @param {string} path - 配置路径
   * @param {Object} data - 配置数据
   * @returns {Promise<void>}
   */
  setConfig: async function(path, data) {
    try {
      console.log(`设置配置: ${path}`);
      this._configCache[path] = {
        version: '1.0.0',
        timestamp: Date.now(),
        data: data
      };
      console.log(`配置设置成功: ${path}`);
    } catch (error) {
      console.error(`设置配置失败: ${path}`, error);
      throw error;
    }
  }
,

  /**
   * 设置配置
   * @param {string} path - 配置路径
   * @param {Object} data - 配置数据
   * @returns {Promise<void>}
   */
  setConfig: async function(path, data) {
    try {
      console.log(`设置配置: ${path}`);
      this._configCache[path] = {
        version: '1.0.0',
        timestamp: Date.now(),
        data: data
      };
      console.log(`配置设置成功: ${path}`);
    } catch (error) {
      console.error(`设置配置失败: ${path}`, error);
      throw error;
    }
  }
};

module.exports = configManager;