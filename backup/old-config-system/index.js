// 首页逻辑
const configManager = require('../../services/config-manager');
const userModel = require('../../models/user-model-wrapper');
const historyModel = require('../../models/history-model');
const searchHistoryService = require('../../services/search-history-service');
const PluginManager = require('../../services/plugin-manager');

Page({
  data: {
    // 插件管理器
    pluginManager: null,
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
      { id: 'favorites', name: '我的收藏', icon: '⭐', special: true },
      { id: 'hot', name: '热门推荐', icon: '🔥', special: true }
    ]
  },

  async onLoad() {
    console.log('首页加载');
    
    // 初始化插件管理器
    this.pluginManager = new PluginManager();
    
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
    // 页面显示时刷新最近使用记录和分类列表
    await this.loadRecentUsed();
    this.initCategoryList();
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
      
      // 使用插件管理器过滤启用的计算器
      const filteredCategories = this.pluginManager ? 
        this.pluginManager.filterEnabledCalculators(categories || []) : 
        (categories || []);
      
      this.setData({
        calculatorCategories: filteredCategories
      });
    } catch (error) {
      console.error('加载计算器分类失败:', error);
      try {
        // 尝试从本地存储加载
        const localCategories = wx.getStorageSync('calculator_categories') || [];
        
        // 使用插件管理器过滤启用的计算器
        const filteredCategories = this.pluginManager ? 
          this.pluginManager.filterEnabledCalculators(localCategories) : 
          localCategories;
          
        this.setData({
          calculatorCategories: filteredCategories
        });
        // 如果本地也没有数据，抛出错误
        if (filteredCategories.length === 0) {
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

  // 加载最近使用记录（补充 categoryName）
  async loadRecentUsed() {
    try {
      const recentUsedIds = await userModel.getRecentUsed();
      const recentUsed = this.getCalculatorsByIds(recentUsedIds).map(calc => ({
        ...calc,
        categoryName: (this.getCategoryByCalculatorId(calc.id) || {}).name
      }));
      this.setData({
        recentUsed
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
    const { calculatorCategories, favorites } = this.data;
    const categoryList = [
      { id: 'recent', name: '最近使用', icon: '🕒', special: true, svg: '/images/icons/recent.svg', count: this.data.recentUsed.length },
      { id: 'favorites', name: '我的收藏', icon: '⭐', special: true, svg: '/images/icons/favorites.svg', count: favorites.length },
      { id: 'hot', name: '热门推荐', icon: '🔥', special: true, svg: '/images/icons/hot.svg', count: this.data.hotCalculators.length },
      ...calculatorCategories.map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon || '📱',
        special: false,
        count: cat.calculators.length,
        svg: cat.svg // 保留由 config 注入的 svg
      }))
    ];
    
    this.setData({
      categoryList
    });
  },

  // 加载热门计算器（补充 categoryName）
  async loadHotCalculators() {
    try {
      const allCalculators = this.getAllCalculators();
      const hotCalculators = allCalculators
        .filter(calc => calc.popular)
        .map(calc => ({
          ...calc,
          categoryName: (this.getCategoryByCalculatorId(calc.id) || {}).name
        }))
        .slice(0, 8); // 最多8个热门计算器
      
      this.setData({
        hotCalculators
      });
    } catch (error) {
      console.error('加载热门计算器失败:', error);
    }
  },

  // 选择分类（修复高亮）
  selectCategory(categoryId) {
    let filteredCalculators = [];
    
    if (categoryId === 'recent') {
      filteredCalculators = this.data.recentUsed;
    } else if (categoryId === 'favorites') {
      // 收藏分类：从所有计算器中筛选收藏的
      const favoriteIds = this.data.favorites;
      filteredCalculators = [];
      
      this.data.calculatorCategories.forEach(category => {
        category.calculators.forEach(calc => {
          if (favoriteIds.includes(calc.id)) {
            filteredCalculators.push({
              ...calc,
              categoryName: category.name
            });
          }
        });
      });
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
    
    this.setData({
      selectedCategoryId: categoryId,
      filteredCalculators
    });
  },

  // 点击分类
  onCategorySelect(e) {
    const { categoryId } = e.currentTarget.dataset;
    this.selectCategory(categoryId);
  },

  // 切换分类栏收缩状态
  toggleCategoryCollapse() {
    this.setData({
      categoryCollapsed: !this.data.categoryCollapsed
    });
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

  // 点击计算器
  async onCalculatorTap(e) {
    const { calculatorId } = e.currentTarget.dataset;
    
    try {
      // 添加到最近使用
      await userModel.addRecentUsed(calculatorId);
      
      // 跳转到计算器页面/新页面
      if (calculatorId === 'menstrual-cycle-calculator') {
        wx.navigateTo({ url: `/tools-sub/cycle-tracker/cycle-tracker` });
      } else if (calculatorId === 'loan-calculator' || calculatorId === 'mortgage-calculator') {
        wx.navigateTo({ url: `/calculator-sub/loan-calculator/loan-calculator` });
      } else if (calculatorId === 'pension-calculator') {
        wx.navigateTo({ url: `/calculator-sub/pension-calculator/pension-calculator` });
      } else if (calculatorId === 'personal-income-tax') {
        wx.navigateTo({ url: `/calculators/tax/personal-income-tax/index` });
      } else if (calculatorId === 'enterprise-income-tax') {
        wx.navigateTo({ url: `/calculators/tax/enterprise-income-tax/index` });
      } else if (calculatorId === 'vat-calculator') {
        wx.navigateTo({ url: `/calculators/tax/vat-calculator/index` });
      } else if (calculatorId === 'social-insurance') {
        wx.navigateTo({ url: `/calculators/insurance/social-insurance/index` });
      } else if (calculatorId === 'medical-reimbursement') {
        wx.navigateTo({ url: `/calculators/insurance/medical-reimbursement/index` });
      } else if (calculatorId === 'pension-calculator') {
        wx.navigateTo({ url: `/calculators/insurance/pension-calculator/index` });
      } else if (calculatorId === 'advanced-investment-calculator') {
        wx.navigateTo({ url: `/calculators/finance/advanced-investment-calculator/index` });
      } else if (calculatorId === 'mortgage-calculator') {
        wx.navigateTo({ url: `/calculators/finance/mortgage-calculator/index` });
      } else if (calculatorId === 'investment-calculator') {
        wx.navigateTo({ url: `/calculators/finance/investment-calculator/index` });
      } else if (calculatorId === 'loan-calculator') {
        wx.navigateTo({ url: `/calculators/finance/loan-calculator/index` });
      } else if (calculatorId === 'electricity-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/electricity-calculator/index` });
      } else if (calculatorId === 'air-conditioner-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/air-conditioner-calculator/index` });
      } else if (calculatorId === 'fuel-consumption-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/fuel-consumption-calculator/index` });
      } else if (calculatorId === 'decoration-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/decoration-calculator/index` });
      } else if (calculatorId === 'currency-converter') {
        wx.navigateTo({ url: `/calculators/lifestyle/currency-converter/index` });
      } else if (calculatorId === 'unit-converter') {
        wx.navigateTo({ url: `/calculators/lifestyle/unit-converter/index` });
      } else if (calculatorId === 'advanced-unit-converter') {
        wx.navigateTo({ url: `/calculators/lifestyle/advanced-unit-converter/index` });
      } else if (calculatorId === 'bmi-calculator') {
        wx.navigateTo({ url: `/calculators/health/bmi-calculator/index` });
      } else if (calculatorId === 'date-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/date-calculator/index` });
      } else if (calculatorId === 'scientific-calculator') {
        wx.navigateTo({ url: `/calculators/math/scientific-calculator/index` });
      } else if (calculatorId === 'geometry-calculator') {
        wx.navigateTo({ url: `/calculators/math/geometry-calculator/index` });
      } else if (calculatorId === 'percentage-calculator') {
        wx.navigateTo({ url: `/calculators/math/percentage-calculator/index` });
      } else if (calculatorId === 'calorie-calculator') {
        wx.navigateTo({ url: `/calculators/health/calorie-calculator/index` });
      } else if (calculatorId === 'time-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/time-calculator/index` });
      } else if (calculatorId === 'random-generator') {
        wx.navigateTo({ url: `/calculators/tools/random-generator/index` });
      } else if (calculatorId === 'education-cost-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/education-cost-calculator/index` });
      } else if (calculatorId === 'wedding-cost-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/wedding-cost-calculator/index` });
      } else if (calculatorId === 'childcare-cost-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/childcare-cost-calculator/index` });
      } else if (calculatorId === 'medical-insurance-calculator') {
        wx.navigateTo({ url: `/calculators/health/medical-insurance-calculator/index` });
      } else if (calculatorId === 'pet-cost-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/pet-cost-calculator/index` });
      } else if (calculatorId === 'travel-cost-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/travel-cost-calculator/index` });
      } else if (calculatorId === 'retirement-planning-calculator') {
        wx.navigateTo({ url: `/calculators/finance/retirement-planning-calculator/index` });
      } else if (calculatorId === 'menstrual-cycle-calculator') {
        wx.navigateTo({ url: `/calculators/health/menstrual-cycle-calculator/index` });
      } else if (calculatorId === 'holiday-calculator') {
        wx.navigateTo({ url: `/calculators/tools/holiday-calculator/index` });
      } else if (calculatorId === 'sequence-calculator') {
        wx.navigateTo({ url: `/calculators/math/sequence-calculator/index` });
      } else if (calculatorId === 'unit-converter') {
        wx.navigateTo({ url: `/calculators/tools/unit-converter/index` });
      } else if (calculatorId === 'investment-return-calculator') {
        wx.navigateTo({ url: `/calculators/finance/investment-return-calculator/index` });
      } else if (calculatorId === 'pension-calculator') {
        wx.navigateTo({ url: `/calculators/finance/pension-calculator/index` });
      } else if (calculatorId === 'renovation-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/renovation-calculator/index` });
      } else if (calculatorId === 'carbon-footprint-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/carbon-footprint-calculator/index` });
      } else if (calculatorId === 'power-consumption-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/power-consumption-calculator/index` });
      } else if (calculatorId === 'house-area-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/house-area-calculator/index` });
      } else if (calculatorId === 'health-calculator') {
        wx.navigateTo({ url: `/calculators/health/health-calculator/index` });
      } else if (calculatorId === 'weight-loss-calculator') {
        wx.navigateTo({ url: `/calculators/health/weight-loss-calculator/index` });
      } else if (calculatorId === 'biorhythm-calculator') {
        wx.navigateTo({ url: `/calculators/health/biorhythm-calculator/index` });
      } else if (calculatorId === 'workday-calculator') {
        wx.navigateTo({ url: `/calculators/tools/workday-calculator/index` });
      } else if (calculatorId === 'age-calculator') {
        wx.navigateTo({ url: `/calculators/tools/age-calculator/index` });
      } else if (calculatorId === 'countdown-calculator') {
        wx.navigateTo({ url: `/calculators/tools/countdown-calculator/index` });
      } else if (calculatorId === 'timezone-calculator') {
        wx.navigateTo({ url: `/calculators/tools/timezone-calculator/index` });
      } else if (calculatorId === 'solar-term-calculator') {
        wx.navigateTo({ url: `/calculators/tools/solar-term-calculator/index` });
      } else if (calculatorId === 'meeting-time-calculator') {
        wx.navigateTo({ url: `/calculators/tools/meeting-time-calculator/index` });
      } else if (calculatorId === 'percentage-calculator') {
        wx.navigateTo({ url: `/calculators/math/percentage-calculator/index` });
      } else if (calculatorId === 'statistics-calculator') {
        wx.navigateTo({ url: `/calculators/math/statistics-calculator/index` });
      } else if (calculatorId === 'geometry-calculator') {
        wx.navigateTo({ url: `/calculators/math/geometry-calculator/index` });
      } else if (calculatorId === 'fuel-consumption-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/fuel-consumption-calculator/index` });
      } else if (calculatorId === 'base-converter') {
        wx.navigateTo({ url: `/calculators/math/base-converter/index` });
      } else if (calculatorId === 'pregnancy-calculator') {
        wx.navigateTo({ url: `/calculators/health/pregnancy-calculator/index` });
      } else if (calculatorId === 'enhanced-tax-calculator') {
        wx.navigateTo({ url: `/calculators/finance/income-tax-calculator/index` });
      } else if (calculatorId === 'color-converter') {
        wx.navigateTo({ url: `/calculators/tools/color-converter/index` });
      } else if (calculatorId === 'text-tools') {
        wx.navigateTo({ url: `/calculators/tools/text-tools/index` });
      } else if (calculatorId === 'network-tools') {
        wx.navigateTo({ url: `/calculators/tools/network-tools/index` });
      } else if (calculatorId === 'password-strength') {
        wx.navigateTo({ url: `/calculators/tools/password-strength/index` });
      } else if (calculatorId === 'qr-generator') {
        wx.navigateTo({ url: `/calculators/tools/qr-generator/index` });
      } else if (calculatorId === 'equation-solver') {
        wx.navigateTo({ url: `/calculators/math/equation-solver/index` });
      } else if (calculatorId === 'function-calculator') {
        wx.navigateTo({ url: `/calculators/math/function-calculator/index` });
      } else if (calculatorId === 'health-metrics-calculator') {
        wx.navigateTo({ url: `/calculators/health/health-metrics-calculator/index` });
      } else if (calculatorId === 'drug-dosage-calculator') {
        wx.navigateTo({ url: `/calculators/health/drug-dosage-calculator/index` });
      } else if (calculatorId === 'parking-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/parking-calculator/index` });
      } else if (calculatorId === 'area-calculator') {
        wx.navigateTo({ url: `/calculators/lifestyle/area-calculator/index` });
      } else {
        wx.navigateTo({ url: `/pages/calculator/calculator?calculatorId=${calculatorId}` });
      }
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
      
      // 更新分类列表的计数
      this.initCategoryList();
      
      // 如果当前选中的是收藏分类，重新刷新显示
      if (this.data.selectedCategoryId === 'favorites') {
        this.selectCategory('favorites');
      }
      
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
    return calculatorCategories.reduce((all, cat) => all.concat(cat.calculators), []);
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
      url: '/calculator-sub/pension-calculator/pension-calculator'
    });
  },

  // 跳转到五险一金测试页面
  goToSocialInsuranceTest() {
    wx.navigateTo({
      url: '/calculator-sub/test-social-insurance/test-social-insurance'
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