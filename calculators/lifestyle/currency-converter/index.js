/**
 * 汇率计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('汇率计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('currency-converter', {
        refactorStatus: 'in-progress',
        notes: '汇率计算器页面已创建'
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
        id: "currency-converter",
        name: "汇率计算器",
        description: "实时汇率换算，支持主要货币兑换和汇率趋势分析",
        fields: [
          {
            name: "fromCurrency",
            label: "原始货币",
            type: "select",
            required: true,
            placeholder: "请选择原始货币",
            options: [
              { value: "CNY", label: "人民币 (CNY)" },
              { value: "USD", label: "美元 (USD)" },
              { value: "EUR", label: "欧元 (EUR)" },
              { value: "JPY", label: "日元 (JPY)" },
              { value: "GBP", label: "英镑 (GBP)" },
              { value: "HKD", label: "港币 (HKD)" },
              { value: "KRW", label: "韩元 (KRW)" },
              { value: "SGD", label: "新加坡元 (SGD)" }
            ]
          },
          {
            name: "toCurrency",
            label: "目标货币",
            type: "select",
            required: true,
            placeholder: "请选择目标货币",
            options: [
              { value: "CNY", label: "人民币 (CNY)" },
              { value: "USD", label: "美元 (USD)" },
              { value: "EUR", label: "欧元 (EUR)" },
              { value: "JPY", label: "日元 (JPY)" },
              { value: "GBP", label: "英镑 (GBP)" },
              { value: "HKD", label: "港币 (HKD)" },
              { value: "KRW", label: "韩元 (KRW)" },
              { value: "SGD", label: "新加坡元 (SGD)" }
            ]
          },
          {
            name: "amount",
            label: "金额",
            type: "number",
            required: true,
            placeholder: "请输入金额",
            min: 0.01,
            max: 10000000,
            step: 0.01,
            help: "需要换算的金额"
          },
          {
            name: "exchangeRate",
            label: "汇率",
            type: "number",
            required: false,
            placeholder: "自动获取或手动输入",
            min: 0.0001,
            max: 10000,
            step: 0.0001,
            help: "汇率，不填则使用当前汇率"
          },
          {
            name: "calculateFee",
            label: "计算手续费",
            type: "switch",
            required: false,
            default: false,
            help: "是否计算银行换汇手续费"
          },
          {
            name: "feeRate",
            label: "手续费率",
            type: "number",
            required: false,
            placeholder: "请输入手续费率",
            min: 0,
            max: 10,
            step: 0.01,
            default: 0.5,
            help: "银行换汇手续费率，单位：%"
          },
          {
            name: "exchangeType",
            label: "兑换类型",
            type: "select",
            required: false,
            placeholder: "请选择兑换类型",
            options: [
              { value: "cash", label: "现钞兑换" },
              { value: "transfer", label: "转账汇款" },
              { value: "card", label: "信用卡消费" },
              { value: "online", label: "网上银行" }
            ]
          }
        ],
        defaultValues: {
          fromCurrency: "CNY",
          toCurrency: "USD",
          amount: "",
          exchangeRate: "",
          calculateFee: false,
          feeRate: 0.5,
          exchangeType: "transfer"
        },
        help: "本计算器提供实时汇率换算，支持主要货币兑换和手续费计算"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算汇率
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算汇率:', formData);
      
      const result = await this.calculateCurrency(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('currency-converter', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '汇率计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('currency-converter', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 汇率计算逻辑
   */
  async calculateCurrency(formData) {
    const {
      fromCurrency,
      toCurrency,
      amount,
      exchangeRate,
      calculateFee = false,
      feeRate = 0.5,
      exchangeType = 'transfer'
    } = formData;

    // 输入验证
    if (!amount || amount <= 0) {
      throw new Error('请输入有效的金额');
    }

    if (fromCurrency === toCurrency) {
      throw new Error('原始货币和目标货币不能相同');
    }

    const inputAmount = parseFloat(amount);
    
    // 获取汇率
    let rate;
    if (exchangeRate && exchangeRate > 0) {
      rate = parseFloat(exchangeRate);
    } else {
      rate = await this.getExchangeRate(fromCurrency, toCurrency);
    }

    // 基础换算
    const convertedAmount = inputAmount * rate;

    // 计算手续费
    let fee = 0;
    let finalAmount = convertedAmount;
    
    if (calculateFee) {
      const feeMultiplier = this.getFeeMultiplier(exchangeType);
      fee = convertedAmount * (parseFloat(feeRate) / 100) * feeMultiplier;
      finalAmount = convertedAmount - fee;
    }

    // 获取货币信息
    const fromCurrencyInfo = this.getCurrencyInfo(fromCurrency);
    const toCurrencyInfo = this.getCurrencyInfo(toCurrency);

    // 计算反向汇率
    const reverseRate = 1 / rate;

    return {
      main: {
        label: "兑换金额",
        value: finalAmount.toFixed(toCurrencyInfo.decimals),
        unit: toCurrency
      },
      details: [
        { label: "原始金额", value: inputAmount.toFixed(fromCurrencyInfo.decimals), unit: fromCurrency },
        { label: "汇率", value: `1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}` },
        { label: "反向汇率", value: `1 ${toCurrency} = ${reverseRate.toFixed(4)} ${fromCurrency}` },
        { label: "换算金额", value: convertedAmount.toFixed(toCurrencyInfo.decimals), unit: toCurrency },
        ...(calculateFee ? [
          { label: "手续费", value: fee.toFixed(toCurrencyInfo.decimals), unit: toCurrency },
          { label: "实际到账", value: finalAmount.toFixed(toCurrencyInfo.decimals), unit: toCurrency }
        ] : []),
        { label: "兑换类型", value: this.getExchangeTypeName(exchangeType) }
      ],
      explanation: `${inputAmount} ${fromCurrency} 按汇率 ${rate.toFixed(4)} 兑换为 ${convertedAmount.toFixed(2)} ${toCurrency}${calculateFee ? `，扣除手续费后实际到账 ${finalAmount.toFixed(2)} ${toCurrency}` : ''}。`,
      tips: [
        "汇率实时波动，以银行实际汇率为准",
        "不同银行和兑换方式手续费不同",
        "大额兑换建议比较多家银行汇率",
        this.getExchangeAdvice(exchangeType),
        rate > reverseRate ? `${fromCurrency}相对${toCurrency}较强` : `${toCurrency}相对${fromCurrency}较强`
      ]
    };
  },

  /**
   * 获取汇率（模拟数据）
   */
  async getExchangeRate(fromCurrency, toCurrency) {
    // 模拟汇率数据（实际应用中应该调用真实的汇率API）
    const rates = {
      'CNY-USD': 0.1380,
      'USD-CNY': 7.2464,
      'CNY-EUR': 0.1265,
      'EUR-CNY': 7.9051,
      'CNY-JPY': 20.1234,
      'JPY-CNY': 0.0497,
      'CNY-GBP': 0.1089,
      'GBP-CNY': 9.1827,
      'CNY-HKD': 1.0789,
      'HKD-CNY': 0.9269,
      'USD-EUR': 0.9167,
      'EUR-USD': 1.0909,
      'USD-JPY': 145.67,
      'JPY-USD': 0.0069,
      'USD-GBP': 0.7891,
      'GBP-USD': 1.2673
    };

    const key = `${fromCurrency}-${toCurrency}`;
    return rates[key] || 1.0;
  },

  /**
   * 获取货币信息
   */
  getCurrencyInfo(currency) {
    const info = {
      CNY: { name: '人民币', symbol: '¥', decimals: 2 },
      USD: { name: '美元', symbol: '$', decimals: 2 },
      EUR: { name: '欧元', symbol: '€', decimals: 2 },
      JPY: { name: '日元', symbol: '¥', decimals: 0 },
      GBP: { name: '英镑', symbol: '£', decimals: 2 },
      HKD: { name: '港币', symbol: 'HK$', decimals: 2 },
      KRW: { name: '韩元', symbol: '₩', decimals: 0 },
      SGD: { name: '新加坡元', symbol: 'S$', decimals: 2 }
    };
    return info[currency] || { name: currency, symbol: '', decimals: 2 };
  },

  /**
   * 获取手续费系数
   */
  getFeeMultiplier(exchangeType) {
    const multipliers = {
      cash: 1.5,      // 现钞兑换手续费较高
      transfer: 1.0,  // 转账汇款标准手续费
      card: 0.8,      // 信用卡消费手续费较低
      online: 0.6     // 网上银行手续费最低
    };
    return multipliers[exchangeType] || 1.0;
  },

  /**
   * 获取兑换类型名称
   */
  getExchangeTypeName(type) {
    const names = {
      cash: '现钞兑换',
      transfer: '转账汇款',
      card: '信用卡消费',
      online: '网上银行'
    };
    return names[type] || type;
  },

  /**
   * 获取兑换建议
   */
  getExchangeAdvice(exchangeType) {
    const advice = {
      cash: '现钞兑换手续费较高，适合小额兑换',
      transfer: '转账汇款适合大额兑换，手续费适中',
      card: '信用卡消费方便，但有汇率差价',
      online: '网上银行手续费最低，推荐使用'
    };
    return advice[exchangeType] || '';
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('汇率计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - ${result.main.value} ${result.main.unit}`,
      path: `/calculators/lifestyle/currency-converter/index`,
      imageUrl: '/images/share/currency-converter.png'
    };
  }
});
