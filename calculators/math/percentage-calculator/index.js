/**
 * 百分比计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('百分比计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('percentage-calculator', {
        refactorStatus: 'in-progress',
        notes: '百分比计算器页面已创建'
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
        id: "percentage-calculator",
        name: "百分比计算器",
        description: "计算百分比、增减比例、折扣等各种百分比相关计算",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "percentage", label: "百分比计算" },
              { value: "increase", label: "增长率计算" },
              { value: "decrease", label: "减少率计算" },
              { value: "discount", label: "折扣计算" },
              { value: "markup", label: "加价计算" },
              { value: "proportion", label: "比例计算" }
            ]
          },
          {
            name: "value1",
            label: "数值1",
            type: "number",
            required: true,
            placeholder: "请输入第一个数值",
            min: 0,
            max: 999999999,
            step: 0.01,
            help: "根据计算类型，可能是原值、部分值等"
          },
          {
            name: "value2",
            label: "数值2",
            type: "number",
            required: false,
            placeholder: "请输入第二个数值",
            min: 0,
            max: 999999999,
            step: 0.01,
            help: "根据计算类型，可能是总值、新值等"
          },
          {
            name: "percentage",
            label: "百分比",
            type: "number",
            required: false,
            placeholder: "请输入百分比",
            min: 0,
            max: 1000,
            step: 0.01,
            help: "百分比数值，如25表示25%"
          },
          {
            name: "precision",
            label: "计算精度",
            type: "select",
            required: false,
            placeholder: "请选择精度",
            options: [
              { value: "2", label: "2位小数" },
              { value: "4", label: "4位小数" },
              { value: "6", label: "6位小数" }
            ],
            default: "2"
          }
        ],
        defaultValues: {
          calculationType: "percentage",
          value1: "",
          value2: "",
          percentage: "",
          precision: "2"
        },
        help: "本计算器支持各种百分比计算，包括增长率、折扣、比例等"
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
      console.log('开始计算百分比:', formData);
      const result = await this.calculatePercentage(formData);
      refactorTracker.updateCalculatorStatus('percentage-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '百分比计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('percentage-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculatePercentage(formData) {
    const { calculationType, value1, value2, percentage, precision = '2' } = formData;

    if (!value1 && value1 !== 0) {
      throw new Error('请输入第一个数值');
    }

    const v1 = parseFloat(value1);
    const v2 = value2 ? parseFloat(value2) : null;
    const pct = percentage ? parseFloat(percentage) : null;
    const precisionDigits = parseInt(precision);

    switch (calculationType) {
      case 'percentage':
        return this.calculateBasicPercentage(v1, v2, precisionDigits);
      case 'increase':
        return this.calculateIncrease(v1, v2, precisionDigits);
      case 'decrease':
        return this.calculateDecrease(v1, v2, precisionDigits);
      case 'discount':
        return this.calculateDiscount(v1, pct, precisionDigits);
      case 'markup':
        return this.calculateMarkup(v1, pct, precisionDigits);
      case 'proportion':
        return this.calculateProportion(v1, v2, precisionDigits);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateBasicPercentage(part, total, precision) {
    if (!total || total === 0) {
      throw new Error('总值不能为0');
    }

    const percentage = (part / total) * 100;
    const ratio = part / total;

    return {
      main: { label: "百分比", value: percentage.toFixed(precision), unit: "%" },
      details: [
        { label: "部分值", value: part.toFixed(precision) },
        { label: "总值", value: total.toFixed(precision) },
        { label: "百分比", value: percentage.toFixed(precision), unit: "%" },
        { label: "小数比例", value: ratio.toFixed(precision + 2) },
        { label: "分数表示", value: `${part}/${total}` }
      ],
      explanation: `${part} 占 ${total} 的 ${percentage.toFixed(precision)}%。`,
      tips: [
        "百分比公式：(部分值 ÷ 总值) × 100%",
        "小数比例 = 百分比 ÷ 100",
        "百分比常用于表示占比、完成度等",
        percentage > 100 ? "百分比超过100%，表示部分值大于总值" : "百分比在正常范围内"
      ]
    };
  },

  calculateIncrease(oldValue, newValue, precision) {
    if (!newValue && newValue !== 0) {
      throw new Error('请输入新值');
    }
    if (oldValue === 0) {
      throw new Error('原值不能为0');
    }

    const increase = newValue - oldValue;
    const increaseRate = (increase / oldValue) * 100;

    return {
      main: { label: "增长率", value: increaseRate.toFixed(precision), unit: "%" },
      details: [
        { label: "原值", value: oldValue.toFixed(precision) },
        { label: "新值", value: newValue.toFixed(precision) },
        { label: "增长量", value: increase.toFixed(precision) },
        { label: "增长率", value: increaseRate.toFixed(precision), unit: "%" },
        { label: "增长倍数", value: (newValue / oldValue).toFixed(precision + 1) }
      ],
      explanation: `从 ${oldValue} 增长到 ${newValue}，增长率为 ${increaseRate.toFixed(precision)}%。`,
      tips: [
        "增长率公式：(新值 - 原值) ÷ 原值 × 100%",
        "正值表示增长，负值表示减少",
        "增长倍数 = 新值 ÷ 原值",
        increaseRate > 0 ? "数值呈增长趋势" : "数值呈下降趋势"
      ]
    };
  },

  calculateDecrease(oldValue, newValue, precision) {
    if (!newValue && newValue !== 0) {
      throw new Error('请输入新值');
    }
    if (oldValue === 0) {
      throw new Error('原值不能为0');
    }

    const decrease = oldValue - newValue;
    const decreaseRate = (decrease / oldValue) * 100;

    return {
      main: { label: "减少率", value: decreaseRate.toFixed(precision), unit: "%" },
      details: [
        { label: "原值", value: oldValue.toFixed(precision) },
        { label: "新值", value: newValue.toFixed(precision) },
        { label: "减少量", value: decrease.toFixed(precision) },
        { label: "减少率", value: decreaseRate.toFixed(precision), unit: "%" },
        { label: "剩余比例", value: ((newValue / oldValue) * 100).toFixed(precision), unit: "%" }
      ],
      explanation: `从 ${oldValue} 减少到 ${newValue}，减少率为 ${decreaseRate.toFixed(precision)}%。`,
      tips: [
        "减少率公式：(原值 - 新值) ÷ 原值 × 100%",
        "正值表示减少，负值表示增加",
        "剩余比例 = 新值 ÷ 原值 × 100%",
        decreaseRate > 0 ? "数值呈减少趋势" : "数值呈增长趋势"
      ]
    };
  },

  calculateDiscount(originalPrice, discountPercent, precision) {
    if (!discountPercent && discountPercent !== 0) {
      throw new Error('请输入折扣百分比');
    }

    const discountAmount = originalPrice * (discountPercent / 100);
    const finalPrice = originalPrice - discountAmount;
    const savings = discountAmount;

    return {
      main: { label: "折后价格", value: finalPrice.toFixed(precision), unit: "元" },
      details: [
        { label: "原价", value: originalPrice.toFixed(precision), unit: "元" },
        { label: "折扣", value: discountPercent.toFixed(precision), unit: "%" },
        { label: "优惠金额", value: discountAmount.toFixed(precision), unit: "元" },
        { label: "折后价格", value: finalPrice.toFixed(precision), unit: "元" },
        { label: "节省金额", value: savings.toFixed(precision), unit: "元" }
      ],
      explanation: `原价 ${originalPrice} 元，打 ${(100 - discountPercent).toFixed(1)} 折，折后价格 ${finalPrice.toFixed(precision)} 元。`,
      tips: [
        "折扣计算：原价 × (折扣% ÷ 100)",
        "折后价格 = 原价 - 优惠金额",
        "打几折 = (100 - 折扣%) ÷ 10",
        `节省了 ${savings.toFixed(precision)} 元，相当于原价的 ${discountPercent}%`
      ]
    };
  },

  calculateMarkup(cost, markupPercent, precision) {
    if (!markupPercent && markupPercent !== 0) {
      throw new Error('请输入加价百分比');
    }

    const markupAmount = cost * (markupPercent / 100);
    const sellingPrice = cost + markupAmount;
    const profitMargin = (markupAmount / sellingPrice) * 100;

    return {
      main: { label: "售价", value: sellingPrice.toFixed(precision), unit: "元" },
      details: [
        { label: "成本", value: cost.toFixed(precision), unit: "元" },
        { label: "加价率", value: markupPercent.toFixed(precision), unit: "%" },
        { label: "加价金额", value: markupAmount.toFixed(precision), unit: "元" },
        { label: "售价", value: sellingPrice.toFixed(precision), unit: "元" },
        { label: "利润率", value: profitMargin.toFixed(precision), unit: "%" }
      ],
      explanation: `成本 ${cost} 元，加价 ${markupPercent}%，售价 ${sellingPrice.toFixed(precision)} 元。`,
      tips: [
        "加价计算：成本 × (加价% ÷ 100)",
        "售价 = 成本 + 加价金额",
        "利润率 = 加价金额 ÷ 售价 × 100%",
        `每件商品可获利 ${markupAmount.toFixed(precision)} 元`
      ]
    };
  },

  calculateProportion(value1, value2, precision) {
    if (!value2 || value2 === 0) {
      throw new Error('请输入第二个数值且不能为0');
    }

    const ratio = value1 / value2;
    const percentage1 = (value1 / (value1 + value2)) * 100;
    const percentage2 = (value2 / (value1 + value2)) * 100;

    return {
      main: { label: "比例", value: `${value1}:${value2}`, unit: "" },
      details: [
        { label: "数值1", value: value1.toFixed(precision) },
        { label: "数值2", value: value2.toFixed(precision) },
        { label: "比例", value: `${value1}:${value2}` },
        { label: "比值", value: ratio.toFixed(precision + 1) },
        { label: "数值1占比", value: percentage1.toFixed(precision), unit: "%" },
        { label: "数值2占比", value: percentage2.toFixed(precision), unit: "%" }
      ],
      explanation: `${value1} 与 ${value2} 的比例为 ${value1}:${value2}，比值为 ${ratio.toFixed(precision + 1)}。`,
      tips: [
        "比例表示两个数量的相对关系",
        "比值 = 数值1 ÷ 数值2",
        "占比 = 各数值 ÷ 总和 × 100%",
        ratio > 1 ? "数值1大于数值2" : ratio < 1 ? "数值1小于数值2" : "两个数值相等"
      ]
    };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('百分比计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}${result.main.unit}`,
      path: `/calculators/math/percentage-calculator/index`,
      imageUrl: '/images/share/percentage-calculator.png'
    };
  }
});
