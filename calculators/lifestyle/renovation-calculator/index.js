/**
 * 装修费用计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('装修费用计算器页面加载');
    
    try {
      await this.loadConfig();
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
        id: "renovation-calculator",
        name: "装修费用计算器",
        description: "计算装修预算和费用分解，支持不同装修等级和项目",
        fields: [
          {
            name: "area",
            label: "面积",
            type: "number",
            required: true,
            placeholder: "请输入房屋面积",
            min: 10,
            max: 1000,
            unit: "㎡",
            help: "房屋的建筑面积"
          },
          {
            name: "renovationLevel",
            label: "装修等级",
            type: "select",
            required: true,
            placeholder: "请选择装修等级",
            options: [
              { value: "basic", label: "基础装修" },
              { value: "mid", label: "中档装修" },
              { value: "high", label: "高档装修" },
              { value: "luxury", label: "豪华装修" }
            ]
          },
          {
            name: "includeAppliances",
            label: "包含家电",
            type: "switch",
            required: false,
            default: false,
            help: "是否包含家电费用"
          },
          {
            name: "region",
            label: "所在地区",
            type: "select",
            required: false,
            placeholder: "请选择地区",
            options: [
              { value: "tier1", label: "一线城市" },
              { value: "tier2", label: "二线城市" },
              { value: "tier3", label: "三线城市" },
              { value: "other", label: "其他地区" }
            ],
            default: "tier2"
          }
        ],
        defaultValues: {
          area: "",
          renovationLevel: "mid",
          includeAppliances: false,
          region: "tier2"
        },
        help: "本工具帮助您估算装修费用，制定合理的装修预算"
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
      console.log('开始计算:', formData);
      const result = await this.calculateRenovation(formData);
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      reject(error);
    }
  },

  async calculateRenovation(formData) {
    const { area, renovationLevel, includeAppliances, region } = formData;

    if (!area || area <= 0) {
      throw new Error('请输入有效的房屋面积');
    }

    const areaNum = parseFloat(area);

    // 基础装修单价（元/㎡）
    const basePrices = {
      basic: 500,
      mid: 800,
      high: 1200,
      luxury: 2000
    };

    // 地区调整系数
    const regionMultipliers = {
      tier1: 1.3,
      tier2: 1.0,
      tier3: 0.8,
      other: 0.7
    };

    const basePrice = basePrices[renovationLevel];
    const regionMultiplier = regionMultipliers[region];
    const adjustedPrice = basePrice * regionMultiplier;

    // 计算基础装修费用
    const basicCost = areaNum * adjustedPrice;

    // 家电费用（如果包含）
    const appliancesCost = includeAppliances ? areaNum * 200 * regionMultiplier : 0;

    // 总费用
    const totalCost = basicCost + appliancesCost;

    // 费用分解
    const breakdown = this.getDetailedBreakdown(areaNum, renovationLevel, regionMultiplier, includeAppliances);

    return {
      main: { label: "装修总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
      details: [
        { label: "房屋面积", value: areaNum.toString(), unit: "㎡" },
        { label: "装修等级", value: this.getLevelName(renovationLevel) },
        { label: "所在地区", value: this.getRegionName(region) },
        { label: "基础装修", value: Math.round(basicCost).toLocaleString(), unit: "元" },
        { label: "家电费用", value: Math.round(appliancesCost).toLocaleString(), unit: "元" },
        { label: "装修总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
        { label: "每平米费用", value: Math.round(totalCost / areaNum).toLocaleString(), unit: "元/㎡" }
      ],
      explanation: `${areaNum}㎡${this.getLevelName(renovationLevel)}装修，预计总费用${Math.round(totalCost).toLocaleString()}元。`,
      tips: [
        "装修费用会因材料品牌和工艺要求而有差异",
        "建议预留10-20%的预算作为应急资金",
        "选择正规装修公司，签订详细合同",
        "装修过程中要注意环保材料的选择"
      ],
      breakdown: breakdown
    };
  },

  getDetailedBreakdown(area, level, regionMultiplier, includeAppliances) {
    const breakdown = [];

    // 基础项目费用分解
    const items = {
      水电改造: area * 80 * regionMultiplier,
      墙面处理: area * 120 * regionMultiplier,
      地面铺装: area * 150 * regionMultiplier,
      吊顶工程: area * 100 * regionMultiplier,
      门窗安装: area * 80 * regionMultiplier,
      厨卫装修: area * 200 * regionMultiplier
    };

    // 根据装修等级调整
    const levelMultipliers = {
      basic: 0.7,
      mid: 1.0,
      high: 1.5,
      luxury: 2.5
    };

    const levelMultiplier = levelMultipliers[level];

    Object.entries(items).forEach(([item, cost]) => {
      breakdown.push({
        item: item,
        cost: Math.round(cost * levelMultiplier)
      });
    });

    if (includeAppliances) {
      breakdown.push({
        item: '家电费用',
        cost: Math.round(area * 200 * regionMultiplier)
      });
    }

    return breakdown;
  },

  getLevelName(level) {
    const names = {
      basic: '基础装修',
      mid: '中档装修',
      high: '高档装修',
      luxury: '豪华装修'
    };
    return names[level] || level;
  },

  getRegionName(region) {
    const names = {
      tier1: '一线城市',
      tier2: '二线城市',
      tier3: '三线城市',
      other: '其他地区'
    };
    return names[region] || region;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('装修费用计算器计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/renovation-calculator/index`,
      imageUrl: '/images/share/renovation-calculator.png'
    };
  }
});