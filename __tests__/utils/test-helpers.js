/**
 * 测试辅助工具函数
 * 提供常用的测试工具和断言辅助函数
 */

/**
 * 等待异步操作完成
 * @param {number} ms 等待时间（毫秒）
 */
const sleep = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 等待下一个事件循环
 */
const nextTick = () => new Promise(resolve => process.nextTick(resolve));

/**
 * 模拟用户点击事件
 * @param {Object} target 目标元素
 * @param {Object} options 事件选项
 */
const mockTap = (target, options = {}) => {
  const event = {
    type: 'tap',
    target,
    currentTarget: target,
    detail: { x: 0, y: 0, ...options.detail },
    timeStamp: Date.now(),
    ...options
  };
  
  if (target.onTap) {
    target.onTap(event);
  }
  
  return event;
};

/**
 * 模拟用户输入事件
 * @param {Object} target 目标元素
 * @param {string} value 输入值
 * @param {Object} options 事件选项
 */
const mockInput = (target, value, options = {}) => {
  const event = {
    type: 'input',
    target,
    currentTarget: target,
    detail: { value, ...options.detail },
    timeStamp: Date.now(),
    ...options
  };
  
  if (target.onInput) {
    target.onInput(event);
  }
  
  return event;
};

/**
 * 模拟页面生命周期事件
 * @param {Object} page 页面实例
 * @param {string} lifecycle 生命周期名称
 * @param {Object} options 选项参数
 */
const mockPageLifecycle = (page, lifecycle, options = {}) => {
  const lifecycleMethods = {
    onLoad: 'onLoad',
    onShow: 'onShow',
    onReady: 'onReady',
    onHide: 'onHide',
    onUnload: 'onUnload'
  };
  
  const method = lifecycleMethods[lifecycle];
  if (method && page[method]) {
    page[method](options);
  }
};

/**
 * 创建Mock页面实例
 * @param {Object} pageConfig 页面配置
 */
const createMockPage = (pageConfig = {}) => {
  const page = {
    data: {},
    setData: jest.fn(function(data, callback) {
      Object.assign(this.data, data);
      if (callback) callback();
    }),
    onLoad: jest.fn(),
    onShow: jest.fn(),
    onReady: jest.fn(),
    onHide: jest.fn(),
    onUnload: jest.fn(),
    ...pageConfig
  };
  
  return page;
};

/**
 * 创建Mock组件实例
 * @param {Object} componentConfig 组件配置
 */
const createMockComponent = (componentConfig = {}) => {
  const component = {
    data: {},
    properties: {},
    methods: {},
    setData: jest.fn(function(data, callback) {
      Object.assign(this.data, data);
      if (callback) callback();
    }),
    triggerEvent: jest.fn(),
    selectComponent: jest.fn(),
    selectAllComponents: jest.fn(),
    created: jest.fn(),
    attached: jest.fn(),
    ready: jest.fn(),
    moved: jest.fn(),
    detached: jest.fn(),
    ...componentConfig
  };
  
  return component;
};

/**
 * 断言函数调用
 * @param {Function} mockFn Mock函数
 * @param {Array} expectedArgs 期望的参数
 */
const expectCalled = (mockFn, expectedArgs = []) => {
  expect(mockFn).toHaveBeenCalled();
  if (expectedArgs.length > 0) {
    expect(mockFn).toHaveBeenCalledWith(...expectedArgs);
  }
};

/**
 * 断言函数调用次数
 * @param {Function} mockFn Mock函数
 * @param {number} times 期望调用次数
 */
const expectCalledTimes = (mockFn, times) => {
  expect(mockFn).toHaveBeenCalledTimes(times);
};

/**
 * 断言异步函数抛出错误
 * @param {Function} asyncFn 异步函数
 * @param {string|RegExp} errorMessage 错误消息
 */
const expectAsyncThrow = async (asyncFn, errorMessage) => {
  await expect(asyncFn()).rejects.toThrow(errorMessage);
};

module.exports = {
  sleep,
  nextTick,
  mockTap,
  mockInput,
  mockPageLifecycle,
  createMockPage,
  createMockComponent,
  expectCalled,
  expectCalledTimes,
  expectAsyncThrow
};