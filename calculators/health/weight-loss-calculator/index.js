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
      predictedWeightChange = fatWeightChange * waterFactor * exerciseFactor * nutritionFactor;
      
      // 限制极端值（每日最多减0.5kg或增0.3kg）
      predictedWeightChange = Math.max(-0.5, Math.min(0.3, predictedWeightChange));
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

  // 添加食物
  addFood() {
    wx.showModal({
      title: '添加食物',
      editable: true,
      placeholderText: '请输入食物名称,热量(用逗号分隔)',
      success: (res) => {
        if (res.confirm && res.content) {
          const input = res.content.split(',');
          if (input.length >= 2) {
            const name = input[0].trim();
            const calories = parseInt(input[1].trim());
            
            if (name && !isNaN(calories)) {
              this.directAddFood(name, calories);
            } else {
              wx.showToast({
                title: '请输入正确格式',
                icon: 'none'
              });
            }
          } else {
            wx.showToast({
              title: '格式：食物名称,热量',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 快速添加食物
  quickAddFood(e) {
    const { name, calories } = e.currentTarget.dataset;
    this.directAddFood(name, parseInt(calories));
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
      id: Date.now()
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

  // 编辑食物
  editFood(e) {
    const { index } = e.currentTarget.dataset;
    const food = this.data.dailyRecord.foods[index];
    
    wx.showModal({
      title: '编辑食物',
      editable: true,
      placeholderText: `${food.name},${food.calories}`,
      success: (res) => {
        if (res.confirm && res.content) {
          const input = res.content.split(',');
          if (input.length >= 2) {
            const name = input[0].trim();
            const calories = parseInt(input[1].trim());
            
            if (name && !isNaN(calories)) {
              const foods = [...this.data.dailyRecord.foods];
              foods[index] = { ...food, name, calories };
              
              this.setData({
                'dailyRecord.foods': foods
              });

              this.calculateDailyStats();
              this.saveDailyRecord();
            }
          }
        }
      }
    });
  },

  // 添加运动
  addExercise() {
    wx.showActionSheet({
      itemList: ['跑步', '游泳', '骑车', '健身', '瑜伽', '自定义'],
      success: (res) => {
        const exercises = ['跑步', '游泳', '骑车', '健身', '瑜伽'];
        
        if (res.tapIndex < 5) {
          // 预设运动
          const exerciseName = exercises[res.tapIndex];
          this.showExerciseDurationModal(exerciseName);
        } else {
          // 自定义运动
          this.showCustomExerciseModal();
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

  // 直接添加运动到记录
  directAddExercise(name, duration, calories) {
    const currentTime = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const newExercise = {
      name: name,
      duration: duration,
      calories: calories,
      time: currentTime,
      id: Date.now()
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
    const { unit } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    const units = {
      weight: ['kg', 'lb'],
      height: ['cm', 'ft'],
      calories: ['kcal', 'kJ']
    };

    const selectedUnit = units[unit][value];
    
    this.setData({
      [`settings.units.${unit}`]: selectedUnit
    });

    this.saveSettings();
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
              }
            });

            this.initializeApp();
            
            wx.showToast({
              title: '数据已清除',
              icon: 'success'
            });
          } catch (error) {
            wx.showToast({
              title: '清除失败',
              icon: 'none'
            });
          }
        }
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
  }
});