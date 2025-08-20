/**
 * 油耗计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('油耗计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('fuel-consumption-calculator', {
        refactorStatus: 'in-progress',
        notes: '油耗计算器页面已创建'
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
        id: "fuel-consumption-calculator",
        name: "油耗计算器",
        description: "计算汽车油耗和燃油费用，支持不同路况和驾驶习惯分析",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "consumption", label: "计算油耗" },
              { value: "cost", label: "计算油费" },
              { value: "distance", label: "计算里程" }
            ]
          },
          {
            name: "distance",
            label: "行驶里程",
            type: "number",
            required: true,
            placeholder: "请输入行驶里程",
            min: 1,
            max: 100000,
            help: "行驶的总里程，单位：公里"
          },
          {
            name: "fuelUsed",
            label: "消耗燃油",
            type: "number",
            required: true,
            placeholder: "请输入消耗燃油",
            min: 0.1,
            max: 1000,
            step: 0.1,
            help: "消耗的燃油量，单位：升"
          },
          {
            name: "fuelPrice",
            label: "油价",
            type: "number",
            required: false,
            placeholder: "请输入当前油价",
            min: 5,
            max: 15,
            step: 0.01,
            default: 7.5,
            help: "当前燃油价格，单位：元/升"
          },
          {
            name: "carType",
            label: "车辆类型",
            type: "select",
            required: false,
            placeholder: "请选择车辆类型",
            options: [
              { value: "compact", label: "小型车" },
              { value: "sedan", label: "中型车" },
              { value: "suv", label: "SUV" },
              { value: "luxury", label: "豪华车" },
              { value: "truck", label: "货车" }
            ]
          },
          {
            name: "roadCondition",
            label: "路况类型",
            type: "select",
            required: false,
            placeholder: "请选择主要路况",
            options: [
              { value: "city", label: "市区道路" },
              { value: "highway", label: "高速公路" },
              { value: "mixed", label: "综合路况" },
              { value: "mountain", label: "山区道路" }
            ]
          },
          {
            name: "drivingStyle",
            label: "驾驶风格",
            type: "select",
            required: false,
            placeholder: "请选择驾驶风格",
            options: [
              { value: "eco", label: "经济驾驶" },
              { value: "normal", label: "正常驾驶" },
              { value: "aggressive", label: "激进驾驶" }
            ]
          },
          {
            name: "calculateMonthly",
            label: "计算月度费用",
            type: "switch",
            required: false,
            default: false,
            help: "是否计算月度和年度燃油费用"
          },
          {
            name: "monthlyDistance",
            label: "月行驶里程",
            type: "number",
            required: false,
            placeholder: "请输入月行驶里程",
            min: 100,
            max: 10000,
            help: "每月平均行驶里程，单位：公里"
          }
        ],
        defaultValues: {
          calculationType: "consumption",
          distance: "",
          fuelUsed: "",
          fuelPrice: 7.5,
          carType: "sedan",
          roadCondition: "mixed",
          drivingStyle: "normal",
          calculateMonthly: false,
          monthlyDistance: ""
        },
        help: "本计算器帮助您计算汽车的油耗和燃油费用，支持不同路况和驾驶习惯分析"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算油耗
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算油耗:', formData);
      
      const result = await this.calculateFuelConsumption(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('fuel-consumption-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '油耗计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('fuel-consumption-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 油耗计算逻辑
   */
  async calculateFuelConsumption(formData) {
    const {
      calculationType,
      distance,
      fuelUsed,
      fuelPrice = 7.5,
      carType,
      roadCondition,
      drivingStyle,
      calculateMonthly = false,
      monthlyDistance
    } = formData;

    // 输入验证
    if (!distance || distance <= 0) {
      throw new Error('请输入有效的行驶里程');
    }

    if (!fuelUsed || fuelUsed <= 0) {
      throw new Error('请输入有效的燃油消耗量');
    }

    const km = parseFloat(distance);
    const fuel = parseFloat(fuelUsed);
    const price = parseFloat(fuelPrice);

    // 计算百公里油耗
    const consumption = (fuel / km) * 100;

    // 计算燃油费用
    const totalCost = fuel * price;
    const costPer100km = consumption * price;

    // 获取车辆和路况建议
    const carAdvice = this.getCarTypeAdvice(carType, consumption);
    const roadAdvice = this.getRoadConditionAdvice(roadCondition, consumption);
    const drivingAdvice = this.getDrivingStyleAdvice(drivingStyle, consumption);

    // 月度和年度计算
    let monthlyData = null;
    if (calculateMonthly && monthlyDistance) {
      const monthly = parseFloat(monthlyDistance);
      const monthlyFuel = (monthly * consumption) / 100;
      const monthlyCost = monthlyFuel * price;
      const yearlyCost = monthlyCost * 12;

      monthlyData = {
        monthlyFuel: monthlyFuel.toFixed(1),
        monthlyCost: monthlyCost.toFixed(2),
        yearlyCost: yearlyCost.toFixed(2)
      };
    }

    const details = [
      { label: "行驶里程", value: km.toFixed(1), unit: "公里" },
      { label: "消耗燃油", value: fuel.toFixed(1), unit: "升" },
      { label: "百公里油耗", value: consumption.toFixed(1), unit: "升/100km" },
      { label: "油价", value: price.toFixed(2), unit: "元/升" },
      { label: "总油费", value: totalCost.toFixed(2), unit: "元" },
      { label: "百公里油费", value: costPer100km.toFixed(2), unit: "元/100km" }
    ];

    if (monthlyData) {
      details.push(
        { label: "月油耗", value: monthlyData.monthlyFuel, unit: "升" },
        { label: "月油费", value: monthlyData.monthlyCost, unit: "元" },
        { label: "年油费", value: monthlyData.yearlyCost, unit: "元" }
      );
    }

    return {
      main: {
        label: "百公里油耗",
        value: consumption.toFixed(1),
        unit: "升/100km"
      },
      details,
      explanation: `行驶${km}公里，消耗${fuel}升燃油，百公里油耗${consumption.toFixed(1)}升。${carAdvice} ${roadAdvice}`,
      tips: [
        "保持经济车速（60-90km/h）可降低油耗",
        "定期保养车辆，保持良好车况",
        "避免急加速和急刹车",
        drivingAdvice,
        roadAdvice,
        consumption > 12 ? "油耗偏高，建议检查车辆状况或改善驾驶习惯" : "油耗表现良好"
      ]
    };
  },

  /**
   * 获取车型建议
   */
  getCarTypeAdvice(carType, consumption) {
    const standards = {
      compact: { min: 5, max: 8, name: "小型车" },
      sedan: { min: 7, max: 10, name: "中型车" },
      suv: { min: 9, max: 13, name: "SUV" },
      luxury: { min: 10, max: 15, name: "豪华车" },
      truck: { min: 12, max: 20, name: "货车" }
    };

    const standard = standards[carType];
    if (!standard) return "";

    if (consumption < standard.min) {
      return `${standard.name}油耗表现优秀`;
    } else if (consumption > standard.max) {
      return `${standard.name}油耗偏高，建议检查`;
    } else {
      return `${standard.name}油耗正常`;
    }
  },

  /**
   * 获取路况建议
   */
  getRoadConditionAdvice(roadCondition, consumption) {
    const advice = {
      city: "市区驾驶建议避开拥堵时段",
      highway: "高速驾驶保持经济车速",
      mixed: "综合路况注意驾驶习惯",
      mountain: "山区驾驶注意发动机负荷"
    };

    return advice[roadCondition] || "";
  },

  /**
   * 获取驾驶风格建议
   */
  getDrivingStyleAdvice(drivingStyle, consumption) {
    const advice = {
      eco: "继续保持经济驾驶习惯",
      normal: "可尝试更经济的驾驶方式",
      aggressive: "建议改善驾驶习惯以降低油耗"
    };

    return advice[drivingStyle] || "";
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('油耗计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 油耗${result.main.value}${result.main.unit}`,
      path: `/calculators/lifestyle/fuel-consumption-calculator/index`,
      imageUrl: '/images/share/fuel-consumption-calculator.png'
    };
  }
});
