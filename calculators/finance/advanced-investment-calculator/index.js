/**
 * 高级投资计算器 - 主页面
 * 基于React版本设计的专业投资计算工具
 */

const financialAlgorithms = require('./services/financial-algorithms');
const investmentUniverse = require('./data/investment-universe');
const userPreferences = require('./services/user-preferences');

Page({
  data: {
    // 页面状态
    loading: true,
    currentTab: 'dashboard', // dashboard, discovery, calculator, results, profile
    
    // Dashboard数据
    marketData: [
      { name: '沪深300', value: '3,245.67', change: '+1.24%', positive: true },
      { name: '恒生指数', value: '16,832.12', change: '-0.87%', positive: false },
      { name: '标普500', value: '4,567.89', change: '+0.56%', positive: true },
      { name: '纳斯达克', value: '14,234.56', change: '+1.12%', positive: true },
      { name: 'BTC/USD', value: '$43,567', change: '+2.34%', positive: true },
      { name: '美债10年', value: '4.23%', change: '-0.05%', positive: false },
    ],
    
    portfolio: [
      { name: '股票组合', value: '¥345,678', allocation: '45%', risk: 'R3' },
      { name: '债券组合', value: '¥234,567', allocation: '30%', risk: 'R1' },
      { name: '另类投资', value: '¥156,789', allocation: '20%', risk: 'R4' },
      { name: '现金储备', value: '¥38,966', allocation: '5%', risk: 'R0' },
    ],
    
    quickCalculations: [
      { id: 'dcf', name: 'DCF估值', icon: '📊', description: '现金流折现模型' },
      { id: 'options', name: '期权定价', icon: '📈', description: 'Black-Scholes模型' },
      { id: 'var', name: '风险计算', icon: '📉', description: 'VaR & CVaR分析' },
      { id: 'portfolio', name: '组合优化', icon: '💰', description: 'Black-Litterman模型' },
    ],
    
    // Discovery数据
    categories: [],
    filteredAssets: [],
    searchQuery: '',
    activeCategory: 'all',
    activeRiskLevel: 'all',
    favorites: [],
    
    // Calculator数据
    selectedAsset: null,
    calculatorForm: {},
    calculationResult: null,
    
    // 用户设置
    riskProfile: null,
    preferences: {}
  },

  async onLoad(options) {
    console.log('高级投资计算器加载');
    
    try {
      await this.initializeData();
      await this.loadUserPreferences();
      
      // 如果有传入的资产ID，直接跳转到计算页面
      if (options.assetId) {
        await this.selectAssetAndNavigate(options.assetId);
      }
      
    } catch (error) {
      console.error('页面初始化失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 初始化数据
   */
  async initializeData() {
    const categories = investmentUniverse.getCategories();
    const assets = investmentUniverse.getAssets();
    
    this.setData({
      categories: [
        { id: 'all', name: '全部', icon: '🌐', riskRange: 'R0-R5', color: 'bg-slate-100 text-slate-800' },
        ...categories
      ],
      filteredAssets: assets
    });
  },

  /**
   * 加载用户偏好设置
   */
  async loadUserPreferences() {
    try {
      const preferences = await userPreferences.getUserPreferences();
      const favorites = await userPreferences.getFavorites();
      
      this.setData({
        preferences,
        favorites,
        riskProfile: preferences.riskProfile || null
      });
    } catch (error) {
      console.error('加载用户偏好失败:', error);
    }
  },

  /**
   * 切换标签页
   */
  onTabChange(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ currentTab: tab });
  },

  /**
   * 搜索资产
   */
  onSearch(e) {
    const query = e.detail.value;
    this.setData({ searchQuery: query });
    this.applyFilters();
  },

  /**
   * 切换分类
   */
  onCategoryChange(e) {
    const { category } = e.currentTarget.dataset;
    this.setData({ activeCategory: category });
    this.applyFilters();
  },

  /**
   * 切换风险等级
   */
  onRiskLevelChange(e) {
    const riskLevel = e.detail.value;
    this.setData({ activeRiskLevel: riskLevel });
    this.applyFilters();
  },

  /**
   * 筛选资产
   */
  applyFilters() {
    const { searchQuery, activeCategory, activeRiskLevel, showFavoritesOnly = false, favorites = [] } = this.data;
    let assets = investmentUniverse.getAssets();

    // 按收藏夹筛选
    if (showFavoritesOnly) {
      assets = assets.filter(asset => favorites.includes(asset.id));
    }

    // 按分类筛选
    if (activeCategory !== 'all') {
      assets = assets.filter(asset => asset.category === activeCategory);
    }

    // 按风险等级筛选
    if (activeRiskLevel !== 'all') {
      assets = assets.filter(asset => asset.risk === activeRiskLevel);
    }

    // 按搜索词筛选
    if (searchQuery) {
      assets = assets.filter(asset => 
        asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    this.setData({ filteredAssets: assets });
  },

  /**
   * 选择资产进行计算
   */
  async selectAssetAndNavigate(e) {
    const { assetId } = e.currentTarget.dataset;
    console.log('选择资产ID:', assetId);
    
    const asset = investmentUniverse.getAssetById(assetId);
    if (!asset) {
      wx.showToast({
        title: '资产不存在',
        icon: 'error'
      });
      return;
    }

    this.setData({
      selectedAsset: asset,
      currentTab: 'calculator',
      calculatorForm: this.getDefaultFormData(asset)
    });

    wx.showToast({
      title: `已选择${asset.name}`,
      icon: 'success'
    });
  },

  /**
   * 快捷计算
   */
  onQuickCalculation(e) {
    const { id } = e.currentTarget.dataset;
    
    // 根据计算类型设置默认参数
    const defaultAssets = {
      dcf: 'csi300-etf',
      options: 'vanilla-call-option',
      var: 'spy-etf',
      portfolio: 'balanced-portfolio'
    };

    if (defaultAssets[id]) {
      this.selectAssetAndNavigate(defaultAssets[id]);
    }
  },

  /**
   * 获取默认表单数据
   */
  getDefaultFormData(asset) {
    const baseForm = {
      assetId: asset.id,
      investmentAmount: '',
      timeHorizon: '5',
      riskTolerance: 'moderate'
    };

    // 根据资产类型添加特定字段
    switch (asset.category) {
      case 'equity':
        return {
          ...baseForm,
          expectedReturn: asset.expectedReturn.replace('%', ''),
          dividendYield: '2.5',
          volatility: '20'
        };
      case 'derivatives':
        return {
          ...baseForm,
          strikePrice: '',
          timeToExpiry: '30',
          volatility: '25',
          riskFreeRate: '4.2'
        };
      case 'crypto':
        return {
          ...baseForm,
          stakingReward: '5',
          volatility: '80',
          liquidityRisk: 'high'
        };
      default:
        return baseForm;
    }
  },

  /**
   * 更新表单数据
   */
  onFormFieldChange(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    this.setData({
      [`calculatorForm.${field}`]: value
    });
  },

  /**
   * 执行计算
   */
  async onCalculate() {
    const { selectedAsset, calculatorForm } = this.data;
    
    if (!selectedAsset || !this.validateForm(calculatorForm)) {
      wx.showToast({
        title: '请完善计算参数',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '计算中...' });

    try {
      const result = await financialAlgorithms.calculateInvestment(selectedAsset, calculatorForm);
      
      this.setData({
        calculationResult: result,
        currentTab: 'results'
      });

      // 保存计算历史
      await userPreferences.saveCalculationHistory({
        asset: selectedAsset,
        form: calculatorForm,
        result: result,
        timestamp: Date.now()
      });

    } catch (error) {
      console.error('计算失败:', error);
      wx.showToast({
        title: error.message || '计算失败',
        icon: 'none'
      });
    } finally {
      wx.hideLoading();
    }
  },

  /**
   * 验证表单
   */
  validateForm(form) {
    if (!form.investmentAmount || parseFloat(form.investmentAmount) <= 0) {
      return false;
    }
    
    // 根据资产类型进行特定验证
    // 这里可以添加更详细的验证逻辑
    
    return true;
  },

  /**
   * 收藏/取消收藏资产
   */
  async onToggleFavorite(e) {
    const { assetId } = e.currentTarget.dataset;
    const { favorites } = this.data;
    
    try {
      if (favorites.includes(assetId)) {
        await userPreferences.removeFavorite(assetId);
        this.setData({
          favorites: favorites.filter(id => id !== assetId)
        });
      } else {
        await userPreferences.addFavorite(assetId);
        this.setData({
          favorites: [...favorites, assetId]
        });
      }
    } catch (error) {
      console.error('收藏操作失败:', error);
    }
  },

  /**
   * 分享结果
   */
  onShareResult() {
    const { selectedAsset, calculationResult } = this.data;
    
    if (!calculationResult) return;

    return {
      title: `${selectedAsset.name} 投资分析结果`,
      path: `/calculators/finance/advanced-investment-calculator/index?assetId=${selectedAsset.id}`,
      imageUrl: '/images/share/advanced-investment-calculator.png'
    };
  },

  /**
   * 获取风险颜色样式
   */
  getRiskColor(risk) {
    const colors = {
      'R0': 'color-risk-r0',
      'R1': 'color-risk-r1',
      'R2': 'color-risk-r2',
      'R3': 'color-risk-r3',
      'R4': 'color-risk-r4',
      'R5': 'color-risk-r5',
    };
    return colors[risk] || 'color-risk-default';
  },

  // 切换收藏夹视图
  onToggleFavoritesView() {
    console.log('切换收藏夹视图');
    const { showFavoritesOnly = false } = this.data;
    this.setData({
      showFavoritesOnly: !showFavoritesOnly
    });
    this.applyFilters();
  },

  // 进入资产详情
  onAssetDetail(e) {
    const { assetId } = e.currentTarget.dataset;
    console.log('查看资产详情:', assetId);
    
    const asset = investmentUniverse.getAssetById(assetId);
    if (!asset) {
      wx.showToast({
        title: '资产不存在',
        icon: 'error'
      });
      return;
    }

    this.setData({
      selectedAsset: asset,
      currentTab: 'calculator'
    });
  },

  // 切换收藏状态
  onToggleFavorite(e) {
    const { assetId } = e.currentTarget.dataset;
    console.log('切换收藏状态:', assetId);
    
    const favorites = userPreferences.toggleFavorite(assetId);
    this.setData({ favorites });
    
    wx.showToast({
      title: favorites.includes(assetId) ? '已收藏' : '已取消收藏',
      icon: 'success'
    });
  },

  // 设置页面方法
  onRiskAssessment() {
    console.log('开始风险评估');
    wx.showToast({
      title: '风险评估功能开发中',
      icon: 'none'
    });
  },

  onCustomPortfolio() {
    console.log('自定义组合');
    wx.showToast({
      title: '自定义组合功能开发中', 
      icon: 'none'
    });
  },

  onSettingsToggle(e) {
    const { setting } = e.currentTarget.dataset;
    console.log('切换设置:', setting);
    
    const settings = userPreferences.getSettings();
    settings[setting] = !settings[setting];
    userPreferences.saveSettings(settings);
    
    this.setData({ settings });
    
    wx.showToast({
      title: '设置已更新',
      icon: 'success'
    });
  },

  onDataExport() {
    console.log('导出数据');
    wx.showToast({
      title: '数据导出功能开发中',
      icon: 'none'
    });
  },

  onHelpSupport() {
    console.log('帮助支持');
    wx.showToast({
      title: '帮助支持功能开发中',
      icon: 'none'
    });
  },

  // 搜索方法
  onSearch(e) {
    const searchQuery = e.detail.value;
    this.setData({ searchQuery });
    this.applyFilters();
  },

  // 分类切换
  onCategoryChange(e) {
    const { category } = e.currentTarget.dataset;
    this.setData({ activeCategory: category });
    this.applyFilters();
  },

  // 排序切换
  onSortChange(e) {
    const sortType = e.detail.value;
    console.log('排序类型:', sortType);
    // 可以添加排序逻辑
    this.applyFilters();
  },

  // Profile页面菜单项方法
  onMyFavorites() {
    console.log('我的收藏');
    const { favorites } = this.data;
    
    if (favorites.length === 0) {
      wx.showToast({
        title: '您还没有收藏任何产品',
        icon: 'none'
      });
      return;
    }
    
    // 切换到发现页面并显示收藏夹
    this.setData({
      currentTab: 'discovery',
      showFavoritesOnly: true
    });
    this.applyFilters();
    
    wx.showToast({
      title: `查看${favorites.length}个收藏`,
      icon: 'success'
    });
  },

  onCalculationHistory() {
    console.log('计算历史');
    
    // 模拟计算历史数据
    const history = [
      { name: '沪深300ETF', date: '2024-01-15', result: '预期收益8.5%' },
      { name: 'BTC投资', date: '2024-01-10', result: '风险评级R5' },
      { name: '活期存款', date: '2024-01-05', result: '年化收益0.3%' }
    ];
    
    const historyText = history.map(item => 
      `${item.name} (${item.date}): ${item.result}`
    ).join('\n');
    
    wx.showModal({
      title: '计算历史',
      content: `最近的计算记录：\n\n${historyText}`,
      showCancel: false,
      confirmText: '好的'
    });
  },

  onSettings() {
    console.log('设置');
    
    const settingsOptions = [
      '通知设置',
      '数据同步',
      '清除缓存',
      '关于我们'
    ];
    
    wx.showActionSheet({
      itemList: settingsOptions,
      success: (res) => {
        const selected = settingsOptions[res.tapIndex];
        wx.showToast({
          title: `${selected}功能开发中`,
          icon: 'none'
        });
      }
    });
  }
});