/**
 * BMI计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('BMI计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('bmi-calculator', {
        refactorStatus: 'in-progress',
        notes: 'BMI计算器页面已创建'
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

  /**
   * 加载计算器配置
   */
  async loadConfig() {
    try {
      const config = {
        id: "bmi-calculator",
        name: "BMI计算器",
        description: "计算身体质量指数，评估健康状况和体重管理建议",
        fields: [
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
            name: "age",
            label: "年龄",
            type: "number",
            required: false,
            placeholder: "请输入年龄",
            min: 1,
            max: 120,
            help: "年龄，用于更精确的健康评估"
          },
          {
            name: "gender",
            label: "性别",
            type: "select",
            required: false,
            placeholder: "请选择性别",
            options: [
              { value: "male", label: "男性" },
              { value: "female", label: "女性" }
            ],
            help: "性别，用于更精确的健康评估"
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
            help: "日常活动水平，影响健康建议"
          },
          {
            name: "targetWeight",
            label: "目标体重",
            type: "number",
            required: false,
            placeholder: "请输入目标体重",
            min: 20,
            max: 300,
            step: 0.1,
            help: "理想目标体重，单位：千克"
          }
        ],
        defaultValues: {
          height: "",
          weight: "",
          age: "",
          gender: "",
          activityLevel: "moderate",
          targetWeight: ""
        },
        help: "本计算器根据身高体重计算BMI指数，并提供健康评估和体重管理建议"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算BMI
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算BMI:', formData);
      
      const result = await this.calculateBMI(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('bmi-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: 'BMI计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('bmi-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * BMI计算逻辑
   */
  async calculateBMI(formData) {
    const {
      height,
      weight,
      age,
      gender,
      activityLevel = 'moderate',
      targetWeight
    } = formData;

    // 输入验证
    if (!height || height <= 0) {
      throw new Error('请输入有效的身高');
    }

    if (!weight || weight <= 0) {
      throw new Error('请输入有效的体重');
    }

    const heightM = parseFloat(height) / 100; // 转换为米
    const weightKg = parseFloat(weight);
    const ageNum = age ? parseInt(age) : null;

    // 计算BMI
    const bmi = weightKg / (heightM * heightM);

    // 获取BMI分类
    const bmiCategory = this.getBMICategory(bmi);

    // 计算理想体重范围
    const idealWeightRange = this.getIdealWeightRange(heightM);

    // 计算基础代谢率
    const bmr = this.calculateBMR(weightKg, heightM * 100, ageNum, gender);

    // 计算每日消耗热量
    const dailyCalories = this.calculateDailyCalories(bmr, activityLevel);

    // 体重管理建议
    const weightAdvice = this.getWeightAdvice(bmi, weightKg, idealWeightRange, targetWeight);

    // 健康风险评估
    const healthRisk = this.getHealthRisk(bmi, ageNum);

    return {
      main: {
        label: "BMI指数",
        value: bmi.toFixed(1),
        unit: ""
      },
      details: [
        { label: "身高", value: height.toString(), unit: "cm" },
        { label: "体重", value: weight.toString(), unit: "kg" },
        { label: "BMI指数", value: bmi.toFixed(1), unit: "" },
        { label: "体重分类", value: bmiCategory.name },
        { label: "理想体重", value: `${idealWeightRange.min.toFixed(1)}-${idealWeightRange.max.toFixed(1)}`, unit: "kg" },
        ...(bmr ? [{ label: "基础代谢", value: bmr.toFixed(0), unit: "kcal/天" }] : []),
        ...(dailyCalories ? [{ label: "日消耗热量", value: dailyCalories.toFixed(0), unit: "kcal/天" }] : []),
        { label: "健康状态", value: bmiCategory.status },
        { label: "健康风险", value: healthRisk.level }
      ],
      explanation: `您的BMI指数为${bmi.toFixed(1)}，属于${bmiCategory.name}。${weightAdvice.summary}`,
      tips: [
        bmiCategory.advice,
        weightAdvice.recommendation,
        healthRisk.advice,
        "BMI仅供参考，建议结合体脂率等指标综合评估",
        "如有健康问题，请咨询专业医生"
      ]
    };
  },

  /**
   * 获取BMI分类
   */
  getBMICategory(bmi) {
    if (bmi < 18.5) {
      return {
        name: '体重过轻',
        status: '偏瘦',
        advice: '建议适当增重，增加营养摄入',
        color: '#2196f3'
      };
    } else if (bmi < 24) {
      return {
        name: '正常体重',
        status: '健康',
        advice: '保持当前体重，继续健康生活方式',
        color: '#4caf50'
      };
    } else if (bmi < 28) {
      return {
        name: '体重过重',
        status: '超重',
        advice: '建议适当减重，控制饮食增加运动',
        color: '#ff9800'
      };
    } else {
      return {
        name: '肥胖',
        status: '肥胖',
        advice: '建议积极减重，必要时寻求专业指导',
        color: '#f44336'
      };
    }
  },

  /**
   * 计算理想体重范围
   */
  getIdealWeightRange(heightM) {
    // 基于BMI 18.5-24的理想体重范围
    const minWeight = 18.5 * heightM * heightM;
    const maxWeight = 24 * heightM * heightM;
    
    return {
      min: minWeight,
      max: maxWeight
    };
  },

  /**
   * 计算基础代谢率 (BMR)
   */
  calculateBMR(weight, height, age, gender) {
    if (!age || !gender) return null;

    // Harris-Benedict公式
    if (gender === 'male') {
      return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
  },

  /**
   * 计算每日消耗热量
   */
  calculateDailyCalories(bmr, activityLevel) {
    if (!bmr) return null;

    const activityFactors = {
      sedentary: 1.2,     // 久坐少动
      light: 1.375,       // 轻度活动
      moderate: 1.55,     // 中度活动
      active: 1.725,      // 高度活动
      very_active: 1.9    // 极度活动
    };

    const factor = activityFactors[activityLevel] || 1.55;
    return bmr * factor;
  },

  /**
   * 获取体重管理建议
   */
  getWeightAdvice(bmi, currentWeight, idealRange, targetWeight) {
    const idealMid = (idealRange.min + idealRange.max) / 2;
    const weightDiff = currentWeight - idealMid;

    let summary, recommendation;

    if (bmi < 18.5) {
      const needGain = idealRange.min - currentWeight;
      summary = `建议增重${needGain.toFixed(1)}kg达到健康体重`;
      recommendation = '增加营养摄入，适当力量训练增加肌肉量';
    } else if (bmi > 24) {
      const needLose = currentWeight - idealRange.max;
      summary = `建议减重${needLose.toFixed(1)}kg达到健康体重`;
      recommendation = '控制饮食热量，增加有氧运动消耗';
    } else {
      summary = '当前体重在健康范围内';
      recommendation = '保持健康的饮食和运动习惯';
    }

    if (targetWeight) {
      const targetDiff = currentWeight - parseFloat(targetWeight);
      if (Math.abs(targetDiff) > 0.5) {
        recommendation += `，距离目标体重还需${targetDiff > 0 ? '减重' : '增重'}${Math.abs(targetDiff).toFixed(1)}kg`;
      }
    }

    return { summary, recommendation };
  },

  /**
   * 获取健康风险评估
   */
  getHealthRisk(bmi, age) {
    let level, advice;

    if (bmi < 18.5) {
      level = '营养不良风险';
      advice = '体重过轻可能导致免疫力下降，建议增加营养';
    } else if (bmi < 24) {
      level = '健康风险较低';
      advice = '保持当前健康状态，定期体检';
    } else if (bmi < 28) {
      level = '慢性病风险增加';
      advice = '超重增加糖尿病、高血压等慢性病风险';
    } else {
      level = '健康风险较高';
      advice = '肥胖显著增加心血管疾病、糖尿病等风险';
    }

    // 年龄因素
    if (age && age > 65 && bmi > 28) {
      level = '高风险';
      advice += '，老年肥胖需特别关注';
    }

    return { level, advice };
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('BMI计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - BMI ${result.main.value}`,
      path: `/calculators/health/bmi-calculator/index`,
      imageUrl: '/images/share/bmi-calculator.png'
    };
  }
});
