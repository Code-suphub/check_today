// 运动选择器组件
Component({
  // 组件属性
  properties: {
    isOpen: {
      type: Boolean,
      value: false
    }
  },

  // 组件数据
  data: {
    searchQuery: '',
    selectedCategory: '全部',
    exerciseCategories: ['全部'],
    exerciseDatabase: [],
    
    filteredExercises: [],
    showInputForm: false,
    selectedExercise: null,
    
    // 输入表单数据
    inputData: {
      duration: '30',
      distance: '',
      sets: '3',
      reps: '10',
      weight: '',
      additional_weight: '0',
      count: '',
      floors: '',
      style: ''
    },
    
    // 游泳泳姿等选项
    swimStyles: []
  },

  // 生命周期
  lifetimes: {
    attached() {
      this.loadExerciseDatabase();
    }
  },

  // 监听器
  observers: {
    'searchQuery, selectedCategory': function() {
      this.updateFilteredExercises();
    }
  },

  // 组件方法
  methods: {
    // 加载运动数据库
    loadExerciseDatabase() {
      try {
        // 引入运动数据库模块
        const exerciseDatabase = require('../../data/exercise-database.js');
        const categories = ['全部'];
        const exercises = [];
        
        // 处理分类数据
        exerciseDatabase.categories.forEach(category => {
          categories.push(category.name);
          
          // 处理运动数据，添加分类信息
          category.exercises.forEach(exercise => {
            exercises.push({
              ...exercise,
              category: category.name,
              id: `${category.id}_${exercise.name}` // 生成唯一ID
            });
          });
        });
        
        this.setData({
          exerciseCategories: categories,
          exerciseDatabase: exercises
        });
        
        this.updateFilteredExercises();
        console.log('🏃 运动数据库加载成功，共', exercises.length, '项运动');
        
      } catch (error) {
        console.error('❌ 运动数据库加载失败:', error);
        // 使用默认数据
        this.setData({
          exerciseCategories: ['全部', '有氧运动', '力量训练'],
          exerciseDatabase: [
            { 
              id: '1', 
              name: '跑步', 
              category: '有氧运动', 
              type: 'time_distance',
              caloriesPerMinute: 10,
              inputs: ['duration', 'distance'],
              units: { duration: '分钟', distance: '公里' }
            },
            { 
              id: '2', 
              name: '深蹲', 
              category: '力量训练', 
              type: 'sets_reps_weight',
              caloriesPerSet: 20,
              inputs: ['sets', 'reps', 'weight'],
              units: { sets: '组', reps: '个', weight: 'kg' }
            }
          ]
        });
        this.updateFilteredExercises();
      }
    },

    // 关闭选择器
    onClose() {
      this.resetState();
      this.triggerEvent('close');
    },

    // 搜索输入
    onSearchInput(e) {
      this.setData({
        searchQuery: e.detail.value
      });
    },

    // 分类选择
    onCategoryChange(e) {
      const category = e.currentTarget.dataset.category;
      this.setData({
        selectedCategory: category
      });
    },

    // 更新过滤后的运动列表
    updateFilteredExercises() {
      const { searchQuery, selectedCategory, exerciseDatabase } = this.data;
      
      let filtered = exerciseDatabase;
      
      // 按分类过滤
      if (selectedCategory !== '全部') {
        filtered = filtered.filter(exercise => exercise.category === selectedCategory);
      }
      
      // 按搜索关键词过滤
      if (searchQuery) {
        filtered = filtered.filter(exercise => 
          exercise.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      
      this.setData({
        filteredExercises: filtered
      });
    },

    // 选择运动
    onExerciseSelect(e) {
      const exerciseId = e.currentTarget.dataset.exercise;
      const exercise = this.data.exerciseDatabase.find(ex => ex.id === exerciseId);
      
      if (exercise) {
        this.setData({
          selectedExercise: exercise,
          showInputForm: true
        });
        
        // 根据运动类型初始化相应的输入数据
        this.initializeInputData(exercise);
      }
    },

    // 初始化输入数据
    initializeInputData(exercise) {
      const inputData = { ...this.data.inputData };
      
      // 重置所有输入
      Object.keys(inputData).forEach(key => {
        if (key === 'sets') inputData[key] = '3';
        else if (key === 'reps') inputData[key] = '10';
        else if (key === 'duration') inputData[key] = '30';
        else if (key === 'additional_weight') inputData[key] = '0';
        else inputData[key] = '';
      });
      
      // 特殊处理游泳
      if (exercise.type === 'time_style' && exercise.styles) {
        this.setData({
          swimStyles: exercise.styles.map(style => style.name)
        });
        inputData.style = exercise.styles[0].name;
      }
      
      this.setData({ inputData });
    },

    // 输入值改变
    onInputChange(e) {
      const field = e.currentTarget.dataset.field;
      const value = e.detail.value;
      
      this.setData({
        [`inputData.${field}`]: value
      });
    },

    // 选择器改变（如游泳泳姿）
    onPickerChange(e) {
      const field = e.currentTarget.dataset.field;
      const index = e.detail.value;
      const value = e.currentTarget.dataset.options.split(',')[index];
      
      this.setData({
        [`inputData.${field}`]: value
      });
    },

    // 确认添加运动
    confirmExercise() {
      const { selectedExercise, inputData } = this.data;
      
      if (!selectedExercise) return;
      
      // 计算热量消耗
      const calories = this.calculateCalories(selectedExercise, inputData);
      
      if (calories <= 0) {
        wx.showToast({
          title: '请输入有效的运动数据',
          icon: 'none'
        });
        return;
      }
      
      // 构建运动记录
      const exerciseRecord = {
        name: selectedExercise.name,
        type: selectedExercise.type,
        calories: Math.round(calories),
        ...this.getExerciseDetails(selectedExercise, inputData)
      };
      
      // 触发选择事件
      this.triggerEvent('select', {
        exercise: exerciseRecord
      });
      
      this.onClose();
    },

    // 计算热量消耗
    calculateCalories(exercise, inputData) {
      let calories = 0;
      
      switch (exercise.type) {
        case 'time':
          calories = parseFloat(inputData.duration) * exercise.caloriesPerMinute;
          break;
          
        case 'time_distance':
          if (inputData.duration) {
            calories = parseFloat(inputData.duration) * exercise.caloriesPerMinute;
          } else if (inputData.distance) {
            calories = parseFloat(inputData.distance) * exercise.caloriesPerKm;
          }
          break;
          
        case 'time_style':
          if (exercise.styles && inputData.style) {
            const style = exercise.styles.find(s => s.name === inputData.style);
            if (style) {
              calories = parseFloat(inputData.duration) * style.caloriesPerMinute;
            }
          }
          break;
          
        case 'sets_reps':
          calories = parseFloat(inputData.sets) * parseFloat(inputData.reps) * exercise.caloriesPerRep;
          break;
          
        case 'sets_reps_weight':
          const baseCalories = parseFloat(inputData.sets) * exercise.caloriesPerSet;
          const weightBonus = parseFloat(inputData.weight || 0) * exercise.weightMultiplier;
          calories = baseCalories + weightBonus;
          break;
          
        case 'sets_reps_bodyweight':
          calories = parseFloat(inputData.sets) * parseFloat(inputData.reps) * exercise.caloriesPerRep;
          if (inputData.additional_weight) {
            calories += parseFloat(inputData.additional_weight) * exercise.bodyWeightMultiplier;
          }
          break;
          
        case 'sets_time':
          calories = parseFloat(inputData.sets) * (parseFloat(inputData.duration) / 60) * exercise.caloriesPerMinute;
          break;
          
        case 'time_count':
          if (inputData.duration) {
            calories = parseFloat(inputData.duration) * exercise.caloriesPerMinute;
          } else if (inputData.count) {
            calories = parseFloat(inputData.count) / 100 * exercise.caloriesPer100;
          }
          break;
      }
      
      return calories;
    },

    // 获取运动详情描述
    getExerciseDetails(exercise, inputData) {
      const details = {
        description: exercise.description || '',
        inputs: {}
      };
      
      // 根据运动类型添加输入信息
      if (exercise.inputs) {
        exercise.inputs.forEach(input => {
          if (inputData[input] && inputData[input] !== '0') {
            details.inputs[input] = {
              value: inputData[input],
              unit: exercise.units ? exercise.units[input] : ''
            };
          }
        });
      }
      
      return details;
    },

    // 重置状态
    resetState() {
      this.setData({
        searchQuery: '',
        selectedCategory: '全部',
        showInputForm: false,
        selectedExercise: null,
        inputData: {
          duration: '30',
          distance: '',
          sets: '3',
          reps: '10',
          weight: '',
          additional_weight: '0',
          count: '',
          floors: '',
          style: ''
        }
      });
    },

    // 返回选择列表
    backToList() {
      this.setData({
        showInputForm: false,
        selectedExercise: null
      });
    }
  }
});