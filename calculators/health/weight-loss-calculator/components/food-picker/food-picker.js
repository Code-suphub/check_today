// 食物选择器组件
Component({
  // 组件属性
  properties: {
    isOpen: {
      type: Boolean,
      value: false
    },
    mealType: {
      type: String,
      value: 'breakfast'
    },
    editingFood: {
      type: Object,
      value: null
    }
  },

  // 组件数据
  data: {
    searchQuery: '',
    selectedCategory: '全部',
    foodCategories: ['全部'],
    foodDatabase: [],
    
    filteredFoods: [],
    showAmountInput: false,
    showCustomForm: false,
    selectedFood: null,
    amount: '100',
    
    // 自定义食物
    customFood: {
      name: '',
      categoryIndex: 0,
      calories: 100
    },

    curCalories: 0
  },

  // 生命周期
  lifetimes: {
    attached() {
      this.updateFilteredFoods();
    }
  },

  // 监听器
  observers: {
    'searchQuery, selectedCategory': function() {
      this.updateFilteredFoods();
    },
    'editingFood': function(editingFood) {
      if (editingFood && this.data.isOpen) {
        this.handleEditingFood(editingFood);
      }
    }
  },

  // 组件生命周期
  lifetimes: {
    attached() {
      this.loadFoodDatabase();
    }
  },

  // 组件方法
  methods: {
    // 加载食物数据库
    loadFoodDatabase() {
      try {
        // 引入食物数据库模块
        const foodDatabase = require('../../data/food-database.js');
        const categories = ['全部'];
        const foods = [];
        
        // 处理分类数据
        foodDatabase.categories.forEach(category => {
          categories.push(category.name);
          
          // 处理食物数据，添加分类信息
          category.foods.forEach(food => {
            foods.push({
              ...food,
              category: category.name,
              id: `${category.id}_${food.name}` // 生成唯一ID
            });
          });
        });
        
        this.setData({
          foodCategories: categories,
          foodDatabase: foods
        });
        
        this.updateFilteredFoods();
        console.log('📊 食物数据库加载成功，共', foods.length, '种食物');
        
      } catch (error) {
        console.error('❌ 食物数据库加载失败:', error);
        // 使用默认数据
        this.setData({
          foodCategories: ['全部', '主食类', '肉类', '水果'],
          foodDatabase: [
            { id: '1', name: '白米饭', category: '主食类', calories: 130, unit: '100g' },
            { id: '2', name: '鸡胸肉', category: '肉类', calories: 133, unit: '100g' },
            { id: '3', name: '苹果', category: '水果', calories: 54, unit: '100g' }
          ]
        });
        this.updateFilteredFoods();
      }
    },

    // 处理编辑食物
    handleEditingFood(editingFood) {
      console.log('✏️ 处理编辑食物:', editingFood);
      
      // 在数据库中查找对应的食物定义
      const { foodDatabase } = this.data;
      if (!foodDatabase || !Array.isArray(foodDatabase)) return;
      
      let foundFood = null;
      foodDatabase.forEach(food => {
        if (food.name === editingFood.name) {
          foundFood = food;
        }
      });
      
      if (foundFood) {
        // 直接进入食物数量输入状态，并回填数据
        this.setData({
          selectedFood: foundFood,
          showAmountInput: true,
          amountData: {
            categoryIndex: 0, // 默认100g
            calories: editingFood.calories || foundFood.calories,
            amount: editingFood.amount || 100 // 回填重量
          }
        });
        
        console.log('✅ 编辑食物状态设置完成:', {
          selectedFood: foundFood.name,
          amount: editingFood.amount,
          calories: editingFood.calories
        });
      } else {
        console.warn('⚠️ 未找到对应的食物定义:', editingFood.name);
        
        // 如果找不到，使用自定义食物的方式
        this.setData({
          selectedFood: {
            id: 'custom',
            name: editingFood.name,
            category: '自定义',
            calories: editingFood.calories || 100,
            unit: '100g'
          },
          showAmountInput: true,
          amountData: {
            categoryIndex: 0,
            calories: editingFood.calories || 100,
            amount: editingFood.amount || 100
          }
        });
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
      const { category } = e.currentTarget.dataset;
      this.setData({
        selectedCategory: category
      });
    },

    // 更新过滤后的食物列表
    updateFilteredFoods() {
      const { foodDatabase, searchQuery, selectedCategory } = this.data;
      
      let filtered = foodDatabase.filter(food => {
        const matchesCategory = selectedCategory === '全部' || food.category === selectedCategory;
        const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      });
      
      this.setData({
        filteredFoods: filtered
      });
    },

    // 选择食物
    onFoodSelect(e) {
      const { food } = e.currentTarget.dataset;
      this.setData({
        selectedFood: food,
        showAmountInput: true,
        amount: '100',
        curCalories: food.calories
      });
    },

    // 数量输入
    onAmountInput(e) {
      this.setData({
        amount: e.detail.value,
        curCalories: Math.round((this.data.selectedFood.calories * (e.detail.value || 0)) / 100)
      });
    },

    // 返回列表
    backToList() {
      this.setData({
        showAmountInput: false,
        showCustomForm: false,
        selectedFood: null,
        amount: '100'
      });
    },

    // 确认添加食物
    confirmFood() {
      const { selectedFood, amount, mealType } = this.data;
      
      if (!selectedFood || !amount) return;
      
      const calories = Math.round((selectedFood.calories * parseFloat(amount)) / 100);
      const foodRecord = {
        id: Date.now().toString(),
        ...selectedFood,
        amount: parseFloat(amount),
        calories,
        mealType
      };
      
      this.triggerEvent('select', { food: foodRecord });
      this.onClose();
    },

    // 显示自定义食物表单
    showCustomFood() {
      this.setData({
        showCustomForm: true,
        customFood: {
          name: '',
          categoryIndex: 0,
          calories: 100
        },
        amount: '100'
      });
    },

    // 自定义食物名称输入
    onCustomNameInput(e) {
      this.setData({
        'customFood.name': e.detail.value
      });
    },

    // 自定义食物类别选择
    onCustomCategoryChange(e) {
      this.setData({
        'customFood.categoryIndex': parseInt(e.detail.value)
      });
    },

    // 自定义食物热量输入
    onCustomCaloriesInput(e) {
      this.setData({
        'customFood.calories': parseFloat(e.detail.value) || 100
      });
    },

    // 确认添加自定义食物
    confirmCustomFood() {
      const { customFood, amount, mealType, foodCategories } = this.data;
      
      if (!customFood.name || !amount) return;
      
      const calories = Math.round((customFood.calories * parseFloat(amount)) / 100);
      const foodRecord = {
        id: Date.now().toString(),
        name: customFood.name,
        category: foodCategories[customFood.categoryIndex + 1],
        calories: customFood.calories,
        unit: '100g',
        amount: parseFloat(amount),
        calories: calories,
        mealType
      };
      
      this.triggerEvent('select', { food: foodRecord });
      this.onClose();
    },

    // 重置状态
    resetState() {
      this.setData({
        searchQuery: '',
        selectedCategory: '全部',
        showAmountInput: false,
        showCustomForm: false,
        selectedFood: null,
        amount: '100',
        customFood: {
          name: '',
          categoryIndex: 0,
          calories: 100
        }
      });
      this.updateFilteredFoods();
    }
  }
});