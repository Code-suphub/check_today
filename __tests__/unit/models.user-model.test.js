/**
 * 用户数据模型单元测试
 * 测试用户数据结构验证、偏好设置、历史记录管理、收藏功能等
 */

const UserModel = require('../../models/user-model');

// Mock微信小程序API
const { mockWxAPI } = require('../utils/wx-mock');
const mockWx = mockWxAPI();
global.wx = mockWx;

describe('UserModel - 用户数据结构验证测试', () => {
  let userModel;
  
  beforeEach(() => {
    // 重置用户模型实例
    userModel = new UserModel();
    
    // 清理本地存储
    mockWx.clearStorageSync();
    
    // 重置存储Mock
    mockWx.setStorageSync.mockClear();
    mockWx.getStorageSync.mockClear();
    mockWx.removeStorageSync.mockClear();
  });

  describe('用户数据初始化测试', () => {
    test('应该能够创建默认用户数据结构', () => {
      const userData = userModel.createDefaultUserData('test-openid');
      
      expect(userData).toBeDefined();
      expect(userData.openId).toBe('test-openid');
      expect(userData.settings).toBeDefined();
      expect(userData.settings.theme).toBe('light');
      expect(userData.settings.region).toBe('beijing');
      expect(userData.settings.adPreference).toBe('relevant');
      expect(userData.history).toEqual([]);
      expect(userData.favorites).toEqual([]);
      expect(userData.recentUsed).toEqual([]);
      expect(userData.membership).toBeDefined();
      expect(userData.membership.level).toBe('free');
      expect(userData.membership.expireDate).toBeNull();
      expect(userData.createdAt).toBeDefined();
      expect(userData.updatedAt).toBeDefined();
    });

    test('应该能够验证用户数据结构的完整性', () => {
      const validUserData = {
        openId: 'test-openid',
        settings: {
          theme: 'dark',
          region: 'shanghai',
          adPreference: 'none'
        },
        history: [],
        favorites: ['calculator-1'],
        recentUsed: ['calculator-2'],
        membership: {
          level: 'premium',
          expireDate: Date.now() + 86400000
        },
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      const isValid = userModel.validateUserData(validUserData);
      expect(isValid).toBe(true);
    });

    test('应该能够检测无效的用户数据结构', () => {
      const invalidUserData = {
        // 缺少openId
        settings: {
          theme: 'invalid-theme', // 无效主题
          region: 'beijing'
        },
        history: 'not-an-array', // 应该是数组
        favorites: ['calculator-1'],
        recentUsed: [],
        membership: {
          level: 'invalid-level' // 无效会员等级
        }
      };
      
      expect(() => userModel.validateUserData(invalidUserData))
        .toThrow('Invalid user data structure');
    });

    test('应该能够处理部分缺失的用户数据', () => {
      const partialUserData = {
        openId: 'test-openid',
        settings: {
          theme: 'light'
          // 缺少region和adPreference
        }
        // 缺少其他字段
      };
      
      const normalizedData = userModel.normalizeUserData(partialUserData);
      
      expect(normalizedData.openId).toBe('test-openid');
      expect(normalizedData.settings.theme).toBe('light');
      expect(normalizedData.settings.region).toBe('beijing'); // 默认值
      expect(normalizedData.settings.adPreference).toBe('relevant'); // 默认值
      expect(normalizedData.history).toEqual([]);
      expect(normalizedData.favorites).toEqual([]);
      expect(normalizedData.recentUsed).toEqual([]);
      expect(normalizedData.membership.level).toBe('free');
    });
  });

  describe('用户数据字段验证测试', () => {
    test('应该验证openId字段', () => {
      expect(() => userModel.validateOpenId('')).toThrow('OpenId cannot be empty');
      expect(() => userModel.validateOpenId(null)).toThrow('OpenId must be a string');
      expect(() => userModel.validateOpenId(123)).toThrow('OpenId must be a string');
      expect(() => userModel.validateOpenId('valid-openid')).not.toThrow();
    });

    test('应该验证设置字段', () => {
      const validSettings = {
        theme: 'light',
        region: 'beijing',
        adPreference: 'relevant'
      };
      
      const invalidTheme = { ...validSettings, theme: 'invalid' };
      const invalidRegion = { ...validSettings, region: 'invalid' };
      const invalidAdPreference = { ...validSettings, adPreference: 'invalid' };
      
      expect(() => userModel.validateSettings(validSettings)).not.toThrow();
      expect(() => userModel.validateSettings(invalidTheme)).toThrow('Invalid theme');
      expect(() => userModel.validateSettings(invalidRegion)).toThrow('Invalid region');
      expect(() => userModel.validateSettings(invalidAdPreference)).toThrow('Invalid ad preference');
    });

    test('应该验证历史记录字段', () => {
      const validHistory = [
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 10000, deductions: 2000 },
          result: { tax: 800, afterTax: 9200 },
          timestamp: Date.now()
        }
      ];
      
      const invalidHistory = [
        {
          calculatorId: 'tax-calculator',
          // 缺少inputs
          result: { tax: 800 },
          timestamp: Date.now()
        }
      ];
      
      expect(() => userModel.validateHistory(validHistory)).not.toThrow();
      expect(() => userModel.validateHistory(invalidHistory)).toThrow('Invalid history record');
      expect(() => userModel.validateHistory('not-array')).toThrow('History must be an array');
    });

    test('应该验证收藏列表字段', () => {
      const validFavorites = ['calculator-1', 'calculator-2'];
      const invalidFavorites = ['calculator-1', 123, 'calculator-3'];
      
      expect(() => userModel.validateFavorites(validFavorites)).not.toThrow();
      expect(() => userModel.validateFavorites(invalidFavorites)).toThrow('Invalid favorite item');
      expect(() => userModel.validateFavorites('not-array')).toThrow('Favorites must be an array');
    });

    test('应该验证会员信息字段', () => {
      const validMembership = {
        level: 'premium',
        expireDate: Date.now() + 86400000
      };
      
      const invalidLevel = { ...validMembership, level: 'invalid' };
      const invalidExpireDate = { ...validMembership, expireDate: 'not-number' };
      
      expect(() => userModel.validateMembership(validMembership)).not.toThrow();
      expect(() => userModel.validateMembership(invalidLevel)).toThrow('Invalid membership level');
      expect(() => userModel.validateMembership(invalidExpireDate)).toThrow('Invalid expire date');
    });
  });
});

describe('UserModel - 用户偏好设置测试', () => {
  let userModel;
  
  beforeEach(() => {
    userModel = new UserModel();
    mockWx.clearStorageSync();
  });

  describe('主题设置测试', () => {
    test('应该能够设置有效的主题', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.updateTheme(openId, 'dark');
      const userData = await userModel.getUserData(openId);
      
      expect(userData.settings.theme).toBe('dark');
    });

    test('应该拒绝无效的主题设置', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await expect(userModel.updateTheme(openId, 'invalid-theme'))
        .rejects.toThrow('Invalid theme');
    });

    test('应该支持所有有效的主题选项', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const validThemes = ['light', 'dark', 'auto'];
      
      for (const theme of validThemes) {
        await userModel.updateTheme(openId, theme);
        const userData = await userModel.getUserData(openId);
        expect(userData.settings.theme).toBe(theme);
      }
    });
  });

  describe('地区设置测试', () => {
    test('应该能够设置有效的地区', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.updateRegion(openId, 'shanghai');
      const userData = await userModel.getUserData(openId);
      
      expect(userData.settings.region).toBe('shanghai');
    });

    test('应该支持所有主要城市', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const validRegions = ['beijing', 'shanghai', 'guangzhou', 'shenzhen', 'hangzhou', 'nanjing'];
      
      for (const region of validRegions) {
        await userModel.updateRegion(openId, region);
        const userData = await userModel.getUserData(openId);
        expect(userData.settings.region).toBe(region);
      }
    });

    test('应该拒绝无效的地区设置', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await expect(userModel.updateRegion(openId, 'invalid-region'))
        .rejects.toThrow('Invalid region');
    });
  });

  describe('广告偏好设置测试', () => {
    test('应该能够设置广告偏好', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.updateAdPreference(openId, 'none');
      const userData = await userModel.getUserData(openId);
      
      expect(userData.settings.adPreference).toBe('none');
    });

    test('应该支持所有广告偏好选项', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const validPreferences = ['relevant', 'all', 'none'];
      
      for (const preference of validPreferences) {
        await userModel.updateAdPreference(openId, preference);
        const userData = await userModel.getUserData(openId);
        expect(userData.settings.adPreference).toBe(preference);
      }
    });

    test('应该拒绝无效的广告偏好', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await expect(userModel.updateAdPreference(openId, 'invalid-preference'))
        .rejects.toThrow('Invalid ad preference');
    });
  });

  describe('批量设置更新测试', () => {
    test('应该能够批量更新用户设置', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const newSettings = {
        theme: 'dark',
        region: 'shanghai',
        adPreference: 'none'
      };
      
      await userModel.updateSettings(openId, newSettings);
      const userData = await userModel.getUserData(openId);
      
      expect(userData.settings).toMatchObject(newSettings);
    });

    test('应该能够部分更新用户设置', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 只更新主题
      await userModel.updateSettings(openId, { theme: 'dark' });
      let userData = await userModel.getUserData(openId);
      
      expect(userData.settings.theme).toBe('dark');
      expect(userData.settings.region).toBe('beijing'); // 保持默认值
      expect(userData.settings.adPreference).toBe('relevant'); // 保持默认值
      
      // 只更新地区
      await userModel.updateSettings(openId, { region: 'shanghai' });
      userData = await userModel.getUserData(openId);
      
      expect(userData.settings.theme).toBe('dark'); // 保持之前的值
      expect(userData.settings.region).toBe('shanghai');
      expect(userData.settings.adPreference).toBe('relevant'); // 保持默认值
    });

    test('应该验证批量设置的有效性', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const invalidSettings = {
        theme: 'invalid-theme',
        region: 'shanghai'
      };
      
      await expect(userModel.updateSettings(openId, invalidSettings))
        .rejects.toThrow('Invalid theme');
    });
  });
});

describe('UserModel - 用户历史记录管理测试', () => {
  let userModel;
  
  beforeEach(() => {
    userModel = new UserModel();
    mockWx.clearStorageSync();
  });

  describe('历史记录添加测试', () => {
    test('应该能够添加计算历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const historyRecord = {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000, deductions: 2000 },
        result: { tax: 800, afterTax: 9200 },
        timestamp: Date.now()
      };
      
      await userModel.addHistoryRecord(openId, historyRecord);
      const userData = await userModel.getUserData(openId);
      
      expect(userData.history).toHaveLength(1);
      expect(userData.history[0]).toMatchObject(historyRecord);
    });

    test('应该能够添加多条历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const records = [
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 10000 },
          result: { tax: 800 },
          timestamp: Date.now() - 1000
        },
        {
          calculatorId: 'loan-calculator',
          inputs: { amount: 500000, rate: 0.05 },
          result: { monthlyPayment: 2684 },
          timestamp: Date.now()
        }
      ];
      
      for (const record of records) {
        await userModel.addHistoryRecord(openId, record);
      }
      
      const userData = await userModel.getUserData(openId);
      expect(userData.history).toHaveLength(2);
    });

    test('应该按时间倒序排列历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const now = Date.now();
      const records = [
        {
          calculatorId: 'calc-1',
          inputs: {},
          result: {},
          timestamp: now - 2000
        },
        {
          calculatorId: 'calc-2',
          inputs: {},
          result: {},
          timestamp: now - 1000
        },
        {
          calculatorId: 'calc-3',
          inputs: {},
          result: {},
          timestamp: now
        }
      ];
      
      // 按顺序添加
      for (const record of records) {
        await userModel.addHistoryRecord(openId, record);
      }
      
      const userData = await userModel.getUserData(openId);
      
      // 应该按时间倒序排列（最新的在前）
      expect(userData.history[0].calculatorId).toBe('calc-3');
      expect(userData.history[1].calculatorId).toBe('calc-2');
      expect(userData.history[2].calculatorId).toBe('calc-1');
    });

    test('应该验证历史记录的必需字段', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const invalidRecord = {
        // 缺少calculatorId
        inputs: {},
        result: {},
        timestamp: Date.now()
      };
      
      await expect(userModel.addHistoryRecord(openId, invalidRecord))
        .rejects.toThrow('Invalid history record');
    });
  });

  describe('历史记录查询和过滤测试', () => {
    test('应该能够获取所有历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加测试数据
      const records = [
        { calculatorId: 'calc-1', inputs: {}, result: {}, timestamp: Date.now() - 1000 },
        { calculatorId: 'calc-2', inputs: {}, result: {}, timestamp: Date.now() }
      ];
      
      for (const record of records) {
        await userModel.addHistoryRecord(openId, record);
      }
      
      const history = await userModel.getHistory(openId);
      expect(history).toHaveLength(2);
    });

    test('应该能够按计算器类型过滤历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const records = [
        { calculatorId: 'tax-calculator', inputs: {}, result: {}, timestamp: Date.now() - 2000 },
        { calculatorId: 'loan-calculator', inputs: {}, result: {}, timestamp: Date.now() - 1000 },
        { calculatorId: 'tax-calculator', inputs: {}, result: {}, timestamp: Date.now() }
      ];
      
      for (const record of records) {
        await userModel.addHistoryRecord(openId, record);
      }
      
      const taxHistory = await userModel.getHistoryByCalculator(openId, 'tax-calculator');
      expect(taxHistory).toHaveLength(2);
      expect(taxHistory.every(record => record.calculatorId === 'tax-calculator')).toBe(true);
    });

    test('应该能够按时间范围过滤历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const now = Date.now();
      const records = [
        { calculatorId: 'calc-1', inputs: {}, result: {}, timestamp: now - 86400000 * 2 }, // 2天前
        { calculatorId: 'calc-2', inputs: {}, result: {}, timestamp: now - 86400000 }, // 1天前
        { calculatorId: 'calc-3', inputs: {}, result: {}, timestamp: now } // 现在
      ];
      
      for (const record of records) {
        await userModel.addHistoryRecord(openId, record);
      }
      
      // 获取最近1天的记录
      const recentHistory = await userModel.getHistoryByTimeRange(
        openId, 
        now - 86400000 * 1.5, 
        now
      );
      
      expect(recentHistory).toHaveLength(2);
      expect(recentHistory.every(record => record.timestamp > now - 86400000 * 1.5)).toBe(true);
    });

    test('应该能够分页获取历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加10条记录
      for (let i = 0; i < 10; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calc-${i}`,
          inputs: {},
          result: {},
          timestamp: Date.now() - i * 1000
        });
      }
      
      // 获取第一页（前5条）
      const page1 = await userModel.getHistoryPaginated(openId, 1, 5);
      expect(page1.records).toHaveLength(5);
      expect(page1.total).toBe(10);
      expect(page1.page).toBe(1);
      expect(page1.pageSize).toBe(5);
      expect(page1.totalPages).toBe(2);
      
      // 获取第二页（后5条）
      const page2 = await userModel.getHistoryPaginated(openId, 2, 5);
      expect(page2.records).toHaveLength(5);
      expect(page2.page).toBe(2);
    });
  });

  describe('历史记录容量限制测试', () => {
    test('应该能够设置历史记录容量限制', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 设置容量限制为3
      userModel.setHistoryLimit(3);
      
      // 添加5条记录
      for (let i = 0; i < 5; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calc-${i}`,
          inputs: {},
          result: {},
          timestamp: Date.now() - (4 - i) * 1000 // 确保时间递增
        });
      }
      
      const userData = await userModel.getUserData(openId);
      
      // 应该只保留最新的3条记录
      expect(userData.history).toHaveLength(3);
      expect(userData.history[0].calculatorId).toBe('calc-4'); // 最新的
      expect(userData.history[1].calculatorId).toBe('calc-3');
      expect(userData.history[2].calculatorId).toBe('calc-2');
    });

    test('应该能够清理超出限制的旧记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 先添加10条记录
      for (let i = 0; i < 10; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calc-${i}`,
          inputs: {},
          result: {},
          timestamp: Date.now() - (9 - i) * 1000
        });
      }
      
      let userData = await userModel.getUserData(openId);
      expect(userData.history).toHaveLength(10);
      
      // 设置新的限制并清理
      const cleanedCount = await userModel.cleanHistoryByLimit(openId, 5);
      
      expect(cleanedCount).toBe(5); // 清理了5条记录
      
      userData = await userModel.getUserData(openId);
      expect(userData.history).toHaveLength(5);
      
      // 验证保留的是最新的5条
      expect(userData.history[0].calculatorId).toBe('calc-9');
      expect(userData.history[4].calculatorId).toBe('calc-5');
    });
  });

  describe('历史记录清理测试', () => {
    test('应该能够清理指定计算器的历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const records = [
        { calculatorId: 'tax-calculator', inputs: {}, result: {}, timestamp: Date.now() - 2000 },
        { calculatorId: 'loan-calculator', inputs: {}, result: {}, timestamp: Date.now() - 1000 },
        { calculatorId: 'tax-calculator', inputs: {}, result: {}, timestamp: Date.now() }
      ];
      
      for (const record of records) {
        await userModel.addHistoryRecord(openId, record);
      }
      
      // 清理税务计算器的历史记录
      const cleanedCount = await userModel.clearHistoryByCalculator(openId, 'tax-calculator');
      
      expect(cleanedCount).toBe(2);
      
      const userData = await userModel.getUserData(openId);
      expect(userData.history).toHaveLength(1);
      expect(userData.history[0].calculatorId).toBe('loan-calculator');
    });

    test('应该能够清理指定时间范围的历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const now = Date.now();
      const records = [
        { calculatorId: 'calc-1', inputs: {}, result: {}, timestamp: now - 86400000 * 3 }, // 3天前
        { calculatorId: 'calc-2', inputs: {}, result: {}, timestamp: now - 86400000 * 2 }, // 2天前
        { calculatorId: 'calc-3', inputs: {}, result: {}, timestamp: now - 86400000 }, // 1天前
        { calculatorId: 'calc-4', inputs: {}, result: {}, timestamp: now } // 现在
      ];
      
      for (const record of records) {
        await userModel.addHistoryRecord(openId, record);
      }
      
      // 清理2天前到1天前的记录
      const cleanedCount = await userModel.clearHistoryByTimeRange(
        openId,
        now - 86400000 * 2.5,
        now - 86400000 * 0.5
      );
      
      expect(cleanedCount).toBe(2); // 清理了calc-2和calc-3
      
      const userData = await userModel.getUserData(openId);
      expect(userData.history).toHaveLength(2);
      expect(userData.history.map(r => r.calculatorId)).toEqual(['calc-4', 'calc-1']);
    });

    test('应该能够清理所有历史记录', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加测试记录
      for (let i = 0; i < 5; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calc-${i}`,
          inputs: {},
          result: {},
          timestamp: Date.now() - i * 1000
        });
      }
      
      let userData = await userModel.getUserData(openId);
      expect(userData.history).toHaveLength(5);
      
      // 清理所有记录
      const cleanedCount = await userModel.clearAllHistory(openId);
      
      expect(cleanedCount).toBe(5);
      
      userData = await userModel.getUserData(openId);
      expect(userData.history).toHaveLength(0);
    });
  });
});

describe('UserModel - 用户收藏功能测试', () => {
  let userModel;
  
  beforeEach(() => {
    userModel = new UserModel();
    mockWx.clearStorageSync();
  });

  describe('收藏添加和删除测试', () => {
    test('应该能够添加收藏的计算器', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.addFavorite(openId, 'tax-calculator');
      const userData = await userModel.getUserData(openId);
      
      expect(userData.favorites).toContain('tax-calculator');
    });

    test('应该能够添加多个收藏', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const calculators = ['tax-calculator', 'loan-calculator', 'bmi-calculator'];
      
      for (const calculator of calculators) {
        await userModel.addFavorite(openId, calculator);
      }
      
      const userData = await userModel.getUserData(openId);
      expect(userData.favorites).toHaveLength(3);
      expect(userData.favorites).toEqual(expect.arrayContaining(calculators));
    });

    test('应该防止重复添加相同的收藏', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.addFavorite(openId, 'tax-calculator');
      await userModel.addFavorite(openId, 'tax-calculator'); // 重复添加
      
      const userData = await userModel.getUserData(openId);
      expect(userData.favorites).toHaveLength(1);
      expect(userData.favorites[0]).toBe('tax-calculator');
    });

    test('应该能够删除收藏的计算器', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 先添加收藏
      await userModel.addFavorite(openId, 'tax-calculator');
      await userModel.addFavorite(openId, 'loan-calculator');
      
      let userData = await userModel.getUserData(openId);
      expect(userData.favorites).toHaveLength(2);
      
      // 删除一个收藏
      await userModel.removeFavorite(openId, 'tax-calculator');
      
      userData = await userModel.getUserData(openId);
      expect(userData.favorites).toHaveLength(1);
      expect(userData.favorites).not.toContain('tax-calculator');
      expect(userData.favorites).toContain('loan-calculator');
    });

    test('应该能够处理删除不存在的收藏', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 删除不存在的收藏不应该报错
      await expect(userModel.removeFavorite(openId, 'non-existent-calculator'))
        .resolves.not.toThrow();
      
      const userData = await userModel.getUserData(openId);
      expect(userData.favorites).toHaveLength(0);
    });
  });

  describe('收藏列表管理测试', () => {
    test('应该能够获取收藏列表', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const calculators = ['tax-calculator', 'loan-calculator', 'bmi-calculator'];
      
      for (const calculator of calculators) {
        await userModel.addFavorite(openId, calculator);
      }
      
      const favorites = await userModel.getFavorites(openId);
      expect(favorites).toHaveLength(3);
      expect(favorites).toEqual(expect.arrayContaining(calculators));
    });

    test('应该能够检查计算器是否已收藏', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.addFavorite(openId, 'tax-calculator');
      
      const isFavorited = await userModel.isFavorite(openId, 'tax-calculator');
      const isNotFavorited = await userModel.isFavorite(openId, 'loan-calculator');
      
      expect(isFavorited).toBe(true);
      expect(isNotFavorited).toBe(false);
    });

    test('应该能够获取收藏数量', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      expect(await userModel.getFavoriteCount(openId)).toBe(0);
      
      await userModel.addFavorite(openId, 'tax-calculator');
      expect(await userModel.getFavoriteCount(openId)).toBe(1);
      
      await userModel.addFavorite(openId, 'loan-calculator');
      expect(await userModel.getFavoriteCount(openId)).toBe(2);
      
      await userModel.removeFavorite(openId, 'tax-calculator');
      expect(await userModel.getFavoriteCount(openId)).toBe(1);
    });

    test('应该能够清空所有收藏', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加多个收藏
      const calculators = ['calc-1', 'calc-2', 'calc-3'];
      for (const calculator of calculators) {
        await userModel.addFavorite(openId, calculator);
      }
      
      expect(await userModel.getFavoriteCount(openId)).toBe(3);
      
      // 清空收藏
      await userModel.clearFavorites(openId);
      
      expect(await userModel.getFavoriteCount(openId)).toBe(0);
      const favorites = await userModel.getFavorites(openId);
      expect(favorites).toHaveLength(0);
    });
  });

  describe('收藏分类和标签测试', () => {
    test('应该能够为收藏添加分类', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.addFavoriteWithCategory(openId, 'tax-calculator', 'finance');
      await userModel.addFavoriteWithCategory(openId, 'bmi-calculator', 'health');
      
      const financeCalculators = await userModel.getFavoritesByCategory(openId, 'finance');
      const healthCalculators = await userModel.getFavoritesByCategory(openId, 'health');
      
      expect(financeCalculators).toContain('tax-calculator');
      expect(healthCalculators).toContain('bmi-calculator');
    });

    test('应该能够为收藏添加标签', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.addFavoriteWithTags(openId, 'tax-calculator', ['finance', 'tax', 'work']);
      
      const taggedFavorites = await userModel.getFavoritesByTag(openId, 'finance');
      expect(taggedFavorites).toContain('tax-calculator');
      
      const workFavorites = await userModel.getFavoritesByTag(openId, 'work');
      expect(workFavorites).toContain('tax-calculator');
    });

    test('应该能够获取收藏的分类统计', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.addFavoriteWithCategory(openId, 'tax-calculator', 'finance');
      await userModel.addFavoriteWithCategory(openId, 'loan-calculator', 'finance');
      await userModel.addFavoriteWithCategory(openId, 'bmi-calculator', 'health');
      
      const categoryStats = await userModel.getFavoriteCategoryStats(openId);
      
      expect(categoryStats.finance).toBe(2);
      expect(categoryStats.health).toBe(1);
    });
  });

  describe('收藏同步测试', () => {
    test('应该能够导出收藏数据', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      await userModel.addFavoriteWithCategory(openId, 'tax-calculator', 'finance');
      await userModel.addFavoriteWithTags(openId, 'bmi-calculator', ['health', 'personal']);
      
      const exportData = await userModel.exportFavorites(openId);
      
      expect(exportData).toBeDefined();
      expect(exportData.favorites).toHaveLength(2);
      expect(exportData.exportTime).toBeDefined();
      expect(exportData.version).toBeDefined();
    });

    test('应该能够导入收藏数据', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const importData = {
        favorites: [
          { id: 'tax-calculator', category: 'finance', tags: ['tax', 'work'] },
          { id: 'bmi-calculator', category: 'health', tags: ['health', 'personal'] }
        ],
        version: '1.0.0',
        exportTime: Date.now()
      };
      
      await userModel.importFavorites(openId, importData);
      
      const favorites = await userModel.getFavorites(openId);
      expect(favorites).toHaveLength(2);
      expect(favorites).toContain('tax-calculator');
      expect(favorites).toContain('bmi-calculator');
    });

    test('应该能够合并导入的收藏数据', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 先添加一些收藏
      await userModel.addFavorite(openId, 'existing-calculator');
      
      const importData = {
        favorites: [
          { id: 'tax-calculator', category: 'finance' },
          { id: 'existing-calculator', category: 'tools' } // 重复的收藏
        ],
        version: '1.0.0'
      };
      
      await userModel.importFavorites(openId, importData, { merge: true });
      
      const favorites = await userModel.getFavorites(openId);
      expect(favorites).toHaveLength(2); // 不应该重复
      expect(favorites).toContain('existing-calculator');
      expect(favorites).toContain('tax-calculator');
    });
  });

  describe('收藏功能调试测试', () => {
    test('应该能够正确保存和获取收藏数据', async () => {
      const openId = 'debug-user-1';
      await userModel.initializeUser(openId);
      
      // 检查初始化后的状态
      let userData = userModel.userCache.get(openId);
      
      // 添加第一个收藏
      await userModel.addFavorite(openId, 'tax-calculator');
      
      // 检查添加后的状态
      userData = userModel.userCache.get(openId);
      
      // 验证收藏是否正确保存
      expect(userData.favorites).toContain('tax-calculator');
      expect(userData.favorites).toHaveLength(1);
      
      // 添加第二个收藏
      await userModel.addFavorite(openId, 'loan-calculator');
      
      // 检查添加后的状态
      userData = userModel.userCache.get(openId);
      
      // 验证两个收藏都存在
      expect(userData.favorites).toContain('tax-calculator');
      expect(userData.favorites).toContain('loan-calculator');
      expect(userData.favorites).toHaveLength(2);
      
      // 通过getFavorites获取收藏
      const favorites = await userModel.getFavorites(openId);
      expect(favorites).toEqual(userData.favorites);
      
      // 通过getUserData获取
      const userDataFromMethod = await userModel.getUserData(openId);
      expect(userDataFromMethod.favorites).toEqual(userData.favorites);
      expect(userDataFromMethod.favorites).toHaveLength(2);
    });
 
    test('应该能够直接测试getUserData方法', async () => {
      const openId = 'debug-user-2';
      await userModel.initializeUser(openId);
      
      // 添加收藏
      await userModel.addFavorite(openId, 'test-calculator');
      
      // 通过getUserData获取
      const userDataFromMethod = await userModel.getUserData(openId);
      expect(userDataFromMethod).toBeDefined();
      expect(userDataFromMethod.favorites).toContain('test-calculator');
       
      // 再添加一个收藏
      await userModel.addFavorite(openId, 'another-calculator');
       
      // 通过getUserData再次获取
      const userData = await userModel.getUserData(openId);
      expect(userData.favorites).toContain('test-calculator');
      expect(userData.favorites).toContain('another-calculator');
      expect(userData.favorites).toHaveLength(2);
    });
 
    test('应该能够测试存储和加载方法', async () => {
      const openId = 'debug-user-3';
      await userModel.initializeUser(openId);
      
      // 添加收藏
      await userModel.addFavorite(openId, 'storage-test-calculator');
      
      // 从缓存获取
      const userDataFromCache = userModel.userCache.get(openId);
      
      // 检查存储中是否已经有数据
      const existingData = await userModel.loadFromStorage(openId);
      
      // 测试保存到存储
      await userModel.saveToStorage(openId);
      
      // 检查存储键
      const storageKey = `user_data_${openId}`;
      
      // 直接从mockWx获取数据
      const directStorageData = global.mockWx.getStorageSync(storageKey);
      
      // 测试从存储加载
      const userDataFromStorage = await userModel.loadFromStorage(openId);
      
      // 比较数据
      if (userDataFromStorage) {
        expect(userDataFromStorage.favorites).toEqual(userDataFromCache.favorites);
        expect(userDataFromStorage.favorites).toHaveLength(1);
        expect(userDataFromStorage.favorites).toContain('storage-test-calculator');
      } else {
        throw new Error('从存储加载的数据为空');
      }
    });
 
    test('应该能够直接测试getUserData方法在添加收藏后的行为', async () => {
      const openId = 'debug-user-4';
      await userModel.initializeUser(openId);
      
      // 直接从缓存获取初始数据
      let userDataFromCache = userModel.userCache.get(openId);
      
      // 添加收藏
      await userModel.addFavorite(openId, 'test-calculator-1');
      
      // 再次从缓存获取
      userDataFromCache = userModel.userCache.get(openId);
      
      // 通过getUserData获取
      const userDataFromMethod = await userModel.getUserData(openId);
      
      // 比较两个数据是否一致
      expect(userDataFromMethod.favorites).toEqual(userDataFromCache.favorites);
      expect(userDataFromMethod.favorites).toHaveLength(1);
    });
 
    test('应该能够逐步调试收藏问题', async () => {
      const openId = 'debug-user-5';
      
      // 步骤1: 初始化用户
      await userModel.initializeUser(openId);
      
      // 步骤2: 检查初始状态
      const userData = userModel.userCache.get(openId);
      expect(userData.favorites).toEqual([]);
      
      // 步骤3: 添加第一个收藏
      await userModel.addFavorite(openId, 'test-calc-1');
      
      // 步骤4: 检查添加后的状态
      const updatedUserData = userModel.userCache.get(openId);
      expect(updatedUserData.favorites).toHaveLength(1);
      expect(updatedUserData.favorites).toContain('test-calc-1');
      
      // 步骤5: 验证缓存中的数据
      const userDataFromCache = userModel.userCache.get(openId);
      expect(userDataFromCache.favorites).toEqual(updatedUserData.favorites);
      
      // 步骤6: 测试getFavorites方法
      const favorites = await userModel.getFavorites(openId);
      expect(favorites).toEqual(updatedUserData.favorites);
    });
  });
});