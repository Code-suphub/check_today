/**
 * app.js启动流程测试 - 独立版本
 * 测试小程序启动流程和全局数据初始化
 * 不使用全局setup，避免冲突
 */

describe('app.js启动流程测试 - 独立版本', () => {
  let mockApp;
  let originalApp;
  let originalWx;
  
  beforeAll(() => {
    // 保存原始的全局变量
    originalApp = global.App;
    originalWx = global.wx;
  });
  
  afterAll(() => {
    // 恢复原始的全局变量
    if (originalApp) global.App = originalApp;
    if (originalWx) global.wx = originalWx;
  });
  
  afterEach(() => {
    // 清除require缓存
    const appPath = require.resolve('../../app.js');
    delete require.cache[appPath];
    
    // 重置Mock
    jest.resetAllMocks();
  });
  
  beforeEach(() => {
    // 清除所有Mock
    jest.clearAllMocks();
    
    // 清除require缓存 - 在设置Mock之前清除
    const appPath = require.resolve('../../app.js');
    delete require.cache[appPath];
    
    // 设置Mock
    mockApp = jest.fn();
    global.App = mockApp;
    
    // 设置wx API Mock
    global.wx = {
      getStorageSync: jest.fn(() => null),
      setStorageSync: jest.fn(),
      removeStorageSync: jest.fn(),
      getSystemInfo: jest.fn((options) => {
        if (options.success) {
          options.success({
            brand: 'iPhone',
            model: 'iPhone 12',
            system: 'iOS 15.0'
          });
        }
      }),
      getUpdateManager: jest.fn(() => ({
        onCheckForUpdate: jest.fn(),
        onUpdateReady: jest.fn(),
        onUpdateFailed: jest.fn(),
        applyUpdate: jest.fn()
      })),
      canIUse: jest.fn(() => true),
      showModal: jest.fn(),
      showToast: jest.fn()
    };
  });
  
  test('app.js文件应该能够正常加载', () => {
    expect(() => {
      require('../../app.js');
    }).not.toThrow();
  });
  
  test('应该调用App()函数注册小程序', () => {
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    expect(mockApp).toHaveBeenCalledWith(expect.any(Object));
  });
  
  test('App配置应该包含必要的生命周期方法', () => {
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    expect(appConfig).toHaveProperty('onLaunch');
    expect(appConfig).toHaveProperty('onShow');
    expect(appConfig).toHaveProperty('onHide');
    expect(appConfig).toHaveProperty('onError');
    
    expect(typeof appConfig.onLaunch).toBe('function');
    expect(typeof appConfig.onShow).toBe('function');
    expect(typeof appConfig.onHide).toBe('function');
    expect(typeof appConfig.onError).toBe('function');
  });
  
  test('应该包含globalData全局数据', () => {
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    expect(appConfig).toHaveProperty('globalData');
    expect(typeof appConfig.globalData).toBe('object');
  });
  
  test('globalData应该包含必要的初始数据', () => {
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    const { globalData } = appConfig;
    
    // 用户信息
    expect(globalData).toHaveProperty('userInfo');
    expect(globalData.userInfo).toBeNull();
    
    // 系统信息
    expect(globalData).toHaveProperty('systemInfo');
    expect(globalData.systemInfo).toBeNull();
    
    // 版本信息
    expect(globalData).toHaveProperty('version');
    expect(typeof globalData.version).toBe('string');
    
    // 配置数据版本
    expect(globalData).toHaveProperty('configVersion');
    expect(typeof globalData.configVersion).toBe('string');
    
    // 是否首次启动
    expect(globalData).toHaveProperty('isFirstLaunch');
    expect(typeof globalData.isFirstLaunch).toBe('boolean');
  });
  
  test('onLaunch方法应该正确执行初始化流程', () => {
    // Mock相关API
    const mockGetSystemInfo = jest.fn((options) => {
      options.success({
        brand: 'iPhone',
        model: 'iPhone 12',
        system: 'iOS 15.0'
      });
    });
    global.wx.getSystemInfo = mockGetSystemInfo;
    
    const mockGetStorageSync = jest.fn((key) => {
      if (key === 'isFirstLaunch') return false;
      if (key === 'configVersion') return '1.0.0';
      return null;
    });
    global.wx.getStorageSync = mockGetStorageSync;
    
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    // 执行onLaunch
    appConfig.onLaunch();
    
    // 验证系统信息获取
    expect(mockGetSystemInfo).toHaveBeenCalled();
    
    // 验证存储读取
    expect(mockGetStorageSync).toHaveBeenCalledWith('isFirstLaunch');
    expect(mockGetStorageSync).toHaveBeenCalledWith('configVersion');
  });
  
  test('onShow方法应该正确处理小程序显示', () => {
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    const mockOptions = {
      path: 'pages/index/index',
      query: {},
      scene: 1001
    };
    
    expect(() => {
      appConfig.onShow(mockOptions);
    }).not.toThrow();
  });
  
  test('onHide方法应该正确处理小程序隐藏', () => {
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    expect(() => {
      appConfig.onHide();
    }).not.toThrow();
  });
  
  test('onError方法应该正确处理错误', () => {
    const mockConsoleError = jest.spyOn(console, 'error').mockImplementation();
    
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    const testError = 'Test error message';
    appConfig.onError(testError);
    
    expect(mockConsoleError).toHaveBeenCalledWith('小程序发生错误:', testError);
    
    mockConsoleError.mockRestore();
  });
  
  test('应该包含工具方法', () => {
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    // 检查更新方法
    expect(appConfig).toHaveProperty('checkForUpdate');
    expect(typeof appConfig.checkForUpdate).toBe('function');
    
    // 获取系统信息方法
    expect(appConfig).toHaveProperty('getSystemInfo');
    expect(typeof appConfig.getSystemInfo).toBe('function');
    
    // 初始化配置方法
    expect(appConfig).toHaveProperty('initConfig');
    expect(typeof appConfig.initConfig).toBe('function');
  });
  
  test('checkForUpdate方法应该正确检查更新', () => {
    const mockGetUpdateManager = jest.fn(() => ({
      onCheckForUpdate: jest.fn(),
      onUpdateReady: jest.fn(),
      onUpdateFailed: jest.fn(),
      applyUpdate: jest.fn()
    }));
    global.wx.getUpdateManager = mockGetUpdateManager;
    
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    expect(() => {
      appConfig.checkForUpdate();
    }).not.toThrow();
    
    expect(mockGetUpdateManager).toHaveBeenCalled();
  });
  
  test('getSystemInfo方法应该返回Promise', async () => {
    const mockSystemInfo = {
      brand: 'iPhone',
      model: 'iPhone 12',
      system: 'iOS 15.0'
    };
    
    global.wx.getSystemInfo = jest.fn((options) => {
      options.success(mockSystemInfo);
    });
    
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    const result = await appConfig.getSystemInfo();
    expect(result).toEqual(mockSystemInfo);
  });
  
  test('initConfig方法应该正确初始化配置', () => {
    const mockSetStorageSync = jest.fn();
    global.wx.setStorageSync = mockSetStorageSync;
    
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    expect(() => {
      appConfig.initConfig();
    }).not.toThrow();
  });
  
  test('首次启动应该设置正确的标识', () => {
    const mockGetStorageSync = jest.fn((key) => {
      if (key === 'isFirstLaunch') return null; // 首次启动
      return null;
    });
    const mockSetStorageSync = jest.fn();
    
    global.wx.getStorageSync = mockGetStorageSync;
    global.wx.setStorageSync = mockSetStorageSync;
    
    require('../../app.js');
    expect(mockApp).toHaveBeenCalledTimes(1);
    const appConfig = mockApp.mock.calls[0][0];
    
    appConfig.onLaunch();
    
    expect(mockSetStorageSync).toHaveBeenCalledWith('isFirstLaunch', false);
  });
});