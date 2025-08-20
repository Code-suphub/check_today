/**
 * 宠物费用计算器页面
 * 从 services/calculator-lifestyle.js 拆分而来
 */

// const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('宠物费用计算器页面加载');
    
    try {
      await this.loadConfig();
      //       // refactorTracker.updateCalculatorStatus('pet-cost-calculator', {
      // refactorStatus: 'in-progress',
      // notes: '宠物费用计算器页面已创建，从原有服务文件拆分'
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
        id: "pet-cost-calculator",
        name: "宠物费用计算器",
        description: "计算宠物购买、日常饲养、医疗等各项费用",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "purchase", label: "购买费用" },
              { value: "daily", label: "日常费用" },
              { value: "medical", label: "医疗费用" },
              { value: "total", label: "总费用(年度)" }
            ]
          },
          {
            name: "petType",
            label: "宠物类型",
            type: "select",
            required: true,
            placeholder: "请选择宠物类型",
            options: [
              { value: "dog", label: "狗狗" },
              { value: "cat", label: "猫咪" },
              { value: "bird", label: "鸟类" },
              { value: "fish", label: "鱼类" },
              { value: "rabbit", label: "兔子" },
              { value: "hamster", label: "仓鼠" }
            ]
          },
          {
            name: "breed",
            label: "品种",
            type: "select",
            required: false,
            placeholder: "请选择品种",
            options: [
              { value: "common", label: "普通品种" },
              { value: "purebred", label: "纯种" },
              { value: "rare", label: "稀有品种" }
            ],
            default: "common"
          },
          {
            name: "size",
            label: "体型大小",
            type: "select",
            required: false,
            placeholder: "请选择体型",
            options: [
              { value: "small", label: "小型 (<10kg)" },
              { value: "medium", label: "中型 (10-25kg)" },
              { value: "large", label: "大型 (>25kg)" }
            ],
            default: "medium",
            help: "主要适用于狗狗"
          },
          {
            name: "age",
            label: "年龄",
            type: "number",
            required: false,
            placeholder: "请输入宠物年龄",
            min: 0,
            max: 20,
            unit: "岁",
            help: "宠物的当前年龄"
          },
          {
            name: "source",
            label: "购买渠道",
            type: "select",
            required: false,
            placeholder: "请选择购买渠道",
            options: [
              { value: "pet_shop", label: "宠物店" },
              { value: "breeder", label: "繁殖者" },
              { value: "rescue", label: "救助站" },
              { value: "online", label: "网上购买" }
            ],
            default: "pet_shop"
          },
          {
            name: "foodQuality",
            label: "食物品质",
            type: "select",
            required: false,
            placeholder: "请选择食物品质",
            options: [
              { value: "basic", label: "基础款" },
              { value: "premium", label: "高端款" },
              { value: "super_premium", label: "超高端款" }
            ],
            default: "premium"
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
              { value: "county", label: "县城" }
            ],
            default: "tier2"
          },
          {
            name: "includeServices",
            label: "包含服务",
            type: "checkbox",
            required: false,
            placeholder: "请选择包含的服务",
            options: [
              { value: "grooming", label: "美容护理" },
              { value: "training", label: "训练课程" },
              { value: "boarding", label: "寄养服务" },
              { value: "insurance", label: "宠物保险" },
              { value: "toys", label: "玩具用品" }
            ],
            default: ["grooming", "toys"],
            help: "选择需要的额外服务"
          }
        ],
        defaultValues: {
          calculationType: "daily",
          petType: "dog",
          breed: "common",
          size: "medium",
          age: "",
          source: "pet_shop",
          foodQuality: "premium",
          region: "tier2",
          includeServices: ["grooming", "toys"]
        },
        help: "本工具可以帮助您估算宠物的各项费用，制定合理的养宠预算"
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
      console.log('开始计算宠物费用:', formData);
      const result = await this.calculatePetCosts(formData);
      //       // refactorTracker.updateCalculatorStatus('pet-cost-calculator', {
      // refactorStatus: 'completed',
      // testStatus: 'testing',
      // notes: '宠物费用计算功能已完成，从原有服务拆分'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('pet-cost-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculatePetCosts(formData) {
    const { calculationType } = formData;

    switch (calculationType) {
      case 'purchase':
        return this.calculatePurchaseCost(formData);
      case 'daily':
        return this.calculateDailyCost(formData);
      case 'medical':
        return this.calculateMedicalCost(formData);
      case 'total':
        return this.calculateTotalCost(formData);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculatePurchaseCost(formData) {
    const { petType, breed, source, region } = formData;
    
    // 基础价格配置
    const basePrices = {
      dog: { common: 1500, purebred: 5000, rare: 15000 },
      cat: { common: 800, purebred: 3000, rare: 8000 },
      bird: { common: 200, purebred: 800, rare: 2000 },
      fish: { common: 50, purebred: 200, rare: 500 },
      rabbit: { common: 150, purebred: 500, rare: 1000 },
      hamster: { common: 30, purebred: 100, rare: 200 }
    };

    // 渠道价格调整
    const sourceMultipliers = {
      pet_shop: 1.2,
      breeder: 1.5,
      rescue: 0.3,
      online: 0.9
    };

    // 地区价格调整
    const regionMultipliers = {
      tier1: 1.5,
      tier2: 1.2,
      tier3: 1.0,
      county: 0.8
    };

    const basePrice = basePrices[petType][breed];
    const sourceMultiplier = sourceMultipliers[source];
    const regionMultiplier = regionMultipliers[region];
    
    const finalPrice = basePrice * sourceMultiplier * regionMultiplier;
    const priceRange = {
      min: Math.round(finalPrice * 0.7),
      max: Math.round(finalPrice * 1.3)
    };

    // 初始用品费用
    const initialSupplies = this.calculateInitialSupplies(petType, region);

    const totalInitialCost = finalPrice + initialSupplies.total;

    return {
      main: { label: "购买总费用", value: Math.round(totalInitialCost).toLocaleString(), unit: "元" },
      details: [
        { label: "宠物价格", value: Math.round(finalPrice).toLocaleString(), unit: "元" },
        { label: "价格区间", value: `${priceRange.min.toLocaleString()}-${priceRange.max.toLocaleString()}`, unit: "元" },
        { label: "初始用品", value: Math.round(initialSupplies.total).toLocaleString(), unit: "元" },
        { label: "总费用", value: Math.round(totalInitialCost).toLocaleString(), unit: "元" },
        { label: "宠物类型", value: this.getPetTypeName(petType) },
        { label: "品种", value: this.getBreedName(breed) },
        { label: "购买渠道", value: this.getSourceName(source) },
        { label: "地区", value: this.getRegionName(region) }
      ],
      explanation: `购买${this.getPetTypeName(petType)}(${this.getBreedName(breed)})的总费用约${Math.round(totalInitialCost).toLocaleString()}元。`,
      tips: [
        "救助站领养费用最低，但需要承担社会责任",
        "纯种宠物价格较高，需要考虑预算",
        "初始用品费用不容忽视",
        "建议选择正规渠道购买"
      ],
      supplies: initialSupplies.breakdown
    };
  },

  calculateDailyCost(formData) {
    const { petType, size, foodQuality, region, includeServices } = formData;
    
    // 基础月度费用
    const baseCosts = this.getBaseMonthlyCosts(petType, size);
    
    // 食物品质调整
    const foodMultipliers = {
      basic: 0.7,
      premium: 1.0,
      super_premium: 1.8
    };
    
    // 地区调整
    const regionMultipliers = {
      tier1: 1.4,
      tier2: 1.2,
      tier3: 1.0,
      county: 0.8
    };

    const foodMultiplier = foodMultipliers[foodQuality];
    const regionMultiplier = regionMultipliers[region];

    // 计算基础费用
    let monthlyFood = baseCosts.food * foodMultiplier * regionMultiplier;
    let monthlyLitter = baseCosts.litter * regionMultiplier;
    let monthlyToys = baseCosts.toys * regionMultiplier;
    
    // 计算服务费用
    const servicesCost = this.calculateServicesCost(includeServices, petType, region);
    
    const totalMonthlyCost = monthlyFood + monthlyLitter + monthlyToys + servicesCost.total;
    const annualCost = totalMonthlyCost * 12;

    return {
      main: { label: "月度费用", value: Math.round(totalMonthlyCost).toLocaleString(), unit: "元" },
      details: [
        { label: "食物费用", value: Math.round(monthlyFood).toLocaleString(), unit: "元/月" },
        { label: "用品费用", value: Math.round(monthlyLitter + monthlyToys).toLocaleString(), unit: "元/月" },
        { label: "服务费用", value: Math.round(servicesCost.total).toLocaleString(), unit: "元/月" },
        { label: "月度总费用", value: Math.round(totalMonthlyCost).toLocaleString(), unit: "元/月" },
        { label: "年度费用", value: Math.round(annualCost).toLocaleString(), unit: "元/年" },
        { label: "食物品质", value: this.getFoodQualityName(foodQuality) },
        { label: "地区", value: this.getRegionName(region) },
        { label: "包含服务", value: includeServices.length.toString(), unit: "项" }
      ],
      explanation: `${this.getPetTypeName(petType)}的月度饲养费用约${Math.round(totalMonthlyCost).toLocaleString()}元，年度费用约${Math.round(annualCost).toLocaleString()}元。`,
      tips: [
        "食物费用通常占比最高",
        "高品质食物有助于宠物健康",
        "定期服务可以预防疾病",
        "可以根据预算调整服务项目"
      ],
      breakdown: {
        food: Math.round(monthlyFood),
        supplies: Math.round(monthlyLitter + monthlyToys),
        services: servicesCost.breakdown
      }
    };
  },

  calculateMedicalCost(formData) {
    const { petType, age, region } = formData;
    
    const ageNum = parseInt(age) || 3;
    
    // 基础医疗费用
    const baseMedicalCosts = this.getBaseMedicalCosts(petType, ageNum);
    
    // 地区调整
    const regionMultipliers = {
      tier1: 1.5,
      tier2: 1.2,
      tier3: 1.0,
      county: 0.8
    };
    
    const regionMultiplier = regionMultipliers[region];
    
    // 计算各项医疗费用
    const vaccination = baseMedicalCosts.vaccination * regionMultiplier;
    const checkup = baseMedicalCosts.checkup * regionMultiplier;
    const emergency = baseMedicalCosts.emergency * regionMultiplier;
    const dental = baseMedicalCosts.dental * regionMultiplier;
    
    const totalAnnualMedical = vaccination + checkup + emergency + dental;

    return {
      main: { label: "年度医疗费用", value: Math.round(totalAnnualMedical).toLocaleString(), unit: "元" },
      details: [
        { label: "疫苗费用", value: Math.round(vaccination).toLocaleString(), unit: "元/年" },
        { label: "体检费用", value: Math.round(checkup).toLocaleString(), unit: "元/年" },
        { label: "应急医疗", value: Math.round(emergency).toLocaleString(), unit: "元/年" },
        { label: "牙齿护理", value: Math.round(dental).toLocaleString(), unit: "元/年" },
        { label: "年度总费用", value: Math.round(totalAnnualMedical).toLocaleString(), unit: "元/年" },
        { label: "月均费用", value: Math.round(totalAnnualMedical / 12).toLocaleString(), unit: "元/月" },
        { label: "宠物年龄", value: ageNum.toString(), unit: "岁" },
        { label: "地区", value: this.getRegionName(region) }
      ],
      explanation: `${ageNum}岁${this.getPetTypeName(petType)}的年度医疗费用约${Math.round(totalAnnualMedical).toLocaleString()}元。`,
      tips: [
        "年龄越大医疗费用越高",
        "定期体检可以早发现问题",
        "疫苗接种是必要的预防措施",
        "建议购买宠物医疗保险"
      ]
    };
  },

  calculateTotalCost(formData) {
    // 综合计算年度总费用
    const dailyResult = this.calculateDailyCost(formData);
    const medicalResult = this.calculateMedicalCost(formData);
    
    const dailyAnnualCost = parseInt(dailyResult.details.find(d => d.label === '年度费用').value.replace(/,/g, ''));
    const medicalAnnualCost = parseInt(medicalResult.main.value.replace(/,/g, ''));
    
    const totalAnnualCost = dailyAnnualCost + medicalAnnualCost;
    const monthlyAverage = totalAnnualCost / 12;

    // 计算10年总费用
    const tenYearCost = totalAnnualCost * 10;

    return {
      main: { label: "年度总费用", value: Math.round(totalAnnualCost).toLocaleString(), unit: "元" },
      details: [
        { label: "日常费用", value: Math.round(dailyAnnualCost).toLocaleString(), unit: "元/年" },
        { label: "医疗费用", value: Math.round(medicalAnnualCost).toLocaleString(), unit: "元/年" },
        { label: "年度总费用", value: Math.round(totalAnnualCost).toLocaleString(), unit: "元/年" },
        { label: "月均费用", value: Math.round(monthlyAverage).toLocaleString(), unit: "元/月" },
        { label: "10年总费用", value: Math.round(tenYearCost).toLocaleString(), unit: "元" },
        { label: "宠物类型", value: this.getPetTypeName(formData.petType) }
      ],
      explanation: `养${this.getPetTypeName(formData.petType)}的年度总费用约${Math.round(totalAnnualCost).toLocaleString()}元，10年约需${Math.round(tenYearCost).toLocaleString()}元。`,
      tips: [
        "养宠物是长期承诺，需要充分准备",
        "费用会随着宠物年龄增长而增加",
        "建议提前做好财务规划",
        "可以考虑宠物保险减少风险"
      ]
    };
  },

  // 辅助方法
  calculateInitialSupplies(petType, region) {
    const supplies = {
      dog: { bed: 200, bowl: 80, leash: 100, toys: 150, carrier: 300 },
      cat: { bed: 150, bowl: 60, litter_box: 120, toys: 100, carrier: 200 },
      bird: { cage: 300, perch: 50, toys: 80, feeder: 40 },
      fish: { tank: 400, filter: 200, heater: 100, decoration: 150 },
      rabbit: { cage: 250, bowl: 40, toys: 60, bedding: 80 },
      hamster: { cage: 150, wheel: 50, toys: 40, bedding: 30 }
    };

    const regionMultipliers = {
      tier1: 1.3,
      tier2: 1.1,
      tier3: 1.0,
      county: 0.9
    };

    const petSupplies = supplies[petType];
    const regionMultiplier = regionMultipliers[region];
    
    let total = 0;
    const breakdown = [];
    
    Object.entries(petSupplies).forEach(([item, price]) => {
      const adjustedPrice = price * regionMultiplier;
      total += adjustedPrice;
      breakdown.push({
        item: this.getSupplyName(item),
        price: Math.round(adjustedPrice)
      });
    });

    return { total, breakdown };
  },

  getBaseMonthlyCosts(petType, size) {
    const costs = {
      dog: {
        small: { food: 200, litter: 0, toys: 50 },
        medium: { food: 400, litter: 0, toys: 80 },
        large: { food: 600, litter: 0, toys: 120 }
      },
      cat: { food: 250, litter: 100, toys: 60 },
      bird: { food: 80, litter: 30, toys: 20 },
      fish: { food: 50, litter: 20, toys: 10 },
      rabbit: { food: 120, litter: 60, toys: 30 },
      hamster: { food: 40, litter: 30, toys: 15 }
    };

    if (petType === 'dog') {
      return costs.dog[size] || costs.dog.medium;
    }
    return costs[petType] || costs.cat;
  },

  calculateServicesCost(includeServices, petType, region) {
    const serviceCosts = {
      grooming: { dog: 150, cat: 100, bird: 80, fish: 0, rabbit: 60, hamster: 30 },
      training: { dog: 200, cat: 0, bird: 50, fish: 0, rabbit: 0, hamster: 0 },
      boarding: { dog: 100, cat: 80, bird: 60, fish: 20, rabbit: 50, hamster: 30 },
      insurance: { dog: 80, cat: 60, bird: 30, fish: 10, rabbit: 40, hamster: 20 },
      toys: { dog: 80, cat: 60, bird: 40, fish: 20, rabbit: 30, hamster: 20 }
    };

    const regionMultipliers = {
      tier1: 1.4,
      tier2: 1.2,
      tier3: 1.0,
      county: 0.8
    };

    const regionMultiplier = regionMultipliers[region];
    let total = 0;
    const breakdown = [];

    includeServices.forEach(service => {
      const cost = (serviceCosts[service][petType] || 0) * regionMultiplier;
      total += cost;
      breakdown.push({
        service: this.getServiceName(service),
        cost: Math.round(cost)
      });
    });

    return { total, breakdown };
  },

  getBaseMedicalCosts(petType, age) {
    const baseCosts = {
      dog: { vaccination: 300, checkup: 400, emergency: 800, dental: 500 },
      cat: { vaccination: 250, checkup: 300, emergency: 600, dental: 400 },
      bird: { vaccination: 150, checkup: 200, emergency: 300, dental: 0 },
      fish: { vaccination: 0, checkup: 50, emergency: 100, dental: 0 },
      rabbit: { vaccination: 100, checkup: 150, emergency: 250, dental: 100 },
      hamster: { vaccination: 50, checkup: 80, emergency: 150, dental: 0 }
    };

    const costs = baseCosts[petType];
    
    // 年龄调整
    const ageMultiplier = age > 7 ? 1.5 : age > 3 ? 1.2 : 1.0;
    
    return {
      vaccination: costs.vaccination * ageMultiplier,
      checkup: costs.checkup * ageMultiplier,
      emergency: costs.emergency * ageMultiplier,
      dental: costs.dental * ageMultiplier
    };
  },

  // 名称转换方法
  getPetTypeName(type) {
    const names = {
      dog: '狗狗',
      cat: '猫咪',
      bird: '鸟类',
      fish: '鱼类',
      rabbit: '兔子',
      hamster: '仓鼠'
    };
    return names[type] || type;
  },

  getBreedName(breed) {
    const names = {
      common: '普通品种',
      purebred: '纯种',
      rare: '稀有品种'
    };
    return names[breed] || breed;
  },

  getSourceName(source) {
    const names = {
      pet_shop: '宠物店',
      breeder: '繁殖者',
      rescue: '救助站',
      online: '网上购买'
    };
    return names[source] || source;
  },

  getFoodQualityName(quality) {
    const names = {
      basic: '基础款',
      premium: '高端款',
      super_premium: '超高端款'
    };
    return names[quality] || quality;
  },

  getRegionName(region) {
    const names = {
      tier1: '一线城市',
      tier2: '二线城市',
      tier3: '三线城市',
      county: '县城'
    };
    return names[region] || region;
  },

  getSupplyName(item) {
    const names = {
      bed: '宠物床',
      bowl: '食盆水盆',
      leash: '牵引绳',
      toys: '玩具',
      carrier: '外出包',
      litter_box: '猫砂盆',
      cage: '笼子',
      perch: '栖木',
      feeder: '喂食器',
      tank: '鱼缸',
      filter: '过滤器',
      heater: '加热器',
      decoration: '装饰品',
      bedding: '垫料',
      wheel: '跑轮'
    };
    return names[item] || item;
  },

  getServiceName(service) {
    const names = {
      grooming: '美容护理',
      training: '训练课程',
      boarding: '寄养服务',
      insurance: '宠物保险',
      toys: '玩具用品'
    };
    return names[service] || service;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('宠物费用计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/pet-cost-calculator/index`,
      imageUrl: '/images/share/pet-cost-calculator.png'
    };
  }
});
