/**
 * 婚庆费用计算器页面
 */

// // const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('婚庆费用计算器页面加载');
    
    try {
      await this.loadConfig();
      //       // refactorTracker.updateCalculatorStatus('wedding-cost-calculator', {
      // refactorStatus: 'in-progress',
      // notes: '婚庆费用计算器页面已创建'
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
        id: "wedding-cost-calculator",
        name: "婚庆费用计算器",
        description: "计算婚礼各项费用，包括酒席、场地、摄影等全套婚庆服务",
        fields: [
          {
            name: "guestCount",
            label: "宾客人数",
            type: "number",
            required: true,
            placeholder: "请输入宾客人数",
            min: 20,
            max: 1000,
            unit: "人",
            help: "参加婚礼的宾客总数"
          },
          {
            name: "venueType",
            label: "场地类型",
            type: "select",
            required: true,
            placeholder: "请选择场地类型",
            options: [
              { value: "hotel", label: "酒店宴会厅" },
              { value: "restaurant", label: "餐厅包厅" },
              { value: "outdoor", label: "户外草坪" },
              { value: "church", label: "教堂" },
              { value: "villa", label: "别墅庄园" },
              { value: "club", label: "会所" }
            ]
          },
          {
            name: "weddingLevel",
            label: "婚礼档次",
            type: "select",
            required: true,
            placeholder: "请选择婚礼档次",
            options: [
              { value: "budget", label: "经济型" },
              { value: "standard", label: "标准型" },
              { value: "luxury", label: "豪华型" },
              { value: "premium", label: "顶级型" }
            ]
          },
          {
            name: "region",
            label: "举办地区",
            type: "select",
            required: true,
            placeholder: "请选择举办地区",
            options: [
              { value: "tier1", label: "一线城市" },
              { value: "tier2", label: "二线城市" },
              { value: "tier3", label: "三线城市" },
              { value: "county", label: "县城" },
              { value: "rural", label: "农村" }
            ]
          },
          {
            name: "season",
            label: "举办季节",
            type: "select",
            required: false,
            placeholder: "请选择举办季节",
            options: [
              { value: "spring", label: "春季 (3-5月)" },
              { value: "summer", label: "夏季 (6-8月)" },
              { value: "autumn", label: "秋季 (9-11月)" },
              { value: "winter", label: "冬季 (12-2月)" }
            ],
            help: "不同季节价格可能有差异"
          },
          {
            name: "includeServices",
            label: "包含服务",
            type: "checkbox",
            required: false,
            placeholder: "请选择包含的服务",
            options: [
              { value: "photography", label: "婚礼摄影" },
              { value: "videography", label: "婚礼摄像" },
              { value: "makeup", label: "化妆造型" },
              { value: "flowers", label: "鲜花布置" },
              { value: "music", label: "音响设备" },
              { value: "mc", label: "司仪主持" },
              { value: "car", label: "婚车租赁" },
              { value: "honeymoon", label: "蜜月旅行" }
            ],
            help: "选择需要的婚庆服务"
          },
          {
            name: "customBudget",
            label: "预算上限",
            type: "number",
            required: false,
            placeholder: "请输入预算上限",
            min: 10000,
            max: 1000000,
            step: 1000,
            unit: "元",
            help: "设定婚礼总预算上限"
          }
        ],
        defaultValues: {
          guestCount: "",
          venueType: "hotel",
          weddingLevel: "standard",
          region: "tier2",
          season: "autumn",
          includeServices: ["photography", "makeup", "flowers", "mc"],
          customBudget: ""
        },
        help: "本工具可以帮助您估算婚礼各项费用，制定合理的婚庆预算"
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
      console.log('开始计算婚庆费用:', formData);
      const result = await this.calculateWeddingCosts(formData);
      //       // refactorTracker.updateCalculatorStatus('wedding-cost-calculator', {
      // refactorStatus: 'completed',
      // testStatus: 'testing',
      // notes: '婚庆费用计算功能已完成'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('wedding-cost-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateWeddingCosts(formData) {
    const { guestCount, venueType, weddingLevel, region, season, includeServices, customBudget } = formData;
    
    if (!guestCount) {
      throw new Error('请输入宾客人数');
    }

    const guests = parseInt(guestCount);
    const regionMultiplier = this.getRegionMultiplier(region);
    const levelMultiplier = this.getLevelMultiplier(weddingLevel);
    const seasonMultiplier = this.getSeasonMultiplier(season);

    // 基础费用计算
    const venueCost = this.calculateVenueCost(venueType, guests, regionMultiplier, levelMultiplier);
    const cateringCost = this.calculateCateringCost(guests, weddingLevel, regionMultiplier);
    const servicesCost = this.calculateServicesCost(includeServices, weddingLevel, regionMultiplier);
    
    // 季节调整
    const adjustedVenueCost = venueCost * seasonMultiplier;
    const adjustedCateringCost = cateringCost * seasonMultiplier;
    const adjustedServicesCost = servicesCost * seasonMultiplier;

    const totalCost = adjustedVenueCost + adjustedCateringCost + adjustedServicesCost;
    
    // 预算分析
    const budgetAnalysis = customBudget ? this.analyzeBudget(totalCost, parseFloat(customBudget)) : null;
    
    // 费用明细
    const breakdown = this.generateCostBreakdown(adjustedVenueCost, adjustedCateringCost, adjustedServicesCost, includeServices);

    return {
      main: { label: "婚礼总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
      details: [
        { label: "宾客人数", value: guests.toString(), unit: "人" },
        { label: "场地费用", value: Math.round(adjustedVenueCost).toLocaleString(), unit: "元" },
        { label: "餐饮费用", value: Math.round(adjustedCateringCost).toLocaleString(), unit: "元" },
        { label: "服务费用", value: Math.round(adjustedServicesCost).toLocaleString(), unit: "元" },
        { label: "总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
        { label: "人均费用", value: Math.round(totalCost / guests).toLocaleString(), unit: "元/人" },
        { label: "婚礼档次", value: this.getLevelName(weddingLevel) },
        { label: "举办地区", value: this.getRegionName(region) }
      ],
      explanation: `${guests}人的${this.getLevelName(weddingLevel)}婚礼预计费用${Math.round(totalCost).toLocaleString()}元，人均${Math.round(totalCost / guests).toLocaleString()}元。`,
      tips: [
        "婚礼旺季(春秋)价格会上涨10-20%",
        "提前预订可以获得更好的价格",
        "可以根据预算调整服务项目",
        "建议预留10-15%的机动费用"
      ],
      breakdown: breakdown,
      budgetAnalysis: budgetAnalysis
    };
  },

  calculateVenueCost(venueType, guests, regionMultiplier, levelMultiplier) {
    const baseCosts = {
      hotel: 3000,
      restaurant: 2000,
      outdoor: 5000,
      church: 4000,
      villa: 8000,
      club: 6000
    };

    const baseCost = baseCosts[venueType] || 3000;
    const guestFactor = Math.max(1, guests / 100); // 每100人为基准
    
    return baseCost * guestFactor * regionMultiplier * levelMultiplier;
  },

  calculateCateringCost(guests, weddingLevel, regionMultiplier) {
    const perPersonCosts = {
      budget: 200,
      standard: 400,
      luxury: 800,
      premium: 1500
    };

    const perPersonCost = perPersonCosts[weddingLevel] || 400;
    return guests * perPersonCost * regionMultiplier;
  },

  calculateServicesCost(includeServices, weddingLevel, regionMultiplier) {
    if (!includeServices || includeServices.length === 0) {
      return 0;
    }

    const serviceCosts = {
      photography: { budget: 3000, standard: 8000, luxury: 15000, premium: 30000 },
      videography: { budget: 2000, standard: 5000, luxury: 12000, premium: 25000 },
      makeup: { budget: 800, standard: 2000, luxury: 5000, premium: 10000 },
      flowers: { budget: 1500, standard: 4000, luxury: 8000, premium: 15000 },
      music: { budget: 1000, standard: 3000, luxury: 6000, premium: 12000 },
      mc: { budget: 800, standard: 2000, luxury: 5000, premium: 10000 },
      car: { budget: 1000, standard: 3000, luxury: 8000, premium: 20000 },
      honeymoon: { budget: 5000, standard: 15000, luxury: 30000, premium: 60000 }
    };

    let totalServiceCost = 0;
    includeServices.forEach(service => {
      const serviceCost = serviceCosts[service];
      if (serviceCost) {
        totalServiceCost += serviceCost[weddingLevel] || serviceCost.standard;
      }
    });

    return totalServiceCost * regionMultiplier;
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

  getLevelMultiplier(level) {
    const multipliers = {
      budget: 0.7,
      standard: 1.0,
      luxury: 1.8,
      premium: 3.0
    };
    return multipliers[level] || 1.0;
  },

  getSeasonMultiplier(season) {
    const multipliers = {
      spring: 1.2,
      summer: 1.0,
      autumn: 1.2,
      winter: 0.9
    };
    return multipliers[season] || 1.0;
  },

  analyzeBudget(actualCost, budget) {
    const difference = budget - actualCost;
    const percentage = (difference / budget) * 100;

    if (difference >= 0) {
      return {
        status: '预算充足',
        difference: Math.round(difference),
        percentage: Math.round(percentage),
        advice: percentage > 20 ? '预算充裕，可以考虑升级服务' : '预算合理，建议预留应急资金'
      };
    } else {
      return {
        status: '预算超支',
        difference: Math.round(Math.abs(difference)),
        percentage: Math.round(Math.abs(percentage)),
        advice: '建议调整服务项目或降低档次以控制成本'
      };
    }
  },

  generateCostBreakdown(venueCost, cateringCost, servicesCost, includeServices) {
    const breakdown = [
      { item: '场地费用', cost: Math.round(venueCost), percentage: ((venueCost / (venueCost + cateringCost + servicesCost)) * 100).toFixed(1) },
      { item: '餐饮费用', cost: Math.round(cateringCost), percentage: ((cateringCost / (venueCost + cateringCost + servicesCost)) * 100).toFixed(1) }
    ];

    if (servicesCost > 0) {
      breakdown.push({
        item: '服务费用',
        cost: Math.round(servicesCost),
        percentage: ((servicesCost / (venueCost + cateringCost + servicesCost)) * 100).toFixed(1)
      });
    }

    return breakdown;
  },

  getLevelName(level) {
    const names = {
      budget: '经济型',
      standard: '标准型',
      luxury: '豪华型',
      premium: '顶级型'
    };
    return names[level] || level;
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

  onCalculated(e) {
    const { result } = e.detail;
    console.log('婚庆费用计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/wedding-cost-calculator/index`,
      imageUrl: '/images/share/wedding-cost-calculator.png'
    };
  }
});
