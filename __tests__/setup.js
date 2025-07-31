/**
 * Jest测试环境设置文件
 * 配置全局测试环境和Mock工具
 */

// 导入测试工具
const mockWx = require('./utils/wx-mock');
const { mockStorage } = require('./utils/storage-mock');
const { mockNetwork } = require('./utils/network-mock');

// 设置全局测试超时时间
jest.setTimeout(10000);

// 在每个测试前设置Mock环境
beforeEach(() => {
  // 清除所有Mock
  jest.clearAllMocks();
  
  // 设置存储Mock
  mockStorage();
  
  // 设置网络Mock
  mockNetwork();
  
  // 设置全局变量
  global.wx = mockWx;
  // Only set App if it's not already set by a test
  if (!global.App || typeof global.App !== 'function' || !global.App.mock) {
    global.App = jest.fn();
  }
  global.Page = jest.fn();
  global.Component = jest.fn();
  global.getApp = jest.fn(() => ({
    globalData: {}
  }));
  
  // 设置控制台Mock（可选，用于测试时减少日志输出）
  global.console = {
    ...console,
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  };
});

// 在每个测试后清理
afterEach(() => {
  // 清理定时器
  jest.clearAllTimers();
  
  // 清理Mock
  jest.restoreAllMocks();
});

// 全局错误处理
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// 设置测试环境变量
process.env.NODE_ENV = 'test';