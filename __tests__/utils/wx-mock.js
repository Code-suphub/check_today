/**
 * 微信小程序API Mock工具
 * 模拟微信小程序的各种API调用
 */

const mockWxAPI = () => {
  // 创建一个内存存储
  const storage = new Map();
  
  global.mockWx = {
    // 界面API
    showToast: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    showModal: jest.fn((options) => {
      const result = { confirm: true, cancel: false };
      if (options.success) options.success(result);
      if (options.complete) options.complete(result);
    }),
    
    showLoading: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    hideLoading: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    // 存储API
    setStorageSync: jest.fn((key, data) => {
      storage.set(key, data);
      return data;
    }),
    getStorageSync: jest.fn((key) => {
      return storage.get(key) || null;
    }),
    removeStorageSync: jest.fn((key) => {
      storage.delete(key);
      return true;
    }),
    clearStorageSync: jest.fn(() => {
      storage.clear();
      return true;
    }),
    
    setStorage: jest.fn((options) => {
      storage.set(options.key, options.data);
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    getStorage: jest.fn((options) => {
      const data = storage.get(options.key) || null;
      const result = { data };
      if (options.success) options.success(result);
      if (options.complete) options.complete(result);
    }),
    
    // 系统信息API
    getSystemInfoSync: jest.fn(() => ({
      brand: 'iPhone',
      model: 'iPhone 12',
      pixelRatio: 3,
      screenWidth: 375,
      screenHeight: 812,
      windowWidth: 375,
      windowHeight: 812,
      statusBarHeight: 44,
      language: 'zh_CN',
      version: '8.0.5',
      system: 'iOS 15.0',
      platform: 'ios',
      fontSizeSetting: 16,
      SDKVersion: '2.19.4'
    })),
    
    getSystemInfo: jest.fn((options) => {
      const result = {
        brand: 'iPhone',
        model: 'iPhone 12',
        pixelRatio: 3,
        screenWidth: 375,
        screenHeight: 812,
        windowWidth: 375,
        windowHeight: 812,
        statusBarHeight: 44,
        language: 'zh_CN',
        version: '8.0.5',
        system: 'iOS 15.0',
        platform: 'ios',
        fontSizeSetting: 16,
        SDKVersion: '2.19.4'
      };
      if (options.success) options.success(result);
      if (options.complete) options.complete(result);
    }),
    
    // 导航API
    navigateTo: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    navigateBack: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    redirectTo: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    switchTab: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    reLaunch: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    // 下拉刷新API
    stopPullDownRefresh: jest.fn((options) => {
      if (options && options.success) options.success();
      if (options && options.complete) options.complete();
    }),
    
    // 振动API
    vibrateShort: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    vibrateLong: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    // 剪贴板API
    setClipboardData: jest.fn((options) => {
      if (options.success) options.success();
      if (options.complete) options.complete();
    }),
    
    getClipboardData: jest.fn((options) => {
      const result = { data: '' };
      if (options.success) options.success(result);
      if (options.complete) options.complete(result);
    }),
    
    // 网络API
    request: jest.fn((options) => {
      const result = {
        data: {},
        statusCode: 200,
        header: {}
      };
      if (options.success) options.success(result);
      if (options.complete) options.complete(result);
    }),
    
    // 文件API
    getFileSystemManager: jest.fn(() => ({
      writeFileSync: jest.fn(),
      readFileSync: jest.fn(() => ''),
      unlinkSync: jest.fn(),
      mkdirSync: jest.fn(),
      readdirSync: jest.fn(() => [])
    })),
    
    // 更新管理API
    getUpdateManager: jest.fn(() => ({
      onCheckForUpdate: jest.fn(),
      onUpdateReady: jest.fn(),
      onUpdateFailed: jest.fn(),
      applyUpdate: jest.fn()
    })),
    
    // 兼容性API
    canIUse: jest.fn((api) => {
      // 模拟常用API的兼容性
      const supportedAPIs = [
        'getUpdateManager',
        'getSystemInfo',
        'setStorage',
        'getStorage',
        'showToast',
        'showModal',
        'navigateTo',
        'vibrateShort'
      ];
      return supportedAPIs.includes(api);
    })
  };
  
  return global.mockWx;
};

// Export both the function and the instance
module.exports = {
  mockWxAPI,
  mockWx: mockWxAPI()
};