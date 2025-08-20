/**
 * 电费计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('电费计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('electricity-calculator', {
        refactorStatus: 'in-progress',
        notes: '电费计算器页面已创建'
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
        id: "electricity-calculator",
        name: "电费计算器",
        description: "计算居民阶梯电价、峰谷电价等",
        fields: [
          {
            name: "priceType",
            label: "电价类型",
            type: "select",
            required: true,
            placeholder: "请选择电价类型",
            options: [
              { value: "tiered", label: "居民阶梯电价" },
              { value: "timeOfUse", label: "峰谷电价" },
              { value: "commercial", label: "工商业电价" }
            ]
          },
          {
            name: "region",
            label: "所在地区",
            type: "select",
            required: true,
            placeholder: "请选择地区",
            options: [
              { value: "beijing", label: "北京" },
              { value: "shanghai", label: "上海" },
              { value: "guangzhou", label: "广州" },
              { value: "shenzhen", label: "深圳" },
              { value: "default", label: "其他地区" }
            ]
          },
          {
            name: "totalUsage",
            label: "总用电量",
            type: "number",
            required: true,
            placeholder: "请输入用电量",
            min: 0,
            help: "本月总用电量，单位：度(kWh)"
          },
          {
            name: "peakUsage",
            label: "峰时用电量",
            type: "number",
            required: false,
            placeholder: "请输入峰时用电量",
            min: 0,
            help: "峰时段用电量，仅峰谷电价需要填写"
          },
          {
            name: "valleyUsage",
            label: "谷时用电量",
            type: "number",
            required: false,
            placeholder: "请输入谷时用电量",
            min: 0,
            help: "谷时段用电量，仅峰谷电价需要填写"
          }
        ],
        defaultValues: {
          priceType: "tiered",
          region: "default",
          totalUsage: "",
          peakUsage: "",
          valleyUsage: ""
        },
        help: "本计算器支持居民阶梯电价、峰谷电价、工商业电价等多种电费计算"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算电费
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算电费:', formData);
      
      const result = await this.calculateElectricityBill(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('electricity-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '电费计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('electricity-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 电费计算逻辑
   */
  async calculateElectricityBill(formData) {
    const {
      priceType,
      region = 'default',
      totalUsage,
      peakUsage,
      valleyUsage
    } = formData;

    if (!totalUsage || totalUsage <= 0) {
      throw new Error('请输入有效的用电量');
    }

    const usage = parseFloat(totalUsage);
    let result = {};

    switch (priceType) {
      case 'tiered':
        result = this.calculateTieredPrice(usage, region);
        break;
      case 'timeOfUse':
        if (!peakUsage || !valleyUsage) {
          throw new Error('峰谷电价需要分别输入峰时和谷时用电量');
        }
        result = this.calculateTimeOfUsePrice(parseFloat(peakUsage), parseFloat(valleyUsage), region);
        break;
      case 'commercial':
        result = this.calculateCommercialPrice(usage, region);
        break;
      default:
        throw new Error('不支持的电价类型');
    }

    return result;
  },

  /**
   * 阶梯电价计算
   */
  calculateTieredPrice(usage, region) {
    // 电价配置
    const priceConfigs = {
      beijing: { basePrice: 0.4883, tiers: [240, 400] },
      shanghai: { basePrice: 0.617, tiers: [260, 400] },
      default: { basePrice: 0.56, tiers: [240, 400] }
    };

    const config = priceConfigs[region] || priceConfigs.default;
    const { basePrice, tiers } = config;
    
    let totalCost = 0;
    let breakdown = [];
    let remainingUsage = usage;

    // 第一档
    if (remainingUsage > 0) {
      const tier1Usage = Math.min(remainingUsage, tiers[0]);
      const tier1Cost = tier1Usage * basePrice;
      totalCost += tier1Cost;
      breakdown.push({
        tier: '第一档',
        usage: tier1Usage,
        price: basePrice,
        cost: tier1Cost
      });
      remainingUsage -= tier1Usage;
    }

    // 第二档
    if (remainingUsage > 0) {
      const tier2Usage = Math.min(remainingUsage, tiers[1] - tiers[0]);
      const tier2Price = basePrice + 0.05;
      const tier2Cost = tier2Usage * tier2Price;
      totalCost += tier2Cost;
      breakdown.push({
        tier: '第二档',
        usage: tier2Usage,
        price: tier2Price,
        cost: tier2Cost
      });
      remainingUsage -= tier2Usage;
    }

    // 第三档
    if (remainingUsage > 0) {
      const tier3Price = basePrice + 0.30;
      const tier3Cost = remainingUsage * tier3Price;
      totalCost += tier3Cost;
      breakdown.push({
        tier: '第三档',
        usage: remainingUsage,
        price: tier3Price,
        cost: tier3Cost
      });
    }

    const averagePrice = totalCost / usage;

    return {
      main: {
        label: "电费总额",
        value: totalCost.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "用电量", value: usage.toFixed(2), unit: "度" },
        { label: "平均电价", value: averagePrice.toFixed(4), unit: "元/度" },
        ...breakdown.map(item => ({
          label: `${item.tier}(${item.price.toFixed(4)}元/度)`,
          value: `${item.usage.toFixed(2)}度 × ${item.price.toFixed(4)}元 = ${item.cost.toFixed(2)}元`
        }))
      ],
      explanation: `阶梯电价按用电量分档计费：第一档0-${tiers[0]}度为基础电价，第二档${tiers[0]+1}-${tiers[1]}度加价0.05元/度，第三档${tiers[1]+1}度以上加价0.30元/度。`,
      tips: [
        "合理用电，避免进入高价档位",
        "可以通过分时用电来降低电费",
        "建议使用节能电器减少用电量"
      ]
    };
  },

  /**
   * 峰谷电价计算
   */
  calculateTimeOfUsePrice(peakUsage, valleyUsage, region) {
    const priceConfigs = {
      beijing: { peakPrice: 0.5583, valleyPrice: 0.3583 },
      shanghai: { peakPrice: 0.617, valleyPrice: 0.307 },
      default: { peakPrice: 0.65, valleyPrice: 0.35 }
    };

    const config = priceConfigs[region] || priceConfigs.default;
    const { peakPrice, valleyPrice } = config;

    const peakCost = peakUsage * peakPrice;
    const valleyCost = valleyUsage * valleyPrice;
    const totalCost = peakCost + valleyCost;
    const totalUsage = peakUsage + valleyUsage;
    const averagePrice = totalUsage > 0 ? totalCost / totalUsage : 0;

    // 与普通电价对比
    const normalPrice = 0.56; // 假设普通电价
    const normalCost = totalUsage * normalPrice;
    const savings = normalCost - totalCost;

    return {
      main: {
        label: "电费总额",
        value: totalCost.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "峰时用电", value: `${peakUsage.toFixed(2)}度 × ${peakPrice.toFixed(4)}元 = ${peakCost.toFixed(2)}元` },
        { label: "谷时用电", value: `${valleyUsage.toFixed(2)}度 × ${valleyPrice.toFixed(4)}元 = ${valleyCost.toFixed(2)}元` },
        { label: "总用电量", value: totalUsage.toFixed(2), unit: "度" },
        { label: "平均电价", value: averagePrice.toFixed(4), unit: "元/度" },
        { label: "节省费用", value: savings.toFixed(2), unit: "元" }
      ],
      explanation: "峰谷电价分时段计费，峰时段(8:00-22:00)电价较高，谷时段(22:00-次日8:00)电价较低。",
      tips: [
        "尽量在谷时段使用大功率电器",
        "合理安排用电时间可以节省电费",
        savings > 0 ? "当前用电方式比普通电价节省费用" : "建议调整用电时间分布"
      ]
    };
  },

  /**
   * 工商业电价计算
   */
  calculateCommercialPrice(usage, region) {
    const priceConfigs = {
      beijing: { price: 0.8595 },
      shanghai: { price: 0.868 },
      default: { price: 0.85 }
    };

    const config = priceConfigs[region] || priceConfigs.default;
    const { price } = config;

    const totalCost = usage * price;

    return {
      main: {
        label: "电费总额",
        value: totalCost.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "用电量", value: usage.toFixed(2), unit: "度" },
        { label: "电价", value: price.toFixed(4), unit: "元/度" },
        { label: "计算公式", value: `${usage.toFixed(2)} × ${price.toFixed(4)} = ${totalCost.toFixed(2)}元` }
      ],
      explanation: "工商业电价采用固定电价，不分档计费。",
      tips: [
        "工商业用户可考虑申请峰谷电价",
        "大工业用户可申请两部制电价",
        "合理安排生产时间可以降低用电成本"
      ]
    };
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('电费计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 电费${result.main.value}元`,
      path: `/calculators/lifestyle/electricity-calculator/index`,
      imageUrl: '/images/share/electricity-calculator.png'
    };
  }
});
