/**
 * 每日记录页面
 * 基于src/pages/Daily/DailyPage.tsx的微信小程序实现
 */

const { calculateCalorieNeeds } = require('../../services/health-calculator.js');

Page({
  data: {
    // 当前日期
    currentDate: '',
    
    // 用户档案和健康指标
    profile: null,
    metrics: null,
    calorieNeeds: null,
    
    // 每日记录
    dailyRecord: {
      foods: [],
      exercises: [],
      waterIntake: 0,
      weight: null,
      totalCalories: 0,
      totalExerciseCalories: 0
    },
    
    // 统计数据
    stats: {
      remainingCalories: 0,
      calorieProgress: 0,
      waterProgress: 0
    },
    
    // 食物选择器
    showFoodPicker: false,
    foodCategories: ['主食', '蔬菜', '水果', '肉类', '饮品', '零食'],
    selectedFoodCategory: '主食',
    foodKeyword: '',
    filteredFoods: [],
    
    // 运动选择器
    showExercisePicker: false,
    exerciseCategories: ['有氧运动', '力量训练', '球类运动', '户外运动', '休闲运动'],
    selectedExerciseCategory: '有氧运动',
    exerciseKeyword: '',
    filteredExercises: [],
    
    // 添加记录弹窗
    showAddModal: false,
    addModalType: '', // 'food' | 'exercise' | 'water' | 'weight'
    addModalData: {
      name: '',
      amount: '',
      calories: '',
      duration: '',
      category: ''
    },
    
    // 加载状态
    loading: false,
    saving: false
  },

  onLoad() {
    console.log('📅 每日记录页面加载');
    this.initPage();
  },

  onShow() {
    console.log('📅 每日记录页面显示');
    this.loadDailyRecord();
  },

  // 初始化页面
  initPage() {
    const today = new Date();
    const currentDate = this.formatDate(today);
    
    this.setData({ currentDate });
    this.loadUserData();
    this.loadFoodDatabase();
    this.loadExerciseDatabase();
  },

  // 加载用户数据
  loadUserData() {
    try {
      const profile = wx.getStorageSync('userProfile');
      const metrics = wx.getStorageSync('healthMetrics');
      
      if (profile && metrics) {
        const calorieNeeds = calculateCalorieNeeds(metrics, 'maintain');
        
        this.setData({
          profile,
          metrics,
          calorieNeeds
        });
        
        console.log('👤 用户数据加载成功:', { profile, metrics, calorieNeeds });
      } else {
        console.log('⚠️ 用户数据不完整，需要先设置档案');
        wx.showModal({
          title: '提示',
          content: '请先完成个人档案设置',
          showCancel: false,
          success: () => {
            wx.switchTab({
              url: '/calculators/health/weight-loss-calculator/pages/profile/profile'
            });
          }
        });
      }
    } catch (error) {
      console.error('❌ 加载用户数据失败:', error);
    }
  },

  // 加载食物数据库
  loadFoodDatabase() {
    try {
      // 模拟食物数据，实际项目中应该从配置文件或API获取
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
        { name: '鱼肉', category: '肉类', calories: 206, unit: '100g' },
        { name: '牛奶', category: '饮品', calories: 54, unit: '100ml' },
        { name: '酸奶', category: '饮品', calories: 72, unit: '100ml' },
        { name: '果汁', category: '饮品', calories: 45, unit: '100ml' }
      ];
      
      this.setData({ 
        foodDatabase,
        filteredFoods: foodDatabase.filter(food => food.category === '主食')
      });
      
      console.log('🍎 食物数据库加载成功');
    } catch (error) {
      console.error('❌ 加载食物数据库失败:', error);
    }
  },

  // 加载运动数据库
  loadExerciseDatabase() {
    try {
      // 模拟运动数据，实际项目中应该从配置文件获取
      const exerciseDatabase = [
        { name: '跑步', category: '有氧运动', calories: 10, unit: '分钟' },
        { name: '快走', category: '有氧运动', calories: 5, unit: '分钟' },
        { name: '游泳', category: '有氧运动', calories: 11, unit: '分钟' },
        { name: '自行车', category: '有氧运动', calories: 8, unit: '分钟' },
        { name: '俯卧撑', category: '力量训练', calories: 0.5, unit: '个' },
        { name: '深蹲', category: '力量训练', calories: 0.4, unit: '个' },
        { name: '举重', category: '力量训练', calories: 6, unit: '分钟' },
        { name: '篮球', category: '球类运动', calories: 8, unit: '分钟' },
        { name: '足球', category: '球类运动', calories: 7, unit: '分钟' },
        { name: '网球', category: '球类运动', calories: 8, unit: '分钟' },
        { name: '爬山', category: '户外运动', calories: 8, unit: '分钟' },
        { name: '瑜伽', category: '休闲运动', calories: 3, unit: '分钟' }
      ];
      
      this.setData({ 
        exerciseDatabase,
        filteredExercises: exerciseDatabase.filter(ex => ex.category === '有氧运动')
      });
      
      console.log('🏃 运动数据库加载成功');
    } catch (error) {
      console.error('❌ 加载运动数据库失败:', error);
    }
  },

  // 加载每日记录
  loadDailyRecord() {
    try {
      const { currentDate } = this.data;
      const key = `dailyRecord_${currentDate}`;
      const savedRecord = wx.getStorageSync(key);
      
      if (savedRecord) {
        this.setData({ dailyRecord: savedRecord });
        console.log('📊 加载已保存的每日记录:', savedRecord);
      } else {
        // 初始化空记录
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
      
      this.updateStats();
    } catch (error) {
      console.error('❌ 加载每日记录失败:', error);
    }
  },

  // 更新统计数据
  updateStats() {
    const { dailyRecord, calorieNeeds } = this.data;
    
    if (!calorieNeeds) return;
    
    const totalCalories = dailyRecord.totalCalories;
    const totalExerciseCalories = dailyRecord.totalExerciseCalories;
    const netCalories = totalCalories - totalExerciseCalories;
    const remainingCalories = calorieNeeds.target - netCalories;
    const calorieProgress = Math.min(100, (netCalories / calorieNeeds.target) * 100);
    const waterProgress = Math.min(100, (dailyRecord.waterIntake / 2000) * 100); // 目标2000ml
    
    this.setData({
      'stats.remainingCalories': remainingCalories,
      'stats.calorieProgress': calorieProgress,
      'stats.waterProgress': waterProgress
    });
    
    console.log('📊 统计数据更新:', {
      remainingCalories,
      calorieProgress,
      waterProgress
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
    
    if (type === 'food') {
      this.setData({ showFoodPicker: true });
    } else if (type === 'exercise') {
      this.setData({ showExercisePicker: true });
    }
  },

  // 隐藏添加弹窗
  hideAddModal() {
    this.setData({
      showAddModal: false,
      showFoodPicker: false,
      showExercisePicker: false,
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

  // 选择食物
  selectFood(e) {
    const { food } = e.currentTarget.dataset;
    
    this.setData({
      'addModalData.name': food.name,
      'addModalData.category': food.category,
      'addModalData.calories': food.calories.toString(),
      showFoodPicker: false
    });
  },

  // 选择运动
  selectExercise(e) {
    const { exercise } = e.currentTarget.dataset;
    
    this.setData({
      'addModalData.name': exercise.name,
      'addModalData.category': exercise.category,
      'addModalData.calories': exercise.calories.toString(),
      showExercisePicker: false
    });
  },

  // 输入处理
  onAmountInput(e) {
    this.setData({
      'addModalData.amount': e.detail.value
    });
  },

  onDurationInput(e) {
    this.setData({
      'addModalData.duration': e.detail.value
    });
  },

  onWeightInput(e) {
    this.setData({
      'addModalData.weight': e.detail.value
    });
  },

  onWaterInput(e) {
    this.setData({
      'addModalData.water': e.detail.value
    });
  },

  // 确认添加
  confirmAdd() {
    const { addModalType, addModalData, dailyRecord } = this.data;
    
    try {
      if (addModalType === 'food') {
        this.addFood(addModalData);
      } else if (addModalType === 'exercise') {
        this.addExercise(addModalData);
      } else if (addModalType === 'water') {
        this.addWater(addModalData.water);
      } else if (addModalType === 'weight') {
        this.addWeight(addModalData.weight);
      }
      
      this.hideAddModal();
      this.saveDailyRecord();
      
    } catch (error) {
      console.error('❌ 添加记录失败:', error);
      wx.showToast({
        title: '添加失败',
        icon: 'error'
      });
    }
  },

  // 添加食物
  addFood(data) {
    const { name, amount, calories, category } = data;
    
    if (!name || !amount || !calories) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    const foodRecord = {
      id: Date.now().toString(),
      name,
      category,
      amount: parseFloat(amount),
      calories: parseFloat(calories) * parseFloat(amount) / 100,
      timestamp: new Date().toISOString()
    };
    
    const { dailyRecord } = this.data;
    const newFoods = [...dailyRecord.foods, foodRecord];
    const newTotalCalories = newFoods.reduce((sum, food) => sum + food.calories, 0);
    
    this.setData({
      'dailyRecord.foods': newFoods,
      'dailyRecord.totalCalories': newTotalCalories
    });
    
    this.updateStats();
    
    wx.showToast({
      title: '添加成功',
      icon: 'success'
    });
  },

  // 添加运动
  addExercise(data) {
    const { name, duration, calories, category } = data;
    
    if (!name || !duration || !calories) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    const exerciseRecord = {
      id: Date.now().toString(),
      name,
      category,
      duration: parseFloat(duration),
      calories: parseFloat(calories) * parseFloat(duration),
      timestamp: new Date().toISOString()
    };
    
    const { dailyRecord } = this.data;
    const newExercises = [...dailyRecord.exercises, exerciseRecord];
    const newTotalExerciseCalories = newExercises.reduce((sum, exercise) => sum + exercise.calories, 0);
    
    this.setData({
      'dailyRecord.exercises': newExercises,
      'dailyRecord.totalExerciseCalories': newTotalExerciseCalories
    });
    
    this.updateStats();
    
    wx.showToast({
      title: '添加成功',
      icon: 'success'
    });
  },

  // 添加饮水
  addWater(amount) {
    if (!amount || amount <= 0) {
      wx.showToast({
        title: '请输入正确的饮水量',
        icon: 'none'
      });
      return;
    }
    
    const newWaterIntake = this.data.dailyRecord.waterIntake + parseFloat(amount);
    
    this.setData({
      'dailyRecord.waterIntake': newWaterIntake
    });
    
    this.updateStats();
    
    wx.showToast({
      title: '记录成功',
      icon: 'success'
    });
  },

  // 记录体重
  addWeight(weight) {
    if (!weight || weight <= 0) {
      wx.showToast({
        title: '请输入正确的体重',
        icon: 'none'
      });
      return;
    }
    
    this.setData({
      'dailyRecord.weight': parseFloat(weight)
    });
    
    wx.showToast({
      title: '记录成功',
      icon: 'success'
    });
  },

  // 删除记录
  deleteRecord(e) {
    const { type, id } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.performDelete(type, id);
        }
      }
    });
  },

  // 执行删除
  performDelete(type, id) {
    const { dailyRecord } = this.data;
    
    if (type === 'food') {
      const newFoods = dailyRecord.foods.filter(food => food.id !== id);
      const newTotalCalories = newFoods.reduce((sum, food) => sum + food.calories, 0);
      
      this.setData({
        'dailyRecord.foods': newFoods,
        'dailyRecord.totalCalories': newTotalCalories
      });
    } else if (type === 'exercise') {
      const newExercises = dailyRecord.exercises.filter(exercise => exercise.id !== id);
      const newTotalExerciseCalories = newExercises.reduce((sum, exercise) => sum + exercise.calories, 0);
      
      this.setData({
        'dailyRecord.exercises': newExercises,
        'dailyRecord.totalExerciseCalories': newTotalExerciseCalories
      });
    }
    
    this.updateStats();
    this.saveDailyRecord();
    
    wx.showToast({
      title: '删除成功',
      icon: 'success'
    });
  },

  // 保存每日记录
  saveDailyRecord() {
    try {
      const { currentDate, dailyRecord } = this.data;
      const key = `dailyRecord_${currentDate}`;
      
      wx.setStorageSync(key, dailyRecord);
      console.log('💾 每日记录保存成功:', dailyRecord);
      
    } catch (error) {
      console.error('❌ 保存每日记录失败:', error);
    }
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 切换日期
  changeDate(e) {
    const { direction } = e.currentTarget.dataset;
    const currentDate = new Date(this.data.currentDate);
    
    if (direction === 'prev') {
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    const newDate = this.formatDate(currentDate);
    
    this.setData({ currentDate: newDate });
    this.loadDailyRecord();
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '每日健康记录',
      path: '/calculators/health/weight-loss-calculator/pages/daily/daily',
      imageUrl: ''
    };
  }
});