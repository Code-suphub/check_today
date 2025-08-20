/**
 * 投资收益计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('投资收益计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('investment-calculator', {
        refactorStatus: 'in-progress',
        notes: '投资收益计算器页面已创建'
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
        id: "investment-calculator",
        name: "投资收益计算器",
        description: "计算股票、基金、定投等投资收益，支持复利计算和风险评估",
        fields: [
          {
            name: "investmentType",
            label: "投资类型",
            type: "select",
            required: true,
            placeholder: "请选择投资类型",
            options: [
              { value: "lump_sum", label: "一次性投资" },
              { value: "regular_investment", label: "定期定投" },
              { value: "stock_trading", label: "股票交易" },
              { value: "fund_investment", label: "基金投资" }
            ]
          },
          {
            name: "initialAmount",
            label: "初始投资金额",
            type: "number",
            required: true,
            placeholder: "请输入初始投资金额",
            min: 100,
            help: "首次投资的金额，单位：元"
          },
          {
            name: "investmentPeriod",
            label: "投资期限",
            type: "select",
            required: true,
            placeholder: "请选择投资期限",
            options: [
              { value: "1", label: "1年" },
              { value: "3", label: "3年" },
              { value: "5", label: "5年" },
              { value: "10", label: "10年" },
              { value: "20", label: "20年" }
            ]
          },
          {
            name: "expectedReturn",
            label: "预期年化收益率",
            type: "number",
            required: true,
            placeholder: "请输入预期年化收益率",
            min: -50,
            max: 100,
            help: "预期的年化收益率，单位：%（如8表示8%）"
          },
          {
            name: "riskLevel",
            label: "风险等级",
            type: "select",
            required: false,
            placeholder: "请选择风险等级",
            options: [
              { value: "conservative", label: "保守型（低风险）" },
              { value: "balanced", label: "平衡型（中风险）" },
              { value: "aggressive", label: "激进型（高风险）" }
            ]
          }
        ],
        defaultValues: {
          investmentType: "lump_sum",
          initialAmount: "",
          investmentPeriod: "5",
          expectedReturn: "",
          riskLevel: "balanced"
        },
        help: "本计算器支持投资收益计算，包括一次性投资、定期定投、股票交易等"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算投资收益
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算投资收益:', formData);
      
      const result = await this.calculateInvestment(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('investment-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '投资收益计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('investment-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 投资收益计算逻辑
   */
  async calculateInvestment(formData) {
    const {
      investmentType,
      initialAmount,
      investmentPeriod,
      expectedReturn,
      riskLevel = 'balanced'
    } = formData;

    // 输入验证
    if (!initialAmount || initialAmount <= 0) {
      throw new Error('请输入有效的投资金额');
    }

    if (!expectedReturn) {
      throw new Error('请输入预期收益率');
    }

    const principal = parseFloat(initialAmount);
    const years = parseInt(investmentPeriod);
    const annualReturn = parseFloat(expectedReturn) / 100;

    let result;

    switch (investmentType) {
      case 'lump_sum':
        result = this.calculateLumpSumInvestment(principal, annualReturn, years);
        break;
      case 'regular_investment':
        result = this.calculateRegularInvestment(principal, annualReturn, years);
        break;
      case 'stock_trading':
        result = this.calculateStockTrading(principal, annualReturn, years);
        break;
      case 'fund_investment':
        result = this.calculateFundInvestment(principal, annualReturn, years);
        break;
      default:
        result = this.calculateLumpSumInvestment(principal, annualReturn, years);
    }

    // 添加风险评估
    const riskAssessment = this.assessRisk(riskLevel, annualReturn, years);

    return {
      main: {
        label: "投资收益",
        value: result.totalReturn.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "投资类型", value: this.getInvestmentTypeName(investmentType) },
        { label: "初始投资", value: principal.toFixed(2), unit: "元" },
        { label: "投资期限", value: years.toString(), unit: "年" },
        { label: "预期收益率", value: (annualReturn * 100).toFixed(2), unit: "%" },
        { label: "最终价值", value: result.finalValue.toFixed(2), unit: "元" },
        { label: "总收益", value: result.totalReturn.toFixed(2), unit: "元" },
        { label: "收益率", value: result.returnRate.toFixed(2), unit: "%" },
        { label: "年化收益率", value: result.annualizedReturn.toFixed(2), unit: "%" },
        { label: "风险等级", value: this.getRiskLevelName(riskLevel) }
      ],
      explanation: `${this.getInvestmentTypeName(investmentType)}，投资${years}年，预期年化收益率${(annualReturn * 100).toFixed(2)}%。${riskAssessment.description}`,
      tips: [
        "投资有风险，入市需谨慎",
        "历史收益不代表未来表现",
        "建议分散投资降低风险",
        riskAssessment.suggestion,
        years >= 5 ? "长期投资有助于平滑市场波动" : "短期投资风险相对较高"
      ]
    };
  },

  /**
   * 计算一次性投资
   */
  calculateLumpSumInvestment(principal, annualReturn, years) {
    const finalValue = principal * Math.pow(1 + annualReturn, years);
    const totalReturn = finalValue - principal;
    const returnRate = (totalReturn / principal) * 100;
    const annualizedReturn = (Math.pow(finalValue / principal, 1 / years) - 1) * 100;

    return {
      finalValue,
      totalReturn,
      returnRate,
      annualizedReturn
    };
  },

  /**
   * 计算定期定投
   */
  calculateRegularInvestment(monthlyAmount, annualReturn, years) {
    const monthlyReturn = annualReturn / 12;
    const totalMonths = years * 12;
    
    // 定投复利计算
    let finalValue = 0;
    for (let i = 0; i < totalMonths; i++) {
      finalValue += monthlyAmount * Math.pow(1 + monthlyReturn, totalMonths - i);
    }
    
    const totalInvestment = monthlyAmount * totalMonths;
    const totalReturn = finalValue - totalInvestment;
    const returnRate = (totalReturn / totalInvestment) * 100;
    const annualizedReturn = (Math.pow(finalValue / totalInvestment, 1 / years) - 1) * 100;

    return {
      finalValue,
      totalReturn,
      returnRate,
      annualizedReturn,
      totalInvestment
    };
  },

  /**
   * 计算股票交易
   */
  calculateStockTrading(principal, annualReturn, years) {
    const tradingFeeRate = 0.0025; // 0.25%交易费率
    const buyFee = principal * tradingFeeRate;
    const actualInvestment = principal - buyFee;
    
    const grossFinalValue = actualInvestment * Math.pow(1 + annualReturn, years);
    const sellFee = grossFinalValue * tradingFeeRate;
    const finalValue = grossFinalValue - sellFee;
    
    const totalReturn = finalValue - principal;
    const returnRate = (totalReturn / principal) * 100;
    const annualizedReturn = (Math.pow(finalValue / principal, 1 / years) - 1) * 100;

    return {
      finalValue,
      totalReturn,
      returnRate,
      annualizedReturn,
      totalFees: buyFee + sellFee
    };
  },

  /**
   * 计算基金投资
   */
  calculateFundInvestment(principal, annualReturn, years) {
    const managementFeeRate = 0.015; // 1.5%年管理费
    const netReturn = annualReturn - managementFeeRate;
    
    const finalValue = principal * Math.pow(1 + netReturn, years);
    const totalReturn = finalValue - principal;
    const returnRate = (totalReturn / principal) * 100;
    const annualizedReturn = (Math.pow(finalValue / principal, 1 / years) - 1) * 100;
    const totalManagementFees = principal * managementFeeRate * years;

    return {
      finalValue,
      totalReturn,
      returnRate,
      annualizedReturn,
      totalManagementFees
    };
  },

  /**
   * 风险评估
   */
  assessRisk(riskLevel, expectedReturn, years) {
    const riskProfiles = {
      conservative: {
        name: '保守型',
        description: '追求稳定收益，风险较低',
        suggestion: '适合风险承受能力较低的投资者'
      },
      balanced: {
        name: '平衡型',
        description: '平衡风险与收益',
        suggestion: '适合大多数投资者的风险偏好'
      },
      aggressive: {
        name: '激进型',
        description: '追求高收益，承担高风险',
        suggestion: '适合风险承受能力强的投资者'
      }
    };

    return riskProfiles[riskLevel] || riskProfiles.balanced;
  },

  /**
   * 获取投资类型名称
   */
  getInvestmentTypeName(type) {
    const names = {
      lump_sum: '一次性投资',
      regular_investment: '定期定投',
      stock_trading: '股票交易',
      fund_investment: '基金投资'
    };
    return names[type] || type;
  },

  /**
   * 获取风险等级名称
   */
  getRiskLevelName(level) {
    const names = {
      conservative: '保守型',
      balanced: '平衡型',
      aggressive: '激进型'
    };
    return names[level] || level;
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('投资收益计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 收益${result.main.value}元`,
      path: `/calculators/finance/investment-calculator/index`,
      imageUrl: '/images/share/investment-calculator.png'
    };
  }
});
