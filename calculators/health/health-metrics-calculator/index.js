/**
 * 健康指标计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('健康指标计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('health-metrics-calculator', {
        refactorStatus: 'in-progress',
        notes: '健康指标计算器页面已创建'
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
        id: "health-metrics-calculator",
        name: "健康指标计算器",
        description: "计算各种健康指标，包括体脂率、基础代谢、心率区间等",
        fields: [
          {
            name: "metricType",
            label: "指标类型",
            type: "select",
            required: true,
            placeholder: "请选择指标类型",
            options: [
              { value: "body_fat", label: "体脂率计算" },
              { value: "bmr", label: "基础代谢率" },
              { value: "heart_rate", label: "心率区间" },
              { value: "blood_pressure", label: "血压评估" },
              { value: "waist_hip", label: "腰臀比" },
              { value: "body_water", label: "体水分率" },
              { value: "muscle_mass", label: "肌肉量评估" }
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
            unit: "岁"
          },
          {
            name: "height",
            label: "身高",
            type: "number",
            required: true,
            placeholder: "请输入身高",
            min: 50,
            max: 250,
            step: 0.1,
            unit: "cm"
          },
          {
            name: "weight",
            label: "体重",
            type: "number",
            required: true,
            placeholder: "请输入体重",
            min: 10,
            max: 300,
            step: 0.1,
            unit: "kg"
          },
          {
            name: "waistCircumference",
            label: "腰围",
            type: "number",
            required: false,
            placeholder: "请输入腰围",
            min: 30,
            max: 200,
            step: 0.1,
            unit: "cm",
            help: "用于腰臀比和体脂率计算"
          },
          {
            name: "hipCircumference",
            label: "臀围",
            type: "number",
            required: false,
            placeholder: "请输入臀围",
            min: 30,
            max: 200,
            step: 0.1,
            unit: "cm",
            help: "用于腰臀比计算"
          },
          {
            name: "neckCircumference",
            label: "颈围",
            type: "number",
            required: false,
            placeholder: "请输入颈围",
            min: 20,
            max: 60,
            step: 0.1,
            unit: "cm",
            help: "用于体脂率计算"
          },
          {
            name: "activityLevel",
            label: "活动水平",
            type: "select",
            required: false,
            placeholder: "请选择活动水平",
            options: [
              { value: "sedentary", label: "久坐不动" },
              { value: "light", label: "轻度活动" },
              { value: "moderate", label: "中度活动" },
              { value: "active", label: "高度活动" },
              { value: "very_active", label: "极高活动" }
            ],
            default: "moderate",
            help: "用于基础代谢率计算"
          },
          {
            name: "restingHeartRate",
            label: "静息心率",
            type: "number",
            required: false,
            placeholder: "请输入静息心率",
            min: 30,
            max: 120,
            unit: "次/分",
            help: "用于心率区间计算"
          },
          {
            name: "systolicBP",
            label: "收缩压",
            type: "number",
            required: false,
            placeholder: "请输入收缩压",
            min: 60,
            max: 250,
            unit: "mmHg",
            help: "血压的高压值"
          },
          {
            name: "diastolicBP",
            label: "舒张压",
            type: "number",
            required: false,
            placeholder: "请输入舒张压",
            min: 30,
            max: 150,
            unit: "mmHg",
            help: "血压的低压值"
          }
        ],
        defaultValues: {
          metricType: "body_fat",
          gender: "male",
          age: "",
          height: "",
          weight: "",
          waistCircumference: "",
          hipCircumference: "",
          neckCircumference: "",
          activityLevel: "moderate",
          restingHeartRate: "",
          systolicBP: "",
          diastolicBP: ""
        },
        help: "本工具计算各种健康指标，结果仅供参考，请咨询专业医生"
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
      console.log('开始计算健康指标:', formData);
      const result = await this.calculateHealthMetrics(formData);
      refactorTracker.updateCalculatorStatus('health-metrics-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '健康指标计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('health-metrics-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateHealthMetrics(formData) {
    const { metricType } = formData;

    switch (metricType) {
      case 'body_fat':
        return this.calculateBodyFat(formData);
      case 'bmr':
        return this.calculateBMR(formData);
      case 'heart_rate':
        return this.calculateHeartRateZones(formData);
      case 'blood_pressure':
        return this.assessBloodPressure(formData);
      case 'waist_hip':
        return this.calculateWaistHipRatio(formData);
      case 'body_water':
        return this.calculateBodyWater(formData);
      case 'muscle_mass':
        return this.assessMuscleMass(formData);
      default:
        throw new Error('不支持的指标类型');
    }
  },

  calculateBodyFat(formData) {
    const { gender, age, height, weight, waistCircumference, neckCircumference, hipCircumference } = formData;
    
    if (!waistCircumference || !neckCircumference) {
      throw new Error('体脂率计算需要腰围和颈围数据');
    }

    if (gender === 'female' && !hipCircumference) {
      throw new Error('女性体脂率计算需要臀围数据');
    }

    const heightCm = parseFloat(height);
    const waist = parseFloat(waistCircumference);
    const neck = parseFloat(neckCircumference);
    const hip = hipCircumference ? parseFloat(hipCircumference) : 0;

    // 使用美国海军体脂率公式
    let bodyFatPercentage;
    if (gender === 'male') {
      bodyFatPercentage = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(heightCm)) - 450;
    } else {
      bodyFatPercentage = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(heightCm)) - 450;
    }

    const assessment = this.assessBodyFat(bodyFatPercentage, gender, parseInt(age));
    const idealRange = this.getIdealBodyFatRange(gender, parseInt(age));

    return {
      main: { label: "体脂率", value: bodyFatPercentage.toFixed(1), unit: "%" },
      details: [
        { label: "体脂率", value: bodyFatPercentage.toFixed(1), unit: "%" },
        { label: "评估结果", value: assessment.level },
        { label: "理想范围", value: `${idealRange.min}-${idealRange.max}%` },
        { label: "体脂重量", value: (parseFloat(weight) * bodyFatPercentage / 100).toFixed(1), unit: "kg" },
        { label: "瘦体重", value: (parseFloat(weight) * (100 - bodyFatPercentage) / 100).toFixed(1), unit: "kg" },
        { label: "健康状态", value: assessment.health }
      ],
      explanation: `您的体脂率为${bodyFatPercentage.toFixed(1)}%，${assessment.level}。`,
      tips: [
        assessment.advice,
        "体脂率比BMI更准确反映身体成分",
        "定期测量可以监控健康变化",
        "结合运动和饮食调整体脂率"
      ]
    };
  },

  calculateBMR(formData) {
    const { gender, age, height, weight, activityLevel } = formData;
    
    const ageNum = parseInt(age);
    const heightCm = parseFloat(height);
    const weightKg = parseFloat(weight);

    // 使用Mifflin-St Jeor公式计算BMR
    let bmr;
    if (gender === 'male') {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageNum + 5;
    } else {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageNum - 161;
    }

    // 根据活动水平计算TDEE
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };

    const tdee = bmr * activityMultipliers[activityLevel];
    const macronutrients = this.calculateMacronutrients(tdee);

    return {
      main: { label: "基础代谢率", value: Math.round(bmr).toString(), unit: "kcal/天" },
      details: [
        { label: "基础代谢率", value: Math.round(bmr).toString(), unit: "kcal/天" },
        { label: "总消耗热量", value: Math.round(tdee).toString(), unit: "kcal/天" },
        { label: "活动水平", value: this.getActivityLevelName(activityLevel) },
        { label: "蛋白质需求", value: macronutrients.protein.toString(), unit: "g/天" },
        { label: "脂肪需求", value: macronutrients.fat.toString(), unit: "g/天" },
        { label: "碳水化合物", value: macronutrients.carbs.toString(), unit: "g/天" },
        { label: "水分需求", value: Math.round(weightKg * 35).toString(), unit: "ml/天" }
      ],
      explanation: `您的基础代谢率为${Math.round(bmr)}千卡/天，总消耗为${Math.round(tdee)}千卡/天。`,
      tips: [
        "基础代谢率是维持生命的最低热量需求",
        "增加肌肉量可以提高基础代谢率",
        "年龄增长会导致代谢率下降",
        "规律运动有助于维持代谢水平"
      ]
    };
  },

  calculateHeartRateZones(formData) {
    const { age, restingHeartRate } = formData;
    
    const ageNum = parseInt(age);
    const rhr = restingHeartRate ? parseInt(restingHeartRate) : 70;

    // 计算最大心率
    const maxHeartRate = 220 - ageNum;
    
    // 使用Karvonen公式计算心率储备
    const heartRateReserve = maxHeartRate - rhr;

    // 计算各个心率区间
    const zones = {
      recovery: {
        min: Math.round(rhr + heartRateReserve * 0.5),
        max: Math.round(rhr + heartRateReserve * 0.6),
        name: "恢复区间",
        purpose: "恢复训练"
      },
      aerobic: {
        min: Math.round(rhr + heartRateReserve * 0.6),
        max: Math.round(rhr + heartRateReserve * 0.7),
        name: "有氧区间",
        purpose: "脂肪燃烧"
      },
      anaerobic: {
        min: Math.round(rhr + heartRateReserve * 0.7),
        max: Math.round(rhr + heartRateReserve * 0.8),
        name: "无氧区间",
        purpose: "心肺提升"
      },
      threshold: {
        min: Math.round(rhr + heartRateReserve * 0.8),
        max: Math.round(rhr + heartRateReserve * 0.9),
        name: "乳酸阈值",
        purpose: "耐力提升"
      },
      neuromuscular: {
        min: Math.round(rhr + heartRateReserve * 0.9),
        max: maxHeartRate,
        name: "神经肌肉",
        purpose: "爆发力训练"
      }
    };

    return {
      main: { label: "最大心率", value: maxHeartRate.toString(), unit: "次/分" },
      details: [
        { label: "静息心率", value: rhr.toString(), unit: "次/分" },
        { label: "最大心率", value: maxHeartRate.toString(), unit: "次/分" },
        { label: "心率储备", value: heartRateReserve.toString(), unit: "次/分" },
        { label: "恢复区间", value: `${zones.recovery.min}-${zones.recovery.max}`, unit: "次/分" },
        { label: "有氧区间", value: `${zones.aerobic.min}-${zones.aerobic.max}`, unit: "次/分" },
        { label: "无氧区间", value: `${zones.anaerobic.min}-${zones.anaerobic.max}`, unit: "次/分" },
        { label: "乳酸阈值", value: `${zones.threshold.min}-${zones.threshold.max}`, unit: "次/分" }
      ],
      explanation: `您的最大心率为${maxHeartRate}次/分，建议在不同心率区间进行针对性训练。`,
      tips: [
        "有氧区间最适合脂肪燃烧",
        "无氧区间提升心肺功能",
        "恢复区间用于轻松训练",
        "定期监测心率确保训练效果"
      ]
    };
  },

  assessBloodPressure(formData) {
    const { systolicBP, diastolicBP, age } = formData;
    
    if (!systolicBP || !diastolicBP) {
      throw new Error('请输入收缩压和舒张压');
    }

    const systolic = parseInt(systolicBP);
    const diastolic = parseInt(diastolicBP);
    const ageNum = parseInt(age);

    const assessment = this.classifyBloodPressure(systolic, diastolic);
    const risks = this.assessBPRisks(systolic, diastolic, ageNum);
    const recommendations = this.getBPRecommendations(assessment.category);

    return {
      main: { label: "血压分类", value: assessment.category, unit: "" },
      details: [
        { label: "收缩压", value: systolic.toString(), unit: "mmHg" },
        { label: "舒张压", value: diastolic.toString(), unit: "mmHg" },
        { label: "血压分类", value: assessment.category },
        { label: "风险等级", value: assessment.risk },
        { label: "脉压差", value: (systolic - diastolic).toString(), unit: "mmHg" },
        { label: "平均动脉压", value: Math.round(diastolic + (systolic - diastolic) / 3).toString(), unit: "mmHg" }
      ],
      explanation: `您的血压为${systolic}/${diastolic}mmHg，属于${assessment.category}。`,
      tips: recommendations,
      warnings: risks.length > 0 ? risks : undefined
    };
  },

  calculateWaistHipRatio(formData) {
    const { gender, waistCircumference, hipCircumference } = formData;
    
    if (!waistCircumference || !hipCircumference) {
      throw new Error('请输入腰围和臀围');
    }

    const waist = parseFloat(waistCircumference);
    const hip = parseFloat(hipCircumference);
    const ratio = waist / hip;

    const assessment = this.assessWaistHipRatio(ratio, gender);
    const healthRisks = this.getWHRHealthRisks(ratio, gender);

    return {
      main: { label: "腰臀比", value: ratio.toFixed(2), unit: "" },
      details: [
        { label: "腰围", value: waist.toString(), unit: "cm" },
        { label: "臀围", value: hip.toString(), unit: "cm" },
        { label: "腰臀比", value: ratio.toFixed(2) },
        { label: "评估结果", value: assessment.level },
        { label: "健康风险", value: assessment.risk },
        { label: "体型分类", value: assessment.bodyType }
      ],
      explanation: `您的腰臀比为${ratio.toFixed(2)}，${assessment.level}。`,
      tips: [
        assessment.advice,
        "腰臀比反映脂肪分布模式",
        "苹果型身材比梨型身材风险更高",
        "减少腹部脂肪可以改善腰臀比"
      ],
      warnings: healthRisks.length > 0 ? healthRisks : undefined
    };
  },

  calculateBodyWater(formData) {
    const { gender, age, height, weight } = formData;
    
    const ageNum = parseInt(age);
    const heightCm = parseFloat(height);
    const weightKg = parseFloat(weight);

    // 使用Watson公式计算总体水分
    let totalBodyWater;
    if (gender === 'male') {
      totalBodyWater = 2.447 - 0.09156 * ageNum + 0.1074 * heightCm + 0.3362 * weightKg;
    } else {
      totalBodyWater = -2.097 + 0.1069 * heightCm + 0.2466 * weightKg;
    }

    const waterPercentage = (totalBodyWater / weightKg) * 100;
    const assessment = this.assessBodyWater(waterPercentage, gender, ageNum);

    return {
      main: { label: "体水分率", value: waterPercentage.toFixed(1), unit: "%" },
      details: [
        { label: "体水分率", value: waterPercentage.toFixed(1), unit: "%" },
        { label: "总体水分", value: totalBodyWater.toFixed(1), unit: "L" },
        { label: "评估结果", value: assessment.level },
        { label: "理想范围", value: assessment.idealRange },
        { label: "细胞内水分", value: (totalBodyWater * 0.6).toFixed(1), unit: "L" },
        { label: "细胞外水分", value: (totalBodyWater * 0.4).toFixed(1), unit: "L" }
      ],
      explanation: `您的体水分率为${waterPercentage.toFixed(1)}%，${assessment.level}。`,
      tips: [
        assessment.advice,
        "充足的水分对健康至关重要",
        "年龄增长会导致体水分率下降",
        "运动和疾病会影响水分平衡"
      ]
    };
  },

  assessMuscleMass(formData) {
    const { gender, age, height, weight } = formData;
    
    const ageNum = parseInt(age);
    const heightM = parseFloat(height) / 100;
    const weightKg = parseFloat(weight);

    // 计算骨骼肌质量指数(SMI)
    const bmi = weightKg / (heightM * heightM);
    
    // 使用简化的肌肉量估算公式
    let muscleMass;
    if (gender === 'male') {
      muscleMass = weightKg * (0.407 + 0.267 * heightM - 0.00132 * ageNum);
    } else {
      muscleMass = weightKg * (0.252 + 0.473 * heightM - 0.00117 * ageNum);
    }

    const musclePercentage = (muscleMass / weightKg) * 100;
    const smi = muscleMass / (heightM * heightM);
    
    const assessment = this.assessMuscleMass(smi, gender, ageNum);

    return {
      main: { label: "肌肉量", value: muscleMass.toFixed(1), unit: "kg" },
      details: [
        { label: "肌肉量", value: muscleMass.toFixed(1), unit: "kg" },
        { label: "肌肉率", value: musclePercentage.toFixed(1), unit: "%" },
        { label: "肌肉质量指数", value: smi.toFixed(1), unit: "kg/m²" },
        { label: "评估结果", value: assessment.level },
        { label: "理想范围", value: assessment.idealRange },
        { label: "肌肉状态", value: assessment.status }
      ],
      explanation: `您的肌肉量为${muscleMass.toFixed(1)}kg，肌肉质量指数为${smi.toFixed(1)}kg/m²。`,
      tips: [
        assessment.advice,
        "肌肉量随年龄增长而减少",
        "力量训练有助于维持肌肉量",
        "充足的蛋白质摄入很重要"
      ]
    };
  },

  // 辅助评估方法
  assessBodyFat(percentage, gender, age) {
    let ranges;
    if (gender === 'male') {
      if (age < 30) ranges = { excellent: 6, good: 11, fair: 18, poor: 25 };
      else if (age < 40) ranges = { excellent: 11, good: 17, fair: 22, poor: 27 };
      else if (age < 50) ranges = { excellent: 13, good: 19, fair: 24, poor: 29 };
      else ranges = { excellent: 15, good: 21, fair: 26, poor: 31 };
    } else {
      if (age < 30) ranges = { excellent: 14, good: 17, fair: 24, poor: 30 };
      else if (age < 40) ranges = { excellent: 15, good: 18, fair: 25, poor: 32 };
      else if (age < 50) ranges = { excellent: 16, good: 20, fair: 27, poor: 34 };
      else ranges = { excellent: 17, good: 22, fair: 30, poor: 36 };
    }

    let level, health, advice;
    if (percentage <= ranges.excellent) {
      level = '优秀'; health = '非常健康'; advice = '保持当前状态';
    } else if (percentage <= ranges.good) {
      level = '良好'; health = '健康'; advice = '继续保持良好习惯';
    } else if (percentage <= ranges.fair) {
      level = '一般'; health = '需要改善'; advice = '增加运动，控制饮食';
    } else if (percentage <= ranges.poor) {
      level = '偏高'; health = '存在风险'; advice = '建议减脂，咨询专业人士';
    } else {
      level = '过高'; health = '高风险'; advice = '急需减脂，建议就医咨询';
    }

    return { level, health, advice };
  },

  getIdealBodyFatRange(gender, age) {
    if (gender === 'male') {
      if (age < 30) return { min: 6, max: 11 };
      else if (age < 40) return { min: 11, max: 17 };
      else if (age < 50) return { min: 13, max: 19 };
      else return { min: 15, max: 21 };
    } else {
      if (age < 30) return { min: 14, max: 17 };
      else if (age < 40) return { min: 15, max: 18 };
      else if (age < 50) return { min: 16, max: 20 };
      else return { min: 17, max: 22 };
    }
  },

  calculateMacronutrients(tdee) {
    return {
      protein: Math.round(tdee * 0.25 / 4), // 25%热量来自蛋白质，1g蛋白质=4kcal
      fat: Math.round(tdee * 0.25 / 9),     // 25%热量来自脂肪，1g脂肪=9kcal
      carbs: Math.round(tdee * 0.5 / 4)     // 50%热量来自碳水，1g碳水=4kcal
    };
  },

  getActivityLevelName(level) {
    const names = {
      sedentary: '久坐不动',
      light: '轻度活动',
      moderate: '中度活动',
      active: '高度活动',
      very_active: '极高活动'
    };
    return names[level] || level;
  },

  classifyBloodPressure(systolic, diastolic) {
    if (systolic < 120 && diastolic < 80) {
      return { category: '正常', risk: '低风险' };
    } else if (systolic < 130 && diastolic < 80) {
      return { category: '血压升高', risk: '轻度风险' };
    } else if ((systolic >= 130 && systolic < 140) || (diastolic >= 80 && diastolic < 90)) {
      return { category: '1级高血压', risk: '中度风险' };
    } else if ((systolic >= 140 && systolic < 180) || (diastolic >= 90 && diastolic < 120)) {
      return { category: '2级高血压', risk: '高风险' };
    } else {
      return { category: '高血压危象', risk: '极高风险' };
    }
  },

  assessBPRisks(systolic, diastolic, age) {
    const risks = [];
    if (systolic >= 140 || diastolic >= 90) {
      risks.push('⚠️ 血压偏高，建议就医咨询');
    }
    if (age > 65 && (systolic >= 130 || diastolic >= 80)) {
      risks.push('⚠️ 老年人血压偏高，需要密切监测');
    }
    if (systolic >= 180 || diastolic >= 120) {
      risks.push('🚨 血压危险，请立即就医');
    }
    return risks;
  },

  getBPRecommendations(category) {
    const recommendations = {
      '正常': ['保持健康生活方式', '定期监测血压', '均衡饮食和运动'],
      '血压升高': ['减少钠盐摄入', '增加运动量', '控制体重', '定期监测'],
      '1级高血压': ['生活方式干预', '考虑药物治疗', '定期医疗随访'],
      '2级高血压': ['药物治疗', '严格生活方式管理', '密切医疗监督'],
      '高血压危象': ['立即就医', '紧急降压治疗', '住院观察']
    };
    return recommendations[category] || ['咨询医生'];
  },

  assessWaistHipRatio(ratio, gender) {
    let level, risk, bodyType, advice;
    
    if (gender === 'male') {
      if (ratio < 0.85) {
        level = '优秀'; risk = '低风险'; bodyType = '梨型'; advice = '保持当前状态';
      } else if (ratio < 0.90) {
        level = '良好'; risk = '轻度风险'; bodyType = '正常'; advice = '继续保持';
      } else if (ratio < 0.95) {
        level = '一般'; risk = '中度风险'; bodyType = '苹果型'; advice = '减少腹部脂肪';
      } else {
        level = '偏高'; risk = '高风险'; bodyType = '苹果型'; advice = '急需减腹围';
      }
    } else {
      if (ratio < 0.75) {
        level = '优秀'; risk = '低风险'; bodyType = '梨型'; advice = '保持当前状态';
      } else if (ratio < 0.80) {
        level = '良好'; risk = '轻度风险'; bodyType = '正常'; advice = '继续保持';
      } else if (ratio < 0.85) {
        level = '一般'; risk = '中度风险'; bodyType = '苹果型'; advice = '减少腹部脂肪';
      } else {
        level = '偏高'; risk = '高风险'; bodyType = '苹果型'; advice = '急需减腹围';
      }
    }

    return { level, risk, bodyType, advice };
  },

  getWHRHealthRisks(ratio, gender) {
    const risks = [];
    const threshold = gender === 'male' ? 0.90 : 0.80;
    
    if (ratio >= threshold) {
      risks.push('⚠️ 腰臀比偏高，增加心血管疾病风险');
      risks.push('⚠️ 建议减少腹部脂肪堆积');
    }
    
    return risks;
  },

  assessBodyWater(percentage, gender, age) {
    let idealRange, level, advice;
    
    if (gender === 'male') {
      idealRange = age < 50 ? '60-65%' : '55-60%';
      if (percentage >= 60) {
        level = '正常'; advice = '水分充足，保持良好习惯';
      } else if (percentage >= 55) {
        level = '偏低'; advice = '适当增加水分摄入';
      } else {
        level = '不足'; advice = '严重缺水，需要大量补水';
      }
    } else {
      idealRange = age < 50 ? '55-60%' : '50-55%';
      if (percentage >= 55) {
        level = '正常'; advice = '水分充足，保持良好习惯';
      } else if (percentage >= 50) {
        level = '偏低'; advice = '适当增加水分摄入';
      } else {
        level = '不足'; advice = '严重缺水，需要大量补水';
      }
    }

    return { level, idealRange, advice };
  },

  assessMuscleMass(smi, gender, age) {
    let idealRange, level, status, advice;
    
    if (gender === 'male') {
      idealRange = '8.5-10.5 kg/m²';
      if (smi >= 8.5) {
        level = '正常'; status = '肌肉充足'; advice = '保持力量训练';
      } else if (smi >= 7.0) {
        level = '偏低'; status = '肌肉不足'; advice = '增加力量训练和蛋白质摄入';
      } else {
        level = '不足'; status = '肌肉严重不足'; advice = '急需增肌训练';
      }
    } else {
      idealRange = '6.5-8.5 kg/m²';
      if (smi >= 6.5) {
        level = '正常'; status = '肌肉充足'; advice = '保持力量训练';
      } else if (smi >= 5.5) {
        level = '偏低'; status = '肌肉不足'; advice = '增加力量训练和蛋白质摄入';
      } else {
        level = '不足'; status = '肌肉严重不足'; advice = '急需增肌训练';
      }
    }

    return { level, idealRange, status, advice };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('健康指标计算完成:', result);
    
    // 显示警告信息
    if (result.warnings && result.warnings.length > 0) {
      wx.showModal({
        title: '健康提醒',
        content: result.warnings.join('\n'),
        showCancel: false
      });
    }
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/health/health-metrics-calculator/index`,
      imageUrl: '/images/share/health-metrics-calculator.png'
    };
  }
});
