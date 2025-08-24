/**
 * 高级单位转换器 - 仿照 React 版本的 WeChat 小程序实现
 * 功能：完整的单位转换系统，支持多分类、搜索、收藏、历史记录等
 */

const unitsData = require('./data/units');

Page({
  data: {
    // 主界面状态
    activeTab: 'converter', // 'converter' | 'favorites'
    activeGroup: 'math', // 'math' | 'life' | 'engineering'
    searchTerm: '',
    activeCategory: 'all',
    loading: false,
    
    // 单位数据
    allUnits: [],
    filteredUnits: [],
    currentCategories: [],
    
    // 转换面板状态
    showConversionPanel: false,
    selectedUnit: null,
    
    // 转换参数
    inputValue: '1',
    fromUnit: null,
    toUnit: null,
    result: '',
    precision: 6,
    isScientific: false,
    sameCategoryUnits: [], // 添加用于WXML绑定
    
    // 设置面板
    showSettings: false,
    
    // 收藏和历史
    favorites: [],
    history: [],
    favoritesSearchTerm: '', // 添加收藏搜索关键词
    filteredFavorites: [], // 添加过滤后的收藏列表
    favoritesRows: [], // 智能行布局结构
    
    // UI 状态
    showCopyNotification: false,
    
    // 分类组配置
    categoryGroups: [
      { id: 'math', name: '数学', categories: ['length', 'area', 'volume'] },
      { id: 'life', name: '生活', categories: ['temperature', 'weight', 'time', 'speed'] },
      { id: 'engineering', name: '工程&科学', categories: ['pressure', 'energy', 'power', 'data'] }
    ]
  },

  onLoad() {
    console.log('高级单位转换器加载');
    this.initializeData();
    this.loadLocalData();
  },

  onShow() {
    this.filterUnits();
    this.filterFavorites(); // 同时过滤收藏
  },

  // 初始化数据
  initializeData() {
    const allUnits = this.getAllUnits();
    this.setData({ 
      allUnits,
      currentCategories: this.getCurrentCategories()
    });
    this.filterUnits();
  },

  // 获取所有单位
  getAllUnits() {
    return unitsData.reduce((acc, category) => [...acc, ...category.units], []);
  },

  // 获取当前可见的分类
  getCurrentCategories() {
    const { activeGroup, categoryGroups } = this.data;
    const group = categoryGroups.find(g => g.id === activeGroup);
    return group ? unitsData.filter(cat => group.categories.includes(cat.id)) : [];
  },

  // 过滤单位
  filterUnits() {
    const { allUnits, activeTab, activeGroup, activeCategory, searchTerm, categoryGroups } = this.data;
    let units = [...allUnits];
    
    // 根据标签页过滤
    if (activeTab === 'converter') {
      const group = categoryGroups.find(g => g.id === activeGroup);
      if (group) {
        units = units.filter(unit => group.categories.includes(unit.category));
      }
    }
    
    // 根据分类过滤
    if (activeCategory !== 'all') {
      units = units.filter(unit => unit.category === activeCategory);
    }
    
    // 根据搜索词过滤
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      units = units.filter(unit => 
        unit.name.toLowerCase().includes(term) ||
        unit.symbol.toLowerCase().includes(term)
      );
    }
    
    this.setData({ 
      filteredUnits: units,
      currentCategories: this.getCurrentCategories()
    });
  },

  // 切换标签页
  onTabChange(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ 
      activeTab: tab,
      searchTerm: '',
      activeCategory: 'all'
    });
    
    if (tab === 'favorites') {
      this.setData({ favoritesSearchTerm: '' });
      this.filterFavorites();
    } else {
      this.filterUnits();
    }
  },

  // 切换分类组
  onGroupChange(e) {
    const { group } = e.currentTarget.dataset;
    this.setData({ 
      activeGroup: group,
      activeCategory: 'all',
      searchTerm: ''
    });
    this.filterUnits();
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({ searchTerm: e.detail.value });
    this.filterUnits();
  },

  // 收藏搜索输入
  onFavoritesSearchInput(e) {
    this.setData({ favoritesSearchTerm: e.detail.value });
    this.filterFavorites();
  },

  // 过滤收藏列表
  filterFavorites() {
    const { favorites, favoritesSearchTerm } = this.data;
    let filtered = [...favorites];
    
    if (favoritesSearchTerm) {
      const term = favoritesSearchTerm.toLowerCase();
      filtered = filtered.filter(item => 
        item.fromUnit.name.toLowerCase().includes(term) ||
        item.toUnit.name.toLowerCase().includes(term) ||
        item.fromUnit.symbol.toLowerCase().includes(term) ||
        item.toUnit.symbol.toLowerCase().includes(term) ||
        item.inputValue.toString().includes(term) ||
        item.result.toString().includes(term)
      );
    }
    
    // 创建智能响应式行布局
    const favoritesRows = this.createSmartRows(filtered);
    
    this.setData({ 
      filteredFavorites: filtered,
      favoritesRows: favoritesRows
    });
  },

  // 创建智能行布局 - 根据数据长度决定每行显示1个或2个
  createSmartRows(favorites) {
    if (!favorites || favorites.length === 0) {
      return [];
    }

    const rows = [];
    let currentRow = [];

    for (let i = 0; i < favorites.length; i++) {
      const favorite = favorites[i];
      
      // 计算当前收藏项的数据长度
      const dataLength = this.calculateFavoriteDataLength(favorite);
      
      // 如果当前行为空，直接添加
      if (currentRow.length === 0) {
        currentRow.push(favorite);
      }
      // 如果当前行已有1个项目，判断是否可以添加第2个
      else if (currentRow.length === 1) {
        const currentDataLength = this.calculateFavoriteDataLength(currentRow[0]);
        
        // 如果两个项目的数据都比较短，可以放在同一行
        if (currentDataLength <= 30 && dataLength <= 30) {
          currentRow.push(favorite);
        } else {
          // 否则开始新行
          rows.push(currentRow);
          currentRow = [favorite];
        }
      }
      
      // 如果当前行已满2个项目，开始新行
      if (currentRow.length === 2) {
        rows.push(currentRow);
        currentRow = [];
      }
    }
    
    // 添加最后一行
    if (currentRow.length > 0) {
      rows.push(currentRow);
    }
    
    return rows;
  },

  // 计算收藏项的数据长度（用于判断布局）
  calculateFavoriteDataLength(favorite) {
    if (!favorite) return 0;
    
    const inputText = `${favorite.inputValue} ${favorite.fromUnit.symbol}`;
    const resultText = `${favorite.result} ${favorite.toUnit.symbol}`;
    const descriptionText = `${favorite.fromUnit.name} 转 ${favorite.toUnit.name}`;
    
    // 计算总字符长度（中文字符按2个字符计算）
    const totalLength = this.calculateTextLength(inputText) + 
                       this.calculateTextLength(resultText) + 
                       this.calculateTextLength(descriptionText);
                       
    return totalLength;
  },

  // 计算文本长度（中文字符按2个字符计算）
  calculateTextLength(text) {
    if (!text) return 0;
    
    let length = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charAt(i);
      // 中文字符范围
      if (char.match(/[\u4e00-\u9fa5]/)) {
        length += 2;
      } else {
        length += 1;
      }
    }
    return length;
  },

  // 分类过滤
  onCategoryChange(e) {
    const { category } = e.currentTarget.dataset;
    this.setData({ activeCategory: category });
    this.filterUnits();
  },

  // 点击单位卡片
  onUnitClick(e) {
    const { unit } = e.currentTarget.dataset;
    const selectedUnit = typeof unit === 'string' ? JSON.parse(unit) : unit;
    
    // 获取同类别单位
    const sameCategoryUnits = this.data.allUnits.filter(u => u.category === selectedUnit.category);
    const defaultToUnit = sameCategoryUnits.find(u => u.id !== selectedUnit.id) || sameCategoryUnits[0];
    
    this.setData({
      selectedUnit,
      fromUnit: selectedUnit,
      toUnit: defaultToUnit,
      sameCategoryUnits, // 为WXML picker使用
      showConversionPanel: true,
      inputValue: '1'
    });
    
    // 计算初始结果
    this.calculateResult();
  },

  // 关闭转换面板
  closeConversionPanel() {
    this.setData({ showConversionPanel: false });
  },

  // 输入值变化
  onInputChange(e) {
    this.setData({ inputValue: e.detail.value });
    this.calculateResult();
  },

  // 获取同类别单位用于picker绑定
  onFromUnitChange(e) {
    const { allUnits, selectedUnit } = this.data;
    const sameCategoryUnits = allUnits.filter(u => u.category === selectedUnit.category);
    const unitIndex = parseInt(e.detail.value);
    const unit = sameCategoryUnits[unitIndex];
    
    this.setData({ fromUnit: unit });
    this.calculateResult();
  },

  // 更换目标单位
  onToUnitChange(e) {
    const { allUnits, selectedUnit } = this.data;
    const sameCategoryUnits = allUnits.filter(u => u.category === selectedUnit.category);
    const unitIndex = parseInt(e.detail.value);
    const unit = sameCategoryUnits[unitIndex];
    
    this.setData({ toUnit: unit });
    this.calculateResult();
  },

  // 交换单位
  swapUnits() {
    const { fromUnit, toUnit } = this.data;
    this.setData({
      fromUnit: toUnit,
      toUnit: fromUnit
    });
    this.calculateResult();
  },

  // 计算转换结果
  calculateResult() {
    const { fromUnit, toUnit, inputValue, precision, isScientific } = this.data;
    
    if (!fromUnit || !toUnit || !inputValue) {
      this.setData({ result: '' });
      return;
    }

    const input = parseFloat(inputValue);
    if (isNaN(input)) {
      this.setData({ result: '无效输入' });
      return;
    }

    let convertedValue;

    // 温度转换特殊处理
    if (fromUnit.category === 'temperature') {
      convertedValue = this.convertTemperature(input, fromUnit.symbol, toUnit.symbol);
    } else {
      // 标准转换：输入值 * fromUnit.toBase * toUnit.fromBase
      const baseValue = input * fromUnit.toBase;
      convertedValue = baseValue * toUnit.fromBase;
    }

    // 格式化结果
    let formatted;
    if (isScientific && (Math.abs(convertedValue) >= 1e6 || Math.abs(convertedValue) < 1e-3)) {
      formatted = convertedValue.toExponential(precision);
    } else {
      formatted = convertedValue.toFixed(precision);
      // 移除尾随零
      formatted = parseFloat(formatted).toString();
    }

    this.setData({ result: formatted });
  },

  // 温度转换特殊处理
  convertTemperature(value, fromSymbol, toSymbol) {
    // 先转换为摄氏度
    let celsius = value;
    switch (fromSymbol) {
      case '°F':
        celsius = (value - 32) * 5 / 9;
        break;
      case 'K':
        celsius = value - 273.15;
        break;
      case '°R':
        celsius = (value - 491.67) * 5 / 9;
        break;
    }

    // 从摄氏度转换到目标单位
    switch (toSymbol) {
      case '°C':
        return celsius;
      case '°F':
        return celsius * 9 / 5 + 32;
      case 'K':
        return celsius + 273.15;
      case '°R':
        return celsius * 9 / 5 + 491.67;
      default:
        return celsius;
    }
  },

  // 复制结果
  copyResult() {
    const { result } = this.data;
    if (result) {
      wx.setClipboardData({
        data: result,
        success: () => {
          this.setData({ showCopyNotification: true });
          setTimeout(() => {
            this.setData({ showCopyNotification: false });
          }, 2000);
        }
      });
    }
  },

  // 添加到收藏
  addToFavorites() {
    const { fromUnit, toUnit, inputValue, result, favorites } = this.data;
    
    if (fromUnit && toUnit && inputValue && result) {
      const conversion = {
        id: Date.now().toString(),
        fromUnit,
        toUnit,
        inputValue,
        result,
        timestamp: new Date().toISOString()
      };
      
      const newFavorites = [...favorites, conversion];
      this.setData({ favorites: newFavorites });
      
      // 同时添加到历史记录
      this.addToHistory(conversion);
      
      // 保存到本地存储
      wx.setStorageSync('unit-converter-favorites', newFavorites);
      
      // 刷新过滤后的收藏列表
      this.filterFavorites();
      
      wx.showToast({
        title: '已添加到收藏',
        icon: 'success'
      });
    }
  },

  // 添加到历史记录
  addToHistory(conversion) {
    const { history } = this.data;
    const newHistory = [...history, conversion];
    
    // 最多保存50条历史记录
    const limitedHistory = newHistory.slice(-50);
    
    this.setData({ history: limitedHistory });
    wx.setStorageSync('unit-converter-history', limitedHistory);
  },

  // 确认删除收藏（带二次确认）
  confirmDeleteFavorite(e) {
    const { id } = e.currentTarget.dataset;
    const { favorites } = this.data;
    const favorite = favorites.find(fav => fav.id === id);
    
    if (!favorite) return;
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除这个收藏的转换吗？\n\n${favorite.inputValue} ${favorite.fromUnit.symbol} → ${favorite.result} ${favorite.toUnit.symbol}`,
      confirmText: '删除',
      confirmColor: '#FF5722',
      success: (res) => {
        if (res.confirm) {
          this.removeFavorite(e);
        }
      }
    });
  },

  // 清除所有收藏（带二次确认）
  clearAllFavorites() {
    const { favorites } = this.data;
    
    wx.showModal({
      title: '清除所有收藏',
      content: `确定要清除所有 ${favorites.length} 个收藏的转换吗？\n\n此操作不可恢复。`,
      confirmText: '全部清除',
      confirmColor: '#FF5722',
      success: (res) => {
        if (res.confirm) {
          this.setData({ 
            favorites: [],
            filteredFavorites: [],
            favoritesRows: []
          });
          wx.removeStorageSync('unit-converter-favorites');
          
          wx.showToast({
            title: '已清除所有收藏',
            icon: 'success'
          });
        }
      }
    });
  },

  // 移除收藏
  removeFavorite(e) {
    const { id } = e.currentTarget.dataset;
    const { favorites } = this.data;
    const newFavorites = favorites.filter(fav => fav.id !== id);
    
    this.setData({ favorites: newFavorites });
    wx.setStorageSync('unit-converter-favorites', newFavorites);
    
    // 刷新过滤后的收藏列表
    this.filterFavorites();
    
    wx.showToast({
      title: '已移除收藏',
      icon: 'success'
    });
  },

  // 使用收藏的转换
  useFavoriteConversion(e) {
    const { conversion } = e.currentTarget.dataset;
    const conv = typeof conversion === 'string' ? JSON.parse(conversion) : conversion;
    
    this.setData({
      selectedUnit: conv.fromUnit,
      fromUnit: conv.fromUnit,
      toUnit: conv.toUnit,
      inputValue: conv.inputValue,
      showConversionPanel: true,
      activeTab: 'converter'
    });
    
    this.calculateResult();
  },

  // 切换设置面板
  toggleSettings() {
    this.setData({ showSettings: !this.data.showSettings });
  },

  // 更改精度
  onPrecisionChange(e) {
    this.setData({ precision: parseInt(e.detail.value) });
    this.calculateResult();
  },

  // 切换科学计数法
  toggleScientific() {
    this.setData({ isScientific: !this.data.isScientific });
    this.calculateResult();
  },

  // 加载本地数据
  loadLocalData() {
    try {
      const favorites = wx.getStorageSync('unit-converter-favorites') || [];
      const history = wx.getStorageSync('unit-converter-history') || [];
      this.setData({ 
        favorites, 
        history
      });
      
      // 初始化过滤后的收藏列表和智能行布局
      this.filterFavorites();
    } catch (error) {
      console.error('加载本地数据失败:', error);
    }
  },

  // 获取同类别单位
  getSameCategoryUnits(unit) {
    if (!unit) return [];
    return this.data.allUnits.filter(u => u.category === unit.category);
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) { // 1分钟内
      return '刚刚';
    } else if (diff < 3600000) { // 1小时内
      return `${Math.floor(diff / 60000)}分钟前`;
    } else if (diff < 86400000) { // 1天内
      return `${Math.floor(diff / 3600000)}小时前`;
    } else {
      return date.toLocaleDateString();
    }
  }
});