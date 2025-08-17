// 分类页面逻辑
const configManager = require('../../services/config-manager');
const userModel = require('../../models/user-model-wrapper');

Page({
  data: {
    categoryId: '',
    categoryInfo: null,
    calculators: [],
    favorites: [],
    isLoading: true,
    error: null
  },

  async onLoad(options) {
    const { categoryId } = options;
    if (!categoryId) {
      wx.showToast({
        title: '参数错误',
        icon: 'error'
      });
      wx.navigateBack();
      return;
    }

    this.setData({
      categoryId: categoryId
    });

    try {
      await this.loadCategoryData();
      await this.loadFavorites();
      
      this.setData({
        isLoading: false
      });
    } catch (error) {
      console.error('分类页面加载失败:', error);
      this.setData({
        isLoading: false,
        error: '加载失败，请重试'
      });
    }
  },

  async onShow() {
    // 页面显示时刷新收藏状态
    await this.loadFavorites();
  },

  // 加载分类数据
  async loadCategoryData() {
    try {
      const categories = await configManager.getConfig('calculator_categories');
      const category = categories.find(cat => cat.id === this.data.categoryId);
      
      if (!category) {
        throw new Error('分类不存在');
      }

      this.setData({
        categoryInfo: category,
        calculators: category.calculators || []
      });
    } catch (error) {
      console.error('加载分类数据失败:', error);
      throw error;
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

  // 分享功能
  onShareAppMessage() {
    const { categoryInfo } = this.data;
    return {
      title: `${categoryInfo?.name || '计算器分类'} - 专业计算器工具集`,
      path: `/tools-sub/category/category?categoryId=${this.data.categoryId}`,
      imageUrl: '/images/share-logo.png'
    };
  }
});