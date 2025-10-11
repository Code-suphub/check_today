/**
 * 使用统一配置管理器的主页
 * 简化配置，只需要一个文件管理所有计算器
 */

const UnifiedConfigManager = require('../../services/unified-config-manager');

// 预加载关键工具模块（解决微信开发者工具未使用文件警告）
const ConfigManager = require('../../services/config-manager');
const DataExportImportUtils = require('../../utils/data-export-import-utils');
const userModel = require('../../models/user-model-wrapper');
const historyModel = require('../../models/history-model');

Page({
  data: {
    // 统一配置管理器
    configManager: null,
    
    // 搜索相关
    searchKeyword: '',
    showSearchResult: false,
    searchResults: [],
    searchHistory: [],
    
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
    selectedCategoryId: 'recent',
    
    // 分类列表
    categoryList: [
      { id: 'recent', name: '最近使用', icon: '🕒', special: true },
      { id: 'favorites', name: '我的收藏', icon: '⭐', special: true },
      { id: 'hot', name: '热门推荐', icon: '🔥', special: true }
    ]
  },

  async onLoad() {
    console.log('统一配置主页加载');
    
    // 初始化统一配置管理器
    this.configManager = new UnifiedConfigManager();
    
    try {
      await this.loadCalculatorCategories();
      await this.loadUserData();
      await this.loadHotCalculators();
      this.initCategoryList();
      this.loadSearchHistory();
      this.selectCategory('recent');
      
      this.setData({
        isLoading: false
      });
    } catch (error) {
      console.error('统一配置主页加载失败:', error);
      this.setData({
        isLoading: false,
        error: '加载失败，请重试'
      });
    }
  },

  async onShow() {
    await this.loadRecentUsed();
    this.initCategoryList();
  },

  async onPullDownRefresh() {
    try {
      await this.onLoad();
    } finally {
      wx.stopPullDownRefresh();
    }
  },

  // 加载计算器分类数据
  async loadCalculatorCategories() {
    try {
      const categories = this.configManager.getCalculatorCategories();
      
      this.setData({
        calculatorCategories: categories
      });
    } catch (error) {
      console.error('加载计算器分类失败:', error);
    }
  },

  // 加载用户数据
  async loadUserData() {
    try {
      const [recentUsed, favorites] = await Promise.all([
        userModel.getRecentUsed(),
        userModel.getFavorites()
      ]);
      
      this.setData({
        recentUsed: recentUsed || [],
        favorites: favorites || []
      });
    } catch (error) {
      console.error('加载用户数据失败:', error);
    }
  },

  // 加载最近使用记录
  async loadRecentUsed() {
    try {
      const recentUsed = await userModel.getRecentUsed();
      this.setData({
        recentUsed: recentUsed || []
      });
    } catch (error) {
      console.error('加载最近使用记录失败:', error);
    }
  },

  // 加载收藏数据
  async loadFavorites() {
    try {
      const favorites = await userModel.getFavorites();
      this.setData({
        favorites: favorites || []
      });
    } catch (error) {
      console.error('加载收藏数据失败:', error);
    }
  },

  // 加载热门计算器
  async loadHotCalculators() {
    try {
      const enabledCalculators = this.configManager.getEnabledCalculators();
      const hotCalculators = enabledCalculators
        .filter(calc => calc.popular)
        .map(calc => {
          // 添加分类名称
          const category = this.getCategoryByCalculatorId(calc.id);
          calc.categoryName = category ? category.name : '';
          return calc;
        });
      
      this.setData({
        hotCalculators: hotCalculators.slice(0, 6) // 只显示前6个
      });
    } catch (error) {
      console.error('加载热门计算器失败:', error);
    }
  },

  // 初始化分类列表
  initCategoryList() {
    const { calculatorCategories, recentUsed, favorites, hotCalculators } = this.data;
    
    // 基础分类列表（特殊分类）
    const baseCategoryList = [
      { 
        id: 'recent', 
        name: '最近使用', 
        icon: '🕒', 
        special: true,
        calculatorCount: recentUsed ? recentUsed.length : 0
      },
      { 
        id: 'favorites', 
        name: '我的收藏', 
        icon: '⭐', 
        special: true,
        calculatorCount: favorites ? favorites.length : 0
      },
      { 
        id: 'hot', 
        name: '热门推荐', 
        icon: '🔥', 
        special: true,
        calculatorCount: hotCalculators ? hotCalculators.length : 0
      }
    ];
    
    // 添加计算器分类到分类列表
    const allCategories = [
      ...baseCategoryList,
      ...calculatorCategories.map(category => ({
        id: category.id,
        name: category.name,
        icon: category.icon,
        special: false,
        calculatorCount: category.calculators.length
      }))
    ];
    
    this.setData({
      categoryList: allCategories
    });
  },

  // 加载搜索历史
  loadSearchHistory() {
    try {
      const history = wx.getStorageSync('search_history') || [];
      this.setData({
        searchHistory: history.slice(0, 10)
      });
    } catch (error) {
      console.error('加载搜索历史失败:', error);
    }
  },

  // 选择分类
  selectCategory(categoryId) {
    const { calculatorCategories, recentUsed, favorites, hotCalculators } = this.data;
    
    let filteredCalculators = [];
    
    switch (categoryId) {
      case 'recent':
        filteredCalculators = this.getCalculatorsByIds(recentUsed);
        break;
      case 'favorites':
        filteredCalculators = this.getCalculatorsByIds(favorites);
        break;
      case 'hot':
        filteredCalculators = hotCalculators;
        break;
      default:
        const category = calculatorCategories.find(cat => cat.id === categoryId);
        if (category) {
          filteredCalculators = category.calculators.map(calc => {
            // 添加分类名称
            calc.categoryName = category.name;
            return calc;
          });
      }
    }
    
    this.setData({
      selectedCategoryId: categoryId,
      filteredCalculators
    });
  },

  // 分类选择事件处理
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

  // 点击计算器
  async onCalculatorTap(e) {
    const { calculatorId } = e.currentTarget.dataset;
    
    try {
      // 使用统一配置管理器获取路径
      const path = this.configManager.getCalculatorPath(calculatorId);
      if (path) {
        console.log('path', path);
        // 记录最近使用
      await userModel.addRecentUsed(calculatorId);
      
        // 跳转到计算器页面
        wx.navigateTo({ url: path });
      } else {
        wx.showToast({
          title: '计算器不存在',
          icon: 'error'
        });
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

  // 搜索输入事件
  onSearchInput(e) {
    const keyword = e.detail.value.trim();
    
    if (!keyword) {
      this.setData({
        searchKeyword: '',
        showSearchResult: false,
        searchResults: []
      });
      return;
    }
    
    const enabledCalculators = this.configManager.getEnabledCalculators();
    const results = enabledCalculators
      .filter(calc => 
        calc.name.includes(keyword) || 
        calc.description.includes(keyword) ||
        calc.tags.some(tag => tag.includes(keyword))
      )
      .map(calc => {
        // 添加分类名称
        const category = this.getCategoryByCalculatorId(calc.id);
        calc.categoryName = category ? category.name : '';
        return calc;
      });
    
    this.setData({
      searchKeyword: keyword,
      showSearchResult: true,
      searchResults: results
    });
  },

  // 搜索确认事件
  onSearchConfirm(e) {
    const keyword = e.detail.value.trim();
    if (keyword) {
      this.saveSearchHistory(keyword);
    }
  },

  // 清除搜索
  onSearchClear() {
    this.setData({
      searchKeyword: '',
      showSearchResult: false,
      searchResults: []
    });
  },

  // 搜索计算器（兼容旧方法）
  onSearch(e) {
    const keyword = e.detail.value.trim();
    
    if (!keyword) {
      this.setData({
        searchKeyword: '',
        showSearchResult: false,
        searchResults: []
      });
      return;
    }
    
    const enabledCalculators = this.configManager.getEnabledCalculators();
    const results = enabledCalculators.filter(calc => 
      calc.name.includes(keyword) || 
      calc.description.includes(keyword) ||
      calc.tags.some(tag => tag.includes(keyword))
    );
    
    this.setData({
      searchKeyword: keyword,
      showSearchResult: true,
      searchResults: results
    });
    
    // 保存搜索历史
    this.saveSearchHistory(keyword);
  },

  // 保存搜索历史
  saveSearchHistory(keyword) {
    try {
      let history = wx.getStorageSync('search_history') || [];
      history = history.filter(item => item !== keyword);
      history.unshift(keyword);
      history = history.slice(0, 10); // 只保留最近10条
      wx.setStorageSync('search_history', history);
    } catch (error) {
      console.error('保存搜索历史失败:', error);
    }
  },

  // 切换收藏状态
  async onToggleFavorite(e) {
    const { calculatorId } = e.currentTarget.dataset;
    
    try {
      await userModel.toggleFavorite(calculatorId);
      await this.loadUserData();
      this.initCategoryList();
      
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
    return ids.map(id => {
      const calc = this.configManager.getCalculatorById(id);
      if (calc) {
        // 添加分类名称
        const category = this.getCategoryByCalculatorId(id);
        calc.categoryName = category ? category.name : '';
      }
      return calc;
    }).filter(calc => calc);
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

  // 生成app.json配置（用于开发时参考）
  generateAppJsonConfig() {
    const subPackages = this.configManager.generateAppJsonConfig();
    console.log('生成的app.json配置:', JSON.stringify(subPackages, null, 2));
    return subPackages;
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