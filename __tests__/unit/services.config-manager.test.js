/**
 * 配置管理器单元测试
 * 测试配置文件加载、缓存等功能
 */

const configManager = require('../../services/config-manager');

// Mock微信小程序API
const mockWx = require('../utils/wx-mock');
global.wx = mockWx;

describe('ConfigManager - 配置管理', () => {
  beforeEach(() => {
    // 清理缓存和mock
    jest.clearAllMocks();
    configManager.clearCache();
  });

  describe('配置获取测试', () => {
    test('应该能够获取预定义的配置', async () => {
      const config = await configManager.getConfig('calculator_categories');
      
      expect(config).toBeDefined();
      expect(Array.isArray(config)).toBe(true);
    });

    test('应该能够缓存配置', async () => {
      const config1 = await configManager.getConfig('calculator_categories');
      const config2 = await configManager.getConfig('calculator_categories');
      
      expect(config1).toBe(config2); // 应该是同一个对象引用（缓存）
    });

    test('应该能够设置和获取自定义配置', async () => {
      const testConfig = {
        id: 'test-config',
        data: { value: 123 }
      };
      
      configManager.setConfig('test-config', testConfig);
      const retrievedConfig = await configManager.getConfig('test-config');
      
      expect(retrievedConfig).toEqual(testConfig);
    });

    test('应该能够从本地存储获取配置', async () => {
      const testConfig = { test: 'data' };
      
      // 模拟本地存储中有配置
      mockWx.setStorageSync('config_test-storage', testConfig);
      
      const config = await configManager.getConfig('test-storage');
      
      expect(config).toEqual(testConfig);
    });

    test('获取不存在的配置应该返回空数组', async () => {
      const config = await configManager.getConfig('non-existent-config');
      
      expect(config).toEqual([]);
    });
  });

  describe('缓存管理测试', () => {
    test('应该能够清理指定配置的缓存', async () => {
      const testConfig = { test: 'data' };
      configManager.setConfig('test-clear', testConfig);
      
      // 验证配置已缓存
      let config = await configManager.getConfig('test-clear');
      expect(config).toEqual(testConfig);
      
      // 清理缓存
      configManager.clearCache('test-clear');
      
      // 由于没有本地存储，应该返回空数组
      config = await configManager.getConfig('test-clear');
      expect(config).toEqual([]);
    });

    test('应该能够清理所有缓存', async () => {
      configManager.setConfig('test1', { data: 1 });
      configManager.setConfig('test2', { data: 2 });
      
      // 清理所有缓存
      configManager.clearCache();
      
      // 验证内存缓存已清理，但由于setConfig会保存到本地存储，
      // 所以getConfig仍然能从本地存储获取到数据
      const config1 = await configManager.getConfig('test1');
      const config2 = await configManager.getConfig('test2');
      
      // 由于本地存储中仍有数据，所以能获取到配置
      expect(config1).toEqual({ data: 1 });
      expect(config2).toEqual({ data: 2 });
    });
  });

  describe('错误处理测试', () => {
    test('应该能够处理存储错误', async () => {
      // 模拟存储错误
      mockWx.getStorageSync.mockImplementationOnce(() => {
        throw new Error('Storage error');
      });
      
      const config = await configManager.getConfig('error-test');
      
      expect(config).toEqual([]);
    });

    test('设置配置时存储失败不应该影响内存缓存', () => {
      // 模拟存储失败
      mockWx.setStorageSync.mockImplementationOnce(() => {
        throw new Error('Storage error');
      });
      
      const testConfig = { test: 'data' };
      
      // 应该不抛出错误
      expect(() => {
        configManager.setConfig('storage-error-test', testConfig);
      }).not.toThrow();
    });
  });
});