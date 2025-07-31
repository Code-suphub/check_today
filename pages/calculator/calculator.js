// 计算器主页面逻辑
Page({
  data: {
    calculatorId: '',
    calculatorType: 'basic', // basic, tax, finance
    calculatorTitle: '计算器',

    // 基础计算器数据
    display: '0',
    previousValue: null,
    operation: null,
    waitingForOperand: false,
    history: [],

    // 专门计算器数据
    formData: {},
    result: null,
    showResult: false
  },

  onLoad(options) {
    console.log('计算器页面加载', options);

    const { calculatorId } = options;
    if (calculatorId) {
      this.initializeCalculator(calculatorId);
    } else {
      // 默认显示基础计算器
      this.setData({
        calculatorType: 'basic',
        calculatorTitle: '基础计算器'
      });
    }

    this.loadHistory();
  },

  // 初始化特定计算器
  initializeCalculator(calculatorId) {
    this.setData({
      calculatorId: calculatorId
    });

    switch (calculatorId) {
      case 'personal-income-tax':
        this.setData({
          calculatorType: 'tax',
          calculatorTitle: '个人所得税计算器',
          formData: {
            income: '',
            deduction: 5000,
            specialDeduction: 0,
            additionalDeduction: 0
          }
        });
        this.initEnhancedTaxCalculator();
        break;

      case 'mortgage-calculator':
        this.setData({
          calculatorType: 'finance',
          calculatorTitle: '房贷计算器',
          formData: {
            loanAmount: '',
            loanTerm: 30,
            interestRate: 4.9,
            paymentType: 'equal-payment' // equal-payment 或 equal-principal
          }
        });
        break;

      case 'social-insurance':
        this.initSocialInsuranceCalculator();
        break;

      default:
        this.setData({
          calculatorType: 'basic',
          calculatorTitle: '基础计算器'
        });
        break;
    }
  },

  // 数字按键处理
  onNumber(e) {
    const number = e.currentTarget.dataset.number;
    const { display, waitingForOperand } = this.data;

    if (waitingForOperand) {
      this.setData({
        display: number,
        waitingForOperand: false
      });
    } else {
      this.setData({
        display: display === '0' ? number : display + number
      });
    }
  },

  // 小数点处理
  onDecimal() {
    const { display, waitingForOperand } = this.data;

    if (waitingForOperand) {
      this.setData({
        display: '0.',
        waitingForOperand: false
      });
    } else if (display.indexOf('.') === -1) {
      this.setData({
        display: display + '.'
      });
    }
  },

  // 运算符处理
  onOperator(e) {
    const nextOperator = e.currentTarget.dataset.operator;
    const inputValue = parseFloat(this.data.display);
    const { previousValue, operation } = this.data;

    if (previousValue === null) {
      this.setData({
        previousValue: inputValue
      });
    } else if (operation) {
      const currentValue = previousValue || 0;
      const newValue = this.calculate(currentValue, inputValue, operation);

      this.setData({
        display: String(newValue),
        previousValue: newValue
      });
    }

    this.setData({
      waitingForOperand: true,
      operation: nextOperator
    });
  },

  // 等号处理
  onEquals() {
    const inputValue = parseFloat(this.data.display);
    const { previousValue, operation } = this.data;

    if (previousValue !== null && operation) {
      const newValue = this.calculate(previousValue, inputValue, operation);

      // 保存到历史记录
      this.saveToHistory(`${previousValue} ${operation} ${inputValue} = ${newValue}`);

      this.setData({
        display: String(newValue),
        previousValue: null,
        operation: null,
        waitingForOperand: true
      });
    }
  },

  // 清除处理
  onClear() {
    this.setData({
      display: '0',
      previousValue: null,
      operation: null,
      waitingForOperand: false
    });
  },

  // 删除处理
  onDelete() {
    const { display } = this.data;

    if (display.length > 1) {
      this.setData({
        display: display.slice(0, -1)
      });
    } else {
      this.setData({
        display: '0'
      });
    }
  },

  // 百分号处理
  onPercent() {
    const value = parseFloat(this.data.display);
    this.setData({
      display: String(value / 100)
    });
  },

  // 计算函数
  calculate(firstValue, secondValue, operation) {
    switch (operation) {
      case '+':
        return firstValue + secondValue;
      case '-':
        return firstValue - secondValue;
      case '×':
        return firstValue * secondValue;
      case '÷':
        return secondValue !== 0 ? firstValue / secondValue : 0;
      default:
        return secondValue;
    }
  },

  // 保存到历史记录
  saveToHistory(calculation) {
    const history = this.data.history;
    const newHistory = [{
      id: Date.now(),
      calculation: calculation,
      timestamp: new Date().toLocaleString()
    }, ...history.slice(0, 99)]; // 最多保存100条记录

    this.setData({
      history: newHistory
    });

    // 保存到本地存储
    wx.setStorageSync('calculator_history', newHistory);
  },

  // 加载历史记录
  loadHistory() {
    try {
      const history = wx.getStorageSync('calculator_history') || [];
      this.setData({
        history: history
      });
    } catch (error) {
      console.error('加载历史记录失败:', error);
    }
  },

  // 表单输入处理
  onFormInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;

    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 计算个人所得税
  calculatePersonalTax() {
    const { income, deduction, specialDeduction, additionalDeduction } = this.data.formData;

    if (!income || income <= 0) {
      wx.showToast({
        title: '请输入有效收入',
        icon: 'error'
      });
      return;
    }

    const monthlyIncome = parseFloat(income);
    const monthlyDeduction = parseFloat(deduction) || 5000;
    const monthlySpecialDeduction = parseFloat(specialDeduction) || 0;
    const monthlyAdditionalDeduction = parseFloat(additionalDeduction) || 0;

    // 计算应纳税所得额
    const taxableIncome = monthlyIncome - monthlyDeduction - monthlySpecialDeduction - monthlyAdditionalDeduction;

    let tax = 0;
    let rate = 0;
    let quickDeduction = 0;

    if (taxableIncome <= 0) {
      tax = 0;
      rate = 0;
    } else if (taxableIncome <= 3000) {
      rate = 3;
      quickDeduction = 0;
      tax = taxableIncome * 0.03;
    } else if (taxableIncome <= 12000) {
      rate = 10;
      quickDeduction = 210;
      tax = taxableIncome * 0.1 - 210;
    } else if (taxableIncome <= 25000) {
      rate = 20;
      quickDeduction = 1410;
      tax = taxableIncome * 0.2 - 1410;
    } else if (taxableIncome <= 35000) {
      rate = 25;
      quickDeduction = 2660;
      tax = taxableIncome * 0.25 - 2660;
    } else if (taxableIncome <= 55000) {
      rate = 30;
      quickDeduction = 4410;
      tax = taxableIncome * 0.3 - 4410;
    } else if (taxableIncome <= 80000) {
      rate = 35;
      quickDeduction = 7160;
      tax = taxableIncome * 0.35 - 7160;
    } else {
      rate = 45;
      quickDeduction = 15160;
      tax = taxableIncome * 0.45 - 15160;
    }

    const afterTaxIncome = monthlyIncome - tax;

    this.setData({
      result: {
        monthlyIncome: monthlyIncome.toFixed(2),
        taxableIncome: Math.max(0, taxableIncome).toFixed(2),
        tax: Math.max(0, tax).toFixed(2),
        afterTaxIncome: afterTaxIncome.toFixed(2),
        rate: rate,
        quickDeduction: quickDeduction
      },
      showResult: true
    });
  },

  // 计算房贷
  calculateMortgage() {
    const { loanAmount, loanTerm, interestRate, paymentType } = this.data.formData;

    if (!loanAmount || loanAmount <= 0) {
      wx.showToast({
        title: '请输入有效贷款金额',
        icon: 'error'
      });
      return;
    }

    const principal = parseFloat(loanAmount);
    const years = parseInt(loanTerm) || 30;
    const rate = parseFloat(interestRate) / 100 / 12; // 月利率
    const months = years * 12;

    let monthlyPayment = 0;
    let totalPayment = 0;
    let totalInterest = 0;

    if (paymentType === 'equal-payment') {
      // 等额本息
      monthlyPayment = principal * rate * Math.pow(1 + rate, months) / (Math.pow(1 + rate, months) - 1);
      totalPayment = monthlyPayment * months;
      totalInterest = totalPayment - principal;
    } else {
      // 等额本金
      const monthlyPrincipal = principal / months;
      totalPayment = principal + (principal * rate * (months + 1) / 2);
      totalInterest = totalPayment - principal;
      monthlyPayment = monthlyPrincipal + principal * rate; // 首月还款
    }

    this.setData({
      result: {
        loanAmount: principal.toFixed(2),
        monthlyPayment: monthlyPayment.toFixed(2),
        totalPayment: totalPayment.toFixed(2),
        totalInterest: totalInterest.toFixed(2),
        paymentType: paymentType === 'equal-payment' ? '等额本息' : '等额本金'
      },
      showResult: true
    });
  },

  // 执行计算
  onCalculate() {
    const { calculatorType } = this.data;

    switch (calculatorType) {
      case 'tax':
        this.calculatePersonalTax();
        break;
      case 'finance':
        this.calculateMortgage();
        break;
      default:
        break;
    }
  },

  // 初始化增强版个税计算器
  async initEnhancedTaxCalculator() {
    try {
      const EnhancedTaxCalculator = require('../../services/calculator-tax-enhanced');
      this.enhancedTaxCalculator = new EnhancedTaxCalculator();
      await this.enhancedTaxCalculator.initialize();

      // 加载地区选项
      const regionalRates = await this.enhancedTaxCalculator.loadRegionalRates();

      this.setData({
        // 增强版个税计算器数据
        enhancedTaxData: {
          monthlyIncome: '',
          selectedRegion: 'default',
          selectedRegionName: '全国默认',
          minBaseAmount: '以当地标准为准',
          regions: regionalRates.regions || [],

          // 五险一金设置
          socialInsuranceSettings: {
            useRegionalRates: true,
            displayRates: {
              pension: '8.0',
              pensionCompany: '16.0',
              medical: '2.0',
              medicalCompany: '10.0',
              unemployment: '0.2',
              unemploymentCompany: '0.8',
              housingFund: '12.0',
              housingFundCompany: '12.0',
              supplementaryHousingFund: '0.0',
              supplementaryHousingFundCompany: '0.0'
            },
            customRates: {
              pension: '',
              pensionCompany: '',
              medical: '',
              medicalCompany: '',
              unemployment: '',
              unemploymentCompany: '',
              housingFund: '',
              housingFundCompany: '',
              supplementaryHousingFund: '0',
              supplementaryHousingFundCompany: '0'
            }
          },

          // 专项附加扣除选择
          additionalDeductions: {
            childEducation: { enabled: false, count: 0 },
            continuingEducation: { enabled: false, type: 'academic' },
            seriousIllness: { enabled: false, amount: 0 },
            housingLoanInterest: { enabled: false },
            housingRent: { enabled: false, cityTier: 'tier3' },
            elderlySupport: { enabled: false, isOnlyChild: true, shareAmount: 0 }
          },

          // 计算结果
          calculationResult: null,
          showDetails: false,

          // 年度计算
          showAnnualCalculation: false,
          annualIncomes: Array(12).fill(''),
          annualResult: null,
          
          // 年度收入设置
          annualIncomeMode: 'unified', // 'unified' 统一收入, 'detailed' 详细设置
          unifiedMonthlyIncome: '', // 统一月收入
          yearEndBonus: '', // 年终奖
          extraIncome: '', // 额外收益
          yearEndBonusMonth: 11, // 年终奖发放月份（默认12月，索引11）
          extraIncomeMonth: 11, // 额外收益发放月份（默认12月，索引11）
          
          // 专项附加扣除展开状态
          showDeductionDetails: false,
          monthlyDeductionExpanded: false, // 月度计算专项附加扣除展开状态

          // UI状态
          activeTab: 'monthly',
          showRegionPicker: false
        }
      });
      
      // 初始化时更新地区费率显示
      await this.updateRegionalRates('default');
    } catch (error) {
      console.error('初始化增强版个税计算器失败:', error);
    }
  },

  // 初始化五险一金计算器
  async initSocialInsuranceCalculator() {
    try {
      const SocialInsuranceCalculator = require('../../services/calculator-social-insurance');
      this.socialInsuranceCalculator = new SocialInsuranceCalculator();

      this.setData({
        calculatorType: 'social-insurance',
        calculatorTitle: '五险一金计算器',

        // 五险一金计算器数据
        socialInsuranceData: {
          salary: '',
          selectedRegion: 'beijing',
          regions: this.socialInsuranceCalculator.getSupportedRegions(),
          baseAmount: '',
          industryRisk: 'low',
          housingFundRate: 0.12,
          includeMajorMedical: true,

          // 计算结果
          calculationResult: null,

          // UI状态
          showRegionPicker: false,
          showRiskPicker: false,
          showDetails: false
        }
      });
    } catch (error) {
      console.error('初始化五险一金计算器失败:', error);
    }
  },

  // 增强版个税计算器方法
  onEnhancedIncomeInput(e) {
    this.setData({
      'enhancedTaxData.monthlyIncome': e.detail.value
    });
  },

  onRegionChange(e) {
    const regionIndex = e.detail.value;
    const selectedRegion = this.data.enhancedTaxData.regions[regionIndex];
    this.setData({
      'enhancedTaxData.selectedRegion': selectedRegion.code,
      'enhancedTaxData.showRegionPicker': false
    });
  },

  showRegionPicker() {
    this.setData({
      'enhancedTaxData.showRegionPicker': true
    });
  },

  hideRegionPicker() {
    this.setData({
      'enhancedTaxData.showRegionPicker': false
    });
  },

  selectRegion(e) {
    const { code, name } = e.currentTarget.dataset;
    
    // 更新地区选择
    this.setData({
      'enhancedTaxData.selectedRegion': code,
      'enhancedTaxData.selectedRegionName': name,
      'enhancedTaxData.showRegionPicker': false
    });
    
    // 如果使用地区费率，更新默认值
    if (this.data.enhancedTaxData.socialInsuranceSettings.useRegionalRates) {
      this.updateRegionalRates(code);
    }
  },

  // 更新地区费率
  async updateRegionalRates(regionCode) {
    try {
      if (!this.enhancedTaxCalculator) {
        await this.initEnhancedTaxCalculator();
      }
      
      const regionalRates = this.enhancedTaxCalculator.getRegionalInsuranceRates(regionCode);
      
      // 获取最低缴纳基数
      let minBaseAmount = '以当地标准为准';
      if (regionalRates.minBase) {
        minBaseAmount = `${regionalRates.minBase.toLocaleString()}元`;
      }
      
      // 更新显示的费率值（仅用于显示，不影响自定义费率）
      this.setData({
        'enhancedTaxData.socialInsuranceSettings.displayRates': {
          pension: (regionalRates.pension * 100).toFixed(1),
          pensionCompany: ((regionalRates.pensionCompany || regionalRates.pension * 2) * 100).toFixed(1),
          medical: (regionalRates.medical * 100).toFixed(1),
          medicalCompany: ((regionalRates.medicalCompany || regionalRates.medical * 5) * 100).toFixed(1),
          unemployment: (regionalRates.unemployment * 100).toFixed(1),
          unemploymentCompany: ((regionalRates.unemploymentCompany || regionalRates.unemployment * 4) * 100).toFixed(1),
          housingFund: (regionalRates.housingFund * 100).toFixed(1),
          housingFundCompany: ((regionalRates.housingFundCompany || regionalRates.housingFund) * 100).toFixed(1),
          supplementaryHousingFund: ((regionalRates.supplementaryHousingFund || 0) * 100).toFixed(1),
          supplementaryHousingFundCompany: ((regionalRates.supplementaryHousingFundCompany || 0) * 100).toFixed(1)
        },
        'enhancedTaxData.minBaseAmount': minBaseAmount
      });
    } catch (error) {
      console.error('更新地区费率失败:', error);
    }
  },

  toggleDeduction(e) {
    const { type } = e.currentTarget.dataset;
    const key = `enhancedTaxData.additionalDeductions.${type}.enabled`;
    const currentValue = this.data.enhancedTaxData.additionalDeductions[type].enabled;

    this.setData({
      [key]: !currentValue
    });
  },

  setDeductionParam(e) {
    const { type, param } = e.currentTarget.dataset;
    let value = e.detail.value;

    // 处理picker选择
    if (e.detail.value !== undefined && Array.isArray(e.detail.value)) {
      if (param === 'type') {
        value = e.detail.value[0] === 0 ? 'academic' : 'professional';
      } else if (param === 'cityTier') {
        const tiers = ['tier1', 'tier2', 'tier3'];
        value = tiers[e.detail.value[0]];
      }
    } else if (param === 'isOnlyChild') {
      value = e.detail.value;
    } else if (param === 'count' || param === 'amount' || param === 'shareAmount') {
      value = Number(value);
    }

    const key = `enhancedTaxData.additionalDeductions.${type}.${param}`;
    this.setData({
      [key]: value
    });
  },

  toggleRegionalRates() {
    this.setData({
      'enhancedTaxData.socialInsuranceSettings.useRegionalRates': !this.data.enhancedTaxData.socialInsuranceSettings.useRegionalRates
    });
  },

  setCustomRate(e) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    const key = `enhancedTaxData.socialInsuranceSettings.customRates.${type}`;

    this.setData({
      [key]: value
    });
  },

  async calculateEnhancedTax() {
    const { enhancedTaxData } = this.data;

    if (!enhancedTaxData.monthlyIncome) {
      wx.showToast({
        title: '请输入月收入',
        icon: 'error'
      });
      return;
    }

    try {
      const params = {
        monthlyIncome: Number(enhancedTaxData.monthlyIncome),
        region: enhancedTaxData.selectedRegion,
        socialInsuranceOptions: {},
        additionalDeductionSelections: enhancedTaxData.additionalDeductions,
        customSocialInsuranceRates: enhancedTaxData.socialInsuranceSettings.useRegionalRates ? {} : this.getCustomRates()
      };

      const result = await this.enhancedTaxCalculator.calculateDetailedMonthlyTax(params);

      // 格式化所有数值，避免在WXML中使用toFixed()
      await this.formatTaxResult(result);

      // 添加调试信息
      console.log('计算结果:', result);
      console.log('社保详情:', result.socialInsurance);
      console.log('社保详情是否为数组:', Array.isArray(result.socialInsurance?.details));

      this.setData({
        'enhancedTaxData.calculationResult': result,
        'enhancedTaxData.showDetails': false,
        showResult: true
      });

    } catch (error) {
      console.error('计算失败:', error);
      wx.showToast({
        title: '计算失败',
        icon: 'error'
      });
    }
  },

  // 格式化税务计算结果，避免在WXML中使用复杂表达式
  async formatTaxResult(result) {
    try {
      // 格式化主要数值
      if (typeof result.afterTaxIncome === 'number') {
        result.afterTaxIncomeFormatted = result.afterTaxIncome.toFixed(2);
      }
      if (typeof result.tax === 'number') {
        result.taxFormatted = result.tax.toFixed(2);
      }
      if (typeof result.monthlyIncome === 'number') {
        result.monthlyIncomeFormatted = result.monthlyIncome.toFixed(2);
      }
      if (typeof result.taxableIncome === 'number') {
        result.taxableIncomeFormatted = result.taxableIncome.toFixed(2);
      }

      // 格式化百分比
      if (typeof result.effectiveRate === 'number') {
        result.effectiveRatePercent = (result.effectiveRate * 100).toFixed(2);
      }
      if (typeof result.marginalRate === 'number') {
        result.marginalRatePercent = (result.marginalRate * 100).toFixed(0);
      }

      // 格式化扣除详情
      if (result.deductionDetails && result.deductionDetails.basicDeduction && typeof result.deductionDetails.basicDeduction.amount === 'number') {
        result.deductionDetails.basicDeduction.amountFormatted = result.deductionDetails.basicDeduction.amount.toFixed(2);
      }
    } catch (error) {
      console.error('格式化主要数值时出错:', error);
    }

    try {
      // 格式化社保详情，并获取企业缴费数据
      if (result.socialInsurance) {
        if (typeof result.socialInsurance.totalAmount === 'number') {
          result.socialInsurance.totalAmountFormatted = result.socialInsurance.totalAmount.toFixed(2);
        }

        // 使用五险一金计算器获取完整的个人和企业缴费数据
        await this.enhanceSocialInsuranceDetails(result);
      }
    } catch (error) {
      console.error('格式化社保详情时出错:', error);
    }

    try {
      // 格式化专项附加扣除
      if (result.additionalDeductions) {
        if (typeof result.additionalDeductions.totalMonthlyAmount === 'number') {
          result.additionalDeductions.totalMonthlyAmountFormatted = result.additionalDeductions.totalMonthlyAmount.toFixed(2);
        }
        if (result.additionalDeductions.summary && Array.isArray(result.additionalDeductions.summary)) {
          result.additionalDeductions.summary.forEach(item => {
            if (typeof item.monthlyAmount === 'number') {
              item.monthlyAmountFormatted = item.monthlyAmount.toFixed(2);
            }
          });
        }
      }
    } catch (error) {
      console.error('格式化专项附加扣除时出错:', error);
    }

    try {
      // 格式化年度结果
      if (result.annualResult && result.annualResult.summary) {
        const summary = result.annualResult.summary;
        if (typeof summary.totalIncome === 'number') {
          summary.totalIncomeFormatted = summary.totalIncome.toFixed(2);
        }
        if (typeof summary.totalTax === 'number') {
          summary.totalTaxFormatted = summary.totalTax.toFixed(2);
        }
        if (typeof summary.totalAfterTax === 'number') {
          summary.totalAfterTaxFormatted = summary.totalAfterTax.toFixed(2);
        }
        if (typeof summary.averageAfterTaxIncome === 'number') {
          summary.averageAfterTaxIncomeFormatted = summary.averageAfterTaxIncome.toFixed(2);
        }

        if (result.annualResult.monthlyDetails && Array.isArray(result.annualResult.monthlyDetails)) {
          result.annualResult.monthlyDetails.forEach(item => {
            if (typeof item.monthlyIncome === 'number') {
              item.monthlyIncomeFormatted = item.monthlyIncome.toFixed(2);
            }
            if (typeof item.tax === 'number') {
              item.taxFormatted = item.tax.toFixed(2);
            }
            if (typeof item.afterTaxIncome === 'number') {
              item.afterTaxIncomeFormatted = item.afterTaxIncome.toFixed(2);
            }
          });
        }
      }
    } catch (error) {
      console.error('格式化年度结果时出错:', error);
    }
  },

  // 增强社保详情，添加企业缴费数据
  async enhanceSocialInsuranceDetails(result) {
    try {
      // 如果没有初始化五险一金计算器，先初始化
      if (!this.socialInsuranceCalculator) {
        const SocialInsuranceCalculator = require('../../services/calculator-social-insurance');
        this.socialInsuranceCalculator = new SocialInsuranceCalculator();
      }

      // 使用五险一金计算器获取完整数据
      const fullSocialInsuranceResult = this.socialInsuranceCalculator.calculateSocialInsurance({
        salary: result.monthlyIncome,
        region: 'beijing', // 默认使用北京，后续可以根据用户选择调整
        baseAmount: result.monthlyIncome
      });

      // 处理社保详情：如果是对象，转换为数组
      let detailsArray = [];

      if (result.socialInsurance.details) {
        if (Array.isArray(result.socialInsurance.details)) {
          detailsArray = result.socialInsurance.details;
        } else if (typeof result.socialInsurance.details === 'object') {
          detailsArray = Object.values(result.socialInsurance.details);
        }
      }

      // 增强每个详情项，添加企业缴费数据
      const enhancedDetails = detailsArray.map(item => {
        // 根据保险类型匹配五险一金计算器的结果
        let companyData = null;

        if (item.name.includes('养老')) {
          companyData = fullSocialInsuranceResult.pension;
        } else if (item.name.includes('医疗')) {
          companyData = fullSocialInsuranceResult.medical;
        } else if (item.name.includes('失业')) {
          companyData = fullSocialInsuranceResult.unemployment;
        } else if (item.name.includes('公积金')) {
          companyData = fullSocialInsuranceResult.housingFund;
        }

        return {
          ...item,
          // 个人缴费数据（格式化）
          personalRate: typeof item.rate === 'number' ? (item.rate * 100).toFixed(2) : '0.00',
          personalAmount: typeof item.amount === 'number' ? item.amount.toFixed(2) : '0.00',

          // 企业缴费数据（从五险一金计算器获取）
          companyRate: companyData ? (companyData.companyRate * 100).toFixed(2) : '0.00',
          companyAmount: companyData ? companyData.companyAmount.toFixed(2) : '0.00',

          // 保持向后兼容
          ratePercent: typeof item.rate === 'number' ? (item.rate * 100).toFixed(2) : '0.00',
          amountFormatted: typeof item.amount === 'number' ? item.amount.toFixed(2) : '0.00'
        };
      });

      // 更新社保详情
      result.socialInsurance.details = enhancedDetails;

      // 添加企业缴费总额
      result.socialInsurance.totalCompanyAmount = fullSocialInsuranceResult.totalCompanyAmount;
      result.socialInsurance.totalCompanyAmountFormatted = fullSocialInsuranceResult.totalCompanyAmount.toFixed(2);

    } catch (error) {
      console.error('增强社保详情时出错:', error);

      // 如果增强失败，使用原有的简单格式化逻辑
      if (result.socialInsurance.details) {
        let detailsArray;

        if (Array.isArray(result.socialInsurance.details)) {
          detailsArray = result.socialInsurance.details;
        } else if (typeof result.socialInsurance.details === 'object') {
          detailsArray = Object.values(result.socialInsurance.details);
        }

        if (detailsArray && Array.isArray(detailsArray)) {
          detailsArray.forEach(item => {
            if (typeof item.rate === 'number') {
              item.ratePercent = (item.rate * 100).toFixed(2);
            }
            if (typeof item.amount === 'number') {
              item.amountFormatted = item.amount.toFixed(2);
            }
          });

          result.socialInsurance.details = detailsArray;
        }
      }
    }
  },

  getCustomRates() {
    const rates = {};
    const customRates = this.data.enhancedTaxData.socialInsuranceSettings.customRates;

    Object.keys(customRates).forEach(key => {
      if (customRates[key]) {
        rates[key] = Number(customRates[key]) / 100;
      }
    });

    return rates;
  },

  toggleDetails() {
    this.setData({
      'enhancedTaxData.showDetails': !this.data.enhancedTaxData.showDetails
    });
  },

  switchToAnnual() {
    this.setData({
      'enhancedTaxData.activeTab': 'annual',
      'enhancedTaxData.annualIncomes': Array(12).fill(this.data.enhancedTaxData.monthlyIncome || '')
    });
  },

  switchToMonthly() {
    this.setData({
      'enhancedTaxData.activeTab': 'monthly'
    });
  },

  setAnnualIncome(e) {
    const { month } = e.currentTarget.dataset;
    const value = e.detail.value;
    const annualIncomes = [...this.data.enhancedTaxData.annualIncomes];
    annualIncomes[month] = value;

    this.setData({
      'enhancedTaxData.annualIncomes': annualIncomes
    });
  },

  // 切换年度收入模式
  toggleAnnualIncomeMode() {
    const currentMode = this.data.enhancedTaxData.annualIncomeMode;
    const newMode = currentMode === 'unified' ? 'detailed' : 'unified';
    
    this.setData({
      'enhancedTaxData.annualIncomeMode': newMode
    });
    
    // 如果切换到统一模式，使用统一收入填充所有月份
    if (newMode === 'unified') {
      this.fillUnifiedIncome();
    }
  },

  // 使用统一收入填充所有月份
  fillUnifiedIncome() {
    const unifiedIncome = this.data.enhancedTaxData.unifiedMonthlyIncome || '';
    this.setData({
      'enhancedTaxData.annualIncomes': Array(12).fill(unifiedIncome)
    });
  },

  // 设置统一月收入
  setUnifiedMonthlyIncome(e) {
    const value = e.detail.value;
    this.setData({
      'enhancedTaxData.unifiedMonthlyIncome': value
    });
    
    // 自动填充到所有月份
    this.setData({
      'enhancedTaxData.annualIncomes': Array(12).fill(value)
    });
  },

  // 设置年终奖
  setYearEndBonus(e) {
    this.setData({
      'enhancedTaxData.yearEndBonus': e.detail.value
    });
  },

  // 设置额外收益
  setExtraIncome(e) {
    this.setData({
      'enhancedTaxData.extraIncome': e.detail.value
    });
  },

  // 设置年终奖发放月份
  setYearEndBonusMonth(e) {
    this.setData({
      'enhancedTaxData.yearEndBonusMonth': e.detail.value
    });
  },

  // 设置额外收益发放月份
  setExtraIncomeMonth(e) {
    this.setData({
      'enhancedTaxData.extraIncomeMonth': e.detail.value
    });
  },

  // 切换专项附加扣除展开状态
  toggleDeductionDetails() {
    this.setData({
      'enhancedTaxData.showDeductionDetails': !this.data.enhancedTaxData.showDeductionDetails
    });
  },

  fillSameIncome() {
    const firstIncome = this.data.enhancedTaxData.annualIncomes[0] || this.data.enhancedTaxData.monthlyIncome || '';
    this.setData({
      'enhancedTaxData.annualIncomes': Array(12).fill(firstIncome)
    });
  },

  // 格式化年度计算结果
  async formatAnnualResult(result) {
    try {
      if (result && result.summary) {
        const summary = result.summary;
        if (typeof summary.totalIncome === 'number') {
          summary.totalIncomeFormatted = summary.totalIncome.toFixed(2);
        }
        if (typeof summary.totalTax === 'number') {
          summary.totalTaxFormatted = summary.totalTax.toFixed(2);
        }
        if (typeof summary.totalAfterTax === 'number') {
          summary.totalAfterTaxFormatted = summary.totalAfterTax.toFixed(2);
        }
        if (typeof summary.averageAfterTaxIncome === 'number') {
          summary.averageAfterTaxIncomeFormatted = summary.averageAfterTaxIncome.toFixed(2);
        }
      }

      if (result && result.monthlyDetails && Array.isArray(result.monthlyDetails)) {
        let cumulativeTax = 0;
        let cumulativeBalance = 0;
        let cumulativePersonalInsurance = 0;
        let cumulativeCompanyInsurance = 0;
        
        // 增强每个月的社保详情
        for (let i = 0; i < result.monthlyDetails.length; i++) {
          const item = result.monthlyDetails[i];

          // 格式化基本数值
          if (typeof item.monthlyIncome === 'number') {
            item.monthlyIncomeFormatted = item.monthlyIncome.toFixed(2);
            
            // 标记年终奖和额外收益
            const { enhancedTaxData } = this.data;
            if (i === enhancedTaxData.yearEndBonusMonth && enhancedTaxData.yearEndBonus) {
              item.hasYearEndBonus = true;
              item.yearEndBonusAmount = Number(enhancedTaxData.yearEndBonus);
              item.yearEndBonusFormatted = item.yearEndBonusAmount.toFixed(2);
            }
            if (i === enhancedTaxData.extraIncomeMonth && enhancedTaxData.extraIncome) {
              item.hasExtraIncome = true;
              item.extraIncomeAmount = Number(enhancedTaxData.extraIncome);
              item.extraIncomeFormatted = item.extraIncomeAmount.toFixed(2);
            }
          }
          if (typeof item.tax === 'number') {
            item.taxFormatted = item.tax.toFixed(2);
            // 计算累计税额
            cumulativeTax += item.tax;
            item.cumulativeTaxFormatted = cumulativeTax.toFixed(2);
          }
          if (typeof item.afterTaxIncome === 'number') {
            item.afterTaxIncomeFormatted = item.afterTaxIncome.toFixed(2);
            // 计算本月结余（累计税后收入）
            cumulativeBalance += item.afterTaxIncome;
            item.monthlyBalanceFormatted = cumulativeBalance.toFixed(2);
          }

          // 增强社保详情
          if (item.socialInsurance) {
            await this.enhanceSocialInsuranceDetailsForMonth(item);
            
            // 计算五险一金累计
            if (typeof item.socialInsurance.totalAmount === 'number') {
              cumulativePersonalInsurance += item.socialInsurance.totalAmount;
              item.socialInsurance.cumulativePersonalAmountFormatted = cumulativePersonalInsurance.toFixed(2);
              
              // 计算五险一金结余总计（累计个人缴费作为结余）
              item.socialInsurance.cumulativeTotalAmountFormatted = cumulativePersonalInsurance.toFixed(2);
            }
            if (typeof item.socialInsurance.totalCompanyAmount === 'number') {
              cumulativeCompanyInsurance += item.socialInsurance.totalCompanyAmount;
              item.socialInsurance.cumulativeCompanyAmountFormatted = cumulativeCompanyInsurance.toFixed(2);
            }
            
            // 为每个详情项添加累计金额（作为结余）
            if (item.socialInsurance.details && Array.isArray(item.socialInsurance.details)) {
              item.socialInsurance.details.forEach(detail => {
                if (typeof detail.personalAmount === 'number') {
                  // 计算从年初到当月该项目的累计缴费
                  let cumulativeForThisItem = 0;
                  for (let j = 0; j <= i; j++) {
                    const monthDetail = result.monthlyDetails[j];
                    if (monthDetail.socialInsurance && monthDetail.socialInsurance.details) {
                      const sameItem = monthDetail.socialInsurance.details.find(d => d.name === detail.name);
                      if (sameItem && typeof sameItem.personalAmount === 'number') {
                        cumulativeForThisItem += sameItem.personalAmount;
                      }
                    }
                  }
                  detail.cumulativePersonalAmountFormatted = cumulativeForThisItem.toFixed(2);
                }
              });
            }
          }
        }
      }
    } catch (error) {
      console.error('格式化年度结果时出错:', error);
    }
  },

  // 为单个月度数据增强社保详情
  async enhanceSocialInsuranceDetailsForMonth(monthData) {
    try {
      // 如果没有初始化五险一金计算器，先初始化
      if (!this.socialInsuranceCalculator) {
        const SocialInsuranceCalculator = require('../../services/calculator-social-insurance');
        this.socialInsuranceCalculator = new SocialInsuranceCalculator();
      }

      // 使用五险一金计算器获取完整数据
      const fullSocialInsuranceResult = this.socialInsuranceCalculator.calculateSocialInsurance({
        salary: monthData.monthlyIncome,
        region: 'beijing', // 默认使用北京，后续可以根据用户选择调整
        baseAmount: monthData.monthlyIncome
      });

      // 格式化社保总额
      if (typeof monthData.socialInsurance.totalAmount === 'number') {
        monthData.socialInsurance.totalAmountFormatted = monthData.socialInsurance.totalAmount.toFixed(2);
      }

      // 处理社保详情：如果是对象，转换为数组
      let detailsArray = [];
      if (monthData.socialInsurance.details) {
        if (Array.isArray(monthData.socialInsurance.details)) {
          detailsArray = monthData.socialInsurance.details;
        } else if (typeof monthData.socialInsurance.details === 'object') {
          detailsArray = Object.values(monthData.socialInsurance.details);
        }
      }

      // 增强每个详情项，添加企业缴费数据
      const enhancedDetails = detailsArray.map(item => {
        // 根据保险类型匹配五险一金计算器的结果
        let companyData = null;

        if (item.name.includes('养老')) {
          companyData = fullSocialInsuranceResult.pension;
        } else if (item.name.includes('医疗')) {
          companyData = fullSocialInsuranceResult.medical;
        } else if (item.name.includes('失业')) {
          companyData = fullSocialInsuranceResult.unemployment;
        } else if (item.name.includes('公积金')) {
          companyData = fullSocialInsuranceResult.housingFund;
        }

        return {
          ...item,
          // 个人缴费数据（格式化）
          personalRate: typeof item.rate === 'number' ? (item.rate * 100).toFixed(2) : '0.00',
          personalAmount: typeof item.amount === 'number' ? item.amount.toFixed(2) : '0.00',

          // 企业缴费数据（从五险一金计算器获取）
          companyRate: companyData ? (companyData.companyRate * 100).toFixed(2) : '0.00',
          companyAmount: companyData ? companyData.companyAmount.toFixed(2) : '0.00',

          // 保持向后兼容
          ratePercent: typeof item.rate === 'number' ? (item.rate * 100).toFixed(2) : '0.00',
          amountFormatted: typeof item.amount === 'number' ? item.amount.toFixed(2) : '0.00'
        };
      });

      // 更新社保详情
      monthData.socialInsurance.details = enhancedDetails;

      // 添加企业缴费总额
      monthData.socialInsurance.totalCompanyAmount = fullSocialInsuranceResult.totalCompanyAmount;
      monthData.socialInsurance.totalCompanyAmountFormatted = fullSocialInsuranceResult.totalCompanyAmount.toFixed(2);

    } catch (error) {
      console.error('增强月度社保详情时出错:', error);

      // 如果增强失败，使用原有的简单格式化逻辑
      if (monthData.socialInsurance.details) {
        let detailsArray;

        if (Array.isArray(monthData.socialInsurance.details)) {
          detailsArray = monthData.socialInsurance.details;
        } else if (typeof monthData.socialInsurance.details === 'object') {
          detailsArray = Object.values(monthData.socialInsurance.details);
        }

        if (detailsArray && Array.isArray(detailsArray)) {
          detailsArray.forEach(item => {
            if (typeof item.rate === 'number') {
              item.ratePercent = (item.rate * 100).toFixed(2);
            }
            if (typeof item.amount === 'number') {
              item.amountFormatted = item.amount.toFixed(2);
            }
          });

          monthData.socialInsurance.details = detailsArray;
        }
      }
    }
  },

  async calculateAnnualTax() {
    const { enhancedTaxData } = this.data;
    
    // 检查是否有收入数据
    const hasMonthlyIncome = enhancedTaxData.annualIncomes.some(income => income && Number(income) > 0);
    const hasYearEndBonus = enhancedTaxData.yearEndBonus && Number(enhancedTaxData.yearEndBonus) > 0;
    const hasExtraIncome = enhancedTaxData.extraIncome && Number(enhancedTaxData.extraIncome) > 0;

    if (!hasMonthlyIncome && !hasYearEndBonus && !hasExtraIncome) {
      wx.showToast({
        title: '请输入收入信息',
        icon: 'error'
      });
      return;
    }

    try {
      // 将年终奖和额外收益分配到指定月份
      const monthlyIncomes = enhancedTaxData.annualIncomes.map(income => Number(income) || 0);
      
      // 添加年终奖到指定月份
      if (enhancedTaxData.yearEndBonus && Number(enhancedTaxData.yearEndBonus) > 0) {
        monthlyIncomes[enhancedTaxData.yearEndBonusMonth] += Number(enhancedTaxData.yearEndBonus);
      }
      
      // 添加额外收益到指定月份
      if (enhancedTaxData.extraIncome && Number(enhancedTaxData.extraIncome) > 0) {
        monthlyIncomes[enhancedTaxData.extraIncomeMonth] += Number(enhancedTaxData.extraIncome);
      }

      const params = {
        monthlyIncomes: monthlyIncomes,
        yearEndBonus: Number(enhancedTaxData.yearEndBonus) || 0,
        extraIncome: Number(enhancedTaxData.extraIncome) || 0,
        yearEndBonusMonth: enhancedTaxData.yearEndBonusMonth,
        extraIncomeMonth: enhancedTaxData.extraIncomeMonth,
        region: enhancedTaxData.selectedRegion,
        socialInsuranceOptions: {},
        additionalDeductionSelections: enhancedTaxData.additionalDeductions,
        customSocialInsuranceRates: enhancedTaxData.socialInsuranceSettings.useRegionalRates ? {} : this.getCustomRates()
      };

      const result = await this.enhancedTaxCalculator.calculateAnnualAfterTaxIncome(params);

      // 格式化年度结果（异步）
      await this.formatAnnualResult(result);

      this.setData({
        'enhancedTaxData.annualResult': result
      });

    } catch (error) {
      console.error('年度计算失败:', error);
      wx.showToast({
        title: '计算失败',
        icon: 'error'
      });
    }
  },

  showMonthDetail(e) {
    const { month } = e.currentTarget.dataset;
    const monthDetail = this.data.enhancedTaxData.annualResult.monthlyDetails[month];

    // 格式化月度详情数据，确保包含增强的社保信息
    const formattedDetail = {
      ...monthDetail,
      monthName: `${month + 1}月`,
      monthlyIncomeFormatted: monthDetail.monthlyIncome.toFixed(2),
      taxFormatted: monthDetail.tax.toFixed(2),
      afterTaxIncomeFormatted: monthDetail.afterTaxIncome.toFixed(2)
    };

    // 格式化社保详情
    if (monthDetail.socialInsurance && monthDetail.socialInsurance.details) {
      formattedDetail.socialInsurance = {
        ...monthDetail.socialInsurance,
        totalAmountFormatted: monthDetail.socialInsurance.totalAmount.toFixed(2),
        totalCompanyAmountFormatted: monthDetail.socialInsurance.totalCompanyAmount ? monthDetail.socialInsurance.totalCompanyAmount.toFixed(2) : '0.00'
      };

      // 确保详情数组格式正确
      let detailsArray = [];
      if (Array.isArray(monthDetail.socialInsurance.details)) {
        detailsArray = monthDetail.socialInsurance.details;
      } else if (typeof monthDetail.socialInsurance.details === 'object') {
        detailsArray = Object.values(monthDetail.socialInsurance.details);
      }

      formattedDetail.socialInsurance.details = detailsArray.map(item => ({
        ...item,
        personalRate: typeof item.personalRate === 'string' ? item.personalRate : (item.rate * 100).toFixed(2),
        personalAmount: typeof item.personalAmount === 'string' ? item.personalAmount : item.amount.toFixed(2),
        companyRate: typeof item.companyRate === 'string' ? item.companyRate : '0.00',
        companyAmount: typeof item.companyAmount === 'string' ? item.companyAmount : '0.00'
      }));
    }

    // 显示自定义详情弹窗
    this.setData({
      'enhancedTaxData.selectedMonthDetail': formattedDetail,
      'enhancedTaxData.showMonthDetailModal': true
    });
  },

  hideMonthDetailModal() {
    this.setData({
      'enhancedTaxData.showMonthDetailModal': false,
      'enhancedTaxData.selectedMonthDetail': null
    });
  },

  // 显示专项附加扣除帮助说明
  showDeductionHelp(e) {
    const { type } = e.currentTarget.dataset;
    const helpInfo = this.getDeductionHelpInfo(type);
    
    this.setData({
      'enhancedTaxData.showDeductionHelpModal': true,
      'enhancedTaxData.selectedDeductionHelp': helpInfo
    });
  },

  // 隐藏专项附加扣除帮助说明
  hideDeductionHelp() {
    this.setData({
      'enhancedTaxData.showDeductionHelpModal': false,
      'enhancedTaxData.selectedDeductionHelp': null
    });
  },

  // 获取专项附加扣除帮助信息
  // 切换月度专项附加扣除展开状态
  toggleMonthlyDeductionExpanded() {
    this.setData({
      'enhancedTaxData.monthlyDeductionExpanded': !this.data.enhancedTaxData.monthlyDeductionExpanded
    });
  },

  // 拖动相关方法
  startDragBonus(e) {
    const { type, month } = e.currentTarget.dataset;
    this.dragData = {
      type: type,
      startMonth: parseInt(month),
      startY: e.touches[0].clientY
    };
  },

  dragBonus(e) {
    if (!this.dragData) return;
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - this.dragData.startY;
    // 计算目标月份（每60px为一个月）
    const monthOffset = Math.round(deltaY / 60);
    let targetMonth = this.dragData.startMonth + monthOffset;
    // 限制在0-11月范围内
    targetMonth = Math.max(0, Math.min(11, targetMonth));
    // 更新显示位置（可以添加视觉反馈）
    if (targetMonth !== this.dragData.currentMonth) {
      this.dragData.currentMonth = targetMonth;
      // 这里可以添加拖动时的视觉反馈
    }
  },

  endDragBonus(e) {
    if (!this.dragData) return;
    const targetMonth = this.dragData.currentMonth || this.dragData.startMonth;
    const { type } = this.dragData;
    
    // 更新月份分配
    if (type === 'yearEndBonus') {
      this.setData({
        'enhancedTaxData.yearEndBonusMonth': targetMonth
      });
    } else if (type === 'extraIncome') {
      this.setData({
        'enhancedTaxData.extraIncomeMonth': targetMonth
      });
    }
    
    // 重新计算年度税务
    this.calculateAnnualTax();
    
    // 清理拖动数据
    this.dragData = null;
  },

  getDeductionHelpInfo(type) {
    const helpData = {
      childEducation: {
        title: '子女教育',
        description: '纳税人的子女接受全日制学历教育的相关支出',
        details: [
          '适用范围：子女年满3岁至博士研究生毕业',
          '扣除标准：每个子女每月1000元',
          '扣除方式：父母可选择由其中一方按扣除标准的100%扣除，也可选择由双方分别按扣除标准的50%扣除',
          '所需资料：子女的学籍信息、入学通知书等'
        ],
        notes: [
          '学前教育阶段：年满3岁的当月至小学入学前一月',
          '义务教育：小学、初中教育',
          '高中阶段教育：普通高中、中等职业、技工教育',
          '高等教育：大学专科、大学本科、硕士研究生、博士研究生教育'
        ]
      },
      continuingEducation: {
        title: '继续教育',
        description: '纳税人在中国境内接受学历(学位)继续教育的支出',
        details: [
          '学历教育：每月400元，最长不超过48个月',
          '职业资格教育：取得证书的当年扣除3600元',
          '扣除方式：由纳税人本人扣除',
          '所需资料：学历教育的学籍信息、职业资格证书等'
        ],
        notes: [
          '学历教育包括：专科、本科、硕士研究生、博士研究生',
          '职业资格包括：技能人员职业资格、专业技术人员职业资格',
          '同一学历教育和职业资格教育不得同时扣除',
          '与子女教育不能同时享受'
        ]
      },
      seriousIllness: {
        title: '大病医疗',
        description: '纳税人在一个纳税年度内发生的医疗费用支出',
        details: [
          '扣除范围：超过15000元的部分',
          '扣除限额：每年最高80000元',
          '扣除方式：在次年3月1日至6月30日汇算清缴时扣除',
          '所需资料：医疗费用票据、医保结算单等'
        ],
        notes: [
          '医疗费用范围：个人负担超过15000元的医药费用支出',
          '可扣除人员：纳税人本人或其配偶、未成年子女',
          '医疗费用包括：住院医疗、特殊病种门诊医疗',
          '不包括：美容整形、减肥、增高等非医疗性质费用'
        ]
      },
      housingLoanInterest: {
        title: '住房贷款利息',
        description: '纳税人本人或其配偶单独或共同使用商业银行或住房公积金个人住房贷款',
        details: [
          '扣除标准：每月1000元',
          '扣除期限：最长不超过240个月',
          '扣除方式：夫妻双方约定，可以选择由其中一方扣除',
          '所需资料：住房贷款合同、贷款还款支出凭证等'
        ],
        notes: [
          '住房要求：纳税人或其配偶购买的中国境内住房',
          '贷款要求：首套住房贷款利息支出',
          '首套住房认定：购买住房享受首套住房贷款利率',
          '与住房租金支出不能同时扣除'
        ]
      },
      housingRent: {
        title: '住房租金',
        description: '纳税人在主要工作城市没有自有住房而发生的住房租金支出',
        details: [
          '直辖市、省会城市、计划单列市：每月1500元',
          '市辖区户籍人口超过100万的城市：每月1100元',
          '市辖区户籍人口不超过100万的城市：每月800元',
          '所需资料：住房租赁合同、支付凭证等'
        ],
        notes: [
          '扣除条件：在主要工作城市没有自有住房',
          '扣除方式：夫妻双方主要工作城市相同的，只能由一方扣除',
          '主要工作城市：纳税人任职受雇的直辖市、计划单列市、副省级城市、地级市等',
          '与住房贷款利息支出不能同时扣除',
          '',
          '【城市分类对应关系】',
          '一线城市 = 直辖市（北京、上海、天津、重庆）',
          '二线城市 = 户籍人口大于100万的城市',
          '其他城市 = 户籍人口小于100万的城市',
          '',
          '注：住房公积金政策也按此分类执行'
        ]
      },
      elderlySupport: {
        title: '赡养老人',
        description: '纳税人赡养一位及以上被赡养人的赡养支出',
        details: [
          '独生子女：每月2000元',
          '非独生子女：与兄弟姐妹分摊每月2000元，每人分摊额度不超过1000元',
          '扣除方式：可以由赡养人均摊或约定分摊，也可以由被赡养人指定分摊',
          '所需资料：被赡养人身份信息、与纳税人关系证明等'
        ],
        notes: [
          '被赡养人范围：年满60岁的父母，以及子女均已去世的年满60岁的祖父母、外祖父母',
          '分摊方式：均摊、约定分摊或者指定分摊',
          '约定分摊：兄弟姐妹事先约定分摊比例',
          '指定分摊：被赡养人指定分摊比例'
        ]
      }
    };

    return helpData[type] || {
      title: '未知项目',
      description: '暂无相关说明',
      details: [],
      notes: []
    };
  },

  // 重置表单
  onReset() {
    const { calculatorId } = this.data;
    this.initializeCalculator(calculatorId);
    this.setData({
      result: null,
      showResult: false
    });
  },

  // 五险一金计算器方法
  onSocialInsuranceSalaryInput(e) {
    const salary = e.detail.value;
    this.setData({
      'socialInsuranceData.salary': salary,
      'socialInsuranceData.baseAmount': salary // 默认缴费基数等于工资
    });
  },

  onSocialInsuranceBaseAmountInput(e) {
    this.setData({
      'socialInsuranceData.baseAmount': e.detail.value
    });
  },

  onSocialInsuranceRegionChange(e) {
    const regionIndex = e.detail.value;
    const selectedRegion = this.data.socialInsuranceData.regions[regionIndex];

    this.setData({
      'socialInsuranceData.selectedRegion': selectedRegion.code
    });
  },

  onIndustryRiskChange(e) {
    const risks = ['low', 'medium', 'high'];
    this.setData({
      'socialInsuranceData.industryRisk': risks[e.detail.value]
    });
  },

  onHousingFundRateChange(e) {
    this.setData({
      'socialInsuranceData.housingFundRate': parseFloat(e.detail.value) / 100
    });
  },

  onMajorMedicalToggle(e) {
    this.setData({
      'socialInsuranceData.includeMajorMedical': e.detail.value
    });
  },

  // 计算五险一金
  calculateSocialInsurance() {
    const { salary, selectedRegion, baseAmount, industryRisk, housingFundRate, includeMajorMedical } = this.data.socialInsuranceData;

    if (!salary || salary <= 0) {
      wx.showToast({
        title: '请输入有效的工资金额',
        icon: 'error'
      });
      return;
    }

    try {
      const result = this.socialInsuranceCalculator.calculateSocialInsurance({
        salary: parseFloat(salary),
        region: selectedRegion,
        baseAmount: parseFloat(baseAmount) || parseFloat(salary),
        industryRisk,
        housingFundRate,
        includeMajorMedical
      });

      this.setData({
        'socialInsuranceData.calculationResult': result,
        showResult: true
      });

      // 保存到历史记录
      this.saveToHistory('五险一金计算', {
        salary: parseFloat(salary),
        region: result.region,
        totalPersonalAmount: result.totalPersonalAmount,
        totalCompanyAmount: result.totalCompanyAmount,
        afterDeductionSalary: result.afterDeductionSalary
      });

    } catch (error) {
      console.error('计算五险一金失败:', error);
      wx.showToast({
        title: error.message || '计算失败',
        icon: 'error'
      });
    }
  },

  // 切换详情显示
  toggleSocialInsuranceDetails() {
    this.setData({
      'socialInsuranceData.showDetails': !this.data.socialInsuranceData.showDetails
    });
  },

  // 重置五险一金计算器
  resetSocialInsurance() {
    this.setData({
      'socialInsuranceData.salary': '',
      'socialInsuranceData.baseAmount': '',
      'socialInsuranceData.calculationResult': null,
      showResult: false
    });
  }
});