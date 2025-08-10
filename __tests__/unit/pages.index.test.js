/**
 * 首页单元测试
 * 测试页面逻辑、数据加载、用户交互
 */

const mockWx = require('../utils/wx-mock');

// Mock 依赖
jest.mock('../../services/config-manager', () => ({
  getConfig: jest.fn(),
  loadConfig: jest.fn()
}));

jest.mock('../../models/user-model-wrapper', () => ({
  getRecentUsed: jest.fn(),
  addRecentUsed: jest.fn(),
  getFavorites: jest.fn()
}));

jest.mock('../../models/history-model', () => ({
  getRecentHistory: jest.fn()
}));

describe('首页页面测试', () => {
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

    // 获取mock模块
    configManager = require('../../services/config-manager');
    userModel = require('../../models/user-model-wrapper');
    historyModel = require('../../models/history-model');

    // 模拟页面对象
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

  describe('页面加载测试', () => {
    test('页面初始化时应该加载必要数据', async () => {
      // 模拟配置数据
      const mockCategories = [
        {
          id: 'tax',
          name: '税务计算',
          icon: '/images/tax.png',
          calculators: [
            { id: 'personal-tax', name: '个人所得税计算器', description: '计算个人所得税' }
          ]
        },
        {
          id: 'finance',
          name: '金融理财',
          icon: '/images/finance.png',
          calculators: [
            { id: 'mortgage', name: '房贷计算器', description: '计算房贷月供' }
          ]
        }
      ];

      configManager.getConfig.mockResolvedValue(mockCategories);
      userModel.getRecentUsed.mockResolvedValue(['personal-tax', 'mortgage']);
      userModel.getFavorites.mockResolvedValue(['personal-tax']);
      historyModel.getRecentHistory.mockResolvedValue([]);

      await indexPage.onLoad();

      expect(configManager.getConfig).toHaveBeenCalledWith('calculator_categories');
      expect(userModel.getRecentUsed).toHaveBeenCalled();
      expect(userModel.getFavorites).toHaveBeenCalled();
      expect(indexPage.setData).toHaveBeenCalledWith(
        expect.objectContaining({
          calculatorCategories: mockCategories
        })
      );
      expect(indexPage.setData).toHaveBeenCalledWith(
        expect.objectContaining({
          isLoading: false
        })
      );
    });

    test('页面加载失败时应该显示错误状态', async () => {
      configManager.getConfig.mockRejectedValue(new Error('网络错误'));

      await indexPage.onLoad();

      expect(indexPage.setData).toHaveBeenCalledWith(
        expect.objectContaining({
          isLoading: false,
          error: '加载失败，请重试'
        })
      );
    });

    test('页面显示时应该刷新最近使用记录', async () => {
      const mockRecentUsed = ['personal-tax', 'mortgage'];
      userModel.getRecentUsed.mockResolvedValue(mockRecentUsed);

      await indexPage.onShow();

      expect(userModel.getRecentUsed).toHaveBeenCalled();
      expect(indexPage.setData).toHaveBeenCalledWith(
        expect.objectContaining({
          recentUsed: expect.any(Array)
        })
      );
    });
  });

  describe('计算器分类展示测试', () => {
    test('应该正确展示计算器分类', () => {
      const mockCategories = [
        {
          id: 'tax',
          name: '税务计算',
          icon: '/images/tax.png',
          calculators: [
            { id: 'personal-tax', name: '个人所得税计算器' }
          ]
        }
      ];

      indexPage.setData({ calculatorCategories: mockCategories });

      expect(indexPage.data.calculatorCategories).toEqual(mockCategories);
      expect(indexPage.data.calculatorCategories[0].calculators).toHaveLength(1);
    });

    test('点击分类应该跳转到分类页面', () => {
      const categoryId = 'tax';
      
      indexPage.onCategoryTap({ currentTarget: { dataset: { categoryId } } });

      expect(mockWx.navigateTo).toHaveBeenCalledWith({
        url: `/pages/category/category?categoryId=${categoryId}`
      });
    });

    test('点击计算器应该跳转到计算器页面并记录使用', async () => {
      const calculatorId = 'personal-tax';
      userModel.addRecentUsed.mockResolvedValue();

      await indexPage.onCalculatorTap({ currentTarget: { dataset: { calculatorId } } });

      expect(userModel.addRecentUsed).toHaveBeenCalledWith(calculatorId);
      expect(mockWx.navigateTo).toHaveBeenCalledWith({
        url: `/pages/calculator/calculator?calculatorId=${calculatorId}`
      });
    });
  });

  describe('搜索功能测试', () => {
    test('输入搜索关键词应该更新数据', () => {
      const keyword = '个人所得税';
      
      // 设置测试数据
      indexPage.data.calculatorCategories = [
        {
          id: 'tax',
          name: '税务计算',
          calculators: [
            { 
              id: 'personal-tax', 
              name: '个人所得税计算器', 
              description: '计算个人所得税',
              tags: ['税务', '个人']
            }
          ]
        }
      ];
      
      indexPage.onSearchInput({ detail: { value: keyword } });

      expect(indexPage.setData).toHaveBeenCalledWith({
        searchKeyword: keyword
      });
    });

    test('搜索应该返回匹配的计算器', () => {
      const mockCategories = [
        {
          id: 'tax',
          name: '税务计算',
          calculators: [
            { id: 'personal-tax', name: '个人所得税计算器', description: '计算个人所得税' },
            { id: 'enterprise-tax', name: '企业所得税计算器', description: '计算企业所得税' }
          ]
        },
        {
          id: 'finance',
          name: '金融理财',
          calculators: [
            { id: 'mortgage', name: '房贷计算器', description: '计算房贷月供' }
          ]
        }
      ];

      indexPage.data.calculatorCategories = mockCategories;
      indexPage.data.searchKeyword = '个人';

      indexPage.performSearch();

      expect(indexPage.data.showSearchResult).toBe(true);
      expect(indexPage.data.searchResults).toHaveLength(1);
      expect(indexPage.data.searchResults[0].name).toBe('个人所得税计算器');
    });

    test('清空搜索应该隐藏搜索结果', () => {
      indexPage.data.showSearchResult = true;
      indexPage.data.searchResults = [{ id: 'test' }];

      indexPage.onSearchClear();

      expect(indexPage.setData).toHaveBeenCalledWith({
        searchKeyword: '',
        showSearchResult: false,
        searchResults: []
      });
    });

    test('搜索确认应该执行搜索', () => {
      const keyword = '房贷';
      indexPage.data.searchKeyword = keyword;
      indexPage.performSearch = jest.fn();

      indexPage.onSearchConfirm();

      expect(indexPage.performSearch).toHaveBeenCalled();
    });

    test('空搜索关键词应该不执行搜索', () => {
      indexPage.data.searchKeyword = '';
      indexPage.data.calculatorCategories = [{ calculators: [] }];

      indexPage.performSearch();

      expect(indexPage.data.showSearchResult).toBe(false);
      expect(indexPage.data.searchResults).toEqual([]);
    });
  });

  describe('最近使用记录测试', () => {
    test('应该正确加载最近使用的计算器', async () => {
      const mockRecentUsed = ['personal-tax', 'mortgage'];
      const mockCategories = [
        {
          calculators: [
            { id: 'personal-tax', name: '个人所得税计算器' },
            { id: 'mortgage', name: '房贷计算器' }
          ]
        }
      ];

      userModel.getRecentUsed.mockResolvedValue(mockRecentUsed);
      indexPage.data.calculatorCategories = mockCategories;

      await indexPage.loadRecentUsed();

      expect(indexPage.data.recentUsed).toHaveLength(2);
      expect(indexPage.data.recentUsed[0].id).toBe('personal-tax');
    });

    test('点击最近使用的计算器应该跳转并更新记录', async () => {
      const calculatorId = 'personal-tax';
      userModel.addRecentUsed.mockResolvedValue();

      await indexPage.onRecentUsedTap({ currentTarget: { dataset: { calculatorId } } });

      expect(userModel.addRecentUsed).toHaveBeenCalledWith(calculatorId);
      expect(mockWx.navigateTo).toHaveBeenCalledWith({
        url: `/pages/calculator/calculator?calculatorId=${calculatorId}`
      });
    });

    test('清空最近使用记录应该更新数据', async () => {
      userModel.clearRecentUsed = jest.fn().mockResolvedValue();

      await indexPage.onClearRecentUsed();

      expect(userModel.clearRecentUsed).toHaveBeenCalled();
      expect(indexPage.setData).toHaveBeenCalledWith({
        recentUsed: []
      });
    });
  });

  describe('用户交互测试', () => {
    test('下拉刷新应该重新加载数据', async () => {
      indexPage.onLoad = jest.fn();
      mockWx.stopPullDownRefresh = jest.fn();

      await indexPage.onPullDownRefresh();

      expect(indexPage.onLoad).toHaveBeenCalled();
      expect(mockWx.stopPullDownRefresh).toHaveBeenCalled();
    });

    test('点击收藏按钮应该切换收藏状态', async () => {
      const calculatorId = 'personal-tax';
      userModel.toggleFavorite = jest.fn().mockResolvedValue(true);
      userModel.getFavorites = jest.fn().mockResolvedValue(['personal-tax']);

      await indexPage.onToggleFavorite({ currentTarget: { dataset: { calculatorId } } });

      expect(userModel.toggleFavorite).toHaveBeenCalledWith(calculatorId);
      expect(userModel.getFavorites).toHaveBeenCalled();
    });

    test('分享功能应该正确配置分享信息', () => {
      const shareInfo = indexPage.onShareAppMessage();

      expect(shareInfo).toEqual({
        title: '专业计算器工具集',
        path: '/pages/index/index',
        imageUrl: '/images/share-logo.png'
      });
    });
  });

  describe('错误处理测试', () => {
    test('网络错误时应该显示错误提示', async () => {
      configManager.getConfig.mockRejectedValue(new Error('网络连接失败'));

      await indexPage.onLoad();

      expect(indexPage.setData).toHaveBeenCalledWith(
        expect.objectContaining({
          isLoading: false,
          error: '加载失败，请重试'
        })
      );
    });

    test('数据为空时应该显示空状态', async () => {
      configManager.getConfig.mockResolvedValue([]);
      userModel.getRecentUsed.mockResolvedValue([]);

      await indexPage.onLoad();

      expect(indexPage.data.calculatorCategories).toEqual([]);
      expect(indexPage.data.recentUsed).toEqual([]);
    });
  });
});