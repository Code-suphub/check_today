/**
 * 孕期计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('孕期计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('pregnancy-calculator', {
        refactorStatus: 'in-progress',
        notes: '孕期计算器页面已创建'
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
        id: "pregnancy-calculator",
        name: "孕期计算器",
        description: "计算预产期、孕周、胎儿发育情况等孕期相关信息",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "due_date", label: "预产期计算" },
              { value: "gestational_age", label: "孕周计算" },
              { value: "fetal_weight", label: "胎儿体重估算" },
              { value: "weight_gain", label: "孕期体重增长" },
              { value: "nutrition", label: "营养需求" }
            ]
          },
          {
            name: "lastMenstrualPeriod",
            label: "末次月经日期",
            type: "date",
            required: false,
            placeholder: "请选择末次月经第一天",
            help: "用于计算预产期和孕周"
          },
          {
            name: "conceptionDate",
            label: "受孕日期",
            type: "date",
            required: false,
            placeholder: "请选择受孕日期",
            help: "如果知道确切受孕日期"
          },
          {
            name: "currentDate",
            label: "当前日期",
            type: "date",
            required: false,
            placeholder: "请选择当前日期",
            help: "默认为今天"
          },
          {
            name: "gestationalWeeks",
            label: "孕周",
            type: "number",
            required: false,
            placeholder: "请输入孕周",
            min: 0,
            max: 42,
            step: 0.1,
            unit: "周",
            help: "当前怀孕周数"
          },
          {
            name: "gestationalDays",
            label: "孕天",
            type: "number",
            required: false,
            placeholder: "请输入孕天",
            min: 0,
            max: 6,
            unit: "天",
            help: "孕周的额外天数"
          },
          {
            name: "prePregnancyWeight",
            label: "孕前体重",
            type: "number",
            required: false,
            placeholder: "请输入孕前体重",
            min: 30,
            max: 150,
            step: 0.1,
            unit: "kg",
            help: "怀孕前的体重"
          },
          {
            name: "currentWeight",
            label: "当前体重",
            type: "number",
            required: false,
            placeholder: "请输入当前体重",
            min: 30,
            max: 200,
            step: 0.1,
            unit: "kg",
            help: "当前的体重"
          },
          {
            name: "height",
            label: "身高",
            type: "number",
            required: false,
            placeholder: "请输入身高",
            min: 140,
            max: 200,
            step: 0.1,
            unit: "cm",
            help: "身高用于计算BMI"
          },
          {
            name: "age",
            label: "年龄",
            type: "number",
            required: false,
            placeholder: "请输入年龄",
            min: 15,
            max: 50,
            unit: "岁",
            help: "孕妇年龄"
          },
          {
            name: "fetalBPD",
            label: "双顶径(BPD)",
            type: "number",
            required: false,
            placeholder: "请输入双顶径",
            min: 10,
            max: 120,
            step: 0.1,
            unit: "mm",
            help: "B超测量的胎儿双顶径"
          },
          {
            name: "fetalAC",
            label: "腹围(AC)",
            type: "number",
            required: false,
            placeholder: "请输入腹围",
            min: 50,
            max: 400,
            step: 0.1,
            unit: "mm",
            help: "B超测量的胎儿腹围"
          },
          {
            name: "fetalFL",
            label: "股骨长(FL)",
            type: "number",
            required: false,
            placeholder: "请输入股骨长",
            min: 5,
            max: 90,
            step: 0.1,
            unit: "mm",
            help: "B超测量的胎儿股骨长"
          },
          {
            name: "pregnancyType",
            label: "妊娠类型",
            type: "select",
            required: false,
            placeholder: "请选择妊娠类型",
            options: [
              { value: "single", label: "单胎" },
              { value: "twins", label: "双胎" },
              { value: "multiple", label: "多胎" }
            ],
            default: "single"
          }
        ],
        defaultValues: {
          calculationType: "due_date",
          lastMenstrualPeriod: "",
          conceptionDate: "",
          currentDate: new Date().toISOString().split('T')[0],
          gestationalWeeks: "",
          gestationalDays: "",
          prePregnancyWeight: "",
          currentWeight: "",
          height: "",
          age: "",
          fetalBPD: "",
          fetalAC: "",
          fetalFL: "",
          pregnancyType: "single"
        },
        help: "本计算器提供孕期相关计算，结果仅供参考，请以医生诊断为准"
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
      console.log('开始计算孕期信息:', formData);
      const result = await this.calculatePregnancy(formData);
      refactorTracker.updateCalculatorStatus('pregnancy-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '孕期计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('pregnancy-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculatePregnancy(formData) {
    const { calculationType } = formData;

    switch (calculationType) {
      case 'due_date':
        return this.calculateDueDate(formData);
      case 'gestational_age':
        return this.calculateGestationalAge(formData);
      case 'fetal_weight':
        return this.calculateFetalWeight(formData);
      case 'weight_gain':
        return this.calculateWeightGain(formData);
      case 'nutrition':
        return this.calculateNutrition(formData);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateDueDate(formData) {
    const { lastMenstrualPeriod, conceptionDate } = formData;
    
    let lmpDate;
    if (lastMenstrualPeriod) {
      lmpDate = new Date(lastMenstrualPeriod);
    } else if (conceptionDate) {
      lmpDate = new Date(conceptionDate);
      lmpDate.setDate(lmpDate.getDate() - 14); // 受孕日期往前推14天
    } else {
      throw new Error('请输入末次月经日期或受孕日期');
    }

    // 预产期 = 末次月经日期 + 280天
    const dueDate = new Date(lmpDate);
    dueDate.setDate(dueDate.getDate() + 280);

    // 计算当前孕周
    const today = new Date();
    const daysDiff = Math.floor((today - lmpDate) / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(daysDiff / 7);
    const days = daysDiff % 7;

    // 计算剩余天数
    const remainingDays = Math.floor((dueDate - today) / (1000 * 60 * 60 * 24));

    // 获取孕期阶段信息
    const trimester = this.getTrimester(weeks);
    const milestones = this.getPregnancyMilestones(weeks);

    return {
      main: { label: "预产期", value: this.formatDate(dueDate), unit: "" },
      details: [
        { label: "末次月经", value: this.formatDate(lmpDate) },
        { label: "预产期", value: this.formatDate(dueDate) },
        { label: "当前孕周", value: `${weeks}周${days}天` },
        { label: "孕期阶段", value: trimester.name },
        { label: "距离预产期", value: remainingDays > 0 ? remainingDays.toString() : "已过期", unit: remainingDays > 0 ? "天" : "" },
        { label: "怀孕天数", value: daysDiff.toString(), unit: "天" }
      ],
      explanation: `根据末次月经日期${this.formatDate(lmpDate)}，预产期为${this.formatDate(dueDate)}，当前孕${weeks}周${days}天。`,
      tips: [
        "预产期仅为估算，实际分娩时间可能前后相差2周",
        "定期产检，关注胎儿发育情况",
        trimester.advice,
        milestones.length > 0 ? `当前阶段：${milestones[0]}` : "注意休息，保持良好心情"
      ]
    };
  },

  calculateGestationalAge(formData) {
    const { currentDate, lastMenstrualPeriod, gestationalWeeks, gestationalDays } = formData;
    
    let weeks, days;
    
    if (lastMenstrualPeriod) {
      const lmpDate = new Date(lastMenstrualPeriod);
      const current = currentDate ? new Date(currentDate) : new Date();
      const daysDiff = Math.floor((current - lmpDate) / (1000 * 60 * 60 * 24));
      weeks = Math.floor(daysDiff / 7);
      days = daysDiff % 7;
    } else if (gestationalWeeks !== undefined) {
      weeks = parseInt(gestationalWeeks);
      days = parseInt(gestationalDays) || 0;
    } else {
      throw new Error('请输入末次月经日期或当前孕周');
    }

    const trimester = this.getTrimester(weeks);
    const development = this.getFetalDevelopment(weeks);
    const checkups = this.getRecommendedCheckups(weeks);

    return {
      main: { label: "孕周", value: `${weeks}周${days}天`, unit: "" },
      details: [
        { label: "孕周", value: `${weeks}周${days}天` },
        { label: "孕期阶段", value: trimester.name },
        { label: "胎儿大小", value: development.size },
        { label: "胎儿体重", value: development.weight },
        { label: "主要发育", value: development.development },
        { label: "推荐检查", value: checkups.join(', ') || '常规产检' }
      ],
      explanation: `当前孕${weeks}周${days}天，处于${trimester.name}。`,
      tips: [
        development.tips,
        trimester.advice,
        "按时产检，关注胎儿发育",
        "保持均衡饮食和适量运动"
      ]
    };
  },

  calculateFetalWeight(formData) {
    const { fetalBPD, fetalAC, fetalFL, gestationalWeeks } = formData;
    
    if (!fetalBPD || !fetalAC || !fetalFL) {
      throw new Error('请输入完整的B超测量数据（双顶径、腹围、股骨长）');
    }

    const bpd = parseFloat(fetalBPD);
    const ac = parseFloat(fetalAC);
    const fl = parseFloat(fetalFL);

    // 使用Hadlock公式估算胎儿体重
    const logWeight = 1.335 - 0.0034 * ac * fl + 0.0316 * bpd + 0.0457 * ac + 0.1623 * fl;
    const estimatedWeight = Math.exp(logWeight);

    // 根据孕周获取标准体重范围
    const weeks = parseInt(gestationalWeeks) || this.estimateWeeksFromMeasurements(bpd, ac, fl);
    const standardWeight = this.getStandardFetalWeight(weeks);
    
    // 计算百分位数
    const percentile = this.calculatePercentile(estimatedWeight, standardWeight);
    
    // 评估胎儿大小
    const sizeAssessment = this.assessFetalSize(percentile);

    return {
      main: { label: "估算体重", value: estimatedWeight.toFixed(0), unit: "g" },
      details: [
        { label: "双顶径", value: bpd.toString(), unit: "mm" },
        { label: "腹围", value: ac.toString(), unit: "mm" },
        { label: "股骨长", value: fl.toString(), unit: "mm" },
        { label: "估算体重", value: estimatedWeight.toFixed(0), unit: "g" },
        { label: "标准体重", value: `${standardWeight.min}-${standardWeight.max}g` },
        { label: "百分位数", value: percentile.toFixed(1), unit: "%" },
        { label: "大小评估", value: sizeAssessment }
      ],
      explanation: `根据B超测量数据，估算胎儿体重为${estimatedWeight.toFixed(0)}g，处于第${percentile.toFixed(1)}百分位。`,
      tips: [
        "胎儿体重估算存在±15%的误差",
        sizeAssessment === '正常' ? '胎儿发育正常' : '建议咨询医生',
        "定期B超监测胎儿发育",
        "保持均衡营养，避免胎儿过大或过小"
      ]
    };
  },

  calculateWeightGain(formData) {
    const { prePregnancyWeight, currentWeight, height, gestationalWeeks } = formData;
    
    if (!prePregnancyWeight || !currentWeight || !height) {
      throw new Error('请输入孕前体重、当前体重和身高');
    }

    const preWeight = parseFloat(prePregnancyWeight);
    const curWeight = parseFloat(currentWeight);
    const heightM = parseFloat(height) / 100;
    const weeks = parseInt(gestationalWeeks) || 20;

    // 计算孕前BMI
    const preBMI = preWeight / (heightM * heightM);
    
    // 根据BMI确定推荐体重增长范围
    const weightGainRange = this.getRecommendedWeightGain(preBMI);
    
    // 当前体重增长
    const currentGain = curWeight - preWeight;
    
    // 根据孕周计算推荐增长
    const recommendedGain = this.getWeightGainByWeek(preBMI, weeks);
    
    // 评估体重增长情况
    const assessment = this.assessWeightGain(currentGain, recommendedGain, weightGainRange);

    return {
      main: { label: "体重增长", value: currentGain.toFixed(1), unit: "kg" },
      details: [
        { label: "孕前BMI", value: preBMI.toFixed(1) },
        { label: "BMI分类", value: this.getBMICategory(preBMI) },
        { label: "当前增长", value: currentGain.toFixed(1), unit: "kg" },
        { label: "推荐增长", value: `${recommendedGain.min.toFixed(1)}-${recommendedGain.max.toFixed(1)}kg` },
        { label: "总推荐范围", value: `${weightGainRange.min}-${weightGainRange.max}kg` },
        { label: "增长评估", value: assessment.status },
        { label: "每周建议", value: assessment.weeklyAdvice }
      ],
      explanation: `当前体重增长${currentGain.toFixed(1)}kg，${assessment.status}。`,
      tips: [
        assessment.advice,
        "均衡饮食，避免暴饮暴食",
        "适量运动，如散步、孕妇瑜伽",
        "定期监测体重变化"
      ]
    };
  },

  calculateNutrition(formData) {
    const { gestationalWeeks, prePregnancyWeight, age } = formData;
    
    const weeks = parseInt(gestationalWeeks) || 20;
    const weight = parseFloat(prePregnancyWeight) || 60;
    const ageNum = parseInt(age) || 25;

    // 计算营养需求
    const nutrition = this.getNutritionRequirements(weeks, weight, ageNum);
    
    // 获取重要营养素建议
    const supplements = this.getSupplementRecommendations(weeks);
    
    // 饮食建议
    const dietAdvice = this.getDietAdvice(weeks);

    return {
      main: { label: "每日热量", value: nutrition.calories.toString(), unit: "kcal" },
      details: [
        { label: "热量需求", value: nutrition.calories.toString(), unit: "kcal/天" },
        { label: "蛋白质", value: nutrition.protein.toString(), unit: "g/天" },
        { label: "钙", value: nutrition.calcium.toString(), unit: "mg/天" },
        { label: "铁", value: nutrition.iron.toString(), unit: "mg/天" },
        { label: "叶酸", value: nutrition.folicAcid.toString(), unit: "μg/天" },
        { label: "DHA", value: nutrition.dha.toString(), unit: "mg/天" },
        { label: "维生素D", value: nutrition.vitaminD.toString(), unit: "IU/天" }
      ],
      explanation: `孕${weeks}周的营养需求：每日需要${nutrition.calories}千卡热量。`,
      tips: [
        dietAdvice.main,
        `重点补充：${supplements.join('、')}`,
        "多吃新鲜蔬菜水果",
        "避免生食和高汞鱼类"
      ]
    };
  },

  // 辅助方法
  getTrimester(weeks) {
    if (weeks < 14) {
      return {
        name: '孕早期',
        advice: '注意休息，补充叶酸，避免接触有害物质'
      };
    } else if (weeks < 28) {
      return {
        name: '孕中期',
        advice: '胎儿发育关键期，保持均衡营养，适量运动'
      };
    } else {
      return {
        name: '孕晚期',
        advice: '准备分娩，注意胎动，定期产检'
      };
    }
  },

  getPregnancyMilestones(weeks) {
    const milestones = [];
    if (weeks >= 12) milestones.push('胎儿基本成型');
    if (weeks >= 16) milestones.push('可能感受到胎动');
    if (weeks >= 20) milestones.push('大排畸检查时期');
    if (weeks >= 24) milestones.push('胎儿存活能力增强');
    if (weeks >= 28) milestones.push('进入孕晚期');
    if (weeks >= 32) milestones.push('胎儿肺部发育');
    if (weeks >= 36) milestones.push('胎儿足月前期');
    if (weeks >= 37) milestones.push('足月儿');
    return milestones;
  },

  getFetalDevelopment(weeks) {
    const developments = {
      8: { size: '葡萄大小', weight: '1g', development: '四肢开始形成', tips: '补充叶酸预防神经管缺陷' },
      12: { size: '李子大小', weight: '14g', development: '器官基本形成', tips: '可以进行NT检查' },
      16: { size: '苹果大小', weight: '100g', development: '性别可辨', tips: '可能开始感受胎动' },
      20: { size: '香蕉大小', weight: '300g', development: '听觉发育', tips: '大排畸检查的最佳时期' },
      24: { size: '玉米大小', weight: '600g', development: '肺部发育', tips: '胎儿存活能力增强' },
      28: { size: '茄子大小', weight: '1000g', development: '大脑发育', tips: '开始储存脂肪' },
      32: { size: '椰子大小', weight: '1700g', development: '骨骼硬化', tips: '胎动规律化' },
      36: { size: '哈密瓜大小', weight: '2500g', development: '器官成熟', tips: '准备分娩' },
      40: { size: '西瓜大小', weight: '3200g', development: '完全成熟', tips: '随时可能分娩' }
    };
    
    // 找到最接近的周数
    const availableWeeks = Object.keys(developments).map(Number).sort((a, b) => a - b);
    const closestWeek = availableWeeks.reduce((prev, curr) => 
      Math.abs(curr - weeks) < Math.abs(prev - weeks) ? curr : prev
    );
    
    return developments[closestWeek] || developments[20];
  },

  getRecommendedCheckups(weeks) {
    const checkups = [];
    if (weeks >= 11 && weeks <= 14) checkups.push('NT检查');
    if (weeks >= 15 && weeks <= 20) checkups.push('唐氏筛查');
    if (weeks >= 20 && weeks <= 24) checkups.push('大排畸');
    if (weeks >= 24 && weeks <= 28) checkups.push('糖耐量试验');
    if (weeks >= 32) checkups.push('胎心监护');
    if (weeks >= 36) checkups.push('每周产检');
    return checkups;
  },

  getStandardFetalWeight(weeks) {
    // 简化的标准体重表（第10-90百分位）
    const standards = {
      20: { min: 250, max: 350 },
      24: { min: 500, max: 700 },
      28: { min: 900, max: 1300 },
      32: { min: 1500, max: 2100 },
      36: { min: 2200, max: 3000 },
      40: { min: 2800, max: 3800 }
    };
    
    const availableWeeks = Object.keys(standards).map(Number);
    const closestWeek = availableWeeks.reduce((prev, curr) => 
      Math.abs(curr - weeks) < Math.abs(prev - weeks) ? curr : prev
    );
    
    return standards[closestWeek] || standards[32];
  },

  calculatePercentile(weight, standard) {
    const mean = (standard.min + standard.max) / 2;
    const sd = (standard.max - standard.min) / 4; // 假设90%范围约为4个标准差
    
    // 简化的百分位计算
    if (weight < standard.min) return 5;
    if (weight > standard.max) return 95;
    
    return 50 + ((weight - mean) / sd) * 15; // 简化计算
  },

  assessFetalSize(percentile) {
    if (percentile < 10) return '偏小';
    if (percentile > 90) return '偏大';
    return '正常';
  },

  estimateWeeksFromMeasurements(bpd, ac, fl) {
    // 简化的孕周估算
    return Math.round((bpd + fl) / 4 + 12);
  },

  getRecommendedWeightGain(bmi) {
    if (bmi < 18.5) return { min: 12.5, max: 18 }; // 偏瘦
    if (bmi < 25) return { min: 11.5, max: 16 };   // 正常
    if (bmi < 30) return { min: 7, max: 11.5 };    // 超重
    return { min: 5, max: 9 };                     // 肥胖
  },

  getWeightGainByWeek(bmi, weeks) {
    const totalRange = this.getRecommendedWeightGain(bmi);
    const ratio = Math.min(weeks / 40, 1);
    
    return {
      min: totalRange.min * ratio,
      max: totalRange.max * ratio
    };
  },

  getBMICategory(bmi) {
    if (bmi < 18.5) return '偏瘦';
    if (bmi < 25) return '正常';
    if (bmi < 30) return '超重';
    return '肥胖';
  },

  assessWeightGain(current, recommended, total) {
    if (current < recommended.min) {
      return {
        status: '增长不足',
        advice: '适当增加营养摄入',
        weeklyAdvice: '每周增重0.3-0.5kg'
      };
    } else if (current > recommended.max) {
      return {
        status: '增长过快',
        advice: '控制饮食，增加运动',
        weeklyAdvice: '每周增重不超过0.5kg'
      };
    } else {
      return {
        status: '增长正常',
        advice: '保持当前饮食和运动习惯',
        weeklyAdvice: '每周增重0.3-0.5kg'
      };
    }
  },

  getNutritionRequirements(weeks, weight, age) {
    const baseCalories = 1800 + (weight - 50) * 10;
    const pregnancyExtra = weeks < 14 ? 0 : (weeks < 28 ? 300 : 450);
    
    return {
      calories: baseCalories + pregnancyExtra,
      protein: 60 + (weeks > 14 ? 25 : 0),
      calcium: 1000,
      iron: 27,
      folicAcid: 600,
      dha: 200,
      vitaminD: 600
    };
  },

  getSupplementRecommendations(weeks) {
    const supplements = ['叶酸'];
    if (weeks > 14) supplements.push('铁剂');
    if (weeks > 20) supplements.push('钙片', 'DHA');
    return supplements;
  },

  getDietAdvice(weeks) {
    if (weeks < 14) {
      return { main: '少食多餐，避免油腻，补充叶酸' };
    } else if (weeks < 28) {
      return { main: '均衡营养，增加蛋白质和钙质摄入' };
    } else {
      return { main: '控制体重，预防妊娠糖尿病' };
    }
  },

  formatDate(date) {
    return date.toLocaleDateString('zh-CN');
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('孕期计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/health/pregnancy-calculator/index`,
      imageUrl: '/images/share/pregnancy-calculator.png'
    };
  }
});
