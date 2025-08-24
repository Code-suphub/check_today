/**
 * 智能健身管理器
 * 功能完整的减肥健身管理应用
 */

Page({
  data: {
    loading: true,
    activeTab: 0, // 当前激活的标签页
    diff: 0,
    diffStr: '',

    // 用户基础信息
    userProfile: {
      height: '',
      weight: '',
      age: '',
      gender: 'male',
      activityLevel: 'moderate',
      goal: 'lose_weight', // lose_weight, gain_muscle, maintain
      targetWeight: '',
      targetDate: ''
    },

    // 活动水平选项
    activityLevelOptions: ['久坐', '轻度活动', '中度活动', '重度活动', '极重度活动'],
    activityLevelValues: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
    activityLevelIndex: 2, // 默认选中中度活动
    activityLevelText: '中度活动',

    // 计算结果
    metabolismData: {
      bmr: 0, // 基础代谢率
      tdee: 0, // 总日消耗
      bmi: 0,
      bodyFat: 0,
      waterContent: 0,
      idealWeight: 0,
      bmiCategory: '',
      bodyFatCategory: '',
      metabolicAge: 0,
      leanBodyMass: 0
    },

    // 每日记录
    dailyRecord: {
      date: '',
      foods: [],
      water: 0,
      totalCalories: 0,
      calorieDeficit: 0,
      predictedWeightChange: 0,
      exercises: [],
      actualWeight: '',
      showFoodList: false, // 控制食物列表显示/隐藏
      showExerciseList: false // 控制运动列表显示/隐藏
    },

    // 食物数据库
    foodDatabase: {
      categories: [],
      selectedCategory: 'all',
      searchKeyword: '',
      filteredFoods: [],
      showFoodPicker: false
    },

    // 运动数据库
    exerciseDatabase: {
      categories: [],
      selectedCategory: 'all',
      searchKeyword: '',
      filteredExercises: [],
      showExercisePicker: false
    },

    // 重量输入弹窗
    weightInputModal: {
      show: false,
      title: '',
      placeholder: '',
      value: '',
      food: null,
      exercise: null,
      type: '' // 'food' 或 'exercise'
    },

    // 历史数据
    historyData: [],

    // 图表配置
    chartConfig: {
      timeRange: 'week', // week, month, quarter, year, custom
      timeRangeIndex: 0,
      timeRangeText: '近一周',
      chartType: 'weight', // weight, calories, exercise
      chartTypeIndex: 0,
      chartTypeText: '体重变化',
      dimension: 'day',
      dimensionIndex: 0,
      dimensionText: '日',
      startDate: '',
      endDate: '',
      showPrediction: true
    },

    // 图表数据
    chartData: null,

    // 图表图例
    chartLegends: [],

    // 图表提示框
    showTooltip: false,
    tooltipPosition: { x: 0, y: 0 },
    tooltipData: { date: '', series: '', value: '' },

    // 数据摘要
    dataSummary: {
      recordDays: 0,
      avgCalorieDeficit: 0,
      totalWeightChange: 0,
      avgExerciseTime: 0
    },

    // 知识中心
    knowledgeCenter: {
      categories: ['减重知识', '营养学', '运动科学', '心理健康', '生活方式'],
      selectedCategory: '减重知识',
      selectedDifficulty: 'all',
      sortType: 'popularity',
      difficultyIndex: 0,
      sortIndex: 0,
      articles: []
    },

    // 设置
    settings: {
      theme: 'light',
      language: 'zh-CN',
      notifications: {
        enabled: true,
        reminder: true,
        achievement: true
      },
      units: {
        weight: 'kg',
        height: 'cm',
        calories: 'kcal'
      },
      privacy: {
        dataSharing: false,
        analytics: true
      }
    },

    // 热量单位帮助弹窗
    showCalorieHelp: false
  },

  async onLoad(options) {
    console.log('智能健身管理器加载');

    // 延迟一下再跳转，确保页面加载完成
    setTimeout(() => {
      // 跳转到新的智能减肥管理器 - 使用相对路径
      wx.redirectTo({
        url: './weight-loss-calculator',
        success: () => {
          console.log('✅ 成功跳转到新版减肥计算器');
        },
        fail: (err) => {
          console.error('⚠️ 相对路径跳转失败，尝试绝对路径:', err);
          // 如果相对路径失败，尝试绝对路径
          wx.redirectTo({
            url: '/calculators/health/weight-loss-calculator/weight-loss-calculator',
            success: () => {
              console.log('✅ 绝对路径成功跳转到新版减肥计算器');
            },
            fail: (err2) => {
              console.error('⚠️ 绝对路径也失败，使用原版功能:', err2);
              // 如果都失败，使用原有功能
              this.loadOriginalApp();
            }
          });
        }
      });
    }, 100);
  },

  async loadOriginalApp() {
    try {
      // 先初始化应用
      this.setData({ 
        loading: true 
      });
      
      await this.initializeApp();
      
      // 智能跳转逻辑：检查用户是否已设置档案信息
      const { height, weight, age } = this.data.userProfile;
      let initialTab = 0; // 默认显示每日记录
      
      if (!height || !weight || !age) {
        // 如果用户没有设置基础信息，跳转到用户档案
        initialTab = 3;
        wx.showToast({
          title: '请先完善个人档案',
          icon: 'none',
          duration: 2000
        });
      }
      
      this.setData({ 
        activeTab: initialTab
      });

      // 计算体重差异
      const actualWeight = parseFloat(this.data.dailyRecord.actualWeight) || 0;
      const profileWeight = parseFloat(weight) || 0;
      const diff = actualWeight - profileWeight;
      this.setData({
        diff,
        diffStr: (diff > 0 ? '+' : '') + diff.toFixed(1)
      });
      
    } catch (error) {
      console.error('应用初始化失败:', error);
      wx.showToast({
        title: '初始化失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 初始化应用
  async initializeApp() {
    try {
      console.log('🚀 开始初始化应用...');
      
      // 1. 初始化设置
      this.initSettings();
      
      // 2. 检查Mock数据配置
      await this.checkMockData();
      
      // 3. 加载用户数据（如果不是Mock模式）
      if (!this.data.historyData || this.data.historyData.length === 0) {
        console.log('📊 没有Mock数据，加载真实数据...');
        this.loadUserData();
        this.loadHistoryData();
      }
      
      // 4. 初始化今日记录
      this.initTodayRecord();
      
      // 5. 计算代谢数据
      this.calculateMetabolism();
      
      // 6. 生成图表数据（如果Mock数据已加载）
      if (this.data.historyData && this.data.historyData.length > 0) {
        console.log('📈 生成初始图表数据...');
        this.generateChartData();
      }
      
      // 7. 加载食物和运动数据库
      this.loadFoodDatabase();
      this.loadExerciseDatabase();
      
      // 8. 加载知识中心数据
      this.loadKnowledgeCenterData();
      
      this.setData({ loading: false });
      console.log('✅ 应用初始化完成');
      
    } catch (error) {
      console.error('❌ 应用初始化失败:', error);
      this.setData({ loading: false });
    }
  },

  // 标签页切换
  switchTab(e) {
    const { index } = e.currentTarget.dataset;
    const tabIndex = parseInt(index);
    
    console.log('切换到标签页:', tabIndex);
    
    this.setData({ 
      activeTab: tabIndex 
    });

    // 根据切换的标签页执行相应的初始化
    switch (tabIndex) {
      case 0: // 每日记录
        this.initTodayRecord();
        this.calculateDailyStats();
        break;
      case 1: // 数据分析
        this.generateChartData();
        break;
      case 2: // 知识中心
        // 确保知识中心数据存在
        if (!this.data.knowledgeCenter.articles || this.data.knowledgeCenter.articles.length === 0) {
          this.loadKnowledgeArticles();
        } else {
          this.filterArticles();
        }
        break;
      case 3: // 用户档案
        this.calculateMetabolism();
        break;
      case 4: // 设置中心
        this.loadSettings();
        break;
      default:
        break;
    }
  },

  // 加载用户档案
  async loadUserProfile() {
    try {
      const profile = wx.getStorageSync('userProfile') || this.data.userProfile;
      
      // 同步活动水平数据
      const activityIndex = this.data.activityLevelValues.indexOf(profile.activityLevel);
      const activityText = this.data.activityLevelOptions[activityIndex] || '中度活动';
      
      this.setData({ 
        userProfile: profile,
        activityLevelIndex: activityIndex >= 0 ? activityIndex : 2,
        activityLevelText: activityText
      });
    } catch (error) {
      console.error('加载用户档案失败:', error);
    }
  },

  // 保存用户档案
  async saveUserProfile() {
    try {
      wx.setStorageSync('userProfile', this.data.userProfile);
      this.calculateMetabolism();
      wx.showToast({
        title: '保存成功',
        icon: 'success'
      });
    } catch (error) {
      console.error('保存用户档案失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    }
  },

  // 用户信息输入
  onProfileInput(e) {
    const { field } = e.currentTarget.dataset;
    let { value } = e.detail;

    console.log('用户输入:', field, value, e.type);

    // 处理picker组件的特殊情况
    if (e.type === 'change') {
      const index = parseInt(value);
      if (field === 'gender') {
        value = index === 0 ? 'male' : 'female';
      } else if (field === 'activityLevel') {
        const levels = this.data.activityLevelValues;
        const options = this.data.activityLevelOptions;
        value = levels[index] || 'moderate';
        
        // 更新活动水平相关的显示数据
        this.setData({
          activityLevelIndex: index,
          activityLevelText: options[index] || '中度活动'
        });
      }
    }

    this.setData({
      [`userProfile.${field}`]: value
    });

    // 实时计算代谢数据
    if (['height', 'weight', 'age', 'gender', 'activityLevel'].includes(field)) {
      this.calculateMetabolism();
    }
  },

  // 改进的基础代谢和身体指标计算
  calculateMetabolism() {
    const { height, weight, age, gender, activityLevel } = this.data.userProfile;

    if (!height || !weight || !age) {
      // 清空数据
      this.setData({
        metabolismData: {
          bmr: 0,
          tdee: 0,
          bmi: 0,
          bodyFat: 0,
          waterContent: 0,
          idealWeight: 0,
          bmiCategory: '',
          bodyFatCategory: '',
          metabolicAge: 0,
          leanBodyMass: 0,
          muscleMass: 0,
          boneMass: 0,
          visceralFat: 0,
          bodyAge: 0
        }
      });
      return;
    }

    const h = parseFloat(height);
    const w = parseFloat(weight);
    const a = parseInt(age);

    // 改进的BMR计算 - 结合多种公式提高准确性
    let bmr;
    let bmrMifflin, bmrHarrisBenedict, bmrKatchMcArdle;
    
    // Mifflin-St Jeor方程（最准确）
    if (gender === 'male') {
      bmrMifflin = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmrMifflin = 10 * w + 6.25 * h - 5 * a - 161;
    }
    
    // Harris-Benedict方程（修正版）
    if (gender === 'male') {
      bmrHarrisBenedict = 88.362 + (13.397 * w) + (4.799 * h) - (5.677 * a);
    } else {
      bmrHarrisBenedict = 447.593 + (9.247 * w) + (3.098 * h) - (4.330 * a);
    }
    
    // 综合BMR（权重：Mifflin 70%, Harris-Benedict 30%）
    bmr = bmrMifflin * 0.7 + bmrHarrisBenedict * 0.3;

    // 改进的TDEE计算 - 考虑年龄和性别差异
    const activityMultipliers = {
      sedentary: gender === 'male' ? 1.2 : 1.15,
      light: gender === 'male' ? 1.375 : 1.35,
      moderate: gender === 'male' ? 1.55 : 1.5,
      active: gender === 'male' ? 1.725 : 1.7,
      very_active: gender === 'male' ? 1.9 : 1.85
    };
    
    // 年龄调整因子
    let ageAdjustment = 1;
    if (a > 60) ageAdjustment = 0.95;
    else if (a > 50) ageAdjustment = 0.97;
    else if (a < 25) ageAdjustment = 1.02;
    
    const tdee = bmr * (activityMultipliers[activityLevel] || 1.55) * ageAdjustment;

    // 计算BMI
    const bmi = w / Math.pow(h / 100, 2);

    // 改进的BMI分类（考虑亚洲人群标准）
    let bmiCategory;
    if (bmi < 18.5) bmiCategory = '偏瘦';
    else if (bmi < 23) bmiCategory = '正常';  // 亚洲标准
    else if (bmi < 25) bmiCategory = '偏重';
    else if (bmi < 30) bmiCategory = '超重';
    else bmiCategory = '肥胖';

    // 改进的体脂率计算 (结合多种公式)
    let bodyFat;
    
    // Deurenberg公式
    const deurenbergBF = gender === 'male' ?
      (1.20 * bmi) + (0.23 * a) - 16.2 :
      (1.20 * bmi) + (0.23 * a) - 5.4;
    
    // Jackson-Pollock公式简化版
    const jacksonBF = gender === 'male' ?
      (1.1 * bmi) + (0.23 * a) - 15.8 :
      (1.1 * bmi) + (0.23 * a) - 4.2;
    
    // 综合体脂率
    bodyFat = (deurenbergBF * 0.6 + jacksonBF * 0.4);
    bodyFat = Math.max(3, Math.min(50, bodyFat)); // 限制在合理范围内

    // 更精确的体脂率分类
    let bodyFatCategory;
    if (gender === 'male') {
      if (a < 30) {
        if (bodyFat < 8) bodyFatCategory = '极低';
        else if (bodyFat < 15) bodyFatCategory = '优秀';
        else if (bodyFat < 20) bodyFatCategory = '良好';
        else if (bodyFat < 25) bodyFatCategory = '一般';
        else bodyFatCategory = '偏高';
      } else if (a < 50) {
        if (bodyFat < 10) bodyFatCategory = '极低';
        else if (bodyFat < 17) bodyFatCategory = '优秀';
        else if (bodyFat < 22) bodyFatCategory = '良好';
        else if (bodyFat < 27) bodyFatCategory = '一般';
        else bodyFatCategory = '偏高';
      } else {
        if (bodyFat < 12) bodyFatCategory = '极低';
        else if (bodyFat < 20) bodyFatCategory = '优秀';
        else if (bodyFat < 25) bodyFatCategory = '良好';
        else if (bodyFat < 30) bodyFatCategory = '一般';
        else bodyFatCategory = '偏高';
      }
    } else {
      if (a < 30) {
        if (bodyFat < 16) bodyFatCategory = '极低';
        else if (bodyFat < 22) bodyFatCategory = '优秀';
        else if (bodyFat < 28) bodyFatCategory = '良好';
        else if (bodyFat < 35) bodyFatCategory = '一般';
        else bodyFatCategory = '偏高';
      } else if (a < 50) {
        if (bodyFat < 18) bodyFatCategory = '极低';
        else if (bodyFat < 24) bodyFatCategory = '优秀';
        else if (bodyFat < 30) bodyFatCategory = '良好';
        else if (bodyFat < 37) bodyFatCategory = '一般';
        else bodyFatCategory = '偏高';
      } else {
        if (bodyFat < 20) bodyFatCategory = '极低';
        else if (bodyFat < 27) bodyFatCategory = '优秀';
        else if (bodyFat < 33) bodyFatCategory = '良好';
        else if (bodyFat < 40) bodyFatCategory = '一般';
        else bodyFatCategory = '偏高';
      }
    }

    // 改进的水分含量计算
    const waterContent = gender === 'male' ?
      Math.max(50, Math.min(70, 73 - (bodyFat * 0.7) - (a * 0.1))) :
      Math.max(45, Math.min(65, 68 - (bodyFat * 0.6) - (a * 0.08)));

    // 改进的理想体重计算 (Devine公式 + BMI调整)
    let idealWeight;
    const devineWeight = gender === 'male' ?
      50 + 2.3 * ((h / 2.54) - 60) :
      45.5 + 2.3 * ((h / 2.54) - 60);
    
    // BMI调整（目标BMI 22）
    const targetBMI = 22;
    const bmiIdealWeight = targetBMI * Math.pow(h / 100, 2);
    
    // 综合理想体重
    idealWeight = (devineWeight * 0.6 + bmiIdealWeight * 0.4);
    idealWeight = Math.max(h / 100 * h / 100 * 18.5, Math.min(h / 100 * h / 100 * 25, idealWeight));

    // 计算瘦体重 (Lean Body Mass)
    const leanBodyMass = w * (1 - bodyFat / 100);

    // 估算肌肉量
    const muscleMass = leanBodyMass * (gender === 'male' ? 0.85 : 0.8);

    // 估算骨量
    const boneMass = leanBodyMass * (gender === 'male' ? 0.15 : 0.12);

    // 估算内脏脂肪等级
    const visceralFat = Math.max(1, Math.min(20, 
      (bodyFat - (gender === 'male' ? 10 : 15)) * 0.8 + (bmi - 22) * 0.5
    ));

    // 改进的代谢年龄计算
    const avgBmrForAge = gender === 'male' ? 
      1800 - 10 * a : 1400 - 7 * a;
    const metabolicAge = Math.max(18, Math.min(80, 
      a + (avgBmrForAge - bmr) / (gender === 'male' ? 10 : 7)
    ));

    // 身体年龄计算（综合指标）
    const bodyAge = Math.round((metabolicAge * 0.4 + 
      (bodyFat > (gender === 'male' ? 20 : 30) ? a + 5 : a - 2) * 0.3 +
      (bmi > 25 ? a + 3 : a - 1) * 0.3));

    this.setData({
      metabolismData: {
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
        bmi: parseFloat(bmi.toFixed(1)),
        bmiCategory,
        bodyFat: parseFloat(bodyFat.toFixed(1)),
        bodyFatCategory,
        waterContent: parseFloat(waterContent.toFixed(1)),
        idealWeight: Math.round(idealWeight),
        leanBodyMass: parseFloat(leanBodyMass.toFixed(1)),
        muscleMass: parseFloat(muscleMass.toFixed(1)),
        boneMass: parseFloat(boneMass.toFixed(1)),
        visceralFat: Math.round(visceralFat),
        metabolicAge: Math.round(metabolicAge),
        bodyAge: Math.max(18, Math.min(100, bodyAge))
      }
    });
  },

  // 检查模拟数据配置
  async checkMockData() {
    try {
      console.log('🔍 开始检查Mock数据配置...');
      const MOCK_DATA = require('./mock-data-loader.js');
      console.log('📦 Mock数据模块加载成功:', MOCK_DATA);
      console.log('⚙️ enableMockData状态:', MOCK_DATA.enableMockData);
      console.log('👤 Mock用户档案:', MOCK_DATA.mockData.userProfile);
      console.log('📈 Mock历史数据数量:', MOCK_DATA.mockData.historyData.length);
      
      if (MOCK_DATA.enableMockData) {
        console.log('📊 启用模拟数据模式');
        console.log('📅 Mock历史数据示例:', MOCK_DATA.mockData.historyData.slice(0, 3));
        
        // 使用setData确保数据正确设置
        await new Promise((resolve) => {
          this.setData({ 
            userProfile: MOCK_DATA.mockData.userProfile,
            historyData: MOCK_DATA.mockData.historyData
          }, () => {
            console.log('✅ Mock数据设置完成');
            console.log('👤 当前用户档案:', this.data.userProfile);
            console.log('📊 当前历史数据长度:', this.data.historyData.length);
            console.log('📅 当前历史数据示例:', this.data.historyData.slice(0, 3));
            resolve();
          });
        });
        
        // 等待数据设置完成后再进行后续操作
        console.log('🔄 开始后续计算...');
        this.calculateMetabolism();
        this.initTodayRecord();
        
        // 延迟生成图表数据，确保数据完全加载
        setTimeout(() => {
          console.log('⏰ 延迟生成图表数据...');
          console.log('📊 延迟验证 - 历史数据长度:', this.data.historyData.length);
          console.log('📊 延迟验证 - 历史数据示例:', this.data.historyData.slice(0, 3));
          this.generateChartData();
        }, 500);
        
        console.log(`📈 已加载 ${MOCK_DATA.mockData.historyData.length} 条模拟历史数据`);
      } else {
        console.log('📊 使用真实数据模式');
        this.loadUserData();
      }
    } catch (error) {
      console.error('❌ 加载模拟数据配置失败:', error);
      console.log('📊 使用默认数据模式');
      this.loadUserData();
    }
  },

  // 加载用户真实数据
  loadUserData() {
    try {
      console.log('🔍 开始加载用户真实数据...');
      console.log('📊 当前历史数据长度:', this.data.historyData.length);
      
      // 如果已经有Mock数据，不要覆盖
      if (this.data.historyData && this.data.historyData.length > 0) {
        console.log('⚠️ 检测到已有数据，跳过真实数据加载');
        return;
      }
      
      const userProfile = wx.getStorageSync('userProfile');
      const historyData = wx.getStorageSync('historyData');
      
      if (userProfile) {
        this.setData({ userProfile });
        this.calculateMetabolism();
        console.log('✅ 用户档案加载完成');
      }
      
      if (historyData && historyData.length > 0) {
        this.setData({ historyData });
        console.log('✅ 历史数据加载完成，数量:', historyData.length);
      } else {
        console.log('⚠️ 没有找到历史数据');
      }
      
      this.initTodayRecord();
      console.log('✅ 今日记录初始化完成');
    } catch (error) {
      console.error('❌ 加载用户数据失败:', error);
    }
  },

  // 初始化图表配置
  initChartConfig() {
    // 设置默认时间范围为近一周
    this.setTimeRangeDates('week');
  },

  // 初始化今日记录
  initTodayRecord() {
    const today = this.formatDate(new Date());
    const existingRecord = this.data.historyData.find(record => record.date === today);

    if (existingRecord) {
      this.setData({ dailyRecord: existingRecord });
    } else {
      this.setData({
        'dailyRecord.date': today,
        'dailyRecord.foods': [],
        'dailyRecord.water': 0,
        'dailyRecord.exercises': [],
        'dailyRecord.actualWeight': ''
      });
    }

    this.calculateDailyStats();
  },

  // 修正的每日统计计算
  calculateDailyStats() {
    const { foods, exercises, water } = this.data.dailyRecord;
    const { weight, height, age, gender } = this.data.userProfile;
    const metabolismData = this.data.metabolismData;
    
    // 计算总热量摄入
    const totalCalories = foods.reduce((sum, food) => sum + (food.calories || 0), 0);
    
    // 计算运动消耗热量
    const exerciseCalories = exercises.reduce((sum, exercise) => sum + (exercise.calories || 0), 0);
    
    // 基础代谢率和总日消耗
    const bmr = metabolismData.bmr || 0;
    const tdee = metabolismData.tdee || 0;
    
    // 总消耗（基础代谢 + 运动消耗）
    const totalExpenditure = tdee + exerciseCalories;
    
    // 修正的热量缺口计算
    // 热量缺口 = 总消耗 - 总摄入
    // 正数表示热量缺口（消耗>摄入，会减重）
    // 负数表示热量过剩（摄入>消耗，会增重）
    const calorieDeficit = totalExpenditure - totalCalories;
    
    // 更准确的体重变化预测
    let predictedWeightChange = 0;
    
    if (bmr > 0 && weight) {
      // 脂肪组织能量密度：约7700 kcal/kg
      const fatEnergyDensity = 7700;
      
      // 基础体重变化（脂肪）
      // 如果calorieDeficit > 0（缺口），则减重（负值）
      // 如果calorieDeficit < 0（过剩），则增重（正值）
      const fatWeightChange = -calorieDeficit / fatEnergyDensity;
      
      // 水分因素调整
      let waterFactor = 1;
      if (water < 1500) {
        // 水分不足会影响代谢效率
        waterFactor = 0.95;
      } else if (water > 2500) {
        // 充足水分有助于代谢
        waterFactor = 1.05;
      }
      
      // 运动强度因素
      let exerciseFactor = 1;
      const totalExerciseTime = exercises.reduce((sum, ex) => sum + (ex.duration || 0), 0);
      if (totalExerciseTime >= 60) {
        // 高强度运动增加代谢效率
        exerciseFactor = 1.1;
      } else if (totalExerciseTime >= 30) {
        // 中等强度运动
        exerciseFactor = 1.05;
      }
      
      // 营养质量因素（简化评估）
      let nutritionFactor = 1;
      if (foods.length > 0) {
        const avgCaloriesPerMeal = totalCalories / foods.length;
        if (avgCaloriesPerMeal > 150 && avgCaloriesPerMeal < 600) {
          // 合理的餐次热量分配提升代谢效率
          nutritionFactor = 1.03;
        }
      }
      
      // 综合计算预测体重变化
      let rawWeightChange = fatWeightChange * waterFactor * exerciseFactor * nutritionFactor;
      
      // 健康限制逻辑
      let isLimited = false;
      let limitReason = '';
      
      if (rawWeightChange < -0.5) {
        predictedWeightChange = -0.5;
        isLimited = true;
        limitReason = '健康减重限制';
      } else if (rawWeightChange > 0.3) {
        predictedWeightChange = 0.3;
        isLimited = true;
        limitReason = '健康增重限制';
      } else {
        predictedWeightChange = rawWeightChange;
      }
      
      // 设置理论计算值和是否受限
      this.setData({
        'dailyRecord.theoreticalWeightChange': parseFloat(rawWeightChange.toFixed(3)),
        'dailyRecord.isWeightChangeLimited': isLimited,
        'dailyRecord.limitReason': limitReason
      });
    }
    
    // 计算每周和每月预测
    const weeklyPrediction = predictedWeightChange * 7;
    const monthlyPrediction = predictedWeightChange * 30;
    
    // 改进的代谢效率评估
    let metabolicEfficiency = 'normal';
    const deficitPercentage = bmr > 0 ? (calorieDeficit / bmr) * 100 : 0;
    
    if (calorieDeficit > 800 || deficitPercentage > 40) {
      metabolicEfficiency = 'high_deficit'; // 热量缺口过大，可能影响代谢
    } else if (calorieDeficit > 300 && calorieDeficit <= 500) {
      metabolicEfficiency = 'optimal'; // 最佳减重范围
    } else if (calorieDeficit > 500 && calorieDeficit <= 800) {
      metabolicEfficiency = 'fast'; // 快速减重
    } else if (calorieDeficit > 0 && calorieDeficit <= 300) {
      metabolicEfficiency = 'slow'; // 缓慢减重
    } else if (calorieDeficit >= -200 && calorieDeficit <= 0) {
      metabolicEfficiency = 'maintain'; // 维持体重
    } else if (calorieDeficit < -200) {
      metabolicEfficiency = 'gain'; // 体重增加
    }
    
    // 综合健康风险评估
    let healthRisk = 'low';
    let riskFactors = [];
    
    // 热量摄入风险
    if (totalCalories > 0 && totalCalories < bmr * 0.7) {
      healthRisk = 'high';
      riskFactors.push('极低热量摄入');
    } else if (totalCalories > 0 && totalCalories < bmr * 0.9) {
      healthRisk = 'medium';
      riskFactors.push('低热量摄入');
    } else if (totalCalories === 0 && bmr > 0) {
      healthRisk = 'high';
      riskFactors.push('未摄入食物');
    }
    
    // BMI风险评估
    const bmi = metabolismData.bmi || 0;
    if (bmi > 30) {
      healthRisk = healthRisk === 'high' ? 'high' : 'medium';
      riskFactors.push('BMI过高');
    } else if (bmi < 18.5) {
      healthRisk = healthRisk === 'high' ? 'high' : 'medium';
      riskFactors.push('BMI过低');
    }
    
    // 体脂率风险
    const bodyFat = metabolismData.bodyFat || 0;
    const isHighBodyFat = (gender === 'male' && bodyFat > 25) || (gender === 'female' && bodyFat > 32);
    if (isHighBodyFat) {
      healthRisk = healthRisk === 'high' ? 'high' : 'medium';
      riskFactors.push('体脂率偏高');
    }
    
    // 内脏脂肪风险
    const visceralFat = metabolismData.visceralFat || 0;
    if (visceralFat > 15) {
      healthRisk = 'high';
      riskFactors.push('内脏脂肪过高');
    } else if (visceralFat > 10) {
      healthRisk = healthRisk === 'high' ? 'high' : 'medium';
      riskFactors.push('内脏脂肪偏高');
    }
    
    // 极端减重风险
    if (calorieDeficit > 1000) {
      healthRisk = 'high';
      riskFactors.push('极端热量缺口');
    }
    
    // 缺乏运动风险
    const totalExerciseTime = exercises.reduce((sum, ex) => sum + (ex.duration || 0), 0);
    if (totalExerciseTime === 0 && foods.length > 0) {
      // 有饮食记录但没有运动记录
      if (healthRisk === 'low') {
        healthRisk = 'low'; // 保持低风险，但记录风险因素
      }
      riskFactors.push('缺乏运动');
    }
    
    // 水分不足风险
    if (water < 1000) {
      if (healthRisk === 'low') {
        healthRisk = 'medium';
      }
      riskFactors.push('水分摄入不足');
    }

    this.setData({
      'dailyRecord.totalCalories': totalCalories,
      'dailyRecord.calorieDeficit': Math.round(calorieDeficit),
      'dailyRecord.predictedWeightChange': parseFloat(predictedWeightChange.toFixed(3)),
      'dailyRecord.weeklyPrediction': parseFloat(weeklyPrediction.toFixed(2)),
      'dailyRecord.monthlyPrediction': parseFloat(monthlyPrediction.toFixed(1)),
      'dailyRecord.metabolicEfficiency': metabolicEfficiency,
      'dailyRecord.healthRisk': healthRisk,
      'dailyRecord.riskFactors': riskFactors,
      'dailyRecord.exerciseCalories': exerciseCalories,
      'dailyRecord.totalExpenditure': Math.round(totalExpenditure),
      'dailyRecord.deficitPercentage': Math.round(deficitPercentage)
    });
  },

  // 加载历史数据
  loadHistoryData() {
    try {
      console.log('🔍 开始加载历史数据...');
      console.log('📊 当前历史数据长度:', this.data.historyData ? this.data.historyData.length : 0);
      
      // 如果已经有Mock数据，不要覆盖
      if (this.data.historyData && this.data.historyData.length > 0) {
        console.log('⚠️ 检测到已有数据，跳过历史数据加载');
        return;
      }
      
      const historyData = wx.getStorageSync('historyData') || [];
      console.log('📦 从存储加载的历史数据:', historyData.length, '条');
      
      if (historyData.length > 0) {
        this.setData({ historyData });
        console.log('✅ 历史数据加载完成:', historyData.length, '条');
      } else {
        console.log('⚠️ 没有找到历史数据');
      }
    } catch (error) {
      console.error('❌ 加载历史数据失败:', error);
    }
  },

  // 生成图表数据
  generateChartData() {
    const { historyData, chartConfig } = this.data;
    
    console.log('🔍 开始生成图表数据...');
    console.log('📊 当前历史数据:', historyData);
    console.log('📊 历史数据长度:', historyData ? historyData.length : 0);
    console.log('⚙️ 图表配置:', chartConfig);
    
    if (!historyData || historyData.length === 0) {
      console.log('⚠️ 没有历史数据，设置空图表');
      this.setData({
        chartData: null,
        dataSummary: {
          recordDays: 0,
          avgCalorieDeficit: 0,
          totalWeightChange: 0,
          avgExerciseTime: 0
        }
      });
      return;
    }

    // 根据时间范围筛选数据
    let filteredData = [...historyData];
    console.log('📅 原始数据数量:', filteredData.length);
    
    if (chartConfig.timeRange === 'custom' && chartConfig.startDate && chartConfig.endDate) {
      // 自定义日期范围
      const startDate = new Date(chartConfig.startDate);
      const endDate = new Date(chartConfig.endDate);
      
      // 根据时间维度限制日期范围
      const maxRange = this.getMaxTimeRange(chartConfig.dimension);
      const actualRange = endDate - startDate;
      
      if (actualRange > maxRange) {
        console.log(`⚠️ 时间范围超过限制，自动调整为最大范围: ${maxRange / (1000 * 60 * 60 * 24)} 天`);
        // 自动调整结束日期
        const adjustedEndDate = new Date(startDate.getTime() + maxRange);
        this.setData({
          'chartConfig.endDate': this.formatDate(adjustedEndDate)
        });
        endDate.setTime(adjustedEndDate.getTime());
      }
      
      console.log('📅 自定义日期范围:', startDate, '到', endDate);
      
      filteredData = historyData.filter(record => {
        const recordDate = new Date(record.date);
        const isInRange = recordDate >= startDate && recordDate <= endDate;
        console.log(`📅 记录日期 ${record.date}: ${isInRange ? '在范围内' : '不在范围内'}`);
        return isInRange;
      });
      console.log('📅 自定义日期范围筛选后数据数量:', filteredData.length);
    } else {
      // 预设时间范围
      const today = new Date();
      let startDate = new Date();
      
      switch (chartConfig.timeRange) {
        case 'week':
          startDate.setDate(today.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(today.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(today.getFullYear() - 1);
          break;
        default:
          // 对于Mock数据，使用一个更合理的时间范围
          startDate = new Date('2022-01-01');
      }
      
      console.log(`📅 ${chartConfig.timeRange} 时间范围:`, startDate, '到', today);
      
      filteredData = historyData.filter(record => {
        const recordDate = new Date(record.date);
        const isInRange = recordDate >= startDate && recordDate <= today;
        console.log(`📅 记录日期 ${record.date}: ${isInRange ? '在范围内' : '不在范围内'}`);
        return isInRange;
      });
      console.log(`📅 ${chartConfig.timeRange} 时间范围筛选后数据数量:`, filteredData.length);
    }

    // 根据图表类型生成不同的数据
    let chartData = null;
    let legends = [];
    
    switch (chartConfig.chartType) {
      case 'weight':
        // 体重变化图表
        const weightData = filteredData.map(record => parseFloat(record.actualWeight) || 0);
        const predictedWeightData = filteredData.map(record => {
          const profileWeight = parseFloat(this.data.userProfile.weight) || 0;
          const actualWeight = parseFloat(record.actualWeight) || profileWeight;
          return actualWeight + (record.predictedWeightChange || 0);
        });
        
        chartData = {
          type: 'line',
          xAxis: filteredData.map(record => record.date),
          series: [
            {
              name: '实际体重',
              data: weightData,
              color: '#4CAF50',
              visible: true
            },
            {
              name: '预测体重',
              data: predictedWeightData,
              color: '#FF9800',
              visible: true
            }
          ],
          maxValue: Math.max(...weightData, ...predictedWeightData),
          yAxisLabels: this.generateYAxisLabels(Math.min(...weightData, ...predictedWeightData), Math.max(...weightData, ...predictedWeightData)),
          smartXAxis: this.generateSmartXAxis(filteredData.map(record => record.date))
        };
        legends = [
          { name: '实际体重', color: '#4CAF50', visible: true },
          { name: '预测体重', color: '#FF9800', visible: true }
        ];
        break;
        
      case 'calories':
        // 热量统计图表
        const calorieData = filteredData.map(record => record.totalCalories || 0);
        const deficitData = filteredData.map(record => record.calorieDeficit || 0);
        
        chartData = {
          type: 'line',
          xAxis: filteredData.map(record => record.date),
          series: [
            {
              name: '摄入热量',
              data: calorieData,
              color: '#2196F3',
              visible: true
            },
            {
              name: '热量缺口',
              data: deficitData,
              color: '#F44336',
              visible: true
            }
          ],
          maxValue: Math.max(...calorieData, ...deficitData),
          yAxisLabels: this.generateYAxisLabels(Math.min(...calorieData, ...deficitData), Math.max(...calorieData, ...deficitData)),
          smartXAxis: this.generateSmartXAxis(filteredData.map(record => record.date))
        };
        legends = [
          { name: '摄入热量', color: '#2196F3', visible: true },
          { name: '热量缺口', color: '#F44336', visible: true }
        ];
        break;
        
      case 'exercise':
        // 运动统计图表
        const exerciseData = filteredData.map(record => record.exerciseCalories || 0);
        const durationData = filteredData.map(record => Math.round((record.exerciseCalories || 0) / 10));
        
        chartData = {
          type: 'line',
          xAxis: filteredData.map(record => record.date),
          series: [
            {
              name: '运动消耗',
              data: exerciseData,
              color: '#9C27B0',
              visible: true
            },
            {
              name: '运动时长',
              data: durationData,
              color: '#00BCD4',
              visible: true
            }
          ],
          maxValue: Math.max(...exerciseData, ...durationData),
          yAxisLabels: this.generateYAxisLabels(Math.min(...exerciseData, ...durationData), Math.max(...exerciseData, ...durationData)),
          smartXAxis: this.generateSmartXAxis(filteredData.map(record => record.date))
        };
        legends = [
          { name: '运动消耗', color: '#9C27B0', visible: true },
          { name: '运动时长', color: '#00BCD4', visible: true }
        ];
        break;
        
      default:
        // 默认体重图表
        const defaultWeightData = filteredData.map(record => parseFloat(record.actualWeight) || 0);
        
        chartData = {
          type: 'line',
          xAxis: filteredData.map(record => record.date),
          series: [
            {
              name: '实际体重',
              data: defaultWeightData,
              color: '#4CAF50',
              visible: true
            }
          ],
          maxValue: Math.max(...defaultWeightData),
          yAxisLabels: this.generateYAxisLabels(Math.min(...defaultWeightData), Math.max(...defaultWeightData)),
          smartXAxis: this.generateSmartXAxis(filteredData.map(record => record.date))
        };
        legends = [
          { name: '实际体重', color: '#4CAF50', visible: true }
        ];
    }

    console.log('📊 生成的图表数据:', chartData);
    console.log('📊 生成的图例:', legends);

    this.setData({
      chartData: chartData,
      chartLegends: legends
    });

    this.calculateDataSummary();
    console.log('✅ 图表数据生成完成');
  },

  // 生成纵轴标签
  generateYAxisLabels(minValue, maxValue) {
    const labels = [];
    const range = maxValue - minValue;
    const step = range / 4; // 5个标签点
    
    for (let i = 0; i <= 4; i++) {
      const value = minValue + step * i;
      const position = 100 - (i * 20); // 从上到下分布
      labels.push({
        value: Math.round(value * 10) / 10, // 保留一位小数
        position: position
      });
    }
    
    return labels;
  },

  // 生成智能横轴标签
  generateSmartXAxis(dates) {
    if (dates.length <= 2) {
      // 如果只有2个或更少的日期，全部显示
      return dates.map((date, index) => ({
        label: date,
        position: (index / (dates.length - 1)) * 100
      }));
    }
    
    // 智能选择标签：首、尾、中间关键点
    const labels = [];
    
    // 第一个标签
    labels.push({
      label: dates[0],
      position: 0
    });
    
    // 中间标签（如果有3个以上日期）
    if (dates.length > 3) {
      const midIndex = Math.floor(dates.length / 2);
      labels.push({
        label: dates[midIndex],
        position: 50
      });
    }
    
    // 最后一个标签
    labels.push({
      label: dates[dates.length - 1],
      position: 100
    });
    
    return labels;
  },

  // 获取最大时间范围（毫秒）
  getMaxTimeRange(dimension) {
    const day = 24 * 60 * 60 * 1000;
    const week = 7 * day;
    const month = 30 * day;
    const year = 365 * day;
    
    switch (dimension) {
      case 'day':
        return month; // 日维度最大1个月
      case 'week':
        return 3 * month; // 周维度最大3个月
      case 'month':
        return year; // 月维度最大1年
      case 'year':
        return 5 * year; // 年维度最大5年
      default:
        return month;
    }
  },

  // 格式化日期为 YYYY-MM-DD
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 计算数据摘要
  calculateDataSummary() {
    const { historyData } = this.data;
    
    if (!historyData || historyData.length === 0) {
      this.setData({
        dataSummary: {
          recordDays: 0,
          avgCalorieDeficit: 0,
          totalWeightChange: 0,
          avgExerciseTime: 0
        }
      });
      return;
    }

    const recordDays = historyData.length;
    const avgCalorieDeficit = historyData.reduce((sum, record) => sum + (record.calorieDeficit || 0), 0) / recordDays;
    const totalWeightChange = historyData.reduce((sum, record) => sum + (record.predictedWeightChange || 0), 0);
    const avgExerciseTime = historyData.reduce((sum, record) => {
      const exerciseTime = record.exercises ? record.exercises.reduce((total, ex) => total + (ex.duration || 0), 0) : 0;
      return sum + exerciseTime;
    }, 0) / recordDays;

    this.setData({
      dataSummary: {
        recordDays,
        avgCalorieDeficit: Math.round(avgCalorieDeficit),
        totalWeightChange: parseFloat(totalWeightChange.toFixed(2)),
        avgExerciseTime: Math.round(avgExerciseTime)
      }
    });
  },

  // 加载知识文章
  async loadKnowledgeArticles() {
    try {
      // 模拟文章数据
      const articles = [
        {
          id: 1,
          title: '科学减肥的基本原理',
          summary: '了解热量缺口、基础代谢率等减肥基础知识',
          category: '减肥技巧',
          difficulty: '入门',
          readTime: '5分钟',
          tags: ['减肥', '基础', '科学'],
          author: '营养师小王',
          publishDate: '2024-01-15',
          likes: 128
        },
        {
          id: 2,
          title: '高蛋白饮食指南',
          summary: '如何通过合理的蛋白质摄入来维持肌肉量',
          category: '营养知识',
          difficulty: '中级',
          readTime: '8分钟',
          tags: ['蛋白质', '营养', '肌肉'],
          author: '健身教练李明',
          publishDate: '2024-01-10',
          likes: 256
        },
        {
          id: 3,
          title: 'HIIT训练完全指南',
          summary: '高强度间歇训练的方法和注意事项',
          category: '运动指导',
          difficulty: '中级',
          readTime: '12分钟',
          tags: ['HIIT', '训练', '燃脂'],
          author: '健身教练张华',
          publishDate: '2024-01-08',
          likes: 189
        }
      ];

      this.setData({
        'knowledgeCenter.articles': articles,
        'knowledgeCenter.allArticles': articles, // 保存所有文章用于搜索
        'knowledgeCenter.searchKeyword': ''
      });
    } catch (error) {
      console.error('加载知识文章失败:', error);
    }
  },

  // 加载食物数据库
  async loadFoodDatabase() {
    try {
      console.log('🍎 加载食物数据库...');
      // 这里可以加载食物数据库
      console.log('✅ 食物数据库加载完成');
    } catch (error) {
      console.error('❌ 加载食物数据库失败:', error);
    }
  },

  // 加载运动数据库
  async loadExerciseDatabase() {
    try {
      console.log('🏃 加载运动数据库...');
      // 这里可以加载运动数据库
      console.log('✅ 运动数据库加载完成');
    } catch (error) {
      console.error('❌ 加载运动数据库失败:', error);
    }
  },

  // 筛选运动
  filterExercises() {
    const { categories, selectedCategory, searchKeyword } = this.data.exerciseDatabase;
    let allExercises = [];

    // 收集所有运动
    categories.forEach(category => {
      const categoryExercises = category.exercises.map(exercise => ({
        ...exercise,
        categoryId: category.id,
        categoryName: category.name
      }));
      allExercises = allExercises.concat(categoryExercises);
    });

    // 按分类筛选
    if (selectedCategory !== 'all') {
      allExercises = allExercises.filter(exercise => exercise.categoryId === selectedCategory);
    }

    // 按关键词搜索
    if (searchKeyword) {
      allExercises = allExercises.filter(exercise => 
        exercise.name.toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }

    // 按首字母排序
    allExercises.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));

    this.setData({
      'exerciseDatabase.filteredExercises': allExercises
    });
  },

  // 筛选食物
  filterFoods() {
    const { categories, selectedCategory, searchKeyword } = this.data.foodDatabase;
    let allFoods = [];

    // 收集所有食物
    categories.forEach(category => {
      const categoryFoods = category.foods.map(food => ({
        ...food,
        categoryId: category.id,
        categoryName: category.name
      }));
      allFoods = allFoods.concat(categoryFoods);
    });

    // 按分类筛选
    if (selectedCategory !== 'all') {
      allFoods = allFoods.filter(food => food.categoryId === selectedCategory);
    }

    // 按关键词搜索
    if (searchKeyword) {
      allFoods = allFoods.filter(food => 
        food.name.toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }

    // 按首字母排序
    allFoods.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));

    this.setData({
      'foodDatabase.filteredFoods': allFoods
    });
  },

  // 筛选文章
  filterArticles() {
    const { allArticles, activeCategory, searchKeyword, selectedDifficulty } = this.data.knowledgeCenter;
    const categories = this.data.knowledgeCenter.categories;
    
    let filteredArticles = [...allArticles];

    // 按分类筛选
    if (activeCategory >= 0) {
      const categoryName = categories[activeCategory];
      filteredArticles = filteredArticles.filter(article => article.category === categoryName);
    }

    // 按关键词搜索
    if (searchKeyword) {
      filteredArticles = filteredArticles.filter(article => 
        article.title.includes(searchKeyword) || 
        article.summary.includes(searchKeyword) ||
        article.tags.some(tag => tag.includes(searchKeyword))
      );
    }

    // 按难度筛选
    if (selectedDifficulty !== 'all') {
      filteredArticles = filteredArticles.filter(article => article.difficulty === selectedDifficulty);
    }

    this.setData({
      'knowledgeCenter.articles': filteredArticles
    });
  },

  // 加载设置
  loadSettings() {
    try {
      let settings = wx.getStorageSync('settings');
      
      // 如果没有设置，使用默认设置
      if (!settings) {
        settings = {
          theme: 'light',
          language: 'zh-CN',
          notifications: {
            enabled: true,
            reminder: true,
            achievement: true
          },
          units: {
            weight: 'kg',
            height: 'cm',
            calories: 'kcal'
          },
          privacy: {
            dataSharing: false,
            analytics: true
          }
        };
        
        // 保存默认设置
        wx.setStorageSync('settings', settings);
      }
      
      // 确保units对象存在
      if (!settings.units) {
        settings.units = {
          weight: 'kg',
          height: 'cm',
          calories: 'kcal'
        };
      }
      
      this.setData({ settings });
      console.log('设置加载完成:', settings);
    } catch (error) {
      console.error('加载设置失败:', error);
      // 使用默认设置
      const defaultSettings = {
        theme: 'light',
        language: 'zh-CN',
        notifications: {
          enabled: true,
          reminder: true,
          achievement: true
        },
        units: {
          weight: 'kg',
          height: 'cm',
          calories: 'kcal'
        },
        privacy: {
          dataSharing: false,
          analytics: true
        }
      };
      
      this.setData({ settings: defaultSettings });
    }
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 显示食物选择器
  addFood() {
    this.setData({
      'foodDatabase.showFoodPicker': true,
      'foodDatabase.searchKeyword': '',
      'foodDatabase.selectedCategory': 'all'
    });
    this.filterFoods();
  },

  // 隐藏食物选择器
  hideFoodPicker() {
    this.setData({
      'foodDatabase.showFoodPicker': false
    });
  },

  // 食物分类选择
  selectFoodCategory(e) {
    const { category } = e.currentTarget.dataset;
    this.setData({
      'foodDatabase.selectedCategory': category
    });
    this.filterFoods();
  },

  // 食物搜索
  searchFood(e) {
    const { value } = e.detail;
    this.setData({
      'foodDatabase.searchKeyword': value
    });
    this.filterFoods();
  },

  // 从食物数据库选择食物
  selectFoodFromDatabase(e) {
    const { food } = e.currentTarget.dataset;
    
    this.setData({
      'weightInputModal.show': true,
      'weightInputModal.title': `添加 ${food.name}`,
      'weightInputModal.placeholder': `请输入重量(${food.unit})`,
      'weightInputModal.value': '',
      'weightInputModal.food': food,
      'weightInputModal.exercise': null,
      'weightInputModal.type': 'food'
    });
    this.hideFoodPicker();
  },

  // 自定义添加食物
  addCustomFood() {
    wx.showModal({
      title: '自定义食物',
      editable: true,
      placeholderText: '请输入食物名称,重量,热量(逗号分隔)',
      success: (res) => {
        if (res.confirm && res.content) {
          const input = res.content.split(',');
          if (input.length >= 3) {
            const name = input[0].trim();
            const weight = parseFloat(input[1].trim());
            const calories = parseInt(input[2].trim());
            
            if (name && !isNaN(weight) && !isNaN(calories)) {
              const foodName = `${name}(${weight}g)`;
              this.directAddFoodWithWeight(foodName, weight, calories, null);
              this.hideFoodPicker();
            } else {
              wx.showToast({
                title: '请输入正确格式',
                icon: 'none'
              });
            }
          } else {
            wx.showToast({
              title: '格式：食物名称,重量,热量',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 快速添加食物 (已弃用，使用新的食物选择器)
  quickAddFood(e) {
    // 直接打开食物选择器
    this.addFood();
  },

    // 直接添加食物到记录
  directAddFood(name, calories) {
    const currentTime = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const newFood = {
      name: name,
              calories: calories,
      time: currentTime,
      id: Date.now(),
      weight: null,
      sourceFood: null
    };

    const foods = [...this.data.dailyRecord.foods, newFood];
    
    this.setData({
      'dailyRecord.foods': foods
    });

    this.calculateDailyStats();
    this.saveDailyRecord();

    wx.showToast({
      title: '添加成功',
      icon: 'success'
    });
  },

  // 添加带重量的食物到记录
  directAddFoodWithWeight(name, weight, calories, sourceFood) {
    const currentTime = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const newFood = {
      name: name,
      calories: calories,
      weight: weight,
      time: currentTime,
      id: Date.now(),
      sourceFood: sourceFood // 保存原始食物信息用于编辑
    };

    const foods = [...this.data.dailyRecord.foods, newFood];

            this.setData({
              'dailyRecord.foods': foods
            });

            this.calculateDailyStats();
            this.saveDailyRecord();

    wx.showToast({
      title: '添加成功',
      icon: 'success'
    });
  },

  // 删除食物
  removeFood(e) {
    const { index } = e.currentTarget.dataset;
    const foods = this.data.dailyRecord.foods.filter((_, i) => i !== parseInt(index));

    this.setData({
      'dailyRecord.foods': foods
    });

    this.calculateDailyStats();
    this.saveDailyRecord();
  },

    // 编辑食物名称
  editFoodName(e) {
    const { index } = e.currentTarget.dataset;
    const food = this.data.dailyRecord.foods[index];
    
    wx.showModal({
      title: '编辑食物名称',
      editable: true,
      placeholderText: food.name,
      success: (res) => {
        if (res.confirm && res.content) {
          const name = res.content.trim();
          if (name) {
            const foods = [...this.data.dailyRecord.foods];
            foods[index] = { ...food, name };

            this.setData({
              'dailyRecord.foods': foods
            });

            this.calculateDailyStats();
            this.saveDailyRecord();
          }
        }
      }
    });
  },

  // 编辑食物重量
  editFoodWeight(e) {
    const { index } = e.currentTarget.dataset;
    const food = this.data.dailyRecord.foods[index];
    
    if (food.sourceFood && food.weight) {
      // 有原始食物信息，可以重新计算热量
      wx.showModal({
        title: '编辑食物重量',
        editable: true,
        placeholderText: `${food.weight}`,
        success: (res) => {
          if (res.confirm && res.content) {
            const weight = parseFloat(res.content);
            if (!isNaN(weight) && weight > 0) {
              // 重新计算热量
              const calories = Math.round((food.sourceFood.calories * weight) / 100);
              const name = `${food.sourceFood.name}(${weight}g)`;
              
    const foods = [...this.data.dailyRecord.foods];
              foods[index] = { ...food, name, weight, calories };

    this.setData({
      'dailyRecord.foods': foods
    });

    this.calculateDailyStats();
    this.saveDailyRecord();
            }
          }
        }
      });
    } else {
      // 没有原始食物信息，只能直接编辑热量
      wx.showModal({
        title: '编辑热量',
        editable: true,
        placeholderText: `${food.calories}`,
        success: (res) => {
          if (res.confirm && res.content) {
            const calories = parseInt(res.content);
            if (!isNaN(calories) && calories > 0) {
              const foods = [...this.data.dailyRecord.foods];
              foods[index] = { ...food, calories };
              
    this.setData({
                'dailyRecord.foods': foods
    });

    this.calculateDailyStats();
    this.saveDailyRecord();
            }
          }
        }
      });
    }
  },

  // 切换食物列表显示
  toggleFoodList() {
    this.setData({
      'dailyRecord.showFoodList': !this.data.dailyRecord.showFoodList
    });
  },

  // 切换运动列表显示
  toggleExerciseList() {
    this.setData({
      'dailyRecord.showExerciseList': !this.data.dailyRecord.showExerciseList
    });
  },

  // 显示重量输入弹窗
  showWeightInputModal(title, placeholder, food = null, exercise = null, type = 'food') {
    this.setData({
      'weightInputModal.show': true,
      'weightInputModal.title': title,
      'weightInputModal.placeholder': placeholder,
      'weightInputModal.value': '',
      'weightInputModal.food': food,
      'weightInputModal.exercise': exercise,
      'weightInputModal.type': type
    });
  },

  // 隐藏重量输入弹窗
  hideWeightInputModal() {
    this.setData({
      'weightInputModal.show': false,
      'weightInputModal.value': ''
    });
  },

  // 重量输入框值变化
  onWeightInputChange(e) {
    // 处理input事件
    if (e.detail && e.detail.value !== undefined) {
      const { value } = e.detail;
      this.setData({
        'weightInputModal.value': value
      });
    }
    // 处理按钮点击事件
    else if (e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.value) {
      const { value } = e.currentTarget.dataset;
      this.setData({
        'weightInputModal.value': value
      });
    }
  },

  // 确认重量输入
  confirmWeightInput() {
    const { value, food, exercise, type } = this.data.weightInputModal;
    
    if (!value || isNaN(parseFloat(value)) || parseFloat(value) <= 0) {
      wx.showToast({
        title: '请输入正确的数值',
        icon: 'none'
      });
      return;
    }

    const weight = parseFloat(value);

    if (type === 'food' && food) {
      // 根据重量计算热量
      const calories = Math.round((food.calories * weight) / 100);
      const foodName = `${food.name}(${weight}g)`;
      this.directAddFoodWithWeight(foodName, weight, calories, food);
      this.hideWeightInputModal();
    } else if (type === 'exercise' && exercise) {
      // 处理运动相关逻辑
      this.handleExerciseInput(exercise, weight);
      this.hideWeightInputModal();
    }
  },

  // 处理运动输入
  handleExerciseInput(exercise, value) {
    if (exercise.type === 'time') {
      const calories = Math.round(exercise.caloriesPerMinute * value);
      const exerciseName = `${exercise.name}(${value}${exercise.unit})`;
      this.directAddExerciseWithDetails(exerciseName, value, calories, exercise);
    } else if (exercise.type === 'reps') {
      const reps = parseInt(value);
      const calories = Math.round(exercise.caloriesPerRep * reps);
      const exerciseName = `${exercise.name}(${reps}${exercise.unit})`;
      this.directAddExerciseWithDetails(exerciseName, reps, calories, exercise);
    }
  },

  // 显示运动选择器
  addExercise() {
    this.setData({
      'exerciseDatabase.showExercisePicker': true,
      'exerciseDatabase.searchKeyword': '',
      'exerciseDatabase.selectedCategory': 'all'
    });
    this.filterExercises();
  },

  // 隐藏运动选择器
  hideExercisePicker() {
    this.setData({
      'exerciseDatabase.showExercisePicker': false
    });
  },

  // 运动分类选择
  selectExerciseCategory(e) {
    const { category } = e.currentTarget.dataset;
    this.setData({
      'exerciseDatabase.selectedCategory': category
    });
    this.filterExercises();
  },

  // 运动搜索
  searchExercise(e) {
    const { value } = e.detail;
    this.setData({
      'exerciseDatabase.searchKeyword': value
    });
    this.filterExercises();
  },

  // 从运动数据库选择运动
  selectExerciseFromDatabase(e) {
    const { exercise } = e.currentTarget.dataset;
    
        if (exercise.type === 'time') {
      // 时间类运动
      this.setData({
        'weightInputModal.show': true,
        'weightInputModal.title': `添加 ${exercise.name}`,
        'weightInputModal.placeholder': `请输入运动时长(${exercise.unit})`,
        'weightInputModal.value': '',
        'weightInputModal.food': null,
        'weightInputModal.exercise': exercise,
        'weightInputModal.type': 'exercise'
      });
      this.hideExercisePicker();
    } else if (exercise.type === 'reps') {
      // 次数类运动
      this.setData({
        'weightInputModal.show': true,
        'weightInputModal.title': `添加 ${exercise.name}`,
        'weightInputModal.placeholder': `请输入次数(${exercise.unit})`,
        'weightInputModal.value': '',
        'weightInputModal.food': null,
        'weightInputModal.exercise': exercise,
        'weightInputModal.type': 'exercise'
      });
      this.hideExercisePicker();
    } else if (exercise.type === 'reps_weight') {
      // 次数+重量类运动
      wx.showModal({
        title: `添加 ${exercise.name}`,
        editable: true,
        placeholderText: `请输入"次数,重量"，如"10,50"`,
      success: (res) => {
          if (res.confirm && res.content) {
            const input = res.content.split(',');
            if (input.length >= 2) {
              const reps = parseInt(input[0].trim());
              const weight = parseFloat(input[1].trim());
              
              if (!isNaN(reps) && !isNaN(weight) && reps > 0 && weight >= 0) {
                const calories = Math.round(exercise.caloriesPerRep * reps * (1 + weight * 0.01));
                const exerciseName = `${exercise.name}(${reps}${exercise.unit},${weight}${exercise.weightUnit})`;
                this.directAddExerciseWithDetails(exerciseName, reps, calories, exercise, weight);
                this.hideExercisePicker();
              } else {
                wx.showToast({
                  title: '请输入正确的格式',
                  icon: 'none'
                });
              }
            } else {
              wx.showToast({
                title: '格式：次数,重量',
                icon: 'none'
              });
            }
          }
        }
      });
    }
  },

  // 自定义添加运动
  addCustomExercise() {
    wx.showModal({
      title: '自定义运动',
      editable: true,
      placeholderText: '请输入运动名称,时长,热量(逗号分隔)',
      success: (res) => {
        if (res.confirm && res.content) {
          const input = res.content.split(',');
          if (input.length >= 3) {
            const name = input[0].trim();
            const duration = parseFloat(input[1].trim());
            const calories = parseInt(input[2].trim());
            
            if (name && !isNaN(duration) && !isNaN(calories)) {
              const exerciseName = `${name}(${duration}分钟)`;
              this.directAddExerciseWithDetails(exerciseName, duration, calories, null);
              this.hideExercisePicker();
            } else {
              wx.showToast({
                title: '请输入正确格式',
                icon: 'none'
              });
            }
          } else {
            wx.showToast({
              title: '格式：运动名称,时长,热量',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 显示运动时长输入框
  showExerciseDurationModal(exerciseName) {
    wx.showModal({
      title: `添加${exerciseName}`,
      editable: true,
      placeholderText: '请输入运动时长(分钟)',
      success: (res) => {
        if (res.confirm && res.content) {
          const duration = parseInt(res.content);
          if (!isNaN(duration) && duration > 0) {
            const calories = this.calculateExerciseCalories(exerciseName, duration);
            this.directAddExercise(exerciseName, duration, calories);
          } else {
            wx.showToast({
              title: '请输入正确的时长',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 显示自定义运动输入框
  showCustomExerciseModal() {
    wx.showModal({
      title: '自定义运动',
      editable: true,
      placeholderText: '运动名称,时长(分钟),消耗热量',
      success: (res) => {
        if (res.confirm && res.content) {
          const input = res.content.split(',');
          if (input.length >= 3) {
            const name = input[0].trim();
            const duration = parseInt(input[1].trim());
            const calories = parseInt(input[2].trim());
            
            if (name && !isNaN(duration) && !isNaN(calories)) {
              this.directAddExercise(name, duration, calories);
            } else {
              wx.showToast({
                title: '请输入正确格式',
                icon: 'none'
              });
            }
          } else {
            wx.showToast({
              title: '格式：运动名称,时长,热量',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 计算运动消耗热量
  calculateExerciseCalories(exerciseName, duration) {
    const weight = parseFloat(this.data.userProfile.weight) || 60;

    // MET值 (代谢当量)
    const metValues = {
      '跑步': 8.0,
      '游泳': 6.0,
      '骑车': 5.5,
      '健身': 4.5,
      '瑜伽': 3.0,
      '快走': 3.5,
      '登山': 7.0
    };

    const met = metValues[exerciseName] || 4.0;
    // 热量计算公式：METs × 体重(kg) × 时间(小时)
    const calories = Math.round(met * weight * (duration / 60));
    
    return calories;
  },

  // 添加带详细信息的运动到记录
  directAddExerciseWithDetails(name, value, calories, sourceExercise, weight = null) {
    const currentTime = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const newExercise = {
      name: name,
      value: value, // 可能是时长、次数等
      calories: calories,
      time: currentTime,
      id: Date.now(),
      sourceExercise: sourceExercise, // 保存原始运动信息用于编辑
      weight: weight
    };

    const exercises = [...this.data.dailyRecord.exercises, newExercise];
    
    this.setData({
      'dailyRecord.exercises': exercises
    });

    this.calculateDailyStats();
    this.saveDailyRecord();

    wx.showToast({
      title: '添加成功',
      icon: 'success'
    });
  },

  // 直接添加运动到记录（保持兼容性）
  directAddExercise(name, duration, calories) {
    this.directAddExerciseWithDetails(name, duration, calories, null);
  },

  // 删除运动
  removeExercise(e) {
    const { index } = e.currentTarget.dataset;
    const exercises = this.data.dailyRecord.exercises.filter((_, i) => i !== parseInt(index));

    this.setData({
      'dailyRecord.exercises': exercises
    });

    this.calculateDailyStats();
    this.saveDailyRecord();
  },

  // 编辑运动名称
  editExerciseName(e) {
    const { index } = e.currentTarget.dataset;
    const exercise = this.data.dailyRecord.exercises[index];
    
    wx.showModal({
      title: '编辑运动名称',
      editable: true,
      placeholderText: exercise.name,
      success: (res) => {
        if (res.confirm && res.content) {
          const name = res.content.trim();
          if (name) {
    const exercises = [...this.data.dailyRecord.exercises];
            exercises[index] = { ...exercise, name };

    this.setData({
      'dailyRecord.exercises': exercises
    });

    this.calculateDailyStats();
    this.saveDailyRecord();
          }
        }
      }
    });
  },

  // 编辑运动数值
  editExerciseValue(e) {
    const { index } = e.currentTarget.dataset;
    const exercise = this.data.dailyRecord.exercises[index];
    
    if (exercise.sourceExercise && exercise.value) {
      // 有原始运动信息，可以重新计算热量
      const sourceExercise = exercise.sourceExercise;
      
      if (sourceExercise.type === 'time') {
        wx.showModal({
          title: '编辑运动时长',
          editable: true,
          placeholderText: `${exercise.value}`,
          success: (res) => {
            if (res.confirm && res.content) {
              const value = parseFloat(res.content);
              if (!isNaN(value) && value > 0) {
                const calories = Math.round(sourceExercise.caloriesPerMinute * value);
                const name = `${sourceExercise.name}(${value}${sourceExercise.unit})`;
                
                const exercises = [...this.data.dailyRecord.exercises];
                exercises[index] = { ...exercise, name, value, calories };
                
                this.setData({
                  'dailyRecord.exercises': exercises
                });

                this.calculateDailyStats();
                this.saveDailyRecord();
              }
            }
          }
        });
      } else if (sourceExercise.type === 'reps') {
        wx.showModal({
          title: '编辑运动次数',
          editable: true,
          placeholderText: `${exercise.value}`,
          success: (res) => {
            if (res.confirm && res.content) {
              const value = parseInt(res.content);
              if (!isNaN(value) && value > 0) {
                const calories = Math.round(sourceExercise.caloriesPerRep * value);
                const name = `${sourceExercise.name}(${value}${sourceExercise.unit})`;
                
                const exercises = [...this.data.dailyRecord.exercises];
                exercises[index] = { ...exercise, name, value, calories };

    this.setData({
                  'dailyRecord.exercises': exercises
                });

                this.calculateDailyStats();
                this.saveDailyRecord();
              }
            }
          }
        });
      } else if (sourceExercise.type === 'reps_weight') {
        wx.showModal({
          title: '编辑运动参数',
          editable: true,
          placeholderText: `${exercise.value},${exercise.weight || 0}`,
          success: (res) => {
            if (res.confirm && res.content) {
              const input = res.content.split(',');
              if (input.length >= 2) {
                const value = parseInt(input[0].trim());
                const weight = parseFloat(input[1].trim());
                
                if (!isNaN(value) && !isNaN(weight) && value > 0 && weight >= 0) {
                  const calories = Math.round(sourceExercise.caloriesPerRep * value * (1 + weight * 0.01));
                  const name = `${sourceExercise.name}(${value}${sourceExercise.unit},${weight}${sourceExercise.weightUnit})`;
                  
                  const exercises = [...this.data.dailyRecord.exercises];
                  exercises[index] = { ...exercise, name, value, calories, weight };
                  
                  this.setData({
                    'dailyRecord.exercises': exercises
                  });

                  this.calculateDailyStats();
                  this.saveDailyRecord();
                }
              }
            }
          }
        });
      }
    } else {
      // 没有原始运动信息，只能直接编辑热量
      wx.showModal({
        title: '编辑运动热量',
        editable: true,
        placeholderText: `${exercise.calories}`,
        success: (res) => {
          if (res.confirm && res.content) {
            const calories = parseInt(res.content);
            if (!isNaN(calories) && calories > 0) {
              const exercises = [...this.data.dailyRecord.exercises];
              exercises[index] = { ...exercise, calories };
              
              this.setData({
                'dailyRecord.exercises': exercises
              });

              this.calculateDailyStats();
              this.saveDailyRecord();
            }
          }
        }
      });
    }
  },

  // 更新水分摄入
  updateWater(e) {
    const { value } = e.detail;
    this.setData({
      'dailyRecord.water': parseInt(value) || 0
    });
  },

  // 保存水分摄入
  saveWater() {
    this.saveDailyRecord();
    wx.showToast({
      title: '水分记录已保存',
      icon: 'success'
    });
  },

  // 更新今日体重
  updateActualWeight(e) {
    const { value } = e.detail;
    this.setData({
      'dailyRecord.actualWeight': value
    });
  },

  // 保存今日体重
  saveActualWeight() {
    const weight = parseFloat(this.data.dailyRecord.actualWeight);
    if (!weight || weight <= 0) {
      wx.showToast({
        title: '请输入正确的体重',
        icon: 'none'
      });
      return;
    }

    // 检查今天是否已经记录过体重
    const today = this.formatDate(new Date());
    const existingRecord = this.data.historyData.find(record => 
      record.date === today && record.actualWeight
    );

    if (existingRecord) {
      wx.showModal({
        title: '覆盖确认',
        content: '今天已记录体重，是否覆盖？',
        success: (res) => {
          if (res.confirm) {
            this.doSaveActualWeight();
          }
        }
      });
    } else {
      this.doSaveActualWeight();
    }
  },

  // 执行保存体重
  doSaveActualWeight() {
    this.saveDailyRecord();
    wx.showToast({
      title: '体重记录已保存',
      icon: 'success'
    });
  },

  // 保存每日记录
  saveDailyRecord() {
    const today = this.formatDate(new Date());
    let historyData = [...this.data.historyData];
    
    // 查找今天的记录
    const todayIndex = historyData.findIndex(record => record.date === today);
    
    if (todayIndex >= 0) {
      // 更新现有记录
      historyData[todayIndex] = { ...this.data.dailyRecord };
      } else {
      // 添加新记录
        historyData.push({ ...this.data.dailyRecord });
      }

    // 按日期排序（最新的在前）
      historyData.sort((a, b) => new Date(b.date) - new Date(a.date));

      this.setData({ historyData });

    try {
      wx.setStorageSync('historyData', historyData);
    } catch (error) {
      console.error('保存历史数据失败:', error);
    }
  },

  // 知识中心相关方法
  searchArticles(e) {
    const { value } = e.detail;
    this.setData({
      'knowledgeCenter.searchKeyword': value
    });
    this.filterArticles();
  },

  switchKnowledgeCategory(e) {
    const { index } = e.currentTarget.dataset;
    this.setData({
      'knowledgeCenter.activeCategory': parseInt(index)
    });
    this.filterArticles();
  },

  filterByDifficulty(e) {
    const { difficulty } = e.currentTarget.dataset;
    this.setData({
      'knowledgeCenter.selectedDifficulty': difficulty
    });
    this.filterArticles();
  },

  sortByPopularity() {
    const articles = [...this.data.knowledgeCenter.articles];
    articles.sort((a, b) => b.likes - a.likes);
    this.setData({
      'knowledgeCenter.articles': articles
    });
  },

  sortByDate() {
    const articles = [...this.data.knowledgeCenter.articles];
    articles.sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
    this.setData({
      'knowledgeCenter.articles': articles
    });
  },

  // 难度选择器变化
  onDifficultyChange(e) {
    const difficultyOptions = ['all', '入门', '中级'];
    const index = parseInt(e.detail.value);
    const difficulty = difficultyOptions[index];
    
    this.setData({
      'knowledgeCenter.difficultyIndex': index,
      'knowledgeCenter.selectedDifficulty': difficulty
    });
    this.filterArticles();
  },

  // 排序选择器变化
  onSortChange(e) {
    const sortOptions = ['popularity', 'date'];
    const index = parseInt(e.detail.value);
    const sortType = sortOptions[index];
    
    this.setData({
      'knowledgeCenter.sortIndex': index,
      'knowledgeCenter.sortType': sortType
    });

    if (sortType === 'popularity') {
      this.sortByPopularity();
    } else {
      this.sortByDate();
    }
  },

  viewArticle(e) {
    const { id } = e.currentTarget.dataset;
    wx.showToast({
      title: '文章详情开发中',
      icon: 'none'
    });
  },

  likeArticle(e) {
    const { id } = e.currentTarget.dataset;
    const articles = [...this.data.knowledgeCenter.articles];
    const articleIndex = articles.findIndex(article => article.id === parseInt(id));
    
    if (articleIndex >= 0) {
      articles[articleIndex].likes += 1;
      this.setData({
        'knowledgeCenter.articles': articles
      });
    }
  },

  // 设置相关方法
  toggleModule(e) {
    const { module } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`settings.modules.${module}.enabled`]: value
    });

    this.saveSettings();
  },

  toggleNotification(e) {
    const { notification } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`settings.notifications.${notification}`]: value
    });

    this.saveSettings();
  },

  changeUnit(e) {
    console.log('🔄 单位转换事件触发:', e);
    
    const unit = e.currentTarget.dataset.unit;
    const value = parseInt(e.detail.value);
    
    console.log('🔄 单位转换开始:', { unit, value });
    
    // 定义单位映射
    const unitMaps = {
      weight: ['kg', 'lb'],
      height: ['cm', 'ft'],
      calories: ['kcal', 'kJ']
    };
    
    const selectedUnit = unitMaps[unit][value];
    console.log('🎯 选择的单位:', selectedUnit);
    
    // 确保settings对象存在
    if (!this.data.settings) {
      this.data.settings = {};
    }
    if (!this.data.settings.units) {
      this.data.settings.units = {};
    }
    
    // 获取旧单位
    const oldUnit = this.data.settings.units[unit];
    console.log('🔄 单位转换:', oldUnit, '->', selectedUnit);
    
    // 更新设置
    this.setData({
      [`settings.units.${unit}`]: selectedUnit
    });
    
    console.log('✅ 设置已更新:', this.data.settings.units);
    
    // 转换相关数据
    this.convertDataToNewUnit(unit, oldUnit, selectedUnit);
    
    // 保存设置
    this.saveSettings();
    
    // 显示提示
    const unitNames = {
      weight: '体重',
      height: '身高',
      calories: '热量'
    };
    
    wx.showToast({
      title: `${unitNames[unit]}单位已更改为 ${selectedUnit}`,
      icon: 'success'
    });
  },

  // 转换数据到新单位
  convertDataToNewUnit(unitType, oldUnit, newUnit) {
    console.log('🔄 开始转换数据:', { unitType, oldUnit, newUnit });
    
    if (oldUnit === newUnit) {
      console.log('⚠️ 单位相同，无需转换');
      return;
    }

    // 转换用户档案
    if (this.data.userProfile) {
      const profile = { ...this.data.userProfile };
      
      if (unitType === 'weight') {
        if (oldUnit === 'kg' && newUnit === 'lb') {
          profile.weight = (parseFloat(profile.weight) * 2.20462).toFixed(1);
          profile.targetWeight = profile.targetWeight ? (parseFloat(profile.targetWeight) * 2.20462).toFixed(1) : '';
        } else if (oldUnit === 'lb' && newUnit === 'kg') {
          profile.weight = (parseFloat(profile.weight) / 2.20462).toFixed(1);
          profile.targetWeight = profile.targetWeight ? (parseFloat(profile.targetWeight) / 2.20462).toFixed(1) : '';
        }
      } else if (unitType === 'height') {
        if (oldUnit === 'cm' && newUnit === 'ft') {
          const cm = parseFloat(profile.height);
          const feet = Math.floor(cm / 30.48);
          const inches = Math.round((cm % 30.48) / 2.54);
          profile.height = `${feet}'${inches}"`;
        } else if (oldUnit === 'ft' && newUnit === 'cm') {
          // 假设格式为 "5'8""
          const match = profile.height.match(/(\d+)'(\d+)"/);
          if (match) {
            const feet = parseInt(match[1]);
            const inches = parseInt(match[2]);
            const cm = Math.round(feet * 30.48 + inches * 2.54);
            profile.height = cm.toString();
          }
        }
      }
      
      this.setData({ userProfile: profile });
      console.log('✅ 用户档案已转换:', profile);
    }

    // 转换历史数据
    if (this.data.historyData && this.data.historyData.length > 0) {
      const historyData = this.data.historyData.map(record => {
        const newRecord = { ...record };
        
        if (unitType === 'weight') {
          if (oldUnit === 'kg' && newUnit === 'lb') {
            newRecord.actualWeight = record.actualWeight ? (parseFloat(record.actualWeight) * 2.20462).toFixed(1) : '';
          } else if (oldUnit === 'lb' && newUnit === 'kg') {
            newRecord.actualWeight = record.actualWeight ? (parseFloat(record.actualWeight) / 2.20462).toFixed(1) : '';
          }
        }
        
        if (unitType === 'calories') {
          if (oldUnit === 'kcal' && newUnit === 'kJ') {
            newRecord.totalCalories = Math.round(record.totalCalories * 4.184);
            newRecord.calorieDeficit = Math.round(record.calorieDeficit * 4.184);
          } else if (oldUnit === 'kJ' && newUnit === 'kcal') {
            newRecord.totalCalories = Math.round(record.totalCalories / 4.184);
            newRecord.calorieDeficit = Math.round(record.calorieDeficit / 4.184);
          }
        }
        
        return newRecord;
      });
      
      this.setData({ historyData });
      console.log('✅ 历史数据已转换，数量:', historyData.length);
    }

    // 转换每日记录
    if (this.data.dailyRecord) {
      const dailyRecord = { ...this.data.dailyRecord };
      
      if (unitType === 'weight') {
        if (oldUnit === 'kg' && newUnit === 'lb') {
          dailyRecord.actualWeight = dailyRecord.actualWeight ? (parseFloat(dailyRecord.actualWeight) * 2.20462).toFixed(1) : '';
        } else if (oldUnit === 'lb' && newUnit === 'kg') {
          dailyRecord.actualWeight = dailyRecord.actualWeight ? (parseFloat(dailyRecord.actualWeight) / 2.20462).toFixed(1) : '';
        }
      }
      
      if (unitType === 'calories') {
        if (oldUnit === 'kcal' && newUnit === 'kJ') {
          dailyRecord.totalCalories = Math.round(dailyRecord.totalCalories * 4.184);
          dailyRecord.calorieDeficit = Math.round(dailyRecord.calorieDeficit * 4.184);
        } else if (oldUnit === 'kJ' && newUnit === 'kcal') {
          dailyRecord.totalCalories = Math.round(dailyRecord.totalCalories / 4.184);
          dailyRecord.calorieDeficit = Math.round(dailyRecord.calorieDeficit / 4.184);
        }
      }
      
      this.setData({ dailyRecord });
      console.log('✅ 每日记录已转换:', dailyRecord);
    }

    // 重新计算代谢数据
    this.calculateMetabolism();
    
    // 重新生成图表数据
    this.generateChartData();
    
    console.log('✅ 所有数据转换完成');
  },

  saveSettings() {
    try {
      wx.setStorageSync('settings', this.data.settings);
      wx.showToast({
        title: '设置已保存',
        icon: 'success'
      });
    } catch (error) {
      console.error('保存设置失败:', error);
    }
  },

  // 数据管理方法
  exportData() {
    wx.showToast({
      title: '导出功能开发中',
      icon: 'none'
    });
  },

  importData() {
    wx.showToast({
      title: '导入功能开发中',
      icon: 'none'
    });
  },

  resetSettings() {
    wx.showModal({
      title: '重置确认',
      content: '确定要重置所有设置吗？',
      success: (res) => {
        if (res.confirm) {
      this.setData({
            settings: {
              modules: {
                profile: { enabled: true, order: 0 },
                daily: { enabled: true, order: 1 },
                analytics: { enabled: true, order: 2 },
                knowledge: { enabled: true, order: 3 },
                settings: { enabled: true, order: 4 }
              },
              notifications: {
                dailyReminder: true,
                weightReminder: true,
                exerciseReminder: true
              },
              units: {
                weight: 'kg',
                height: 'cm',
                calories: 'kcal'
              }
            }
          });
          
          this.saveSettings();
        }
      }
    });
  },

  clearAllData() {
    wx.showModal({
      title: '危险操作',
      content: '确定要清除所有数据吗？此操作不可恢复！',
      confirmColor: '#ff4757',
      success: (res) => {
        if (res.confirm) {
          try {
            // 清除本地存储
            wx.removeStorageSync('userProfile');
            wx.removeStorageSync('historyData');
            wx.removeStorageSync('settings');
            
            // 重置到初始状态
            this.setData({
              userProfile: {
                height: '',
                weight: '',
                age: '',
                gender: 'male',
                activityLevel: 'moderate',
                goal: 'lose_weight',
                targetWeight: '',
                targetDate: ''
              },
              historyData: [],
              dailyRecord: {
                date: '',
                foods: [],
                water: 0,
                totalCalories: 0,
                calorieDeficit: 0,
                predictedWeightChange: 0,
                exercises: [],
                actualWeight: ''
              },
              metabolismData: {
                bmr: 0,
                tdee: 0,
                bmi: 0,
                bodyFat: 0,
                waterContent: 0,
                idealWeight: 0,
                bmiCategory: '',
                bodyFatCategory: '',
                metabolicAge: 0,
                leanBodyMass: 0
              }
            });

            // 重新初始化应用
            this.initializeApp();
            
            wx.showToast({
              title: '数据已清除',
              icon: 'success'
            });
          } catch (error) {
            console.error('清除数据失败:', error);
            wx.showToast({
              title: '清除失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 图表类型选择器变化
  onChartTypeChange(e) {
    const chartTypes = ['weight', 'calories', 'exercise'];
    const chartTypeTexts = ['体重变化', '热量统计', '运动数据'];
    const index = parseInt(e.detail.value);
    const chartType = chartTypes[index];
    const chartTypeText = chartTypeTexts[index];
    
    this.setData({
      'chartConfig.chartTypeIndex': index,
      'chartConfig.chartTypeText': chartTypeText,
      'chartConfig.chartType': chartType
    });
    this.generateChartData();
  },

  // 时间范围选择器变化
  onTimeRangeChange(e) {
    const timeRanges = ['week', 'month', 'year', 'custom'];
    const timeRangeTexts = ['近一周', '近一个月', '近一年', '自定义'];
    const index = parseInt(e.detail.value);
    const timeRange = timeRanges[index];
    const timeRangeText = timeRangeTexts[index];
    
    this.setData({
      'chartConfig.timeRangeIndex': index,
      'chartConfig.timeRangeText': timeRangeText,
      'chartConfig.timeRange': timeRange
    });
    
    // 如果不是自定义，自动设置日期范围
    if (timeRange !== 'custom') {
      this.setTimeRangeDates(timeRange);
    }
    
    this.generateChartData();
  },

  // 设置时间范围对应的日期
  setTimeRangeDates(timeRange) {
    const today = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case 'week':
        startDate.setDate(today.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(today.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(today.getFullYear() - 1);
        break;
      default:
        startDate = new Date('2022-01-01');
    }
    
    this.setData({
      'chartConfig.startDate': startDate.toISOString().split('T')[0],
      'chartConfig.endDate': today.toISOString().split('T')[0]
    });
  },

  // 时间维度选择器变化
  onDimensionChange(e) {
    const dimensions = ['day', 'week', 'month', 'year'];
    const dimensionTexts = ['日', '周', '月', '年'];
    const index = parseInt(e.detail.value);
    const dimension = dimensions[index];
    const dimensionText = dimensionTexts[index];
    
    this.setData({
      'chartConfig.dimensionIndex': index,
      'chartConfig.dimensionText': dimensionText,
      'chartConfig.dimension': dimension
    });
    this.generateChartData();
  },

  // 显示开始日期选择器
  showStartDatePicker() {
    const currentDate = this.data.chartConfig.startDate || '2022-01-01';
    const [year, month, day] = currentDate.split('-').map(Number);
    
    // 使用微信小程序的日期选择器
    wx.showActionSheet({
      itemList: ['选择日期'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 显示日期选择器
          this.showDatePickerModal('start');
        }
      }
    });
  },

  // 显示结束日期选择器
  showEndDatePicker() {
    const currentDate = this.data.chartConfig.endDate || '2024-12-31';
    const [year, month, day] = currentDate.split('-').map(Number);
    
    // 使用微信小程序的日期选择器
    wx.showActionSheet({
      itemList: ['选择日期'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 显示日期选择器
          this.showDatePickerModal('end');
        }
      }
    });
  },

  // 显示日期选择器模态框
  showDatePickerModal(type) {
    const currentDate = type === 'start' ? 
      this.data.chartConfig.startDate || '2022-01-01' : 
      this.data.chartConfig.endDate || '2024-12-31';
    
    wx.showModal({
      title: type === 'start' ? '选择开始日期' : '选择结束日期',
      content: '请选择日期',
      showCancel: true,
      cancelText: '取消',
      confirmText: '确定',
      editable: false,
      success: (res) => {
        if (res.confirm) {
          // 这里我们使用一个简化的日期选择方式
          this.showDatePicker(type);
        }
      }
    });
  },

  // 显示日期选择器
  showDatePicker(type) {
    const currentDate = type === 'start' ? 
      this.data.chartConfig.startDate || '2022-01-01' : 
      this.data.chartConfig.endDate || '2024-12-31';
    
    // 生成年份选项（2020-2025）
    const years = [];
    for (let i = 2020; i <= 2025; i++) {
      years.push(i.toString());
    }
    
    // 生成月份选项
    const months = [];
    for (let i = 1; i <= 12; i++) {
      months.push(i.toString().padStart(2, '0'));
    }
    
    // 生成日期选项
    const days = [];
    for (let i = 1; i <= 31; i++) {
      days.push(i.toString().padStart(2, '0'));
    }
    
    const [currentYear, currentMonth, currentDay] = currentDate.split('-');
    
    wx.showActionSheet({
      itemList: ['选择年份', '选择月份', '选择日期'],
      success: (res) => {
        switch (res.tapIndex) {
          case 0: // 年份
            this.showYearPicker(type, years, currentYear);
            break;
          case 1: // 月份
            this.showMonthPicker(type, months, currentMonth);
            break;
          case 2: // 日期
            this.showDayPicker(type, days, currentDay);
            break;
        }
      }
    });
  },

  // 显示年份选择器
  showYearPicker(type, years, currentYear) {
    wx.showActionSheet({
      itemList: years,
      success: (res) => {
        const selectedYear = years[res.tapIndex];
        const currentDate = type === 'start' ? 
          this.data.chartConfig.startDate || '2022-01-01' : 
          this.data.chartConfig.endDate || '2024-12-31';
        const [, month, day] = currentDate.split('-');
        const newDate = `${selectedYear}-${month}-${day}`;
        
        this.setData({
          [`chartConfig.${type}Date`]: newDate
        });
        this.generateChartData();
      }
    });
  },

  // 显示月份选择器
  showMonthPicker(type, months, currentMonth) {
    wx.showActionSheet({
      itemList: months,
      success: (res) => {
        const selectedMonth = months[res.tapIndex];
        const currentDate = type === 'start' ? 
          this.data.chartConfig.startDate || '2022-01-01' : 
          this.data.chartConfig.endDate || '2024-12-31';
        const [year, , day] = currentDate.split('-');
        const newDate = `${year}-${selectedMonth}-${day}`;
        
        this.setData({
          [`chartConfig.${type}Date`]: newDate
        });
        this.generateChartData();
      }
    });
  },

  // 显示日期选择器
  showDayPicker(type, days, currentDay) {
    wx.showActionSheet({
      itemList: days,
      success: (res) => {
        const selectedDay = days[res.tapIndex];
        const currentDate = type === 'start' ? 
          this.data.chartConfig.startDate || '2022-01-01' : 
          this.data.chartConfig.endDate || '2024-12-31';
        const [year, month] = currentDate.split('-');
        const newDate = `${year}-${month}-${selectedDay}`;
        
        this.setData({
          [`chartConfig.${type}Date`]: newDate
        });
        this.generateChartData();
      }
    });
  },

  // 图表控制方法
  switchTimeRange(e) {
    const { range } = e.currentTarget.dataset;
    this.setData({
      'chartConfig.timeRange': range
    });
    this.generateChartData();
  },

  switchChartType(e) {
    const { type } = e.currentTarget.dataset;
    this.setData({
      'chartConfig.chartType': type
    });
    this.generateChartData();
  },

  onShareAppMessage() {
    return {
      title: '智能健身管理器',
      path: '/calculators/health/weight-loss-calculator/index',
      imageUrl: ''
    };
  },

  // 显示热量单位帮助
  showCalorieUnitHelp() {
    console.log('📊 显示热量单位帮助');
    
    // 使用自定义弹窗来支持换行
    this.setData({
      showCalorieHelp: true
    });
    
    console.log('✅ 自定义帮助弹窗已显示');
  },

  // 隐藏热量单位帮助
  hideCalorieHelp() {
    this.setData({
      showCalorieHelp: false
    });
    console.log('✅ 自定义帮助弹窗已隐藏');
  },

  // 初始化设置
  initSettings() {
    try {
      console.log('🔧 开始初始化设置...');
      
      let settings = wx.getStorageSync('settings');
      console.log('📦 从存储加载的设置:', settings);
      
      // 如果没有设置，使用默认设置
      if (!settings) {
        console.log('⚠️ 没有找到存储的设置，创建默认设置');
        settings = {
          theme: 'light',
          language: 'zh-CN',
          notifications: {
            enabled: true,
            reminder: true,
            achievement: true
          },
          units: {
            weight: 'kg',
            height: 'cm',
            calories: 'kcal'
          },
          privacy: {
            dataSharing: false,
            analytics: true
          }
        };
        
        // 保存默认设置
        wx.setStorageSync('settings', settings);
        console.log('💾 默认设置已保存到存储');
      }
      
      // 确保units对象存在
      if (!settings.units) {
        console.log('⚠️ 设置中缺少units对象，添加默认单位设置');
        settings.units = {
          weight: 'kg',
          height: 'cm',
          calories: 'kcal'
        };
      }
      
      console.log('📏 最终单位设置:', settings.units);
      
      this.setData({ settings });
      console.log('✅ 设置初始化完成:', settings);
      console.log('📏 单位设置:', settings.units);
    } catch (error) {
      console.error('❌ 初始化设置失败:', error);
      // 使用默认设置
      const defaultSettings = {
        theme: 'light',
        language: 'zh-CN',
        notifications: {
          enabled: true,
          reminder: true,
          achievement: true
        },
        units: {
          weight: 'kg',
          height: 'cm',
          calories: 'kcal'
        },
        privacy: {
          dataSharing: false,
          analytics: true
        }
      };
      
      this.setData({ settings: defaultSettings });
      console.log('✅ 使用默认设置:', defaultSettings);
    }
  },

  // 强制刷新Mock数据
  forceRefreshMockData() {
    try {
      console.log('🔄 强制刷新Mock数据...');
      
      // 重新导入Mock数据
      const MOCK_DATA = require('./mock-data-loader.js');
      console.log('📦 重新加载Mock数据模块:', MOCK_DATA);
      
      if (MOCK_DATA.enableMockData) {
        console.log('📊 强制启用Mock数据模式');
        
        // 强制设置Mock数据
        this.setData({
          userProfile: MOCK_DATA.mockData.userProfile,
          historyData: MOCK_DATA.mockData.historyData
        });
        
        console.log('✅ Mock数据强制设置完成');
        console.log('👤 用户档案:', this.data.userProfile);
        console.log('📊 历史数据长度:', this.data.historyData.length);
        
        // 重新计算和生成数据
        this.calculateMetabolism();
        this.initTodayRecord();
        this.generateChartData();
        
        wx.showToast({
          title: 'Mock数据已刷新',
          icon: 'success'
        });
      } else {
        console.log('⚠️ Mock数据未启用');
        wx.showToast({
          title: 'Mock数据未启用',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('❌ 强制刷新Mock数据失败:', error);
      wx.showToast({
        title: '刷新失败',
        icon: 'none'
      });
    }
  },

  // 加载知识中心数据
  loadKnowledgeCenterData() {
    try {
      console.log('📚 加载知识中心数据...');
      // 这里可以加载知识文章数据
      console.log('✅ 知识中心数据加载完成');
    } catch (error) {
      console.error('❌ 加载知识中心数据失败:', error);
    }
  },

  // 图例点击事件
  toggleLegend(e) {
    const legendIndex = e.currentTarget.dataset.index;
    const { chartLegends, chartData } = this.data;
    
    console.log('🖱️ 图例点击:', legendIndex);
    
    if (!chartLegends || !chartData) {
      console.log('⚠️ 没有图例或图表数据');
      return;
    }
    
    // 切换图例可见性
    const newLegends = [...chartLegends];
    newLegends[legendIndex].visible = !newLegends[legendIndex].visible;
    
    // 更新图表数据中对应系列的可见性
    const newChartData = { ...chartData };
    if (newChartData.series && newChartData.series[legendIndex]) {
      newChartData.series[legendIndex].visible = newLegends[legendIndex].visible;
    }
    
    console.log('🔄 图例状态更新:', newLegends[legendIndex]);
    console.log('📊 图表数据更新:', newChartData);
    
    this.setData({
      chartLegends: newLegends,
      chartData: newChartData
    });
    
    console.log('✅ 图例切换完成');
  },

  // 重置所有图例为可见
  resetAllLegends() {
    const { chartLegends, chartData } = this.data;
    
    if (!chartLegends || !chartData) {
      return;
    }
    
    console.log('🔄 重置所有图例为可见');
    
    const newLegends = chartLegends.map(legend => ({ ...legend, visible: true }));
    const newChartData = { ...chartData };
    
    if (newChartData.series) {
      newChartData.series = newChartData.series.map(series => ({ ...series, visible: true }));
    }
    
    this.setData({
      chartLegends: newLegends,
      chartData: newChartData
    });
    
    console.log('✅ 所有图例已重置为可见');
  },

  // 显示数据点信息
  showDataPoint(e) {
    const { date, value, series } = e.currentTarget.dataset;
    const rect = e.currentTarget.getBoundingClientRect();
    
    console.log('🖱️ 数据点点击:', { date, value, series });
    
    // 计算提示框位置
    const tooltipX = rect.left + rect.width / 2;
    const tooltipY = rect.top - 60; // 在数据点上方显示
    
    this.setData({
      showTooltip: true,
      tooltipPosition: { x: tooltipX, y: tooltipY },
      tooltipData: { date, series, value }
    });
    
    // 3秒后自动隐藏提示框
    setTimeout(() => {
      this.setData({ showTooltip: false });
    }, 3000);
  },

  // 隐藏数据点提示框
  hideDataPoint() {
    this.setData({ showTooltip: false });
  }
});