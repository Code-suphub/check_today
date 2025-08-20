/**
 * 旅行费用计算器页面
 * 从 services/calculator-lifestyle.js 拆分而来
 */

// const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('旅行费用计算器页面加载');
    
    try {
      await this.loadConfig();
      //       // refactorTracker.updateCalculatorStatus('travel-cost-calculator', {
      // refactorStatus: 'in-progress',
      // notes: '旅行费用计算器页面已创建，从原有服务文件拆分'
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
        id: "travel-cost-calculator",
        name: "旅行费用计算器",
        description: "计算国内外旅行费用，包括交通、住宿、餐饮、景点等各项开支",
        fields: [
          {
            name: "travelType",
            label: "旅行类型",
            type: "select",
            required: true,
            placeholder: "请选择旅行类型",
            options: [
              { value: "domestic", label: "国内旅行" },
              { value: "international", label: "出境旅行" },
              { value: "business", label: "商务出行" }
            ]
          },
          {
            name: "destination",
            label: "目的地",
            type: "select",
            required: true,
            placeholder: "请选择目的地",
            options: [
              { value: "beijing", label: "北京" },
              { value: "shanghai", label: "上海" },
              { value: "guangzhou", label: "广州" },
              { value: "shenzhen", label: "深圳" },
              { value: "hangzhou", label: "杭州" },
              { value: "chengdu", label: "成都" },
              { value: "xian", label: "西安" },
              { value: "japan", label: "日本" },
              { value: "korea", label: "韩国" },
              { value: "thailand", label: "泰国" },
              { value: "singapore", label: "新加坡" },
              { value: "usa", label: "美国" },
              { value: "europe", label: "欧洲" }
            ]
          },
          {
            name: "duration",
            label: "旅行天数",
            type: "number",
            required: true,
            placeholder: "请输入旅行天数",
            min: 1,
            max: 30,
            unit: "天"
          },
          {
            name: "travelers",
            label: "出行人数",
            type: "number",
            required: true,
            placeholder: "请输入出行人数",
            min: 1,
            max: 10,
            unit: "人"
          },
          {
            name: "travelStyle",
            label: "旅行风格",
            type: "select",
            required: true,
            placeholder: "请选择旅行风格",
            options: [
              { value: "budget", label: "经济型" },
              { value: "standard", label: "标准型" },
              { value: "luxury", label: "豪华型" },
              { value: "backpacker", label: "背包客" }
            ]
          },
          {
            name: "season",
            label: "出行季节",
            type: "select",
            required: false,
            placeholder: "请选择出行季节",
            options: [
              { value: "spring", label: "春季 (3-5月)" },
              { value: "summer", label: "夏季 (6-8月)" },
              { value: "autumn", label: "秋季 (9-11月)" },
              { value: "winter", label: "冬季 (12-2月)" }
            ],
            help: "不同季节价格可能有差异"
          },
          {
            name: "transportationType",
            label: "交通方式",
            type: "select",
            required: false,
            placeholder: "请选择主要交通方式",
            options: [
              { value: "flight", label: "飞机" },
              { value: "train", label: "火车" },
              { value: "bus", label: "大巴" },
              { value: "car", label: "自驾" },
              { value: "mixed", label: "混合交通" }
            ],
            default: "flight"
          },
          {
            name: "accommodationType",
            label: "住宿类型",
            type: "select",
            required: false,
            placeholder: "请选择住宿类型",
            options: [
              { value: "hotel", label: "酒店" },
              { value: "hostel", label: "青旅" },
              { value: "airbnb", label: "民宿" },
              { value: "resort", label: "度假村" }
            ],
            default: "hotel"
          },
          {
            name: "includeServices",
            label: "包含服务",
            type: "checkbox",
            required: false,
            placeholder: "请选择包含的服务",
            options: [
              { value: "meals", label: "餐饮费用" },
              { value: "attractions", label: "景点门票" },
              { value: "shopping", label: "购物预算" },
              { value: "insurance", label: "旅行保险" },
              { value: "visa", label: "签证费用" },
              { value: "guide", label: "导游服务" }
            ],
            default: ["meals", "attractions"],
            help: "选择需要计算的费用项目"
          }
        ],
        defaultValues: {
          travelType: "domestic",
          destination: "beijing",
          duration: "",
          travelers: "",
          travelStyle: "standard",
          season: "autumn",
          transportationType: "flight",
          accommodationType: "hotel",
          includeServices: ["meals", "attractions"]
        },
        help: "本工具可以帮助您估算旅行各项费用，制定合理的旅行预算"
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
      console.log('开始计算旅行费用:', formData);
      const result = await this.calculateTravelCosts(formData);
      //       // refactorTracker.updateCalculatorStatus('travel-cost-calculator', {
      // refactorStatus: 'completed',
      // testStatus: 'testing',
      // notes: '旅行费用计算功能已完成，从原有服务拆分'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('travel-cost-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateTravelCosts(formData) {
    const { travelType } = formData;

    switch (travelType) {
      case 'domestic':
        return this.calculateDomesticTravel(formData);
      case 'international':
        return this.calculateInternationalTravel(formData);
      case 'business':
        return this.calculateBusinessTravel(formData);
      default:
        throw new Error('不支持的旅行类型');
    }
  },

  calculateDomesticTravel(formData) {
    const { destination, duration, travelers, travelStyle, season, transportationType, accommodationType, includeServices } = formData;
    
    if (!duration || !travelers) {
      throw new Error('请输入旅行天数和出行人数');
    }

    const days = parseInt(duration);
    const people = parseInt(travelers);

    // 基础费用配置
    const baseCosts = this.getDomesticBaseCosts(destination, travelStyle);
    
    // 季节调整
    const seasonMultiplier = this.getSeasonMultiplier(season);
    
    // 计算各项费用
    const transportationCost = this.calculateTransportationCost(transportationType, destination, people, travelStyle) * seasonMultiplier;
    const accommodationCost = this.calculateAccommodationCost(accommodationType, travelStyle, days, people) * seasonMultiplier;
    const servicesCost = this.calculateServicesCost(includeServices, days, people, travelStyle, 'domestic');
    
    const totalCost = transportationCost + accommodationCost + servicesCost.total;
    const perPersonCost = totalCost / people;
    const dailyAverage = totalCost / days;

    // 预算建议
    const budgetAdvice = this.generateBudgetAdvice(totalCost, days, people, travelStyle);

    return {
      main: { label: "旅行总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
      details: [
        { label: "目的地", value: this.getDestinationName(destination) },
        { label: "旅行天数", value: days.toString(), unit: "天" },
        { label: "出行人数", value: people.toString(), unit: "人" },
        { label: "交通费用", value: Math.round(transportationCost).toLocaleString(), unit: "元" },
        { label: "住宿费用", value: Math.round(accommodationCost).toLocaleString(), unit: "元" },
        { label: "其他费用", value: Math.round(servicesCost.total).toLocaleString(), unit: "元" },
        { label: "总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
        { label: "人均费用", value: Math.round(perPersonCost).toLocaleString(), unit: "元/人" },
        { label: "日均费用", value: Math.round(dailyAverage).toLocaleString(), unit: "元/天" }
      ],
      explanation: `${this.getDestinationName(destination)}${days}天${people}人旅行，预计总费用${Math.round(totalCost).toLocaleString()}元，人均${Math.round(perPersonCost).toLocaleString()}元。`,
      tips: [
        budgetAdvice.tip,
        "提前预订可以获得更好的价格",
        "淡季出行费用更低",
        "建议预留10-20%的应急资金"
      ],
      breakdown: {
        transportation: Math.round(transportationCost),
        accommodation: Math.round(accommodationCost),
        services: servicesCost.breakdown
      }
    };
  },

  calculateInternationalTravel(formData) {
    const { destination, duration, travelers, travelStyle, includeServices } = formData;
    
    const days = parseInt(duration);
    const people = parseInt(travelers);

    // 国际旅行基础费用
    const baseCosts = this.getInternationalBaseCosts(destination, travelStyle);
    
    // 汇率调整
    const exchangeRate = this.getExchangeRate(destination);
    
    // 计算各项费用
    const flightCost = baseCosts.flight * people;
    const accommodationCost = baseCosts.accommodation * days * people;
    const visaCost = this.getVisaCost(destination) * people;
    const servicesCost = this.calculateServicesCost(includeServices, days, people, travelStyle, 'international');
    
    const totalCost = flightCost + accommodationCost + visaCost + servicesCost.total;

    return {
      main: { label: "出境旅行费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
      details: [
        { label: "目的地", value: this.getDestinationName(destination) },
        { label: "机票费用", value: Math.round(flightCost).toLocaleString(), unit: "元" },
        { label: "住宿费用", value: Math.round(accommodationCost).toLocaleString(), unit: "元" },
        { label: "签证费用", value: Math.round(visaCost).toLocaleString(), unit: "元" },
        { label: "其他费用", value: Math.round(servicesCost.total).toLocaleString(), unit: "元" },
        { label: "总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
        { label: "人均费用", value: Math.round(totalCost / people).toLocaleString(), unit: "元/人" }
      ],
      explanation: `${this.getDestinationName(destination)}出境旅行${days}天，预计总费用${Math.round(totalCost).toLocaleString()}元。`,
      tips: [
        "出境旅行需要提前办理签证",
        "建议购买境外旅行保险",
        "注意汇率变动影响",
        "了解目的地消费水平"
      ]
    };
  },

  calculateBusinessTravel(formData) {
    const { destination, duration, travelers, accommodationType } = formData;
    
    const days = parseInt(duration);
    const people = parseInt(travelers);

    // 商务出行标准
    const businessStandards = {
      accommodation: 800, // 每人每天住宿标准
      meals: 300, // 每人每天餐饮标准
      transportation: 1500, // 每人往返交通
      miscellaneous: 200 // 每人每天其他费用
    };

    const accommodationCost = businessStandards.accommodation * days * people;
    const mealsCost = businessStandards.meals * days * people;
    const transportationCost = businessStandards.transportation * people;
    const miscellaneousCost = businessStandards.miscellaneous * days * people;
    
    const totalCost = accommodationCost + mealsCost + transportationCost + miscellaneousCost;

    return {
      main: { label: "商务出行费用", value: Math.round(totalCost).toLocaleString(), unit: "元" },
      details: [
        { label: "住宿费用", value: Math.round(accommodationCost).toLocaleString(), unit: "元" },
        { label: "餐饮费用", value: Math.round(mealsCost).toLocaleString(), unit: "元" },
        { label: "交通费用", value: Math.round(transportationCost).toLocaleString(), unit: "元" },
        { label: "其他费用", value: Math.round(miscellaneousCost).toLocaleString(), unit: "元" },
        { label: "总费用", value: Math.round(totalCost).toLocaleString(), unit: "元" }
      ],
      explanation: `商务出行${days}天，按公司标准预计费用${Math.round(totalCost).toLocaleString()}元。`,
      tips: [
        "商务出行按公司标准执行",
        "保留所有发票用于报销",
        "提前预订可节省费用",
        "选择公司协议酒店"
      ]
    };
  },

  // 辅助方法
  getDomesticBaseCosts(destination, travelStyle) {
    const costs = {
      budget: { base: 200, multiplier: 1.0 },
      standard: { base: 400, multiplier: 1.5 },
      luxury: { base: 800, multiplier: 2.5 },
      backpacker: { base: 150, multiplier: 0.8 }
    };

    const destinationMultipliers = {
      beijing: 1.3,
      shanghai: 1.3,
      guangzhou: 1.2,
      shenzhen: 1.2,
      hangzhou: 1.1,
      chengdu: 1.0,
      xian: 0.9
    };

    const styleConfig = costs[travelStyle];
    const destMultiplier = destinationMultipliers[destination] || 1.0;
    
    return {
      daily: styleConfig.base * destMultiplier,
      multiplier: styleConfig.multiplier
    };
  },

  getInternationalBaseCosts(destination, travelStyle) {
    const costs = {
      japan: { flight: 3000, accommodation: 800 },
      korea: { flight: 2000, accommodation: 500 },
      thailand: { flight: 2500, accommodation: 300 },
      singapore: { flight: 2800, accommodation: 600 },
      usa: { flight: 8000, accommodation: 1200 },
      europe: { flight: 6000, accommodation: 1000 }
    };

    const styleMultipliers = {
      budget: 0.7,
      standard: 1.0,
      luxury: 2.0,
      backpacker: 0.5
    };

    const baseCost = costs[destination] || costs.thailand;
    const multiplier = styleMultipliers[travelStyle];
    
    return {
      flight: baseCost.flight * multiplier,
      accommodation: baseCost.accommodation * multiplier
    };
  },

  calculateTransportationCost(type, destination, people, style) {
    const baseCosts = {
      flight: 1500,
      train: 500,
      bus: 200,
      car: 800,
      mixed: 1000
    };

    const styleMultipliers = {
      budget: 0.8,
      standard: 1.0,
      luxury: 1.8,
      backpacker: 0.6
    };

    return baseCosts[type] * people * styleMultipliers[style];
  },

  calculateAccommodationCost(type, style, days, people) {
    const baseCosts = {
      hotel: 400,
      hostel: 150,
      airbnb: 300,
      resort: 800
    };

    const styleMultipliers = {
      budget: 0.7,
      standard: 1.0,
      luxury: 2.5,
      backpacker: 0.5
    };

    // 假设2人一间房
    const rooms = Math.ceil(people / 2);
    return baseCosts[type] * styleMultipliers[style] * days * rooms;
  },

  calculateServicesCost(includeServices, days, people, style, travelType) {
    const serviceCosts = {
      meals: { domestic: 150, international: 200 },
      attractions: { domestic: 100, international: 150 },
      shopping: { domestic: 200, international: 300 },
      insurance: { domestic: 50, international: 100 },
      visa: { domestic: 0, international: 300 },
      guide: { domestic: 200, international: 300 }
    };

    const styleMultipliers = {
      budget: 0.7,
      standard: 1.0,
      luxury: 1.8,
      backpacker: 0.5
    };

    let total = 0;
    const breakdown = [];
    const multiplier = styleMultipliers[style];

    includeServices.forEach(service => {
      const baseCost = serviceCosts[service][travelType] || 0;
      let cost = 0;
      
      if (service === 'visa' || service === 'insurance') {
        cost = baseCost * people; // 按人计算
      } else {
        cost = baseCost * days * people * multiplier; // 按天按人计算
      }
      
      total += cost;
      breakdown.push({
        service: this.getServiceName(service),
        cost: Math.round(cost)
      });
    });

    return { total, breakdown };
  },

  getSeasonMultiplier(season) {
    const multipliers = {
      spring: 1.1,
      summer: 1.3,
      autumn: 1.2,
      winter: 0.9
    };
    return multipliers[season] || 1.0;
  },

  getExchangeRate(destination) {
    const rates = {
      japan: 0.05,
      korea: 0.0055,
      thailand: 0.2,
      singapore: 5.2,
      usa: 7.2,
      europe: 7.8
    };
    return rates[destination] || 1.0;
  },

  getVisaCost(destination) {
    const visaCosts = {
      japan: 300,
      korea: 0, // 免签
      thailand: 0, // 免签
      singapore: 0, // 免签
      usa: 1200,
      europe: 600
    };
    return visaCosts[destination] || 300;
  },

  generateBudgetAdvice(totalCost, days, people, style) {
    const perPersonCost = totalCost / people;
    
    if (perPersonCost < 1000) {
      return { tip: '预算较为经济，建议关注性价比' };
    } else if (perPersonCost < 3000) {
      return { tip: '预算适中，可以享受舒适的旅行体验' };
    } else {
      return { tip: '预算充足，可以选择高品质的服务' };
    }
  },

  // 名称转换方法
  getDestinationName(destination) {
    const names = {
      beijing: '北京',
      shanghai: '上海',
      guangzhou: '广州',
      shenzhen: '深圳',
      hangzhou: '杭州',
      chengdu: '成都',
      xian: '西安',
      japan: '日本',
      korea: '韩国',
      thailand: '泰国',
      singapore: '新加坡',
      usa: '美国',
      europe: '欧洲'
    };
    return names[destination] || destination;
  },

  getServiceName(service) {
    const names = {
      meals: '餐饮费用',
      attractions: '景点门票',
      shopping: '购物预算',
      insurance: '旅行保险',
      visa: '签证费用',
      guide: '导游服务'
    };
    return names[service] || service;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('旅行费用计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/lifestyle/travel-cost-calculator/index`,
      imageUrl: '/images/share/travel-cost-calculator.png'
    };
  }
});
