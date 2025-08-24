/**
 * 智能减肥计算器主页面
 * 基于src的设计理念，整合了档案、每日记录、报告、知识、设置五个主要功能模块
 */

const { calculateHealthMetrics, getHealthAdvice, calculateCalorieNeeds } = require('./services/health-calculator.js');
const reportMockData = require("./data/report-mock-data");

Page({
  data: {
    // 当前活跃的标签页
    activeTab: 0,
    
    // 标签页配置 - 新顺序：记录、报告、知识、档案、设置
    tabs: [
      { 
        name: '记录', 
        icon: 'calendar',
        activeIcon: 'calendar-fill' 
      },
      { 
        name: '报告', 
        icon: 'chart',
        activeIcon: 'chart-fill' 
      },
      { 
        name: '知识', 
        icon: 'book',
        activeIcon: 'book-fill' 
      },
      { 
        name: '档案', 
        icon: 'user',
        activeIcon: 'user-fill' 
      },
      { 
        name: '设置', 
        icon: 'setting',
        activeIcon: 'setting-fill' 
      }
    ],
    
    // === 档案模块数据 ===
    profileStep: 'form', // 'form' | 'metrics'
    profile: {
      height: 170,
      weight: 60,
      age: 25,
      gender: 'male',
      activityLevel: 'moderate'
    },
    metrics: null,
    advice: [],
    expandedAdvice: false,
    
    // 档案表单选择器数据
    genderOptions: ['男', '女'],
    genderValues: ['male', 'female'],
    genderIndex: 0,
    activityLevelOptions: ['轻度活动', '中度活动', '重度活动', '极重度活动'],
    activityLevelValues: ['light', 'moderate', 'heavy', 'extreme'],
    activityLevelIndex: 1,
    
    // === 每日记录模块数据 ===
    currentDate: '',
    dailyRecord: {
      foods: [],
      exercises: [],
      waterIntake: 0,
      weight: null,
      totalCalories: 0,
      totalExerciseCalories: 0,
      // 身体维度记录
      bodyMeasurements: {
        waist: '', // 腹围/腰围 (cm)
        leftArm: '', // 左手臂围度 (cm)
        rightArm: '', // 右手臂围度 (cm)
        leftThigh: '', // 左大腿围度 (cm)
        rightThigh: '', // 右大腿围度 (cm)
        leftCalf: '', // 左小腿围度 (cm)
        rightCalf: '' // 右小腿围度 (cm)
      }
    },
    
    // 记录展开状态
    expandedSections: {
      exerciseRecord: false
    },
    
    // 每餐展开状态
    expandedMeals: {
      breakfast: false,
      lunch: false,
      dinner: false,
      snack: false
    },
    
    // 每餐统计数据 (用于展开时的内容显示)
    mealStats: {
      breakfast: { foods: [], calories: 0 },
      lunch: { foods: [], calories: 0 },
      dinner: { foods: [], calories: 0 },
      snack: { foods: [], calories: 0 }
    },
    
    // 帮助弹窗状态
    showHelpModal: false,
    helpModalContent: {
      title: '',
      content: ''
    },
    
    // 数据导出弹窗状态
    showExportModal: false,
    selectedExportTypes: {
      food: false,
      exercise: false,
      weight: false,
      body: false
    },
    hasSelectedTypes: false,
    allSelected: false,
    

    
    calorieNeeds: null,
    calorieDeficit: 0,
    stats: {
      remainingCalories: 0,
      calorieProgress: 0,
      waterProgress: 0
    },
    
    // 餐次类型
    mealTypes: [
      { key: 'breakfast', label: '早餐' },
      { key: 'lunch', label: '午餐' },
      { key: 'dinner', label: '晚餐' },
      { key: 'snack', label: '加餐' }
    ],
    
    // 选择器状态
    showFoodPicker: false,
    showExercisePicker: false,
    selectedMealType: 'breakfast',
    waterAmount: 250,
    todayWeight: '',
    editingExercise: null, // 要编辑的运动数据
    editingFood: null, // 要编辑的食物数据
    
    // 数据库
    foodDatabase: [],
    exerciseDatabase: [],
    
    // 添加记录相关
    showAddModal: false,
    addModalType: '',
    addModalData: {
      name: '',
      amount: '',
      calories: '',
      duration: '',
      category: ''
    },
    
    // === 报告模块数据 ===
    selectedChartType: 'weight',
    chartTypeOptions: [
      { key: 'weight', label: '体重' },
      { key: 'calories', label: '热量' },
      { key: 'exercise', label: '运动' },
      { key: 'waist', label: '腰围' },
      { key: 'arms', label: '手臂围度' },
      { key: 'thighs', label: '大腿围度' },
      { key: 'calves', label: '小腿围度' }
    ],
    selectedTimeRange: '7d',
    timeRangeOptions: [
      { key: '7d', label: '7天' },
      { key: '30d', label: '30天' },
      { key: '90d', label: '90天' },
      { key: 'custom', label: '自定义' }
    ],
    customDateRange: null,
    showDatePicker: false,
    visibleLines: {
      weight: true,
      calories: true,
      exercise: true,
      waist: true,
      leftArm: true,
      rightArm: true,
      leftThigh: true,
      rightThigh: true,
      leftCalf: true,
      rightCalf: true,
      arms: true,
      thighs: true,
      calves: true
    },
    reportData: {
      recordDays: 0,
      avgCalorieDeficit: 0,
      avgExerciseDuration: 0,
      weightChange: 0,
      weightTrend: 'stable',
      exerciseFrequency: '良好',
      dietControl: '控制良好',
      suggestions: []
    },
    historyData: [],
    chartData: null,
    
    // === 知识模块数据 ===
    knowledgeCategories: ['全部', '减脂', '增肌', '饮食', '运动', '健康'],
    selectedKnowledgeCategory: '全部',
    knowledgeSearchQuery: '',
    searchHistory: ['基础代谢率', '蛋白质摄入', '有氧运动'],
    knowledgeSortBy: 'hot',
    sortOptions: [
      { key: 'hot', label: '热度', icon: 'trending-up' },
      { key: 'recent', label: '最新', icon: 'clock' },
      { key: 'favorite', label: '收藏', icon: 'star' }
    ],
    knowledgeArticles: [],
    
    // === 设置模块数据 ===
    settings: {
      theme: 'light',
      notifications: true,
      units: {
        weight: 'kg',
        height: 'cm'
      }
    },
    
    // 加载状态
    loading: true,
    profileCalculating: false,
    saving: false,

    // 主题选择相关
    showThemeModal: false,
    selectedTheme: 'light', // 'light' | 'dark'
    selectedChart: 'main', // 'main' | 'multi'
    
    // Mock数据引导相关
    showMockDataGuide: false,
    isMockDataMode: false
  },

  onLoad() {
    console.log('🏠 智能减肥计算器主页面加载');
    console.log('📱 初始数据状态:', {
      activeTab: this.data.activeTab,
      profileStep: this.data.profileStep,
      loading: this.data.loading
    });
    this.initApp();
  },

  onShow() {
    console.log('🏠 智能减肥计算器主页面显示');
    this.refreshCurrentTab();
  },

  // 初始化应用
  async initApp() {
    try {
      this.setData({ loading: true });
      
      // 初始化当前日期
      const today = new Date();
      const currentDate = this.formatDate(today);
      this.setData({ currentDate });
      
      // 加载用户数据
      await this.loadUserProfile();
      
      // 加载数据库
      this.loadFoodDatabase();
      this.loadExerciseDatabase();
      
      // 加载设置
      this.loadSettings();
      
      // 加载知识文章
      this.loadKnowledgeArticles();
      
      // 生成报告数据
      this.generateReportData();
      
      // 初始化图表
      this.updateChart();
      
      // 初始化所有餐次的统计数据
      this.initAllMealStats();
      
      this.setData({ loading: false });
      
      console.log('✅ 应用初始化完成');
      console.log('📱 最终数据状态:', {
        activeTab: this.data.activeTab,
        profileStep: this.data.profileStep,
        loading: this.data.loading,
        hasProfile: !!this.data.profile.height,
        hasMetrics: !!this.data.metrics
      });
      
    } catch (error) {
      console.error('❌ 应用初始化失败:', error);
      this.setData({ loading: false });
    }
  },

  // 切换标签页
  switchTab(e) {
    const { index } = e.currentTarget.dataset;
    
    this.setData({ activeTab: index });
    this.refreshCurrentTab();
    
    // 如果切换到报告页面，重新绘制图表
    if (index === 1) {
      console.log('📊 切换到报告页面，准备重绘图表');
      setTimeout(() => {
        this.updateChart();
      }, 150);
    }
    
    console.log('🔄 切换到标签页:', this.data.tabs[index].name);
  },

  // 刷新当前标签页数据
  refreshCurrentTab() {
    const { activeTab } = this.data;
    
    switch (activeTab) {
      case 0: // 记录
        this.loadDailyRecord();
        break;
      case 1: // 报告
        this.loadHistoryData();
        // 延迟重绘图表，确保DOM已渲染
        setTimeout(() => {
          this.updateChart();
        }, 200);
        break;
      case 2: // 知识
        // 知识页面暂无需特殊处理
        break;
      case 3: // 档案
        this.loadUserProfile();
        break;
      case 4: // 设置
        this.loadSettings();
        break;
    }
  },

  // === 档案模块方法 ===
  
  // 加载用户档案
  async loadUserProfile() {
    try {
      // 检查Mock数据状态
      const reportMockData = require('./data/report-mock-data.js');
      const isMockMode = reportMockData.enableMockData;
      
      console.log('📊 检查Mock数据状态:', isMockMode);
      
      this.setData({ isMockDataMode: isMockMode });
      
      const savedProfile = wx.getStorageSync('userProfile');
      if (savedProfile && savedProfile.height && savedProfile.weight && savedProfile.age) {
        console.log('📦 加载已保存的用户档案:', savedProfile);
        
        const genderIndex = this.data.genderValues.indexOf(savedProfile.gender || 'male');
        const activityIndex = this.data.activityLevelValues.indexOf(savedProfile.activityLevel || 'moderate');
        
        this.setData({
          profile: savedProfile,
          genderIndex: Math.max(0, genderIndex),
          activityLevelIndex: Math.max(0, activityIndex),
          profileStep: 'metrics'
        });
        
        await this.calculateAndShowMetrics();
        
        // 如果是Mock模式且是首次访问，显示引导
        if (isMockMode && !wx.getStorageSync('mockDataGuideShown')) {
          this.showMockDataGuidance();
        }
      } else {
        console.log('👋 首次使用，引导用户填写档案');
        
        // 如果是Mock模式，显示引导弹窗
        if (isMockMode) {
          this.showMockDataGuidance();
        } else {
          // 非模拟模式，直接跳转到档案页面
          this.setData({ 
            activeTab: 3, // 档案页面的新索引
            profileStep: 'form'
          });
        }
      }
    } catch (error) {
      console.error('❌ 加载用户档案失败:', error);
      // 出错时也跳转到档案页面
      this.setData({ 
        activeTab: 3,
        profileStep: 'form'
      });
    }
  },

  // 计算并显示健康指标
  async calculateAndShowMetrics() {
    try {
      const metrics = calculateHealthMetrics(this.data.profile);
      const advice = getHealthAdvice(metrics, this.data.profile);
      const calorieNeeds = calculateCalorieNeeds(metrics, 'maintain');
      
      // 生成更详细的个性化建议
      const personalizedAdvice = this.generatePersonalizedAdvice(metrics, this.data.profile);
      
      this.setData({
        metrics,
        advice: personalizedAdvice, // 使用更详细的建议
        calorieNeeds
      });
      
      // 保存到本地存储
      wx.setStorageSync('healthMetrics', metrics);
      wx.setStorageSync('calorieNeeds', calorieNeeds);
      
      // 更新每日记录的统计
      this.updateDailyStats();
      
      console.log('📊 健康指标计算完成:', metrics);
    } catch (error) {
      console.error('❌ 计算健康指标失败:', error);
    }
  },
  
  // === Mock数据引导方法 ===
  
  // 显示Mock数据引导
  showMockDataGuidance() {
    console.log('📊 显示Mock数据引导弹窗');
    this.setData({ showMockDataGuide: true });
  },
  
  // 关闭mock数据引导
  closeMockDataGuide() {
    this.setData({ showMockDataGuide: false });
    // 记录已显示过引导
    wx.setStorageSync('mockDataGuideShown', true);
  },
  
  // 用户选择使用模拟数据
  useMockData() {
    console.log('📊 用户选择使用模拟数据');
    this.closeMockDataGuide();
    
    wx.showToast({
      title: '已启用示例数据',
      icon: 'success'
    });
    
    // 跳转到报告页面查看数据
    this.setData({ activeTab: 1 });
    this.refreshCurrentTab();
  },
  
  // 用户选择填写真实数据
  useRealData() {
    console.log('📊 用户选择填写真实数据');
    this.closeMockDataGuide();
    
    // 禁用Mock数据
    const reportMockData = require('./data/report-mock-data.js');
    reportMockData.enableMockData = false;
    
    // 跳转到档案页面
    this.setData({ 
      activeTab: 3,
      profileStep: 'form',
      isMockDataMode: false
    });
    
    wx.showToast({
      title: '请先填写您的档案信息',
      icon: 'none',
      duration: 2000
    });
    
    this.refreshCurrentTab();
  },

  // 档案输入处理
  onProfileHeightInput(e) {
    this.setData({ 'profile.height': parseFloat(e.detail.value) || 0 });
  },

  onProfileWeightInput(e) {
    this.setData({ 'profile.weight': parseFloat(e.detail.value) || 0 });
  },

  onProfileAgeInput(e) {
    this.setData({ 'profile.age': parseInt(e.detail.value) || 0 });
  },

  onGenderChange(e) {
    const index = parseInt(e.detail.value);
    const gender = this.data.genderValues[index];
    
    this.setData({
      genderIndex: index,
      'profile.gender': gender
    });
  },

  onActivityLevelChange(e) {
    const index = parseInt(e.detail.value);
    const activityLevel = this.data.activityLevelValues[index];
    
    this.setData({
      activityLevelIndex: index,
      'profile.activityLevel': activityLevel
    });
  },

  // 保存档案
  async onSaveProfile() {
    const { profile } = this.data;
    
    // 验证必填字段
    if (!profile.height || profile.height <= 0) {
      wx.showToast({ title: '请输入正确的身高', icon: 'none' });
      return;
    }
    
    if (!profile.weight || profile.weight <= 0) {
      wx.showToast({ title: '请输入正确的体重', icon: 'none' });
      return;
    }
    
    if (!profile.age || profile.age <= 0 || profile.age > 150) {
      wx.showToast({ title: '请输入正确的年龄', icon: 'none' });
      return;
    }
    
    this.setData({ profileCalculating: true });
    
    try {
      await this.calculateAndShowMetrics();
      
      this.setData({
        profileStep: 'metrics',
        profileCalculating: false
      });
      
      // 保存到本地存储
      wx.setStorageSync('userProfile', profile);
      
      wx.showToast({ title: '保存成功', icon: 'success' });
      
      console.log('✅ 用户档案保存成功:', profile);
      
    } catch (error) {
      console.error('❌ 保存用户档案失败:', error);
      wx.showToast({ title: '保存失败', icon: 'error' });
      this.setData({ profileCalculating: false });
    }
  },

  // 编辑档案
  onEditProfile() {
    this.setData({ profileStep: 'form' });
  },

  // 切换建议展开状态
  toggleAdviceExpanded() {
    this.setData({ expandedAdvice: !this.data.expandedAdvice });
  },

  // === 每日记录模块方法 ===
  
  // 加载数据库
  loadFoodDatabase() {
    // 模拟食物数据库
    const foodDatabase = [
      { name: '米饭', category: '主食', calories: 116, unit: '100g' },
      { name: '面条', category: '主食', calories: 109, unit: '100g' },
      { name: '面包', category: '主食', calories: 265, unit: '100g' },
      { name: '白菜', category: '蔬菜', calories: 21, unit: '100g' },
      { name: '西兰花', category: '蔬菜', calories: 34, unit: '100g' },
      { name: '胡萝卜', category: '蔬菜', calories: 41, unit: '100g' },
      { name: '苹果', category: '水果', calories: 52, unit: '100g' },
      { name: '香蕉', category: '水果', calories: 89, unit: '100g' },
      { name: '橙子', category: '水果', calories: 47, unit: '100g' },
      { name: '鸡胸肉', category: '肉类', calories: 165, unit: '100g' },
      { name: '牛肉', category: '肉类', calories: 250, unit: '100g' },
      { name: '鱼肉', category: '肉类', calories: 206, unit: '100g' }
    ];
    
    this.setData({ foodDatabase });
  },

  loadExerciseDatabase() {
    // 模拟运动数据库
    const exerciseDatabase = [
      { name: '跑步', category: '有氧运动', calories: 10, unit: '分钟' },
      { name: '快走', category: '有氧运动', calories: 5, unit: '分钟' },
      { name: '游泳', category: '有氧运动', calories: 11, unit: '分钟' },
      { name: '自行车', category: '有氧运动', calories: 8, unit: '分钟' },
      { name: '俯卧撑', category: '力量训练', calories: 0.5, unit: '个' },
      { name: '深蹲', category: '力量训练', calories: 0.4, unit: '个' },
      { name: '举重', category: '力量训练', calories: 6, unit: '分钟' },
      { name: '篮球', category: '球类运动', calories: 8, unit: '分钟' },
      { name: '瑜伽', category: '休闲运动', calories: 3, unit: '分钟' }
    ];
    
    this.setData({ exerciseDatabase });
  },

  // 加载每日记录
  loadDailyRecord() {
    try {
      const { currentDate } = this.data;
      const key = `dailyRecord_${currentDate}`;
      const savedRecord = wx.getStorageSync(key);
      
      if (savedRecord) {
        this.setData({ dailyRecord: savedRecord });
      } else {
        const emptyRecord = {
          foods: [],
          exercises: [],
          waterIntake: 0,
          weight: null,
          totalCalories: 0,
          totalExerciseCalories: 0
        };
        this.setData({ dailyRecord: emptyRecord });
      }
      
      this.updateDailyStats();
    } catch (error) {
      console.error('❌ 加载每日记录失败:', error);
    }
  },

  // 更新每日统计
  updateDailyStats() {
    const { dailyRecord, calorieNeeds, profile } = this.data;
    
    if (!calorieNeeds) return;
    
    // 计算用户的TDEE
    const tdee = calorieNeeds.target || (profile.height ? 
      Math.round(88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * profile.age)) * 1.55 
      : 2000);
    
    const totalCalories = dailyRecord.totalCalories;
    const totalExerciseCalories = dailyRecord.totalExerciseCalories;
    const netCalories = totalCalories - totalExerciseCalories;
    const calorieDeficit = tdee - netCalories;
    const remainingCalories = calorieNeeds.target - netCalories;
    const calorieProgress = Math.min(100, (netCalories / calorieNeeds.target) * 100);
    const waterProgress = Math.min(100, (dailyRecord.waterIntake / 2000) * 100);
    
    this.setData({
      calorieDeficit,
      'stats.remainingCalories': remainingCalories,
      'stats.calorieProgress': calorieProgress,
      'stats.waterProgress': waterProgress
    });
  },

  // 获取指定餐次的食物
  getMealFoods(mealType) {
    console.log("获取指定餐次食物",mealType)
    return this.data.dailyRecord.foods.filter(food => food.mealType === mealType);
  },

  // 获取指定餐次的热量
  getMealCalories(mealType) {
    return this.getMealFoods(mealType).reduce((sum, food) => sum + food.calories, 0);
  },

  // 更新指定餐次的统计数据
  updateMealStats(mealType) {
    const foods = this.getMealFoods(mealType);
    const calories = this.getMealCalories(mealType);
    
    this.setData({
      [`mealStats.${mealType}`]: { foods, calories }
    });
    
    console.log(`🍽️ 更新${mealType}餐次统计:`, { foods: foods.length, calories });
  },

  // 初始化所有餐次的统计数据
  initAllMealStats() {
    const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
    mealTypes.forEach(mealType => {
      this.updateMealStats(mealType);
    });
    console.log('🍽️ 所有餐次统计数据初始化完成');
  },

  // 显示食物选择器
  showFoodPicker(e) {
    const { mealType } = e.currentTarget.dataset;
    this.setData({
      showFoodPicker: true,
      selectedMealType: mealType,
      editingFoodId: null // 清除编辑状态，确保是新添加模式
    });
  },

  // 显示运动选择器
  showExercisePicker() {
    this.setData({
      showExercisePicker: true
    });
  },

  // 隐藏选择器
  hideSelectors() {
    this.setData({
      showFoodPicker: false,
      showExercisePicker: false,
      editingExercise: null, // 清除编辑运动状态
      editingFood: null // 清除编辑食物状态
    });
  },

  // 水量滑块变化
  onWaterAmountChange(e) {
    this.setData({
      waterAmount: e.detail.value
    });
  },

  // 添加水分
  addWater() {
    const { waterAmount, dailyRecord } = this.data;
    const newWaterIntake = dailyRecord.waterIntake + waterAmount;
    
    this.setData({
      'dailyRecord.waterIntake': newWaterIntake
    });
    
    this.updateDailyStats();
    this.saveDailyRecord();
    
    wx.showToast({
      title: '记录成功',
      icon: 'success'
    });
  },

  // 体重输入
  onTodayWeightInput(e) {
    this.setData({
      todayWeight: e.detail.value
    });
  },

  // 添加体重
  addWeight() {
    const { todayWeight } = this.data;
    
    if (!todayWeight || todayWeight <= 0) {
      wx.showToast({
        title: '请输入正确的体重',
        icon: 'none'
      });
      return;
    }
    
    this.setData({
      'dailyRecord.weight': parseFloat(todayWeight),
      todayWeight: ''
    });
    
    this.saveDailyRecord();
    
    wx.showToast({
      title: '记录成功',
      icon: 'success'
    });
  },

  // 删除食物
  removeFood(e) {
    const { id } = e.currentTarget.dataset;
    const { dailyRecord } = this.data;
    
    // 找到要删除的食物，获取其餐次类型
    const foodToDelete = dailyRecord.foods.find(food => food.id === id);
    const mealType = foodToDelete ? foodToDelete.mealType : null;
    
    const newFoods = dailyRecord.foods.filter(food => food.id !== id);
    const newTotalCalories = newFoods.reduce((sum, food) => sum + food.calories, 0);
    
    this.setData({
      'dailyRecord.foods': newFoods,
      'dailyRecord.totalCalories': newTotalCalories
    });
    
    this.updateDailyStats();
    this.saveDailyRecord();
    
    // 更新对应餐次的统计数据
    if (mealType) {
      this.updateMealStats(mealType);
    }
  },

  getMealFoodNames(key) {
    const foods = this.getMealFoods(key) || [];
    return foods.length ? foods.map(f => f.name).join('、') : '暂无记录';
  },

  // 删除运动
  removeExercise(e) {
    const { id } = e.currentTarget.dataset;
    const { dailyRecord } = this.data;
    
    const newExercises = dailyRecord.exercises.filter(exercise => exercise.id !== id);
    const newTotalExerciseCalories = newExercises.reduce((sum, exercise) => sum + exercise.calories, 0);
    
    this.setData({
      'dailyRecord.exercises': newExercises,
      'dailyRecord.totalExerciseCalories': newTotalExerciseCalories
    });
    
    this.updateDailyStats();
    this.saveDailyRecord();
  },

    // 食物选择器选择事件
  onFoodSelected(e) {
    const { food } = e.detail;
    const { dailyRecord, selectedMealType, editingFoodId } = this.data;

    // 确保食物记录包含正确的餐次类型
    const foodRecord = {
      ...food,
      mealType: selectedMealType,
      id: editingFoodId || this.generateFoodId() // 如果是编辑，使用原ID，否则生成新ID
    };
    
    let newFoods;
    if (editingFoodId) {
      // 编辑模式：替换现有记录
      newFoods = dailyRecord.foods.map(f => 
        f.id === editingFoodId ? foodRecord : f
      );
      wx.showToast({
        title: '修改成功',
        icon: 'success'
      });
    } else {
      // 添加模式：添加新记录
      newFoods = [...dailyRecord.foods, foodRecord];
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      });
    }
    
    const newTotalCalories = newFoods.reduce((sum, food) => sum + food.calories, 0);
    
    this.setData({
      'dailyRecord.foods': newFoods,
      'dailyRecord.totalCalories': newTotalCalories,
      showFoodPicker: false,
      selectedMealType: null,
      editingFoodId: null
    });
    
    this.updateDailyStats();
    this.saveDailyRecord();
    
    // 更新对应餐次的统计数据
    this.updateMealStats(selectedMealType);
    
    console.log('🍽️ 食物记录更新:', {
      mealType: selectedMealType,
      food: foodRecord,
      totalFoods: newFoods.length
    });
  },

  // 运动选择器选择事件
  onExerciseSelected(e) {
    const { exercise } = e.detail;
    const { dailyRecord, editingExerciseId } = this.data;
    
    // 确保运动记录包含正确的ID
    const exerciseRecord = {
      ...exercise,
      id: editingExerciseId || this.generateExerciseId() // 如果是编辑，使用原ID，否则生成新ID
    };
    
    let newExercises;
    if (editingExerciseId) {
      // 编辑模式：替换现有记录
      newExercises = dailyRecord.exercises.map(ex =>
        ex.id === editingExerciseId ? exerciseRecord : ex
      );
      wx.showToast({ title: '修改成功', icon: 'success' });
    } else {
      // 添加模式：添加新记录
      newExercises = [...dailyRecord.exercises, exerciseRecord];
      wx.showToast({ title: '添加成功', icon: 'success' });
    }
    
    const newTotalExerciseCalories = newExercises.reduce((sum, exercise) => sum + exercise.calories, 0);
    
    this.setData({
      'dailyRecord.exercises': newExercises,
      'dailyRecord.totalExerciseCalories': newTotalExerciseCalories
    });
    
    this.updateDailyStats();
    this.saveDailyRecord();
    
    // 清除编辑状态
    this.setData({
      showExercisePicker: false,
      editingExerciseId: null
    });
    
    console.log('🏃 运动记录更新:', {
      exercise: exerciseRecord,
      totalExercises: newExercises.length
    });
  },

  // 显示添加弹窗
  showAddModal(e) {
    const { type } = e.currentTarget.dataset;
    
    this.setData({
      showAddModal: true,
      addModalType: type,
      addModalData: {
        name: '',
        amount: '',
        calories: '',
        duration: '',
        category: ''
      }
    });
  },

  // 隐藏添加弹窗
  hideAddModal() {
    this.setData({
      showAddModal: false,
      addModalType: '',
      addModalData: {
        name: '',
        amount: '',
        calories: '',
        duration: '',
        category: ''
      }
    });
  },

  // === 报告模块方法 ===
  
  // 加载历史数据
  loadHistoryData() {
    try {
      const historyData = wx.getStorageSync('historyData') || [];
      this.setData({ historyData });
      this.generateChartData();
    } catch (error) {
      console.error('❌ 加载历史数据失败:', error);
    }
  },

  // 切换图表类型
  onChartTypeChange(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ selectedChartType: type }, () => {
      // setData 完成后再更新图表
      this.updateChart(type);
    });
  },
  
  // 时间范围选择
  onTimeRangeChange(e) {
    const { range } = e.currentTarget.dataset;
    
    if (range === 'custom') {
      this.setData({ showDatePicker: true });
    } else {
      this.setData({ 
        selectedTimeRange: range,
        customDateRange: null 
      });
      this.generateReportData();
      this.updateChart();
    }
  },
  
  // 处理自定义日期范围选择
  onDateRangeSelect(e) {
    const { startDate, endDate } = e.detail;
    this.setData({
      customDateRange: {
        start: startDate,
        end: endDate
      },
      selectedTimeRange: 'custom',
      showDatePicker: false
    });
    this.generateReportData();
    this.updateChart();
  },
  
  // 关闭日期选择器
  onDatePickerClose() {
    this.setData({ showDatePicker: false });
  },
  
  // 切换线条可见性
  onToggleLineVisibility(e) {
    const line = e.currentTarget.dataset.line;
    const visibleLines = { ...this.data.visibleLines };
    visibleLines[line] = !visibleLines[line];
    
    this.setData({ visibleLines });
    this.updateChart();
  },

  // 生成报告数据
  generateReportData() {
    // 检查是否启用mock数据
    const reportMockData = require('./data/report-mock-data.js');
    
    if (reportMockData.enableMockData) {
      console.log('📊 使用Mock数据生成报告');
      this.generateMockReportData(reportMockData);
      return;
    }
    
    console.log('📊 使用真实数据生成报告');
    const { selectedTimeRange } = this.data;
    const days = selectedTimeRange === '7d' ? 7 : selectedTimeRange === '30d' ? 30 : 90;
    
    // 收集指定时间范围内的记录
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
    
    const records = [];
    let totalCalorieDeficit = 0;
    let totalExerciseDuration = 0;
    let weightsData = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = this.formatDate(date);
      
      try {
        const record = wx.getStorageSync(`dailyRecord_${dateStr}`);
        if (record) {
          records.push(record);
          
          // 计算热量缺口（假设TDEE为2000）
          const tdee = 2000;
          const calorieDeficit = tdee - record.totalCalories + record.totalExerciseCalories;
          totalCalorieDeficit += calorieDeficit;
          
          // 累计运动时长
          const exerciseDuration = record.exercises.reduce((sum, ex) => sum + ex.duration, 0);
          totalExerciseDuration += exerciseDuration;
          
          // 收集体重数据
          if (record.weight) {
            weightsData.push({ date: dateStr, weight: record.weight });
          }
        }
      } catch (e) {
        console.warn('读取记录失败:', dateStr);
      }
    }
    
    // 计算统计数据
    const recordDays = records.length;
    const avgCalorieDeficit = recordDays > 0 ? Math.round(totalCalorieDeficit / recordDays) : 0;
    const avgExerciseDuration = recordDays > 0 ? Math.round(totalExerciseDuration / recordDays) : 0;
    
    // 计算体重变化
    let weightChange = 0;
    let weightTrend = 'stable';
    if (weightsData.length >= 2) {
      const firstWeight = weightsData[0].weight;
      const lastWeight = weightsData[weightsData.length - 1].weight;
      weightChange = Math.round((lastWeight - firstWeight) * 10) / 10;
      
      if (weightChange < -0.5) weightTrend = 'down';
      else if (weightChange > 0.5) weightTrend = 'up';
    }
    
    // 生成建议
    const suggestions = this.generateHealthSuggestions(avgCalorieDeficit, avgExerciseDuration, weightTrend);
    
    // 评估运动频率和饮食控制
    const exerciseFrequency = avgExerciseDuration >= 30 ? '优秀' : avgExerciseDuration >= 15 ? '良好' : '需要加强';
    const dietControl = avgCalorieDeficit > 200 ? '控制良好' : avgCalorieDeficit > 0 ? '一般' : '需要改善';
    
    this.setData({
      reportData: {
        recordDays,
        avgCalorieDeficit,
        avgExerciseDuration,
        weightChange,
        weightTrend,
        exerciseFrequency,
        dietControl,
        suggestions
      }
    });
  },

  // 使用Mock数据生成报告
  generateMockReportData(mockData) {
    const { selectedTimeRange } = this.data;
    const days = selectedTimeRange === '7d' ? 7 : selectedTimeRange === '30d' ? 30 : 90;
    
    // 从mock数据中获取指定时间范围的数据
    const historyData = mockData.mockHistoryData.slice(-days);
    
    // 计算统计数据
    let totalCalorieDeficit = 0;
    let totalExercise = 0;
    let recordDays = historyData.length;
    
    historyData.forEach(record => {
      // 假设TDEE为2200
      const tdee = 2200;
      const calorieDeficit = tdee - record.calories + record.exercise;
      totalCalorieDeficit += calorieDeficit;
      totalExercise += record.exercise;
    });
    
    const avgCalorieDeficit = recordDays > 0 ? Math.round(totalCalorieDeficit / recordDays) : 0;
    const avgExerciseDuration = recordDays > 0 ? Math.round(totalExercise / 8) : 0; // 假设每100卡路里约8分钟
    
    // 计算体重变化
    let weightChange = 0;
    let weightTrend = 'stable';
    if (historyData.length >= 2) {
      const firstWeight = historyData[0].weight;
      const lastWeight = historyData[historyData.length - 1].weight;
      weightChange = Math.round((lastWeight - firstWeight) * 10) / 10;
      
      if (weightChange < -0.5) weightTrend = 'down';
      else if (weightChange > 0.5) weightTrend = 'up';
    }
    
    // 生成建议
    const suggestions = this.generateHealthSuggestions(avgCalorieDeficit, avgExerciseDuration, weightTrend);
    
    // 评估运动频率和饮食控制
    const exerciseFrequency = avgExerciseDuration >= 30 ? '优秀' : avgExerciseDuration >= 15 ? '良好' : '需要加强';
    const dietControl = avgCalorieDeficit > 200 ? '控制良好' : avgCalorieDeficit > 0 ? '一般' : '需要改善';
    
    // 设置报告数据
    this.setData({
      reportData: {
        recordDays,
        avgCalorieDeficit,
        avgExerciseDuration,
        weightChange,
        weightTrend,
        exerciseFrequency,
        dietControl,
        suggestions
      },
      // 同时设置历史数据供图表使用
      historyData: historyData
    });
    
    console.log('📊 Mock报告数据生成完成:', {
      记录天数: recordDays,
      平均热量缺口: avgCalorieDeficit,
      平均运动时长: avgExerciseDuration,
      体重变化: weightChange,
      趋势: weightTrend
    });
  },

  // 生成智能健康建议 - 增强版
  generateHealthSuggestions(calorieDeficit, exerciseDuration, weightTrend) {
    const suggestions = [];
    const { reportData, chartData } = this.data;
    
    // 获取更多数据用于复杂分析
    const recentDays = chartData ? chartData.slice(-7) : [];
    const weightChange = reportData.weightChange || 0;
    const avgCalories = recentDays.length > 0 ? 
      recentDays.reduce((sum, day) => sum + (day.calories || 0), 0) / recentDays.length : 0;
    
    // === 1. 热量缺口深度分析 ===
    const calorieStatus = this.analyzeCalorieStatus(calorieDeficit, avgCalories);
    suggestions.push(...calorieStatus);
    
    // === 2. 运动强度与类型分析 ===
    const exerciseStatus = this.analyzeExerciseStatus(exerciseDuration, recentDays);
    suggestions.push(...exerciseStatus);
    
    // === 3. 体重变化趋势分析 ===
    const weightStatus = this.analyzeWeightTrend(weightTrend, weightChange, recentDays);
    suggestions.push(...weightStatus);
    
    // === 4. 数据一致性分析 ===
    const consistencyStatus = this.analyzeDataConsistency(recentDays);
    suggestions.push(...consistencyStatus);
    
    // === 5. 身体维度变化分析 ===
    const measurementStatus = this.analyzeMeasurementTrends(recentDays);
    suggestions.push(...measurementStatus);
    
    // === 6. 综合健康状态评估 ===
    const overallStatus = this.analyzeOverallStatus(calorieDeficit, exerciseDuration, weightTrend, recentDays);
    suggestions.push(...overallStatus);
    
    // 按重要性排序并返回最相关的建议
    return this.prioritizeSuggestions(suggestions).slice(0, 6);
  },

  // 热量状态分析
  analyzeCalorieStatus(calorieDeficit, avgCalories) {
    const suggestions = [];
    
    if (calorieDeficit < -500) {
      suggestions.push({
        text: `🚨 热量严重过剩${Math.abs(calorieDeficit)}卡，可能导致快速增重`,
        priority: 10,
        category: 'critical'
      });
      suggestions.push({
        text: '建议：立即调整饮食结构，减少高脂、高糖食物摄入',
        priority: 9,
        category: 'action'
      });
    } else if (calorieDeficit < -200) {
      suggestions.push({
        text: `⚠️ 热量过剩${Math.abs(calorieDeficit)}卡，减重效果可能受影响`,
        priority: 8,
        category: 'warning'
      });
    } else if (calorieDeficit < 150) {
      suggestions.push({
        text: '📊 热量缺口较小，减重速度可能偏慢，建议微调饮食',
        priority: 6,
        category: 'info'
      });
    } else if (calorieDeficit > 1000) {
      suggestions.push({
        text: `🚨 热量缺口过大(${calorieDeficit}卡)，可能导致代谢下降和肌肉流失`,
        priority: 10,
        category: 'critical'
      });
      suggestions.push({
        text: '建议：适当增加优质蛋白质和复合碳水化合物摄入',
        priority: 9,
        category: 'action'
      });
    } else if (calorieDeficit > 800) {
      suggestions.push({
        text: `⚠️ 热量缺口偏大(${calorieDeficit}卡)，注意营养均衡`,
        priority: 7,
        category: 'warning'
      });
    } else {
      suggestions.push({
        text: `✅ 热量控制良好，每日${calorieDeficit}卡缺口处于健康范围`,
        priority: 4,
        category: 'positive'
      });
    }
    
    // 热量摄入波动分析
    if (avgCalories > 0) {
      if (avgCalories < 1200) {
        suggestions.push({
          text: '⚠️ 平均热量摄入过低，可能影响基础代谢和身体健康',
          priority: 8,
          category: 'warning'
        });
      } else if (avgCalories > 3000) {
        suggestions.push({
          text: '📈 平均热量摄入较高，建议控制份量和选择低热量食物',
          priority: 7,
          category: 'warning'
        });
      }
    }
    
    return suggestions;
  },

  // 运动状态分析
  analyzeExerciseStatus(exerciseDuration, recentDays) {
    const suggestions = [];
    
    // 运动频率分析
    const exerciseDays = recentDays.filter(day => day.exercise > 0).length;
    const exerciseFrequency = exerciseDays / Math.max(recentDays.length, 1);
    
    if (exerciseDuration < 10) {
      suggestions.push({
        text: '🚨 运动严重不足，建议从每天15-20分钟轻度运动开始',
        priority: 10,
        category: 'critical'
      });
    } else if (exerciseDuration < 30) {
      suggestions.push({
        text: `⚠️ 运动量偏少(${exerciseDuration}分钟)，建议逐步增加至30-45分钟`,
        priority: 7,
        category: 'warning'
      });
    } else if (exerciseDuration > 120) {
      suggestions.push({
        text: `⚠️ 运动时长过长(${exerciseDuration}分钟)，注意避免过度训练`,
        priority: 6,
        category: 'warning'
      });
    } else {
      suggestions.push({
        text: `✅ 运动量适宜，每日${exerciseDuration}分钟符合健康标准`,
        priority: 3,
        category: 'positive'
      });
    }
    
    // 运动频率分析
    if (exerciseFrequency < 0.3) {
      suggestions.push({
        text: `📅 运动频率偏低(${Math.round(exerciseFrequency * 100)}%)，建议增加运动天数`,
        priority: 8,
        category: 'warning'
      });
    } else if (exerciseFrequency > 0.9) {
      suggestions.push({
        text: '💪 运动频率很高，注意安排适当的休息日促进恢复',
        priority: 5,
        category: 'info'
      });
    } else if (exerciseFrequency > 0.6) {
      suggestions.push({
        text: `✅ 运动频率良好(${Math.round(exerciseFrequency * 100)}%)，保持规律性`,
        priority: 3,
        category: 'positive'
      });
    }
    
    return suggestions;
  },

  // 体重趋势分析
  analyzeWeightTrend(weightTrend, weightChange, recentDays) {
    const suggestions = [];
    const weeklyChange = Math.abs(weightChange);
    
    if (weightTrend === 'up') {
      if (weeklyChange > 1) {
        suggestions.push({
          text: `🚨 体重快速上升(${weeklyChange.toFixed(1)}kg/周)，建议立即调整计划`,
          priority: 10,
          category: 'critical'
        });
      } else {
        suggestions.push({
          text: `📈 体重轻微上升，可能是水分波动，继续观察并微调饮食`,
          priority: 6,
          category: 'warning'
        });
      }
    } else if (weightTrend === 'down') {
      if (weeklyChange > 1.5) {
        suggestions.push({
          text: `⚠️ 减重速度过快(${weeklyChange.toFixed(1)}kg/周)，注意营养和健康`,
          priority: 7,
          category: 'warning'
        });
      } else if (weeklyChange > 0.5) {
        suggestions.push({
          text: `✅ 减重进展理想(${weeklyChange.toFixed(1)}kg/周)，继续保持当前节奏`,
          priority: 2,
          category: 'positive'
        });
      } else {
        suggestions.push({
          text: `📉 减重速度偏慢，可适当增加运动强度或优化饮食结构`,
          priority: 5,
          category: 'info'
        });
      }
    } else {
      suggestions.push({
        text: '➡️ 体重保持稳定，如需减重可调整热量缺口或运动计划',
        priority: 4,
        category: 'info'
      });
    }
    
    return suggestions;
  },

  // 数据一致性分析
  analyzeDataConsistency(recentDays) {
    const suggestions = [];
    
    if (recentDays.length >= 5) {
      const recordedDays = recentDays.filter(day => 
        day.calories > 0 || day.exercise > 0 || day.weight > 0
      ).length;
      const consistency = recordedDays / recentDays.length;
      
      if (consistency < 0.6) {
        suggestions.push({
          text: `📝 数据记录不够完整(${Math.round(consistency * 100)}%)，影响分析准确性`,
          priority: 6,
          category: 'info'
        });
      } else if (consistency > 0.8) {
        suggestions.push({
          text: `📊 数据记录很完整(${Math.round(consistency * 100)}%)，分析结果可靠`,
          priority: 2,
          category: 'positive'
        });
      }
    }
    
    return suggestions;
  },

  // 身体维度趋势分析
  analyzeMeasurementTrends(recentDays) {
    const suggestions = [];
    
    if (recentDays.length >= 3) {
      const measurementDays = recentDays.filter(day => 
        day.waist > 0 || day.leftArm > 0 || day.leftThigh > 0
      );
      
      if (measurementDays.length >= 2) {
        const latest = measurementDays[measurementDays.length - 1];
        const previous = measurementDays[0];
        
        if (latest.waist && previous.waist) {
          const waistChange = latest.waist - previous.waist;
          if (waistChange < -1) {
            suggestions.push({
              text: `📏 腰围减少${Math.abs(waistChange).toFixed(1)}cm，内脏脂肪可能在减少`,
              priority: 3,
              category: 'positive'
            });
          } else if (waistChange > 1) {
            suggestions.push({
              text: `📏 腰围增加${waistChange.toFixed(1)}cm，建议加强核心训练`,
              priority: 6,
              category: 'warning'
            });
          }
        }
      } else {
        suggestions.push({
          text: '📏 建议定期记录身体维度，更全面了解身体变化',
          priority: 4,
          category: 'info'
        });
      }
    }
    
    return suggestions;
  },

  // 综合状态评估
  analyzeOverallStatus(calorieDeficit, exerciseDuration, weightTrend, recentDays) {
    const suggestions = [];
    
    // 计算综合健康评分
    let score = 50; // 基础分数
    
    // 热量控制评分
    if (calorieDeficit >= 300 && calorieDeficit <= 700) score += 20;
    else if (calorieDeficit >= 150 && calorieDeficit < 300) score += 10;
    else if (calorieDeficit < 0) score -= 20;
    else if (calorieDeficit > 800) score -= 15;
    
    // 运动评分
    if (exerciseDuration >= 30 && exerciseDuration <= 90) score += 20;
    else if (exerciseDuration >= 15 && exerciseDuration < 30) score += 10;
    else if (exerciseDuration < 15) score -= 15;
    else if (exerciseDuration > 120) score -= 10;
    
    // 体重趋势评分
    if (weightTrend === 'down') score += 10;
    else if (weightTrend === 'up') score -= 10;
    
    score = Math.max(0, Math.min(100, score));
    
    if (score >= 80) {
      suggestions.push({
        text: `🌟 综合健康状态优秀(${score}分)，预计可稳定减重0.5-1kg/周`,
        priority: 1,
        category: 'excellent'
      });
    } else if (score >= 60) {
      suggestions.push({
        text: `👍 健康状态良好(${score}分)，稍作调整即可达到最佳状态`,
        priority: 3,
        category: 'good'
      });
    } else if (score >= 40) {
      suggestions.push({
        text: `⚠️ 健康状态一般(${score}分)，建议重点改善饮食或运动`,
        priority: 7,
        category: 'warning'
      });
    } else {
      suggestions.push({
        text: `🚨 健康状态需要改善(${score}分)，建议制定系统性改善计划`,
        priority: 10,
        category: 'critical'
      });
    }
    
    return suggestions;
  },

  // 建议优先级排序
  prioritizeSuggestions(suggestions) {
    return suggestions
      .sort((a, b) => b.priority - a.priority)
      .map(item => {
        const icons = {
          critical: '🚨',
          warning: '⚠️',
          info: '💡',
          positive: '✅',
          excellent: '🌟',
          good: '👍',
          action: '🎯'
        };
        const icon = icons[item.category] || '•';
        return `${icon} ${item.text}`;
      });
  },

  // 生成图表数据
  generateChartData() {
    const { historyData, chartConfig } = this.data;
    
    if (!historyData || historyData.length === 0) {
      this.setData({ chartData: null });
      return;
    }
    
    // 简化的图表数据生成
    const chartData = {
      categories: historyData.slice(-7).map(item => item.date),
      series: [{
        name: '体重',
        data: historyData.slice(-7).map(item => item.weight || 0)
      }]
    };
    
    this.setData({ chartData });
  },

  // === 知识模块方法 ===
  
  // 加载知识文章
  loadKnowledgeArticles() {
    // 模拟知识文章数据
    const articles = [
      {
        id: '1',
        title: '科学减脂：基础代谢率的重要性',
        category: '减脂',
        cover: 'https://images.pexels.com/photos/4753986/pexels-photo-4753986.jpeg?auto=compress&cs=tinysrgb&w=300',
        likes: 245,
        favorites: 89,
        isLiked: false,
        isFavorited: false,
        publishDate: '2024-01-15'
      },
      {
        id: '2',
        title: '力量训练初学者指南',
        category: '运动',
        cover: 'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=300',
        likes: 189,
        favorites: 67,
        isLiked: true,
        isFavorited: false,
        publishDate: '2024-01-12'
      },
      {
        id: '3',
        title: '蛋白质摄入的最佳时机',
        category: '饮食',
        cover: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=300',
        likes: 312,
        favorites: 123,
        isLiked: false,
        isFavorited: true,
        publishDate: '2024-01-10'
      },
      {
        id: '4',
        title: '如何制定个人健身计划',
        category: '运动',
        cover: 'https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=300',
        likes: 267,
        favorites: 95,
        isLiked: true,
        isFavorited: true,
        publishDate: '2024-01-08'
      }
    ];
    
    this.setData({ knowledgeArticles: articles });
  },

  // 知识搜索输入
  onKnowledgeSearchInput(e) {
    this.setData({
      knowledgeSearchQuery: e.detail.value
    });
  },

  // 搜索历史点击
  onSearchHistoryTap(e) {
    const { term } = e.currentTarget.dataset;
    this.setData({
      knowledgeSearchQuery: term
    });
  },

  // 知识分类选择
  onKnowledgeCategoryChange(e) {
    const { category } = e.currentTarget.dataset;
    this.setData({
      selectedKnowledgeCategory: category
    });
  },

  // 排序方式变化
  onSortChange(e) {
    const { sort } = e.currentTarget.dataset;
    this.setData({
      knowledgeSortBy: sort
    });
  },

  // 文章点击
  onArticleTap(e) {
    const { article } = e.currentTarget.dataset;
    console.log('文章点击:', article);
    // 这里可以跳转到文章详情页
  },

  // 切换点赞
  onToggleLike(e) {
    const { id } = e.currentTarget.dataset;
    const { knowledgeArticles } = this.data;
    
    const newArticles = knowledgeArticles.map(article => {
      if (article.id === id) {
        return {
          ...article,
          isLiked: !article.isLiked,
          likes: article.isLiked ? article.likes - 1 : article.likes + 1
        };
      }
      return article;
    });
    
    this.setData({ knowledgeArticles: newArticles });
  },

  // 切换收藏
  onToggleFavorite(e) {
    const { id } = e.currentTarget.dataset;
    const { knowledgeArticles } = this.data;
    
    const newArticles = knowledgeArticles.map(article => {
      if (article.id === id) {
        return {
          ...article,
          isFavorited: !article.isFavorited
        };
      }
      return article;
    });
    
    this.setData({ knowledgeArticles: newArticles });
  },

  // === 设置模块方法 ===
  
  // 加载设置
  loadSettings() {
    try {
      const settings = wx.getStorageSync('settings') || this.data.settings;
      this.setData({ settings });
    } catch (error) {
      console.error('❌ 加载设置失败:', error);
    }
  },

  // 显示导出数据选择弹窗
  onExportData() {
    this.setData({
      showExportModal: true,
      selectedExportTypes: {
        food: false,
        exercise: false,
        weight: false,
        body: false
      }
    });
    console.log('📤 显示数据导出选择弹窗');
  },

  // 关闭导出弹窗
  closeExportModal() {
    this.setData({
      showExportModal: false
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空方法，用于阻止事件冒泡
  },

  // 选择导出类型
  selectExportType(e) {
    const { type } = e.currentTarget.dataset;
    const key = `selectedExportTypes.${type}`;
    const currentValue = this.data.selectedExportTypes[type];
    
    this.setData({
      [key]: !currentValue
    });
    
    // 更新计算属性
    this.updateExportComputedProperties();
    
    console.log('📋 选择导出类型:', type, !currentValue);
  },

  // 全选/取消全选
  selectAllExportTypes() {
    const { selectedExportTypes } = this.data;
    const allSelected = Object.values(selectedExportTypes).every(v => v);
    const newValue = !allSelected;
    
    this.setData({
      'selectedExportTypes.food': newValue,
      'selectedExportTypes.exercise': newValue,
      'selectedExportTypes.weight': newValue,
      'selectedExportTypes.body': newValue
    });
    
    // 更新计算属性
    this.updateExportComputedProperties();
    
    console.log('📋 全选导出类型:', newValue);
  },

  // 更新导出弹窗的计算属性
  updateExportComputedProperties() {
    const { selectedExportTypes } = this.data;
    const hasSelectedTypes = Object.values(selectedExportTypes).some(v => v);
    const allSelected = Object.values(selectedExportTypes).every(v => v);
    
    this.setData({
      hasSelectedTypes,
      allSelected
    });
  },



  // 确认导出
  confirmExport() {
    const { selectedExportTypes } = this.data;
    const selectedTypes = Object.keys(selectedExportTypes).filter(key => selectedExportTypes[key]);
    
    if (selectedTypes.length === 0) {
      wx.showToast({
        title: '请选择导出类型',
        icon: 'none'
      });
      return;
    }
    
    // 执行导出
    this.performExport(selectedTypes);
  },

  // 执行数据导出
  performExport(exportTypes) {
    try {
      wx.showLoading({ title: '正在导出...' });
      
      const exportData = {};
      const allData = [];
      
      // 收集所有每日记录
      const allKeys = wx.getStorageInfoSync().keys;
      const dailyRecords = [];
      
      allKeys.forEach(key => {
        if (key.startsWith('dailyRecord_')) {
          try {
            const record = wx.getStorageSync(key);
            if (record) {
              dailyRecords.push({
                ...record,
                date: key.replace('dailyRecord_', '')
              });
            }
          } catch (e) {
            console.warn('读取记录失败:', key);
          }
        }
      });

      // 根据选择的类型生成CSV数据
      exportTypes.forEach(type => {
        switch (type) {
          case 'food':
            const foodData = this.generateFoodExportData(dailyRecords);
            allData.push(...foodData);
            exportData.food = foodData;
            break;
          case 'exercise':
            const exerciseData = this.generateExerciseExportData(dailyRecords);
            allData.push(...exerciseData);
            exportData.exercise = exerciseData;
            break;
          case 'weight':
            const weightData = this.generateWeightExportData(dailyRecords);
            allData.push(...weightData);
            exportData.weight = weightData;
            break;
          case 'body':
            const bodyData = this.generateBodyExportData(dailyRecords);
            allData.push(...bodyData);
            exportData.body = bodyData;
            break;
        }
      });

      // 生成CSV文件
      this.generateCSVFile(allData, exportTypes);
      
      // 关闭弹窗
      this.setData({
        showExportModal: false
      });
      
      wx.hideLoading();
      console.log('✅ 数据导出完成:', exportData);
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 导出数据失败:', error);
      wx.showToast({
        title: '导出失败',
        icon: 'error'
      });
    }
  },

  // 生成食物导出数据
  generateFoodExportData(dailyRecords) {
    const data = [];
    dailyRecords.forEach(record => {
      if (record.foods && record.foods.length > 0) {
        record.foods.forEach(food => {
          data.push({
            type: '食物摄入',
            id: food.id || this.generateFoodId(), // 确保有ID
            date: record.date,
            name: food.name,
            mealType: this.getMealTypeName(food.mealType),
            amount: food.amount + 'g',
            calories: food.calories + 'kcal'
          });
        });
      }
    });
    return data;
  },

  // 生成运动导出数据
  generateExerciseExportData(dailyRecords) {
    const data = [];
    dailyRecords.forEach(record => {
      if (record.exercises && record.exercises.length > 0) {
        record.exercises.forEach(exercise => {
          data.push({
            type: '运动记录',
            id: exercise.id || this.generateExerciseId(), // 确保有ID
            date: record.date,
            name: exercise.name,
            duration: (exercise.duration || 0) + '分钟',
            calories: (exercise.caloriesBurned || 0) + 'kcal',
            details: this.formatExerciseDetails(exercise)
          });
        });
      }
    });
    return data;
  },

  // 生成体重导出数据
  generateWeightExportData(dailyRecords) {
    const data = [];
    dailyRecords.forEach(record => {
      if (record.weight) {
        data.push({
          type: '体重记录',
          date: record.date,
          weight: record.weight + 'kg',
          bmi: record.bmi || '',
          bodyFat: (record.bodyFat || '') + (record.bodyFat ? '%' : ''),
          muscleMass: (record.muscleMass || '') + (record.muscleMass ? 'kg' : '')
        });
      }
    });
    return data;
  },

  // 生成身体维度导出数据
  generateBodyExportData(dailyRecords) {
    const data = [];
    dailyRecords.forEach(record => {
      if (record.bodyMeasurements) {
        const measurements = record.bodyMeasurements;
        const row = {
          type: '身体维度',
          date: record.date,
          waist: (measurements.waist || '') + (measurements.waist ? 'cm' : ''),
          leftArm: (measurements.leftArm || '') + (measurements.leftArm ? 'cm' : ''),
          rightArm: (measurements.rightArm || '') + (measurements.rightArm ? 'cm' : ''),
          leftThigh: (measurements.leftThigh || '') + (measurements.leftThigh ? 'cm' : ''),
          rightThigh: (measurements.rightThigh || '') + (measurements.rightThigh ? 'cm' : ''),
          leftCalf: (measurements.leftCalf || '') + (measurements.leftCalf ? 'cm' : ''),
          rightCalf: (measurements.rightCalf || '') + (measurements.rightCalf ? 'cm' : '')
        };
        data.push(row);
      }
    });
    return data;
  },

  // 格式化运动详情
  formatExerciseDetails(exercise) {
    const details = [];
    if (exercise.sets && Array.isArray(exercise.sets)) {
      exercise.sets.forEach((set, index) => {
        details.push(`第${index + 1}组: ${JSON.stringify(set)}`);
      });
      return details.join('; ');
    } else if (exercise.details) {
      return Object.entries(exercise.details)
        .map(([key, value]) => `${key}: ${value}`)
        .join('; ');
    }
    return '';
  },

  // 生成CSV文件并打开
  generateCSVFile(data, exportTypes) {
    if (data.length === 0) {
      wx.showToast({
        title: '没有可导出的数据',
        icon: 'none'
      });
      return;
    }

    // 获取所有可能的列
    const allColumns = new Set();
    data.forEach(row => {
      Object.keys(row).forEach(key => allColumns.add(key));
    });
    
    const columns = Array.from(allColumns);
    
    // 生成CSV头部
    const csvHeader = columns.join(',');
    
    // 生成CSV数据行
    const csvRows = data.map(row => {
      return columns.map(col => {
        const value = row[col] || '';
        // 如果包含逗号或换行符，需要用双引号包围
        if (value.toString().includes(',') || value.toString().includes('\n')) {
          return `"${value.toString().replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',');
    });
    
    const csv = [csvHeader, ...csvRows].join('\n');
    
    // 生成文件名
    const dateStr = new Date().toISOString().split('T')[0];
    const typeStr = exportTypes.join('_');
    const fileName = `健康数据_${typeStr}_${dateStr}.csv`;
    
    // 写入文件
    const fs = wx.getFileSystemManager();
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`;
    
    try {
      fs.writeFileSync(filePath, '\uFEFF' + csv, 'utf8'); // BOM 防止中文乱码
      
      // 打开文件
      wx.openDocument({
        filePath,
        fileType: 'csv',
        success: () => {
          wx.showToast({
            title: '导出成功',
            icon: 'success'
          });
        },
        fail: (err) => {
          console.error('打开文件失败:', err);
          wx.showModal({
            title: '导出成功',
            content: `文件已保存到:\n${filePath}\n\n共导出 ${data.length} 条记录`,
            showCancel: false
          });
        }
      });
      
    } catch (error) {
      console.error('文件写入失败:', error);
      wx.showToast({
        title: '文件生成失败',
        icon: 'error'
      });
    }
  },

  // 导入数据
  onImportData() {
    // 直接使用聊天记录选择，微信小程序不支持文件管理器选择
    wx.showModal({
      title: '导入CSV数据',
      content: '请按以下步骤导入您的健康数据：\n\n1. 📁 将CSV文件发送到微信聊天中\n2. ✅ 点击“开始选择”按钮\n3. 🔍 在文件列表中选择CSV文件\n\n💡 支持数据类型：食物记录、运动记录、体重记录、身体维度',
      confirmText: '开始选择',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.chooseFromMessages();
        }
      }
    });
  },

  // 从聊天记录选择文件
  chooseFromMessages() {
    // 检查是否支持 wx.chooseMessageFile
    if (typeof wx.chooseMessageFile === 'function') {
      wx.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['csv'],
        success: (res) => {
          const file = res.tempFiles[0];
          console.log('💬 从聊天记录选择文件:', file);
          
          if (!file.name.toLowerCase().endsWith('.csv')) {
            wx.showToast({
              title: '请选择CSV文件',
              icon: 'none'
            });
            return;
          }
          
          this.readAndImportCSV(file.path);
        },
        fail: (err) => {
          // 用户取消不显示错误
          if (err.errMsg !== 'chooseMessageFile:fail cancel') {
            console.error('从聊天记录选择失败:', err);
            this.showImportHelp();
          }
        }
      });
    } else {
      wx.showModal({
        title: '功能不支持',
        content: '当前微信版本不支持从聊天记录选择文件，请更新微信到最新版本。',
        showCancel: false
      });
    }
  },

  // 验证并导入文件
  validateAndImportFile(filePath, fileSize, fileName = '') {
    console.log('🔍 验证文件:', { filePath, fileSize, fileName });
    
    // 检查文件大小（限制为10MB）
    if (fileSize && fileSize > 10 * 1024 * 1024) {
      wx.showModal({
        title: '文件过大',
        content: '文件大小超过限制（10MB）。\n\n当前文件大小：' + Math.round(fileSize / 1024 / 1024 * 100) / 100 + 'MB\n\n请选择较小的CSV文件或简化数据内容。',
        showCancel: false
      });
      return;
    }
    
    // 检查文件路径
    if (!filePath) {
      wx.showToast({
        title: '文件路径无效',
        icon: 'error'
      });
      return;
    }
    
    // 显示文件信息确认
    const sizeStr = fileSize ? `大小：${Math.round(fileSize / 1024 * 100) / 100}KB` : '大小：未知';
    const nameStr = fileName ? `文件名：${fileName}` : '文件名：未知';
    
    wx.showModal({
      title: '确认导入文件',
      content: `${nameStr}\n${sizeStr}\n\n确认导入该CSV文件吗？`,
      confirmText: '导入',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.readAndImportCSV(filePath);
        }
      }
    });
  },

  // 显示导入帮助
  showImportHelp() {
    wx.showModal({
      title: '导入数据帮助',
      content: '导入CSV文件的方法：\n\n1. 💬 推荐：从聊天记录选择\n   - 将CSV文件发送到微信聊天\n   - 点击导入数据 > 从聊天记录选择\n\n2. 📁 文件夹选择：\n   - 确保微信有文件访问权限\n   - 更新微信到最新版本\n   - 检查手机系统权限设置\n\n支持格式：CSV\n文件大小：小于5MB\n数据类型：食物摄入、运动记录、体重记录、身体维度',
      confirmText: '从聊天选择',
      cancelText: '知道了',
      success: (res) => {
        if (res.confirm) {
          this.chooseFromMessages();
        }
      }
    });
  },

  // 读取并导入CSV文件
  readAndImportCSV(filePath) {
    wx.showLoading({ title: '正在导入...' });
    
    const fs = wx.getFileSystemManager();
    
    try {
      // 读取文件内容
      const content = fs.readFileSync(filePath, 'utf8');
      
      // 移除BOM标记
      const csvContent = content.replace(/^\uFEFF/, '');
      
      // 解析CSV
      const lines = csvContent.split('\n').filter(line => line.trim());
      if (lines.length < 2) {
        throw new Error('CSV文件格式错误：缺少数据行');
      }
      
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const rows = lines.slice(1).map(line => {
        // 处理包含逗号的字段（用双引号包围的）
        const values = this.parseCSVLine(line);
        const row = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        return row;
      });
      
      // 按类型分组数据
      const groupedData = this.groupImportData(rows);
      
      // 显示导入预览
      this.showImportPreview(groupedData);
      
      wx.hideLoading();
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 读取CSV文件失败:', error);
      wx.showModal({
        title: '导入失败',
        content: `文件读取失败：${error.message}\n\n请确保文件格式正确。`,
        showCancel: false
      });
    }
  },

  // 解析CSV行（处理包含逗号的字段）
  parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          // 双引号转义
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    values.push(current.trim());
    return values;
  },

  // 按类型分组导入数据
  groupImportData(rows) {
    const grouped = {
      food: [],
      exercise: [],
      weight: [],
      body: []
    };
    
    rows.forEach(row => {
      const type = row.type || row['类型'] || '';
      
      if (type.includes('食物') || type.includes('food')) {
        grouped.food.push(row);
      } else if (type.includes('运动') || type.includes('exercise')) {
        grouped.exercise.push(row);
      } else if (type.includes('体重') || type.includes('weight')) {
        grouped.weight.push(row);
      } else if (type.includes('身体') || type.includes('维度') || type.includes('body')) {
        grouped.body.push(row);
      }
    });
    
    return grouped;
  },

  // 显示导入预览
  showImportPreview(groupedData) {
    const totalRecords = Object.values(groupedData).reduce((sum, arr) => sum + arr.length, 0);
    
    if (totalRecords === 0) {
      wx.showToast({
        title: '未找到有效数据',
        icon: 'none'
      });
      return;
    }
    
    // 验证数据字段
    const validationResult = this.validateImportData(groupedData);
    
    // 检查重复ID
    const duplicateInfo = this.checkDuplicateIds(groupedData);
    
    const summary = [];
    if (groupedData.food.length > 0) summary.push(`食物记录 ${groupedData.food.length} 条`);
    if (groupedData.exercise.length > 0) summary.push(`运动记录 ${groupedData.exercise.length} 条`);
    if (groupedData.weight.length > 0) summary.push(`体重记录 ${groupedData.weight.length} 条`);
    if (groupedData.body.length > 0) summary.push(`身体维度记录 ${groupedData.body.length} 条`);
    
    let content = `即将导入以下数据：\n\n${summary.join('\n')}\n\n总计 ${totalRecords} 条记录`;
    
    // 添加验证结果
    if (!validationResult.isValid) {
      content += `\n\n❌ 数据验证失败：\n${validationResult.errors.slice(0, 3).join('\n')}`;
      if (validationResult.errors.length > 3) {
        content += `\n... 还有 ${validationResult.errors.length - 3} 个错误`;
      }
      
      wx.showModal({
        title: '数据验证失败',
        content: content + '\n\n请修复数据错误后重新导入。',
        showCancel: false
      });
      return;
    }
    
    // 添加警告信息
    if (validationResult.warnings.length > 0) {
      content += `\n\n⚠️ 发现 ${validationResult.warnings.length} 个警告：`;
      const displayWarnings = validationResult.warnings.slice(0, 2);
      content += `\n${displayWarnings.join('\n')}`;
      if (validationResult.warnings.length > 2) {
        content += `\n... 还有 ${validationResult.warnings.length - 2} 个警告`;
      }
    }
    
    // 添加ID相关信息
    if (validationResult.missingIds > 0) {
      content += `\n\n🆔 ID处理：\n• ${validationResult.missingIds} 条记录缺少或ID无效，将自动生成新ID`;
    }
    
    // 添加重复检查结果
    if (duplicateInfo.hasDuplicates) {
      content += `\n\n🔄 重复记录：\n• 检测到 ${duplicateInfo.duplicateCount} 条记录与现有数据重复\n• 相同ID的记录会被新数据覆盖`;
    } else {
      content += '\n\n✅ 无重复记录，所有数据都是新的';
    }
    
    wx.showModal({
      title: '确认导入数据',
      content: content,
      success: (res) => {
        if (res.confirm) {
          this.performImport(groupedData);
        }
      }
    });
  },

  // 验证导入数据字段
  validateImportData(groupedData) {
    const result = {
      isValid: true,
      warnings: [],
      errors: [],
      missingIds: 0,
      invalidRecords: 0
    };

    // 验证食物记录
    if (groupedData.food && groupedData.food.length > 0) {
      const foodValidation = this.validateFoodRecords(groupedData.food);
      result.warnings.push(...foodValidation.warnings);
      result.errors.push(...foodValidation.errors);
      result.missingIds += foodValidation.missingIds;
      result.invalidRecords += foodValidation.invalidRecords;
    }

    // 验证运动记录
    if (groupedData.exercise && groupedData.exercise.length > 0) {
      const exerciseValidation = this.validateExerciseRecords(groupedData.exercise);
      result.warnings.push(...exerciseValidation.warnings);
      result.errors.push(...exerciseValidation.errors);
      result.missingIds += exerciseValidation.missingIds;
      result.invalidRecords += exerciseValidation.invalidRecords;
    }

    // 验证体重记录
    if (groupedData.weight && groupedData.weight.length > 0) {
      const weightValidation = this.validateWeightRecords(groupedData.weight);
      result.warnings.push(...weightValidation.warnings);
      result.errors.push(...weightValidation.errors);
    }

    // 验证身体维度记录
    if (groupedData.body && groupedData.body.length > 0) {
      const bodyValidation = this.validateBodyRecords(groupedData.body);
      result.warnings.push(...bodyValidation.warnings);
      result.errors.push(...bodyValidation.errors);
    }

    result.isValid = result.errors.length === 0;
    return result;
  },

  // 验证食物记录
  validateFoodRecords(records) {
    const result = { warnings: [], errors: [], missingIds: 0, invalidRecords: 0 };
    const requiredFields = ['name', 'mealType', 'amount', 'calories'];
    const optionalFields = ['id', 'date'];

    records.forEach((record, index) => {
      // 检查必需字段
      const missingFields = requiredFields.filter(field => {
        const value = record[field] || record[this.getChineseFieldName(field)];
        return !value || value.toString().trim() === '';
      });

      if (missingFields.length > 0) {
        result.errors.push(`食物记录第${index + 1}行缺少必需字段: ${missingFields.join(', ')}`);
        result.invalidRecords++;
        return;
      }

      // 检查ID
      const id = record.id;
      if (!id || !this.isValidId(id)) {
        result.missingIds++;
        if (!id) {
          result.warnings.push(`食物记录第${index + 1}行缺少ID，将自动生成`);
        } else {
          result.warnings.push(`食物记录第${index + 1}行ID格式无效，将重新生成`);
        }
      }

      // 检查数据类型
      const amount = parseFloat((record.amount || record['重量'] || '').toString().replace(/[^\d.]/g, ''));
      const calories = parseFloat((record.calories || record['热量'] || '').toString().replace(/[^\d.]/g, ''));

      if (isNaN(amount) || amount <= 0) {
        result.warnings.push(`食物记录第${index + 1}行重量数据无效: ${record.amount || record['重量']}`);
      }

      if (isNaN(calories) || calories < 0) {
        result.warnings.push(`食物记录第${index + 1}行热量数据无效: ${record.calories || record['热量']}`);
      }
    });

    return result;
  },

  // 验证运动记录
  validateExerciseRecords(records) {
    const result = { warnings: [], errors: [], missingIds: 0, invalidRecords: 0 };
    const requiredFields = ['name'];
    const numericFields = ['duration', 'calories'];

    records.forEach((record, index) => {
      // 检查必需字段
      const missingFields = requiredFields.filter(field => {
        const value = record[field] || record[this.getChineseFieldName(field)];
        return !value || value.toString().trim() === '';
      });

      if (missingFields.length > 0) {
        result.errors.push(`运动记录第${index + 1}行缺少必需字段: ${missingFields.join(', ')}`);
        result.invalidRecords++;
        return;
      }

      // 检查ID
      const id = record.id;
      if (!id || !this.isValidId(id)) {
        result.missingIds++;
        if (!id) {
          result.warnings.push(`运动记录第${index + 1}行缺少ID，将自动生成`);
        } else {
          result.warnings.push(`运动记录第${index + 1}行ID格式无效，将重新生成`);
        }
      }

      // 检查数值字段
      numericFields.forEach(field => {
        const value = record[field] || record[this.getChineseFieldName(field)];
        if (value) {
          const numValue = parseFloat(value.toString().replace(/[^\d.]/g, ''));
          if (isNaN(numValue) || numValue < 0) {
            result.warnings.push(`运动记录第${index + 1}行${field}数据无效: ${value}`);
          }
        }
      });
    });

    return result;
  },

  // 验证体重记录
  validateWeightRecords(records) {
    const result = { warnings: [], errors: [] };

    records.forEach((record, index) => {
      const weight = parseFloat((record.weight || record['体重'] || '').toString().replace(/[^\d.]/g, ''));

      if (isNaN(weight) || weight <= 0 || weight > 1000) {
        result.errors.push(`体重记录第${index + 1}行体重数据无效: ${record.weight || record['体重']}`);
      }

      // 检查其他数值字段
      ['bodyFat', 'muscleMass'].forEach(field => {
        const value = record[field] || record[this.getChineseFieldName(field)];
        if (value) {
          const numValue = parseFloat(value.toString().replace(/[^\d.]/g, ''));
          if (isNaN(numValue) || numValue < 0) {
            result.warnings.push(`体重记录第${index + 1}行${field}数据可能无效: ${value}`);
          }
        }
      });
    });

    return result;
  },

  // 验证身体维度记录
  validateBodyRecords(records) {
    const result = { warnings: [], errors: [] };
    const measurementFields = ['waist', 'leftArm', 'rightArm', 'leftThigh', 'rightThigh', 'leftCalf', 'rightCalf'];

    records.forEach((record, index) => {
      let hasValidMeasurement = false;

      measurementFields.forEach(field => {
        const value = record[field] || record[this.getChineseFieldName(field)];
        if (value) {
          const numValue = parseFloat(value.toString().replace(/[^\d.]/g, ''));
          if (!isNaN(numValue) && numValue > 0) {
            hasValidMeasurement = true;
          } else {
            result.warnings.push(`身体维度记录第${index + 1}行${field}数据无效: ${value}`);
          }
        }
      });

      if (!hasValidMeasurement) {
        result.errors.push(`身体维度记录第${index + 1}行没有有效的测量数据`);
      }
    });

    return result;
  },

  // 获取字段的中文名称
  getChineseFieldName(field) {
    const fieldMap = {
      name: '名称',
      mealType: '餐次',
      amount: '重量',
      calories: '热量',
      duration: '时长',
      weight: '体重',
      bodyFat: '体脂率',
      muscleMass: '肌肉量',
      waist: '腰围',
      leftArm: '左臂围',
      rightArm: '右臂围',
      leftThigh: '左腿围',
      rightThigh: '右腿围',
      leftCalf: '左小腿围',
      rightCalf: '右小腿围'
    };

    return fieldMap[field] || field;
  },

  // 检查重复ID
  checkDuplicateIds(groupedData) {
    let duplicateCount = 0;
    let hasDuplicates = false;
    
    // 获取现有的所有ID
    const existingIds = new Set();
    const allKeys = wx.getStorageInfoSync().keys;
    
    allKeys.forEach(key => {
      if (key.startsWith('dailyRecord_')) {
        try {
          const record = wx.getStorageSync(key);
          if (record) {
            // 收集食物ID
            if (record.foods) {
              record.foods.forEach(food => {
                if (food.id) existingIds.add(food.id);
              });
            }
            // 收集运动ID
            if (record.exercises) {
              record.exercises.forEach(exercise => {
                if (exercise.id) existingIds.add(exercise.id);
              });
            }
          }
        } catch (e) {
          console.warn('读取记录失败:', key);
        }
      }
    });
    
    // 检查导入数据的ID是否重复
    const checkRecords = (records) => {
      records.forEach(record => {
        if (record.id && existingIds.has(record.id)) {
          duplicateCount++;
          hasDuplicates = true;
        }
      });
    };
    
    checkRecords(groupedData.food || []);
    checkRecords(groupedData.exercise || []);
    
    return {
      hasDuplicates,
      duplicateCount,
      existingIds
    };
  },

  // 执行数据导入
  performImport(groupedData) {
    wx.showLoading({ title: '正在导入数据...' });
    
    try {
      let importCount = 0;
      
      // 导入食物记录
      if (groupedData.food.length > 0) {
        importCount += this.importFoodRecords(groupedData.food);
      }
      
      // 导入运动记录
      if (groupedData.exercise.length > 0) {
        importCount += this.importExerciseRecords(groupedData.exercise);
      }
      
      // 导入体重记录
      if (groupedData.weight.length > 0) {
        importCount += this.importWeightRecords(groupedData.weight);
      }
      
      // 导入身体维度记录
      if (groupedData.body.length > 0) {
        importCount += this.importBodyRecords(groupedData.body);
      }
      
      wx.hideLoading();
      
      wx.showModal({
        title: '导入完成',
        content: `成功导入 ${importCount} 条记录！\n\n数据已保存到本地存储。`,
        showCancel: false,
        success: () => {
          // 刷新当前页面数据
          this.refreshCurrentTab();
          this.initAllMealStats();
        }
      });
      
      console.log('✅ 数据导入完成，共导入', importCount, '条记录');
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 导入数据失败:', error);
      wx.showToast({
        title: '导入失败',
        icon: 'error'
      });
    }
  },

  // 导入食物记录
  importFoodRecords(foodRecords) {
    let count = 0;
    const recordsByDate = {};
    
    // 按日期分组
    foodRecords.forEach(record => {
      const date = record.date || record['日期'] || '';
      if (!date) return;
      
      if (!recordsByDate[date]) {
        recordsByDate[date] = [];
      }
      
      const foodRecord = {
        id: record.id && this.isValidId(record.id) ? record.id : this.generateFoodId(),
        name: record.name || record['名称'] || '',
        mealType: this.parseMealType(record.mealType || record['餐次'] || ''),
        amount: parseFloat((record.amount || record['重量'] || '').replace(/[^\d.]/g, '')) || 100,
        calories: parseFloat((record.calories || record['热量'] || '').replace(/[^\d.]/g, '')) || 0
      };
      
      if (foodRecord.name) {
        recordsByDate[date].push(foodRecord);
        count++;
      }
    });
    
    // 保存到对应日期的记录中
    Object.keys(recordsByDate).forEach(date => {
      try {
        const key = `dailyRecord_${date}`;
        let dailyRecord = wx.getStorageSync(key) || this.getDefaultDailyRecord();
        
        // 合并食物记录（基于ID去重）
        dailyRecord.foods = dailyRecord.foods || [];
        
        recordsByDate[date].forEach(newFood => {
          const existingIndex = dailyRecord.foods.findIndex(food => food.id === newFood.id);
          if (existingIndex >= 0) {
            // 替换现有记录
            dailyRecord.foods[existingIndex] = newFood;
            console.log('🔄 更新现有食物记录:', newFood.name, newFood.id);
          } else {
            // 添加新记录
            dailyRecord.foods.push(newFood);
            console.log('➕ 添加新食物记录:', newFood.name, newFood.id);
          }
        });
        
        // 重新计算总热量
        dailyRecord.totalCalories = dailyRecord.foods.reduce((sum, food) => sum + food.calories, 0);
        
        wx.setStorageSync(key, dailyRecord);
      } catch (e) {
        console.warn('保存食物记录失败:', date, e);
      }
    });
    
    return count;
  },

  // 导入运动记录
  importExerciseRecords(exerciseRecords) {
    let count = 0;
    const recordsByDate = {};
    
    // 按日期分组
    exerciseRecords.forEach(record => {
      const date = record.date || record['日期'] || '';
      if (!date) return;
      
      if (!recordsByDate[date]) {
        recordsByDate[date] = [];
      }
      
      const exerciseRecord = {
        id: record.id && this.isValidId(record.id) ? record.id : this.generateExerciseId(),
        name: record.name || record['名称'] || '',
        duration: parseFloat((record.duration || record['时长'] || '').replace(/[^\d.]/g, '')) || 0,
        caloriesBurned: parseFloat((record.calories || record['消耗热量'] || '').replace(/[^\d.]/g, '')) || 0,
        details: this.parseExerciseDetails(record.details || record['详情'] || '')
      };
      
      if (exerciseRecord.name) {
        recordsByDate[date].push(exerciseRecord);
        count++;
      }
    });
    
    // 保存到对应日期的记录中
    Object.keys(recordsByDate).forEach(date => {
      try {
        const key = `dailyRecord_${date}`;
        let dailyRecord = wx.getStorageSync(key) || this.getDefaultDailyRecord();
        
        // 合并运动记录（基于ID去重）
        dailyRecord.exercises = dailyRecord.exercises || [];
        
        recordsByDate[date].forEach(newExercise => {
          const existingIndex = dailyRecord.exercises.findIndex(exercise => exercise.id === newExercise.id);
          if (existingIndex >= 0) {
            // 替换现有记录
            dailyRecord.exercises[existingIndex] = newExercise;
            console.log('🔄 更新现有运动记录:', newExercise.name, newExercise.id);
          } else {
            // 添加新记录
            dailyRecord.exercises.push(newExercise);
            console.log('➕ 添加新运动记录:', newExercise.name, newExercise.id);
          }
        });
        
        // 重新计算总消耗
        dailyRecord.totalExerciseCalories = dailyRecord.exercises.reduce((sum, ex) => sum + ex.caloriesBurned, 0);
        
        wx.setStorageSync(key, dailyRecord);
      } catch (e) {
        console.warn('保存运动记录失败:', date, e);
      }
    });
    
    return count;
  },

  // 导入体重记录
  importWeightRecords(weightRecords) {
    let count = 0;
    
    weightRecords.forEach(record => {
      const date = record.date || record['日期'] || '';
      if (!date) return;
      
      try {
        const key = `dailyRecord_${date}`;
        let dailyRecord = wx.getStorageSync(key) || this.getDefaultDailyRecord();
        
        const weight = parseFloat((record.weight || record['体重'] || '').replace(/[^\d.]/g, ''));
        if (weight > 0) {
          dailyRecord.weight = weight;
          dailyRecord.bmi = record.bmi || record['BMI'] || '';
          dailyRecord.bodyFat = parseFloat((record.bodyFat || record['体脂率'] || '').replace(/[^\d.]/g, '')) || undefined;
          dailyRecord.muscleMass = parseFloat((record.muscleMass || record['肌肉量'] || '').replace(/[^\d.]/g, '')) || undefined;
          
          wx.setStorageSync(key, dailyRecord);
          count++;
        }
      } catch (e) {
        console.warn('保存体重记录失败:', date, e);
      }
    });
    
    return count;
  },

  // 导入身体维度记录
  importBodyRecords(bodyRecords) {
    let count = 0;
    
    bodyRecords.forEach(record => {
      const date = record.date || record['日期'] || '';
      if (!date) return;
      
      try {
        const key = `dailyRecord_${date}`;
        let dailyRecord = wx.getStorageSync(key) || this.getDefaultDailyRecord();
        
        const measurements = {};
        
        // 解析各个维度数据
        ['waist', 'leftArm', 'rightArm', 'leftThigh', 'rightThigh', 'leftCalf', 'rightCalf'].forEach(part => {
          const value = parseFloat((record[part] || record[this.getChineseName(part)] || '').replace(/[^\d.]/g, ''));
          if (value > 0) {
            measurements[part] = value;
          }
        });
        
        if (Object.keys(measurements).length > 0) {
          dailyRecord.bodyMeasurements = dailyRecord.bodyMeasurements || {};
          Object.assign(dailyRecord.bodyMeasurements, measurements);
          
          wx.setStorageSync(key, dailyRecord);
          count++;
        }
      } catch (e) {
        console.warn('保存身体维度记录失败:', date, e);
      }
    });
    
    return count;
  },

  // 解析餐次类型
  parseMealType(mealTypeStr) {
    const mealMap = {
      '早餐': 'breakfast',
      '午餐': 'lunch', 
      '晚餐': 'dinner',
      '零食': 'snack',
      'breakfast': 'breakfast',
      'lunch': 'lunch',
      'dinner': 'dinner',
      'snack': 'snack'
    };
    
    return mealMap[mealTypeStr] || 'breakfast';
  },

  // 解析运动详情
  parseExerciseDetails(detailsStr) {
    if (!detailsStr) return {};
    
    const details = {};
    try {
      // 尝试解析键值对格式
      const pairs = detailsStr.split(';');
      pairs.forEach(pair => {
        const [key, value] = pair.split(':').map(s => s.trim());
        if (key && value) {
          details[key] = value;
        }
      });
    } catch (e) {
      console.warn('解析运动详情失败:', detailsStr);
    }
    
    return details;
  },

  // 获取身体部位的中文名称
  getChineseName(part) {
    const nameMap = {
      waist: '腰围',
      leftArm: '左臂围',
      rightArm: '右臂围', 
      leftThigh: '左腿围',
      rightThigh: '右腿围',
      leftCalf: '左小腿围',
      rightCalf: '右小腿围'
    };
    
    return nameMap[part] || part;
  },

  // 获取默认的每日记录结构
  getDefaultDailyRecord() {
    return {
      date: new Date().toISOString().split('T')[0],
      foods: [],
      exercises: [],
      waterIntake: 0,
      weight: null,
      bodyMeasurements: {},
      totalCalories: 0,
      totalExerciseCalories: 0,
      notes: ''
    };
  },

  // 重置设置
  onResetSettings() {
    wx.showModal({
      title: '重置设置',
      content: '此操作将重置用户设置，但保留所有记录数据。您需要重新录入基础信息。',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync('userProfile');
            wx.removeStorageSync('healthMetrics');
            wx.removeStorageSync('calorieNeeds');
            wx.removeStorageSync('settings');
            
            wx.showToast({
              title: '重置成功',
              icon: 'success'
            });
            
            // 重新初始化
            setTimeout(() => {
              this.initApp();
            }, 1000);
            
          } catch (error) {
            console.error('❌ 重置设置失败:', error);
            wx.showToast({
              title: '重置失败',
              icon: 'error'
            });
          }
        }
      }
    });
  },

  // 清空所有数据
  onDeleteAllData() {
    wx.showModal({
      title: '清空所有数据',
      content: '警告：此操作将永久删除您的所有用户数据和记录，并关闭模拟数据模式，无法恢复。清空后您可以输入真实的个人档案数据。请确认您真的要执行此操作。',
      confirmText: '确认清空',
      confirmColor: '#FF5252',
      success: (res) => {
        if (res.confirm) {
          try {
            // 删除所有相关数据
            const allKeys = wx.getStorageInfoSync().keys;
            allKeys.forEach(key => {
              if (key.startsWith('dailyRecord_') || 
                  key === 'userProfile' || 
                  key === 'healthMetrics' || 
                  key === 'calorieNeeds' ||
                  key === 'settings' ||
                  key === 'mockDataGuideShown') {
                wx.removeStorageSync(key);
              }
            });
            
            // 禁用Mock数据
            const reportMockData = require('./data/report-mock-data.js');
            reportMockData.enableMockData = false;
            
            // 更新当前状态
            this.setData({ 
              isMockDataMode: false,
              showMockDataGuide: false,
              activeTab: 3, // 跳转到档案页面
              profileStep: 'form' // 重置为表单步骤
            });
            
            wx.showModal({
              title: '数据清空成功',
              content: '模拟数据已关闭，现在您可以输入真实的个人信息来创建您的健康档案。准确的身体数据是科学管理的基础。',
              showCancel: false,
              confirmText: '开始填写',
              success: () => {
                // 重新初始化
                setTimeout(() => {
                  this.initApp();
                }, 500);
              }
            });
            
          } catch (error) {
            console.error('❌ 清空数据失败:', error);
            wx.showToast({
              title: '清空失败',
              icon: 'error'
            });
          }
        }
      }
    });
  },

  // 意见反馈
  onFeedback() {
    wx.showModal({
      title: '意见反馈',
      content: '感谢您的宝贵意见！请通过以下方式联系我们：\n\n邮箱：feedback@example.com\n微信：healthapp2024',
      showCancel: false
    });
  },

  // === 工具方法 ===
  
  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 保存每日记录
  saveDailyRecord() {
    try {
      const { currentDate, dailyRecord } = this.data;
      const recordKey = `dailyRecord_${currentDate}`;
      wx.setStorageSync(recordKey, dailyRecord);
      console.log(`💾 ${currentDate} 每日记录保存成功`);
    } catch (error) {
      console.error(`❌ 每日记录保存失败:`, error);
    }
  },

  // 保存数据
  saveData(key, data) {
    try {
      wx.setStorageSync(key, data);
      console.log(`💾 ${key} 保存成功`);
    } catch (error) {
      console.error(`❌ ${key} 保存失败:`, error);
    }
  },

  // 更新图表
  updateChart() {
    console.log('📊 开始更新图表');
    this.generateReportChartData();
    
    // 延迟绘制，确保canvas已渲染
    setTimeout(() => {
      console.log('📊 开始绘制图表');
      
      // 检查当前是否在报告页面
      if (this.data.activeTab === 1) {
        this.drawChart('lineChart');
        this.drawMultiChart('multiLineChart');
        console.log('📊 图表绘制完成');
      } else {
        console.log('📊 当前不在报告页面，跳过绘制');
      }
    }, 100);
  },
  
  // 生成报告图表数据
  generateReportChartData() {
    const { selectedTimeRange, customDateRange } = this.data;
    
    // 检查是否使用mock数据
    const reportMockData = require('./data/report-mock-data.js');
    
    if (reportMockData.enableMockData) {
      console.log('📈 使用Mock数据生成图表数据');
      this.generateMockChartData(reportMockData);
      return;
    }
    
    console.log('📈 使用真实数据生成图表数据');
    let days;
    if (selectedTimeRange === 'custom' && customDateRange) {
      const start = new Date(customDateRange.start);
      const end = new Date(customDateRange.end);
      days = Math.ceil((end - start) / (24 * 60 * 60 * 1000)) + 1;
    } else {
      days = selectedTimeRange === '7d' ? 7 : selectedTimeRange === '30d' ? 30 : 90;
    }
    
    const chartData = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = this.formatDate(date);
      
      try {
        const record = wx.getStorageSync(`dailyRecord_${dateStr}`);
        const measurements = wx.getStorageSync(`measurements_${dateStr}`);
        
        if (record || measurements) {
          chartData.push({
            date: dateStr,
            displayDate: `${date.getMonth() + 1}-${date.getDate()}`,
            weight: record?.weight || 0,
            calories: record?.totalCalories || 0,
            exercise: record?.totalExerciseCalories || 0,
            // 身体维度数据
            waist: measurements?.waist || 0,
            leftArm: measurements?.leftArm || 0,
            rightArm: measurements?.rightArm || 0,
            leftThigh: measurements?.leftThigh || 0,
            rightThigh: measurements?.rightThigh || 0,
            leftCalf: measurements?.leftCalf || 0,
            rightCalf: measurements?.rightCalf || 0
          });
        } else {
          // 如果没有记录，使用默认值
          chartData.push({
            date: dateStr,
            displayDate: `${date.getMonth() + 1}-${date.getDate()}`,
            weight: 0,
            calories: 0,
            exercise: 0,
            // 身体维度默认值
            waist: 0,
            leftArm: 0,
            rightArm: 0,
            leftThigh: 0,
            rightThigh: 0,
            leftCalf: 0,
            rightCalf: 0
          });
        }
      } catch (e) {
        console.warn('读取图表数据失败:', dateStr);
        chartData.push({
          date: dateStr,
          displayDate: `${date.getMonth() + 1}-${date.getDate()}`,
          weight: 0,
          calories: 0,
          exercise: 0,
          // 身体维度默认值
          waist: 0,
          leftArm: 0,
          rightArm: 0,
          leftThigh: 0,
          rightThigh: 0,
          leftCalf: 0,
          rightCalf: 0
        });
      }
    }
    this.setData({ chartData });
  },

  // 使用Mock数据生成图表数据
  generateMockChartData(mockData) {
    const { selectedTimeRange, customDateRange } = this.data;
    
    let days;
    if (selectedTimeRange === 'custom' && customDateRange) {
      const start = new Date(customDateRange.start);
      const end = new Date(customDateRange.end);
      days = Math.ceil((end - start) / (24 * 60 * 60 * 1000)) + 1;
    } else {
      days = selectedTimeRange === '7d' ? 7 : selectedTimeRange === '30d' ? 30 : 90;
    }
    
    // 从mock历史数据中获取对应天数的数据
    const historyData = mockData.mockHistoryData.slice(-days);
    
    const chartData = historyData.map(record => {
      const date = new Date(record.date);
      return {
        date: record.date,
        displayDate: `${date.getMonth() + 1}-${date.getDate()}`,
        weight: record.weight,
        calories: record.calories,
        exercise: record.exercise,
        bmi: record.bmi,
        bodyFat: record.bodyFat,
        steps: record.steps,
        water: record.water,
        sleep: record.sleep,
        // 身体维度数据
        waist: record.waist || 0,
        leftArm: record.leftArm || 0,
        rightArm: record.rightArm || 0,
        leftThigh: record.leftThigh || 0,
        rightThigh: record.rightThigh || 0,
        leftCalf: record.leftCalf || 0,
        rightCalf: record.rightCalf || 0
      };
    });
    
    this.setData({ chartData });
    
    console.log('📈 Mock图表数据生成完成:', {
      数据点数: chartData.length,
      时间范围: days + '天',
      第一天: chartData[0]?.date,
      最后一天: chartData[chartData.length - 1]?.date,
      身体维度样本: {
        腰围: chartData[0]?.waist,
        左手臂: chartData[0]?.leftArm,
        右手臂: chartData[0]?.rightArm,
        左大腿: chartData[0]?.leftThigh,
        右大腿: chartData[0]?.rightThigh,
        左小腿: chartData[0]?.leftCalf,
        右小腿: chartData[0]?.rightCalf
      }
    });
  },
  
  // 绘制单线图表
  drawChart(canvasId) {
    const { chartData, selectedChartType, visibleLines } = this.data;

    console.log('📈 绘制单线图表:', { 
      chartData: chartData ? `${chartData.length} 个数据点` : '无数据', 
      selectedChartType, 
      visibleLines,
      第一个数据点: chartData && chartData[0] ? chartData[0] : '无'
    });
    console.log("drawChar数据查看",!chartData ,!visibleLines[selectedChartType],!chartData || !visibleLines[selectedChartType])
    if (!chartData || !visibleLines[selectedChartType]) return;
    
    const query = wx.createSelectorQuery().in(this);
    query.select(`#${canvasId}`).fields({ node: true, size: true }).exec((res) => {
      console.log("drawChar数据查看res",res)
      if (!res[0]) return;
      
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getWindowInfo().pixelRatio;
      
      canvas.width = res[0].width * dpr;
      canvas.height = res[0].height * dpr;
      ctx.scale(dpr, dpr);
      
      // 清空画布
      ctx.clearRect(0, 0, res[0].width, res[0].height);
      
      // 绘制网格并获取边距信息（使用完整版本）
      const margins = this.drawCompleteGrid(ctx, res[0].width, res[0].height);
      
      // 根据图表类型绘制对应的线条
      if (selectedChartType === 'arms') {
        // 手臂围度 - 绘制左右两条线（改进颜色对比度）
        if (visibleLines.leftArm) this.drawLine(ctx, chartData, 'leftArm', res[0].width, res[0].height, '#FF6B35', margins);
        if (visibleLines.rightArm) this.drawLine(ctx, chartData, 'rightArm', res[0].width, res[0].height, '#1976D2', margins);
      } else if (selectedChartType === 'thighs') {
        // 大腿围度 - 绘制左右两条线（改进颜色对比度）
        if (visibleLines.leftThigh) this.drawLine(ctx, chartData, 'leftThigh', res[0].width, res[0].height, '#7B1FA2', margins);
        if (visibleLines.rightThigh) this.drawLine(ctx, chartData, 'rightThigh', res[0].width, res[0].height, '#388E3C', margins);
      } else if (selectedChartType === 'calves') {
        // 小腿围度 - 绘制左右两条线（改进颜色对比度）
        if (visibleLines.leftCalf) this.drawLine(ctx, chartData, 'leftCalf', res[0].width, res[0].height, '#00ACC1', margins);
        if (visibleLines.rightCalf) this.drawLine(ctx, chartData, 'rightCalf', res[0].width, res[0].height, '#D32F2F', margins);
      } else {
        // 单线图表 - 绘制选中的线条
        this.drawLine(ctx, chartData, selectedChartType, res[0].width, res[0].height, null, margins);
      }
      
      // 在线条绘制完成后添加标题和标签
      this.drawChartTitlesAndLabels(ctx, res[0].width, res[0].height, margins.leftMargin);
    });
  },
  
  // 绘制多线图表
  drawMultiChart(canvasId) {
    const { chartData, visibleLines } = this.data;
    
    console.log('📊 绘制多线图表:', { 
      chartData: chartData ? `${chartData.length} 个数据点` : '无数据', 
      visibleLines,
      第一个数据点: chartData && chartData[0] ? chartData[0] : '无'
    });
    
    if (!chartData) return;
    
    const query = wx.createSelectorQuery().in(this);
    query.select(`#${canvasId}`).fields({ node: true, size: true }).exec((res) => {
      if (!res[0]) return;
      
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getWindowInfo().pixelRatio;
      
      canvas.width = res[0].width * dpr;
      canvas.height = res[0].height * dpr;
      ctx.scale(dpr, dpr);
      
      // 清空画布
      ctx.clearRect(0, 0, res[0].width, res[0].height);
      
      // 绘制网格并获取边距信息（使用完整版本）
      const margins = this.drawCompleteGrid(ctx, res[0].width, res[0].height);
      
      // 基础数据线条
      if (visibleLines.weight) this.drawLine(ctx, chartData, 'weight', res[0].width, res[0].height, '#2196F3', margins);
      if (visibleLines.calories) this.drawLine(ctx, chartData, 'calories', res[0].width, res[0].height, '#4CAF50', margins);
      if (visibleLines.exercise) this.drawLine(ctx, chartData, 'exercise', res[0].width, res[0].height, '#FF5252', margins);
      
      // 身体维度线条（改进颜色对比度）
      if (visibleLines.waist) this.drawLine(ctx, chartData, 'waist', res[0].width, res[0].height, '#9C27B0', margins);
      if (visibleLines.leftArm) this.drawLine(ctx, chartData, 'leftArm', res[0].width, res[0].height, '#FF6B35', margins);
      if (visibleLines.rightArm) this.drawLine(ctx, chartData, 'rightArm', res[0].width, res[0].height, '#1976D2', margins);
      if (visibleLines.leftThigh) this.drawLine(ctx, chartData, 'leftThigh', res[0].width, res[0].height, '#7B1FA2', margins);
      if (visibleLines.rightThigh) this.drawLine(ctx, chartData, 'rightThigh', res[0].width, res[0].height, '#388E3C', margins);
      if (visibleLines.leftCalf) this.drawLine(ctx, chartData, 'leftCalf', res[0].width, res[0].height, '#00ACC1', margins);
      if (visibleLines.rightCalf) this.drawLine(ctx, chartData, 'rightCalf', res[0].width, res[0].height, '#D32F2F', margins);
      
      // 在线条绘制完成后添加标题和标签
      this.drawChartTitlesAndLabels(ctx, res[0].width, res[0].height, margins.leftMargin);
    });
  },
  
  // 绘制网格和坐标轴（完整版本，包含轴值和标签）
  drawCompleteGrid(ctx, width, height) {
    const { chartData, selectedChartType } = this.data;
    if (!chartData || chartData.length === 0) return;
    
    // 设置网格样式
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    
    // 计算数值范围用于Y轴标签
    let values = [];
    if (selectedChartType === 'arms') {
      // 手臂围度 - 考虑左右两个数据源
      values = chartData.flatMap(d => [d.leftArm, d.rightArm]).filter(v => v > 0);
    } else if (selectedChartType === 'thighs') {
      // 大腿围度 - 考虑左右两个数据源
      values = chartData.flatMap(d => [d.leftThigh, d.rightThigh]).filter(v => v > 0);
    } else if (selectedChartType === 'calves') {
      // 小腿围度 - 考虑左右两个数据源
      values = chartData.flatMap(d => [d.leftCalf, d.rightCalf]).filter(v => v > 0);
    } else {
      // 单一数据源
      values = chartData.map(d => d[selectedChartType]).filter(v => v > 0);
    }
    
    if (values.length === 0) {
      // 如果没有有效数据，使用默认范围
      values = [0, 100];
    }
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    
    // 绘制横线和Y轴标签
    ctx.fillStyle = '#666';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    
    // 计算Y轴标签所需的最大宽度
    let maxLabelWidth = 0;
    const labels = [];
    for (let i = 0; i <= 4; i++) {
      const value = max - (range * i / 4);
      let label = '';
      if (selectedChartType === 'weight') {
        label = value.toFixed(1) + 'kg';
      } else if (selectedChartType === 'calories') {
        label = Math.round(value) + '卡';
      } else if (selectedChartType === 'exercise') {
        label = Math.round(value) + '卡';
      } else if (['waist', 'arms', 'thighs', 'calves', 'leftArm', 'rightArm', 'leftThigh', 'rightThigh', 'leftCalf', 'rightCalf'].includes(selectedChartType)) {
        // 身体维度类型 - 显示厘米
        label = value.toFixed(1) + 'cm';
      } else {
        // 默认显示数值
        label = value.toFixed(1);
      }
      labels.push(label);
      const labelWidth = ctx.measureText(label).width;
      maxLabelWidth = Math.max(maxLabelWidth, labelWidth);
    }
    
    // 根据标签宽度动态调整左边距，给Y轴标签更多空间
    const leftMargin = Math.max(80, maxLabelWidth + 35); // 增加最小边距
    
    // 调整顶部和底部边距以避免重叠，适配新的标题位置
    const topMargin = 40; // 从60减少到40，因为标题向上移动了
    const bottomMargin = 40; // 从60减少到40，给X轴标签适当空间
    
    for (let i = 0; i <= 4; i++) {
      const y = topMargin + (height - topMargin - bottomMargin) * (i / 4);
      
      // 绘制横线
      ctx.beginPath();
      ctx.moveTo(leftMargin, y);
      ctx.lineTo(width - 20, y);
      ctx.stroke();
      
      // Y轴标签
      ctx.fillText(labels[i], leftMargin - 10, y);
    }
    
    // 绘制竖线（适当减少数量）
    const stepX = (width - leftMargin - 20) / (chartData.length - 1);
    const showEvery = Math.max(1, Math.floor(chartData.length / 5)); // 最多显示5条竖线
    
    for (let i = 0; i < chartData.length; i += showEvery) {
      const x = leftMargin + i * stepX;
      ctx.beginPath();
      ctx.moveTo(x, topMargin);
      ctx.lineTo(x, height - bottomMargin);
      ctx.stroke();
    }
    
    // X轴日期标签（只显示开始和结束日期）
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    
    // 开始日期
    if (chartData.length > 0) {
      const startDate = new Date(chartData[0].date);
      const startLabel = `${startDate.getMonth() + 1}/${startDate.getDate()}`;
      ctx.fillText(startLabel, leftMargin, height - bottomMargin + 15);
    }
    
    // 结束日期
    if (chartData.length > 1) {
      const endDate = new Date(chartData[chartData.length - 1].date);
      const endLabel = `${endDate.getMonth() + 1}/${endDate.getDate()}`;
      ctx.fillText(endLabel, width - 20, height - bottomMargin + 15);
    }
    
    // 不在这里绘制标题，由单独的函数处理
    
    // 返回计算的边距供其他方法使用（使用正确的属性名）
    return { 
      left: leftMargin, 
      right: 20, 
      top: topMargin, 
      bottom: bottomMargin,
      leftMargin, // 保留原有属性名以保持兼容性
      stepX, 
      topMargin, 
      bottomMargin 
    };
  },

  // 绘制图表标题和轴标签
  drawChartTitlesAndLabels(ctx, width, height, leftMargin) {
    const { selectedChartType } = this.data;
    
    // 保存当前状态
    ctx.save();
    
    // 获取图表信息
    const chartInfo = this.getChartInfo(selectedChartType);
    
    // 绘制图表标题（顶部居中，向上移动避免重叠）
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(chartInfo.title, width / 2, 5); // 进一步向上到5，避免与图表重叠
    
    // 绘制Y轴标签（左侧垂直，进一步左移避免重叠）
    ctx.save();
    ctx.translate(15, height / 2); // 从25调整到15，进一步左移
    ctx.rotate(-Math.PI / 2);
    ctx.font = '12px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#666';
    ctx.fillText(chartInfo.yLabel, 0, 0);
    ctx.restore();
    
    // 绘制X轴标签（底部居中，增加下边距）
    ctx.font = '12px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#666';
    ctx.fillText(chartInfo.xLabel, width / 2, height - 10); // 从25调整到10，向下移动
    
    // 绘制时间范围（右上角，调整位置避免与标题重叠）
    const timeRange = this.getCurrentTimeRangeForChart();
    ctx.font = '10px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#999';
    ctx.fillText(timeRange, width - 15, 30); // 从55调整到30，避免与标题重叠
    
    // 恢复状态
    ctx.restore();
  },

  // 获取当前图表的时间范围
  getCurrentTimeRangeForChart() {
    const { chartData, chartDateRange } = this.data;
    
    if (chartDateRange && chartDateRange.start && chartDateRange.end) {
      const startDate = chartDateRange.start.split('T')[0];
      const endDate = chartDateRange.end.split('T')[0];
      
      if (startDate === endDate) {
        return startDate;
      } else {
        // 简化显示：只显示月日
        const start = new Date(startDate);
        const end = new Date(endDate);
        return `${start.getMonth() + 1}/${start.getDate()} - ${end.getMonth() + 1}/${end.getDate()}`;
      }
    }
    
    if (chartData && chartData.length > 0) {
      const firstDate = new Date(chartData[0].date);
      const lastDate = new Date(chartData[chartData.length - 1].date);
      
      if (chartData.length === 1) {
        return `${firstDate.getMonth() + 1}/${firstDate.getDate()}`;
      } else {
        return `${firstDate.getMonth() + 1}/${firstDate.getDate()} - ${lastDate.getMonth() + 1}/${lastDate.getDate()}`;
      }
    }
    
    // 默认显示当前日期
    const today = new Date();
    return `${today.getMonth() + 1}/${today.getDate()}`;
  },
  
  // 绘制线条
  drawLine(ctx, data, type, width, height, color, margins) {
    if (!data || data.length === 0) return;
    
    const colors = {
      weight: '#2196F3',
      calories: '#4CAF50', 
      exercise: '#FF5252'
    };
    
    ctx.strokeStyle = color || colors[type];
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // 计算数值范围
    const values = data.map(d => d[type]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    
    // 使用动态边距或默认值
    const leftMargin = margins?.leftMargin || 80;
    const stepX = margins?.stepX || ((width - leftMargin - 20) / (data.length - 1));
    const topMargin = margins?.topMargin || 60;
    const bottomMargin = margins?.bottomMargin || 60;
    const chartHeight = height - topMargin - bottomMargin;
    
    ctx.beginPath();
    data.forEach((point, index) => {
      const x = leftMargin + index * stepX;
      const y = topMargin + chartHeight - ((point[type] - min) / range) * chartHeight;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();
    
    // 绘制数据点
    ctx.fillStyle = color || colors[type];
    data.forEach((point, index) => {
      const x = leftMargin + index * stepX;
      const y = topMargin + chartHeight - ((point[type] - min) / range) * chartHeight;
      
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fill();
    });
  },
  
  // 图表触摸事件
  onChartTouchStart(e) {
    this.handleChartTouch(e, 'lineChart');
  },
  
  onChartTouchMove(e) {
    // 处理图表触摸移动
  },
  
  onChartTouchEnd(e) {
    // 处理图表触摸结束
  },
  
  onMultiChartTouchStart(e) {
    this.handleChartTouch(e, 'multiLineChart');
  },
  
  onMultiChartTouchMove(e) {
    // 处理多线图表触摸移动
  },
  
  onMultiChartTouchEnd(e) {
    // 处理多线图表触摸结束
  },

  // 保存图表到相册
  saveChart(e) {
    const { chart } = e.currentTarget.dataset;
    const { selectedTheme } = this.data;
    const canvasId = chart === 'multi' ? 'multiLineChart' : 'lineChart';
    
    // 如果已选择主题，直接保存；否则显示主题选择器
    if (selectedTheme) {
      wx.showLoading({ title: '正在生成图表...' });
      
      setTimeout(() => {
        this.generateChartImageWithTheme(canvasId, selectedTheme);
      }, 100);
    } else {
      // 显示主题选择器
      this.setData({
        showThemeModal: true,
        selectedChart: chart
      });
    }
  },

  // 显示主题选择器
  showThemeSelector(e) {
    const { chart } = e.currentTarget.dataset;
    this.setData({
      showThemeModal: true,
      selectedChart: chart
    });
  },

  // 关闭主题选择器
  closeThemeModal() {
    this.setData({
      showThemeModal: false
    });
  },

  // 选择主题
  selectTheme(e) {
    const { theme } = e.currentTarget.dataset;
    const { selectedChart } = this.data;
    
    this.setData({
      selectedTheme: theme,
      showThemeModal: false
    });
    
    wx.showLoading({ title: '正在生成图表...' });
    
    // 直接开始导出
    const canvasId = selectedChart === 'multi' ? 'multiLineChart' : 'lineChart';
    setTimeout(() => {
      this.generateChartImageWithTheme(canvasId, theme);
    }, 100);
  },

  // 生成带主题的图表图像
  generateChartImageWithTheme(canvasId, theme) {
    try {
      const query = wx.createSelectorQuery();
      query.select(`#${canvasId}`)
        .fields({ node: true, size: true })
        .exec((res) => {
          if (res[0] && res[0].node) {
            this.processChartCanvasWithTheme(res[0].node, canvasId, theme);
          } else {
            throw new Error('无法获取图表画布');
          }
        });
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 获取图表数据失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
  },

  // 处理带主题的图表画布
  processChartCanvasWithTheme(canvas, canvasId, theme) {
    try {
      const ctx = canvas.getContext('2d');
      const { chartData, selectedChartType, visibleLines } = this.data;
      
      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 设置背景色
      if (theme === 'dark') {
        ctx.fillStyle = '#2d2d2d';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      if (chartData && chartData.length > 0) {
        // 获取画布尺寸
        const dpr = wx.getWindowInfo().pixelRatio;
        const width = canvas.width / dpr;
        const height = canvas.height / dpr;
        
        // 绘制网格（根据主题调整颜色）
        const margins = this.drawGridWithTheme(ctx, width, height, theme);
        
        // 绘制数据线条
        if (canvasId === 'multiLineChart') {
          // 多线图表
          if (visibleLines.weight) this.drawLineWithTheme(ctx, chartData, 'weight', width, height, '#2196F3', margins, theme);
          if (visibleLines.calories) this.drawLineWithTheme(ctx, chartData, 'calories', width, height, '#4CAF50', margins, theme);
          if (visibleLines.exercise) this.drawLineWithTheme(ctx, chartData, 'exercise', width, height, '#FF5252', margins, theme);
        } else {
          // 单线图表
          const lineColor = this.getChartLineColor(selectedChartType, theme);
          this.drawLineWithTheme(ctx, chartData, selectedChartType, width, height, lineColor, margins, theme);
        }
      }
      
      // 添加标题和标签（根据主题调整颜色）
      this.addChartLabelsWithTheme(canvas, canvasId, theme);
      
      // 生成并保存图像
      const tempCanvas = wx.createOffscreenCanvas({
        type: '2d',
        width: canvas.width,
        height: canvas.height
      });
      
      const tempCtx = tempCanvas.getContext('2d');
      tempCtx.drawImage(canvas, 0, 0);
      
      setTimeout(() => {
        try {
          const base64 = tempCanvas.toDataURL('image/jpeg', 0.9);
          if (base64) {
            this.saveImageToPhotos(base64, canvasId);
          } else {
            throw new Error('图表生成失败');
          }
        } catch (error) {
          wx.hideLoading();
          console.error('❌ 图表编码失败:', error);
          wx.showToast({
            title: '图表生成失败',
            icon: 'error'
          });
        }
      }, 50);
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 处理图表画布失败:', error);
      wx.showToast({
        title: '图表处理失败',
        icon: 'error'
      });
    }
  },

  // 生成图表图像
  generateChartImage(canvasId) {
    try {
      // 获取 canvas 上下文
      const query = wx.createSelectorQuery();
      query.select(`#${canvasId}`)
        .fields({ node: true, size: true })
        .exec((res) => {
          if (res[0] && res[0].node) {
            this.processChartCanvas(res[0].node, canvasId);
          } else {
            throw new Error('无法获取图表画布');
          }
        });
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 获取图表数据失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
  },

  // 处理图表画布
  processChartCanvas(canvas, canvasId) {
    try {
      const ctx = canvas.getContext('2d');
      const { chartData, selectedChartType, visibleLines } = this.data;
      
      // 清空画布并重新绘制
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 设置白色背景
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      if (chartData && chartData.length > 0) {
        // 获取画布尺寸
        const dpr = wx.getWindowInfo().pixelRatio;
        const width = canvas.width / dpr;
        const height = canvas.height / dpr;
        
        // 重新绘制整个图表（确保正确的绘制顺序）
        if (canvasId === 'multiLineChart') {
          // 多线图表
          const margins = this.drawGrid(ctx, width, height);
          
          // 绘制所有可见的线条
          if (visibleLines.weight) this.drawLine(ctx, chartData, 'weight', width, height, '#2196F3', margins);
          if (visibleLines.calories) this.drawLine(ctx, chartData, 'calories', width, height, '#4CAF50', margins);
          if (visibleLines.exercise) this.drawLine(ctx, chartData, 'exercise', width, height, '#FF5252', margins);
          if (visibleLines.waist) this.drawLine(ctx, chartData, 'waist', width, height, '#9C27B0', margins);
          if (visibleLines.leftArm) this.drawLine(ctx, chartData, 'leftArm', width, height, '#FF9800', margins);
          if (visibleLines.rightArm) this.drawLine(ctx, chartData, 'rightArm', width, height, '#FFC107', margins);
          if (visibleLines.leftThigh) this.drawLine(ctx, chartData, 'leftThigh', width, height, '#607D8B', margins);
          if (visibleLines.rightThigh) this.drawLine(ctx, chartData, 'rightThigh', width, height, '#795548', margins);
          if (visibleLines.leftCalf) this.drawLine(ctx, chartData, 'leftCalf', width, height, '#00BCD4', margins);
          if (visibleLines.rightCalf) this.drawLine(ctx, chartData, 'rightCalf', width, height, '#009688', margins);
        } else {
          // 单线图表
          if (visibleLines[selectedChartType]) {
            const margins = this.drawGrid(ctx, width, height);
            
            if (selectedChartType === 'arms') {
              if (visibleLines.leftArm) this.drawLine(ctx, chartData, 'leftArm', width, height, '#FF9800', margins);
              if (visibleLines.rightArm) this.drawLine(ctx, chartData, 'rightArm', width, height, '#FFC107', margins);
            } else if (selectedChartType === 'thighs') {
              if (visibleLines.leftThigh) this.drawLine(ctx, chartData, 'leftThigh', width, height, '#607D8B', margins);
              if (visibleLines.rightThigh) this.drawLine(ctx, chartData, 'rightThigh', width, height, '#795548', margins);
            } else if (selectedChartType === 'calves') {
              if (visibleLines.leftCalf) this.drawLine(ctx, chartData, 'leftCalf', width, height, '#00BCD4', margins);
              if (visibleLines.rightCalf) this.drawLine(ctx, chartData, 'rightCalf', width, height, '#009688', margins);
            } else {
              // 单线图表
              this.drawLine(ctx, chartData, selectedChartType, width, height, null, margins);
            }
          }
        }
      }
      
      // 最后添加标题和轴标签（确保在线条之后绘制）
      this.addChartLabels(canvas, canvasId);
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 处理图表画布失败:', error);
      wx.showToast({
        title: '图表处理失败',
        icon: 'error'
      });
    }
  },

  // 保存图像到相册
  saveImageToPhotos(base64, canvasId) {
    try {
      const filePath = `${wx.env.USER_DATA_PATH}/${canvasId}.jpg`;
      wx.getFileSystemManager().writeFile({
        filePath,
        data: base64,
        encoding: 'base64',
        success: () => {
          wx.saveImageToPhotosAlbum({
            filePath,
            success: () => {
              wx.hideLoading();
              wx.showToast({
                title: '保存成功',
                icon: 'success'
              });
            },
            fail: (error) => {
              wx.hideLoading();
              console.error('❌ 保存图像失败:', error);
              wx.showToast({
                title: '保存失败',
                icon: 'error'
              });
            }
          });
        },
        fail: (error) => {
          wx.hideLoading();
          console.error('❌ 写入文件失败:', error);
          wx.showToast({
            title: '保存失败',
            icon: 'error'
          });
        }
      });
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 保存图像失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
  },

  // 绘制网格
  drawGrid(ctx, width, height) {
    const margins = {
      top: 20,
      bottom: 20,
      left: 40,
      right: 20
    };
    
    const gridColor = '#e0e0e0';
    const gridLineWidth = 1;
    const gridLineDash = [4, 4];
    
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = gridLineWidth;
    ctx.setLineDash(gridLineDash);
    
    // 绘制垂直网格线
    const numVerticalLines = 10;
    const verticalSpacing = (width - margins.left - margins.right) / numVerticalLines;
    for (let i = 1; i < numVerticalLines; i++) {
      const x = margins.left + i * verticalSpacing;
      ctx.beginPath();
      ctx.moveTo(x, margins.top);
      ctx.lineTo(x, height - margins.bottom);
      ctx.stroke();
    }
    
    // 绘制水平网格线
    const numHorizontalLines = 5;
    const horizontalSpacing = (height - margins.top - margins.bottom) / numHorizontalLines;
    for (let i = 1; i < numHorizontalLines; i++) {
      const y = margins.top + i * horizontalSpacing;
      ctx.beginPath();
      ctx.moveTo(margins.left, y);
      ctx.lineTo(width - margins.right, y);
      ctx.stroke();
    }
    
    return margins;
  },

  // 绘制网格（带主题）
  drawGridWithTheme(ctx, width, height, theme) {
    const margins = {
      top: 20,
      bottom: 20,
      left: 40,
      right: 20
    };
    
    const gridColor = theme === 'dark' ? '#424242' : '#e0e0e0';
    const gridLineWidth = 1;
    const gridLineDash = [4, 4];
    
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = gridLineWidth;
    ctx.setLineDash(gridLineDash);
    
    // 绘制垂直网格线
    const numVerticalLines = 10;
    const verticalSpacing = (width - margins.left - margins.right) / numVerticalLines;
    for (let i = 1; i < numVerticalLines; i++) {
      const x = margins.left + i * verticalSpacing;
      ctx.beginPath();
      ctx.moveTo(x, margins.top);
      ctx.lineTo(x, height - margins.bottom);
      ctx.stroke();
    }
    
    // 绘制水平网格线
    const numHorizontalLines = 5;
    const horizontalSpacing = (height - margins.top - margins.bottom) / numHorizontalLines;
    for (let i = 1; i < numHorizontalLines; i++) {
      const y = margins.top + i * horizontalSpacing;
      ctx.beginPath();
      ctx.moveTo(margins.left, y);
      ctx.lineTo(width - margins.right, y);
      ctx.stroke();
    }
    
    return margins;
  },

  // 绘制线条
  drawLine(ctx, chartData, dataType, width, height, color, margins) {
    if (!chartData || chartData.length === 0) {
      console.warn(`⚠️ drawLine: 无效的图表数据`);
      return;
    }
    
    const dataPoints = chartData.map(item => item[dataType]).filter(v => v != null && v > 0);
    
    if (dataPoints.length === 0) {
      console.warn(`⚠️ drawLine: 没有有效的 ${dataType} 数据点`);
      return;
    }
    
    console.log(`📈 drawLine: 绘制 ${dataType} 线条, 数据点数: ${dataPoints.length}`);
    
    const minData = Math.min(...dataPoints);
    const maxData = Math.max(...dataPoints);
    const dataRange = maxData - minData || 1; // 避免除以零
    
    const numPoints = chartData.length;
    const pointSpacing = (width - margins.left - margins.right) / (Math.max(numPoints - 1, 1));
    
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = color || '#2196F3'; // 更换默认的黑色为蓝色
    ctx.lineWidth = 2;
    
    let hasDrawnPoint = false;
    for (let i = 0; i < numPoints; i++) {
      const dataValue = chartData[i][dataType];
      if (dataValue != null && dataValue > 0) {
        const x = margins.left + i * pointSpacing;
        const y = height - margins.bottom - ((dataValue - minData) / dataRange) * (height - margins.top - margins.bottom);
        
        if (!hasDrawnPoint) {
          ctx.moveTo(x, y);
          hasDrawnPoint = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
    }
    
    if (hasDrawnPoint) {
      ctx.stroke();
      console.log(`✅ drawLine: ${dataType} 线条绘制成功`);
    } else {
      console.warn(`⚠️ drawLine: ${dataType} 没有可绘制的数据点`);
    }
    
    ctx.restore();
  },

  // 绘制线条（带主题）
  drawLineWithTheme(ctx, chartData, dataType, width, height, color, margins, theme) {
    try{
      const dataPoints = chartData.map(item => item[dataType]);
      const minData = Math.min(...dataPoints);
      const maxData = Math.max(...dataPoints);
      const dataRange = maxData - minData;

      const numPoints = dataPoints.length;
      const pointSpacing = (width - margins.left - margins.right) / (numPoints - 1);

      ctx.beginPath();
      ctx.strokeStyle = color || (theme === 'dark' ? '#ffffff' : '#000000');
      ctx.lineWidth = 2;
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 获取图表数据失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
  },

  // 处理图表画布
  processChartCanvas(canvas, canvasId) {
    try {
      const { chartData, selectedChartType, visibleLines } = this.data;
      
      // 创建一个独立的导出画布，不影响原始显示
      const exportCanvas = wx.createOffscreenCanvas({
        type: '2d',
        width: canvas.width,
        height: canvas.height
      });
      
      const exportCtx = exportCanvas.getContext('2d');
      const dpr = wx.getWindowInfo().pixelRatio;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      
      // 设置白色背景
      exportCtx.fillStyle = '#ffffff';
      exportCtx.fillRect(0, 0, canvas.width, canvas.height);
      
      if (chartData && chartData.length > 0) {
        // 重新绘制整个图表（确保正确的绘制顺序：grid → lines → titles）
        
        // 1. 绘制网格和轴标签（使用完整版本）
        const margins = this.drawCompleteGrid(exportCtx, width, height);
        
        // 2. 绘制数据线条
        if (canvasId === 'multiLineChart') {
          // 多线图表
          if (visibleLines.weight) this.drawLine(exportCtx, chartData, 'weight', width, height, '#2196F3', margins);
          if (visibleLines.calories) this.drawLine(exportCtx, chartData, 'calories', width, height, '#4CAF50', margins);
          if (visibleLines.exercise) this.drawLine(exportCtx, chartData, 'exercise', width, height, '#FF5252', margins);
          if (visibleLines.waist) this.drawLine(exportCtx, chartData, 'waist', width, height, '#9C27B0', margins);
          if (visibleLines.leftArm) this.drawLine(exportCtx, chartData, 'leftArm', width, height, '#FF6B35', margins);
          if (visibleLines.rightArm) this.drawLine(exportCtx, chartData, 'rightArm', width, height, '#1976D2', margins);
          if (visibleLines.leftThigh) this.drawLine(exportCtx, chartData, 'leftThigh', width, height, '#7B1FA2', margins);
          if (visibleLines.rightThigh) this.drawLine(exportCtx, chartData, 'rightThigh', width, height, '#388E3C', margins);
          if (visibleLines.leftCalf) this.drawLine(exportCtx, chartData, 'leftCalf', width, height, '#00ACC1', margins);
          if (visibleLines.rightCalf) this.drawLine(exportCtx, chartData, 'rightCalf', width, height, '#D32F2F', margins);
        } else {
          // 单线图表
          if (visibleLines[selectedChartType]) {
            if (selectedChartType === 'arms') {
              if (visibleLines.leftArm) this.drawLine(exportCtx, chartData, 'leftArm', width, height, '#FF6B35', margins);
              if (visibleLines.rightArm) this.drawLine(exportCtx, chartData, 'rightArm', width, height, '#1976D2', margins);
            } else if (selectedChartType === 'thighs') {
              if (visibleLines.leftThigh) this.drawLine(exportCtx, chartData, 'leftThigh', width, height, '#7B1FA2', margins);
              if (visibleLines.rightThigh) this.drawLine(exportCtx, chartData, 'rightThigh', width, height, '#388E3C', margins);
            } else if (selectedChartType === 'calves') {
              if (visibleLines.leftCalf) this.drawLine(exportCtx, chartData, 'leftCalf', width, height, '#00ACC1', margins);
              if (visibleLines.rightCalf) this.drawLine(exportCtx, chartData, 'rightCalf', width, height, '#D32F2F', margins);
            } else {
              this.drawLine(exportCtx, chartData, selectedChartType, width, height, null, margins);
            }
          }
        }
        
        // 3. 最后添加标题和轴标签
        this.drawChartTitlesAndLabels(exportCtx, width, height, margins.leftMargin);
      }
      
      // 分块处理，减少单次处理时间
      setTimeout(() => {
        try {
          const base64 = exportCanvas.toDataURL('image/jpeg', 0.9);
          
          if (base64) {
            this.saveImageToPhotos(base64, canvasId);
          } else {
            throw new Error('图表生成失败');
          }
        } catch (error) {
          wx.hideLoading();
          console.error('❌ 图表编码失败:', error);
          
          // 降级方案：直接使用原始canvas
          try {
            const fallbackBase64 = canvas.toDataURL('image/png', 0.8);
            this.saveImageToPhotos(fallbackBase64, canvasId);
          } catch (fallbackError) {
            wx.showToast({
              title: '图表生成失败',
              icon: 'error'
            });
          }
        }
      }, 50);
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 处理图表画布失败:', error);
      wx.showToast({
        title: '图表处理失败',
        icon: 'error'
      });
    }
  },

  // 为图表添加标题和轴标签
  addChartLabels(canvas, canvasId) {
    const ctx = canvas.getContext('2d');
    const { selectedChartType } = this.data;
    
    // 保存当前状态
    ctx.save();
    
    // 设置字体样式
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 获取图表信息
    const chartInfo = this.getChartInfo(selectedChartType);
    
    // 添加图表标题（顶部，增加上边距避免重叠）
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText(chartInfo.title, canvas.width / 2, 45); // 从35调整到45，增加间距
    
    // 添加Y轴标签（左侧，旋转90度，进一步左移避免重叠）
    ctx.save();
    ctx.translate(25, canvas.height / 2); // 保持25的位置，但确保有足够空间
    ctx.rotate(-Math.PI / 2);
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText(chartInfo.yLabel, 0, 0);
    ctx.restore();
    
    // 添加X轴标签（底部，增加下边距）
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText(chartInfo.xLabel, canvas.width / 2, canvas.height - 35); // 从25调整到35，增加间距
    
    // 添加时间范围（右上角，调整位置避免与标题重叠）
    const timeRange = this.getCurrentTimeRange();
    ctx.font = '12px Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#666';
    ctx.fillText(timeRange, canvas.width - 20, 65); // 从35调整到65，避免与标题重叠
    
    // 恢复状态
    ctx.restore();
  },

  // 获取图表信息
  getChartInfo(chartType) {
    const chartInfoMap = {
      weight: {
        title: '体重变化趋势图',
        yLabel: '体重 (kg)',
        xLabel: '日期'
      },
      bmi: {
        title: 'BMI变化趋势图', 
        yLabel: 'BMI指数',
        xLabel: '日期'
      },
      bodyFat: {
        title: '体脂率变化趋势图',
        yLabel: '体脂率 (%)',
        xLabel: '日期'
      },
      waist: {
        title: '腰围变化趋势图',
        yLabel: '腰围 (cm)',
        xLabel: '日期'
      },
      arms: {
        title: '手臂围度变化趋势图',
        yLabel: '围度 (cm)',
        xLabel: '日期'
      },
      thighs: {
        title: '大腿围度变化趋势图',
        yLabel: '围度 (cm)',
        xLabel: '日期'
      },
      calves: {
        title: '小腿围度变化趋势图',
        yLabel: '围度 (cm)',
        xLabel: '日期'
      },
      calories: {
        title: '热量摄入/消耗趋势图',
        yLabel: '热量 (kcal)',
        xLabel: '日期'
      },
      exercise: {
        title: '运动消耗趋势图',
        yLabel: '消耗热量 (kcal)',
        xLabel: '日期'
      }
    };
    
    return chartInfoMap[chartType] || {
      title: '健康数据趋势图',
      yLabel: '数值',
      xLabel: '日期'
    };
  },

  // 根据主题绘制网格
  drawGridWithTheme(ctx, width, height, theme) {
    const { chartData, selectedChartType } = this.data;
    
    if (!chartData || chartData.length === 0) {
      return { leftMargin: 60, stepX: 0 };
    }
    
    // 设置网格样式
    if (theme === 'dark') {
      ctx.strokeStyle = '#444';
      ctx.fillStyle = '#ccc';
    } else {
      ctx.strokeStyle = '#e0e0e0';
      ctx.fillStyle = '#666';
    }
    
    ctx.lineWidth = 0.5;
    
    // 获取数据范围
    let values = [];
    if (selectedChartType === 'arms') {
      values = [...chartData.map(d => d.leftArm).filter(v => v > 0), ...chartData.map(d => d.rightArm).filter(v => v > 0)];
    } else if (selectedChartType === 'thighs') {
      values = [...chartData.map(d => d.leftThigh).filter(v => v > 0), ...chartData.map(d => d.rightThigh).filter(v => v > 0)];
    } else if (selectedChartType === 'calves') {
      values = [...chartData.map(d => d.leftCalf).filter(v => v > 0), ...chartData.map(d => d.rightCalf).filter(v => v > 0)];
    } else {
      values = chartData.map(d => d[selectedChartType]).filter(v => v > 0);
    }
    
    if (values.length === 0) {
      values = [0, 100];
    }
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    
    // 绘制横线和Y轴标签
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    
    // 计算Y轴标签所需的最大宽度
    let maxLabelWidth = 0;
    const labels = [];
    for (let i = 0; i <= 4; i++) {
      const value = max - (range * i / 4);
      let label = value.toFixed(1);
      if (selectedChartType === 'weight') {
        label = value.toFixed(1) + 'kg';
      } else if (['calories', 'exercise'].includes(selectedChartType)) {
        label = Math.round(value) + '卡';
      } else if (['waist', 'arms', 'thighs', 'calves', 'leftArm', 'rightArm', 'leftThigh', 'rightThigh', 'leftCalf', 'rightCalf'].includes(selectedChartType)) {
        label = value.toFixed(1) + 'cm';
      }
      labels.push(label);
      maxLabelWidth = Math.max(maxLabelWidth, ctx.measureText(label).width);
    }
    
    const leftMargin = Math.max(60, maxLabelWidth + 25);
    
    for (let i = 0; i <= 4; i++) {
      const y = 20 + (height - 40) * (i / 4);
      
      ctx.beginPath();
      ctx.moveTo(leftMargin, y);
      ctx.lineTo(width - 20, y);
      ctx.stroke();
      
      ctx.fillText(labels[i], leftMargin - 5, y);
    }
    
    // 绘制竖线
    const stepX = (width - leftMargin - 20) / (chartData.length - 1);
    const showEvery = Math.max(1, Math.floor(chartData.length / 5));
    
    for (let i = 0; i < chartData.length; i += showEvery) {
      const x = leftMargin + i * stepX;
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, height - 20);
      ctx.stroke();
    }
    
    return { leftMargin, stepX };
  },

  // 根据主题绘制线条
  drawLineWithTheme(ctx, data, type, width, height, color, margins, theme) {
    if (!data || data.length === 0) return;
    
    // 设置线条样式
    let lineColor = color;
    if (!lineColor) {
      lineColor = this.getChartLineColor(type, theme);
    }
    
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // 计算数值范围
    const values = data.map(d => d[type]).filter(v => v > 0);
    if (values.length === 0) return;
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    
    const leftMargin = margins?.leftMargin || 60;
    const stepX = margins?.stepX || ((width - leftMargin - 20) / (data.length - 1));
    const chartHeight = height - 40;
    
    // 绘制线条
    ctx.beginPath();
    data.forEach((point, index) => {
      if (point[type] > 0) {
        const x = leftMargin + index * stepX;
        const y = 20 + chartHeight - ((point[type] - min) / range) * chartHeight;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
    });
    ctx.stroke();
    
    // 绘制数据点
    ctx.fillStyle = lineColor;
    data.forEach((point, index) => {
      if (point[type] > 0) {
        const x = leftMargin + index * stepX;
        const y = 20 + chartHeight - ((point[type] - min) / range) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, 2 * Math.PI);
        ctx.fill();
      }
    });
  },

  // 根据主题添加标题和标签
  addChartLabelsWithTheme(canvas, canvasId, theme) {
    const ctx = canvas.getContext('2d');
    const { selectedChartType } = this.data;
    
    ctx.save();
    
    // 设置文字颜色
    if (theme === 'dark') {
      ctx.fillStyle = '#ffffff';
    } else {
      ctx.fillStyle = '#333333';
    }
    
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const chartInfo = this.getChartInfo(selectedChartType);
    
    // 添加图表标题（增加上边距避免重叠）
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText(chartInfo.title, canvas.width / 2, 45); // 从35调整到45，增加间距
    
    // 添加Y轴标签（进一步左移避免重叠）
    ctx.save();
    ctx.translate(25, canvas.height / 2); // 保持25的位置，但确保有足够空间
    ctx.rotate(-Math.PI / 2);
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText(chartInfo.yLabel, 0, 0);
    ctx.restore();
    
    // 添加X轴标签（增加下边距）
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText(chartInfo.xLabel, canvas.width / 2, canvas.height - 35); // 从25调整到35，增加间距
    
    // 添加时间范围（避免与标题重叠）
    const timeRange = this.getCurrentTimeRange();
    ctx.font = '12px Arial, sans-serif';
    ctx.textAlign = 'right';
    if (theme === 'dark') {
      ctx.fillStyle = '#bbb';
    } else {
      ctx.fillStyle = '#666';
    }
    ctx.fillText(timeRange, canvas.width - 20, 65); // 从35调整到65，避免与标题重叠
    
    ctx.restore();
  },

  // 获取图表线条颜色
  getChartLineColor(chartType, theme) {
    const lightColors = {
      weight: '#2196F3',
      calories: '#4CAF50',
      exercise: '#FF5252',
      waist: '#9C27B0',
      arms: '#FF9800',
      thighs: '#607D8B',
      calves: '#00BCD4',
      // 改进手臂颜色对比度：橙色 vs 深蓝色
      leftArm: '#FF6B35',
      rightArm: '#1976D2',
      // 改进大腿颜色对比度：深紫色 vs 绿色
      leftThigh: '#7B1FA2',
      rightThigh: '#388E3C',
      // 改进小腿颜色对比度：青色 vs 深红色
      leftCalf: '#00ACC1',
      rightCalf: '#D32F2F'
    };
    
    const darkColors = {
      weight: '#64B5F6',
      calories: '#81C784',
      exercise: '#E57373',
      waist: '#BA68C8',
      arms: '#FFB74D',
      thighs: '#90A4AE',
      calves: '#4DD0E1',
      // 改进手臂颜色对比度（深色主题）：亮橙色 vs 亮蓝色
      leftArm: '#FF8A65',
      rightArm: '#42A5F5',
      // 改进大腿颜色对比度（深色主题）：亮紫色 vs 亮绿色
      leftThigh: '#AB47BC',
      rightThigh: '#66BB6A',
      // 改进小腿颜色对比度（深色主题）：亮青色 vs 亮红色
      leftCalf: '#26C6DA',
      rightCalf: '#EF5350'
    };
    
    const colors = theme === 'dark' ? darkColors : lightColors;
    return colors[chartType] || (theme === 'dark' ? '#64B5F6' : '#2196F3');
  },

  // 防止事件冒泡
  stopPropagation(e) {
    // 阻止事件冒泡，用于弹窗内容区域
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
  },

  // 获取当前时间范围
  getCurrentTimeRange() {
    const { chartDateRange } = this.data;
    if (chartDateRange && chartDateRange.start && chartDateRange.end) {
      const startDate = chartDateRange.start.split('T')[0];
      const endDate = chartDateRange.end.split('T')[0];
      
      if (startDate === endDate) {
        return startDate;
      } else {
        return `${startDate} 至 ${endDate}`;
      }
    }
    
    // 默认显示最近7天
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 6);
    
    return `${this.formatDate(startDate)} 至 ${this.formatDate(endDate)}`;
  },

  // 保存图片到相册
  saveImageToPhotos(base64, canvasId) {
    // 转换 base64 为临时文件
    const fs = wx.getFileSystemManager();
    const fileName = `健康趋势图_${canvasId}_${new Date().toISOString().split('T')[0]}.png`;
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`;
    
    try {
      // 去除 base64 前缀
      const base64Data = base64.replace(/^data:image\/\w+;base64,/, '');
      
      // 写入文件
      fs.writeFileSync(filePath, base64Data, 'base64');
      
      // 保存到相册
      wx.saveImageToPhotosAlbum({
        filePath: filePath,
        success: () => {
          wx.hideLoading();
          wx.showToast({
            title: '已保存到相册',
            icon: 'success'
          });
          console.log('✅ 图表保存成功:', filePath);
        },
        fail: (err) => {
          wx.hideLoading();
          console.error('❌ 保存到相册失败:', err);
          
          if (err.errMsg.includes('auth deny') || err.errMsg.includes('permission')) {
            // 权限被拒绝，提示用户
            wx.showModal({
              title: '需要相册权限',
              content: '保存图表需要访问您的相册权限，请在设置中开启权限后再试。',
              confirmText: '去设置',
              success: (res) => {
                if (res.confirm) {
                  wx.openSetting();
                }
              }
            });
          } else {
            // 保存失败，但文件已生成，提示用户手动保存
            wx.showModal({
              title: '图表已生成',
              content: `图表文件已保存到：\n${filePath}\n\n您可以在文件管理器中找到并分享该图片。`,
              showCancel: false
            });
          }
        }
      });
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 文件生成失败:', error);
      wx.showToast({
        title: '图表生成失败',
        icon: 'error'
      });
    }
  },

  // 获取图表画布的像素比
  getCanvasPixelRatio() {
    const systemInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    return systemInfo.pixelRatio || 2;
  },

  // === ID生成工具 ===
  
  // 生成设备指纹
  getDeviceFingerprint() {
    if (this._deviceFingerprint) {
      return this._deviceFingerprint;
    }
    
    try {
      const systemInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      const factors = [
        systemInfo.screenWidth || 0,
        systemInfo.screenHeight || 0,
        systemInfo.pixelRatio || 1,
        systemInfo.platform || 'unknown',
        systemInfo.system || 'unknown',
        systemInfo.version || 'unknown'
      ];
      
      // 简单哈希算法生成指纹
      let hash = 0;
      const str = factors.join('|');
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // 转换为32位整数
      }
      
      this._deviceFingerprint = Math.abs(hash).toString(36);
      return this._deviceFingerprint;
    } catch (error) {
      console.warn('生成设备指纹失败:', error);
      this._deviceFingerprint = 'unknown';
      return this._deviceFingerprint;
    }
  },

  // 生成随机字符串
  generateRandomString(length = 8) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  // 获取序列号计数器
  getSequenceNumber() {
    if (!this._sequenceCounter) {
      this._sequenceCounter = 1;
    } else {
      this._sequenceCounter++;
    }
    
    // 防止计数器过大，重置为1
    if (this._sequenceCounter > 999999) {
      this._sequenceCounter = 1;
    }
    
    return this._sequenceCounter.toString().padStart(6, '0');
  },

  // 生成唯一ID
  generateUniqueId(prefix = '') {
    const timestamp = Date.now().toString(36); // 时间戳转36进制
    const deviceId = this.getDeviceFingerprint(); // 设备指纹
    const randomStr = this.generateRandomString(6); // 6位随机字符串
    const sequence = this.getSequenceNumber(); // 序列号
    const extraRandom = Math.random().toString(36).substr(2, 4); // 额外随机数
    
    const components = [
      timestamp,    // 时间戳（36进制，约9-10位）
      deviceId,     // 设备指纹（约6-8位）
      randomStr,    // 随机字符串（6位）
      sequence,     // 序列号（6位）
      extraRandom   // 额外随机数（4位）
    ];
    
    const uniqueId = components.join('');
    
    // 如果有前缀，添加前缀和分隔符
    return prefix ? `${prefix}_${uniqueId}` : uniqueId;
  },

  // 生成食物记录ID
  generateFoodId() {
    return this.generateUniqueId('food');
  },

  // 生成运动记录ID
  generateExerciseId() {
    return this.generateUniqueId('exercise');
  },

  // 生成每日记录ID
  generateDailyRecordId() {
    return this.generateUniqueId('daily');
  },

  // 验证ID格式
  isValidId(id) {
    if (!id || typeof id !== 'string') {
      return false;
    }
    
    // 检查ID长度（应该至少25位）
    if (id.length < 25) {
      return false;
    }
    
    // 检查是否包含有效字符
    const validChars = /^[a-zA-Z0-9_]+$/;
    return validChars.test(id);
  },

  // 处理图表触摸
  handleChartTouch(e, canvasId) {
    const { chartData, selectedChartType } = this.data;
    if (!chartData || chartData.length === 0) return;

    const touch = e.touches[0];
    const query = wx.createSelectorQuery().in(this);
    
    query.select(`#${canvasId}`).boundingClientRect().exec((res) => {
      if (!res[0]) return;
      
      const rect = res[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      
      console.log('📊 图表点击坐标:', { x, y, rectLeft: rect.left, rectTop: rect.top });
      
      // 使用动态左边距计算（假设为60，实际应该与drawGrid一致）
      const leftMargin = 60;
      const chartWidth = rect.width - leftMargin - 20;
      const stepX = chartWidth / (chartData.length - 1);
      const pointIndex = Math.round((x - leftMargin) / stepX);
      
      console.log('📊 计算结果:', { 
        leftMargin, 
        chartWidth, 
        stepX, 
        pointIndex, 
        chartDataLength: chartData.length 
      });
      
      // 检查是否点击在有效范围内
      if (pointIndex >= 0 && pointIndex < chartData.length) {
        const point = chartData[pointIndex];
        this.showChartTooltip(point, selectedChartType, touch.clientX, touch.clientY);
      } else {
        console.log('📊 点击位置超出有效范围');
      }
    });
  },

  // 显示图表提示框
  showChartTooltip(point, type, x, y) {
    const date = new Date(point.date);
    const dateStr = `${date.getMonth() + 1}月${date.getDate()}日`;
    
    let value = '';
    let unit = '';
    
    switch(type) {
      case 'weight':
        value = point.weight.toFixed(1);
        unit = 'kg';
        break;
      case 'calories':
        value = Math.round(point.calories);
        unit = '卡路里';
        break;
      case 'exercise':
        value = Math.round(point.exercise);
        unit = '卡路里';
        break;
      case 'waist':
        value = point.waist ? point.waist.toFixed(1) : '0.0';
        unit = 'cm';
        break;
      case 'arms':
      case 'leftArm':
        value = point.leftArm ? point.leftArm.toFixed(1) : '0.0';
        unit = 'cm';
        break;
      case 'rightArm':
        value = point.rightArm ? point.rightArm.toFixed(1) : '0.0';
        unit = 'cm';
        break;
      case 'thighs':
      case 'leftThigh':
        value = point.leftThigh ? point.leftThigh.toFixed(1) : '0.0';
        unit = 'cm';
        break;
      case 'rightThigh':
        value = point.rightThigh ? point.rightThigh.toFixed(1) : '0.0';
        unit = 'cm';
        break;
      case 'calves':
      case 'leftCalf':
        value = point.leftCalf ? point.leftCalf.toFixed(1) : '0.0';
        unit = 'cm';
        break;
      case 'rightCalf':
        value = point.rightCalf ? point.rightCalf.toFixed(1) : '0.0';
        unit = 'cm';
        break;
    }
    
    const typeNames = {
      weight: '体重',
      calories: '热量摄入',
      exercise: '运动消耗',
      waist: '腰围',
      arms: '手臂围度(左)',
      leftArm: '左手臂围度',
      rightArm: '右手臂围度',
      thighs: '大腿围度(左)',
      leftThigh: '左大腿围度',
      rightThigh: '右大腿围度',
      calves: '小腿围度(左)',
      leftCalf: '左小腿围度',
      rightCalf: '右小腿围度'
    };
    
    // 显示提示信息
    wx.showToast({
      title: `${dateStr}\n${typeNames[type]}: ${value}${unit}`,
      icon: 'none',
      duration: 2000
    });
    
    console.log('📊 图表点击:', {
      日期: dateStr,
      类型: typeNames[type],
      数值: `${value}${unit}`,
      原始数据: point
    });
  },

  // 生成个性化建议
  generatePersonalizedAdvice(metrics, profile) {
    const advice = [];
    const { bmi, bodyFatRate, bmr, tdee, visceralFatLevel, metabolicAge } = metrics;
    const { age, gender, weight, height, activityLevel } = profile;
    
    // BMI相关建议
    if (bmi < 18.5) {
      advice.push('您的BMI偏低，建议适当增加营养摄入，进行力量训练增加肌肉量');
    } else if (bmi >= 18.5 && bmi < 24) {
      advice.push('您的BMI在正常范围内，保持当前的健康生活方式');
    } else if (bmi >= 24 && bmi < 28) {
      advice.push('您的BMI略高，建议控制饮食并增加有氧运动，每周减重0.5-1kg');
    } else {
      advice.push('您的BMI偏高，建议在专业指导下制定减重计划，优先控制饮食');
    }
    
    // 体脂率相关建议
    const idealBodyFat = gender === 'male' ? 15 : 25;
    if (bodyFatRate > idealBodyFat + 5) {
      advice.push('您的体脂率较高，建议结合有氧运动和力量训练，控制精制糖和油脂摄入');
    } else if (bodyFatRate < idealBodyFat - 3) {
      advice.push('您的体脂率较低，注意补充优质蛋白质，避免过度训练');
    }
    
    // 内脏脂肪相关建议
    if (visceralFatLevel > 10) {
      advice.push('内脏脂肪偏高，建议减少腰腹部脂肪，多吃纤维丰富的食物，避免久坐');
    } else if (visceralFatLevel < 5) {
      advice.push('内脏脂肪水平良好，继续保持健康的饮食和运动习惯');
    }
    
    // 代谢年龄相关建议
    if (metabolicAge > age + 5) {
      advice.push('代谢年龄偏高，建议增加力量训练提高基础代谢，保证充足睡眠');
    } else if (metabolicAge < age - 3) {
      advice.push('代谢年龄表现优秀，您的身体状态很好，保持当前生活方式');
    }
    
    // 根据活动水平给建议
    if (activityLevel === 'sedentary') {
      advice.push('建议每天至少进行30分钟中等强度运动，从快走开始逐步增加');
    } else if (activityLevel === 'light') {
      advice.push('可以尝试增加运动强度，加入力量训练来提升整体健康水平');
    } else if (activityLevel === 'very_active') {
      advice.push('运动量充足，注意运动后的恢复和营养补充，避免过度训练');
    }
    
    // 年龄相关建议
    if (age >= 40) {
      advice.push('建议定期进行健康体检，特别关注心血管健康和骨密度');
      advice.push('适当补充钙质和维生素D，预防骨质疏松');
    }
    
    if (age >= 50) {
      advice.push('新陈代谢逐渐放缓，建议调整饮食结构，增加蛋白质比例');
    }
    
    // 基础代谢相关建议
    const expectedBMR = gender === 'male' ? 
      (88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)) :
      (447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age));
      
    if (bmr < expectedBMR * 0.9) {
      advice.push('基础代谢偏低，建议增加蛋白质摄入和力量训练来提升代谢');
    }
    
    // 热量相关建议
    if (tdee < 1500) {
      advice.push('每日总消耗较低，建议增加日常活动量，避免长时间静坐');
    }
    
    return advice.slice(0, 5); // 最多返回5条建议
  },

  // 水分进度条点击
  onWaterProgressTap(e) {
    // 暂不处理点击事件，滑动条已集成在进度条中
    console.log('💧 水分进度条点击');
  },

  // 身体维度输入处理
  onMeasurementInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    console.log(`📏 身体维度输入: ${field} = ${value}`);
    
    this.setData({
      [`dailyRecord.bodyMeasurements.${field}`]: value
    });
  },

  // 保存身体维度
  saveMeasurements() {
    const { dailyRecord } = this.data;
    const measurements = dailyRecord.bodyMeasurements;
    
    // 检查是否有输入的维度数据
    const hasData = Object.values(measurements).some(value => value && value.trim() !== '');
    
    if (!hasData) {
      wx.showToast({
        title: '请输入至少一项身体维度',
        icon: 'none'
      });
      return;
    }
    
    try {
      // 保存到本地存储
      const dateKey = this.data.currentDate || this.formatDate(new Date());
      const measurementKey = `measurements_${dateKey}`;
      
      // 构建保存数据，只保存有值的字段
      const saveData = {};
      Object.keys(measurements).forEach(key => {
        if (measurements[key] && measurements[key].trim() !== '') {
          saveData[key] = parseFloat(measurements[key]);
        }
      });
      
      wx.setStorageSync(measurementKey, saveData);
      
      // 更新当天的记录
      this.saveDailyRecord();
      
      wx.showToast({
        title: '身体维度保存成功',
        icon: 'success'
      });
      
      console.log('📏 身体维度保存成功:', saveData);
      
    } catch (error) {
      console.error('❌ 身体维度保存失败:', error);
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      });
    }
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '智能减肥健康管理器',
      path: '/calculators/health/weight-loss-calculator/weight-loss-calculator',
      imageUrl: ''
    };
  },

  // 切换记录部分展开/收起
  toggleSection(e) {
    const { section } = e.currentTarget.dataset;
    const key = `expandedSections.${section}`;
    const currentValue = this.data.expandedSections[section];
    
    this.setData({
      [key]: !currentValue
    });
    
    console.log('🔄 切换记录展开状态:', section, !currentValue);
  },

    // 切换每餐展开/收起
  toggleMealSection(e) {
    const { mealType } = e.currentTarget.dataset;
    const currentValue = this.data.expandedMeals[mealType];
    const newExpanded = !currentValue;
    
    // 始终更新餐次统计数据（无论展开还是收起）
    this.updateMealStats(mealType);
    
    // 更新展开状态
    this.setData({
      [`expandedMeals.${mealType}`]: newExpanded
    });
    
    console.log('🔄 切换餐次展开状态:', mealType, newExpanded);
  },

  // 获取餐次类型名称
  getMealTypeName(mealType) {
    const mealTypeMap = {
      breakfast: '早餐',
      lunch: '午餐', 
      dinner: '晚餐',
      snack: '零食'
    };
    return mealTypeMap[mealType] || mealType;
  },

  // 编辑食物记录
  editFoodRecord(e) {
    const { id } = e.currentTarget.dataset;
    const food = this.data.dailyRecord.foods.find(f => f.id === id);
    
    if (food) {
      // 回填数据到食物选择器并打开
      this.setData({
        selectedMealType: food.mealType,
        showFoodPicker: true,
        editingFoodId: id,
        editingFood: food // 传递食物数据给组件
      });
      
      console.log('✏️ 编辑食物记录:', food);
    }
  },

  // 编辑运动记录  
  editExerciseRecord(e) {
    const { id } = e.currentTarget.dataset;
    const exercise = this.data.dailyRecord.exercises.find(ex => ex.id === id);
    
    if (exercise) {
      // 回填数据到运动选择器并打开
      this.setData({
        showExercisePicker: true,
        editingExerciseId: id,
        editingExercise: exercise // 传递运动数据给组件
      });
      
      console.log('✏️ 编辑运动记录:', exercise);
    }
  },

  // 显示健康指标帮助信息
  showMetricHelp(e) {
    const metric = e.currentTarget.dataset.metric;
    const helpContent = this.getMetricHelpContent(metric);
    
    this.setData({
      showHelpModal: true,
      helpModalContent: helpContent
    });
  },
  
  // 关闭帮助弹窗
  closeHelpModal() {
    this.setData({
      showHelpModal: false,
      helpModalContent: {
        title: '',
        content: ''
      }
    });
  },
  
  // 阻止事件冒泡
  stopPropagation() {
    // 空方法，用于阻止事件冒泡
  },

  // 显示个性化建议弹窗
  showAdviceModal() {
    const adviceContent = this.getStructuredAdvice();
    
    this.setData({
      showHelpModal: true,
      helpModalContent: adviceContent
    });
  },
  


  // 获取结构化建议内容
  getStructuredAdvice() {
    const advice = this.data.advice;
    if (!advice || advice.length === 0) {
      return {
        title: '个性化建议',
        content: [
          { type: 'intro', text: '暂无个性化建议，请完善个人信息后重新计算。' }
        ]
      };
    }

    const structuredContent = [
      { type: 'intro', text: '基于您的健康指标分析，为您提供以下个性化建议：' }
    ];

    // 将建议按类型分组
    const categories = {
      weight: { title: '体重管理建议', items: [] },
      exercise: { title: '运动健身建议', items: [] },
      nutrition: { title: '营养饮食建议', items: [] },
      health: { title: '健康监测建议', items: [] },
      lifestyle: { title: '生活方式建议', items: [] }
    };

    // 根据关键词将建议分类
    advice.forEach(item => {
      if (item.includes('BMI') || item.includes('体重') || item.includes('减重')) {
        categories.weight.items.push(item);
      } else if (item.includes('运动') || item.includes('训练') || item.includes('锻炼')) {
        categories.exercise.items.push(item);
      } else if (item.includes('饮食') || item.includes('营养') || item.includes('蛋白质') || item.includes('摄入')) {
        categories.nutrition.items.push(item);
      } else if (item.includes('体检') || item.includes('监测') || item.includes('代谢') || item.includes('脂肪')) {
        categories.health.items.push(item);
      } else {
        categories.lifestyle.items.push(item);
      }
    });

    // 添加有内容的分类
    Object.values(categories).forEach(category => {
      if (category.items.length > 0) {
        structuredContent.push({ type: 'section', text: category.title });
        structuredContent.push({ type: 'list', items: category.items });
      }
    });

    structuredContent.push({ 
      type: 'note', 
      text: '建议循序渐进地实施这些改善措施，持之以恒方能看到效果。如有疑问，请咨询专业医生或营养师。' 
    });

    return {
      title: '个性化健康建议',
      content: structuredContent
    };
  },

  // 获取健康指标帮助内容
  getMetricHelpContent(metric) {
    const helpData = {
      bmi: {
        title: 'BMI (体重指数)',
        content: [
          { type: 'formula', text: 'BMI = 体重(kg) ÷ 身高²(m)' },
          { type: 'section', text: '正常范围：18.5-24.9' },
          { type: 'list', items: [
            '低于18.5：体重过轻',
            '18.5-24.9：正常体重', 
            '25-29.9：超重',
            '30以上：肥胖'
          ]},
          { type: 'note', text: 'BMI是评估体重与身高比例的简单指标，但不能区分肌肉和脂肪。' }
        ]
      },
      bmr: {
        title: '基础代谢率 (BMR)',
        content: [
          { type: 'intro', text: '基础代谢率是身体在完全休息状态下维持基本生命活动所需的最低能量。' },
          { type: 'section', text: '影响因素：' },
          { type: 'list', items: [
            '性别：男性通常比女性高',
            '年龄：随年龄增长而下降',
            '体重：体重越大BMR越高',
            '肌肉量：肌肉消耗更多能量'
          ]},
          { type: 'section', text: '提高BMR的方法：' },
          { type: 'list', items: [
            '增加肌肉量（力量训练）',
            '保证充足睡眠',
            '适量蛋白质摄入'
          ]}
        ]
      },
      tdee: {
        title: '每日总能量消耗 (TDEE)',
        content: [
          { type: 'formula', text: 'TDEE = BMR × 活动系数' },
          { type: 'intro', text: 'TDEE是制定饮食计划的重要参考，包含一天中所有的能量消耗。' },
          { type: 'section', text: '包含组成：' },
          { type: 'list', items: [
            '基础代谢 (BMR) - 约60-70%',
            '运动消耗 - 约15-30%',
            '食物热效应 - 约8-10%',
            '日常活动消耗 - 约10-15%'
          ]},
          { type: 'section', text: '活动系数参考：' },
          { type: 'list', items: [
            '久坐：1.2 (办公室工作，很少运动)',
            '轻度活动：1.375 (轻度运动1-3天/周)',
            '中度活动：1.55 (中度运动3-5天/周)',
            '重度活动：1.725 (重度运动6-7天/周)',
            '极度活动：1.9 (高强度训练+体力工作)'
          ]},
          { type: 'note', text: '准确的TDEE评估是制定科学减脂或增重计划的基础。' }
        ]
      },
      bodyFat: {
        title: '体脂率',
        content: [
          { type: 'formula', text: '体脂率 = 脂肪重量 ÷ 体重 × 100%' },
          { type: 'intro', text: '体脂率是衡量身体成分的重要指标，比BMI更能反映真实的健康状况。' },
          { type: 'section', text: '男性健康范围：' },
          { type: 'list', items: [
            '必需脂肪：2-5% (维持生命基本需要)',
            '运动员：6-13% (专业运动员水平)',
            '健康：14-17% (理想健康范围)',
            '可接受：18-24% (正常可接受范围)',
            '肥胖：25%以上 (需要关注)'
          ]},
          { type: 'section', text: '女性健康范围：' },
          { type: 'list', items: [
            '必需脂肪：10-13% (维持生命基本需要)',
            '运动员：14-20% (专业运动员水平)',
            '健康：21-24% (理想健康范围)',
            '可接受：25-31% (正常可接受范围)',
            '肥胖：32%以上 (需要关注)'
          ]},
          { type: 'note', text: '女性由于生理特点，体脂率比男性高8-12%是正常的。' }
        ]
      },
      metabolicAge: {
        title: '代谢年龄',
        content: [
          { type: 'intro', text: '代谢年龄反映您身体的代谢状况相当于多少岁的人，是评估身体机能的重要指标。' },
          { type: 'section', text: '计算考虑因素：' },
          { type: 'list', items: [
            'BMI指数 (体重身高比例)',
            '体脂率 (身体成分)',
            '基础代谢效率 (代谢水平)',
            '肌肉量 (代谢活跃组织)',
            '整体健康状况'
          ]},
          { type: 'section', text: '改善方法：' },
          { type: 'list', items: [
            '增加肌肉训练 (提高基础代谢)',
            '规律有氧运动 (改善心肺功能)',
            '均衡营养饮食 (优化身体成分)',
            '充足质量睡眠 (促进恢复)',
            '控制压力水平 (减少皮质醇)'
          ]},
          { type: 'note', text: '理想状态：代谢年龄 ≤ 实际年龄，说明身体机能良好。' }
        ]
      },
      bodyAge: {
        title: '身体年龄',
        content: [
          { type: 'intro', text: '身体年龄是对您整体身体状况的综合评估，反映身体的实际健康水平。' },
          { type: 'section', text: '评估维度：' },
          { type: 'list', items: [
            '代谢水平 (BMR效率)',
            '体脂分布 (内脏vs皮下)',
            '肌肉质量 (肌肉含量)',
            '心血管健康 (循环系统)',
            '骨密度水平 (骨骼强度)'
          ]},
          { type: 'section', text: '主要影响因素：' },
          { type: 'list', items: [
            '运动习惯 (有氧+力量训练)',
            '饮食质量 (营养均衡)',
            '睡眠状况 (7-9小时优质睡眠)',
            '压力管理 (心理健康)',
            '遗传因素 (基因影响)'
          ]},
          { type: 'note', text: '目标：身体年龄低于实际年龄表示身体状态良好，生活方式健康。' }
        ]
      },
      visceralFat: {
        title: '内脏脂肪等级',
        content: [
          { type: 'intro', text: '内脏脂肪是包围内脏器官的脂肪，虽然看不见，但过多会显著增加疾病风险。' },
          { type: 'section', text: '等级划分：' },
          { type: 'list', items: [
            '1-9级：正常范围 (健康状态)',
            '10-14级：偏高 (需要注意)',
            '15-20级：高 (存在健康风险)',
            '20级以上：很高 (严重健康风险)'
          ]},
          { type: 'section', text: '相关健康风险：' },
          { type: 'list', items: [
            '心血管疾病 (心脏病、中风)',
            '2型糖尿病 (胰岛素抵抗)',
            '高血压 (血管压力增加)',
            '代谢综合征 (多重代谢异常)',
            '脂肪肝 (肝脏脂肪堆积)'
          ]},
          { type: 'section', text: '减少方法：' },
          { type: 'list', items: [
            '有氧运动 (游泳、跑步、骑行)',
            '控制糖分摄入 (减少精制糖)',
            '增加纤维食物 (蔬菜、水果)',
            '减少压力 (冥想、瑜伽)',
            '充足睡眠 (7-8小时)'
          ]},
          { type: 'note', text: '内脏脂肪比皮下脂肪更容易减少，坚持健康生活方式效果显著。' }
        ]
      },
      idealWeight: {
        title: '理想体重',
        content: [
          { type: 'intro', text: '理想体重是基于身高计算的健康体重范围，为体重管理提供科学参考。' },
          { type: 'section', text: '计算方法：' },
          { type: 'list', items: [
            '男性：(身高cm - 80) × 0.7',
            '女性：(身高cm - 70) × 0.6'
          ]},
          { type: 'section', text: '实际意义：' },
          { type: 'list', items: [
            '提供健康体重目标范围',
            '评估当前体重状况',
            '制定科学减重或增重计划',
            '监测体重变化趋势'
          ]},
          { type: 'section', text: '影响因素：' },
          { type: 'list', items: [
            '骨架大小 (大中小骨架差异)',
            '肌肉含量 (运动员肌肉多)',
            '年龄因素 (代谢变化)',
            '遗传体质 (基因影响)'
          ]},
          { type: 'note', text: '理想体重是参考值，建议结合体脂率、肌肉量等指标综合评估。' }
        ]
      },
      leanBodyMass: {
        title: '瘦体重',
        content: [
          { type: 'formula', text: '瘦体重 = 总体重 - 脂肪重量' },
          { type: 'intro', text: '瘦体重是指除脂肪以外的身体重量，包括肌肉、骨骼、内脏和水分等。' },
          { type: 'section', text: '组成成分：' },
          { type: 'list', items: [
            '肌肉组织 (约45-50%)',
            '骨骼系统 (约15-20%)',
            '内脏器官 (约20-25%)',
            '体液水分 (约10-15%)',
            '其他组织 (皮肤、神经等)'
          ]},
          { type: 'section', text: '重要意义：' },
          { type: 'list', items: [
            '反映肌肉量水平',
            '影响基础代谢率 (肌肉消耗多)',
            '评估身体成分健康',
            '指导运动和营养计划',
            '预测运动表现能力'
          ]},
          { type: 'section', text: '提高方法：' },
          { type: 'list', items: [
            '力量训练增肌 (每周3-4次)',
            '充足蛋白质摄入 (1.6-2.2g/kg)',
            '规律抗阻运动 (渐进负荷)',
            '避免过度有氧运动',
            '保证充足休息恢复'
          ]},
          { type: 'note', text: '瘦体重高的人基础代谢率更高，更容易维持健康体重。' }
        ]
      },
      muscleRate: {
        title: '肌肉率',
        content: [
          { type: 'formula', text: '肌肉率 = 肌肉重量 ÷ 总体重 × 100%' },
          { type: 'intro', text: '肌肉率反映肌肉组织在体重中的占比，是评估身体成分的重要指标。' },
          { type: 'section', text: '男性健康范围：' },
          { type: 'list', items: [
            '20-29岁：38-54% (年轻成年期)',
            '30-39岁：37-52% (成年期)',
            '40-49岁：35-50% (中年期)',
            '50岁以上：33-48% (中老年期)'
          ]},
          { type: 'section', text: '女性健康范围：' },
          { type: 'list', items: [
            '20-29岁：28-43% (年轻成年期)',
            '30-39岁：27-41% (成年期)',
            '40-49岁：25-39% (中年期)',
            '50岁以上：23-37% (中老年期)'
          ]},
          { type: 'section', text: '提升方法：' },
          { type: 'list', items: [
            '力量训练 (每周3-4次抗阻)',
            '高蛋白饮食 (1.6-2.2g/kg体重)',
            '充足休息 (肌肉生长恢复期)',
            '渐进式超负荷训练',
            '复合动作训练 (深蹲、硬拉等)'
          ]},
          { type: 'note', text: '肌肉率随年龄自然下降，通过规律训练可以有效维持和提升。' }
        ]
      },
      boneMass: {
        title: '骨量',
        content: [
          { type: 'intro', text: '骨量反映骨骼的重量和密度，是评估骨骼健康和预防骨质疏松的重要指标。' },
          { type: 'section', text: '正常范围：' },
          { type: 'list', items: [
            '成年男性：2.8-3.5kg',
            '成年女性：2.2-2.8kg',
            '儿童青少年：随年龄增长',
            '老年人：随年龄有所下降'
          ]},
          { type: 'section', text: '主要影响因素：' },
          { type: 'list', items: [
            '年龄和性别 (女性更易流失)',
            '体重和身高 (体型影响)',
            '营养状况 (钙、维D摄入)',
            '运动习惯 (负重运动刺激)',
            '激素水平 (雌激素、睾酮)',
            '遗传因素 (家族史)'
          ]},
          { type: 'section', text: '保持健康方法：' },
          { type: 'list', items: [
            '负重运动 (走路、跑步、力量训练)',
            '充足钙质摄入 (1000-1200mg/天)',
            '维生素D补充 (促进钙吸收)',
            '避免过度节食 (营养充足)',
            '限制烟酒 (影响骨代谢)',
            '定期检查骨密度'
          ]},
          { type: 'note', text: '骨峰值在30岁左右达到，之后逐渐下降，早期预防很重要。' }
        ]
      },
      proteinNeeds: {
        title: '蛋白质需求',
        content: [
          { type: 'intro', text: '蛋白质需求是指每日所需的蛋白质摄入量，是维持身体健康和肌肉量的基础。' },
          { type: 'section', text: '推荐摄入量：' },
          { type: 'list', items: [
            '普通人群：0.8-1.2g/kg体重 (基本需求)',
            '运动人群：1.2-1.6g/kg体重 (增加需求)',
            '力量训练：1.6-2.2g/kg体重 (增肌需求)',
            '减脂期间：1.6-2.4g/kg体重 (保肌需求)',
            '老年人群：1.2-1.6g/kg体重 (防肌少症)'
          ]},
          { type: 'section', text: '主要生理功能：' },
          { type: 'list', items: [
            '维持肌肉量 (蛋白质合成)',
            '支持免疫系统 (抗体生成)',
            '促进组织修复 (伤口愈合)',
            '提供饱腹感 (控制食欲)',
            '维持代谢 (酶和激素合成)',
            '能量供应 (应急状态)'
          ]},
          { type: 'section', text: '优质蛋白来源：' },
          { type: 'list', items: [
            '动物蛋白：瘦肉、鱼类、禽肉',
            '乳制品：牛奶、酸奶、奶酪',
            '蛋类：鸡蛋、鸭蛋 (完全蛋白)',
            '植物蛋白：豆类、坚果、谷物',
            '补充剂：乳清蛋白、酪蛋白'
          ]},
          { type: 'note', text: '分次摄入效果更好，每餐20-30g蛋白质有利于肌肉蛋白合成。' }
        ]
      },
      healthScore: {
        title: '综合健康评分',
        content: [
          { type: 'intro', text: '综合健康评分是基于多项健康指标的综合评估，满分100分。' },
          { type: 'section', text: '评分标准：' },
          { type: 'list', items: [
            '80-100分：优秀，健康状况良好',
            '60-79分：良好，可适当改善',
            '0-59分：需要关注，建议调整生活方式'
          ]},
          { type: 'section', text: '评估维度：' },
          { type: 'list', items: [
            'BMI指数 (20分)',
            '体脂率水平 (20分)',
            '代谢年龄 (15分)',
            '内脏脂肪等级 (15分)',
            '基础代谢效率 (15分)',
            '整体健康状况 (15分)'
          ]},
          { type: 'section', text: '提升建议：' },
          { type: 'list', items: [
            '合理控制体重',
            '规律运动锻炼',
            '均衡营养饮食',
            '充足优质睡眠',
            '定期健康检查'
          ]}
        ]
      }
    };
    
    return helpData[metric] || {
      title: '健康指标',
      content: [
        { type: 'intro', text: '这是一个重要的健康指标，建议咨询专业医生了解更多信息。' }
      ]
    };
  }
});