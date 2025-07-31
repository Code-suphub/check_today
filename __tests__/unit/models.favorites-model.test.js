/**
 * 收藏功能模型单元测试
 * 测试收藏添加和删除、收藏列表管理、收藏分类和标签、收藏同步等功能
 */

const FavoritesModel = require('../../models/favorites-model');

// Mock微信小程序API
const { mockWxAPI } = require('../utils/wx-mock');
const mockWx = mockWxAPI();
global.mockWx = mockWx;
global.wx = mockWx;

describe('FavoritesModel - 收藏添加和删除测试', () => {
  let favoritesModel;
  
  beforeEach(() => {
    favoritesModel = new FavoritesModel();
    mockWx.clearStorageSync();
    
    // 重置存储Mock
    mockWx.setStorageSync.mockClear();
    mockWx.getStorageSync.mockClear();
    mockWx.removeStorageSync.mockClear();
  });

  describe('收藏添加测试', () => {
    test('应该能够添加收藏项', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      
      await favoritesModel.addFavorite(openId, calculatorId);
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toContain(calculatorId);
    });

    test('应该能够添加多个收藏项', async () => {
      const openId = 'test-user';
      const calculators = ['tax-calculator', 'loan-calculator', 'bmi-calculator'];
      
      for (const calculator of calculators) {
        await favoritesModel.addFavorite(openId, calculator);
      }
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(3);
      expect(favorites).toEqual(expect.arrayContaining(calculators));
    });

    test('应该防止重复添加相同的收藏项', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      
      await favoritesModel.addFavorite(openId, calculatorId);
      await favoritesModel.addFavorite(openId, calculatorId); // 重复添加
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(1);
      expect(favorites[0]).toBe(calculatorId);
    });

    test('应该验证openId参数', async () => {
      await expect(favoritesModel.addFavorite('', 'calculator'))
        .rejects.toThrow('Invalid openId');
      
      await expect(favoritesModel.addFavorite(null, 'calculator'))
        .rejects.toThrow('Invalid openId');
      
      await expect(favoritesModel.addFavorite(123, 'calculator'))
        .rejects.toThrow('Invalid openId');
    });

    test('应该验证calculatorId参数', async () => {
      const openId = 'test-user';
      
      await expect(favoritesModel.addFavorite(openId, ''))
        .rejects.toThrow('Invalid calculatorId');
      
      await expect(favoritesModel.addFavorite(openId, null))
        .rejects.toThrow('Invalid calculatorId');
      
      await expect(favoritesModel.addFavorite(openId, 123))
        .rejects.toThrow('Invalid calculatorId');
    });

    test('应该记录收藏添加时间', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      const beforeTime = Date.now();
      
      await favoritesModel.addFavorite(openId, calculatorId);
      
      const favoriteDetails = await favoritesModel.getFavoriteDetails(openId, calculatorId);
      expect(favoriteDetails.addedAt).toBeGreaterThanOrEqual(beforeTime);
      expect(favoriteDetails.addedAt).toBeLessThanOrEqual(Date.now());
    });
  });

  describe('收藏删除测试', () => {
    test('应该能够删除收藏项', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      
      // 先添加收藏
      await favoritesModel.addFavorite(openId, calculatorId);
      let favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toContain(calculatorId);
      
      // 删除收藏
      await favoritesModel.removeFavorite(openId, calculatorId);
      favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).not.toContain(calculatorId);
    });

    test('应该能够删除多个收藏项', async () => {
      const openId = 'test-user';
      const calculators = ['tax-calculator', 'loan-calculator', 'bmi-calculator'];
      
      // 先添加多个收藏
      for (const calculator of calculators) {
        await favoritesModel.addFavorite(openId, calculator);
      }
      
      let favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(3);
      
      // 删除部分收藏
      await favoritesModel.removeFavorite(openId, 'tax-calculator');
      await favoritesModel.removeFavorite(openId, 'bmi-calculator');
      
      favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(1);
      expect(favorites).toContain('loan-calculator');
    });

    test('应该能够处理删除不存在的收藏项', async () => {
      const openId = 'test-user';
      
      // 删除不存在的收藏不应该报错
      await expect(favoritesModel.removeFavorite(openId, 'non-existent-calculator'))
        .resolves.not.toThrow();
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(0);
    });

    test('应该验证删除操作的参数', async () => {
      await expect(favoritesModel.removeFavorite('', 'calculator'))
        .rejects.toThrow('Invalid openId');
      
      await expect(favoritesModel.removeFavorite('test-user', ''))
        .rejects.toThrow('Invalid calculatorId');
    });

    test('应该返回删除操作的结果', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      
      // 添加收藏
      await favoritesModel.addFavorite(openId, calculatorId);
      
      // 删除存在的收藏
      const result1 = await favoritesModel.removeFavorite(openId, calculatorId);
      expect(result1).toBe(true);
      
      // 删除不存在的收藏
      const result2 = await favoritesModel.removeFavorite(openId, calculatorId);
      expect(result2).toBe(false);
    });
  });

  describe('收藏状态检查测试', () => {
    test('应该能够检查计算器是否已收藏', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      
      // 初始状态应该未收藏
      let isFavorited = await favoritesModel.isFavorite(openId, calculatorId);
      expect(isFavorited).toBe(false);
      
      // 添加收藏后应该已收藏
      await favoritesModel.addFavorite(openId, calculatorId);
      isFavorited = await favoritesModel.isFavorite(openId, calculatorId);
      expect(isFavorited).toBe(true);
      
      // 删除收藏后应该未收藏
      await favoritesModel.removeFavorite(openId, calculatorId);
      isFavorited = await favoritesModel.isFavorite(openId, calculatorId);
      expect(isFavorited).toBe(false);
    });

    test('应该能够批量检查收藏状态', async () => {
      const openId = 'test-user';
      const calculators = ['tax-calculator', 'loan-calculator', 'bmi-calculator'];
      
      // 添加部分收藏
      await favoritesModel.addFavorite(openId, 'tax-calculator');
      await favoritesModel.addFavorite(openId, 'bmi-calculator');
      
      const favoriteStatus = await favoritesModel.getFavoriteStatus(openId, calculators);
      
      expect(favoriteStatus['tax-calculator']).toBe(true);
      expect(favoriteStatus['loan-calculator']).toBe(false);
      expect(favoriteStatus['bmi-calculator']).toBe(true);
    });
  });
});

describe('FavoritesModel - 收藏列表管理测试', () => {
  let favoritesModel;
  
  beforeEach(() => {
    favoritesModel = new FavoritesModel();
    mockWx.clearStorageSync();
  });

  describe('收藏列表获取测试', () => {
    test('应该能够获取空的收藏列表', async () => {
      const openId = 'test-user';
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toEqual([]);
    });

    test('应该能够获取收藏列表', async () => {
      const openId = 'test-user';
      const calculators = ['tax-calculator', 'loan-calculator', 'bmi-calculator'];
      
      for (const calculator of calculators) {
        await favoritesModel.addFavorite(openId, calculator);
      }
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(3);
      expect(favorites).toEqual(expect.arrayContaining(calculators));
    });

    test('应该按添加时间排序收藏列表', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavorite(openId, 'calc-1');
      await new Promise(resolve => setTimeout(resolve, 10)); // 确保时间差异
      await favoritesModel.addFavorite(openId, 'calc-2');
      await new Promise(resolve => setTimeout(resolve, 10));
      await favoritesModel.addFavorite(openId, 'calc-3');
      
      const favorites = await favoritesModel.getFavorites(openId, { sortBy: 'addedAt', order: 'desc' });
      expect(favorites[0]).toBe('calc-3'); // 最新添加的在前
      expect(favorites[1]).toBe('calc-2');
      expect(favorites[2]).toBe('calc-1');
    });

    test('应该支持分页获取收藏列表', async () => {
      const openId = 'test-user';
      
      // 添加10个收藏
      for (let i = 0; i < 10; i++) {
        await favoritesModel.addFavorite(openId, `calc-${i}`);
      }
      
      // 获取第一页（前5个）
      const page1 = await favoritesModel.getFavoritesPaginated(openId, 1, 5);
      expect(page1.items).toHaveLength(5);
      expect(page1.total).toBe(10);
      expect(page1.page).toBe(1);
      expect(page1.pageSize).toBe(5);
      expect(page1.totalPages).toBe(2);
      
      // 获取第二页（后5个）
      const page2 = await favoritesModel.getFavoritesPaginated(openId, 2, 5);
      expect(page2.items).toHaveLength(5);
      expect(page2.page).toBe(2);
    });
  });

  describe('收藏数量统计测试', () => {
    test('应该能够获取收藏数量', async () => {
      const openId = 'test-user';
      
      expect(await favoritesModel.getFavoriteCount(openId)).toBe(0);
      
      await favoritesModel.addFavorite(openId, 'calc-1');
      expect(await favoritesModel.getFavoriteCount(openId)).toBe(1);
      
      await favoritesModel.addFavorite(openId, 'calc-2');
      expect(await favoritesModel.getFavoriteCount(openId)).toBe(2);
      
      await favoritesModel.removeFavorite(openId, 'calc-1');
      expect(await favoritesModel.getFavoriteCount(openId)).toBe(1);
    });

    test('应该能够获取收藏统计信息', async () => {
      const openId = 'test-user';
      
      // 添加不同类别的收藏
      await favoritesModel.addFavoriteWithCategory(openId, 'tax-calculator', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'loan-calculator', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'bmi-calculator', 'health');
      
      const stats = await favoritesModel.getFavoriteStats(openId);
      
      expect(stats.total).toBe(3);
      expect(stats.byCategory.finance).toBe(2);
      expect(stats.byCategory.health).toBe(1);
    });
  });

  describe('收藏列表清理测试', () => {
    test('应该能够清空所有收藏', async () => {
      const openId = 'test-user';
      
      // 添加多个收藏
      const calculators = ['calc-1', 'calc-2', 'calc-3'];
      for (const calculator of calculators) {
        await favoritesModel.addFavorite(openId, calculator);
      }
      
      expect(await favoritesModel.getFavoriteCount(openId)).toBe(3);
      
      // 清空收藏
      const clearedCount = await favoritesModel.clearFavorites(openId);
      
      expect(clearedCount).toBe(3);
      expect(await favoritesModel.getFavoriteCount(openId)).toBe(0);
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(0);
    });

    test('应该能够按条件清理收藏', async () => {
      const openId = 'test-user';
      
      // 添加不同类别的收藏
      await favoritesModel.addFavoriteWithCategory(openId, 'tax-calculator', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'loan-calculator', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'bmi-calculator', 'health');
      
      // 清理finance类别的收藏
      const clearedCount = await favoritesModel.clearFavoritesByCategory(openId, 'finance');
      
      expect(clearedCount).toBe(2);
      expect(await favoritesModel.getFavoriteCount(openId)).toBe(1);
      
      const remainingFavorites = await favoritesModel.getFavorites(openId);
      expect(remainingFavorites).toContain('bmi-calculator');
    });

    test('应该能够清理过期的收藏', async () => {
      const openId = 'test-user';
      
      // 模拟添加旧收藏
      const oldTime = Date.now() - 90 * 24 * 60 * 60 * 1000; // 90天前
      await favoritesModel.addFavorite(openId, 'old-calculator');
      
      // 手动设置旧时间
      const favoriteData = await favoritesModel.getFavoritesData(openId);
      favoriteData.favorites[0].addedAt = oldTime;
      favoritesModel.favoritesCache.set(openId, favoriteData);
      await favoritesModel.saveToStorage(openId, favoriteData);
      
      // 添加新收藏
      await favoritesModel.addFavorite(openId, 'new-calculator');
      
      // 清理60天前的收藏
      const clearedCount = await favoritesModel.clearExpiredFavorites(openId, 60);
      
      expect(clearedCount).toBe(1);
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toContain('new-calculator');
      expect(favorites).not.toContain('old-calculator');
    });
  });
});

describe('FavoritesModel - 收藏分类和标签测试', () => {
  let favoritesModel;
  
  beforeEach(() => {
    favoritesModel = new FavoritesModel();
    mockWx.clearStorageSync();
  });

  describe('收藏分类测试', () => {
    test('应该能够为收藏添加分类', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithCategory(openId, 'tax-calculator', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'bmi-calculator', 'health');
      
      const financeCalculators = await favoritesModel.getFavoritesByCategory(openId, 'finance');
      const healthCalculators = await favoritesModel.getFavoritesByCategory(openId, 'health');
      
      expect(financeCalculators).toContain('tax-calculator');
      expect(healthCalculators).toContain('bmi-calculator');
    });

    test('应该能够更新收藏的分类', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      
      // 先添加到finance分类
      await favoritesModel.addFavoriteWithCategory(openId, calculatorId, 'finance');
      
      let financeCalculators = await favoritesModel.getFavoritesByCategory(openId, 'finance');
      expect(financeCalculators).toContain(calculatorId);
      
      // 更新到work分类
      await favoritesModel.updateFavoriteCategory(openId, calculatorId, 'work');
      
      financeCalculators = await favoritesModel.getFavoritesByCategory(openId, 'finance');
      const workCalculators = await favoritesModel.getFavoritesByCategory(openId, 'work');
      
      expect(financeCalculators).not.toContain(calculatorId);
      expect(workCalculators).toContain(calculatorId);
    });

    test('应该能够获取所有分类', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithCategory(openId, 'calc-1', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'calc-2', 'health');
      await favoritesModel.addFavoriteWithCategory(openId, 'calc-3', 'work');
      
      const categories = await favoritesModel.getCategories(openId);
      
      expect(categories).toHaveLength(3);
      expect(categories).toContain('finance');
      expect(categories).toContain('health');
      expect(categories).toContain('work');
    });

    test('应该能够获取分类统计', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithCategory(openId, 'calc-1', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'calc-2', 'finance');
      await favoritesModel.addFavoriteWithCategory(openId, 'calc-3', 'health');
      
      const categoryStats = await favoritesModel.getCategoryStats(openId);
      
      expect(categoryStats.finance).toBe(2);
      expect(categoryStats.health).toBe(1);
    });

    test('应该验证分类名称', async () => {
      const openId = 'test-user';
      
      await expect(favoritesModel.addFavoriteWithCategory(openId, 'calc-1', ''))
        .rejects.toThrow('Invalid category');
      
      await expect(favoritesModel.addFavoriteWithCategory(openId, 'calc-1', null))
        .rejects.toThrow('Invalid category');
    });
  });

  describe('收藏标签测试', () => {
    test('应该能够为收藏添加标签', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithTags(openId, 'tax-calculator', ['finance', 'tax', 'work']);
      
      const financeCalculators = await favoritesModel.getFavoritesByTag(openId, 'finance');
      const taxCalculators = await favoritesModel.getFavoritesByTag(openId, 'tax');
      const workCalculators = await favoritesModel.getFavoritesByTag(openId, 'work');
      
      expect(financeCalculators).toContain('tax-calculator');
      expect(taxCalculators).toContain('tax-calculator');
      expect(workCalculators).toContain('tax-calculator');
    });

    test('应该能够为收藏添加多个标签', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithTags(openId, 'bmi-calculator', ['health', 'personal', 'fitness']);
      
      const tags = await favoritesModel.getFavoriteTags(openId, 'bmi-calculator');
      
      expect(tags).toHaveLength(3);
      expect(tags).toContain('health');
      expect(tags).toContain('personal');
      expect(tags).toContain('fitness');
    });

    test('应该能够更新收藏的标签', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      
      // 先添加标签
      await favoritesModel.addFavoriteWithTags(openId, calculatorId, ['finance', 'tax']);
      
      let tags = await favoritesModel.getFavoriteTags(openId, calculatorId);
      expect(tags).toHaveLength(2);
      
      // 更新标签
      await favoritesModel.updateFavoriteTags(openId, calculatorId, ['finance', 'work', 'important']);
      
      tags = await favoritesModel.getFavoriteTags(openId, calculatorId);
      expect(tags).toHaveLength(3);
      expect(tags).toContain('finance');
      expect(tags).toContain('work');
      expect(tags).toContain('important');
      expect(tags).not.toContain('tax');
    });

    test('应该能够添加和删除单个标签', async () => {
      const openId = 'test-user';
      const calculatorId = 'tax-calculator';
      
      await favoritesModel.addFavorite(openId, calculatorId);
      
      // 添加标签
      await favoritesModel.addTag(openId, calculatorId, 'finance');
      await favoritesModel.addTag(openId, calculatorId, 'work');
      
      let tags = await favoritesModel.getFavoriteTags(openId, calculatorId);
      expect(tags).toHaveLength(2);
      
      // 删除标签
      await favoritesModel.removeTag(openId, calculatorId, 'work');
      
      tags = await favoritesModel.getFavoriteTags(openId, calculatorId);
      expect(tags).toHaveLength(1);
      expect(tags).toContain('finance');
      expect(tags).not.toContain('work');
    });

    test('应该能够获取所有标签', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithTags(openId, 'calc-1', ['finance', 'work']);
      await favoritesModel.addFavoriteWithTags(openId, 'calc-2', ['health', 'personal']);
      await favoritesModel.addFavoriteWithTags(openId, 'calc-3', ['finance', 'personal']);
      
      const allTags = await favoritesModel.getAllTags(openId);
      
      expect(allTags).toHaveLength(4);
      expect(allTags).toContain('finance');
      expect(allTags).toContain('work');
      expect(allTags).toContain('health');
      expect(allTags).toContain('personal');
    });

    test('应该能够获取标签统计', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithTags(openId, 'calc-1', ['finance', 'work']);
      await favoritesModel.addFavoriteWithTags(openId, 'calc-2', ['finance', 'personal']);
      await favoritesModel.addFavoriteWithTags(openId, 'calc-3', ['health']);
      
      const tagStats = await favoritesModel.getTagStats(openId);
      
      expect(tagStats.finance).toBe(2);
      expect(tagStats.work).toBe(1);
      expect(tagStats.personal).toBe(1);
      expect(tagStats.health).toBe(1);
    });

    test('应该验证标签格式', async () => {
      const openId = 'test-user';
      
      await expect(favoritesModel.addFavoriteWithTags(openId, 'calc-1', ['']))
        .rejects.toThrow('Invalid tag');
      
      await expect(favoritesModel.addFavoriteWithTags(openId, 'calc-1', [null]))
        .rejects.toThrow('Invalid tag');
      
      await expect(favoritesModel.addFavoriteWithTags(openId, 'calc-1', 'not-array'))
        .rejects.toThrow('Tags must be an array');
    });
  });

  describe('分类和标签组合测试', () => {
    test('应该能够同时使用分类和标签', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithCategoryAndTags(
        openId, 
        'tax-calculator', 
        'finance', 
        ['tax', 'work', 'important']
      );
      
      const favoriteDetails = await favoritesModel.getFavoriteDetails(openId, 'tax-calculator');
      
      expect(favoriteDetails.category).toBe('finance');
      expect(favoriteDetails.tags).toHaveLength(3);
      expect(favoriteDetails.tags).toContain('tax');
      expect(favoriteDetails.tags).toContain('work');
      expect(favoriteDetails.tags).toContain('important');
    });

    test('应该能够按分类和标签组合查询', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithCategoryAndTags(openId, 'calc-1', 'finance', ['work']);
      await favoritesModel.addFavoriteWithCategoryAndTags(openId, 'calc-2', 'finance', ['personal']);
      await favoritesModel.addFavoriteWithCategoryAndTags(openId, 'calc-3', 'health', ['work']);
      
      const financeWorkCalculators = await favoritesModel.getFavoritesByCategoryAndTag(
        openId, 
        'finance', 
        'work'
      );
      
      expect(financeWorkCalculators).toHaveLength(1);
      expect(financeWorkCalculators).toContain('calc-1');
    });
  });
});

describe('FavoritesModel - 收藏同步测试', () => {
  let favoritesModel;
  
  beforeEach(() => {
    favoritesModel = new FavoritesModel();
    mockWx.clearStorageSync();
  });

  describe('收藏数据导出测试', () => {
    test('应该能够导出收藏数据', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithCategoryAndTags(
        openId, 
        'tax-calculator', 
        'finance', 
        ['tax', 'work']
      );
      await favoritesModel.addFavoriteWithCategoryAndTags(
        openId, 
        'bmi-calculator', 
        'health', 
        ['health', 'personal']
      );
      
      const exportData = await favoritesModel.exportFavorites(openId);
      
      expect(exportData).toBeDefined();
      expect(exportData.version).toBeDefined();
      expect(exportData.exportTime).toBeDefined();
      expect(exportData.openId).toBe(openId);
      expect(exportData.favorites).toHaveLength(2);
      
      const taxCalculator = exportData.favorites.find(f => f.id === 'tax-calculator');
      expect(taxCalculator.category).toBe('finance');
      expect(taxCalculator.tags).toContain('tax');
      expect(taxCalculator.tags).toContain('work');
    });

    test('应该能够导出空的收藏数据', async () => {
      const openId = 'test-user';
      
      const exportData = await favoritesModel.exportFavorites(openId);
      
      expect(exportData.favorites).toHaveLength(0);
      expect(exportData.openId).toBe(openId);
    });

    test('应该包含完整的元数据', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavorite(openId, 'calc-1');
      
      const exportData = await favoritesModel.exportFavorites(openId);
      
      expect(exportData.version).toMatch(/^\d+\.\d+\.\d+$/); // 版本号格式
      expect(exportData.exportTime).toBeGreaterThan(Date.now() - 1000);
      expect(exportData.totalCount).toBe(1);
      expect(exportData.categories).toBeDefined();
      expect(exportData.tags).toBeDefined();
    });
  });

  describe('收藏数据导入测试', () => {
    test('应该能够导入收藏数据', async () => {
      const openId = 'test-user';
      
      const importData = {
        version: '1.0.0',
        exportTime: Date.now(),
        openId: openId,
        favorites: [
          { 
            id: 'tax-calculator', 
            category: 'finance', 
            tags: ['tax', 'work'],
            addedAt: Date.now() - 86400000
          },
          { 
            id: 'bmi-calculator', 
            category: 'health', 
            tags: ['health', 'personal'],
            addedAt: Date.now() - 3600000
          }
        ]
      };
      
      await favoritesModel.importFavorites(openId, importData);
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(2);
      expect(favorites).toContain('tax-calculator');
      expect(favorites).toContain('bmi-calculator');
      
      const taxCalculatorDetails = await favoritesModel.getFavoriteDetails(openId, 'tax-calculator');
      expect(taxCalculatorDetails.category).toBe('finance');
      expect(taxCalculatorDetails.tags).toContain('tax');
    });

    test('应该能够合并导入的收藏数据', async () => {
      const openId = 'test-user';
      
      // 先添加一些现有收藏
      await favoritesModel.addFavorite(openId, 'existing-calculator');
      
      const importData = {
        version: '1.0.0',
        favorites: [
          { id: 'tax-calculator', category: 'finance', tags: ['tax'] },
          { id: 'existing-calculator', category: 'work', tags: ['work'] } // 重复项
        ]
      };
      
      await favoritesModel.importFavorites(openId, importData, { merge: true });
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(2); // 不应该重复
      expect(favorites).toContain('existing-calculator');
      expect(favorites).toContain('tax-calculator');
      
      // 检查重复项是否被更新
      const existingDetails = await favoritesModel.getFavoriteDetails(openId, 'existing-calculator');
      expect(existingDetails.category).toBe('work'); // 应该被更新
    });

    test('应该能够替换导入的收藏数据', async () => {
      const openId = 'test-user';
      
      // 先添加一些现有收藏
      await favoritesModel.addFavorite(openId, 'existing-calculator');
      
      const importData = {
        version: '1.0.0',
        favorites: [
          { id: 'tax-calculator', category: 'finance', tags: ['tax'] }
        ]
      };
      
      await favoritesModel.importFavorites(openId, importData, { merge: false });
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(1);
      expect(favorites).toContain('tax-calculator');
      expect(favorites).not.toContain('existing-calculator'); // 应该被替换
    });

    test('应该验证导入数据格式', async () => {
      const openId = 'test-user';
      
      const invalidData = {
        version: '1.0.0',
        favorites: 'not-an-array'
      };
      
      await expect(favoritesModel.importFavorites(openId, invalidData))
        .rejects.toThrow('Invalid import data format');
    });

    test('应该处理版本兼容性', async () => {
      const openId = 'test-user';
      
      // 模拟旧版本数据（没有某些字段）
      const oldVersionData = {
        version: '0.9.0',
        favorites: [
          { id: 'tax-calculator' } // 缺少category和tags
        ]
      };
      
      await favoritesModel.importFavorites(openId, oldVersionData);
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toContain('tax-calculator');
      
      const details = await favoritesModel.getFavoriteDetails(openId, 'tax-calculator');
      expect(details.category).toBe('uncategorized'); // 默认分类
      expect(details.tags).toEqual([]); // 默认标签
    });
  });

  describe('收藏数据同步测试', () => {
    test('应该能够检测数据变更', async () => {
      const openId = 'test-user';
      
      const initialChecksum = await favoritesModel.getDataChecksum(openId);
      
      await favoritesModel.addFavorite(openId, 'tax-calculator');
      
      const newChecksum = await favoritesModel.getDataChecksum(openId);
      
      expect(newChecksum).not.toBe(initialChecksum);
    });

    test('应该能够生成增量更新数据', async () => {
      const openId = 'test-user';
      
      // 初始状态
      await favoritesModel.addFavorite(openId, 'calc-1');
      const snapshot1 = await favoritesModel.createSnapshot(openId);
      
      // 添加更多收藏
      await favoritesModel.addFavorite(openId, 'calc-2');
      await favoritesModel.removeFavorite(openId, 'calc-1');
      
      const incrementalUpdate = await favoritesModel.generateIncrementalUpdate(openId, snapshot1);
      
      expect(incrementalUpdate.added).toContain('calc-2');
      expect(incrementalUpdate.removed).toContain('calc-1');
      expect(incrementalUpdate.modified).toBeDefined();
    });

    test('应该能够应用增量更新', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavorite(openId, 'calc-1');
      
      const incrementalUpdate = {
        added: ['calc-2', 'calc-3'],
        removed: ['calc-1'],
        modified: []
      };
      
      await favoritesModel.applyIncrementalUpdate(openId, incrementalUpdate);
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(2);
      expect(favorites).toContain('calc-2');
      expect(favorites).toContain('calc-3');
      expect(favorites).not.toContain('calc-1');
    });

    test('应该能够处理同步冲突', async () => {
      const openId = 'test-user';
      
      // 模拟本地和远程都有变更
      await favoritesModel.addFavorite(openId, 'local-calc');
      
      const remoteData = {
        version: '1.0.0',
        favorites: [
          { id: 'remote-calc', category: 'finance', tags: ['remote'] }
        ]
      };
      
      const conflictResolution = await favoritesModel.resolveConflicts(
        openId, 
        remoteData, 
        { strategy: 'merge' }
      );
      
      expect(conflictResolution.resolved).toBe(true);
      expect(conflictResolution.conflicts).toBeDefined();
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toContain('local-calc');
      expect(favorites).toContain('remote-calc');
    });

    test('应该能够备份和恢复数据', async () => {
      const openId = 'test-user';
      
      await favoritesModel.addFavoriteWithCategory(openId, 'calc-1', 'finance');
      await favoritesModel.addFavoriteWithTags(openId, 'calc-2', ['health']);
      
      // 创建备份
      const backup = await favoritesModel.createBackup(openId);
      
      // 清空数据
      await favoritesModel.clearFavorites(openId);
      expect(await favoritesModel.getFavoriteCount(openId)).toBe(0);
      
      // 从备份恢复
      await favoritesModel.restoreFromBackup(openId, backup);
      
      const favorites = await favoritesModel.getFavorites(openId);
      expect(favorites).toHaveLength(2);
      expect(favorites).toContain('calc-1');
      expect(favorites).toContain('calc-2');
      
      const calc1Details = await favoritesModel.getFavoriteDetails(openId, 'calc-1');
      expect(calc1Details.category).toBe('finance');
    });
  });
});