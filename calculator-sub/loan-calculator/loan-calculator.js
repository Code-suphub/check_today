// 贷款计算器页面
const CalculatorLoan = require('../services/calculator-loan');

Page({
  data: {
    // 贷款类型
    loanTypes: [
      { id: 'consumer', name: '消费贷', icon: '💳' },
      { id: 'credit_card', name: '信用卡', icon: '💰' },
      { id: 'car', name: '车贷', icon: '🚗' },
      { id: 'renovation', name: '装修贷', icon: '🏠' },
      { id: 'business', name: '经营贷', icon: '🏢' },
      { id: 'student', name: '助学贷', icon: '🎓' }
    ],
    selectedLoanType: 'consumer',

    // 还款方式
    repaymentTypes: [
      { id: 'equal_installment', name: '等额本息' },
      { id: 'equal_principal', name: '等额本金' }
    ],

    // 消费贷款参数
    consumerLoan: {
      principal: '',
      annualRate: '',
      termMonths: '',
      repaymentTypeIndex: 0
    },

    // 信用卡分期参数
    creditCard: {
      amount: '',
      termIndex: 3, // 默认12期
      feeRate: '',
      feeTypeIndex: 0
    },
    creditCardTerms: [3, 6, 9, 12, 18, 24],
    feeTypes: [
      { id: 'monthly', name: '按月收取' },
      { id: 'upfront', name: '一次性收取' }
    ],

    // 车贷参数
    carLoan: {
      carPrice: '',
      downPaymentRatio: '',
      annualRate: '',
      termIndex: 2, // 默认36个月
      carTypeIndex: 0
    },
    carLoanTerms: [12, 24, 36, 48, 60],
    carTypes: [
      { id: 'new', name: '新车' },
      { id: 'used', name: '二手车' }
    ],

    // 装修贷参数
    renovationLoan: {
      amount: '',
      annualRate: '',
      termIndex: 2, // 默认36个月
      houseValue: ''
    },
    renovationTerms: [12, 24, 36, 48, 60],

    // 经营贷参数
    businessLoan: {
      amount: '',
      annualRate: '',
      termIndex: 2, // 默认36个月
      typeIndex: 0,
      collateralValue: ''
    },
    businessTerms: [12, 24, 36, 48, 60],
    businessTypes: [
      { id: 'business_mortgage', name: '抵押经营贷' },
      { id: 'business_credit', name: '信用经营贷' }
    ],

    // 助学贷款参数
    studentLoan: {
      amount: '',
      yearsIndex: 1, // 默认4年
      annualRate: '3.15',
      graceMonths: '60',
      repaymentMonths: '156'
    },
    studentYears: [3, 4, 5, 6, 7],

    // 计算状态
    isCalculating: false,
    result: null,
    error: null,
    showSchedule: false
  },

  onLoad(options) {
    console.log('贷款计算器页面加载');
    this.calculator = new CalculatorLoan();
    
    // 如果有传入的贷款类型，设置默认选中
    if (options.type) {
      this.setData({
        selectedLoanType: options.type
      });
    }
  },

  // 选择贷款类型
  onLoanTypeSelect(e) {
    const { type } = e.currentTarget.dataset;
    this.setData({
      selectedLoanType: type,
      result: null,
      error: null
    });
  },

  // 消费贷款输入
  onConsumerLoanInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`consumerLoan.${field}`]: value,
      result: null,
      error: null
    });
  },

  // 还款方式选择
  onRepaymentTypeChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'consumerLoan.repaymentTypeIndex': index,
      result: null,
      error: null
    });
  },

  // 信用卡分期输入
  onCreditCardInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`creditCard.${field}`]: value,
      result: null,
      error: null
    });
  },

  // 信用卡分期期数选择
  onCreditCardTermChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'creditCard.termIndex': index,
      result: null,
      error: null
    });
  },

  // 手续费类型选择
  onFeeTypeChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'creditCard.feeTypeIndex': index,
      result: null,
      error: null
    });
  },

  // 车贷输入
  onCarLoanInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`carLoan.${field}`]: value,
      result: null,
      error: null
    });
  },

  // 车贷期限选择
  onCarLoanTermChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'carLoan.termIndex': index,
      result: null,
      error: null
    });
  },

  // 车辆类型选择
  onCarTypeChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'carLoan.carTypeIndex': index,
      result: null,
      error: null
    });
  },

  // 装修贷输入
  onRenovationLoanInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`renovationLoan.${field}`]: value,
      result: null,
      error: null
    });
  },

  // 装修贷期限选择
  onRenovationTermChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'renovationLoan.termIndex': index,
      result: null,
      error: null
    });
  },

  // 经营贷输入
  onBusinessLoanInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`businessLoan.${field}`]: value,
      result: null,
      error: null
    });
  },

  // 经营贷期限选择
  onBusinessTermChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'businessLoan.termIndex': index,
      result: null,
      error: null
    });
  },

  // 经营贷类型选择
  onBusinessTypeChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'businessLoan.typeIndex': index,
      result: null,
      error: null
    });
  },

  // 助学贷款输入
  onStudentLoanInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`studentLoan.${field}`]: value,
      result: null,
      error: null
    });
  },

  // 助学贷款学制选择
  onStudentYearsChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'studentLoan.yearsIndex': index,
      result: null,
      error: null
    });
  },

  // 开始计算
  async onCalculate() {
    const { selectedLoanType } = this.data;
    
    this.setData({
      isCalculating: true,
      error: null
    });

    try {
      let result;
      
      switch (selectedLoanType) {
        case 'consumer':
          result = await this.calculateConsumerLoan();
          break;
        case 'credit_card':
          result = await this.calculateCreditCardInstallment();
          break;
        case 'car':
          result = await this.calculateCarLoan();
          break;
        case 'renovation':
          result = await this.calculateRenovationLoan();
          break;
        case 'business':
          result = await this.calculateBusinessLoan();
          break;
        case 'student':
          result = await this.calculateStudentLoan();
          break;
        default:
          console.error('未知的贷款类型:', selectedLoanType);
          throw new Error(`不支持的贷款类型: ${selectedLoanType}`);
      }

      // 格式化数字显示
      result = this.formatResult(result);
      
      this.setData({
        result,
        isCalculating: false
      });

      // 显示成功提示
      wx.showToast({
        title: '计算完成',
        icon: 'success'
      });

    } catch (error) {
      console.error('计算失败:', error);
      this.setData({
        error: error.message || '计算失败，请检查输入参数',
        isCalculating: false
      });

      wx.showToast({
        title: '计算失败',
        icon: 'error'
      });
    }
  },

  // 计算消费贷款
  async calculateConsumerLoan() {
    const { consumerLoan, repaymentTypes } = this.data;
    
    // 验证输入
    if (!consumerLoan.principal || !consumerLoan.annualRate || !consumerLoan.termMonths) {
      throw new Error('请填写完整的贷款参数');
    }

    const params = {
      principal: parseFloat(consumerLoan.principal),
      annualRate: parseFloat(consumerLoan.annualRate) / 100, // 转换为小数
      termMonths: parseInt(consumerLoan.termMonths),
      repaymentType: repaymentTypes[consumerLoan.repaymentTypeIndex].id
    };

    return await this.calculator.calculateConsumerLoan(params);
  },

  // 计算信用卡分期
  async calculateCreditCardInstallment() {
    const { creditCard, creditCardTerms, feeTypes } = this.data;
    
    // 验证输入
    if (!creditCard.amount || !creditCard.feeRate) {
      throw new Error('请填写完整的分期参数');
    }

    const params = {
      amount: parseFloat(creditCard.amount),
      termMonths: creditCardTerms[creditCard.termIndex],
      feeRate: parseFloat(creditCard.feeRate) / 100, // 转换为小数
      feeType: feeTypes[creditCard.feeTypeIndex].id
    };

    return await this.calculator.calculateCreditCardInstallment(params);
  },

  // 计算车贷
  async calculateCarLoan() {
    const { carLoan, carLoanTerms, carTypes } = this.data;
    
    // 验证输入
    if (!carLoan.carPrice || !carLoan.downPaymentRatio || !carLoan.annualRate) {
      throw new Error('请填写完整的车贷参数');
    }

    const params = {
      carPrice: parseFloat(carLoan.carPrice),
      downPaymentRatio: parseFloat(carLoan.downPaymentRatio) / 100, // 转换为小数
      annualRate: parseFloat(carLoan.annualRate) / 100, // 转换为小数
      termMonths: carLoanTerms[carLoan.termIndex],
      carType: carTypes[carLoan.carTypeIndex].id,
      loanType: 'bank'
    };

    return await this.calculator.calculateCarLoan(params);
  },

  // 计算装修贷
  async calculateRenovationLoan() {
    const { renovationLoan, renovationTerms } = this.data;
    
    // 验证输入
    if (!renovationLoan.amount || !renovationLoan.annualRate) {
      throw new Error('请填写完整的装修贷参数');
    }

    const params = {
      amount: parseFloat(renovationLoan.amount),
      annualRate: parseFloat(renovationLoan.annualRate) / 100, // 转换为小数
      termMonths: renovationTerms[renovationLoan.termIndex],
      repaymentType: 'equal_installment',
      loanType: 'renovation'
    };

    return await this.calculator.calculateRenovationLoan(params);
  },

  // 计算经营贷
  async calculateBusinessLoan() {
    const { businessLoan, businessTerms, businessTypes } = this.data;
    
    // 验证输入
    if (!businessLoan.amount || !businessLoan.annualRate) {
      throw new Error('请填写完整的经营贷参数');
    }

    const params = {
      amount: parseFloat(businessLoan.amount),
      annualRate: parseFloat(businessLoan.annualRate) / 100, // 转换为小数
      termMonths: businessTerms[businessLoan.termIndex],
      repaymentType: 'equal_installment',
      loanType: businessTypes[businessLoan.typeIndex].id
    };

    // 如果是抵押经营贷，添加抵押物价值
    if (businessTypes[businessLoan.typeIndex].id === 'business_mortgage' && businessLoan.collateralValue) {
      params.collateralValue = parseFloat(businessLoan.collateralValue);
    }

    return await this.calculator.calculateBusinessLoan(params);
  },

  // 计算助学贷款
  async calculateStudentLoan() {
    const { studentLoan, studentYears } = this.data;
    
    // 验证输入
    if (!studentLoan.amount) {
      throw new Error('请填写完整的助学贷款参数');
    }

    const params = {
      amount: parseFloat(studentLoan.amount),
      years: studentYears[studentLoan.yearsIndex],
      annualRate: parseFloat(studentLoan.annualRate) / 100, // 转换为小数
      graceMonths: parseInt(studentLoan.graceMonths),
      repaymentMonths: parseInt(studentLoan.repaymentMonths),
      gracePeriodInterest: true // 宽限期计息
    };

    return await this.calculator.calculateStudentLoan(params);
  },

  // 格式化结果显示
  formatResult(result) {
    const formatNumber = (num) => {
      if (typeof num !== 'number') return num;
      return num.toFixed(2);
    };

    // 格式化主要数值
    if (result.monthlyPayment) {
      result.monthlyPayment = formatNumber(result.monthlyPayment);
    }
    if (result.totalPayment) {
      result.totalPayment = formatNumber(result.totalPayment);
    }
    if (result.totalInterest) {
      result.totalInterest = formatNumber(result.totalInterest);
    }
    if (result.totalFee) {
      result.totalFee = formatNumber(result.totalFee);
    }
    if (result.totalCost) {
      result.totalCost = formatNumber(result.totalCost);
    }

    // 格式化车贷特有字段
    if (result.downPayment) {
      result.downPayment = formatNumber(result.downPayment);
    }
    if (result.loanAmount) {
      result.loanAmount = formatNumber(result.loanAmount);
    }

    // 格式化信用卡分期特有字段
    if (result.monthlyPrincipal) {
      result.monthlyPrincipal = formatNumber(result.monthlyPrincipal);
    }
    if (result.monthlyFee) {
      result.monthlyFee = formatNumber(result.monthlyFee);
    }

    // 格式化实际年化利率为百分比
    if (result.actualAnnualRate) {
      result.actualAnnualRatePercent = (result.actualAnnualRate * 100).toFixed(2);
    }

    // 计算显示用的月供金额
    if (result.monthlyPayment) {
      result.displayMonthlyPayment = result.monthlyPayment;
    } else if (result.monthlyPrincipal && result.monthlyFee) {
      result.displayMonthlyPayment = formatNumber(parseFloat(result.monthlyPrincipal) + parseFloat(result.monthlyFee));
    } else {
      result.displayMonthlyPayment = '0.00';
    }

    // 计算显示用的总支付金额
    result.displayTotalPayment = result.totalPayment || result.totalCost || '0.00';

    // 计算显示用的总利息/费用
    result.displayTotalInterest = result.totalInterest || result.totalFee || '0.00';

    // 格式化还款计划表
    if (result.schedule && Array.isArray(result.schedule)) {
      result.schedule = result.schedule.map(item => ({
        ...item,
        payment: formatNumber(item.payment || item.monthlyPayment || 0),
        principal: formatNumber(item.principal || 0),
        interest: formatNumber(item.interest || item.fee || 0),
        remainingPrincipal: formatNumber(item.remainingPrincipal || 0)
      }));
    }

    return result;
  },

  // 切换还款计划表显示
  onToggleSchedule() {
    this.setData({
      showSchedule: !this.data.showSchedule
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '贷款计算器 - 专业贷款计算工具',
      path: '/calculator-sub/loan-calculator/loan-calculator',
      imageUrl: '/images/loan-calculator-share.png'
    };
  }
});