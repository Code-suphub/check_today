/**
 * 个人所得税计算器页面
 * 从 pages/calculator/calculator.wxml 迁移而来
 * 包含月度计算和年度计算功能
 */

Page({
  data: {
    loading: true,
    // 增强的税务数据结构
    enhancedTaxData: {
      activeTab: 'monthly', // 'monthly' | 'annual'
      monthlyIncome: '',
      selectedRegionName: '',
      selectedRegion: '',
      
      // 五险一金设置
      socialInsuranceSettings: {
        useRegionalRates: true,
        showDetails: false,
        totalPersonalRate: '22.2',
        totalCompanyRate: '37.3',
        displayRates: {
          pension: '8.0',
          pensionCompany: '16.0',
          medical: '2.0',
          medicalCompany: '10.0',
          unemployment: '0.2',
          unemploymentCompany: '0.8',
          workInjury: '0.5',
          maternity: '0.8',
          housingFund: '12.0',
          housingFundCompany: '12.0',
          supplementaryHousingFund: '0.0',
          supplementaryHousingFundCompany: '0.0'
        },
        customRates: {}
      },
      
      // 专项附加扣除
      additionalDeductions: {
        childEducation: { enabled: false, amount: 1000, children: 1 },
        continuingEducation: { enabled: false, amount: 400, type: 'academic' },
        elderCare: { enabled: false, amount: 2000, method: 'single' },
        mortgageInterest: { enabled: false, amount: 1000 },
        rent: { enabled: false, amount: 1500, city: 'tier1' },
        medicalExpenses: { enabled: false, amount: 0 }
      },
      
      // 显示控制
      showSocialInsuranceDetails: false,
      showDeductionDetails: false,
      showResult: false,
      
      // 计算结果
      result: {},
      
      // 年度计算相关
      annualIncome: '',
      annualBonus: '',
      
      // 月度详情数据
      monthDetailData: {},
      
      // 最低缴纳基数
      minBaseAmount: ''
    }
  },

  onLoad(options) {
    console.log('个人所得税计算器页面加载');
    this.setData({ loading: false });
    
    // 初始化默认地区（北京）
    this.initializeDefaultRegion();
  },

  // 初始化默认地区
  initializeDefaultRegion() {
    this.setData({
      'enhancedTaxData.selectedRegionName': '北京市',
      'enhancedTaxData.selectedRegion': 'beijing',
      'enhancedTaxData.minBaseAmount': '5360'
    });
    this.updateRegionalRates('beijing');
  },

  // 标签页切换
  switchToMonthly() {
    this.setData({
      'enhancedTaxData.activeTab': 'monthly'
    });
  },

  switchToAnnual() {
    this.setData({
      'enhancedTaxData.activeTab': 'annual'
    });
  },

  // 收入输入
  onEnhancedIncomeInput(e) {
    const income = e.detail.value;
    this.setData({
      'enhancedTaxData.monthlyIncome': income
    });
    
    if (income) {
      this.calculateEnhancedTax();
    }
  },

  // 年度收入输入
  onAnnualIncomeInput(e) {
    const income = e.detail.value;
    this.setData({
      'enhancedTaxData.annualIncome': income
    });
    
    if (income) {
      this.calculateAnnualTax();
    }
  },

  // 年终奖输入
  onAnnualBonusInput(e) {
    const bonus = e.detail.value;
    this.setData({
      'enhancedTaxData.annualBonus': bonus
    });
    
    if (this.data.enhancedTaxData.annualIncome) {
      this.calculateAnnualTax();
    }
  },

  // 地区选择
  showRegionPicker() {
    const regions = [
      { name: '北京市', code: 'beijing' },
      { name: '上海市', code: 'shanghai' },
      { name: '广州市', code: 'guangzhou' },
      { name: '深圳市', code: 'shenzhen' },
      { name: '杭州市', code: 'hangzhou' },
      { name: '成都市', code: 'chengdu' },
      { name: '其他地区', code: 'other' }
    ];

    wx.showActionSheet({
      itemList: regions.map(r => r.name),
      success: (res) => {
        const selectedRegion = regions[res.tapIndex];
        this.setData({
          'enhancedTaxData.selectedRegionName': selectedRegion.name,
          'enhancedTaxData.selectedRegion': selectedRegion.code
        });
        
        this.updateRegionalRates(selectedRegion.code);
        
        if (this.data.enhancedTaxData.monthlyIncome) {
          this.calculateEnhancedTax();
        }
      }
    });
  },

  // 更新地区费率
  updateRegionalRates(regionCode) {
    const regionalRates = {
      beijing: {
        pension: '8.0', pensionCompany: '16.0',
        medical: '2.0', medicalCompany: '10.0',
        unemployment: '0.2', unemploymentCompany: '0.8',
        workInjury: '0.5', maternity: '0.8',
        housingFund: '12.0', housingFundCompany: '12.0',
        minBase: '5360'
      },
      shanghai: {
        pension: '8.0', pensionCompany: '16.0',
        medical: '2.0', medicalCompany: '9.5',
        unemployment: '0.5', unemploymentCompany: '0.5',
        workInjury: '0.16', maternity: '1.0',
        housingFund: '7.0', housingFundCompany: '7.0',
        minBase: '5975'
      },
      // 其他地区的费率...
    };

    const rates = regionalRates[regionCode] || regionalRates.beijing;
    
    this.setData({
      'enhancedTaxData.socialInsuranceSettings.displayRates': rates,
      'enhancedTaxData.minBaseAmount': rates.minBase
    });
  },

  // 切换地区费率使用
  toggleRegionalRates(e) {
    const useRegional = e.detail.value;
    this.setData({
      'enhancedTaxData.socialInsuranceSettings.useRegionalRates': useRegional
    });
    
    if (this.data.enhancedTaxData.monthlyIncome) {
      this.calculateEnhancedTax();
    }
  },

  // 切换五险一金详情显示
  toggleSocialInsuranceDetails() {
    const show = !this.data.enhancedTaxData.showSocialInsuranceDetails;
    this.setData({
      'enhancedTaxData.showSocialInsuranceDetails': show
    });
  },

  // 设置自定义费率
  setCustomRate(e) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    this.setData({
      [`enhancedTaxData.socialInsuranceSettings.customRates.${type}`]: value
    });
    
    if (this.data.enhancedTaxData.monthlyIncome) {
      this.calculateEnhancedTax();
    }
  },

  // 切换专项附加扣除详情
  toggleDeductionDetails() {
    const show = !this.data.enhancedTaxData.showDeductionDetails;
    this.setData({
      'enhancedTaxData.showDeductionDetails': show
    });
  },

  // 专项附加扣除开关
  toggleDeduction(e) {
    const { type } = e.currentTarget.dataset;
    const enabled = e.detail.value;
    
    this.setData({
      [`enhancedTaxData.additionalDeductions.${type}.enabled`]: enabled
    });
    
    if (this.data.enhancedTaxData.monthlyIncome) {
      this.calculateEnhancedTax();
    }
  },

  // 专项附加扣除金额输入
  setDeductionAmount(e) {
    const { type } = e.currentTarget.dataset;
    const amount = parseFloat(e.detail.value) || 0;
    
    this.setData({
      [`enhancedTaxData.additionalDeductions.${type}.amount`]: amount
    });
    
    if (this.data.enhancedTaxData.monthlyIncome) {
      this.calculateEnhancedTax();
    }
  },

  // 月度税务计算
  calculateEnhancedTax() {
    const { monthlyIncome, socialInsuranceSettings, additionalDeductions } = this.data.enhancedTaxData;
    
    if (!monthlyIncome || monthlyIncome <= 0) {
      return;
    }

    const income = parseFloat(monthlyIncome);
    
    // 计算五险一金
    const socialInsurance = this.calculateSocialInsurance(income, socialInsuranceSettings);
    
    // 计算专项附加扣除
    const totalDeductions = this.calculateTotalDeductions(additionalDeductions);
    
    // 计算应纳税所得额
    const taxableIncome = Math.max(0, income - socialInsurance.personal - 5000 - totalDeductions);
    
    // 计算个人所得税
    const taxAmount = this.calculatePersonalIncomeTax(taxableIncome);
    
    // 计算税后收入
    const afterTaxIncome = income - socialInsurance.personal - taxAmount;
    
    const result = {
      grossIncome: income,
      socialInsurance: socialInsurance.personal,
      socialInsuranceFormatted: socialInsurance.personal.toLocaleString(),
      totalDeductions: totalDeductions,
      taxableIncome: taxableIncome,
      taxableIncomeFormatted: taxableIncome.toLocaleString(),
      taxAmount: taxAmount,
      taxAmountFormatted: taxAmount.toLocaleString(),
      afterTaxIncome: afterTaxIncome,
      afterTaxIncomeFormatted: afterTaxIncome.toLocaleString(),
      taxRate: income > 0 ? ((taxAmount / income) * 100).toFixed(2) : '0.00'
    };

    this.setData({
      'enhancedTaxData.result': result,
      'enhancedTaxData.showResult': true
    });
  },

  // 计算五险一金
  calculateSocialInsurance(income, settings) {
    const rates = settings.useRegionalRates ? settings.displayRates : settings.customRates;
    
    const personal = income * (
      (parseFloat(rates.pension) || 8.0) +
      (parseFloat(rates.medical) || 2.0) +
      (parseFloat(rates.unemployment) || 0.2) +
      (parseFloat(rates.housingFund) || 12.0) +
      (parseFloat(rates.supplementaryHousingFund) || 0.0)
    ) / 100;

    const company = income * (
      (parseFloat(rates.pensionCompany) || 16.0) +
      (parseFloat(rates.medicalCompany) || 10.0) +
      (parseFloat(rates.unemploymentCompany) || 0.8) +
      (parseFloat(rates.workInjury) || 0.5) +
      (parseFloat(rates.maternity) || 0.8) +
      (parseFloat(rates.housingFundCompany) || 12.0) +
      (parseFloat(rates.supplementaryHousingFundCompany) || 0.0)
    ) / 100;

    return { personal, company };
  },

  // 计算专项附加扣除总额
  calculateTotalDeductions(deductions) {
    let total = 0;
    
    Object.values(deductions).forEach(deduction => {
      if (deduction.enabled) {
        total += deduction.amount || 0;
      }
    });
    
    return total;
  },

  // 计算个人所得税
  calculatePersonalIncomeTax(taxableIncome) {
    if (taxableIncome <= 0) return 0;
    
    // 个人所得税税率表（月度）
    const taxBrackets = [
      { min: 0, max: 3000, rate: 0.03, deduction: 0 },
      { min: 3000, max: 12000, rate: 0.10, deduction: 210 },
      { min: 12000, max: 25000, rate: 0.20, deduction: 1410 },
      { min: 25000, max: 35000, rate: 0.25, deduction: 2660 },
      { min: 35000, max: 55000, rate: 0.30, deduction: 4410 },
      { min: 55000, max: 80000, rate: 0.35, deduction: 7160 },
      { min: 80000, max: Infinity, rate: 0.45, deduction: 15160 }
    ];
    
    for (const bracket of taxBrackets) {
      if (taxableIncome > bracket.min && taxableIncome <= bracket.max) {
        return taxableIncome * bracket.rate - bracket.deduction;
      }
    }
    
    return 0;
  },

  // 年度税务计算
  calculateAnnualTax() {
    // 年度计算逻辑
    console.log('计算年度税务');
  },

  onShare() {
    return {
      title: '个人所得税计算器 - 精确计算税后收入',
      path: '/calculators/finance/income-tax-calculator/index',
      imageUrl: '/images/share/income-tax-calculator.png'
    };
  }
});
