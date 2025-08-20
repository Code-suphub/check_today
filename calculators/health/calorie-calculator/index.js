/**
 * 卡路里计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('卡路里计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('calorie-calculator', {
        refactorStatus: 'in-progress',
        notes: '卡路里计算器页面已创建'
      });
    } catch (error) {
      console.error('页面初始化失败:', error);
      wx.showToast({
        title: '页面加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  async loadConfig() {
    try {
      const config = {
        id: "calorie-calculator",
        name: "卡路里计算器",
        description: "计算基础代谢率、每日消耗热量、运动消耗等卡路里相关计算",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "bmr", label: "基础代谢率(BMR)" },
              { value: "tdee", label: "每日总消耗(TDEE)" },
              { value: "exercise", label: "运动消耗" },
              { value: "food", label: "食物热量" },
              { value: "weight_loss", label: "减重计划" }
            ]
          },
          {
            name: "gender",
            label: "性别",
            type: "select",
            required: true,
            placeholder: "请选择性别",
            options: [
              { value: "male", label: "男性" },
              { value: "female", label: "女性" }
            ]
          },
          {
            name: "age",
            label: "年龄",
            type: "number",
            required: true,
            placeholder: "请输入年龄",
            min: 1,
            max: 120,
            help: "年龄，单位：岁"
          },
          {
            name: "height",
            label: "身高",
            type: "number",
            required: true,
            placeholder: "请输入身高",
            min: 100,
            max: 250,
            step: 0.1,
            help: "身高，单位：厘米"
          },
          {
            name: "weight",
            label: "体重",
            type: "number",
            required: true,
            placeholder: "请输入体重",
            min: 20,
            max: 300,
            step: 0.1,
            help: "体重，单位：千克"
          },
          {
            name: "activityLevel",
            label: "活动水平",
            type: "select",
            required: false,
            placeholder: "请选择活动水平",
            options: [
              { value: "sedentary", label: "久坐少动" },
              { value: "light", label: "轻度活动" },
              { value: "moderate", label: "中度活动" },
              { value: "active", label: "高度活动" },
              { value: "very_active", label: "极度活动" }
            ],
            default: "moderate"
          },
          {
            name: "exerciseType",
            label: "运动类型",
            type: "select",
            required: false,
            placeholder: "请选择运动类型",
            options: [
              { value: "walking", label: "步行" },
              { value: "running", label: "跑步" },
              { value: "cycling", label: "骑行" },
              { value: "swimming", label: "游泳" },
              { value: "basketball", label: "篮球" },
              { value: "football", label: "足球" },
              { value: "yoga", label: "瑜伽" },
              { value: "gym", label: "健身房训练" }
            ]
          },
          {
            name: "duration",
            label: "运动时长",
            type: "number",
            required: false,
            placeholder: "请输入运动时长",
            min: 1,
            max: 480,
            help: "运动时长，单位：分钟"
          }
        ],
        defaultValues: {
          calculationType: "bmr",
          gender: "",
          age: "",
          height: "",
          weight: "",
          activityLevel: "moderate",
          exerciseType: "",
          duration: ""
        },
        help: "本计算器帮助您计算基础代谢率、每日消耗热量、运动消耗等"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算卡路里:', formData);
      const result = await this.calculateCalorie(formData);
      refactorTracker.updateCalculatorStatus('calorie-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '卡路里计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('calorie-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateCalorie(formData) {
    const { calculationType, gender, age, height, weight, activityLevel, exerciseType, duration } = formData;

    // 基础验证
    if (!gender) throw new Error('请选择性别');
    if (!age || age <= 0) throw new Error('请输入有效的年龄');
    if (!height || height <= 0) throw new Error('请输入有效的身高');
    if (!weight || weight <= 0) throw new Error('请输入有效的体重');

    const ageNum = parseInt(age);
    const heightNum = parseFloat(height);
    const weightNum = parseFloat(weight);

    switch (calculationType) {
      case 'bmr':
        return this.calculateBMR(gender, ageNum, heightNum, weightNum);
      case 'tdee':
        return this.calculateTDEE(gender, ageNum, heightNum, weightNum, activityLevel);
      case 'exercise':
        if (!exerciseType || !duration) throw new Error('请选择运动类型和输入运动时长');
        return this.calculateExerciseCalories(weightNum, exerciseType, parseInt(duration));
      case 'food':
        return this.calculateFoodCalories();
      case 'weight_loss':
        return this.calculateWeightLossPlan(gender, ageNum, heightNum, weightNum, activityLevel);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateBMR(gender, age, height, weight) {
    // Harris-Benedict公式
    let bmr;
    if (gender === 'male') {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    // Mifflin-St Jeor公式（更准确）
    let bmrMifflin;
    if (gender === 'male') {
      bmrMifflin = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
      bmrMifflin = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    return {
      main: { label: "基础代谢率", value: bmrMifflin.toFixed(0), unit: "kcal/天" },
      details: [
        { label: "性别", value: gender === 'male' ? '男性' : '女性' },
        { label: "年龄", value: age.toString(), unit: "岁" },
        { label: "身高", value: height.toString(), unit: "cm" },
        { label: "体重", value: weight.toString(), unit: "kg" },
        { label: "BMR(Mifflin)", value: bmrMifflin.toFixed(0), unit: "kcal/天" },
        { label: "BMR(Harris)", value: bmr.toFixed(0), unit: "kcal/天" }
      ],
      explanation: `您的基础代谢率为 ${bmrMifflin.toFixed(0)} kcal/天，这是维持基本生理功能所需的最低热量。`,
      tips: [
        "基础代谢率是身体在静息状态下消耗的热量",
        "Mifflin-St Jeor公式比Harris-Benedict公式更准确",
        "BMR随年龄增长而下降",
        "肌肉量越多，BMR越高"
      ]
    };
  },

  calculateTDEE(gender, age, height, weight, activityLevel) {
    // 先计算BMR
    let bmr;
    if (gender === 'male') {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    // 活动系数
    const activityFactors = {
      sedentary: 1.2,     // 久坐少动
      light: 1.375,       // 轻度活动
      moderate: 1.55,     // 中度活动
      active: 1.725,      // 高度活动
      very_active: 1.9    // 极度活动
    };

    const factor = activityFactors[activityLevel] || 1.55;
    const tdee = bmr * factor;

    return {
      main: { label: "每日总消耗", value: tdee.toFixed(0), unit: "kcal/天" },
      details: [
        { label: "基础代谢率", value: bmr.toFixed(0), unit: "kcal/天" },
        { label: "活动水平", value: this.getActivityLevelName(activityLevel) },
        { label: "活动系数", value: factor.toString() },
        { label: "每日总消耗", value: tdee.toFixed(0), unit: "kcal/天" },
        { label: "维持体重", value: `${tdee.toFixed(0)} kcal/天` },
        { label: "减重建议", value: `${(tdee - 500).toFixed(0)} kcal/天` }
      ],
      explanation: `根据您的活动水平，每日总消耗为 ${tdee.toFixed(0)} kcal。`,
      tips: [
        "TDEE = BMR × 活动系数",
        "维持体重：摄入 = TDEE",
        "减重：摄入 < TDEE（建议减少300-500kcal）",
        "增重：摄入 > TDEE（建议增加300-500kcal）"
      ]
    };
  },

  calculateExerciseCalories(weight, exerciseType, duration) {
    // MET值（代谢当量）
    const metValues = {
      walking: 3.5,      // 步行
      running: 8.0,      // 跑步
      cycling: 6.0,      // 骑行
      swimming: 8.0,     // 游泳
      basketball: 6.5,   // 篮球
      football: 7.0,     // 足球
      yoga: 2.5,         // 瑜伽
      gym: 5.0          // 健身房训练
    };

    const met = metValues[exerciseType] || 5.0;
    const caloriesPerMinute = (met * 3.5 * weight) / 200;
    const totalCalories = caloriesPerMinute * duration;

    return {
      main: { label: "运动消耗", value: totalCalories.toFixed(0), unit: "kcal" },
      details: [
        { label: "运动类型", value: this.getExerciseTypeName(exerciseType) },
        { label: "体重", value: weight.toString(), unit: "kg" },
        { label: "运动时长", value: duration.toString(), unit: "分钟" },
        { label: "MET值", value: met.toString() },
        { label: "每分钟消耗", value: caloriesPerMinute.toFixed(1), unit: "kcal/分钟" },
        { label: "总消耗", value: totalCalories.toFixed(0), unit: "kcal" }
      ],
      explanation: `${this.getExerciseTypeName(exerciseType)} ${duration}分钟，消耗 ${totalCalories.toFixed(0)} kcal。`,
      tips: [
        "MET值越高，运动强度越大",
        "体重越重，消耗热量越多",
        "持续运动30分钟以上效果更佳",
        `相当于消耗了 ${(totalCalories / 7700).toFixed(3)} kg脂肪`
      ]
    };
  },

  calculateFoodCalories() {
    // 常见食物热量参考
    const commonFoods = [
      { name: "米饭", calories: 116, unit: "100g" },
      { name: "面条", calories: 137, unit: "100g" },
      { name: "鸡蛋", calories: 155, unit: "100g" },
      { name: "鸡胸肉", calories: 165, unit: "100g" },
      { name: "苹果", calories: 52, unit: "100g" },
      { name: "香蕉", calories: 89, unit: "100g" }
    ];

    return {
      main: { label: "食物热量", value: "参考", unit: "" },
      details: commonFoods.map(food => ({
        label: food.name,
        value: food.calories.toString(),
        unit: `kcal/${food.unit}`
      })),
      explanation: "以上是常见食物的热量参考值，实际热量可能因品种、烹饪方式而有差异。",
      tips: [
        "控制饮食是体重管理的关键",
        "建议使用食物秤精确计量",
        "注意烹饪方式对热量的影响",
        "均衡营养比单纯控制热量更重要"
      ]
    };
  },

  calculateWeightLossPlan(gender, age, height, weight, activityLevel) {
    // 计算TDEE
    let bmr;
    if (gender === 'male') {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    const activityFactors = {
      sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9
    };
    const factor = activityFactors[activityLevel] || 1.55;
    const tdee = bmr * factor;

    // 减重计划
    const moderateDeficit = tdee - 500;  // 每周减重0.5kg
    const aggressiveDeficit = tdee - 750; // 每周减重0.75kg

    return {
      main: { label: "建议摄入", value: moderateDeficit.toFixed(0), unit: "kcal/天" },
      details: [
        { label: "当前TDEE", value: tdee.toFixed(0), unit: "kcal/天" },
        { label: "温和减重", value: moderateDeficit.toFixed(0), unit: "kcal/天" },
        { label: "积极减重", value: aggressiveDeficit.toFixed(0), unit: "kcal/天" },
        { label: "预期减重", value: "0.5-0.75", unit: "kg/周" },
        { label: "最低摄入", value: bmr.toFixed(0), unit: "kcal/天" },
        { label: "减重周期", value: "12-24", unit: "周" }
      ],
      explanation: `建议每日摄入 ${moderateDeficit.toFixed(0)} kcal，预期每周减重0.5kg。`,
      tips: [
        "健康减重速度：每周0.5-1kg",
        "摄入不应低于基础代谢率",
        "结合有氧运动和力量训练",
        "保持充足的蛋白质摄入"
      ]
    };
  },

  getActivityLevelName(level) {
    const names = {
      sedentary: '久坐少动',
      light: '轻度活动',
      moderate: '中度活动',
      active: '高度活动',
      very_active: '极度活动'
    };
    return names[level] || level;
  },

  getExerciseTypeName(type) {
    const names = {
      walking: '步行',
      running: '跑步',
      cycling: '骑行',
      swimming: '游泳',
      basketball: '篮球',
      football: '足球',
      yoga: '瑜伽',
      gym: '健身房训练'
    };
    return names[type] || type;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('卡路里计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}${result.main.unit}`,
      path: `/calculators/health/calorie-calculator/index`,
      imageUrl: '/images/share/calorie-calculator.png'
    };
  }
});
