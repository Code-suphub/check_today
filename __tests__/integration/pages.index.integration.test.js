/**
 * 首页集成测试
 * 测试页面完整功能流程
 */

const mockWx = require('../utils/wx-mock');

describe('首页集成测试', () => {
  let indexPage;
  let configManager;
  let userModel;
  let historyModel;

  beforeEach(() => {
    // 重置所有mock
    jest.clearAllMocks();
    
    // 设置wx mock
    global.wx = mockWx;
    global.getApp = jest.fn(() => ({
      globalData: {
        userInfo: null
      }
    }));

    // 加载真实模块
    configManager = require('../../services/config-manager');
    userModel = require('../../models/user-model-wrapper');
    historyModel = require('../../models/history-model');

    // 创建页面实例
    indexPage = {
      data: {
        searchKeyword: '',
        calculatorCategories: [],
        recentUsed: [],
        favorites: [],
        recommendedCalculators: [],
        isLoading: true,
        showSearchResult: false,
        searchResults: []
      },
      setData: jest.fn((newData) => {
        Object.assign(indexPage.data, newData);
      })
    };

    // 加载页面逻辑
    const indexPageLogic = require('../../pages/index/index');
    Object.assign(indexPage, indexPageLogic);
  });

  describe('完整页面加载流程测试', () => {
    test('页面完整加载流程应该正常工作', async () => {
      // 模拟完整的数据
      const mockCategories = [
        {
          id: 'tax',
          name: '税务计算',
          icon: '/images/tax.png',
          calculators: [
            { 
              id: 'personal-tax', 
              name: '个人所得税计算器', 
              description: '计算个人所得税',
              icon: '/images/personal-tax.png'
            },
            { 
              id: 'enterprise-tax', 
              name: '企业所得税计算器', 
              description: '计算企业所得税',
              icon: '/images/enterprise-tax.png'
            }
          ]
        },
        {
          id: 'finance',
          name: '金融理财',
          icon: '/images/finance.png',
          calculators: [
            { 
              id: 'mortgage', 
              name: '房贷计算器', 
              description: '计算房贷月供',
              icon: '/images/mortgage.png'
            }
          ]
        }
      ];

      const mockRecentUsed = ['personal-tax', 'mortgage'];
      const mockFavorites = ['personal-tax'];

      // 设置存储数据
      mockWx.setStorageSync('calculator_categories', mockCategories);
      mockWx.setStorageSync('recent_used', mockRecentUsed);
      mockWx.setStorageSync('favorites', mockFavorites);

      // 执行页面加载
      await indexPage.onLoad();

      // 验证数据加载
      expect(indexPage.data.isLoading).toBe(false);
      expect(indexPage.data.calculatorCategories).toHaveLength(2);
      expect(indexPage.data.recentUsed).toHaveLength(2);
      expect(indexPage.data.favorites).toContain('personal-tax');
    });

    test('搜索到跳转的完整流程', async () => {
      // 设置初始数据
      const mockCategories = [
        {
          id: 'tax',
          calculators: [
            { id: 'personal-tax', name: '个人所得税计算器', description: '计算个人所得税' }
          ]
        }
      ];

      indexPage.data.calculatorCategories = mockCategories;

      // 执行搜索
      indexPage.onSearchInput({ detail: { value: '个人所得税' } });
      indexPage.onSearchConfirm();

      // 验证搜索结果
      expect(indexPage.data.showSearchResult).toBe(true);
      expect(indexPage.data.searchResults).toHaveLength(1);

      // 点击搜索结果
      await indexPage.onCalculatorTap({ 
        currentTarget: { 
          dataset: { calculatorId: 'personal-tax' } 
        } 
      });

      // 验证跳转
      expect(mockWx.navigateTo).toHaveBeenCalledWith({
        url: '/pages/calculator/calculator?calculatorId=personal-tax'
      });
    });

    test('收藏功能完整流程', async () => {
      const calculatorId = 'personal-tax';
      
      // 初始状态：未收藏
      indexPage.data.favorites = [];

      // 点击收藏
      await indexPage.onToggleFavorite({ 
        currentTarget: { 
          dataset: { calculatorId } 
        } 
      });

      // 验证收藏状态更新
      const favorites = mockWx.getStorageSync('favorites') || [];
      expect(favorites).toContain(calculatorId);
    });
  });

  describe('数据持久化集成测试', () => {
    test('最近使用记录应该正确持久化', async () => {
      const calculatorId = 'mortgage';

      // 点击计算器
      await indexPage.onCalculatorTap({ 
        currentTarget: { 
          dataset: { calculatorId } 
        } 
      });

      // 验证最近使用记录被保存
      const recentUsed = mockWx.getStorageSync('recent_used') || [];
      expect(recentUsed[0]).toBe(calculatorId);
    });

    test('搜索历史应该正确保存', () => {
      const keyword = '房贷计算';

      // 执行搜索
      indexPage.data.searchKeyword = keyword;
      indexPage.performSearch();

      // 验证搜索历史
      const searchHistory = mockWx.getStorageSync('search_history') || [];
      expect(searchHistory).toContain(keyword);
    });
  });

  describe('页面状态管理集成测试', () => {
    test('页面显示隐藏状态管理', async () => {
      // 页面隐藏
      indexPage.onHide();

      // 页面显示
      await indexPage.onShow();

      // 验证数据刷新
      expect(indexPage.setData).toHaveBeenCalled();
    });

    test('下拉刷新完整流程', async () => {
      // 设置初始数据
      indexPage.data.isLoading = false;

      // 执行下拉刷新
      await indexPage.onPullDownRefresh();

      // 验证刷新完成
      expect(mockWx.stopPullDownRefresh).toHaveBeenCalled();
      expect(indexPage.data.isLoading).toBe(false);
    });
  });

  describe('错误恢复集成测试', () => {
    test('网络错误后重试应该正常工作', async () => {
      // 模拟网络错误
      mockWx.getStorageSync.mockImplementationOnce(() => {
        throw new Error('Storage error');
      });

      // 第一次加载失败
      await indexPage.onLoad();
      expect(indexPage.data.error).toBeTruthy();

      // 重置mock，模拟网络恢复
      mockWx.getStorageSync.mockImplementation((key) => {
        if (key === 'calculator_categories') {
          return [{ id: 'test', calculators: [] }];
        }
        return [];
      });

      // 重试加载
      await indexPage.onLoad();
      expect(indexPage.data.error).toBeFalsy();
      expect(indexPage.data.calculatorCategories).toHaveLength(1);
    });
  });

  describe('性能相关集成测试', () => {
    test('大量数据加载性能测试', async () => {
      // 生成大量测试数据
      const largeCategories = Array.from({ length: 10 }, (_, i) => ({
        id: `category-${i}`,
        name: `分类${i}`,
        calculators: Array.from({ length: 20 }, (_, j) => ({
          id: `calc-${i}-${j}`,
          name: `计算器${i}-${j}`,
          description: `描述${i}-${j}`
        }))
      }));

      mockWx.setStorageSync('calculator_categories', largeCategories);

      const startTime = Date.now();
      await indexPage.onLoad();
      const endTime = Date.now();

      // 验证加载时间合理（应该在1秒内）
      expect(endTime - startTime).toBeLessThan(1000);
      expect(indexPage.data.calculatorCategories).toHaveLength(10);
    });

    test('搜索性能测试', () => {
      // 设置大量数据
      const largeCategories = Array.from({ length: 5 }, (_, i) => ({
        id: `category-${i}`,
        calculators: Array.from({ length: 50 }, (_, j) => ({
          id: `calc-${i}-${j}`,
          name: `计算器${i}-${j}`,
          description: `这是一个测试计算器${i}-${j}`
        }))
      }));

      indexPage.data.calculatorCategories = largeCategories;
      indexPage.data.searchKeyword = '计算器';

      const startTime = Date.now();
      indexPage.performSearch();
      const endTime = Date.now();

      // 验证搜索时间合理（应该在100ms内）
      expect(endTime - startTime).toBeLessThan(100);
      expect(indexPage.data.searchResults.length).toBeGreaterThan(0);
    });
  });
});