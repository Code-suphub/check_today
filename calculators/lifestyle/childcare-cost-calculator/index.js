/**
 * 育儿费用计算器页面
 */

// const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('育儿费用计算器页面加载');
    
    try {
      await this.loadConfig();
      //       // refactorTracker.updateCalculatorStatus('childcare-cost-calculator', {
      // refactorStatus: 'in-progress',
      // notes: '育儿费用计算器页面已创建'
      // });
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
        id: "childcare-cost-calculator",
        name: "育儿费用计算器",
        description: "计算从出生到成年的育儿费用，包括教育、医疗、生活等各项开支",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "monthly", label: "月度费用" },
              { value: "annual", label: "年度费用" },
              { value: "total", label: "总费用(0-18岁)" },
              { value: "stage", label: "阶段费用" }
            ]
          },
          {
            name: "childAge",
            label: "孩子年龄",
            type: "number",
            required: true,
            placeholder: "请输入孩子年龄",
            min: 0,
            max: 18,
            unit: "岁",
            help: "孩子的当前年龄"
          },
          {
            name: "region",
            label: "所在地区",
            type: "select",
            required: true,
            placeholder: "请选择所在地区",
            options: [
              { value: "tier1", label: "一线城市" },
              { value: "tier2", label: "二线城市" },
              { value: "tier3", label: "三线城市" },
              { value: "county", label: "县城" },
              { value: "rural", label: "农村" }
            ]
          },
          {
            name: "educationType",
            label: "教育类型",
            type: "select",
            required: true,
            placeholder: "请选择教育类型",
            options: [
              { value: "public", label: "公立教育" },
              { value: "private", label: "私立教育" },
              { value: "international", label: "国际教育" }
            ]
          },
          {
            name: "includeCategories",
            label: "费用类别",
            type: "checkbox",
            required: false,
            placeholder: "请选择费用类别",
            options: [
              { value: "food", label: "饮食费用" },
              { value: "education", label: "教育费用" },
              { value: "medical", label: "医疗费用" },
              { value: "clothing", label: "服装费用" },
              { value: "toys", label: "玩具娱乐" },
              { value: "insurance", label: "保险费用" },
              { value: "extracurricular", label: "课外活动" },
              { value: "travel", label: "旅游费用" }
            ],
            default: ["food", "education", "medical", "clothing"],
            help: "选择需要计算的费用类别"
          },
          {
            name: "familyIncome",
            label: "家庭年收入",
            type: "number",
            required: false,
            placeholder: "请输入家庭年收入",
            min: 30000,
            max: 2000000,
            step: 10000,
            unit: "元",
            help: "用于计算育儿费用占收入比例"
          },
          {
            name: "childrenCount",
            label: "孩子数量",
            type: "number",
            required: false,
            placeholder: "请输入孩子数量",
            min: 1,
            max: 5,
            default: 1,
            help: "家庭孩子总数"
          },
          {
            name: "includeExtras",
            label: "包含额外费用",
            type: "switch",
            required: false,
            default: true,
            help: "包含兴趣班、补习班等额外费用"
          }
        ],
        defaultValues: {
          calculationType: "monthly",
          childAge: "",
          region: "tier2",
          educationType: "public",
          includeCategories: ["food", "education", "medical", "clothing"],
          familyIncome: "",
          childrenCount: "1",
          includeExtras: true
        },
        help: "本工具可以帮助您估算育儿各项费用，制定合理的育儿预算"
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
      console.log('开始计算育儿费用:', formData);
      const result = await this.calculateChildcareCosts(formData);
      //       // refactorTracker.updateCalculatorStatus('childcare-cost-calculator', {
      // refactorStatus: 'completed',
      // testStatus: 'testing',
      // notes: '育儿费用计算功能已完成'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('childcare-cost-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateChildcareCosts(formData) {
    const { calculationType } = formData;

    switch (calculationType) {
      case 'monthly':
        return this.calculateMonthlyCosts(formData);
      case 'annual':
        return this.calculateAnnualCosts(formData);
      case 'total':
        return this.calculateTotalCosts(formData);
      case 'stage':
        return this.calculateStageCosts(formData);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateMonthlyCosts(formData) {
    const { childAge, region, educationType, includeCategories, includeExtras } = formData;
    
    if (!childAge && childAge !== 0) {
      throw new Error('请输入孩子年龄');
    }

    const age = parseInt(childAge);
    const stage = this.getAgeStage(age);
    const regionMultiplier = this.getRegionMultiplier(region);
    const educationMultiplier = this.getEducationMultiplier(educationType);

    // 基础费用配置
    const baseCosts = this.getBaseCosts(stage);
    
    let totalMonthlyCost = 0;
    const breakdown = [];

    includeCategories.forEach(category => {
      if (baseCosts[category]) {
        let cost = baseCosts[category] * regionMultiplier;
        
        if (category === 'education') {
          cost *= educationMultiplier;
        }
        
        if (includeExtras && (category === 'education' || category === 'extracurricular')) {
          cost *= 1.5; // 额外费用增加50%
        }
        
        totalMonthlyCost += cost;
        breakdown.push({
          category: this.getCategoryName(category),
          cost: Math.round(cost),
          percentage: 0 // 稍后计算
        });
      }
    });

    // 计算百分比
    breakdown.forEach(item => {
      item.percentage = ((item.cost / totalMonthlyCost) * 100).toFixed(1);
    });

    const ageStageInfo = this.getAgeStageInfo(stage);

    return {
      main: { label: "月度费用", value: Math.round(totalMonthlyCost).toLocaleString(), unit: "元" },
      details: [
        { label: "孩子年龄", value: `${age}岁`, unit: "" },
        { label: "年龄阶段", value: ageStageInfo.name },
        { label: "月度费用", value: Math.round(totalMonthlyCost).toLocaleString(), unit: "元" },
        { label: "年度费用", value: Math.round(totalMonthlyCost * 12).toLocaleString(), unit: "元" },
        { label: "地区", value: this.getRegionName(region) },
        { label: "教育类型", value: this.getEducationTypeName(educationType) },
        { label: "费用类别", value: includeCategories.length.toString(), unit: "项" }
      ],
      explanation: `${age}岁孩子的月度育儿费用约${Math.round(totalMonthlyCost).toLocaleString()}元，年度费用约${Math.round(totalMonthlyCost * 12).toLocaleString()}元。`,
      tips: [
        ageStageInfo.tips,
        "不同地区费用差异较大",
        "教育费用通常占比最高",
        "建议提前做好财务规划"
      ],
      breakdown: breakdown
    };
  },

  calculateAnnualCosts(formData) {
    const monthlyResult = this.calculateMonthlyCosts(formData);
    const monthlyTotal = parseInt(monthlyResult.main.value.replace(/,/g, ''));
    const annualTotal = monthlyTotal * 12;

    // 年度特殊费用
    const { childAge, region } = formData;
    const age = parseInt(childAge);
    const regionMultiplier = this.getRegionMultiplier(region);
    
    const specialCosts = this.getAnnualSpecialCosts(age, regionMultiplier);
    const totalAnnualCost = annualTotal + specialCosts.total;

    return {
      main: { label: "年度费用", value: Math.round(totalAnnualCost).toLocaleString(), unit: "元" },
      details: [
        { label: "基础年费用", value: Math.round(annualTotal).toLocaleString(), unit: "元" },
        { label: "特殊费用", value: Math.round(specialCosts.total).toLocaleString(), unit: "元" },
        { label: "年度总费用", value: Math.round(totalAnnualCost).toLocaleString(), unit: "元" },
        { label: "月均费用", value: Math.round(totalAnnualCost / 12).toLocaleString(), unit: "元" },
        { label: "日均费用", value: Math.round(totalAnnualCost / 365).toLocaleString(), unit: "元" }
      ],
      explanation: `${age}岁孩子的年度育儿费用约${Math.round(totalAnnualCost).toLocaleString()}元。`,
      tips: [
        "年度费用包含节假日特殊开支",
        "建议按月储蓄育儿资金",
        "可以考虑教育储蓄保险",
        "合理规划大额支出时间"
      ],
      specialCosts: specialCosts.breakdown
    };
  },

  calculateTotalCosts(formData) {
    const { region, educationType, includeCategories, includeExtras, childrenCount } = formData;
    
    const count = parseInt(childrenCount) || 1;
    let totalCost = 0;
    const stageBreakdown = [];

    // 计算0-18岁各阶段费用
    const stages = ['infant', 'toddler', 'preschool', 'primary', 'middle', 'high'];
    
    stages.forEach(stage => {
      const stageInfo = this.getAgeStageInfo(stage);
      const stageCosts = this.calculateStageTotalCost(stage, region, educationType, includeCategories, includeExtras);
      
      totalCost += stageCosts;
      stageBreakdown.push({
        stage: stageInfo.name,
        ageRange: stageInfo.ageRange,
        duration: stageInfo.duration,
        totalCost: Math.round(stageCosts),
        annualCost: Math.round(stageCosts / stageInfo.duration)
      });
    });

    const totalForAllChildren = totalCost * count;
    const averageAnnualCost = totalCost / 18;

    return {
      main: { label: "总育儿费用", value: Math.round(totalForAllChildren).toLocaleString(), unit: "元" },
      details: [
        { label: "单个孩子费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
        { label: "孩子数量", value: count.toString(), unit: "个" },
        { label: "总费用", value: Math.round(totalForAllChildren).toLocaleString(), unit: "元" },
        { label: "年均费用", value: Math.round(averageAnnualCost).toLocaleString(), unit: "元/年" },
        { label: "月均费用", value: Math.round(averageAnnualCost / 12).toLocaleString(), unit: "元/月" },
        { label: "地区", value: this.getRegionName(region) },
        { label: "教育类型", value: this.getEducationTypeName(educationType) }
      ],
      explanation: `从出生到18岁，${count}个孩子的总育儿费用约${Math.round(totalForAllChildren).toLocaleString()}元。`,
      tips: [
        "总费用较高，建议分阶段规划",
        "可以考虑教育基金定投",
        "多孩家庭可以共享部分资源",
        "提前规划可以减轻经济压力"
      ],
      stageBreakdown: stageBreakdown
    };
  },

  calculateStageCosts(formData) {
    const { childAge, region, educationType, includeCategories, includeExtras } = formData;
    
    const age = parseInt(childAge);
    const stage = this.getAgeStage(age);
    const stageInfo = this.getAgeStageInfo(stage);
    
    const stageTotalCost = this.calculateStageTotalCost(stage, region, educationType, includeCategories, includeExtras);
    const remainingYears = stageInfo.endAge - age;
    const remainingCost = (stageTotalCost / stageInfo.duration) * remainingYears;

    return {
      main: { label: "阶段费用", value: Math.round(stageTotalCost).toLocaleString(), unit: "元" },
      details: [
        { label: "当前阶段", value: stageInfo.name },
        { label: "年龄范围", value: stageInfo.ageRange },
        { label: "阶段总费用", value: Math.round(stageTotalCost).toLocaleString(), unit: "元" },
        { label: "剩余年数", value: remainingYears.toString(), unit: "年" },
        { label: "剩余费用", value: Math.round(remainingCost).toLocaleString(), unit: "元" },
        { label: "年均费用", value: Math.round(stageTotalCost / stageInfo.duration).toLocaleString(), unit: "元/年" }
      ],
      explanation: `${stageInfo.name}阶段总费用约${Math.round(stageTotalCost).toLocaleString()}元，剩余${remainingYears}年需要${Math.round(remainingCost).toLocaleString()}元。`,
      tips: [
        stageInfo.tips,
        "可以根据阶段特点调整预算",
        "提前为下一阶段做准备",
        "关注阶段性大额支出"
      ]
    };
  },

  // 辅助方法
  getAgeStage(age) {
    if (age < 1) return 'infant';
    if (age < 3) return 'toddler';
    if (age < 6) return 'preschool';
    if (age < 12) return 'primary';
    if (age < 15) return 'middle';
    return 'high';
  },

  getAgeStageInfo(stage) {
    const stages = {
      infant: { name: '婴儿期', ageRange: '0-1岁', duration: 1, startAge: 0, endAge: 1, tips: '奶粉尿布费用较高' },
      toddler: { name: '幼儿期', ageRange: '1-3岁', duration: 2, startAge: 1, endAge: 3, tips: '开始早教投入' },
      preschool: { name: '学前期', ageRange: '3-6岁', duration: 3, startAge: 3, endAge: 6, tips: '幼儿园费用是重点' },
      primary: { name: '小学期', ageRange: '6-12岁', duration: 6, startAge: 6, endAge: 12, tips: '课外辅导费用增加' },
      middle: { name: '初中期', ageRange: '12-15岁', duration: 3, startAge: 12, endAge: 15, tips: '教育投入达到高峰' },
      high: { name: '高中期', ageRange: '15-18岁', duration: 3, startAge: 15, endAge: 18, tips: '为大学做准备' }
    };
    return stages[stage] || stages.primary;
  },

  getBaseCosts(stage) {
    const costs = {
      infant: { food: 1200, medical: 300, clothing: 400, toys: 200, insurance: 200 },
      toddler: { food: 800, education: 1500, medical: 200, clothing: 300, toys: 300, insurance: 200 },
      preschool: { food: 600, education: 2000, medical: 150, clothing: 250, toys: 200, extracurricular: 500, insurance: 200 },
      primary: { food: 500, education: 1000, medical: 100, clothing: 200, toys: 150, extracurricular: 800, insurance: 200, travel: 300 },
      middle: { food: 600, education: 1500, medical: 100, clothing: 300, toys: 100, extracurricular: 1200, insurance: 200, travel: 400 },
      high: { food: 800, education: 2000, medical: 150, clothing: 400, toys: 50, extracurricular: 1500, insurance: 200, travel: 500 }
    };
    return costs[stage] || costs.primary;
  },

  getRegionMultiplier(region) {
    const multipliers = {
      tier1: 2.0,
      tier2: 1.5,
      tier3: 1.2,
      county: 1.0,
      rural: 0.8
    };
    return multipliers[region] || 1.5;
  },

  getEducationMultiplier(educationType) {
    const multipliers = {
      public: 1.0,
      private: 3.0,
      international: 5.0
    };
    return multipliers[educationType] || 1.0;
  },

  calculateStageTotalCost(stage, region, educationType, includeCategories, includeExtras) {
    const stageInfo = this.getAgeStageInfo(stage);
    const baseCosts = this.getBaseCosts(stage);
    const regionMultiplier = this.getRegionMultiplier(region);
    const educationMultiplier = this.getEducationMultiplier(educationType);

    let annualCost = 0;
    includeCategories.forEach(category => {
      if (baseCosts[category]) {
        let cost = baseCosts[category] * 12 * regionMultiplier;
        
        if (category === 'education') {
          cost *= educationMultiplier;
        }
        
        if (includeExtras && (category === 'education' || category === 'extracurricular')) {
          cost *= 1.5;
        }
        
        annualCost += cost;
      }
    });

    return annualCost * stageInfo.duration;
  },

  getAnnualSpecialCosts(age, regionMultiplier) {
    const specialCosts = {
      birthday: 1000 * regionMultiplier,
      holiday: 2000 * regionMultiplier,
      medical: 500 * regionMultiplier
    };

    if (age >= 6) {
      specialCosts.schoolSupplies = 800 * regionMultiplier;
    }

    const total = Object.values(specialCosts).reduce((sum, cost) => sum + cost, 0);
    
    return {
      total,
      breakdown: Object.entries(specialCosts).map(([key, value]) => ({
        item: this.getSpecialCostName(key),
        cost: Math.round(value)
      }))
    };
  },

  getCategoryName(category) {
    const names = {
      food: '饮食费用',
      education: '教育费用',
      medical: '医疗费用',
      clothing: '服装费用',
      toys: '玩具娱乐',
      insurance: '保险费用',
      extracurricular: '课外活动',
      travel: '旅游费用'
    };
    return names[category] || category;
  },

  getSpecialCostName(key) {
    const names = {
      birthday: '生日费用',
      holiday: '节假日费用',
      medical: '医疗保健',
      schoolSupplies: '学习用品'
    };
    return names[key] || key;
  },

  getRegionName(region) {
    const names = {
      tier1: '一线城市',
      tier2: '二线城市',
      tier3: '三线城市',
      county: '县城',
      rural: '农村'
    };
    return names[region] || region;
  },

  getEducationTypeName(educationType) {
    const names = {
      public: '公立教育',
      private: '私立教育',
      international: '国际教育'
    };
    return names[educationType] || educationType;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('育儿费用计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/childcare-cost-calculator/index`,
      imageUrl: '/images/share/childcare-cost-calculator.png'
    };
  }
});
