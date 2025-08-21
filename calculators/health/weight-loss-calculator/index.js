/**
 * 智能健身管理器
 * 功能完整的减肥健身管理应用
 */

Page({
  data: {
    loading: true,
    activeTab: 0, // 当前激活的标签页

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
      actualWeight: ''
    },

    // 历史数据
    historyData: [],

    // 图表配置
    chartConfig: {
      timeRange: 'week', // week, month, quarter
      chartType: 'weight', // weight, calories, exercise
      showPrediction: true
    },

    // 图表数据
    chartData: null,
    dataSummary: {
      recordDays: 0,
      avgCalorieDeficit: 0,
      totalWeightChange: 0,
      avgExerciseTime: 0
    },

    // 知识中心
    knowledgeCenter: {
      categories: ['全部', '营养知识', '运动指导', '健康生活', '减肥技巧'],
      activeCategory: 0,
      articles: [],
      allArticles: [],
      searchKeyword: '',
      selectedDifficulty: 'all'
    },

    // 设置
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
  },

  async onLoad(options) {
    console.log('智能健身管理器加载');

    try {
      // 确保activeTab是数字类型
      this.setData({ 
        activeTab: 0,
        loading: true 
      });
      
      await this.initializeApp();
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

  async initializeApp() {
    console.log('开始初始化应用...');
    
    // 加载设置
    this.loadSettings();
    console.log('设置加载完成');
    
    // 加载用户数据
    await this.loadUserProfile();
    console.log('用户档案加载完成');
    
    await this.loadHistoryData();
    console.log('历史数据加载完成');
    
    await this.loadKnowledgeArticles();
    console.log('知识文章加载完成，文章数量:', this.data.knowledgeCenter.articles.length);

    // 初始化今日记录
    this.initTodayRecord();
    console.log('今日记录初始化完成');

    // 计算基础代谢等数据
    this.calculateMetabolism();
    console.log('代谢数据计算完成');

    // 生成图表数据
    this.generateChartData();
    console.log('图表数据生成完成');
    
    // 打印当前数据状态
    console.log('当前activeTab:', this.data.activeTab);
    console.log('当前数据状态:', {
      historyDataLength: this.data.historyData.length,
      articlesLength: this.data.knowledgeCenter.articles.length,
      dailyRecordDate: this.data.dailyRecord.date,
      userProfileComplete: !!(this.data.userProfile.height && this.data.userProfile.weight)
    });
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
      case 1: // 每日记录
        this.initTodayRecord();
        this.calculateDailyStats();
        break;
      case 2: // 数据分析
        this.generateChartData();
        break;
      case 3: // 知识中心
        // 确保知识中心数据存在
        if (!this.data.knowledgeCenter.articles || this.data.knowledgeCenter.articles.length === 0) {
          this.loadKnowledgeArticles();
        } else {
          this.filterArticles();
        }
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

  // 计算基础代谢和身体指标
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
          leanBodyMass: 0
        }
      });
      return;
    }

    const h = parseFloat(height);
    const w = parseFloat(weight);
    const a = parseInt(age);

    // 计算BMR (基础代谢率) - Mifflin-St Jeor方程
    let bmr;
    if (gender === 'male') {
      bmr = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * a - 161;
    }

    // 计算TDEE (总日消耗)
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };
    const tdee = bmr * (activityMultipliers[activityLevel] || 1.55);

    // 计算BMI
    const bmi = w / Math.pow(h / 100, 2);

    // BMI分类
    let bmiCategory;
    if (bmi < 18.5) bmiCategory = '偏瘦';
    else if (bmi < 24) bmiCategory = '正常';
    else if (bmi < 28) bmiCategory = '超重';
    else bmiCategory = '肥胖';

    // 估算体脂率 (改进的Deurenberg公式)
    let bodyFat;
    if (gender === 'male') {
      bodyFat = (1.20 * bmi) + (0.23 * a) - 16.2;
    } else {
      bodyFat = (1.20 * bmi) + (0.23 * a) - 5.4;
    }
    bodyFat = Math.max(0, Math.min(50, bodyFat)); // 限制在合理范围内

    // 体脂率分类
    let bodyFatCategory;
    if (gender === 'male') {
      if (bodyFat < 6) bodyFatCategory = '极低';
      else if (bodyFat < 14) bodyFatCategory = '优秀';
      else if (bodyFat < 18) bodyFatCategory = '良好';
      else if (bodyFat < 25) bodyFatCategory = '一般';
      else bodyFatCategory = '偏高';
    } else {
      if (bodyFat < 16) bodyFatCategory = '极低';
      else if (bodyFat < 21) bodyFatCategory = '优秀';
      else if (bodyFat < 25) bodyFatCategory = '良好';
      else if (bodyFat < 32) bodyFatCategory = '一般';
      else bodyFatCategory = '偏高';
    }

    // 估算水分含量 (改进公式)
    const waterContent = gender === 'male' ?
      Math.max(45, Math.min(75, (2.447 - 0.09156 * a + 0.1074 * h + 0.3362 * w) / w * 100)) :
      Math.max(45, Math.min(75, (2.097 + 0.1069 * h + 0.2466 * w) / w * 100));

    // 计算理想体重 (改进的Robinson公式)
    let idealWeight;
    if (h <= 152.4) {
      idealWeight = gender === 'male' ? 52 : 49;
    } else {
      idealWeight = gender === 'male' ?
        52 + 1.9 * ((h - 152.4) / 2.54) :
        49 + 1.7 * ((h - 152.4) / 2.54);
    }

    // 计算瘦体重 (Lean Body Mass)
    const leanBodyMass = w * (1 - bodyFat / 100);

    // 估算代谢年龄 (基于BMR与标准值的比较)
    const avgBmrForAge = gender === 'male' ? 
      1662 - 9.53 * a : 1493 - 5.68 * a;
    const metabolicAge = Math.max(18, Math.min(80, a + (avgBmrForAge - bmr) / (gender === 'male' ? 9.53 : 5.68)));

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
        metabolicAge: Math.round(metabolicAge)
      }
    });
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

  // 计算每日统计
  calculateDailyStats() {
    const { foods, exercises } = this.data.dailyRecord;
    
    // 计算总热量摄入
    const totalCalories = foods.reduce((sum, food) => sum + (food.calories || 0), 0);
    
    // 计算运动消耗热量
    const exerciseCalories = exercises.reduce((sum, exercise) => sum + (exercise.calories || 0), 0);
    
    // 计算热量缺口
    const tdee = this.data.metabolismData.tdee || 0;
    const calorieDeficit = tdee + exerciseCalories - totalCalories;
    
    // 预测体重变化（7700卡路里约等于1公斤脂肪）
    const predictedWeightChange = calorieDeficit / 7700;

    this.setData({
      'dailyRecord.totalCalories': totalCalories,
      'dailyRecord.calorieDeficit': calorieDeficit,
      'dailyRecord.predictedWeightChange': predictedWeightChange
    });
  },

  // 加载历史数据
  async loadHistoryData() {
    try {
      const historyData = wx.getStorageSync('historyData') || [];
      this.setData({ historyData });
    } catch (error) {
      console.error('加载历史数据失败:', error);
    }
  },

  // 生成图表数据
  generateChartData() {
    // 模拟图表数据生成
    this.calculateDataSummary();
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

  // 筛选文章
  filterArticles() {
    const { allArticles, activeCategory, searchKeyword, selectedDifficulty } = this.data.knowledgeCenter;
    const categories = this.data.knowledgeCenter.categories;
    
    let filteredArticles = [...allArticles];

    // 按分类筛选
    if (activeCategory > 0) {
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
      const settings = wx.getStorageSync('settings') || this.data.settings;
      this.setData({ settings });
    } catch (error) {
      console.error('加载设置失败:', error);
    }
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  onShareAppMessage() {
    return {
      title: '智能健身管理器',
      path: '/calculators/health/weight-loss-calculator/index',
      imageUrl: ''
    };
  }
});