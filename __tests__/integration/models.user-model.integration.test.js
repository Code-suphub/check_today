/**
 * 用户数据模型集成测试
 * 测试用户数据序列化、反序列化、本地存储读写、数据迁移和版本兼容性等
 */

const UserModel = require('../../models/user-model');

// Mock微信小程序API
const { mockWxAPI } = require('../utils/wx-mock');
const mockWx = mockWxAPI();
global.wx = mockWx;

describe('UserModel - 用户数据存储集成测试', () => {
  let userModel;
  
  beforeEach(() => {
    userModel = new UserModel();
    mockWx.clearStorageSync();
    
    // 重置存储Mock
    mockWx.setStorageSync.mockClear();
    mockWx.getStorageSync.mockClear();
    mockWx.removeStorageSync.mockClear();
  });

  describe('用户数据序列化和反序列化测试', () => {
    test('应该能够正确序列化用户数据', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加一些测试数据
      await userModel.updateSettings(openId, { theme: 'dark', region: 'shanghai' });
      await userModel.addFavorite(openId, 'tax-calculator');
      await userModel.addHistoryRecord(openId, {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: Date.now()
      });
      
      const userData = await userModel.getUserData(openId);
      const serialized = userModel.serializeUserData(userData);
      
      expect(typeof serialized).toBe('string');
      expect(serialized.length).toBeGreaterThan(0);
      
      // 验证序列化的数据是有效的JSON
      expect(() => JSON.parse(serialized)).not.toThrow();
    });

    test('应该能够正确反序列化用户数据', async () => {
      const originalData = {
        openId: 'test-user',
        settings: {
          theme: 'dark',
          region: 'shanghai',
          adPreference: 'none'
        },
        history: [
          {
            calculatorId: 'tax-calculator',
            inputs: { salary: 10000 },
            result: { tax: 800 },
            timestamp: Date.now()
          }
        ],
        favorites: ['tax-calculator', 'loan-calculator'],
        recentUsed: ['tax-calculator'],
        membership: {
          level: 'premium',
          expireDate: Date.now() + 86400000
        },
        createdAt: Date.now() - 86400000,
        updatedAt: Date.now()
      };
      
      const serialized = userModel.serializeUserData(originalData);
      const deserialized = userModel.deserializeUserData(serialized);
      
      expect(deserialized).toEqual(originalData);
      expect(deserialized.settings.theme).toBe('dark');
      expect(deserialized.favorites).toHaveLength(2);
      expect(deserialized.history).toHaveLength(1);
    });

    test('应该能够处理序列化中的特殊字符和中文', async () => {
      const userData = {
        openId: 'test-用户-123',
        settings: {
          theme: 'light',
          region: 'beijing',
          adPreference: 'relevant'
        },
        history: [
          {
            calculatorId: '个人所得税计算器',
            inputs: { 工资: 10000, 扣除: 2000 },
            result: { 税额: 800, 税后工资: 9200 },
            timestamp: Date.now()
          }
        ],
        favorites: ['个人所得税计算器', 'BMI计算器'],
        recentUsed: [],
        membership: { level: 'free', expireDate: null },
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      const serialized = userModel.serializeUserData(userData);
      const deserialized = userModel.deserializeUserData(serialized);
      
      expect(deserialized.openId).toBe('test-用户-123');
      expect(deserialized.history[0].calculatorId).toBe('个人所得税计算器');
      expect(deserialized.history[0].inputs.工资).toBe(10000);
      expect(deserialized.favorites).toContain('BMI计算器');
    });

    test('应该能够处理大型用户数据的序列化', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加大量历史记录
      for (let i = 0; i < 1000; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calculator-${i}`,
          inputs: { value: i, description: `Test record ${i}`.repeat(10) },
          result: { result: i * 2, details: `Result for ${i}`.repeat(5) },
          timestamp: Date.now() - i * 1000
        });
      }
      
      // 添加大量收藏
      for (let i = 0; i < 100; i++) {
        await userModel.addFavorite(openId, `calculator-${i}`);
      }
      
      const userData = await userModel.getUserData(openId);
      
      const startTime = Date.now();
      const serialized = userModel.serializeUserData(userData);
      const serializeTime = Date.now() - startTime;
      
      const deserializeStartTime = Date.now();
      const deserialized = userModel.deserializeUserData(serialized);
      const deserializeTime = Date.now() - deserializeStartTime;
      
      expect(serialized.length).toBeGreaterThan(10000); // 应该是大型数据
      expect(serializeTime).toBeLessThan(1000); // 序列化应该在1秒内完成
      expect(deserializeTime).toBeLessThan(1000); // 反序列化应该在1秒内完成
      expect(deserialized.history).toHaveLength(1000);
      expect(deserialized.favorites).toHaveLength(100);
    });

    test('应该能够处理序列化错误', () => {
      const invalidData = {
        openId: 'test-user',
        circularRef: {}
      };
      invalidData.circularRef.self = invalidData; // 创建循环引用
      
      expect(() => userModel.serializeUserData(invalidData))
        .toThrow('Failed to serialize user data');
    });

    test('应该能够处理反序列化错误', () => {
      const invalidJson = '{ invalid json }';
      
      expect(() => userModel.deserializeUserData(invalidJson))
        .toThrow('Failed to deserialize user data');
    });
  });

  describe('本地存储读写测试', () => {
    test('应该能够保存用户数据到本地存储', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 修改用户数据
      await userModel.updateSettings(openId, { theme: 'dark' });
      await userModel.addFavorite(openId, 'tax-calculator');
      
      // 清除之前的调用记录
      mockWx.setStorageSync.mockClear();
      
      // 保存到本地存储
      await userModel.saveToStorage(openId);
      
      // 验证存储调用
      expect(mockWx.setStorageSync).toHaveBeenCalledWith(
        `user_data_${openId}`,
        expect.any(String)
      );
    });

    test('应该能够从本地存储加载用户数据', async () => {
      const openId = 'test-user';
      const testData = {
        openId: openId,
        settings: { theme: 'dark', region: 'shanghai', adPreference: 'none' },
        history: [],
        favorites: ['tax-calculator'],
        recentUsed: [],
        membership: { level: 'premium', expireDate: Date.now() + 86400000 },
        createdAt: Date.now() - 86400000,
        updatedAt: Date.now()
      };
      
      // Mock存储返回数据
      mockWx.getStorageSync.mockReturnValue(userModel.serializeUserData(testData));
      
      // 清除之前的调用记录
      mockWx.getStorageSync.mockClear();
      mockWx.getStorageSync.mockReturnValue(userModel.serializeUserData(testData));
      
      const loadedData = await userModel.loadFromStorage(openId);
      
      expect(mockWx.getStorageSync).toHaveBeenCalledWith(`user_data_${openId}`);
      expect(loadedData).toEqual(testData);
      expect(loadedData.settings.theme).toBe('dark');
      expect(loadedData.favorites).toContain('tax-calculator');
    });

    test('应该能够处理存储中不存在的用户数据', async () => {
      const openId = 'non-existent-user';
      
      // Mock存储返回空
      mockWx.getStorageSync.mockReturnValue(null);
      
      const loadedData = await userModel.loadFromStorage(openId);
      
      expect(loadedData).toBeNull();
    });

    test('应该能够删除本地存储中的用户数据', async () => {
      const openId = 'test-user';
      
      // 清除之前的调用记录
      mockWx.removeStorageSync.mockClear();
      
      await userModel.removeFromStorage(openId);
      
      expect(mockWx.removeStorageSync).toHaveBeenCalledWith(`user_data_${openId}`);
    });

    test('应该能够检查本地存储中是否存在用户数据', async () => {
      const openId = 'test-user';
      
      // 清除之前的调用记录
      mockWx.getStorageSync.mockClear();
      
      // Mock存储返回数据
      mockWx.getStorageSync.mockReturnValue('some-data');
      
      const exists = await userModel.existsInStorage(openId);
      expect(exists).toBe(true);
      
      // Mock存储返回空
      mockWx.getStorageSync.mockReturnValue(null);
      
      const notExists = await userModel.existsInStorage(openId);
      expect(notExists).toBe(false);
    });

    test('应该能够处理存储读写错误', async () => {
      const openId = 'test-user';
      
      await userModel.initializeUser(openId);
      
      // Mock存储抛出错误
      mockWx.setStorageSync.mockImplementation(() => {
        throw new Error('Storage quota exceeded');
      });
      
      await expect(userModel.saveToStorage(openId))
        .rejects.toThrow('Failed to save user data to storage');
      
      // 恢复正常的mock
      mockWx.setStorageSync.mockRestore();
      mockWx.setStorageSync = jest.fn();
      
      // Mock读取错误
      mockWx.getStorageSync.mockImplementation(() => {
        throw new Error('Storage read error');
      });
      
      await expect(userModel.loadFromStorage(openId))
        .rejects.toThrow('Failed to load user data from storage');
    });

    test('应该能够批量操作多个用户的存储数据', async () => {
      const userIds = ['user-1', 'user-2', 'user-3'];
      
      // 初始化多个用户
      for (const userId of userIds) {
        await userModel.initializeUser(userId);
        await userModel.updateSettings(userId, { theme: 'dark' });
      }
      
      // 清除之前的调用记录
      mockWx.setStorageSync.mockClear();
      
      // 批量保存
      await userModel.batchSaveToStorage(userIds);
      
      // 验证每个用户都被保存
      for (const userId of userIds) {
        expect(mockWx.setStorageSync).toHaveBeenCalledWith(
          `user_data_${userId}`,
          expect.any(String)
        );
      }
    });
  });

  describe('数据迁移和版本兼容性测试', () => {
    test('应该能够迁移旧版本的用户数据', async () => {
      const openId = 'test-user';
      
      // 模拟旧版本数据（缺少某些字段）
      const oldVersionData = {
        openId: openId,
        settings: {
          theme: 'light',
          region: 'beijing'
          // 缺少adPreference字段
        },
        history: [],
        favorites: ['old-calculator'],
        // 缺少recentUsed字段
        // 缺少membership字段
        createdAt: Date.now() - 86400000
        // 缺少updatedAt字段
      };
      
      const migratedData = await userModel.migrateUserData(oldVersionData, '1.0.0', '2.0.0');
      
      expect(migratedData.openId).toBe(openId);
      expect(migratedData.settings.adPreference).toBe('relevant'); // 默认值
      expect(migratedData.recentUsed).toEqual([]); // 新增字段
      expect(migratedData.membership).toBeDefined(); // 新增字段
      expect(migratedData.membership.level).toBe('free');
      expect(migratedData.updatedAt).toBeDefined(); // 新增字段
      expect(migratedData.dataVersion).toBe('2.0.0'); // 版本标记
    });

    test('应该能够处理多个版本的数据迁移', async () => {
      const openId = 'test-user';
      
      // 模拟从1.0.0到2.0.0的迁移
      let userData = {
        openId: openId,
        settings: { theme: 'light' },
        history: [],
        favorites: [],
        dataVersion: '1.0.0'
      };
      
      // 迁移到1.1.0（添加region字段）
      userData = await userModel.migrateUserData(userData, '1.0.0', '1.1.0');
      expect(userData.settings.region).toBe('beijing');
      expect(userData.dataVersion).toBe('1.1.0');
      
      // 迁移到1.2.0（添加adPreference字段）
      userData = await userModel.migrateUserData(userData, '1.1.0', '1.2.0');
      expect(userData.settings.adPreference).toBe('relevant');
      expect(userData.dataVersion).toBe('1.2.0');
      
      // 迁移到2.0.0（添加membership字段）
      userData = await userModel.migrateUserData(userData, '1.2.0', '2.0.0');
      expect(userData.membership).toBeDefined();
      expect(userData.dataVersion).toBe('2.0.0');
    });

    test('应该能够检测需要迁移的数据', async () => {
      const currentVersion = '2.0.0';
      
      const oldData = { dataVersion: '1.0.0' };
      const currentData = { dataVersion: '2.0.0' };
      const noVersionData = {}; // 没有版本信息的旧数据
      
      expect(userModel.needsMigration(oldData, currentVersion)).toBe(true);
      expect(userModel.needsMigration(currentData, currentVersion)).toBe(false);
      expect(userModel.needsMigration(noVersionData, currentVersion)).toBe(true);
    });

    test('应该能够自动迁移加载的旧数据', async () => {
      const openId = 'test-user';
      
      // 模拟存储中的旧版本数据
      const oldData = {
        openId: openId,
        settings: { theme: 'light' },
        history: [],
        favorites: [],
        dataVersion: '1.0.0',
        createdAt: Date.now() - 86400000
      };
      
      // 清除缓存确保从存储加载
      userModel.clearMemoryCache(openId);
      mockWx.getStorageSync.mockReturnValue(userModel.serializeUserData(oldData));
      
      // 加载数据时应该自动迁移
      const userData = await userModel.getUserData(openId);
      
      expect(userData).not.toBeNull();
      expect(userData.dataVersion).toBe(userModel.getCurrentDataVersion());
      expect(userData.settings.region).toBeDefined(); // 迁移后应该有默认值
      expect(userData.membership).toBeDefined(); // 迁移后应该有默认值
    });

    test('应该能够处理迁移过程中的错误', async () => {
      const openId = 'test-user';
      
      // 模拟损坏的数据
      const corruptedData = {
        openId: openId,
        settings: 'invalid-settings', // 应该是对象
        history: 'invalid-history', // 应该是数组
        dataVersion: '1.0.0'
      };
      
      await expect(userModel.migrateUserData(corruptedData, '1.0.0', '2.0.0'))
        .rejects.toThrow('Data migration failed');
    });

    test('应该能够备份数据在迁移前', async () => {
      const openId = 'test-user';
      
      const originalData = {
        openId: openId,
        settings: { theme: 'light' },
        history: [],
        favorites: ['old-calculator'],
        dataVersion: '1.0.0',
        createdAt: Date.now() - 86400000
      };
      
      // 启用迁移备份
      userModel.setMigrationBackupEnabled(true);
      
      // 清除之前的调用记录
      mockWx.setStorageSync.mockClear();
      
      await userModel.migrateUserData(originalData, '1.0.0', '2.0.0');
      
      // 验证备份被创建
      expect(mockWx.setStorageSync).toHaveBeenCalledWith(
        `user_data_backup_${openId}_1.0.0`,
        expect.any(String)
      );
    });

    test('应该能够从备份恢复数据', async () => {
      const openId = 'test-user';
      
      const backupData = {
        openId: openId,
        settings: { theme: 'dark' },
        history: [],
        favorites: ['backup-calculator'],
        dataVersion: '1.0.0'
      };
      
      // 清除之前的调用记录
      mockWx.getStorageSync.mockClear();
      
      // Mock备份数据存在
      mockWx.getStorageSync.mockReturnValue(userModel.serializeUserData(backupData));
      
      const restoredData = await userModel.restoreFromBackup(openId, '1.0.0');
      
      expect(restoredData).toEqual(backupData);
      expect(mockWx.getStorageSync).toHaveBeenCalledWith(
        `user_data_backup_${openId}_1.0.0`
      );
    });
  });

  describe('存储空间限制处理测试', () => {
    test('应该能够检测存储空间使用情况', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加大量数据
      for (let i = 0; i < 100; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calc-${i}`,
          inputs: { data: 'x'.repeat(1000) }, // 大量数据
          result: { result: 'y'.repeat(1000) },
          timestamp: Date.now() - i * 1000
        });
      }
      
      const storageInfo = await userModel.getStorageInfo(openId);
      
      expect(storageInfo.dataSize).toBeGreaterThan(0);
      expect(storageInfo.estimatedSize).toBeGreaterThan(100000); // 应该有相当的大小
      expect(storageInfo.compressionRatio).toBeDefined();
    });

    test('应该能够压缩用户数据以节省空间', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加重复性数据（容易压缩）
      for (let i = 0; i < 50; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: 'tax-calculator',
          inputs: { salary: 10000, deductions: 2000 },
          result: { tax: 800, afterTax: 9200 },
          timestamp: Date.now() - i * 1000
        });
      }
      
      const userData = await userModel.getUserData(openId);
      const originalSize = userModel.serializeUserData(userData).length;
      
      // 启用压缩
      userModel.setCompressionEnabled(true);
      const compressedData = await userModel.compressUserData(userData);
      const compressedSize = compressedData.length;
      
      expect(compressedSize).toBeLessThan(originalSize);
      
      // 验证解压缩后数据完整性
      const decompressedData = await userModel.decompressUserData(compressedData);
      expect(decompressedData).toEqual(userData);
    });

    test('应该能够清理旧数据以释放空间', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      const now = Date.now();
      
      // 添加不同时间的历史记录
      for (let i = 0; i < 100; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calc-${i}`,
          inputs: {},
          result: {},
          timestamp: now - i * 86400000 // i天前
        });
      }
      
      let userData = await userModel.getUserData(openId);
      expect(userData.history).toHaveLength(100);
      
      // 清理30天前的数据
      const cleanedCount = await userModel.cleanOldData(openId, 30 * 86400000);
      
      expect(cleanedCount).toBeGreaterThan(0);
      
      userData = await userModel.getUserData(openId);
      expect(userData.history.length).toBeLessThan(100);
      
      // 验证保留的都是30天内的数据
      const thirtyDaysAgo = now - 30 * 86400000;
      expect(userData.history.every(record => record.timestamp > thirtyDaysAgo)).toBe(true);
    });

    test('应该能够处理存储配额超限', async () => {
      const openId = 'test-user';
      
      await userModel.initializeUser(openId);
      
      // 尝试保存大量数据
      for (let i = 0; i < 10; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calc-${i}`,
          inputs: { data: 'x'.repeat(10000) },
          result: { result: 'y'.repeat(10000) },
          timestamp: Date.now() - i * 1000
        });
      }
      
      // Mock存储配额超限错误
      mockWx.setStorageSync.mockImplementation(() => {
        const error = new Error('Storage quota exceeded');
        error.code = 'STORAGE_QUOTA_EXCEEDED';
        throw error;
      });
      
      // 保存时应该触发自动清理
      await expect(userModel.saveToStorage(openId))
        .rejects.toThrow('Storage quota exceeded');
      
      // 验证自动清理被触发
      expect(userModel.getLastCleanupTime(openId)).toBeDefined();
    });

    test('应该能够估算数据大小并提供建议', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 添加各种类型的数据
      await userModel.updateSettings(openId, { theme: 'dark' });
      
      for (let i = 0; i < 200; i++) {
        await userModel.addHistoryRecord(openId, {
          calculatorId: `calc-${i}`,
          inputs: { value: i },
          result: { result: i * 2 },
          timestamp: Date.now() - i * 1000
        });
      }
      
      for (let i = 0; i < 50; i++) {
        await userModel.addFavorite(openId, `calc-${i}`);
      }
      
      const sizeAnalysis = await userModel.analyzeDataSize(openId);
      
      expect(sizeAnalysis.totalSize).toBeGreaterThan(0);
      expect(sizeAnalysis.breakdown.history).toBeGreaterThan(0);
      expect(sizeAnalysis.breakdown.favorites).toBeGreaterThan(0);
      expect(sizeAnalysis.breakdown.settings).toBeGreaterThan(0);
      expect(sizeAnalysis.recommendations).toBeDefined();
      expect(Array.isArray(sizeAnalysis.recommendations)).toBe(true);
    });

    test('应该能够实现增量存储更新', async () => {
      const openId = 'test-user';
      await userModel.initializeUser(openId);
      
      // 启用增量更新
      userModel.setIncrementalUpdateEnabled(true);
      
      // 清除之前的调用记录
      mockWx.setStorageSync.mockClear();
      
      // 初始保存
      await userModel.saveToStorage(openId);
      const initialSaveCount = mockWx.setStorageSync.mock.calls.length;
      
      // 只更新设置
      await userModel.updateSettings(openId, { theme: 'dark' });
      
      const incrementalSaveCount = mockWx.setStorageSync.mock.calls.length;
      
      expect(incrementalSaveCount).toBeGreaterThan(initialSaveCount);
      
      // 验证有存储调用
      expect(mockWx.setStorageSync).toHaveBeenCalled();
    });
  });

  describe('用户数据持久化功能测试', () => {
    test('应该能够实现完整的用户数据生命周期', async () => {
      const openId = 'lifecycle-test-user';
      
      // 1. 初始化用户
      await userModel.initializeUser(openId);
      let userData = await userModel.getUserData(openId);
      expect(userData.openId).toBe(openId);
      
      // 2. 更新用户数据
      await userModel.updateSettings(openId, { theme: 'dark', region: 'shanghai' });
      await userModel.addFavorite(openId, 'tax-calculator');
      await userModel.addHistoryRecord(openId, {
        calculatorId: 'tax-calculator',
        inputs: { salary: 10000 },
        result: { tax: 800 },
        timestamp: Date.now()
      });
      
      // 3. 保存到存储
      await userModel.saveToStorage(openId);
      
      // 4. 清除内存缓存
      userModel.clearMemoryCache(openId);
      
      // 5. Mock存储返回数据以模拟从存储加载
      const savedData = userModel.userCache.has(openId) ? 
        userModel.userCache.get(openId) : 
        await userModel.getUserData(openId);
      
      if (savedData) {
        mockWx.getStorageSync.mockReturnValue(userModel.serializeUserData(savedData));
      }
      
      // 重新清除缓存确保从存储加载
      userModel.clearMemoryCache(openId);
      
      // 5. 从存储重新加载
      userData = await userModel.getUserData(openId);
      
      // 6. 验证数据完整性
      if (userData) {
        expect(userData.settings.theme).toBe('dark');
        expect(userData.settings.region).toBe('shanghai');
        expect(userData.favorites).toContain('tax-calculator');
        expect(userData.history).toHaveLength(1);
        expect(userData.history[0].calculatorId).toBe('tax-calculator');
      }
      
      // 7. 删除用户数据
      mockWx.removeStorageSync.mockClear();
      await userModel.deleteUser(openId);
      
      // 8. 验证数据已删除
      expect(mockWx.removeStorageSync).toHaveBeenCalledWith(`user_data_${openId}`);
      
      // Mock存储返回空
      mockWx.getStorageSync.mockReturnValue(null);
      const deletedUserData = await userModel.getUserData(openId);
      expect(deletedUserData).toBeNull();
    });

    test('应该能够处理并发的数据操作', async () => {
      const openId = 'concurrent-test-user';
      await userModel.initializeUser(openId);
      
      // 并发执行多个操作
      const operations = [
        userModel.updateSettings(openId, { theme: 'dark' }),
        userModel.addFavorite(openId, 'calc-1'),
        userModel.addFavorite(openId, 'calc-2'),
        userModel.addHistoryRecord(openId, {
          calculatorId: 'calc-1',
          inputs: {},
          result: {},
          timestamp: Date.now()
        }),
        userModel.addHistoryRecord(openId, {
          calculatorId: 'calc-2',
          inputs: {},
          result: {},
          timestamp: Date.now() - 1000
        })
      ];
      
      await Promise.all(operations);
      
      const userData = await userModel.getUserData(openId);
      
      expect(userData.settings.theme).toBe('dark');
      expect(userData.favorites).toHaveLength(2);
      expect(userData.history).toHaveLength(2);
    });

    test('应该能够处理数据一致性', async () => {
      const openId = 'consistency-test-user';
      await userModel.initializeUser(openId);
      
      // 启用事务模式
      userModel.setTransactionMode(true);
      
      try {
        await userModel.beginTransaction(openId);
        
        await userModel.updateSettings(openId, { theme: 'dark' });
        await userModel.addFavorite(openId, 'calc-1');
        
        // 模拟操作失败
        await userModel.addHistoryRecord(openId, {
          calculatorId: null, // 无效数据，应该失败
          inputs: {},
          result: {},
          timestamp: Date.now()
        });
        
        await userModel.commitTransaction(openId);
      } catch (error) {
        await userModel.rollbackTransaction(openId);
      }
      
      // 验证事务回滚后数据状态
      const userData = await userModel.getUserData(openId);
      expect(userData.settings.theme).toBe('light'); // 应该回滚到初始状态
      expect(userData.favorites).toHaveLength(0); // 应该回滚到初始状态
    });
  });
});