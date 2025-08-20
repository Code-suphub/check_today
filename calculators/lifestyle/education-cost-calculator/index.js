/**
 * 教育费用计算器页面
 */

// const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('教育费用计算器页面加载');
    
    try {
      await this.loadConfig();
      // refactorTracker.updateCalculatorStatus('education-cost-calculator', {
      //   refactorStatus: 'in-progress',
      //   notes: '教育费用计算器页面已创建'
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
        id: "education-cost-calculator",
        name: "教育费用计算器",
        description: "计算从幼儿园到大学的教育费用，包括国内教育和留学费用",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "domestic", label: "国内教育费用" },
              { value: "abroad", label: "留学费用" },
              { value: "comparison", label: "费用对比" }
            ]
          },
          {
            name: "educationStages",
            label: "教育阶段",
            type: "checkbox",
            required: false,
            placeholder: "请选择教育阶段",
            options: [
              { value: "kindergarten", label: "幼儿园 (3年)" },
              { value: "primary", label: "小学 (6年)" },
              { value: "middle", label: "初中 (3年)" },
              { value: "high", label: "高中 (3年)" },
              { value: "university", label: "大学 (4年)" },
              { value: "graduate", label: "研究生 (2-3年)" }
            ],
            help: "选择需要计算的教育阶段"
          },
          {
            name: "region",
            label: "地区",
            type: "select",
            required: true,
            placeholder: "请选择地区",
            options: [
              { value: "tier1", label: "一线城市 (北上广深)" },
              { value: "tier2", label: "二线城市" },
              { value: "tier3", label: "三线城市" },
              { value: "rural", label: "农村地区" }
            ]
          },
          {
            name: "schoolType",
            label: "学校类型",
            type: "select",
            required: true,
            placeholder: "请选择学校类型",
            options: [
              { value: "public", label: "公立学校" },
              { value: "private", label: "私立学校" },
              { value: "international", label: "国际学校" }
            ]
          },
          {
            name: "country",
            label: "留学国家",
            type: "select",
            required: false,
            placeholder: "请选择留学国家",
            options: [
              { value: "usa", label: "美国" },
              { value: "uk", label: "英国" },
              { value: "canada", label: "加拿大" },
              { value: "australia", label: "澳大利亚" },
              { value: "germany", label: "德国" },
              { value: "france", label: "法国" },
              { value: "japan", label: "日本" },
              { value: "singapore", label: "新加坡" }
            ]
          },
          {
            name: "degree",
            label: "学位类型",
            type: "select",
            required: false,
            placeholder: "请选择学位类型",
            options: [
              { value: "bachelor", label: "本科" },
              { value: "master", label: "硕士" },
              { value: "phd", label: "博士" }
            ]
          },
          {
            name: "major",
            label: "专业类型",
            type: "select",
            required: false,
            placeholder: "请选择专业类型",
            options: [
              { value: "general", label: "普通专业" },
              { value: "business", label: "商科" },
              { value: "engineering", label: "工程" },
              { value: "medicine", label: "医学" },
              { value: "law", label: "法学" },
              { value: "art", label: "艺术" }
            ]
          },
          {
            name: "duration",
            label: "学习年限",
            type: "number",
            required: false,
            placeholder: "请输入学习年限",
            min: 1,
            max: 8,
            unit: "年",
            help: "留学的学习年限"
          },
          {
            name: "includeExtras",
            label: "包含额外费用",
            type: "switch",
            required: false,
            default: true,
            help: "包含课外辅导、兴趣班等费用"
          },
          {
            name: "inflationRate",
            label: "通胀率",
            type: "number",
            required: false,
            placeholder: "请输入年通胀率",
            min: 0,
            max: 20,
            step: 0.1,
            unit: "%",
            default: 3,
            help: "考虑通胀对教育费用的影响"
          }
        ],
        defaultValues: {
          calculationType: "domestic",
          educationStages: ["primary", "middle", "high", "university"],
          region: "tier2",
          schoolType: "public",
          country: "usa",
          degree: "bachelor",
          major: "general",
          duration: "4",
          includeExtras: true,
          inflationRate: "3"
        },
        help: "本工具可以计算各个教育阶段的费用，帮助家庭做好教育规划"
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
      console.log('开始计算教育费用:', formData);
      const result = await this.calculateEducationCosts(formData);
      // refactorTracker.updateCalculatorStatus('education-cost-calculator', {
      //   refactorStatus: 'completed',
      //   testStatus: 'testing',
      //   notes: '教育费用计算功能已完成'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('education-cost-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateEducationCosts(formData) {
    const { calculationType } = formData;

    switch (calculationType) {
      case 'domestic':
        return this.calculateDomesticEducation(formData);
      case 'abroad':
        return this.calculateStudyAbroad(formData);
      case 'comparison':
        return this.calculateComparison(formData);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateDomesticEducation(formData) {
    const { educationStages, region, schoolType, includeExtras, inflationRate } = formData;
    
    if (!educationStages || educationStages.length === 0) {
      throw new Error('请选择至少一个教育阶段');
    }

    // 教育阶段费用配置
    const stageConfigs = this.getStageConfigs();
    const regionMultiplier = this.getRegionMultiplier(region);
    const schoolMultiplier = this.getSchoolMultiplier(schoolType);
    const inflation = parseFloat(inflationRate) / 100;

    let totalCost = 0;
    const stageBreakdown = [];
    let currentYear = 0;

    educationStages.forEach(stage => {
      const stageConfig = stageConfigs[stage];
      if (!stageConfig) return;

      const baseCost = stageConfig.annualCost * regionMultiplier * schoolMultiplier;
      const extraCost = includeExtras ? stageConfig.extraCost * regionMultiplier : 0;
      const annualCost = baseCost + extraCost;

      // 考虑通胀
      let stageTotalCost = 0;
      for (let year = 0; year < stageConfig.duration; year++) {
        const yearCost = annualCost * Math.pow(1 + inflation, currentYear + year);
        stageTotalCost += yearCost;
      }

      totalCost += stageTotalCost;
      currentYear += stageConfig.duration;

      stageBreakdown.push({
        stage: stageConfig.name,
        duration: stageConfig.duration,
        annualCost: Math.round(annualCost),
        totalCost: Math.round(stageTotalCost),
        startYear: currentYear - stageConfig.duration + 1,
        endYear: currentYear
      });
    });

    const monthlyTarget = totalCost / (currentYear * 12);

    return {
      main: { label: "教育总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
      details: [
        { label: "教育总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
        { label: "教育年限", value: currentYear.toString(), unit: "年" },
        { label: "平均年费用", value: Math.round(totalCost / currentYear).toLocaleString(), unit: "元/年" },
        { label: "月储蓄目标", value: Math.round(monthlyTarget).toLocaleString(), unit: "元/月" },
        { label: "地区", value: this.getRegionName(region) },
        { label: "学校类型", value: this.getSchoolTypeName(schoolType) },
        { label: "通胀率", value: inflationRate, unit: "%/年" }
      ],
      explanation: `完成所选教育阶段预计需要${Math.round(totalCost).toLocaleString()}元，建议每月储蓄${Math.round(monthlyTarget).toLocaleString()}元。`,
      tips: [
        "教育费用会随通胀上涨，建议提前规划",
        "可以考虑教育储蓄保险等理财产品",
        "私立学校费用较高，需要充分准备",
        "课外辅导费用不容忽视"
      ],
      breakdown: stageBreakdown
    };
  },

  calculateStudyAbroad(formData) {
    const { country, degree, major, duration } = formData;
    
    if (!country || !degree || !duration) {
      throw new Error('请填写完整的留学信息');
    }

    const durationYears = parseInt(duration);
    const studyAbroadConfigs = this.getStudyAbroadConfigs();
    const countryConfig = studyAbroadConfigs[country];
    
    if (!countryConfig) {
      throw new Error('暂不支持该国家的费用计算');
    }

    const degreeConfig = countryConfig[degree];
    const exchangeRate = countryConfig.exchangeRate;

    // 学费
    const annualTuitionUSD = degreeConfig.tuition[major] || degreeConfig.tuition.general;
    const tuitionFee = annualTuitionUSD * durationYears * exchangeRate;

    // 生活费
    const annualLivingCostUSD = degreeConfig.livingCost;
    const livingCost = annualLivingCostUSD * durationYears * exchangeRate;

    // 其他费用
    const otherFees = (degreeConfig.applicationFee + degreeConfig.visaFee + degreeConfig.insuranceFee) * exchangeRate;

    const totalCost = tuitionFee + livingCost + otherFees;

    return {
      main: { label: "留学总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
      details: [
        { label: "留学国家", value: this.getCountryName(country) },
        { label: "学位类型", value: this.getDegreeName(degree) },
        { label: "专业类型", value: this.getMajorName(major) },
        { label: "学习年限", value: durationYears.toString(), unit: "年" },
        { label: "学费", value: Math.round(tuitionFee).toLocaleString(), unit: "元" },
        { label: "生活费", value: Math.round(livingCost).toLocaleString(), unit: "元" },
        { label: "其他费用", value: Math.round(otherFees).toLocaleString(), unit: "元" },
        { label: "总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
        { label: "年均费用", value: Math.round(totalCost / durationYears).toLocaleString(), unit: "元/年" }
      ],
      explanation: `${this.getCountryName(country)}${this.getDegreeName(degree)}留学${durationYears}年预计需要${Math.round(totalCost).toLocaleString()}元。`,
      tips: [
        "汇率波动会影响实际费用",
        "可以申请奖学金减少费用",
        "生活费因个人消费习惯而异",
        "建议提前1-2年开始资金准备"
      ]
    };
  },

  calculateComparison(formData) {
    // 对比国内外教育费用
    const domesticResult = this.calculateDomesticEducation(formData);
    const abroadResult = this.calculateStudyAbroad(formData);

    const domesticTotal = parseInt(domesticResult.main.value.replace(/,/g, ''));
    const abroadTotal = parseInt(abroadResult.main.value.replace(/,/g, ''));
    const difference = abroadTotal - domesticTotal;

    return {
      main: { label: "费用差额", value: Math.abs(difference).toLocaleString(), unit: "元" },
      details: [
        { label: "国内教育费用", value: domesticTotal.toLocaleString(), unit: "元" },
        { label: "留学费用", value: abroadTotal.toLocaleString(), unit: "元" },
        { label: "费用差额", value: difference.toLocaleString(), unit: "元" },
        { label: "留学溢价", value: ((difference / domesticTotal) * 100).toFixed(1), unit: "%" }
      ],
      explanation: `留学费用比国内教育${difference > 0 ? '高出' : '节省'}${Math.abs(difference).toLocaleString()}元。`,
      tips: [
        "留学投资回报需要长期考虑",
        "国际视野和语言能力是附加价值",
        "就业机会和薪资水平可能不同",
        "需要综合考虑家庭经济状况"
      ]
    };
  },

  // 辅助方法
  getStageConfigs() {
    return {
      kindergarten: { name: '幼儿园', duration: 3, annualCost: 15000, extraCost: 8000 },
      primary: { name: '小学', duration: 6, annualCost: 8000, extraCost: 12000 },
      middle: { name: '初中', duration: 3, annualCost: 12000, extraCost: 15000 },
      high: { name: '高中', duration: 3, annualCost: 15000, extraCost: 20000 },
      university: { name: '大学', duration: 4, annualCost: 25000, extraCost: 5000 },
      graduate: { name: '研究生', duration: 3, annualCost: 30000, extraCost: 3000 }
    };
  },

  getRegionMultiplier(region) {
    const multipliers = {
      tier1: 2.0,
      tier2: 1.5,
      tier3: 1.2,
      rural: 1.0
    };
    return multipliers[region] || 1.5;
  },

  getSchoolMultiplier(schoolType) {
    const multipliers = {
      public: 1.0,
      private: 3.0,
      international: 5.0
    };
    return multipliers[schoolType] || 1.0;
  },

  getStudyAbroadConfigs() {
    return {
      usa: {
        exchangeRate: 7.2,
        bachelor: {
          tuition: { general: 35000, business: 45000, engineering: 40000, medicine: 55000 },
          livingCost: 15000,
          applicationFee: 500,
          visaFee: 160,
          insuranceFee: 2000
        },
        master: {
          tuition: { general: 40000, business: 60000, engineering: 45000, medicine: 65000 },
          livingCost: 15000,
          applicationFee: 500,
          visaFee: 160,
          insuranceFee: 2000
        }
      },
      uk: {
        exchangeRate: 9.0,
        bachelor: {
          tuition: { general: 20000, business: 25000, engineering: 22000, medicine: 35000 },
          livingCost: 12000,
          applicationFee: 300,
          visaFee: 348,
          insuranceFee: 0
        },
        master: {
          tuition: { general: 22000, business: 30000, engineering: 25000, medicine: 40000 },
          livingCost: 12000,
          applicationFee: 300,
          visaFee: 348,
          insuranceFee: 0
        }
      }
    };
  },

  getRegionName(region) {
    const names = {
      tier1: '一线城市',
      tier2: '二线城市',
      tier3: '三线城市',
      rural: '农村地区'
    };
    return names[region] || region;
  },

  getSchoolTypeName(schoolType) {
    const names = {
      public: '公立学校',
      private: '私立学校',
      international: '国际学校'
    };
    return names[schoolType] || schoolType;
  },

  getCountryName(country) {
    const names = {
      usa: '美国',
      uk: '英国',
      canada: '加拿大',
      australia: '澳大利亚'
    };
    return names[country] || country;
  },

  getDegreeName(degree) {
    const names = {
      bachelor: '本科',
      master: '硕士',
      phd: '博士'
    };
    return names[degree] || degree;
  },

  getMajorName(major) {
    const names = {
      general: '普通专业',
      business: '商科',
      engineering: '工程',
      medicine: '医学'
    };
    return names[major] || major;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('教育费用计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/education-cost-calculator/index`,
      imageUrl: '/images/share/education-cost-calculator.png'
    };
  }
});
