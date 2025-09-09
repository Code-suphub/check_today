/**
 * 小程序主入口文件
 * 负责应用的全局配置和生命周期管理
 */

App({
  /**
   * 全局数据
   */
  globalData: {
    userInfo: null,
    systemInfo: null,
    version: '1.0.0',
    configVersion: '1.0.0',
    isFirstLaunch: false
  },

  /**
   * 小程序启动时触发
   * @param {Object} options 启动参数
   */
  onLaunch(options) {
    console.log('小程序启动', options);
    
    // 检查是否首次启动
    const isFirstLaunch = wx.getStorageSync('isFirstLaunch');
    if (isFirstLaunch === null || isFirstLaunch === undefined) {
      this.globalData.isFirstLaunch = true;
      wx.setStorageSync('isFirstLaunch', false);
    }
    
    // 获取系统信息
    this.getSystemInfo().then(systemInfo => {
      this.globalData.systemInfo = systemInfo;
      console.log('系统信息获取成功', systemInfo);
    }).catch(error => {
      console.error('获取系统信息失败', error);
    });
    
    // 检查配置版本
    const configVersion = wx.getStorageSync('configVersion');
    if (configVersion !== this.globalData.configVersion) {
      this.initConfig();
    }
    
    // 检查更新
    this.checkForUpdate();
  },

  /**
   * 小程序显示时触发
   * @param {Object} options 显示参数
   */
  onShow(options) {
    console.log('小程序显示', options);
    
    // 记录显示时间
    this.globalData.lastShowTime = Date.now();
    
    // 处理场景值
    if (options.scene) {
      this.globalData.scene = options.scene;
    }
    
    // 处理分享参数
    if (options.query) {
      this.globalData.shareQuery = options.query;
    }
  },

  /**
   * 小程序隐藏时触发
   */
  onHide() {
    console.log('小程序隐藏');
    
    // 记录隐藏时间
    this.globalData.lastHideTime = Date.now();
    
    // 保存用户数据
    this.saveUserData();
  },

  /**
   * 小程序发生错误时触发
   * @param {String} error 错误信息
   */
  onError(error) {
    console.error('小程序发生错误:', error);
    
    // 过滤掉微信内部日志系统错误
    if (error && (error.toString().includes('miniprogramLog') || 
                  error.toString().includes('wxfile://usr'))) {
      console.log('忽略微信内部系统错误:', error);
      return;
    }
    
    // 记录错误信息
    const errorLog = {
      error: error,
      timestamp: Date.now(),
      systemInfo: this.globalData.systemInfo,
      version: this.globalData.version
    };
    
    // 保存错误日志
    try {
      const errorLogs = wx.getStorageSync('errorLogs') || [];
      errorLogs.push(errorLog);
      
      // 只保留最近10条错误日志
      if (errorLogs.length > 10) {
        errorLogs.splice(0, errorLogs.length - 10);
      }
      
      wx.setStorageSync('errorLogs', errorLogs);
    } catch (e) {
      console.error('保存错误日志失败', e);
    }
  },

  /**
   * 页面不存在时触发
   * @param {Object} res 页面信息
   */
  onPageNotFound(res) {
    console.warn('页面不存在', res);
    
    // 重定向到首页
    wx.redirectTo({
      url: '/pages/index/index'
    });
  },

  /**
   * 获取系统信息
   * @returns {Promise} 系统信息Promise
   */
  getSystemInfo() {
    return new Promise((resolve, reject) => {
      // 使用新的API替代已弃用的wx.getSystemInfo
      try {
        const systemInfo = {
          ...wx.getWindowInfo(),
          ...wx.getDeviceInfo(),
          ...wx.getAppBaseInfo()
        };
        resolve(systemInfo);
      } catch (error) {
        // 如果新API不可用，回退到旧API
        wx.getSystemInfo({
          success: (res) => {
            resolve(res);
          },
          fail: (error) => {
            reject(error);
          }
        });
      }
    });
  },

  /**
   * 检查小程序更新
   */
  checkForUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager();
      
      updateManager.onCheckForUpdate((res) => {
        console.log('检查更新结果', res.hasUpdate);
      });
      
      updateManager.onUpdateReady(() => {
        wx.showModal({
          title: '更新提示',
          content: '新版本已经准备好，是否重启应用？',
          success: (res) => {
            if (res.confirm) {
              updateManager.applyUpdate();
            }
          }
        });
      });
      
      updateManager.onUpdateFailed(() => {
        console.error('更新失败');
        wx.showToast({
          title: '更新失败',
          icon: 'none'
        });
      });
    }
  },

  /**
   * 初始化配置
   */
  initConfig() {
    console.log('初始化配置');
    
    try {
      // 设置默认配置
      const defaultConfig = {
        theme: 'light',
        vibration: true,
        sound: true,
        precision: 10,
        history: true
      };
      
      // 获取现有配置
      const existingConfig = wx.getStorageSync('userConfig') || {};
      
      // 合并配置
      const config = Object.assign({}, defaultConfig, existingConfig);
      
      // 保存配置
      wx.setStorageSync('userConfig', config);
      wx.setStorageSync('configVersion', this.globalData.configVersion);
      
      console.log('配置初始化完成', config);
    } catch (error) {
      console.error('配置初始化失败', error);
    }
  },

  /**
   * 保存用户数据
   */
  saveUserData() {
    try {
      const userData = {
        lastUseTime: Date.now(),
        version: this.globalData.version,
        systemInfo: this.globalData.systemInfo
      };
      
      wx.setStorageSync('userData', userData);
    } catch (error) {
      console.error('保存用户数据失败', error);
    }
  },

  /**
   * 获取用户配置
   * @returns {Object} 用户配置
   */
  getUserConfig() {
    try {
      return wx.getStorageSync('userConfig') || {};
    } catch (error) {
      console.error('获取用户配置失败', error);
      return {};
    }
  },

  /**
   * 设置用户配置
   * @param {Object} config 配置对象
   */
  setUserConfig(config) {
    try {
      const existingConfig = this.getUserConfig();
      const newConfig = Object.assign({}, existingConfig, config);
      wx.setStorageSync('userConfig', newConfig);
      return newConfig;
    } catch (error) {
      console.error('设置用户配置失败', error);
      return null;
    }
  },

  /**
   * 清理缓存数据
   */
  clearCache() {
    try {
      // 清理历史记录
      wx.removeStorageSync('calculationHistory');
      
      // 清理错误日志
      wx.removeStorageSync('errorLogs');
      
      // 清理临时数据
      wx.removeStorageSync('tempData');
      
      console.log('缓存清理完成');
      return true;
    } catch (error) {
      console.error('清理缓存失败', error);
      return false;
    }
  }
});