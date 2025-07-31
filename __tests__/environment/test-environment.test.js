/**
 * 测试环境验证用例
 * 确保Jest和小程序测试环境正常运行
 */

const { mockWxAPI } = require('../utils/wx-mock');
const { mockStorage } = require('../utils/storage-mock');
const { mockNetwork } = require('../utils/network-mock');
const { 
  sleep, 
  nextTick, 
  createMockPage, 
  createMockComponent,
  expectCalled,
  expectCalledTimes
} = require('../utils/test-helpers');

describe('测试环境验证', () => {
  describe('Jest基础功能测试', () => {
    test('Jest基本断言功能正常', () => {
      expect(true).toBe(true);
      expect(1 + 1).toBe(2);
      expect('hello').toBe('hello');
      expect([1, 2, 3]).toEqual([1, 2, 3]);
      expect({ a: 1 }).toEqual({ a: 1 });
    });

    test('Jest异步测试功能正常', async () => {
      const result = await Promise.resolve('async test');
      expect(result).toBe('async test');
    });

    test('Jest Mock功能正常', () => {
      const mockFn = jest.fn();
      mockFn('test');
      expect(mockFn).toHaveBeenCalledWith('test');
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    test('Jest定时器Mock功能正常', () => {
      jest.useFakeTimers();
      const callback = jest.fn();
      setTimeout(callback, 1000);
      
      expect(callback).not.toHaveBeenCalled();
      jest.advanceTimersByTime(1000);
      expect(callback).toHaveBeenCalled();
      
      jest.useRealTimers();
    });
  });

  describe('微信API Mock测试', () => {
    beforeEach(() => {
      mockWxAPI();
    });

    test('wx对象存在且包含基本API', () => {
      expect(global.wx).toBeDefined();
      expect(global.wx.showToast).toBeDefined();
      expect(global.wx.showModal).toBeDefined();
      expect(global.wx.setStorageSync).toBeDefined();
      expect(global.wx.getStorageSync).toBeDefined();
      expect(global.wx.getSystemInfoSync).toBeDefined();
    });

    test('wx.showToast Mock正常工作', () => {
      const successCallback = jest.fn();
      const completeCallback = jest.fn();
      
      wx.showToast({
        title: '测试',
        success: successCallback,
        complete: completeCallback
      });
      
      expectCalled(successCallback);
      expectCalled(completeCallback);
    });

    test('wx.setStorageSync和getStorageSync Mock正常工作', () => {
      const testData = { test: 'data' };
      wx.setStorageSync('testKey', testData);
      
      expect(wx.setStorageSync).toHaveBeenCalledWith('testKey', testData);
    });

    test('wx.getSystemInfoSync Mock返回正确格式', () => {
      const systemInfo = wx.getSystemInfoSync();
      
      expect(systemInfo).toHaveProperty('brand');
      expect(systemInfo).toHaveProperty('model');
      expect(systemInfo).toHaveProperty('screenWidth');
      expect(systemInfo).toHaveProperty('screenHeight');
      expect(systemInfo).toHaveProperty('platform');
    });

    test('wx.request Mock正常工作', () => {
      const successCallback = jest.fn();
      
      wx.request({
        url: 'https://test.com/api',
        success: successCallback
      });
      
      expectCalled(successCallback);
      expect(successCallback).toHaveBeenCalledWith({
        data: {},
        statusCode: 200,
        header: {}
      });
    });
  });

  describe('存储Mock测试', () => {
    beforeEach(() => {
      mockStorage();
    });

    test('localStorage Mock正常工作', () => {
      localStorage.setItem('test', 'value');
      expect(localStorage.getItem('test')).toBe('value');
      
      localStorage.removeItem('test');
      expect(localStorage.getItem('test')).toBeNull();
    });

    test('sessionStorage Mock正常工作', () => {
      sessionStorage.setItem('session', 'data');
      expect(sessionStorage.getItem('session')).toBe('data');
      
      sessionStorage.clear();
      expect(sessionStorage.getItem('session')).toBeNull();
    });
  });

  describe('网络Mock测试', () => {
    beforeEach(() => {
      mockNetwork();
    });

    test('fetch Mock正常工作', async () => {
      const response = await fetch('https://test.com');
      expect(response.ok).toBe(true);
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data).toEqual({});
    });

    test('XMLHttpRequest Mock正常工作', () => {
      const xhr = new XMLHttpRequest();
      expect(xhr.open).toBeDefined();
      expect(xhr.send).toBeDefined();
      expect(xhr.setRequestHeader).toBeDefined();
    });
  });

  describe('测试辅助工具测试', () => {
    test('sleep函数正常工作', async () => {
      const start = Date.now();
      await sleep(10);
      const end = Date.now();
      expect(end - start).toBeGreaterThanOrEqual(10);
    });

    test('nextTick函数正常工作', async () => {
      let executed = false;
      process.nextTick(() => {
        executed = true;
      });
      
      expect(executed).toBe(false);
      await nextTick();
      expect(executed).toBe(true);
    });

    test('createMockPage创建页面实例', () => {
      const page = createMockPage({
        customMethod: jest.fn()
      });
      
      expect(page.data).toEqual({});
      expect(page.setData).toBeDefined();
      expect(page.onLoad).toBeDefined();
      expect(page.customMethod).toBeDefined();
    });

    test('createMockComponent创建组件实例', () => {
      const component = createMockComponent({
        customMethod: jest.fn()
      });
      
      expect(component.data).toEqual({});
      expect(component.setData).toBeDefined();
      expect(component.triggerEvent).toBeDefined();
      expect(component.customMethod).toBeDefined();
    });

    test('expectCalled辅助函数正常工作', () => {
      const mockFn = jest.fn();
      mockFn('arg1', 'arg2');
      
      expectCalled(mockFn, ['arg1', 'arg2']);
    });

    test('expectCalledTimes辅助函数正常工作', () => {
      const mockFn = jest.fn();
      mockFn();
      mockFn();
      
      expectCalledTimes(mockFn, 2);
    });
  });

  describe('全局变量和环境设置测试', () => {
    test('全局App函数存在', () => {
      expect(global.App).toBeDefined();
      expect(typeof global.App).toBe('function');
    });

    test('全局Page函数存在', () => {
      expect(global.Page).toBeDefined();
      expect(typeof global.Page).toBe('function');
    });

    test('全局Component函数存在', () => {
      expect(global.Component).toBeDefined();
      expect(typeof global.Component).toBe('function');
    });

    test('全局getApp函数存在并返回应用实例', () => {
      expect(global.getApp).toBeDefined();
      const app = getApp();
      expect(app).toHaveProperty('globalData');
    });

    test('测试环境变量设置正确', () => {
      expect(process.env.NODE_ENV).toBe('test');
    });
  });
});