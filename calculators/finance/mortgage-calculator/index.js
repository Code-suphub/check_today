/**
 * 房贷计算器页面
 */

Page({
  data: {
    loading: true,
    // 贷款类型选项
    loanTypeOptions: [
      { value: "first_home", label: "首套房贷款" },
      { value: "second_home", label: "二套房贷款" },
      { value: "commercial", label: "纯商业贷款" },
      { value: "provident_fund", label: "纯公积金贷款" },
      { value: "combination", label: "组合贷款" }
    ],
    loanTypeIndex: 0,
    
    // 房屋总价
    housePrice: '',
    
    // 首付比例选项
    downPaymentOptions: [
      { value: "0.20", label: "20%" },
      { value: "0.30", label: "30%" },
      { value: "0.40", label: "40%" },
      { value: "0.50", label: "50%" },
      { value: "0.60", label: "60%" }
    ],
    downPaymentIndex: 1, // 默认30%
    
    // 贷款年限选项
    loanYearsOptions: [
      { value: "10", label: "10年" },
      { value: "15", label: "15年" },
      { value: "20", label: "20年" },
      { value: "25", label: "25年" },
      { value: "30", label: "30年" }
    ],
    loanYearsIndex: 4, // 默认30年
    
    // 还款方式选项
    repaymentTypeOptions: [
      { value: "equal_payment", label: "等额本息" },
      { value: "equal_principal", label: "等额本金" }
    ],
    repaymentTypeIndex: 0, // 默认等额本息
    
    // 计算结果
    result: null
  },

  onLoad(options) {
    console.log('房贷计算器页面加载');
    this.setData({ loading: false });
  },

  // 贷款类型选择
  onLoanTypeChange(e) {
    this.setData({
      loanTypeIndex: e.detail.value
    });
  },

  // 房屋总价输入
  onHousePriceInput(e) {
    this.setData({
      housePrice: e.detail.value
    });
  },

  // 首付比例选择
  onDownPaymentChange(e) {
    this.setData({
      downPaymentIndex: e.detail.value
    });
  },

  // 贷款年限选择
  onLoanYearsChange(e) {
    this.setData({
      loanYearsIndex: e.detail.value
    });
  },

  // 还款方式选择
  onRepaymentTypeChange(e) {
    this.setData({
      repaymentTypeIndex: e.detail.value
    });
  },

  // 计算房贷
  onCalculate() {
    const formData = this.getFormData();
    
    if (!this.validateForm(formData)) {
      return;
    }

    try {
      const result = this.calculateMortgage(formData);
      this.setData({ result });
      
      wx.showToast({
        title: '计算完成',
        icon: 'success'
      });
    } catch (error) {
      console.error('计算失败:', error);
      wx.showToast({
        title: error.message || '计算失败',
        icon: 'none'
      });
    }
  },

  // 获取表单数据
  getFormData() {
    const { 
      loanTypeOptions, loanTypeIndex,
      housePrice,
      downPaymentOptions, downPaymentIndex,
      loanYearsOptions, loanYearsIndex,
      repaymentTypeOptions, repaymentTypeIndex
    } = this.data;

    return {
      loanType: loanTypeOptions[loanTypeIndex].value,
      housePrice: housePrice,
      downPaymentRatio: downPaymentOptions[downPaymentIndex].value,
      loanYears: loanYearsOptions[loanYearsIndex].value,
      repaymentType: repaymentTypeOptions[repaymentTypeIndex].value
    };
  },

  // 验证表单
  validateForm(formData) {
    const { housePrice } = formData;
    
    if (!housePrice || housePrice <= 0) {
      wx.showToast({
        title: '请输入有效的房屋总价',
        icon: 'none'
      });
      return false;
    }

    return true;
  },

  // 房贷计算逻辑
  calculateMortgage(formData) {
    const {
      loanType,
      housePrice,
      downPaymentRatio,
      loanYears,
      repaymentType
    } = formData;

    const price = parseFloat(housePrice) * 10000; // 转换为元
    const downRatio = parseFloat(downPaymentRatio);
    const years = parseInt(loanYears);

    // 计算贷款金额
    const downPayment = price * downRatio;
    const loanAmount = price - downPayment;

    // 获取利率
    const interestRate = this.getMortgageRate(loanType);
    const monthlyRate = interestRate / 12;
    const totalMonths = years * 12;

    let monthlyPayment, totalInterest, totalPayment;

    if (repaymentType === 'equal_payment') {
      // 等额本息
      monthlyPayment = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) /
                      (Math.pow(1 + monthlyRate, totalMonths) - 1);
      totalPayment = monthlyPayment * totalMonths;
      totalInterest = totalPayment - loanAmount;
    } else {
      // 等额本金
      const monthlyPrincipal = loanAmount / totalMonths;
      const firstMonthPayment = monthlyPrincipal + loanAmount * monthlyRate;
      const lastMonthPayment = monthlyPrincipal + monthlyPrincipal * monthlyRate;
      monthlyPayment = (firstMonthPayment + lastMonthPayment) / 2; // 平均月供
      totalInterest = loanAmount * monthlyRate * (totalMonths + 1) / 2;
      totalPayment = loanAmount + totalInterest;
    }

    return {
      main: {
        label: "月供金额",
        value: monthlyPayment.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "房屋总价", value: (price / 10000).toFixed(2), unit: "万元" },
        { label: "首付金额", value: (downPayment / 10000).toFixed(2), unit: "万元" },
        { label: "贷款金额", value: (loanAmount / 10000).toFixed(2), unit: "万元" },
        { label: "贷款年限", value: years.toString(), unit: "年" },
        { label: "贷款利率", value: (interestRate * 100).toFixed(2), unit: "%" },
        { label: "还款方式", value: repaymentType === 'equal_payment' ? '等额本息' : '等额本金' },
        { label: "总利息", value: (totalInterest / 10000).toFixed(2), unit: "万元" },
        { label: "还款总额", value: (totalPayment / 10000).toFixed(2), unit: "万元" }
      ],
      explanation: `${this.getLoanTypeName(loanType)}，${repaymentType === 'equal_payment' ? '等额本息' : '等额本金'}还款方式。贷款${years}年，年利率${(interestRate * 100).toFixed(2)}%。`,
      tips: [
        "首套房贷款利率较低，建议优先考虑",
        "公积金贷款利率最低，但额度有限",
        "等额本息月供固定，等额本金前期月供高后期递减",
        "可以考虑提前还款减少利息支出"
      ]
    };
  },

  // 获取房贷利率
  getMortgageRate(loanType) {
    const rates = {
      first_home: 0.049,      // 首套房4.9%
      second_home: 0.054,     // 二套房5.4%
      commercial: 0.049,      // 商业贷款4.9%
      provident_fund: 0.031,  // 公积金贷款3.1%
      combination: 0.040      // 组合贷款平均4.0%
    };
    return rates[loanType] || 0.049;
  },

  // 获取贷款类型名称
  getLoanTypeName(loanType) {
    const names = {
      first_home: '首套房贷款',
      second_home: '二套房贷款',
      commercial: '纯商业贷款',
      provident_fund: '纯公积金贷款',
      combination: '组合贷款'
    };
    return names[loanType] || loanType;
  }
});