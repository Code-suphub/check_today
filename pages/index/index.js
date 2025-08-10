// 首页逻辑
const configManager = require('../../services/config-manager');
const userModel = require('../../models/user-model-wrapper');
const historyModel = require('../../models/history-model');
const searchHistoryService = require('../../services/search-history-service');

Page({
  data: {
    // 搜索相关
    searchKeyword: '',
    showSearchResult: false,
    searchResults: [],
    searchHistory: [],
    searchSuggestions: [],
    showSearchSuggestions: false,
    
    // 计算器分类
    calculatorCategories: [],
    filteredCalculators: [],
    
    // 用户数据
    recentUsed: [],
    favorites: [],
    hotCalculators: [],
    
    // 界面状态
    isLoading: true,
    error: null,
    categoryCollapsed: false, // 分类是否收缩
    selectedCategoryId: 'recent', // 当前选中的分类
    
    // 分类列表（包含特殊分类）
    categoryList: [
      { id: 'recent', name: '最近使用', icon: '🕒', special: true },
      { id: 'hot', name: '热门推荐', icon: '🔥', special: true }
    ]
  },

  async onLoad() {
    console.log('首页加载');
    try {
      await this.loadCalculatorCategories();
      await this.loadUserData();
      await this.loadHotCalculators();
      this.initCategoryList();
      this.loadSearchHistory();
      this.selectCategory('recent'); // 默认选择最近使用
      
      this.setData({
        isLoading: false
      });
    } catch (error) {
      console.error('首页加载失败:', error);
      this.setData({
        isLoading: false,
        error: '加载失败，请重试'
      });
    }
  },

  async onShow() {
    // 页面显示时刷新最近使用记录
    await this.loadRecentUsed();
  },

  async onPullDownRefresh() {
    // 下拉刷新
    try {
      await this.onLoad();
    } finally {
      wx.stopPullDownRefresh();
    }
  },

  // 加载计算器分类数据
  async loadCalculatorCategories() {
    try {
      const categories = await configManager.getConfig('calculator_categories');
      this.setData({
        calculatorCategories: categories || []
      });
    } catch (error) {
      console.error('加载计算器分类失败:', error);
      try {
        // 尝试从本地存储加载
        const localCategories = wx.getStorageSync('calculator_categories') || [];
        this.setData({
          calculatorCategories: localCategories
        });
        // 如果本地也没有数据，抛出错误
        if (localCategories.length === 0) {
          throw new Error('无法加载计算器分类数据');
        }
      } catch (storageError) {
        console.error('本地存储加载失败:', storageError);
        throw new Error('无法加载计算器分类数据');
      }
    }
  },

  // 加载用户数据
  async loadUserData() {
    await Promise.all([
      this.loadRecentUsed(),
      this.loadFavorites(),
      this.loadSearchHistory()
    ]);
  },

  // 加载最近使用记录
  async loadRecentUsed() {
    try {
      const recentUsedIds = await userModel.getRecentUsed();
      const recentUsed = this.getCalculatorsByIds(recentUsedIds);
      this.setData({
        recentUsed: recentUsed
      });
    } catch (error) {
      console.error('加载最近使用记录失败:', error);
    }
  },

  // 加载收藏列表
  async loadFavorites() {
    try {
      const favorites = await userModel.getFavorites();
      this.setData({
        favorites: favorites
      });
    } catch (error) {
      console.error('加载收藏列表失败:', error);
    }
  },

  // 加载搜索历史
  loadSearchHistory() {
    try {
      const searchHistory = searchHistoryService.getRecentSearchKeywords(10);
      this.setData({
        searchHistory
      });
    } catch (error) {
      console.error('加载搜索历史失败:', error);
    }
  },

  // 初始化分类列表
  initCategoryList() {
    const { calculatorCategories } = this.data;
    const categoryList = [
      { id: 'recent', name: '最近使用', icon: '🕒', special: true },
      { id: 'hot', name: '热门推荐', icon: '🔥', special: true },
      ...calculatorCategories.map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon || '📱',
        special: false,
        count: cat.calculators.length
      }))
    ];
    
    this.setData({
      categoryList
    });
  },

  // 加载热门计算器
  async loadHotCalculators() {
    try {
      const allCalculators = this.getAllCalculators();
      const hotCalculators = allCalculators
        .filter(calc => calc.popular)
        .slice(0, 8); // 最多8个热门计算器
      
      this.setData({
        hotCalculators
      });
    } catch (error) {
      console.error('加载热门计算器失败:', error);
    }
  },

  // 选择分类
  selectCategory(categoryId) {
    let filteredCalculators = [];
    
    if (categoryId === 'recent') {
      filteredCalculators = this.data.recentUsed;
    } else if (categoryId === 'hot') {
      filteredCalculators = this.data.hotCalculators;
    } else {
      const category = this.data.calculatorCategories.find(cat => cat.id === categoryId);
      if (category) {
        filteredCalculators = category.calculators.map(calc => ({
          ...calc,
          categoryName: category.name
        }));
      }
    }
    
    // 一次性更新所有数据，避免多次渲染
    this.setData({
      selectedCategoryId: categoryId,
      filteredCalculators: filteredCalculators
    });
  },

  // 切换分类收缩状态
  toggleCategoryCollapse() {
    this.setData({
      categoryCollapsed: !this.data.categoryCollapsed
    });
  },

  // 点击分类
  onCategorySelect(e) {
    const { categoryId } = e.currentTarget.dataset;
    this.selectCategory(categoryId);
  },

  // 搜索输入处理
  onSearchInput(e) {
    const keyword = e.detail.value;
    this.setData({
      searchKeyword: keyword
    });
    
    // 实时搜索和建议
    if (keyword.trim()) {
      this.performSearch();
      this.generateSearchSuggestions(keyword);
    } else {
      this.setData({
        showSearchResult: false,
        searchResults: [],
        showSearchSuggestions: false,
        searchSuggestions: []
      });
    }
  },

  // 生成搜索建议
  generateSearchSuggestions(keyword) {
    const allCalculators = this.getAllCalculators();
    const suggestions = searchHistoryService.generateSuggestions(keyword, allCalculators);
    
    this.setData({
      searchSuggestions: suggestions,
      showSearchSuggestions: suggestions.length > 0
    });
  },

  // 选择搜索建议
  onSelectSuggestion(e) {
    const { suggestion } = e.currentTarget.dataset;
    this.setData({
      searchKeyword: suggestion,
      showSearchSuggestions: false
    });
    this.performSearch();
    this.saveSearchHistory(suggestion);
  },

  // 搜索确认
  onSearchConfirm() {
    const { searchKeyword } = this.data;
    if (searchKeyword.trim()) {
      this.performSearch();
      this.saveSearchHistory(searchKeyword.trim());
      this.setData({
        showSearchSuggestions: false
      });
    }
  },

  // 执行搜索
  performSearch() {
    const { searchKeyword, calculatorCategories } = this.data;
    if (!searchKeyword.trim()) {
      this.setData({
        showSearchResult: false,
        searchResults: []
      });
      return;
    }

    const keyword = searchKeyword.toLowerCase();
    const results = [];

    calculatorCategories.forEach(category => {
      category.calculators.forEach(calculator => {
        const matchName = calculator.name.toLowerCase().includes(keyword);
        const matchDescription = calculator.description.toLowerCase().includes(keyword);
        const matchTags = calculator.tags && calculator.tags.some(tag => 
          tag.toLowerCase().includes(keyword)
        );

        if (matchName || matchDescription || matchTags) {
          results.push({
            ...calculator,
            categoryName: category.name,
            categoryId: category.id
          });
        }
      });
    });

    this.setData({
      showSearchResult: true,
      searchResults: results
    });
  },

  // 清空搜索
  onSearchClear() {
    this.setData({
      searchKeyword: '',
      showSearchResult: false,
      searchResults: []
    });
  },

  // 保存搜索历史
  saveSearchHistory(keyword) {
    try {
      searchHistoryService.addSearchRecord(keyword);
      // 重新加载搜索历史
      this.loadSearchHistory();
    } catch (error) {
      console.error('保存搜索历史失败:', error);
    }
  },

  // 点击分类
  onCategoryTap(e) {
    const { categoryId } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/category/category?categoryId=${categoryId}`
    });
  },

  // 点击计算器
  async onCalculatorTap(e) {
    const { calculatorId } = e.currentTarget.dataset;
    
    try {
      // 添加到最近使用
      await userModel.addRecentUsed(calculatorId);
      
      // 跳转到计算器页面
      wx.navigateTo({
        url: `/pages/calculator/calculator?calculatorId=${calculatorId}`
      });
    } catch (error) {
      console.error('跳转计算器失败:', error);
      wx.showToast({
        title: '跳转失败',
        icon: 'error'
      });
    }
  },

  // 点击最近使用的计算器
  async onRecentUsedTap(e) {
    await this.onCalculatorTap(e);
  },

  // 切换收藏状态
  async onToggleFavorite(e) {
    const { calculatorId } = e.currentTarget.dataset;
    
    try {
      await userModel.toggleFavorite(calculatorId);
      await this.loadFavorites();
      
      wx.showToast({
        title: this.data.favorites.includes(calculatorId) ? '已收藏' : '已取消收藏',
        icon: 'success'
      });
    } catch (error) {
      console.error('切换收藏状态失败:', error);
      wx.showToast({
        title: '操作失败',
        icon: 'error'
      });
    }
  },

  // 清空最近使用记录
  async onClearRecentUsed() {
    try {
      await userModel.clearRecentUsed();
      this.setData({
        recentUsed: []
      });
      
      wx.showToast({
        title: '已清空',
        icon: 'success'
      });
    } catch (error) {
      console.error('清空最近使用记录失败:', error);
    }
  },

  // 工具方法：根据ID获取计算器
  getCalculatorsByIds(ids) {
    const allCalculators = this.getAllCalculators();
    return ids.map(id => allCalculators.find(calc => calc.id === id))
              .filter(calc => calc); // 过滤掉找不到的
  },

  // 工具方法：获取所有计算器
  getAllCalculators() {
    const { calculatorCategories } = this.data;
    const allCalculators = [];
    
    calculatorCategories.forEach(category => {
      category.calculators.forEach(calculator => {
        allCalculators.push({
          ...calculator,
          categoryId: category.id,
          categoryName: category.name
        });
      });
    });
    
    return allCalculators;
  },

  // 工具方法：根据计算器ID获取分类
  getCategoryByCalculatorId(calculatorId) {
    const { calculatorCategories } = this.data;
    return calculatorCategories.find(category => 
      category.calculators.some(calc => calc.id === calculatorId)
    );
  },

  // 跳转到五险一金计算器
  goToSocialInsurance() {
    wx.navigateTo({
      url: '/pages/calculator/calculator?calculatorId=social-insurance'
    });
  },

  // 跳转到医保报销计算器
  goToMedicalInsurance() {
    wx.navigateTo({
      url: '/pages/calculator/calculator?calculatorId=medical-reimbursement'
    });
  },

  // 跳转到退休金计算器
  goToPensionCalculator() {
    wx.navigateTo({
      url: '/pages/pension-calculator/pension-calculator'
    });
  },

  // 跳转到五险一金测试页面
  goToSocialInsuranceTest() {
    wx.navigateTo({
      url: '/pages/test-social-insurance/test-social-insurance'
    });
  },

  // 搜索焦点事件
  onSearchFocus() {
    // 可以在这里添加搜索焦点时的逻辑
  },

  // 搜索失焦事件
  onSearchBlur() {
    // 延迟隐藏搜索建议，给用户点击时间
    setTimeout(() => {
      this.setData({
        showSearchSuggestions: false
      });
    }, 200);
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '专业计算器工具集',
      path: '/pages/index/index',
      imageUrl: '/images/share-logo.png'
    };
  }
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    data: {
      // 搜索相关
      searchKeyword: '',
      showSearchResult: false,
      searchResults: [],
      searchHistory: [],
      
      // 计算器分类
      calculatorCategories: [],
      
      // 用户数据
      recentUsed: [],
      favorites: [],
      recommendedCalculators: [],
      
      // 页面状态
      isLoading: true,
      error: null
    },

    async onLoad() {
      console.log('首页加载');
      try {
        await this.loadCalculatorCategories();
        await this.loadUserData();
        await this.loadRecommendations();
        
        this.setData({
          isLoading: false
        });
      } catch (error) {
        console.error('首页加载失败:', error);
        this.setData({
          isLoading: false,
          error: '加载失败，请重试'
        });
        return; // 早期返回，避免继续执行
      }
    },

    async onShow() {
      // 页面显示时刷新最近使用记录
      await this.loadRecentUsed();
    },

    async onPullDownRefresh() {
      // 下拉刷新
      try {
        await this.onLoad();
      } finally {
        wx.stopPullDownRefresh();
      }
    },

    // 加载计算器分类数据
    async loadCalculatorCategories() {
      try {
        const categories = await configManager.getConfig('calculator_categories');
        this.setData({
          calculatorCategories: categories || []
        });
      } catch (error) {
        console.error('加载计算器分类失败:', error);
        try {
          // 尝试从本地存储加载
          const localCategories = wx.getStorageSync('calculator_categories') || [];
          this.setData({
            calculatorCategories: localCategories
          });
          // 如果本地也没有数据，抛出错误
          if (localCategories.length === 0) {
            throw new Error('无法加载计算器分类数据');
          }
        } catch (storageError) {
          console.error('本地存储加载失败:', storageError);
          throw new Error('无法加载计算器分类数据');
        }
      }
    },

    // 加载用户数据
    async loadUserData() {
      try {
        await Promise.all([
          this.loadRecentUsed(),
          this.loadFavorites(),
          this.loadSearchHistory()
        ]);
      } catch (error) {
        console.error('加载用户数据失败:', error);
        // 用户数据加载失败不应该阻止页面加载，只记录错误
      }
    },

    // 跳转到五险一金计算器
    goToSocialInsurance() {
      wx.navigateTo({
        url: '/pages/calculator/calculator?calculatorId=social-insurance'
      });
    },

    // 跳转到医保报销计算器
    goToMedicalInsurance() {
      wx.navigateTo({
        url: '/pages/calculator/calculator?calculatorId=medical-reimbursement'
      });
    },

    // 跳转到退休金计算器
    goToPensionCalculator() {
      wx.navigateTo({
        url: '/pages/pension-calculator/pension-calculator'
      });
    },

    // 跳转到五险一金测试页面
    goToSocialInsuranceTest() {
      wx.navigateTo({
        url: '/pages/test-social-insurance/test-social-insurance'
      });
    },

    // 加载最近使用记录
    async loadRecentUsed() {
      try {
        const recentUsedIds = await userModel.getRecentUsed();
        const recentUsed = this.getCalculatorsByIds(recentUsedIds);
        this.setData({
          recentUsed: recentUsed
        });
      } catch (error) {
        console.error('加载最近使用记录失败:', error);
      }
    },

    // 加载收藏列表
    async loadFavorites() {
      try {
        const favorites = await userModel.getFavorites();
        this.setData({
          favorites: favorites
        });
      } catch (error) {
        console.error('加载收藏列表失败:', error);
      }
    },

    // 加载搜索历史
    loadSearchHistory() {
      try {
        const searchHistory = wx.getStorageSync('search_history') || [];
        this.setData({
          searchHistory: searchHistory.slice(0, 10) // 最多显示10条
        });
      } catch (error) {
        console.error('加载搜索历史失败:', error);
      }
    },

    // 加载推荐计算器
    async loadRecommendations() {
      try {
        // 基于最近使用和收藏推荐
        const { recentUsed, favorites, calculatorCategories } = this.data;
        const allCalculators = this.getAllCalculators();
        
        // 推荐热门计算器
        const popularCalculators = allCalculators.filter(calc => calc.popular);
        
        // 推荐相关计算器（基于最近使用的分类）
        const recentCategories = new Set();
        recentUsed.forEach(calc => {
          const category = this.getCategoryByCalculatorId(calc.id);
          if (category) recentCategories.add(category.id);
        });
        
        const relatedCalculators = allCalculators.filter(calc => {
          const category = this.getCategoryByCalculatorId(calc.id);
          return category && recentCategories.has(category.id) && !recentUsed.find(r => r.id === calc.id);
        });

        const recommended = [...popularCalculators, ...relatedCalculators]
          .slice(0, 6) // 最多推荐6个
          .filter((calc, index, arr) => arr.findIndex(c => c.id === calc.id) === index); // 去重

        this.setData({
          recommendedCalculators: recommended
        });
      } catch (error) {
        console.error('加载推荐失败:', error);
      }
    },

    // 搜索输入处理
    onSearchInput(e) {
      const keyword = e.detail.value;
      this.setData({
        searchKeyword: keyword
      });
      
      // 实时搜索
      if (keyword.trim()) {
        this.performSearch();
      } else {
        this.setData({
          showSearchResult: false,
          searchResults: []
        });
      }
    },

    // 搜索确认
    onSearchConfirm() {
      const { searchKeyword } = this.data;
      if (searchKeyword.trim()) {
        this.performSearch();
        this.saveSearchHistory(searchKeyword);
      }
    },

    // 执行搜索
    performSearch() {
      const { searchKeyword, calculatorCategories } = this.data;
      if (!searchKeyword.trim()) {
        this.setData({
          showSearchResult: false,
          searchResults: []
        });
        return;
      }

      const keyword = searchKeyword.toLowerCase();
      const results = [];

      calculatorCategories.forEach(category => {
        category.calculators.forEach(calculator => {
          const matchName = calculator.name.toLowerCase().includes(keyword);
          const matchDescription = calculator.description.toLowerCase().includes(keyword);
          const matchTags = calculator.tags && calculator.tags.some(tag => 
            tag.toLowerCase().includes(keyword)
          );

          if (matchName || matchDescription || matchTags) {
            results.push({
              ...calculator,
              categoryName: category.name,
              categoryId: category.id
            });
          }
        });
      });

      this.setData({
        showSearchResult: true,
        searchResults: results
      });
    },

    // 清空搜索
    onSearchClear() {
      this.setData({
        searchKeyword: '',
        showSearchResult: false,
        searchResults: []
      });
    },

    // 保存搜索历史
    saveSearchHistory(keyword) {
      try {
        let searchHistory = wx.getStorageSync('search_history') || [];
        
        // 移除重复项
        searchHistory = searchHistory.filter(item => item !== keyword);
        
        // 添加到开头
        searchHistory.unshift(keyword);
        
        // 限制数量
        searchHistory = searchHistory.slice(0, 20);
        
        wx.setStorageSync('search_history', searchHistory);
        this.setData({
          searchHistory: searchHistory.slice(0, 10)
        });
      } catch (error) {
        console.error('保存搜索历史失败:', error);
      }
    },

    // 点击分类
    onCategoryTap(e) {
      const { categoryId } = e.currentTarget.dataset;
      wx.navigateTo({
        url: `/pages/category/category?categoryId=${categoryId}`
      });
    },

    // 点击计算器
    async onCalculatorTap(e) {
      const { calculatorId } = e.currentTarget.dataset;
      
      try {
        // 添加到最近使用
        await userModel.addRecentUsed(calculatorId);
        
        // 跳转到计算器页面
        wx.navigateTo({
          url: `/pages/calculator/calculator?calculatorId=${calculatorId}`
        });
      } catch (error) {
        console.error('跳转计算器失败:', error);
        wx.showToast({
          title: '跳转失败',
          icon: 'error'
        });
      }
    },

    // 点击最近使用的计算器
    async onRecentUsedTap(e) {
      await this.onCalculatorTap(e);
    },

    // 切换收藏状态
    async onToggleFavorite(e) {
      const { calculatorId } = e.currentTarget.dataset;
      
      try {
        await userModel.toggleFavorite(calculatorId);
        await this.loadFavorites();
        
        wx.showToast({
          title: this.data.favorites.includes(calculatorId) ? '已收藏' : '已取消收藏',
          icon: 'success'
        });
      } catch (error) {
        console.error('切换收藏状态失败:', error);
        wx.showToast({
          title: '操作失败',
          icon: 'error'
        });
      }
    },

    // 清空最近使用记录
    async onClearRecentUsed() {
      try {
        await userModel.clearRecentUsed();
        this.setData({
          recentUsed: []
        });
        
        wx.showToast({
          title: '已清空',
          icon: 'success'
        });
      } catch (error) {
        console.error('清空最近使用记录失败:', error);
      }
    },

    // 工具方法：根据ID获取计算器
    getCalculatorsByIds(ids) {
      const allCalculators = this.getAllCalculators();
      return ids.map(id => allCalculators.find(calc => calc.id === id))
                .filter(calc => calc); // 过滤掉找不到的
    },

    // 工具方法：获取所有计算器
    getAllCalculators() {
      const { calculatorCategories } = this.data;
      const allCalculators = [];
      
      calculatorCategories.forEach(category => {
        category.calculators.forEach(calculator => {
          allCalculators.push({
            ...calculator,
            categoryId: category.id,
            categoryName: category.name
          });
        });
      });
      
      return allCalculators;
    },

    // 工具方法：根据计算器ID获取分类
    getCategoryByCalculatorId(calculatorId) {
      const { calculatorCategories } = this.data;
      return calculatorCategories.find(category => 
        category.calculators.some(calc => calc.id === calculatorId)
      );
    },

    // 分享功能
    onShareAppMessage() {
      return {
        title: '专业计算器工具集',
        path: '/pages/index/index',
        imageUrl: '/images/share-logo.png'
      };
    }
  };
}