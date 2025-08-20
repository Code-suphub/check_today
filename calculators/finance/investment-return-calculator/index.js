/**
 * 投资回报计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('投资回报计算器页面加载');
    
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
        id: "investment-return-calculator",
        name: "投资回报计算器",
        description: "计算投资回报率、收益和股票交易费用",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "return", label: "投资回报率计算" },
              { value: "trading_fee", label: "股票交易费用计算" }
            ],
            default: "return"
          },
          {
            name: "investmentType",
            label: "投资类型",
            type: "select",
            required: false,
            placeholder: "请选择投资类型",
            options: [
              { value: "a-stock", label: "A股" },
              { value: "hk-stock", label: "港股通" },
              { value: "us-stock", label: "美股" },
              { value: "fund", label: "基金" },
              { value: "bond", label: "债券" },
              { value: "other", label: "其他" }
            ],
            default: "a-stock",
            help: "不同投资类型的费用结构不同"
          },
          {
            name: "amount",
            label: "投资金额",
            type: "number",
            required: true,
            placeholder: "请输入投资金额",
            min: 100,
            max: 10000000,
            step: 100,
            unit: "元"
          },
          {
            name: "operation",
            label: "操作类型",
            type: "select",
            required: false,
            placeholder: "请选择操作类型",
            options: [
              { value: "buy", label: "买入" },
              { value: "sell", label: "卖出" }
            ],
            default: "buy",
            help: "买入和卖出的费用结构不同"
          },
          {
            name: "investorType",
            label: "投资者类型",
            type: "select",
            required: false,
            placeholder: "请选择投资者类型",
            options: [
              { value: "standard", label: "普通投资者" },
              { value: "vip", label: "VIP客户" },
              { value: "premium", label: "白金客户" }
            ],
            default: "standard",
            help: "不同客户类型享受不同的佣金费率"
          },
          {
            name: "initialInvestment",
            label: "初始投资",
            type: "number",
            required: false,
            placeholder: "请输入初始投资金额",
            min: 100,
            max: 10000000,
            unit: "元",
            help: "用于回报率计算"
          },
          {
            name: "finalValue",
            label: "最终价值",
            type: "number",
            required: false,
            placeholder: "请输入最终价值",
            min: 0,
            max: 100000000,
            unit: "元",
            help: "用于回报率计算"
          },
          {
            name: "investmentPeriod",
            label: "投资期限",
            type: "number",
            required: false,
            placeholder: "请输入投资期限",
            min: 1,
            max: 50,
            unit: "年",
            help: "用于年化收益率计算"
          }
        ],
        defaultValues: {
          calculationType: "return",
          investmentType: "a-stock",
          amount: "",
          operation: "buy",
          investorType: "standard",
          initialInvestment: "",
          finalValue: "",
          investmentPeriod: ""
        },
        help: "本工具支持投资回报率计算和股票交易费用计算"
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
      const result = await this.calculateInvestmentReturn(formData);
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      reject(error);
    }
  },

  async calculateInvestmentReturn(formData) {
    const { calculationType } = formData;

    if (calculationType === 'trading_fee') {
      return this.calculateTradingFees(formData);
    } else {
      return this.calculateReturnRate(formData);
    }
  },

  // 计算投资回报率
  calculateReturnRate(formData) {
    const { initialInvestment, finalValue, investmentPeriod } = formData;

    if (!initialInvestment || !finalValue) {
      throw new Error('请填写初始投资和最终价值');
    }

    const initial = parseFloat(initialInvestment);
    const final = parseFloat(finalValue);
    const period = parseFloat(investmentPeriod) || 1;

    // 计算总回报率
    const totalReturn = final - initial;
    const totalReturnRate = (totalReturn / initial) * 100;

    // 计算年化收益率
    const annualizedReturn = (Math.pow(final / initial, 1 / period) - 1) * 100;

    return {
      main: { label: "年化收益率", value: annualizedReturn.toFixed(2), unit: "%" },
      details: [
        { label: "初始投资", value: initial.toLocaleString(), unit: "元" },
        { label: "最终价值", value: final.toLocaleString(), unit: "元" },
        { label: "投资期限", value: period.toString(), unit: "年" },
        { label: "总收益", value: totalReturn.toLocaleString(), unit: "元" },
        { label: "总回报率", value: totalReturnRate.toFixed(2), unit: "%" },
        { label: "年化收益率", value: annualizedReturn.toFixed(2), unit: "%" }
      ],
      explanation: `投资${period}年，总收益${totalReturn.toLocaleString()}元，年化收益率${annualizedReturn.toFixed(2)}%。`,
      tips: [
        "年化收益率考虑了复利效应",
        "投资有风险，过往业绩不代表未来表现",
        "建议分散投资降低风险",
        "长期投资通常能获得更稳定的收益"
      ]
    };
  },

  // 计算股票交易费用
  calculateTradingFees(formData) {
    const { investmentType, amount, operation, investorType } = formData;

    if (!amount) {
      throw new Error('请输入交易金额');
    }

    const tradingAmount = parseFloat(amount);
    const fees = this.calculateFeesByType(investmentType, tradingAmount, operation, investorType);

    return {
      main: { label: "总费用", value: fees.totalFees.toFixed(2), unit: "元" },
      details: [
        { label: "交易金额", value: tradingAmount.toLocaleString(), unit: "元" },
        { label: "投资类型", value: this.getInvestmentTypeName(investmentType) },
        { label: "操作类型", value: operation === 'buy' ? '买入' : '卖出' },
        { label: "佣金费用", value: fees.commission.toFixed(2), unit: "元" },
        ...(fees.stampTax > 0 ? [{ label: "印花税", value: fees.stampTax.toFixed(2), unit: "元" }] : []),
        ...(fees.transferFee > 0 ? [{ label: "过户费", value: fees.transferFee.toFixed(2), unit: "元" }] : []),
        { label: "总费用", value: fees.totalFees.toFixed(2), unit: "元" },
        { label: "净金额", value: fees.netAmount.toFixed(2), unit: "元" },
        { label: "费用率", value: ((fees.totalFees / tradingAmount) * 100).toFixed(4), unit: "%" }
      ],
      explanation: `${operation === 'buy' ? '买入' : '卖出'}${tradingAmount.toLocaleString()}元${this.getInvestmentTypeName(investmentType)}，总费用${fees.totalFees.toFixed(2)}元。`,
      tips: [
        "不同券商的佣金费率可能不同",
        "大额交易通常能获得更优惠的费率",
        "频繁交易会增加总体费用成本",
        "建议选择费率较低的券商"
      ],
      breakdown: fees
    };
  },

  // 根据投资类型计算费用
  calculateFeesByType(investmentType, amount, operation, investorType) {
    let commission = 0;
    let stampTax = 0;
    let transferFee = 0;

    // 获取佣金费率
    const commissionRate = this.getCommissionRate(investorType);

    switch (investmentType) {
      case 'a-stock':
        // A股费用
        commission = Math.max(amount * commissionRate, 5); // 最低5元
        if (operation === 'sell') {
          stampTax = amount * 0.001; // 卖出时收取0.1%印花税
        }
        transferFee = amount * 0.00002; // 过户费0.002%
        break;

      case 'hk-stock':
        // 港股通费用
        commission = Math.max(amount * commissionRate, 100); // 最低100元
        if (operation === 'sell') {
          stampTax = amount * 0.0013; // 印花税0.13%
        }
        break;

      case 'us-stock':
        // 美股费用（简化）
        commission = Math.max(amount * commissionRate, 0.99); // 最低0.99美元
        break;

      case 'fund':
        // 基金费用
        if (operation === 'buy') {
          commission = amount * 0.0015; // 申购费0.15%
        } else {
          commission = amount * 0.005; // 赎回费0.5%
        }
        break;

      default:
        commission = amount * commissionRate;
    }

    const totalFees = commission + stampTax + transferFee;
    const netAmount = operation === 'buy' ? amount + totalFees : amount - totalFees;

    return {
      commission,
      stampTax,
      transferFee,
      totalFees,
      netAmount
    };
  },

  // 获取佣金费率
  getCommissionRate(investorType) {
    const rates = {
      standard: 0.0003, // 万三
      vip: 0.00025,     // 万二点五
      premium: 0.0002   // 万二
    };
    return rates[investorType] || rates.standard;
  },

  // 获取投资类型名称
  getInvestmentTypeName(type) {
    const names = {
      'a-stock': 'A股',
      'hk-stock': '港股通',
      'us-stock': '美股',
      'fund': '基金',
      'bond': '债券',
      'other': '其他'
    };
    return names[type] || type;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('投资回报计算器计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/finance/investment-return-calculator/index`,
      imageUrl: '/images/share/investment-return-calculator.png'
    };
  }
});