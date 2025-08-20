/**
 * 贷款计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('贷款计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('loan-calculator', {
        refactorStatus: 'in-progress',
        notes: '贷款计算器页面已创建'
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
        id: "loan-calculator",
        name: "贷款计算器",
        description: "计算消费贷款、信用卡分期、汽车贷款等各类贷款的月供和利息",
        fields: [
          {
            name: "loanType",
            label: "贷款类型",
            type: "select",
            required: true,
            placeholder: "请选择贷款类型",
            options: [
              { value: "consumer_loan", label: "消费贷款" },
              { value: "credit_card", label: "信用卡分期" },
              { value: "car_loan", label: "汽车贷款" },
              { value: "personal_loan", label: "个人贷款" },
              { value: "business_loan", label: "经营贷款" },
              { value: "education_loan", label: "教育贷款" }
            ]
          },
          {
            name: "loanAmount",
            label: "贷款金额",
            type: "number",
            required: true,
            placeholder: "请输入贷款金额",
            min: 1000,
            max: 10000000,
            help: "需要贷款的金额，单位：元"
          },
          {
            name: "loanTerm",
            label: "贷款期限",
            type: "select",
            required: true,
            placeholder: "请选择贷款期限",
            options: [
              { value: "6", label: "6个月" },
              { value: "12", label: "12个月" },
              { value: "24", label: "24个月" },
              { value: "36", label: "36个月" },
              { value: "48", label: "48个月" },
              { value: "60", label: "60个月" }
            ]
          },
          {
            name: "interestRate",
            label: "年利率",
            type: "number",
            required: true,
            placeholder: "请输入年利率",
            min: 0.1,
            max: 36,
            step: 0.1,
            help: "年利率，单位：%（如12表示12%）"
          },
          {
            name: "repaymentMethod",
            label: "还款方式",
            type: "select",
            required: true,
            placeholder: "请选择还款方式",
            options: [
              { value: "equal_installment", label: "等额本息" },
              { value: "equal_principal", label: "等额本金" },
              { value: "interest_first", label: "先息后本" }
            ]
          }
        ],
        defaultValues: {
          loanType: "consumer_loan",
          loanAmount: "",
          loanTerm: "12",
          interestRate: "",
          repaymentMethod: "equal_installment"
        },
        help: "本计算器支持各类非房贷计算，包括消费贷款、信用卡分期、汽车贷款、经营贷款等"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算贷款
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算贷款:', formData);
      
      const result = await this.calculateLoan(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('loan-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '贷款计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('loan-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 贷款计算逻辑
   */
  async calculateLoan(formData) {
    const {
      loanType,
      loanAmount,
      loanTerm,
      interestRate,
      repaymentMethod
    } = formData;

    // 输入验证
    if (!loanAmount || loanAmount <= 0) {
      throw new Error('请输入有效的贷款金额');
    }

    if (!interestRate || interestRate <= 0) {
      throw new Error('请输入有效的利率');
    }

    const principal = parseFloat(loanAmount);
    const months = parseInt(loanTerm);
    const annualRate = parseFloat(interestRate) / 100;
    const monthlyRate = annualRate / 12;

    let result;

    switch (repaymentMethod) {
      case 'equal_installment':
        result = this.calculateEqualInstallment(principal, monthlyRate, months);
        break;
      case 'equal_principal':
        result = this.calculateEqualPrincipal(principal, monthlyRate, months);
        break;
      case 'interest_first':
        result = this.calculateInterestFirst(principal, monthlyRate, months);
        break;
      default:
        result = this.calculateEqualInstallment(principal, monthlyRate, months);
    }

    const totalPayment = result.totalPayment;
    const totalInterest = totalPayment - principal;
    const interestRate_percent = (totalInterest / principal) * 100;

    return {
      main: {
        label: "月供金额",
        value: result.monthlyPayment.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "贷款类型", value: this.getLoanTypeName(loanType) },
        { label: "贷款金额", value: principal.toFixed(2), unit: "元" },
        { label: "贷款期限", value: months.toString(), unit: "个月" },
        { label: "年利率", value: (annualRate * 100).toFixed(2), unit: "%" },
        { label: "还款方式", value: this.getRepaymentMethodName(repaymentMethod) },
        { label: "月供金额", value: result.monthlyPayment.toFixed(2), unit: "元" },
        { label: "总还款额", value: totalPayment.toFixed(2), unit: "元" },
        { label: "总利息", value: totalInterest.toFixed(2), unit: "元" },
        { label: "利息占比", value: interestRate_percent.toFixed(2), unit: "%" }
      ],
      explanation: `${this.getLoanTypeName(loanType)}，${this.getRepaymentMethodName(repaymentMethod)}还款，贷款${months}个月，年利率${(annualRate * 100).toFixed(2)}%。`,
      tips: [
        "等额本息月供固定，等额本金前期月供高",
        "贷款期限越长，总利息越多",
        "提前还款可以节省利息支出",
        this.getLoanAdvice(loanType, annualRate)
      ]
    };
  },

  /**
   * 等额本息计算
   */
  calculateEqualInstallment(principal, monthlyRate, months) {
    const monthlyPayment = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / 
                          (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = monthlyPayment * months;

    return {
      monthlyPayment,
      totalPayment
    };
  },

  /**
   * 等额本金计算
   */
  calculateEqualPrincipal(principal, monthlyRate, months) {
    const monthlyPrincipal = principal / months;
    const firstMonthPayment = monthlyPrincipal + principal * monthlyRate;
    const lastMonthPayment = monthlyPrincipal + monthlyPrincipal * monthlyRate;
    const averageMonthlyPayment = (firstMonthPayment + lastMonthPayment) / 2;
    
    // 计算总还款额
    let totalPayment = 0;
    let remainingPrincipal = principal;
    
    for (let i = 0; i < months; i++) {
      const monthlyInterest = remainingPrincipal * monthlyRate;
      totalPayment += monthlyPrincipal + monthlyInterest;
      remainingPrincipal -= monthlyPrincipal;
    }

    return {
      monthlyPayment: averageMonthlyPayment,
      totalPayment,
      firstMonthPayment,
      lastMonthPayment
    };
  },

  /**
   * 先息后本计算
   */
  calculateInterestFirst(principal, monthlyRate, months) {
    const monthlyInterest = principal * monthlyRate;
    const lastMonthPayment = principal + monthlyInterest;
    const totalPayment = monthlyInterest * (months - 1) + lastMonthPayment;

    return {
      monthlyPayment: monthlyInterest,
      totalPayment,
      lastMonthPayment
    };
  },

  /**
   * 获取贷款类型名称
   */
  getLoanTypeName(type) {
    const names = {
      consumer_loan: '消费贷款',
      credit_card: '信用卡分期',
      car_loan: '汽车贷款',
      personal_loan: '个人贷款',
      business_loan: '经营贷款',
      education_loan: '教育贷款'
    };
    return names[type] || type;
  },

  /**
   * 获取还款方式名称
   */
  getRepaymentMethodName(method) {
    const names = {
      equal_installment: '等额本息',
      equal_principal: '等额本金',
      interest_first: '先息后本'
    };
    return names[method] || method;
  },

  /**
   * 获取贷款建议
   */
  getLoanAdvice(loanType, annualRate) {
    if (annualRate > 0.24) {
      return '利率较高，建议谨慎考虑';
    } else if (annualRate > 0.15) {
      return '利率偏高，可考虑其他融资方式';
    } else if (annualRate > 0.10) {
      return '利率适中，注意按时还款';
    } else {
      return '利率较低，可考虑适当贷款';
    }
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('贷款计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 月供${result.main.value}元`,
      path: `/calculators/finance/loan-calculator/index`,
      imageUrl: '/images/share/loan-calculator.png'
    };
  }
});
