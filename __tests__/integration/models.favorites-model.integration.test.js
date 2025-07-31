/**
 * 收藏功能模型集成测试
 * 测试与用户模型和历史记录的集成、数据持久化、存储管理等
 */

const FavoritesModel = require('../../models/favorites-model');
const UserModel = require('../../models/user-model');
const HistoryModel = require('../../models/history-model');

// Mock微信小程序API
const { mockWxAPI } = require('../utils/wx-mock');
const mockWx = mockWxAPI();
global.mockWx = mockWx;
global.wx = mockWx;

describe('FavoritesModel - 与用户模型集成测试', () => {
  let favoritesModel;
  let userModel;
  
  beforeEach(() => {
    favoritesModel = new FavoritesModel();
    userModel = new UserModel();
    mockWx.clearStorageSync();
    
    // 重置存储Mock
    mockWx.setStorageSync.mockClear();
    mockWx.getStorageSync.mockClear();
    mockWx.removeStorageSync.mockClear();
  });

  describe('用户收藏数据同步测试', () => {
    test('应该能够与用户模型同步收藏数据', async () => {
      const openId = 'test-user';
      
      // 初始化用户
      await userModel.initializeUser(openId);
      
      // 通过收藏模型添加收藏
      await favoritesModel.addFavorite(openId, 'tax-calculator');
      await favoritesModel.addFavorite(openId, 'loan-calculator');
      
      // 同步到用户模型
      await favoritesModel.syncToUserModel(openId, userModel);
      
      // 验证用户模型中的收藏数据
      const userData = await userModel.getUserData(openId);
      expect(userData.favorites).toHaveLength(2);
      expect(userData.favorites).toContain('tax-calculator');
      expect(userData.favorites).toContain('loan-calculator');
    });

    test('应该能够从用户模型导入收藏数据', async () => {
      const openId = 'test-user';
      
      // 初始化用户并添加收藏到用户模型
      await userModel.initializeUser(openId);
      await userModel.addFavorite(openId, 'bmi-calculator');
      await userModel.addFavorite(openId, 'mortgage-calculator');
      
      // 从用户模型导入到收藏模型
      await favoritesModel.importFromUserModel(openId, userModel);
      
      // 验证收藏模型中的数据
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(2);
      expect(favorites).toContain('bmi-calculator');
      expect(favorites).toContain('mortgage-calculator');
    });

    test('应该能够处理用户模型和收藏模型的数据冲突', async () => {
      const openId = 'test-user';
      
      // 初始化用户
      await userModel.initializeUser(openId);
      
      // 在用户模型中添加收藏
      await userModel.addFavorite(openId, 'calc-1');
      await userModel.addFavorite(openId, 'calc-2');
      
      // 在收藏模型中添加不同的收藏
      await favoritesModel.addFavorite(openId, 'calc-2'); // 重复
      await favoritesModel.addFavorite(openId, 'calc-3');
      
      // 合并数据
      const mergeResult = await favoritesModel.mergeWithUserModel(openId, userModel);
      
      expect(mergeResult.conflicts).toHaveLength(1); // calc-2冲突
      expect(mergeResult.merged).toHaveLength(3); // 总共3个不重复的收藏
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(3);
      expect(favorites).toContain('calc-1');
      expect(favorites).toContain('calc-2');
      expect(favorites).toContain('calc-3');
    });

    test('应该能够监听用户模型的收藏变更', async () => {
      const openId = 'test-user';
      
      await userModel.initializeUser(openId);
      
      // 设置收藏模型监听用户模型变更
      const changeHandler = jest.fn();
      favoritesModel.onUserModelChange(openId, changeHandler);
      
      // 在用户模型中添加收藏
      await userModel.addFavorite(openId, 'new-calculator');
      
      // 触发同步
      await favoritesModel.syncFromUserModel(openId, userModel);
      
      expect(changeHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'favorite_added',
          calculatorId: 'new-calculator'
        })
      );
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toContain('new-calculator');
    });

    test('应该能够批量同步多个用户的收藏数据', async () => {
      const userIds = ['user-1', 'user-2', 'user-3'];
      
      // 初始化多个用户
      for (const userId of userIds) {
        await userModel.initializeUser(userId);
        await userModel.addFavorite(userId, `calc-${userId}`);
      }
      
      // 批量同步
      const syncResults = await favoritesModel.batchSyncFromUserModel(userIds, userModel);
      
      expect(syncResults).toHaveLength(3);
      
      for (let i = 0; i < userIds.length; i++) {
        const userId = userIds[i];
        expect(syncResults[i].openId).toBe(userId);
        expect(syncResults[i].success).toBe(true);
        
        const favorites = await favoritesModel.getFavorites(userId);
        expect(favorites).toContain(`calc-${userId}`);
      }
    });
  });

  describe('用户偏好设置集成测试', () => {
    test('应该能够根据用户地区设置推荐收藏分类', async () => {
      const openId = 'test-user';
      
      await userModel.initializeUser(openId);
      await userModel.updateRegion(openId, 'shanghai');
      
      // 获取基于地区的推荐分类
      const recommendedCategories = await favoritesModel.getRecommendedCategories(openId, userModel);
      
      expect(recommendedCategories).toContain('finance'); // 上海金融中心
      expect(recommendedCategories).toContain('real-estate'); // 房产相关
    });

    test('应该能够根据用户主题设置调整收藏展示', async () => {
      const openId = 'test-user';
      
      await userModel.initializeUser(openId);
      await userModel.updateTheme(openId, 'dark');
      
      await favoritesModel.addFavorite(openId, 'calc-1');
      
      // 获取适配主题的收藏展示配置
      const displayConfig = await favoritesModel.getDisplayConfig(openId, userModel);
      
      expect(displayConfig.theme).toBe('dark');
      expect(displayConfig.iconStyle).toBe('dark-mode');
      expect(displayConfig.backgroundColor).toMatch(/#[0-9a-f]{6}/i);
    });

    test('应该能够根据用户会员等级提供不同功能', async () => {
      const openId = 'test-user';
      
      await userModel.initializeUser(openId);
      
      // 测试免费用户限制
      let capabilities = await favoritesModel.getUserCapabilities(openId, userModel);
      expect(capabilities.maxFavorites).toBe(50);
      expect(capabilities.canCreateCustomCategories).toBe(false);
      expect(capabilities.canExportData).toBe(false);
      
      // 升级到高级会员
      const userData = await userModel.getUserData(openId);
      userData.membership.level = 'premium';
      userData.membership.expireDate = Date.now() + 86400000;
      userModel.userCache.set(openId, userData);
      await userModel.saveToStorage(openId);
      
      capabilities = await favoritesModel.getUserCapabilities(openId, userModel);
      expect(capabilities.maxFavorites).toBe(500);
      expect(capabilities.canCreateCustomCategories).toBe(true);
      expect(capabilities.canExportData).toBe(true);
    });
  });
});

describe('FavoritesModel - 与历史记录集成测试', () => {
  let favoritesModel;
  let historyModel;
  
  beforeEach(() => {
    favoritesModel = new FavoritesModel();
    historyModel = new HistoryModel();
    mockWx.clearStorageSync();
  });

  describe('基于历史记录的智能推荐测试', () => {
    test('应该能够基于使用历史推荐收藏', async () => {
      const openId = 'test-user';
      
      // 添加历史记录
      const historyRecords = [
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 10000 },
          result: { tax: 800 },
          timestamp: Date.now() - 1000
        },
        {
          calculatorId: 'tax-calculator',
          inputs: { salary: 12000 },
          result: { tax: 1000 },
          timestamp: Date.now() - 2000
        },
        {
          calculatorId: 'loan-calculator',
          inputs: { amount: 500000 },
          result: { payment: 2500 },
          timestamp: Date.now() - 3000
        }
      ];
      
      for (const record of historyRecords) {
        await historyModel.addRecord(openId, record);
      }
      
      // 获取基于历史的推荐收藏
      const recommendations = await favoritesModel.getRecommendationsFromHistory(openId, historyModel);
      
      expect(recommendations).toHaveLength(2);
      expect(recommendations[0].calculatorId).toBe('tax-calculator'); // 使用频率最高
      expect(recommendations[0].score).toBeGreaterThan(recommendations[1].score);
      expect(recommendations[1].calculatorId).toBe('loan-calculator');
    });

    test('应该能够分析收藏和历史记录的关联性', async () => {
      const openId = 'test-user';
      
      // 添加收藏
      await favoritesModel.addFavorite(openId, 'tax-calculator');
      await favoritesModel.addFavorite(openId, 'bmi-calculator');
      
      // 添加历史记录
      await historyModel.addRecord(openId, {
        calculatorId: 'tax-calculator',
        inputs: {},
        result: {},
        timestamp: Date.now() - 1000
      });
      
      await historyModel.addRecord(openId, {
        calculatorId: 'loan-calculator', // 未收藏但有使用记录
        inputs: {},
        result: {},
        timestamp: Date.now() - 2000
      });
      
      // 分析关联性
      const analysis = await favoritesModel.analyzeHistoryCorrelation(openId, historyModel);
      
      expect(analysis.favoriteUsageRate).toBe(0.5); // 50%的收藏有使用记录
      expect(analysis.unusedFavorites).toContain('bmi-calculator');
      expect(analysis.potentialFavorites).toContain('loan-calculator');
    });

    test('应该能够自动清理未使用的收藏', async () => {
      const openId = 'test-user';
      
      const now = Date.now();
      
      // 添加收藏
      await favoritesModel.addFavorite(openId, 'used-calculator');
      await favoritesModel.addFavorite(openId, 'unused-calculator');
      
      // 只为一个计算器添加历史记录
      await historyModel.addRecord(openId, {
        calculatorId: 'used-calculator',
        inputs: {},
        result: {},
        timestamp: now - 86400000 // 1天前
      });
      
      // 清理30天内未使用的收藏
      const cleanupResult = await favoritesModel.cleanupUnusedFavorites(
        openId, 
        historyModel, 
        30 * 24 * 60 * 60 * 1000
      );
      
      expect(cleanupResult.removed).toContain('unused-calculator');
      expect(cleanupResult.kept).toContain('used-calculator');
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(1);
      expect(favorites).toContain('used-calculator');
    });

    test('应该能够基于历史记录自动分类收藏', async () => {
      const openId = 'test-user';
      
      // 添加不同类型的历史记录
      const records = [
        { calculatorId: 'tax-calculator', inputs: {}, result: {}, timestamp: Date.now() - 1000 },
        { calculatorId: 'loan-calculator', inputs: {}, result: {}, timestamp: Date.now() - 2000 },
        { calculatorId: 'mortgage-calculator', inputs: {}, result: {}, timestamp: Date.now() - 3000 },
        { calculatorId: 'bmi-calculator', inputs: {}, result: {}, timestamp: Date.now() - 4000 }
      ];
      
      for (const record of records) {
        await historyModel.addRecord(openId, record);
      }
      
      // 添加收藏（不指定分类）
      for (const record of records) {
        await favoritesModel.addFavorite(openId, record.calculatorId);
      }
      
      // 基于历史记录自动分类
      const categorizationResult = await favoritesModel.autoCategorizeFavorites(openId, historyModel);
      
      expect(categorizationResult.categorized).toBeGreaterThan(0);
      
      const financeCalculators = await favoritesModel.getFavoritesByCategory(openId, 'finance');
      expect(financeCalculators).toContain('tax-calculator');
      expect(financeCalculators).toContain('loan-calculator');
      expect(financeCalculators).toContain('mortgage-calculator');
      
      const healthCalculators = await favoritesModel.getFavoritesByCategory(openId, 'health');
      expect(healthCalculators).toContain('bmi-calculator');
    });
  });

  describe('收藏使用统计测试', () => {
    test('应该能够统计收藏的使用频率', async () => {
      const openId = 'test-user';
      
      // 添加收藏
      await favoritesModel.addFavorite(openId, 'calc-1');
      await favoritesModel.addFavorite(openId, 'calc-2');
      
      // 添加使用记录
      for (let i = 0; i < 5; i++) {
        await historyModel.addRecord(openId, {
          calculatorId: 'calc-1',
          inputs: {},
          result: {},
          timestamp: Date.now() - i * 1000
        });
      }
      
      for (let i = 0; i < 2; i++) {
        await historyModel.addRecord(openId, {
          calculatorId: 'calc-2',
          inputs: {},
          result: {},
          timestamp: Date.now() - i * 1000
        });
      }
      
      // 获取使用统计
      const usageStats = await favoritesModel.getFavoriteUsageStats(openId, historyModel);
      
      expect(usageStats['calc-1'].usageCount).toBe(5);
      expect(usageStats['calc-2'].usageCount).toBe(2);
      expect(usageStats['calc-1'].lastUsed).toBeGreaterThan(usageStats['calc-2'].lastUsed);
    });

    test('应该能够按使用频率排序收藏', async () => {
      const openId = 'test-user';
      
      // 添加收藏
      const calculators = ['calc-1', 'calc-2', 'calc-3'];
      for (const calc of calculators) {
        await favoritesModel.addFavorite(openId, calc);
      }
      
      // 添加不同频率的使用记录
      const usageCounts = { 'calc-1': 3, 'calc-2': 1, 'calc-3': 5 };
      
      for (const [calcId, count] of Object.entries(usageCounts)) {
        for (let i = 0; i < count; i++) {
          await historyModel.addRecord(openId, {
            calculatorId: calcId,
            inputs: {},
            result: {},
            timestamp: Date.now() - i * 1000
          });
        }
      }
      
      // 按使用频率排序
      const sortedFavorites = await favoritesModel.getFavoritesSortedByUsage(openId, historyModel);
      
      expect(sortedFavorites[0]).toBe('calc-3'); // 使用最多
      expect(sortedFavorites[1]).toBe('calc-1');
      expect(sortedFavorites[2]).toBe('calc-2'); // 使用最少
    });

    test('应该能够生成收藏使用报告', async () => {
      const openId = 'test-user';
      
      // 添加收藏和历史记录
      await favoritesModel.addFavoriteWithCategory(openId, 'tax-calculator', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'bmi-calculator', 'health');
      
      const now = Date.now();
      const records = [
        { calculatorId: 'tax-calculator', timestamp: now - 86400000 }, // 1天前
        { calculatorId: 'tax-calculator', timestamp: now - 172800000 }, // 2天前
        { calculatorId: 'bmi-calculator', timestamp: now - 259200000 } // 3天前
      ];
      
      for (const record of records) {
        await historyModel.addRecord(openId, {
          calculatorId: record.calculatorId,
          inputs: {},
          result: {},
          timestamp: record.timestamp
        });
      }
      
      // 生成使用报告
      const report = await favoritesModel.generateUsageReport(openId, historyModel, {
        period: 7 * 24 * 60 * 60 * 1000 // 7天
      });
      
      expect(report.totalFavorites).toBe(2);
      expect(report.usedFavorites).toBe(2);
      expect(report.unusedFavorites).toBe(0);
      expect(report.mostUsedCalculator).toBe('tax-calculator');
      expect(report.categoryStats.finance.usageCount).toBe(2);
      expect(report.categoryStats.health.usageCount).toBe(1);
    });
  });
});

describe('FavoritesModel - 数据持久化集成测试', () => {
  let favoritesModel;
  
  beforeEach(() => {
    favoritesModel = new FavoritesModel();
    mockWx.clearStorageSync();
  });

  describe('存储管理测试', () => {
    test('应该能够正确保存和加载收藏数据', async () => {
      const openId = 'test-user';
      
      // 添加复杂的收藏数据
      await favoritesModel.addFavoriteWithCategoryAndTags(
        openId,
        'tax-calculator',
        'finance',
        ['tax', 'work', 'important']
      );
      
      await favoritesModel.addFavoriteWithCategoryAndTags(
        openId,
        'bmi-calculator',
        'health',
        ['health', 'personal']
      );
      
      // 清除内存缓存
      favoritesModel.clearCache(openId);
      
      // 重新加载数据
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(2);
      
      const taxDetails = await favoritesModel.getFavoriteDetails(openId, 'tax-calculator');
      expect(taxDetails.category).toBe('finance');
      expect(taxDetails.tags).toContain('tax');
      expect(taxDetails.tags).toContain('work');
      expect(taxDetails.tags).toContain('important');
    });

    test('应该能够处理大量收藏数据的存储', async () => {
      const openId = 'test-user';
      
      // 增加收藏限制以支持大量数据测试
      favoritesModel.options.maxFavorites = 2000;
      
      // 添加大量收藏
      const startTime = Date.now();
      for (let i = 0; i < 1000; i++) {
        await favoritesModel.addFavoriteWithCategoryAndTags(
          openId,
          `calculator-${i}`,
          `category-${i % 10}`,
          [`tag-${i % 5}`, `tag-${i % 3}`]
        );
      }
      const addTime = Date.now() - startTime;
      
      // 验证存储性能
      expect(addTime).toBeLessThan(10000); // 应该在10秒内完成
      
      // 验证数据完整性
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(1000);
      
      const categories = await favoritesModel.getCategories(openId);
      expect(categories).toHaveLength(10);
      
      const tags = await favoritesModel.getAllTags(openId);
      expect(tags.length).toBeGreaterThan(0);
    });

    test('应该能够处理存储空间限制', async () => {
      const openId = 'test-user';
      
      // 模拟存储空间不足
      let callCount = 0;
      mockWx.setStorageSync.mockImplementation((key, data) => {
        callCount++;
        if (callCount > 5) {
          const error = new Error('Storage quota exceeded');
          error.code = 'STORAGE_QUOTA_EXCEEDED';
          throw error;
        }
      });
      
      // 尝试添加大量数据
      let errorThrown = false;
      try {
        for (let i = 0; i < 10; i++) {
          await favoritesModel.addFavorite(openId, `calc-${i}`);
        }
      } catch (error) {
        errorThrown = true;
        expect(error.message).toContain('Failed to save favorites data');
      }
      
      expect(errorThrown).toBe(true);
      
      // 验证自动清理机制
      const storageInfo = await favoritesModel.getStorageInfo(openId);
      expect(storageInfo.autoCleanupTriggered).toBe(true);
    });

    test('应该能够压缩存储数据', async () => {
      const openId = 'test-user';
      
      // 添加重复性高的数据（容易压缩）
      for (let i = 0; i < 100; i++) {
        await favoritesModel.addFavoriteWithCategoryAndTags(
          openId,
          `calculator-${i}`,
          'finance', // 相同分类
          ['tax', 'work'] // 相同标签
        );
      }
      
      // 启用压缩
      favoritesModel.setCompressionEnabled(true);
      
      const storageInfo = await favoritesModel.getStorageInfo(openId);
      expect(storageInfo.compressionRatio).toBeLessThan(0.8); // 压缩率应该小于80%
      expect(storageInfo.compressedSize).toBeLessThan(storageInfo.originalSize);
    });

    test('应该能够处理数据损坏和恢复', async () => {
      const openId = 'test-user';
      
      // 添加正常数据
      await favoritesModel.addFavorite(openId, 'calc-1');
      await favoritesModel.addFavorite(openId, 'calc-2');
      
      // 模拟数据损坏
      mockWx.getStorageSync.mockReturnValue('corrupted-json-data');
      
      // 清除缓存强制从存储加载
      favoritesModel.clearCache(openId);
      
      // 尝试加载损坏的数据
      let errorThrown = false;
      try {
        await favoritesModel.getFavorites(openId);
      } catch (error) {
        errorThrown = true;
        expect(error.message).toContain('Failed to deserialize favorites data');
      }
      
      expect(errorThrown).toBe(true);
      
      // 验证数据恢复机制
      const recoveryResult = await favoritesModel.attemptDataRecovery(openId);
      expect(recoveryResult.recovered).toBe(true);
      expect(recoveryResult.method).toBe('backup_restore');
    });

    test('应该能够实现增量存储更新', async () => {
      const openId = 'test-user';
      
      // 启用增量更新
      favoritesModel.setIncrementalUpdateEnabled(true);
      
      // 添加初始数据
      await favoritesModel.addFavorite(openId, 'calc-1');
      
      // 清除存储调用记录
      mockWx.setStorageSync.mockClear();
      
      // 添加更多数据
      await favoritesModel.addFavorite(openId, 'calc-2');
      await favoritesModel.addTag(openId, 'calc-1', 'important');
      
      // 验证只有变更的部分被保存
      expect(mockWx.setStorageSync).toHaveBeenCalledTimes(2); // 两次增量更新
      
      // 验证数据完整性
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(2);
      
      const calc1Tags = await favoritesModel.getFavoriteTags(openId, 'calc-1');
      expect(calc1Tags).toContain('important');
    });
  });

  describe('数据一致性测试', () => {
    test('应该能够处理并发操作', async () => {
      const openId = 'test-user';
      
      // 并发执行多个操作
      await favoritesModel.addFavorite(openId, 'calc-1');
      await favoritesModel.addFavorite(openId, 'calc-2');
      
      const operations = [
        favoritesModel.addFavoriteWithCategory(openId, 'calc-3', 'finance'),
        favoritesModel.addFavoriteWithTags(openId, 'calc-4', ['health']),
        favoritesModel.addFavoriteWithCategoryAndTags(openId, 'calc-5', 'work', ['important'])
      ];
      
      await Promise.all(operations);
      
      // 验证所有操作都成功
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(5);
      
      const calc3Details = await favoritesModel.getFavoriteDetails(openId, 'calc-3');
      expect(calc3Details.category).toBe('finance');
      
      const calc4Tags = await favoritesModel.getFavoriteTags(openId, 'calc-4');
      expect(calc4Tags).toContain('health');
    });

    test('应该能够实现事务性操作', async () => {
      const openId = 'test-user';
      
      // 启用事务模式
      favoritesModel.setTransactionMode(true);
      
      try {
        await favoritesModel.beginTransaction(openId);
        
        await favoritesModel.addFavorite(openId, 'calc-1');
        await favoritesModel.addFavoriteWithCategory(openId, 'calc-2', 'finance');
        
        // 模拟操作失败
        await favoritesModel.addFavoriteWithTags(openId, 'calc-3', null); // 无效标签
        
        await favoritesModel.commitTransaction(openId);
      } catch (error) {
        await favoritesModel.rollbackTransaction(openId);
      }
      
      // 验证事务回滚
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(0); // 所有操作都应该被回滚
    });

    test('应该能够验证数据完整性', async () => {
      const openId = 'test-user';
      
      // 添加测试数据
      await favoritesModel.addFavoriteWithCategoryAndTags(
        openId,
        'calc-1',
        'finance',
        ['tax', 'work']
      );
      
      // 验证数据完整性
      const integrityCheck = await favoritesModel.checkDataIntegrity(openId);
      
      expect(integrityCheck.valid).toBe(true);
      expect(integrityCheck.errors).toHaveLength(0);
      expect(integrityCheck.warnings).toHaveLength(0);
      
      // 模拟数据不一致
      const favoriteData = await favoritesModel.loadFromStorage(openId);
      favoriteData.categories.finance = ['calc-1', 'non-existent-calc']; // 引用不存在的收藏
      await favoritesModel.saveToStorage(openId, favoriteData);
      
      const corruptedCheck = await favoritesModel.checkDataIntegrity(openId);
      expect(corruptedCheck.valid).toBe(false);
      expect(corruptedCheck.errors.length).toBeGreaterThan(0);
    });

    test('应该能够自动修复数据不一致', async () => {
      const openId = 'test-user';
      
      // 创建数据不一致的情况
      await favoritesModel.addFavoriteWithCategory(openId, 'calc-1', 'finance');
      
      // 手动破坏数据一致性
      const favoriteData = await favoritesModel.loadFromStorage(openId);
      favoriteData.categories.finance.push('non-existent-calc');
      favoriteData.tags.important = ['calc-1', 'another-non-existent-calc'];
      await favoritesModel.saveToStorage(openId, favoriteData);
      
      // 执行自动修复
      const repairResult = await favoritesModel.repairDataInconsistency(openId);
      
      expect(repairResult.repaired).toBe(true);
      expect(repairResult.removedReferences).toBeGreaterThan(0);
      
      // 验证修复后的数据
      const integrityCheck = await favoritesModel.checkDataIntegrity(openId);
      expect(integrityCheck.valid).toBe(true);
      
      const financeCalculators = await favoritesModel.getFavoritesByCategory(openId, 'finance');
      expect(financeCalculators).toEqual(['calc-1']); // 只包含存在的收藏
    });
  });

  describe('性能优化测试', () => {
    test('应该能够实现缓存机制', async () => {
      const openId = 'test-user';
      
      // 添加数据
      await favoritesModel.addFavorite(openId, 'calc-1');
      
      // 清除存储调用记录
      mockWx.getStorageSync.mockClear();
      
      // 多次获取相同数据
      await favoritesModel.getFavorites(openId);
      await favoritesModel.getFavorites(openId);
      await favoritesModel.getFavorites(openId);
      
      // 验证只调用了一次存储读取
      expect(mockWx.getStorageSync).toHaveBeenCalledTimes(0); // 应该从缓存读取
    });

    test('应该能够实现懒加载', async () => {
      const openId = 'test-user';
      
      // 添加大量数据
      for (let i = 0; i < 100; i++) {
        await favoritesModel.addFavoriteWithCategoryAndTags(
          openId,
          `calc-${i}`,
          `category-${i % 5}`,
          [`tag-${i % 3}`]
        );
      }
      
      // 启用懒加载
      favoritesModel.setLazyLoadingEnabled(true);
      
      // 清除缓存
      favoritesModel.clearCache(openId);
      
      const startTime = Date.now();
      
      // 只获取基本收藏列表（不包含详细信息）
      const favorites = await favoritesModel.getFavorites(openId, { lazy: true });
      
      const loadTime = Date.now() - startTime;
      
      expect(favorites).toHaveLength(100);
      expect(loadTime).toBeLessThan(100); // 懒加载应该很快
      
      // 获取详细信息时才加载
      const detailStartTime = Date.now();
      const details = await favoritesModel.getFavoriteDetails(openId, 'calc-0');
      const detailLoadTime = Date.now() - detailStartTime;
      
      expect(details.category).toBeDefined();
      expect(details.tags).toBeDefined();
      expect(detailLoadTime).toBeLessThan(50); // 单个详情加载也应该很快
    });

    test('应该能够实现批量操作优化', async () => {
      const openId = 'test-user';
      
      const calculators = [];
      for (let i = 0; i < 50; i++) {
        calculators.push({
          id: `calc-${i}`,
          category: `category-${i % 5}`,
          tags: [`tag-${i % 3}`, `tag-${i % 2}`]
        });
      }
      
      // 清除存储调用记录
      mockWx.setStorageSync.mockClear();
      
      const startTime = Date.now();
      
      // 批量添加
      await favoritesModel.batchAddFavorites(openId, calculators);
      
      const batchTime = Date.now() - startTime;
      
      // 验证批量操作效率
      expect(mockWx.setStorageSync).toHaveBeenCalledTimes(1); // 只调用一次存储
      expect(batchTime).toBeLessThan(1000); // 批量操作应该在1秒内完成
      
      // 验证数据正确性
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(50);
      
      const categories = await favoritesModel.getCategories(openId);
      expect(categories).toHaveLength(5);
    });
  });
});