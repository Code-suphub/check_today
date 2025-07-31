const configManager = require('./config-manager');

/**
 * 增强版个人所得税计算器
 * 支持详细的扣除项目选择、地域化五险一金、年度计算等功能
 */
class EnhancedTaxCalculator {
  constructor() {
    this.configManager = configManager;
    this.taxBrackets = null;
    this.deductions = null;
    this.additionalDeductions = null;
    this.regionalRates = null;
    this.initialized = false;
  }

  /**
   * 初始化计算器
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      await Promise.all([
        this.loadTaxBrackets(),
        this.loadDeductions(),
        this.loadAdditionalDeductions(),
        this.loadRegionalRates()
      ]);
      this.initialized = true;
    } catch (error) {
      throw new Error(`税务计算器初始化失败: ${error.message}`);
    }
  }

  /**
   * 加载地域化五险一金费率
   */
  async loadRegionalRates() {
    try {
      const config = await this.configManager.getConfig('regional_insurance_rates');
      this.regionalRates = config.data || config;
      return this.regionalRates;
    } catch (error) {
      throw new Error(`加载地域费率失败: ${error.message}`);
    }
  }

  /**
   * 加载个人所得税税率表
   */
  async loadTaxBrackets() {
    try {
      const config = await this.configManager.getConfig('tax_brackets');
      this.taxBrackets = config.data || config;
      return this.taxBrackets;
    } catch (error) {
      throw new Error(`加载税率表失败: ${error.message}`);
    }
  }

  /**
   * 加载专项扣除标准
   */
  async loadDeductions() {
    try {
      const config = await this.configManager.getConfig('deductions');
      this.deductions = config.data || config;
      return this.deductions;
    } catch (error) {
      throw new Error(`加载专项扣除标准失败: ${error.message}`);
    }
  }

  /**
   * 加载专项附加扣除标准
   */
  async loadAdditionalDeductions() {
    try {
      const config = await this.configManager.getConfig('additional_deductions');
      this.additionalDeductions = config.data || config;
      return this.additionalDeductions;
    } catch (error) {
      throw new Error(`加载专项附加扣除标准失败: ${error.message}`);
    }
  }

  /**
   * 获取地域化五险一金费率
   * @param {string} region - 地区代码
   * @param {Object} customRates - 自定义费率
   * @returns {Object} 五险一金费率
   */
  getRegionalInsuranceRates(region = 'default', customRates = {}) {
    const defaultRates = {
      pension: 0.08,
      medical: 0.02,
      unemployment: 0.002,
      housingFund: 0.12,
      workInjury: 0.002,
      maternity: 0.008
    };

    // 如果有地域配置，使用地域费率
    const regionalRates = this.regionalRates?.[region] || defaultRates;

    // 合并自定义费率
    return {
      ...regionalRates,
      ...customRates
    };
  }

  /**
   * 计算详细的五险一金
   * @param {number} monthlyIncome - 月收入
   * @param {string} region - 地区
   * @param {Object} options - 选项
   * @returns {Object} 详细的五险一金计算结果
   */
  calculateDetailedSocialInsurance(monthlyIncome, region = 'default', options = {}) {
    const {
      customRates = {},
      minBase,
      maxBase,
      includeWorkInjury = true,
      includeMaternity = true
    } = options;

    const rates = this.getRegionalInsuranceRates(region, customRates);
    const adjustedBase = this.adjustInsuranceBase(monthlyIncome, { minBase, maxBase });

    const details = {
      pension: {
        name: '养老保险',
        rate: rates.pension,
        base: adjustedBase,
        amount: adjustedBase * rates.pension,
        description: '个人缴费部分'
      },
      medical: {
        name: '医疗保险',
        rate: rates.medical,
        base: adjustedBase,
        amount: adjustedBase * rates.medical,
        description: '个人缴费部分'
      },
      unemployment: {
        name: '失业保险',
        rate: rates.unemployment,
        base: adjustedBase,
        amount: adjustedBase * rates.unemployment,
        description: '个人缴费部分'
      },
      housingFund: {
        name: '住房公积金',
        rate: rates.housingFund,
        base: adjustedBase,
        amount: adjustedBase * rates.housingFund,
        description: '个人缴费部分'
      }
    };

    // 可选的工伤保险和生育保险
    if (includeWorkInjury && rates.workInjury) {
      details.workInjury = {
        name: '工伤保险',
        rate: rates.workInjury,
        base: adjustedBase,
        amount: adjustedBase * rates.workInjury,
        description: '个人缴费部分（部分地区）'
      };
    }

    if (includeMaternity && rates.maternity) {
      details.maternity = {
        name: '生育保险',
        rate: rates.maternity,
        base: adjustedBase,
        amount: adjustedBase * rates.maternity,
        description: '个人缴费部分（部分地区）'
      };
    }

    const totalAmount = Object.values(details).reduce((sum, item) => sum + item.amount, 0);
    const totalRate = Object.values(details).reduce((sum, item) => sum + item.rate, 0);

    return {
      region,
      adjustedBase,
      originalIncome: monthlyIncome,
      totalAmount,
      totalRate,
      details,
      summary: {
        pension: details.pension.amount,
        medical: details.medical.amount,
        unemployment: details.unemployment.amount,
        housingFund: details.housingFund.amount,
        workInjury: details.workInjury?.amount || 0,
        maternity: details.maternity?.amount || 0
      }
    };
  }

  /**
   * 调整保险缴费基数
   */
  adjustInsuranceBase(income, options = {}) {
    const { minBase, maxBase } = options;
    
    if (minBase && income < minBase) {
      return minBase;
    }
    
    if (maxBase && income > maxBase) {
      return maxBase;
    }
    
    return income;
  }

  /**
   * 计算可选择的专项附加扣除
   * @param {Object} selections - 扣除项目选择
   * @returns {Object} 专项附加扣除详情
   */
  calculateSelectableAdditionalDeductions(selections = {}) {
    const {
      childEducation = { enabled: false, count: 0 },
      continuingEducation = { enabled: false, type: 'academic' },
      seriousIllness = { enabled: false, amount: 0 },
      housingLoanInterest = { enabled: false },
      housingRent = { enabled: false, cityTier: 'tier3' },
      elderlySupport = { enabled: false, isOnlyChild: true, shareAmount: 0 }
    } = selections;

    const deductions = {};
    let totalMonthlyAmount = 0;

    // 子女教育扣除
    if (childEducation.enabled && childEducation.count > 0) {
      const amount = this.additionalDeductions.childEducation.amount * childEducation.count;
      deductions.childEducation = {
        name: '子女教育',
        monthlyAmount: amount,
        annualAmount: amount * 12,
        count: childEducation.count,
        perChild: this.additionalDeductions.childEducation.amount,
        description: `${childEducation.count}个子女，每个${this.additionalDeductions.childEducation.amount}元/月`
      };
      totalMonthlyAmount += amount;
    }

    // 继续教育扣除
    if (continuingEducation.enabled) {
      let amount = 0;
      let description = '';
      
      if (continuingEducation.type === 'academic') {
        amount = this.additionalDeductions.continuingEducation.academicEducation.amount;
        description = '学历教育';
      } else if (continuingEducation.type === 'professional') {
        amount = this.additionalDeductions.continuingEducation.professionalQualification.amount / 12;
        description = '职业资格教育（按月分摊）';
      }

      deductions.continuingEducation = {
        name: '继续教育',
        monthlyAmount: amount,
        annualAmount: amount * 12,
        type: continuingEducation.type,
        description
      };
      totalMonthlyAmount += amount;
    }

    // 大病医疗扣除（年度扣除，按月分摊显示）
    if (seriousIllness.enabled && seriousIllness.amount > 0) {
      const threshold = this.additionalDeductions.seriousIllness.threshold;
      const maxAmount = this.additionalDeductions.seriousIllness.maxAmount;
      const deductibleAmount = Math.min(Math.max(0, seriousIllness.amount - threshold), maxAmount);
      const monthlyAmount = deductibleAmount / 12;

      if (deductibleAmount > 0) {
        deductions.seriousIllness = {
          name: '大病医疗',
          monthlyAmount: monthlyAmount,
          annualAmount: deductibleAmount,
          medicalExpenses: seriousIllness.amount,
          threshold,
          description: `医疗费用${seriousIllness.amount}元，超过起付线${threshold}元的部分`
        };
        totalMonthlyAmount += monthlyAmount;
      }
    }

    // 住房贷款利息扣除（与住房租金互斥）
    if (housingLoanInterest.enabled && !housingRent.enabled) {
      const amount = this.additionalDeductions.housingLoanInterest.amount;
      deductions.housingLoanInterest = {
        name: '住房贷款利息',
        monthlyAmount: amount,
        annualAmount: amount * 12,
        description: '首套房贷利息'
      };
      totalMonthlyAmount += amount;
    }

    // 住房租金扣除（与住房贷款利息互斥）
    if (housingRent.enabled && !housingLoanInterest.enabled) {
      let amount = 0;
      let description = '';

      switch (housingRent.cityTier) {
        case 'tier1':
          amount = this.additionalDeductions.housingRent.tier1Cities.amount;
          description = this.additionalDeductions.housingRent.tier1Cities.description;
          break;
        case 'tier2':
          amount = this.additionalDeductions.housingRent.tier2Cities.amount;
          description = this.additionalDeductions.housingRent.tier2Cities.description;
          break;
        case 'tier3':
          amount = this.additionalDeductions.housingRent.tier3Cities.amount;
          description = this.additionalDeductions.housingRent.tier3Cities.description;
          break;
      }

      deductions.housingRent = {
        name: '住房租金',
        monthlyAmount: amount,
        annualAmount: amount * 12,
        cityTier: housingRent.cityTier,
        description
      };
      totalMonthlyAmount += amount;
    }

    // 赡养老人扣除
    if (elderlySupport.enabled) {
      let amount = 0;
      let description = '';

      if (elderlySupport.isOnlyChild) {
        amount = this.additionalDeductions.elderlySupport.onlyChild.amount;
        description = '独生子女';
      } else {
        const maxAmount = this.additionalDeductions.elderlySupport.nonOnlyChild.maxAmount;
        amount = Math.min(elderlySupport.shareAmount, maxAmount);
        description = `非独生子女分摊，每人不超过${maxAmount}元`;
      }

      deductions.elderlySupport = {
        name: '赡养老人',
        monthlyAmount: amount,
        annualAmount: amount * 12,
        isOnlyChild: elderlySupport.isOnlyChild,
        description
      };
      totalMonthlyAmount += amount;
    }

    return {
      totalMonthlyAmount,
      totalAnnualAmount: totalMonthlyAmount * 12,
      deductions,
      summary: Object.keys(deductions).map(key => ({
        name: deductions[key].name,
        monthlyAmount: deductions[key].monthlyAmount
      }))
    };
  }

  /**
   * 计算详细的月度个税（包含所有扣税详情）
   * @param {Object} params - 计算参数
   * @returns {Object} 详细的个税计算结果
   */
  calculateDetailedMonthlyTax(params) {
    const {
      monthlyIncome,
      region = 'default',
      socialInsuranceOptions = {},
      additionalDeductionSelections = {},
      customSocialInsuranceRates = {}
    } = params;

    // 计算详细的五险一金
    const socialInsurance = this.calculateDetailedSocialInsurance(
      monthlyIncome, 
      region, 
      { ...socialInsuranceOptions, customRates: customSocialInsuranceRates }
    );

    // 计算可选择的专项附加扣除
    const additionalDeductions = this.calculateSelectableAdditionalDeductions(additionalDeductionSelections);

    // 基本减除费用
    const basicDeduction = this.deductions.basicDeduction.amount;

    // 计算应纳税所得额
    const taxableIncome = Math.max(0, 
      monthlyIncome - basicDeduction - socialInsurance.totalAmount - additionalDeductions.totalMonthlyAmount
    );

    // 计算个税
    const taxResult = this.calculateProgressiveTax(taxableIncome);

    // 税后收入
    const afterTaxIncome = monthlyIncome - socialInsurance.totalAmount - taxResult.totalTax;

    return {
      monthlyIncome,
      region,
      basicDeduction,
      socialInsurance,
      additionalDeductions,
      taxableIncome,
      tax: taxResult.totalTax,
      afterTaxIncome,
      effectiveRate: taxResult.effectiveRate,
      marginalRate: taxResult.marginalRate,
      bracket: taxResult.bracket,
      deductionDetails: {
        basicDeduction: {
          name: '基本减除费用',
          amount: basicDeduction,
          description: '个税起征点'
        },
        socialInsurance: {
          name: '五险一金',
          amount: socialInsurance.totalAmount,
          details: socialInsurance.details
        },
        additionalDeductions: {
          name: '专项附加扣除',
          amount: additionalDeductions.totalMonthlyAmount,
          details: additionalDeductions.deductions
        }
      },
      taxCalculation: {
        taxableIncome,
        tax: taxResult.totalTax,
        effectiveRate: taxResult.effectiveRate,
        marginalRate: taxResult.marginalRate,
        bracket: taxResult.bracket
      }
    };
  }

  /**
   * 计算年度税后收入（包含每月详情）- 使用累计预扣法
   * @param {Object} params - 年度计算参数
   * @returns {Object} 年度税后收入详情
   */
  calculateAnnualAfterTaxIncome(params) {
    const {
      monthlyIncomes = [], // 12个月的收入数组
      region = 'default',
      socialInsuranceOptions = {},
      additionalDeductionSelections = {},
      customSocialInsuranceRates = {}
    } = params;

    // 如果只提供一个收入，复制到12个月
    const incomes = monthlyIncomes.length === 1 
      ? Array(12).fill(monthlyIncomes[0])
      : monthlyIncomes.slice(0, 12);

    // 确保有12个月的数据
    while (incomes.length < 12) {
      incomes.push(incomes[incomes.length - 1] || 0);
    }

    const monthlyDetails = [];
    let totalIncome = 0;
    let totalSocialInsurance = 0;
    let totalAdditionalDeductions = 0;
    let totalTax = 0;
    let totalAfterTax = 0;

    // 累计预扣法计算 - 每月计算累计税额，然后减去已预缴税额
    let cumulativeIncome = 0;
    let cumulativeSocialInsurance = 0;
    let cumulativeAdditionalDeductions = 0;
    let cumulativeTaxPaid = 0;

    incomes.forEach((income, index) => {
      // 计算当月的社保和专项附加扣除
      const monthlyResult = this.calculateDetailedMonthlyTax({
        monthlyIncome: income,
        region,
        socialInsuranceOptions,
        additionalDeductionSelections,
        customSocialInsuranceRates
      });

      // 累计到当月的总收入、总扣除
      cumulativeIncome += income;
      cumulativeSocialInsurance += monthlyResult.socialInsurance.totalAmount;
      cumulativeAdditionalDeductions += monthlyResult.additionalDeductions.totalMonthlyAmount;

      // 计算累计应纳税所得额
      const cumulativeBasicDeduction = this.deductions.basicDeduction.amount * (index + 1);
      const cumulativeTaxableIncome = Math.max(0, 
        cumulativeIncome - cumulativeBasicDeduction - cumulativeSocialInsurance - cumulativeAdditionalDeductions
      );

      // 计算累计应纳税额
      const cumulativeTaxResult = this.calculateProgressiveTax(cumulativeTaxableIncome);
      const cumulativeTaxDue = cumulativeTaxResult.totalTax;

      // 当月应预扣税额 = 累计应纳税额 - 累计已预扣税额
      const monthlyTax = Math.max(0, cumulativeTaxDue - cumulativeTaxPaid);
      cumulativeTaxPaid += monthlyTax;

      // 当月税后收入
      const monthlyAfterTax = income - monthlyResult.socialInsurance.totalAmount - monthlyTax;

      // 构建月度详情
      const monthDetail = {
        month: index + 1,
        monthName: `${index + 1}月`,
        monthlyIncome: income,
        socialInsurance: monthlyResult.socialInsurance,
        additionalDeductions: monthlyResult.additionalDeductions,
        deductionDetails: monthlyResult.deductionDetails,
        tax: monthlyTax,
        afterTaxIncome: monthlyAfterTax,
        // 累计信息
        cumulativeIncome: cumulativeIncome,
        cumulativeTaxableIncome: cumulativeTaxableIncome,
        cumulativeTax: cumulativeTaxPaid,
        cumulativeAfterTax: totalAfterTax + monthlyAfterTax,
        // 税率信息
        effectiveRate: cumulativeIncome > 0 ? cumulativeTaxPaid / cumulativeIncome : 0,
        marginalRate: cumulativeTaxResult.marginalRate
      };

      monthlyDetails.push(monthDetail);

      totalIncome += income;
      totalSocialInsurance += monthlyResult.socialInsurance.totalAmount;
      totalAdditionalDeductions += monthlyResult.additionalDeductions.totalMonthlyAmount;
      totalTax += monthlyTax;
      totalAfterTax += monthlyAfterTax;
    });

    const averageMonthlyIncome = totalIncome / 12;
    const averageAfterTaxIncome = totalAfterTax / 12;
    const annualEffectiveRate = totalIncome > 0 ? totalTax / totalIncome : 0;

    return {
      summary: {
        totalIncome,
        totalSocialInsurance,
        totalAdditionalDeductions,
        totalTax,
        totalAfterTax,
        averageMonthlyIncome,
        averageAfterTaxIncome,
        annualEffectiveRate
      },
      monthlyDetails,
      yearlyBreakdown: {
        income: totalIncome,
        basicDeduction: this.deductions.basicDeduction.amount * 12,
        socialInsurance: totalSocialInsurance,
        additionalDeductions: totalAdditionalDeductions,
        taxableIncome: Math.max(0, totalIncome - this.deductions.basicDeduction.amount * 12 - totalSocialInsurance - totalAdditionalDeductions),
        tax: totalTax,
        afterTaxIncome: totalAfterTax
      }
    };
  }

  /**
   * 计算七级超额累进税率
   */
  calculateProgressiveTax(taxableIncome) {
    if (taxableIncome <= 0) {
      return {
        totalTax: 0,
        effectiveRate: 0,
        marginalRate: this.taxBrackets.taxBrackets[0].taxRate,
        bracket: 1,
        details: []
      };
    }

    const brackets = this.taxBrackets.taxBrackets;
    let totalTax = 0;
    let currentBracket = 1;
    let marginalRate = 0;

    for (const bracket of brackets) {
      const { level, minIncome, maxIncome, taxRate, quickDeduction } = bracket;
      
      if (taxableIncome > minIncome) {
        currentBracket = level;
        marginalRate = taxRate;
        
        if (maxIncome === null || taxableIncome <= maxIncome) {
          totalTax = taxableIncome * taxRate - quickDeduction;
          break;
        }
      }
    }

    const effectiveRate = taxableIncome > 0 ? totalTax / taxableIncome : 0;

    return {
      totalTax: Math.max(0, totalTax),
      effectiveRate,
      marginalRate,
      bracket: currentBracket
    };
  }
}

module.exports = EnhancedTaxCalculator;