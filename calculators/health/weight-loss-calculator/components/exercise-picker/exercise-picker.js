// 运动选择器组件 - 重构版
Component({
  // 组件属性
  properties: {
    isOpen: {
      type: Boolean,
      value: false
    },
    editingExercise: {
      type: Object,
      value: null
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
    inputData: {},
    
    // 支持多组输入的运动类型（如卧推、深蹲等）
    currentSetIndex: 0,
    sets: [],
    
    // 组数输入模式：'unified' - 统一输入，'individual' - 差异化输入
    setsInputMode: 'unified',
    
    // 统一输入的组数据
    unifiedSetData: {
      sets: '',
      reps: '',
      weight: ''
    }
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
    },
    'editingExercise': function(editingExercise) {
      if (editingExercise && this.data.isOpen) {
        this.handleEditingExercise(editingExercise);
      }
    }
  },

  // 组件方法
  methods: {
    // 加载运动数据库
    loadExerciseDatabase() {
      try {
        console.log('🏃‍♂️ 开始加载运动数据库...');
        const database = require('../../data/exercise-database.js');
        console.log('📊 运动数据库加载完成:', database);
        
        // 提取所有运动并添加分类信息
        const exercises = [];
        const categories = ['全部'];
        
        database.categories.forEach(category => {
          categories.push(category.name);
          category.exercises.forEach(exercise => {
            exercises.push({
              ...exercise,
              categoryId: category.id,
              categoryName: category.name,
              id: `${category.id}_${exercise.name}`
            });
          });
        });
        
        this.setData({
          exerciseDatabase: database,
          exerciseCategories: categories,
          filteredExercises: exercises
        });
        
        console.log('✅ 运动数据库设置完成:', {
          分类数量: categories.length,
          运动数量: exercises.length
        });
        
      } catch (error) {
        console.error('❌ 运动数据库加载失败:', error);
        // 使用备用数据
        this.setData({
          exerciseCategories: ['全部', '有氧运动'],
          filteredExercises: [
            {
              id: 'cardio_running',
              name: '跑步',
              categoryName: '有氧运动',
              type: 'time_distance',
              params: [
                { key: "duration", label: "时长", unit: "分钟", type: "number", required: false },
                { key: "distance", label: "距离", unit: "公里", type: "number", required: false }
              ],
              caloriesPerMinute: 10,
              description: '可按时长或距离计算消耗'
            }
          ]
        });
      }
    },

    // 更新筛选后的运动列表
    updateFilteredExercises() {
      const { exerciseDatabase, searchQuery, selectedCategory } = this.data;
      if (!exerciseDatabase || !exerciseDatabase.categories) return;
      
      let exercises = [];
      
      // 提取所有运动
      exerciseDatabase.categories.forEach(category => {
        if (selectedCategory === '全部' || category.name === selectedCategory) {
          category.exercises.forEach(exercise => {
            exercises.push({
              ...exercise,
              categoryId: category.id,
              categoryName: category.name,
              id: `${category.id}_${exercise.name}`
            });
          });
        }
      });
      
      // 搜索过滤
      if (searchQuery) {
        exercises = exercises.filter(exercise => 
          exercise.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      
      this.setData({ filteredExercises: exercises });
      console.log('🔍 筛选后运动数量:', exercises.length);
    },

    // 处理编辑运动
    handleEditingExercise(editingExercise) {
      console.log('✏️ 处理编辑运动:', editingExercise);
      
      // 在数据库中查找对应的运动定义
      const { exerciseDatabase } = this.data;
      if (!exerciseDatabase || !exerciseDatabase.categories) return;
      
      let foundExercise = null;
      exerciseDatabase.categories.forEach(category => {
        category.exercises.forEach(exercise => {
          if (exercise.name === editingExercise.name) {
            foundExercise = {
              ...exercise,
              categoryId: category.id,
              categoryName: category.name,
              id: `${category.id}_${exercise.name}`
            };
          }
        });
      });
      
      if (foundExercise) {
        // 回填输入数据
        const inputData = {};
        if (editingExercise.details) {
          Object.keys(editingExercise.details).forEach(key => {
            inputData[key] = editingExercise.details[key];
          });
        }
        
        // 如果是多组运动，还需要处理组数据
        let sets = [];
        let setsInputMode = 'unified';
        let unifiedSetData = { sets: '', reps: '', weight: '' };
        
        if (editingExercise.sets && Array.isArray(editingExercise.sets)) {
          sets = editingExercise.sets.map((set, index) => ({
            index: index + 1,
            data: set
          }));
          setsInputMode = 'individual';
        } else if (editingExercise.details) {
          // 统一输入模式
          unifiedSetData = {
            sets: editingExercise.details.sets || '',
            reps: editingExercise.details.reps || '',
            weight: editingExercise.details.weight || ''
          };
        }
        
        // 直接进入输入表单状态
        this.setData({
          selectedExercise: foundExercise,
          showInputForm: true,
          inputData: inputData,
          sets: sets,
          setsInputMode: setsInputMode,
          unifiedSetData: unifiedSetData
        });
        
        console.log('✅ 编辑运动状态设置完成:', {
          selectedExercise: foundExercise.name,
          inputData: inputData,
          setsInputMode: setsInputMode
        });
      } else {
        console.warn('⚠️ 未找到对应的运动定义:', editingExercise.name);
      }
    },

    // 分类切换
    onCategoryChange(e) {
      const category = e.currentTarget.dataset.category;
      this.setData({ selectedCategory: category });
    },

    // 搜索输入
    onSearchInput(e) {
      this.setData({ searchQuery: e.detail.value });
    },

    // 选择运动
    onExerciseSelect(e) {
      const exerciseId = e.currentTarget.dataset.exercise;
      const exercise = this.data.filteredExercises.find(ex => ex.id === exerciseId);
      
      if (exercise) {
        console.log('🏃‍♂️ 选择运动:', exercise);
        
        // 初始化输入数据
        const inputData = {};
        const sets = [];
        
        // 根据运动参数初始化输入字段
        if (exercise.params) {
          exercise.params.forEach(param => {
            if (param.type === 'select') {
              inputData[param.key] = param.options ? param.options[0] : '';
            } else {
              inputData[param.key] = '';
            }
          });
        }
        
        // 如果是多组运动，初始化组数据
        if (exercise.type && exercise.type.includes('sets')) {
          sets.push({ index: 1, data: {} });
        }
        
        this.setData({
          selectedExercise: exercise,
          showInputForm: true,
          inputData: inputData,
          sets: sets,
          currentSetIndex: 0
        });
      }
    },

    // 返回运动列表
    backToList() {
      this.setData({
        showInputForm: false,
        selectedExercise: null,
        inputData: {},
        sets: [],
        currentSetIndex: 0,
        setsInputMode: 'unified',
        unifiedSetData: {
          sets: '',
          reps: '',
          weight: ''
        }
      });
    },

    // 输入变化处理
    onInputChange(e) {
      const { field } = e.currentTarget.dataset;
      const value = e.detail.value;
      
      this.setData({
        [`inputData.${field}`]: value
      });
      
      // 如果是组数输入且处于差异化输入模式，自动生成对应数量的组
      if (field === 'sets' && this.data.setsInputMode === 'individual') {
        this.autoGenerateSets(parseInt(value) || 0);
      }
      
      console.log('📝 输入更新:', field, '=', value);
    },

    // 自动生成组数
    autoGenerateSets(numSets) {
      if (numSets <= 0) {
        this.setData({ sets: [] });
        return;
      }
      
      const { sets } = this.data;
      const newSets = [];
      
      // 生成对应数量的组
      for (let i = 1; i <= numSets; i++) {
        // 如果已有该组，保留原数据，否则创建新组
        const existingSet = sets.find(set => set.index === i);
        newSets.push({
          index: i,
          data: existingSet ? existingSet.data : {}
        });
      }
      
      this.setData({ sets: newSets });
      console.log('🔄 自动生成组数:', numSets, '组');
    },

    // 下拉选择变化处理  
    onSelectChange(e) {
      const { field } = e.currentTarget.dataset;
      const value = e.detail.value;
      const { selectedExercise } = this.data;
      
      if (selectedExercise && selectedExercise.params) {
        const param = selectedExercise.params.find(p => p.key === field);
        if (param && param.options) {
          const selectedValue = param.options[value];
          this.setData({
            [`inputData.${field}`]: selectedValue
          });
          
          console.log('📋 选择更新:', field, '=', selectedValue);
        }
      }
    },

    // 添加新组 (用于力量训练)
    addSet() {
      const { sets, setsInputMode } = this.data;
      const newSet = {
        index: sets.length + 1,
        data: {}
      };
      
      const newSets = [...sets, newSet];
      
      this.setData({
        sets: newSets,
        currentSetIndex: sets.length,
        // 同步更新组数输入框
        'inputData.sets': newSets.length.toString()
      });
      
      // 如果是差异化输入模式，同步更新统一输入的组数
      if (setsInputMode === 'individual') {
        this.setData({
          'unifiedSetData.sets': newSets.length.toString()
        });
      }
      
      console.log('➕ 添加新组:', newSet.index);
    },

    // 删除组
    removeSet(e) {
      const { index } = e.currentTarget.dataset;
      const { sets, setsInputMode } = this.data;
      const newSets = sets.filter(set => set.index !== parseInt(index));
      
      // 重新排序
      newSets.forEach((set, i) => {
        set.index = i + 1;
      });
      
      this.setData({
        sets: newSets,
        currentSetIndex: Math.max(0, newSets.length - 1),
        // 同步更新组数输入框
        'inputData.sets': newSets.length.toString()
      });
      
      // 如果是差异化输入模式，同步更新统一输入的组数
      if (setsInputMode === 'individual') {
        this.setData({
          'unifiedSetData.sets': newSets.length.toString()
        });
      }
      
      console.log('➖ 删除组:', index, '剩余组数:', newSets.length);
    },

    // 统一输入数据变化
    onUnifiedInputChange(e) {
      const { field } = e.currentTarget.dataset;
      const value = e.detail.value;
      
      this.setData({
        [`unifiedSetData.${field}`]: value
      });
      
      console.log('📝 统一输入更新:', field, '=', value);
    },

    // 切换到差异化输入模式
    switchToIndividualMode() {
      const { unifiedSetData } = this.data;
      const numSets = parseInt(unifiedSetData.sets) || 1;
      
      if (numSets <= 0) {
        wx.showToast({
          title: '请先输入组数',
          icon: 'none'
        });
        return;
      }
      
      // 生成对应数量的组，每组数据为空等待用户填写
      const sets = [];
      for (let i = 1; i <= numSets; i++) {
        sets.push({
          index: i,
          data: {}
        });
      }
      
      this.setData({
        setsInputMode: 'individual',
        sets: sets
      });
      
      console.log('🔄 切换到差异化输入模式，生成', numSets, '组');
    },

    // 切换回统一输入模式
    switchToUnifiedMode() {
      this.setData({
        setsInputMode: 'unified',
        sets: []
      });
      
      console.log('🔄 切换回统一输入模式');
    },

    // 组数据输入变化
    onSetInputChange(e) {
      const { field, setIndex } = e.currentTarget.dataset;
      const value = e.detail.value;
      const { sets } = this.data;
      
      const updatedSets = sets.map(set => {
        if (set.index === parseInt(setIndex)) {
          return {
            ...set,
            data: {
              ...set.data,
              [field]: value
            }
          };
        }
        return set;
      });
      
      this.setData({ sets: updatedSets });
      console.log('📝 组数据更新:', `组${setIndex}`, field, '=', value);
    },

    // 确认选择
    confirmExercise() {
      const { selectedExercise, inputData, sets } = this.data;
      
      if (!selectedExercise) return;
      
      // 验证必填字段
      const requiredFields = selectedExercise.params ? 
        selectedExercise.params.filter(param => param.required) : [];
      
      for (const field of requiredFields) {
        const value = inputData[field.key];
        if (!value || value.trim() === '') {
          wx.showToast({
            title: `请输入${field.label}`,
            icon: 'none'
          });
          return;
        }
      }
      
      // 计算运动消耗
      const calories = this.calculateCalories(selectedExercise, inputData, sets);
      
      // 构建运动记录
      const exerciseRecord = {
        id: Date.now(),
        name: selectedExercise.name,
        category: selectedExercise.categoryName,
        type: selectedExercise.type,
        calories: calories,
        inputData: inputData,
        sets: sets.length > 0 ? sets : null,
        timestamp: new Date().toISOString()
      };
      
      console.log('✅ 运动记录创建:', exerciseRecord);
      
      // 触发父组件事件
      this.triggerEvent('confirm', { exercise: exerciseRecord });
      
      // 关闭弹窗
      this.onClose();
    },

    // 计算运动消耗
    calculateCalories(exercise, inputData, sets) {
      let calories = 0;
      
      try {
        switch (exercise.type) {
          case 'time':
            calories = (parseFloat(inputData.duration) || 0) * (exercise.caloriesPerMinute || 0);
            break;
            
          case 'time_distance':
            const duration = parseFloat(inputData.duration) || 0;
            const distance = parseFloat(inputData.distance) || 0;
            
            if (duration > 0) {
              calories = duration * (exercise.caloriesPerMinute || 0);
            } else if (distance > 0) {
              calories = distance * (exercise.caloriesPerKm || 0);
            }
            break;
            
          case 'time_style':
            const styleDuration = parseFloat(inputData.duration) || 0;
            const style = inputData.style;
            
            if (exercise.styles && exercise.styles[style]) {
              calories = styleDuration * exercise.styles[style].caloriesPerMinute;
            } else {
              calories = styleDuration * (exercise.caloriesPerMinute || 0);
            }
            break;
            
          case 'sets_reps':
          case 'sets_reps_weight':
            const numSets = sets.length > 0 ? sets.length : (parseFloat(inputData.sets) || 1);
            calories = numSets * (exercise.caloriesPerSet || 0);
            break;
            
          case 'time_count':
            const timeCals = (parseFloat(inputData.duration) || 0) * (exercise.caloriesPerMinute || 0);
            const countCals = (parseFloat(inputData.count) || 0) * (exercise.caloriesPer100 || 0) / 100;
            calories = Math.max(timeCals, countCals);
            break;
            
          case 'time_floors':
            const floorTimeCals = (parseFloat(inputData.duration) || 0) * (exercise.caloriesPerMinute || 0);
            const floorCals = (parseFloat(inputData.floors) || 0) * (exercise.caloriesPerFloor || 0);
            calories = Math.max(floorTimeCals, floorCals);
            break;
            
          default:
            calories = 100; // 默认值
        }
      } catch (error) {
        console.error('❌ 计算运动消耗失败:', error);
        calories = 100;
      }
      
      return Math.round(calories);
    },

    // 关闭弹窗
    onClose() {
      this.setData({
        showInputForm: false,
        selectedExercise: null,
        inputData: {},
        sets: [],
        searchQuery: '',
        selectedCategory: '全部'
      });
      this.triggerEvent('close');
    }
  }
});