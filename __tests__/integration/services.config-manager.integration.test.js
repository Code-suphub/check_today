/**
 * 配置管理器集成测试
 * 测试配置系统与其他模块的集成
 */

const ConfigManager = require('../../services/config-manager');
const fs = require('fs');
const path = require('path');

// Mock微信小程序API
const { mockWxAPI } = require('../utils/wx-mock');
const mockWx = mockWxAPI();
global.wx = mockWx;

describe('ConfigManager - 集成测试', () => {
  let configManager;
  const testConfigDir = path.join(__dirname, '../fixtures/config');
  const integrationConfigDir = path.join(__dirname, '../fixtures/integration-config');
  
  beforeEach(() => {
    configManager = new ConfigManager();
    configManager.clearCache();
    mockWx.clearStorageSync();
    
    // 创建测试目录
    [testConfigDir, integrationConfigDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  });
  
  afterEach(() => {
    // 清理测试文件
    [testConfigDir, integrationConfigDir].forEach(dir => {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
  });

  describe('与应用启动流程集成', () => {
    test('应该能够在应用启动时加载核心配置', async () => {
      // 模拟应用核心配置
      const appConfig = {
        id: 'app-config',
        version: '1.0.0',
        data: {
          theme: 'default',
          language: 'zh-CN',
          features: {
            calculator: true,
            history: true,
            favorites: true
          }
        }
      };
      
      const configPath = path.join(integrationConfigDir, 'app-config.json');
      fs.writeFileSync(configPath, JSON.stringify(appConfig, null, 2));
      
      // 模拟应用启动流程
      const loadedConfig = await configManager.loadConfig('app-config', configPath);
      
      expect(loadedConfig).toBeDefined();
      expect(loadedConfig.data.theme).toBe('default');
      expect(loadedConfig.data.features.calculator).toBe(true);
      
      // 验证配置已缓存，后续访问无需重新加载
      expect(configManager.isInCache('app-config')).toBe(true);
    });

    test('应该能够处理配置加载失败时的降级策略', async () => {
      const nonExistentPath = path.join(integrationConfigDir, 'missing-config.json');
      
      // 测试配置加载失败
      await expect(configManager.loadConfig('missing-config', nonExistentPath))
        .rejects.toThrow('Configuration file not found');
      
      // 验证失败后不会影响其他配置的加载
      const fallbackConfig = {
        id: 'fallback-config',
        version: '1.0.0',
        data: { fallback: true }
      };
      
      const fallbackPath = path.join(integrationConfigDir, 'fallback-config.json');
      fs.writeFileSync(fallbackPath, JSON.stringify(fallbackConfig));
      
      const result = await configManager.loadConfig('fallback-config', fallbackPath);
      expect(result.data.fallback).toBe(true);
    });
  });

  describe('与计算器模块集成', () => {
    test('应该能够加载税务计算器配置', async () => {
      // 模拟个人所得税配置
      const taxConfig = {
        id: 'personal-income-tax',
        version: '2024.1',
        data: {
          taxBrackets: [
            { min: 0, max: 36000, rate: 0.03, deduction: 0 },
            { min: 36000, max: 144000, rate: 0.10, deduction: 2520 },
            { min: 144000, max: 300000, rate: 0.20, deduction: 16920 }
          ],
          basicDeduction: 60000, // 年度基本减除费用
          specialDeductions: {
            childEducation: 12000,
            elderCare: 24000,
            housingLoan: 12000
          }
        },
        validation: {
          required: ['taxBrackets', 'basicDeduction'],
          types: {
            basicDeduction: 'number'
          }
        }
      };
      
      const configPath = path.join(integrationConfigDir, 'tax-config.json');
      fs.writeFileSync(configPath, JSON.stringify(taxConfig, null, 2));
      
      const result = await configManager.loadConfig('personal-income-tax', configPath);
      
      expect(result.data.taxBrackets).toHaveLength(3);
      expect(result.data.basicDeduction).toBe(60000);
      expect(result.data.specialDeductions.childEducation).toBe(12000);
      
      // 验证配置验证规则生效
      expect(result.validation.required).toContain('taxBrackets');
    });

    test('应该能够加载社保配置并支持地区差异', async () => {
      // 模拟北京社保配置
      const beijingSocialConfig = {
        id: 'beijing-social-insurance',
        version: '2024.1',
        data: {
          region: 'beijing',
          pension: {
            personalRate: 0.08,
            companyRate: 0.16,
            baseMin: 5869,
            baseMax: 34554
          },
          medical: {
            personalRate: 0.02,
            companyRate: 0.10,
            baseMin: 5869,
            baseMax: 34554
          },
          averageWage: 11518
        }
      };
      
      // 模拟上海社保配置
      const shanghaiSocialConfig = {
        id: 'shanghai-social-insurance',
        version: '2024.1',
        data: {
          region: 'shanghai',
          pension: {
            personalRate: 0.08,
            companyRate: 0.20,
            baseMin: 7310,
            baseMax: 36549
          },
          medical: {
            personalRate: 0.02,
            companyRate: 0.095,
            baseMin: 7310,
            baseMax: 36549
          },
          averageWage: 12183
        }
      };
      
      const beijingPath = path.join(integrationConfigDir, 'beijing-social.json');
      const shanghaiPath = path.join(integrationConfigDir, 'shanghai-social.json');
      
      fs.writeFileSync(beijingPath, JSON.stringify(beijingSocialConfig, null, 2));
      fs.writeFileSync(shanghaiPath, JSON.stringify(shanghaiSocialConfig, null, 2));
      
      // 加载两个地区的配置
      const beijingResult = await configManager.loadConfig('beijing-social-insurance', beijingPath);
      const shanghaiResult = await configManager.loadConfig('shanghai-social-insurance', shanghaiPath);
      
      // 验证地区差异
      expect(beijingResult.data.pension.companyRate).toBe(0.16);
      expect(shanghaiResult.data.pension.companyRate).toBe(0.20);
      expect(beijingResult.data.averageWage).toBe(11518);
      expect(shanghaiResult.data.averageWage).toBe(12183);
      
      // 验证两个配置都已缓存
      expect(configManager.isInCache('beijing-social-insurance')).toBe(true);
      expect(configManager.isInCache('shanghai-social-insurance')).toBe(true);
    });
  });

  describe('与数据更新服务集成', () => {
    test('应该能够处理配置的版本更新', async () => {
      // 初始配置版本
      const initialConfig = {
        id: 'update-integration-test',
        version: '1.0.0',
        updateTime: 1640995200000,
        data: {
          rates: [0.03, 0.10, 0.20],
          baseAmount: 5000
        }
      };
      
      const configPath = path.join(integrationConfigDir, 'update-test.json');
      fs.writeFileSync(configPath, JSON.stringify(initialConfig, null, 2));
      
      // 加载初始配置
      const initial = await configManager.loadConfig('update-integration-test', configPath);
      expect(initial.version).toBe('1.0.0');
      expect(initial.data.baseAmount).toBe(5000);
      
      // 模拟配置更新
      const updatedConfig = {
        id: 'update-integration-test',
        version: '1.1.0',
        updateTime: 1672531200000,
        data: {
          rates: [0.03, 0.10, 0.20, 0.25],
          baseAmount: 5500 // 更新的基础金额
        }
      };
      
      fs.writeFileSync(configPath, JSON.stringify(updatedConfig, null, 2));
      
      // 检查是否需要更新
      const needsUpdate = configManager.needsUpdate(
        'update-integration-test',
        '1.1.0',
        1672531200000
      );
      expect(needsUpdate).toBe(true);
      
      // 重新加载配置
      const updated = await configManager.loadConfig('update-integration-test', configPath);
      expect(updated.version).toBe('1.1.0');
      expect(updated.data.baseAmount).toBe(5500);
      expect(updated.data.rates).toHaveLength(4);
    });

    test('应该能够处理多个配置的批量更新', async () => {
      const configs = [
        {
          id: 'batch-config-1',
          version: '1.0.0',
          data: { value: 'original-1' }
        },
        {
          id: 'batch-config-2',
          version: '1.0.0',
          data: { value: 'original-2' }
        },
        {
          id: 'batch-config-3',
          version: '1.0.0',
          data: { value: 'original-3' }
        }
      ];
      
      // 创建初始配置文件
      const configPaths = [];
      for (let i = 0; i < configs.length; i++) {
        const configPath = path.join(integrationConfigDir, `batch-${i + 1}.json`);
        fs.writeFileSync(configPath, JSON.stringify(configs[i], null, 2));
        configPaths.push(configPath);
      }
      
      // 批量加载配置
      const loadPromises = configs.map((config, index) =>
        configManager.loadConfig(config.id, configPaths[index])
      );
      
      const initialResults = await Promise.all(loadPromises);
      
      // 验证初始加载
      expect(initialResults).toHaveLength(3);
      expect(configManager.getCacheStats().totalConfigs).toBe(3);
      
      // 模拟批量更新
      const updatedConfigs = configs.map(config => ({
        ...config,
        version: '2.0.0',
        data: { value: config.data.value.replace('original', 'updated') }
      }));
      
      // 更新配置文件
      for (let i = 0; i < updatedConfigs.length; i++) {
        fs.writeFileSync(configPaths[i], JSON.stringify(updatedConfigs[i], null, 2));
      }
      
      // 批量重新加载
      const updatePromises = updatedConfigs.map((config, index) =>
        configManager.loadConfig(config.id, configPaths[index])
      );
      
      const updatedResults = await Promise.all(updatePromises);
      
      // 验证更新结果
      for (let i = 0; i < updatedResults.length; i++) {
        expect(updatedResults[i].version).toBe('2.0.0');
        expect(updatedResults[i].data.value).toContain('updated');
      }
    });
  });

  describe('与缓存系统集成', () => {
    test('应该能够与微信小程序存储系统集成', async () => {
      // 创建一个简单的存储模拟
      const storage = new Map();
      mockWx.setStorageSync = jest.fn((key, data) => {
        storage.set(key, data);
        return data;
      });
      mockWx.getStorageSync = jest.fn((key) => {
        return storage.get(key) || null;
      });
      
      const testConfig = {
        id: 'storage-integration',
        version: '1.0.0',
        data: {
          settings: {
            theme: 'dark',
            language: 'zh-CN'
          }
        }
      };
      
      const configPath = path.join(integrationConfigDir, 'storage-test.json');
      fs.writeFileSync(configPath, JSON.stringify(testConfig, null, 2));
      
      // 加载配置
      const result = await configManager.loadConfig('storage-integration', configPath);
      
      // 验证配置已加载
      expect(result.data.settings.theme).toBe('dark');
      
      // 模拟将配置信息存储到微信小程序存储
      mockWx.setStorageSync('config-version-storage-integration', result.version);
      mockWx.setStorageSync('config-updateTime-storage-integration', result.updateTime);
      
      // 验证存储
      const storedVersion = mockWx.getStorageSync('config-version-storage-integration');
      const storedUpdateTime = mockWx.getStorageSync('config-updateTime-storage-integration');
      
      expect(storedVersion).toBe('1.0.0');
      expect(storedUpdateTime).toBe(result.updateTime);
    });

    test('应该能够处理内存缓存与持久化存储的同步', async () => {
      // 创建多个配置用于测试缓存管理
      const configs = [];
      for (let i = 0; i < 5; i++) {
        const config = {
          id: `cache-sync-${i}`,
          version: '1.0.0',
          data: { index: i, timestamp: Date.now() }
        };
        
        const configPath = path.join(integrationConfigDir, `cache-sync-${i}.json`);
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
        configs.push({ config, path: configPath });
      }
      
      // 设置较小的缓存限制以测试缓存清理
      configManager.setCacheLimit(3);
      
      // 加载所有配置
      for (const { config, path } of configs) {
        await configManager.loadConfig(config.id, path);
      }
      
      // 验证缓存限制生效
      const stats = configManager.getCacheStats();
      expect(stats.totalConfigs).toBe(3);
      
      // 验证最新的配置仍在缓存中
      expect(configManager.isInCache('cache-sync-2')).toBe(true);
      expect(configManager.isInCache('cache-sync-3')).toBe(true);
      expect(configManager.isInCache('cache-sync-4')).toBe(true);
      
      // 验证最旧的配置已被清理
      expect(configManager.isInCache('cache-sync-0')).toBe(false);
      expect(configManager.isInCache('cache-sync-1')).toBe(false);
    });
  });

  describe('与错误处理系统集成', () => {
    test('应该能够处理配置加载过程中的各种错误', async () => {
      const errorScenarios = [
        {
          name: '文件不存在',
          setup: () => path.join(integrationConfigDir, 'non-existent.json'),
          expectedError: 'Configuration file not found'
        },
        {
          name: 'JSON格式错误',
          setup: () => {
            const invalidPath = path.join(integrationConfigDir, 'invalid.json');
            fs.writeFileSync(invalidPath, '{ invalid json }');
            return invalidPath;
          },
          expectedError: 'Failed to parse configuration file'
        },
        {
          name: '配置验证失败',
          setup: () => {
            const invalidConfig = {
              id: 'validation-fail',
              data: { value: 'test' },
              validation: {
                required: ['missing_field'],
                types: { value: 'number' }
              }
            };
            const validationPath = path.join(integrationConfigDir, 'validation-fail.json');
            fs.writeFileSync(validationPath, JSON.stringify(invalidConfig));
            return validationPath;
          },
          expectedError: 'Required field missing'
        }
      ];
      
      for (const scenario of errorScenarios) {
        const configPath = scenario.setup();
        
        await expect(
          configManager.loadConfig(`error-test-${scenario.name}`, configPath)
        ).rejects.toThrow(scenario.expectedError);
        
        // 验证错误不会影响缓存状态
        expect(configManager.isInCache(`error-test-${scenario.name}`)).toBe(false);
      }
    });

    test('应该能够在部分配置加载失败时继续工作', async () => {
      // 创建一个有效配置
      const validConfig = {
        id: 'valid-config',
        version: '1.0.0',
        data: { status: 'valid' }
      };
      
      const validPath = path.join(integrationConfigDir, 'valid.json');
      fs.writeFileSync(validPath, JSON.stringify(validConfig));
      
      // 创建一个无效配置
      const invalidPath = path.join(integrationConfigDir, 'invalid.json');
      fs.writeFileSync(invalidPath, '{ invalid }');
      
      // 加载有效配置应该成功
      const validResult = await configManager.loadConfig('valid-config', validPath);
      expect(validResult.data.status).toBe('valid');
      expect(configManager.isInCache('valid-config')).toBe(true);
      
      // 加载无效配置应该失败
      await expect(
        configManager.loadConfig('invalid-config', invalidPath)
      ).rejects.toThrow();
      
      // 验证有效配置仍然可用
      const cachedValid = configManager.getFromCache('valid-config');
      expect(cachedValid).toBeDefined();
      expect(cachedValid.data.status).toBe('valid');
    });
  });

  describe('性能和并发集成测试', () => {
    test('应该能够处理高并发的配置加载请求', async () => {
      // 创建多个配置文件
      const configCount = 20;
      const configs = [];
      
      for (let i = 0; i < configCount; i++) {
        const config = {
          id: `concurrent-${i}`,
          version: '1.0.0',
          data: {
            index: i,
            data: `data-${i}`.repeat(100) // 增加数据量
          }
        };
        
        const configPath = path.join(integrationConfigDir, `concurrent-${i}.json`);
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
        configs.push({ id: config.id, path: configPath });
      }
      
      // 并发加载所有配置
      const startTime = Date.now();
      const loadPromises = configs.map(({ id, path }) =>
        configManager.loadConfig(id, path)
      );
      
      const results = await Promise.all(loadPromises);
      const loadTime = Date.now() - startTime;
      
      // 验证所有配置都已正确加载
      expect(results).toHaveLength(configCount);
      expect(loadTime).toBeLessThan(2000); // 应该在2秒内完成
      
      // 验证缓存状态
      const stats = configManager.getCacheStats();
      expect(stats.totalConfigs).toBe(configCount);
      
      // 验证数据完整性
      for (let i = 0; i < configCount; i++) {
        expect(results[i].data.index).toBe(i);
        expect(configManager.isInCache(`concurrent-${i}`)).toBe(true);
      }
    });

    test('应该能够在内存压力下正确管理缓存', async () => {
      // 设置较小的缓存限制
      configManager.setCacheLimit(5);
      
      // 创建大量配置
      const configCount = 15;
      const configs = [];
      
      for (let i = 0; i < configCount; i++) {
        const config = {
          id: `memory-pressure-${i}`,
          version: '1.0.0',
          data: {
            index: i,
            largeData: 'x'.repeat(1000) // 1KB数据
          }
        };
        
        const configPath = path.join(integrationConfigDir, `memory-${i}.json`);
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
        configs.push({ id: config.id, path: configPath });
      }
      
      // 逐个加载配置
      for (const { id, path } of configs) {
        await configManager.loadConfig(id, path);
      }
      
      // 验证缓存限制生效
      const stats = configManager.getCacheStats();
      expect(stats.totalConfigs).toBe(5);
      
      // 验证最新的配置仍在缓存中
      for (let i = configCount - 5; i < configCount; i++) {
        expect(configManager.isInCache(`memory-pressure-${i}`)).toBe(true);
      }
      
      // 验证最旧的配置已被清理
      for (let i = 0; i < configCount - 5; i++) {
        expect(configManager.isInCache(`memory-pressure-${i}`)).toBe(false);
      }
    });
  });
});