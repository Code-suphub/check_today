const configManager = require('../../services/config-manager');

/**
 * 个人所得税计算器服务
 * 提供工资薪金所得税、年终奖税收等计算功能
 */
class TaxCalculator {
  constructor() {
    this.configManager = configManager;
    this.taxBrackets = null;
    this.deductions = null;
    this.additionalDeductions = null;
    this.initialized = false;
  }

  /**
   * 初始化税务计算器，加载配置数据
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      await Promise.all([
        this.loadTaxBrackets(),
        this.loadDeductions(),
        this.loadAdditionalDeductions()
      ]);
      this.initialized = true;
    } catch (error) {
      throw new Error(`税务计算器初始化失败: ${error.message}`);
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
   * 计算七级超额累进税率
   * @param {number} taxableIncome - 应纳税所得额
   * @returns {Object} 税收计算结果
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
    const details = [];

    for (const bracket of brackets) {
      const { level, minIncome, maxIncome, taxRate, quickDeduction } = bracket;
      
      if (taxableIncome > minIncome) {
        currentBracket = level;
        marginalRate = taxRate;
        
        if (maxIncome === null || taxableIncome <= maxIncome) {
          // 使用速算扣除数公式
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
      bracket: currentBracket,
      details
    };
  }

  /**
   * 计算基本减除费用扣除
   * @param {number} monthlyIncome - 月收入
   * @returns {Object} 基本扣除结果
   */
  calculateBasicDeduction(monthlyIncome) {
    const basicDeductionAmount = this.deductions.basicDeduction.amount;
    const taxableIncome = Math.max(0, monthlyIncome - basicDeductionAmount);

    return {
      amount: basicDeductionAmount,
      taxableIncome,
      description: this.deductions.basicDeduction.description
    };
  }

  /**
   * 计算年度基本减除费用扣除
   * @param {number} annualIncome - 年收入
   * @returns {Object} 年度基本扣除结果
   */
  calculateAnnualBasicDeduction(annualIncome) {
    const annualBasicDeduction = this.deductions.basicDeduction.amount * 12;
    const taxableIncome = Math.max(0, annualIncome - annualBasicDeduction);

    return {
      amount: annualBasicDeduction,
      taxableIncome,
      description: `${this.deductions.basicDeduction.description} × 12个月`
    };
  }

  /**
   * 计算养老保险扣除
   * @param {number} monthlyIncome - 月收入
   * @param {Object} options - 选项（缴费基数限制等）
   * @returns {Object} 养老保险扣除结果
   */
  calculatePensionInsurance(monthlyIncome, options = {}) {
    const rate = this.deductions.socialInsurance.pension.rate;
    const base = this.adjustInsuranceBase(monthlyIncome, options);
    const amount = base * rate;

    return {
      rate,
      amount,
      base,
      adjustedBase: base,
      description: this.deductions.socialInsurance.pension.description
    };
  }

  /**
   * 计算医疗保险扣除
   * @param {number} monthlyIncome - 月收入
   * @param {Object} options - 选项
   * @returns {Object} 医疗保险扣除结果
   */
  calculateMedicalInsurance(monthlyIncome, options = {}) {
    const rate = this.deductions.socialInsurance.medical.rate;
    const base = this.adjustInsuranceBase(monthlyIncome, options);
    const amount = base * rate;

    return {
      rate,
      amount,
      base,
      adjustedBase: base,
      description: this.deductions.socialInsurance.medical.description
    };
  }

  /**
   * 计算失业保险扣除
   * @param {number} monthlyIncome - 月收入
   * @param {Object} options - 选项
   * @returns {Object} 失业保险扣除结果
   */
  calculateUnemploymentInsurance(monthlyIncome, options = {}) {
    const rate = this.deductions.socialInsurance.unemployment.rate;
    const base = this.adjustInsuranceBase(monthlyIncome, options);
    const amount = base * rate;

    return {
      rate,
      amount,
      base,
      adjustedBase: base,
      description: this.deductions.socialInsurance.unemployment.description
    };
  }

  /**
   * 计算住房公积金扣除
   * @param {number} monthlyIncome - 月收入
   * @param {number} rate - 公积金缴费比例
   * @param {Object} options - 选项
   * @returns {Object} 住房公积金扣除结果
   */
  calculateHousingFund(monthlyIncome, rate, options = {}) {
    const minRate = this.deductions.socialInsurance.housingFund.minRate;
    const maxRate = this.deductions.socialInsurance.housingFund.maxRate;
    
    // 验证费率范围
    const validRate = Math.max(minRate, Math.min(maxRate, rate));
    const base = this.adjustInsuranceBase(monthlyIncome, options);
    const amount = base * validRate;

    return {
      rate: validRate,
      amount,
      base,
      adjustedBase: base,
      description: this.deductions.socialInsurance.housingFund.description
    };
  }

  /**
   * 调整保险缴费基数（处理上下限）
   * @param {number} income - 收入
   * @param {Object} options - 选项（包含minBase和maxBase）
   * @returns {number} 调整后的缴费基数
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
   * 计算三险一金总扣除额
   * @param {number} monthlyIncome - 月收入
   * @param {number} housingFundRate - 公积金缴费比例
   * @param {Object} options - 选项
   * @returns {Object} 三险一金扣除结果
   */
  calculateSocialInsuranceDeduction(monthlyIncome, housingFundRate = 0.12, options = {}) {
    const pension = this.calculatePensionInsurance(monthlyIncome, options);
    const medical = this.calculateMedicalInsurance(monthlyIncome, options);
    const unemployment = this.calculateUnemploymentInsurance(monthlyIncome, options);
    const housingFund = this.calculateHousingFund(monthlyIncome, housingFundRate, options);

    const totalAmount = pension.amount + medical.amount + unemployment.amount + housingFund.amount;
    const totalRate = pension.rate + medical.rate + unemployment.rate + housingFund.rate;

    return {
      totalAmount,
      totalRate,
      pension: pension.amount,
      medical: medical.amount,
      unemployment: unemployment.amount,
      housingFund: housingFund.amount,
      adjustedBase: pension.adjustedBase,
      details: {
        pension,
        medical,
        unemployment,
        housingFund
      }
    };
  }

  /**
   * 计算子女教育扣除
   * @param {number} childrenCount - 子女数量
   * @returns {Object} 子女教育扣除结果
   */
  calculateChildEducationDeduction(childrenCount) {
    const perChild = this.additionalDeductions.childEducation.amount;
    const amount = perChild * childrenCount;

    return {
      amount,
      perChild,
      childrenCount,
      description: this.additionalDeductions.childEducation.description
    };
  }

  /**
   * 计算继续教育扣除
   * @param {string} type - 教育类型（academic: 学历教育, professional: 职业资格）
   * @returns {Object} 继续教育扣除结果
   */
  calculateContinuingEducationDeduction(type) {
    if (type === 'academic') {
      const monthlyAmount = this.additionalDeductions.continuingEducation.academicEducation.amount;
      return {
        type: 'academic',
        monthlyAmount,
        annualAmount: monthlyAmount * 12,
        description: this.additionalDeductions.continuingEducation.academicEducation.description
      };
    } else if (type === 'professional') {
      const annualAmount = this.additionalDeductions.continuingEducation.professionalQualification.amount;
      return {
        type: 'professional',
        annualAmount,
        monthlyAmount: annualAmount / 12,
        description: this.additionalDeductions.continuingEducation.professionalQualification.description
      };
    } else {
      throw new Error('无效的继续教育类型');
    }
  }

  /**
   * 计算住房贷款利息扣除
   * @returns {Object} 住房贷款利息扣除结果
   */
  calculateHousingLoanInterestDeduction() {
    const monthlyAmount = this.additionalDeductions.housingLoanInterest.amount;
    const maxPeriod = this.additionalDeductions.housingLoanInterest.maxPeriod;

    return {
      monthlyAmount,
      annualAmount: monthlyAmount * 12,
      maxPeriod,
      description: this.additionalDeductions.housingLoanInterest.description,
      note: this.additionalDeductions.housingLoanInterest.note
    };
  }

  /**
   * 计算住房租金扣除
   * @param {string} cityTier - 城市等级（tier1, tier2, tier3）
   * @returns {Object} 住房租金扣除结果
   */
  calculateHousingRentDeduction(cityTier) {
    let monthlyAmount;
    let description;

    switch (cityTier) {
      case 'tier1':
        monthlyAmount = this.additionalDeductions.housingRent.tier1Cities.amount;
        description = this.additionalDeductions.housingRent.tier1Cities.description;
        break;
      case 'tier2':
        monthlyAmount = this.additionalDeductions.housingRent.tier2Cities.amount;
        description = this.additionalDeductions.housingRent.tier2Cities.description;
        break;
      case 'tier3':
        monthlyAmount = this.additionalDeductions.housingRent.tier3Cities.amount;
        description = this.additionalDeductions.housingRent.tier3Cities.description;
        break;
      default:
        throw new Error('无效的城市等级');
    }

    return {
      monthlyAmount,
      annualAmount: monthlyAmount * 12,
      cityTier,
      description
    };
  }

  /**
   * 计算赡养老人扣除
   * @param {boolean} isOnlyChild - 是否独生子女
   * @param {number} shareAmount - 非独生子女分摊金额
   * @returns {Object} 赡养老人扣除结果
   */
  calculateElderlySupport(isOnlyChild, shareAmount = 0) {
    if (isOnlyChild) {
      const monthlyAmount = this.additionalDeductions.elderlySupport.onlyChild.amount;
      return {
        monthlyAmount,
        annualAmount: monthlyAmount * 12,
        isOnlyChild: true,
        description: this.additionalDeductions.elderlySupport.onlyChild.description
      };
    } else {
      const maxAmount = this.additionalDeductions.elderlySupport.nonOnlyChild.maxAmount;
      const validShareAmount = Math.min(shareAmount, maxAmount);
      
      return {
        monthlyAmount: validShareAmount,
        annualAmount: validShareAmount * 12,
        maxAmount,
        isOnlyChild: false,
        description: this.additionalDeductions.elderlySupport.nonOnlyChild.description,
        note: this.additionalDeductions.elderlySupport.nonOnlyChild.note
      };
    }
  }

  /**
   * 计算大病医疗扣除
   * @param {number} medicalExpenses - 医疗费用
   * @returns {Object} 大病医疗扣除结果
   */
  calculateSeriousIllnessDeduction(medicalExpenses) {
    const threshold = this.additionalDeductions.seriousIllness.threshold;
    const maxDeduction = this.additionalDeductions.seriousIllness.maxAmount;
    
    let deductibleAmount = 0;
    if (medicalExpenses > threshold) {
      deductibleAmount = Math.min(medicalExpenses - threshold, maxDeduction);
    }

    return {
      deductibleAmount,
      threshold,
      maxDeduction,
      medicalExpenses,
      description: this.additionalDeductions.seriousIllness.description,
      note: this.additionalDeductions.seriousIllness.note
    };
  }

  /**
   * 计算月度工资薪金个税
   * @param {Object} params - 计算参数
   * @returns {Object} 月度个税计算结果
   */
  calculateMonthlySalaryTax(params) {
    const { monthlyIncome, socialInsurance = {}, additionalDeductions = {} } = params;

    // 参数验证
    if (monthlyIncome < 0) {
      throw new Error('月收入不能为负数');
    }

    // 计算基本减除费用
    const basicDeduction = this.calculateBasicDeduction(monthlyIncome);
    
    // 计算三险一金扣除
    const socialInsuranceTotal = (socialInsurance.pension || 0) + 
                                (socialInsurance.medical || 0) + 
                                (socialInsurance.unemployment || 0) + 
                                (socialInsurance.housingFund || 0);

    // 计算专项附加扣除总额
    const additionalDeductionTotal = Object.values(additionalDeductions).reduce((sum, amount) => sum + (amount || 0), 0);

    // 计算应纳税所得额
    const taxableIncome = Math.max(0, monthlyIncome - basicDeduction.amount - socialInsuranceTotal - additionalDeductionTotal);

    // 计算个税
    const taxResult = this.calculateProgressiveTax(taxableIncome);

    return {
      monthlyIncome,
      basicDeduction: basicDeduction.amount,
      socialInsuranceDeduction: socialInsuranceTotal,
      additionalDeductionTotal,
      taxableIncome,
      tax: taxResult.totalTax,
      afterTaxIncome: monthlyIncome - taxResult.totalTax, // 税后收入不扣除社保，因为社保已经在计算个税时扣除了
      effectiveRate: taxResult.effectiveRate,
      marginalRate: taxResult.marginalRate,
      bracket: taxResult.bracket
    };
  }

  /**
   * 计算年度工资薪金个税
   * @param {Object} params - 年度计算参数
   * @returns {Object} 年度个税计算结果
   */
  calculateAnnualSalaryTax(params) {
    const { 
      annualIncome, 
      annualSocialInsurance = 0, 
      annualAdditionalDeductions = 0, 
      monthlyTaxPaid = 0  // 实际上是已预缴的总税额
    } = params;

    // 计算年度基本减除费用
    const annualBasicDeduction = this.deductions.basicDeduction.amount * 12;

    // 计算年度应纳税所得额
    const taxableIncome = Math.max(0, annualIncome - annualBasicDeduction - annualSocialInsurance - annualAdditionalDeductions);

    // 计算年度应纳税额
    const taxResult = this.calculateProgressiveTax(taxableIncome);
    const annualTax = taxResult.totalTax;

    // 计算应补退税额 - monthlyTaxPaid实际上是已预缴的总税额
    const totalPaidTax = monthlyTaxPaid;
    const refundOrPayment = annualTax - totalPaidTax;

    return {
      annualIncome,
      annualBasicDeduction,
      annualSocialInsurance,
      annualAdditionalDeductions,
      taxableIncome,
      annualTax,
      totalPaidTax,
      refundOrPayment,
      isRefund: refundOrPayment < 0,
      effectiveRate: taxResult.effectiveRate,
      marginalRate: taxResult.marginalRate,
      bracket: taxResult.bracket
    };
  }

  /**
   * 计算年终奖单独计税
   * @param {number} bonusAmount - 年终奖金额
   * @returns {Object} 年终奖单独计税结果
   */
  calculateYearEndBonusSeparate(bonusAmount) {
    // 参数验证
    if (bonusAmount < 0) {
      throw new Error('年终奖金额不能为负数');
    }

    if (bonusAmount === 0) {
      return {
        bonusAmount: 0,
        monthlyAverage: 0,
        taxRate: 0.03,
        tax: 0,
        afterTaxBonus: 0,
        effectiveRate: 0,
        method: 'separate'
      };
    }

    // 计算月平均金额
    const monthlyAverage = bonusAmount / 12;

    // 根据月平均金额确定税率和速算扣除数（年终奖专用算法）
    // 将月平均金额与年度税率表对比，找到对应的税率
    const brackets = this.taxBrackets.taxBrackets;
    let taxRate = 0;
    let quickDeduction = 0;

    // 将月平均金额转换为年度金额来匹配税率表
    const annualEquivalent = monthlyAverage * 12;

    for (const bracket of brackets) {
      const { minIncome, maxIncome, taxRate: rate, quickDeduction: deduction } = bracket;
      
      if (annualEquivalent >= minIncome && (maxIncome === null || annualEquivalent <= maxIncome)) {
        taxRate = rate;
        quickDeduction = deduction;
        break;
      }
    }

    // 计算年终奖应纳税额（年终奖计算不使用速算扣除数）
    const tax = bonusAmount * taxRate;
    const afterTaxBonus = bonusAmount - tax;
    const effectiveRate = tax / bonusAmount;

    return {
      bonusAmount,
      monthlyAverage,
      taxRate,
      quickDeduction,
      tax: Math.max(0, tax),
      afterTaxBonus,
      effectiveRate,
      method: 'separate'
    };
  }

  /**
   * 计算年终奖并入综合所得计税
   * @param {number} bonusAmount - 年终奖金额
   * @param {number} annualSalary - 年度工资薪金
   * @param {number} annualDeductions - 年度扣除总额
   * @returns {Object} 年终奖并入综合所得计税结果
   */
  calculateYearEndBonusIntegrated(bonusAmount, annualSalary, annualDeductions = 0) {
    // 参数验证
    if (bonusAmount < 0) {
      throw new Error('年终奖金额不能为负数');
    }
    if (annualSalary < 0) {
      throw new Error('年度工资不能为负数');
    }

    // 计算综合所得
    const totalIncome = annualSalary + bonusAmount;
    
    // 计算应纳税所得额
    const taxableIncome = Math.max(0, totalIncome - annualDeductions);
    
    // 计算综合所得税
    const taxResult = this.calculateProgressiveTax(taxableIncome);
    const totalTax = taxResult.totalTax;

    return {
      bonusAmount,
      annualSalary,
      totalIncome,
      annualDeductions,
      taxableIncome,
      totalTax,
      effectiveRate: taxResult.effectiveRate,
      marginalRate: taxResult.marginalRate,
      bracket: taxResult.bracket,
      method: 'integrated'
    };
  }

  /**
   * 计算年终奖最优计税方式
   * @param {number} bonusAmount - 年终奖金额
   * @param {number} annualSalary - 年度工资薪金
   * @param {number} annualDeductions - 年度扣除总额
   * @returns {Object} 最优计税方式结果
   */
  calculateYearEndBonusOptimal(bonusAmount, annualSalary, annualDeductions = 0) {
    // 计算单独计税
    const separateResult = this.calculateYearEndBonusSeparate(bonusAmount);
    
    // 计算工资薪金单独的税额
    const salaryTaxableIncome = Math.max(0, annualSalary - annualDeductions);
    const salaryTaxResult = this.calculateProgressiveTax(salaryTaxableIncome);
    const salaryTax = salaryTaxResult.totalTax;
    
    // 单独计税总税额 = 工资税 + 年终奖税
    const separateTotalTax = salaryTax + separateResult.tax;
    
    // 计算并入综合所得计税
    const integratedResult = this.calculateYearEndBonusIntegrated(bonusAmount, annualSalary, annualDeductions);
    const integratedTotalTax = integratedResult.totalTax;
    
    // 比较两种方式
    const isSeparateBetter = separateTotalTax <= integratedTotalTax;
    const taxSavings = Math.abs(integratedTotalTax - separateTotalTax);
    
    return {
      bonusAmount,
      annualSalary,
      separateMethod: {
        salaryTax,
        bonusTax: separateResult.tax,
        totalTax: separateTotalTax,
        afterTaxTotal: annualSalary + bonusAmount - separateTotalTax
      },
      integratedMethod: {
        totalTax: integratedTotalTax,
        afterTaxTotal: annualSalary + bonusAmount - integratedTotalTax
      },
      recommendedMethod: isSeparateBetter ? 'separate' : 'integrated',
      taxSavings,
      recommendation: isSeparateBetter 
        ? `建议选择单独计税，可节省税款${taxSavings.toFixed(2)}元`
        : `建议选择并入综合所得计税，可节省税款${taxSavings.toFixed(2)}元`
    };
  }

  /**
   * 计算劳务报酬所得税
   * @param {number} income - 劳务报酬收入
   * @returns {Object} 劳务报酬所得税计算结果
   */
  calculateLaborRemunerationTax(income) {
    if (income < 0) {
      throw new Error('劳务报酬收入不能为负数');
    }

    if (income === 0) {
      return {
        income: 0,
        deductionAmount: 0,
        taxableIncome: 0,
        preWithholdingRate: 0.20,
        tax: 0,
        afterTaxIncome: 0
      };
    }

    let deductionAmount;
    let deductionRate;
    let taxableIncome;
    let preWithholdingRate;
    let quickDeduction = 0;

    // 确定减除费用
    if (income <= 4000) {
      // 收入不超过4000元，减除费用800元
      deductionAmount = 800;
      taxableIncome = Math.max(0, income - deductionAmount);
    } else {
      // 收入超过4000元，减除20%费用
      deductionRate = 0.20;
      deductionAmount = income * deductionRate;
      taxableIncome = income - deductionAmount;
    }

    // 确定预扣率和速算扣除数（基于原收入金额）
    if (income <= 20000) {
      preWithholdingRate = 0.20;
      quickDeduction = 0;
    } else if (income <= 50000) {
      preWithholdingRate = 0.30;
      quickDeduction = 2000;
    } else {
      preWithholdingRate = 0.40;
      quickDeduction = 7000;
    }

    // 计算预扣税额
    const tax = Math.max(0, taxableIncome * preWithholdingRate - quickDeduction);
    const afterTaxIncome = income - tax;

    return {
      income,
      deductionAmount,
      deductionRate,
      taxableIncome,
      preWithholdingRate,
      quickDeduction,
      tax,
      afterTaxIncome
    };
  }

  /**
   * 计算稿酬所得税
   * @param {number} income - 稿酬收入
   * @returns {Object} 稿酬所得税计算结果
   */
  calculateRoyaltyTax(income) {
    if (income < 0) {
      throw new Error('稿酬所得收入不能为负数');
    }

    if (income === 0) {
      return {
        income: 0,
        deductionAmount: 0,
        afterDeduction: 0,
        reductionRate: 0.70,
        taxableIncome: 0,
        preWithholdingRate: 0.20,
        tax: 0,
        afterTaxIncome: 0
      };
    }

    let deductionAmount;
    let deductionRate;
    let afterDeduction;

    // 确定减除费用
    if (income <= 4000) {
      // 收入不超过4000元，减除费用800元
      deductionAmount = 800;
      afterDeduction = Math.max(0, income - deductionAmount);
    } else {
      // 收入超过4000元，减除20%费用
      deductionRate = 0.20;
      deductionAmount = income * deductionRate;
      afterDeduction = income - deductionAmount;
    }

    // 稿酬所得减按70%计税
    const reductionRate = 0.70;
    const taxableIncome = afterDeduction * reductionRate;

    // 预扣率固定为20%
    const preWithholdingRate = 0.20;
    const tax = taxableIncome * preWithholdingRate;
    const afterTaxIncome = income - tax;

    return {
      income,
      deductionAmount,
      deductionRate,
      afterDeduction,
      reductionRate,
      taxableIncome,
      preWithholdingRate,
      tax,
      afterTaxIncome
    };
  }

  /**
   * 计算特许权使用费所得税
   * @param {number} income - 特许权使用费收入
   * @returns {Object} 特许权使用费所得税计算结果
   */
  calculateLicenseFeeTax(income) {
    if (income < 0) {
      throw new Error('特许权使用费收入不能为负数');
    }

    if (income === 0) {
      return {
        income: 0,
        deductionAmount: 0,
        taxableIncome: 0,
        preWithholdingRate: 0.20,
        tax: 0,
        afterTaxIncome: 0
      };
    }

    let deductionAmount;
    let deductionRate;
    let taxableIncome;

    // 确定减除费用
    if (income <= 4000) {
      // 收入不超过4000元，减除费用800元
      deductionAmount = 800;
      taxableIncome = Math.max(0, income - deductionAmount);
    } else {
      // 收入超过4000元，减除20%费用
      deductionRate = 0.20;
      deductionAmount = income * deductionRate;
      taxableIncome = income - deductionAmount;
    }

    // 预扣率固定为20%
    const preWithholdingRate = 0.20;
    const tax = taxableIncome * preWithholdingRate;
    const afterTaxIncome = income - tax;

    return {
      income,
      deductionAmount,
      deductionRate,
      taxableIncome,
      preWithholdingRate,
      tax,
      afterTaxIncome
    };
  }

  /**
   * 计算继续教育扣除（支持同时存在学历教育和职业资格）
   * @param {string} type - 教育类型（academic: 学历教育, professional: 职业资格, both: 两者都有）
   * @param {Object} options - 选项
   * @returns {Object} 继续教育扣除结果
   */
  calculateContinuingEducationDeduction(type, options = {}) {
    if (type === 'academic') {
      const monthlyAmount = this.additionalDeductions.continuingEducation.academicEducation.amount;
      return {
        type: 'academic',
        monthlyAmount,
        annualAmount: monthlyAmount * 12,
        description: this.additionalDeductions.continuingEducation.academicEducation.description
      };
    } else if (type === 'professional') {
      const annualAmount = this.additionalDeductions.continuingEducation.professionalQualification.amount;
      return {
        type: 'professional',
        annualAmount,
        monthlyAmount: annualAmount / 12,
        description: this.additionalDeductions.continuingEducation.professionalQualification.description
      };
    } else if (type === 'both') {
      const academicMonthly = this.additionalDeductions.continuingEducation.academicEducation.amount;
      const professionalAnnual = this.additionalDeductions.continuingEducation.professionalQualification.amount;
      const professionalMonthly = professionalAnnual / 12;

      return {
        type: 'both',
        academicEducation: {
          monthlyAmount: academicMonthly,
          annualAmount: academicMonthly * 12,
          description: this.additionalDeductions.continuingEducation.academicEducation.description
        },
        professionalQualification: {
          annualAmount: professionalAnnual,
          monthlyAmount: professionalMonthly,
          description: this.additionalDeductions.continuingEducation.professionalQualification.description
        },
        totalMonthlyAmount: academicMonthly + professionalMonthly,
        totalAnnualAmount: (academicMonthly * 12) + professionalAnnual
      };
    } else {
      throw new Error('无效的继续教育类型');
    }
  }

  /**
   * 计算家庭大病医疗扣除
   * @param {Object} familyMedicalExpenses - 家庭医疗费用
   * @returns {Object} 家庭大病医疗扣除结果
   */
  calculateFamilySeriousIllnessDeduction(familyMedicalExpenses) {
    const threshold = this.additionalDeductions.seriousIllness.threshold;
    const maxDeduction = this.additionalDeductions.seriousIllness.maxAmount;

    const {
      taxpayer = 0,
      spouse = 0,
      children = [],
      parents = []
    } = familyMedicalExpenses;

    // 计算各成员可扣除金额
    const taxpayerDeduction = Math.max(0, taxpayer - threshold);
    const spouseDeduction = Math.max(0, spouse - threshold);
    const childrenDeduction = children.reduce((sum, expense) => sum + Math.max(0, expense - threshold), 0);
    const parentsDeduction = parents.reduce((sum, expense) => sum + Math.max(0, expense - threshold), 0);

    // 计算总扣除金额（不超过最高限额）
    const totalBeforeLimit = taxpayerDeduction + spouseDeduction + childrenDeduction + parentsDeduction;
    const totalDeduction = Math.min(totalBeforeLimit, maxDeduction);

    return {
      taxpayerDeduction,
      spouseDeduction,
      childrenDeduction,
      parentsDeduction,
      totalDeduction,
      threshold,
      maxDeduction,
      description: this.additionalDeductions.seriousIllness.description
    };
  }

  /**
   * 计算住房扣除（住房贷款利息与住房租金互斥）
   * @param {Object} params - 住房参数
   * @returns {Object} 住房扣除结果
   */
  calculateHousingDeduction(params) {
    const {
      hasHousingLoan = false,
      hasRentalHousing = false,
      cityTier,
      loanInterestAmount,
      rentAmount
    } = params;

    let selectedType;
    let monthlyAmount;
    let reason;

    const housingLoan = {
      available: hasHousingLoan,
      monthlyAmount: hasHousingLoan ? (loanInterestAmount || this.additionalDeductions.housingLoanInterest.amount) : 0,
      selected: false
    };

    const housingRent = {
      available: hasRentalHousing,
      monthlyAmount: 0,
      selected: false
    };

    if (hasRentalHousing && cityTier) {
      const rentDeduction = this.calculateHousingRentDeduction(cityTier);
      housingRent.monthlyAmount = rentDeduction.monthlyAmount;
    }

    // 如果同时有房贷和租房，选择金额较高的
    if (hasHousingLoan && hasRentalHousing) {
      if (housingRent.monthlyAmount >= housingLoan.monthlyAmount) {
        selectedType = 'rent';
        monthlyAmount = housingRent.monthlyAmount;
        housingRent.selected = true;
        reason = '租金扣除金额更高，选择住房租金扣除';
      } else {
        selectedType = 'loan';
        monthlyAmount = housingLoan.monthlyAmount;
        housingLoan.selected = true;
        reason = '贷款利息扣除金额更高，选择住房贷款利息扣除';
      }
    } else if (hasHousingLoan) {
      selectedType = 'loan';
      monthlyAmount = housingLoan.monthlyAmount;
      housingLoan.selected = true;
      reason = '选择住房贷款利息扣除';
    } else if (hasRentalHousing) {
      selectedType = 'rent';
      monthlyAmount = housingRent.monthlyAmount;
      housingRent.selected = true;
      reason = '选择住房租金扣除';
    } else {
      selectedType = 'none';
      monthlyAmount = 0;
      reason = '无住房相关扣除';
    }

    return {
      selectedType,
      monthlyAmount,
      annualAmount: monthlyAmount * 12,
      reason,
      housingLoan,
      housingRent
    };
  }

  /**
   * 计算赡养老人扣除（支持多子女分摊）
   * @param {boolean} isOnlyChild - 是否独生子女
   * @param {Object} params - 分摊参数
   * @returns {Object} 赡养老人扣除结果
   */
  calculateElderlySupport(isOnlyChild, params = {}) {
    if (isOnlyChild) {
      const monthlyAmount = this.additionalDeductions.elderlySupport.onlyChild.amount;
      return {
        monthlyAmount,
        annualAmount: monthlyAmount * 12,
        isOnlyChild: true,
        description: this.additionalDeductions.elderlySupport.onlyChild.description
      };
    } else {
      const {
        siblingsCount = 2,
        shareMethod = 'equal', // equal: 平均分摊, designated: 指定分摊
        designatedAmounts = [],
        totalAmount = 2000
      } = params;

      const maxAmountPerPerson = this.additionalDeductions.elderlySupport.nonOnlyChild.maxAmount;
      let monthlyAmount;
      let adjustedDesignatedAmounts;

      if (shareMethod === 'equal') {
        // 平均分摊
        monthlyAmount = Math.min(totalAmount / siblingsCount, maxAmountPerPerson);
      } else if (shareMethod === 'designated') {
        // 指定分摊
        adjustedDesignatedAmounts = designatedAmounts.map(amount => Math.min(amount, maxAmountPerPerson));
        monthlyAmount = adjustedDesignatedAmounts[0] || 0; // 假设返回当前纳税人的分摊金额
        totalAmount = adjustedDesignatedAmounts.reduce((sum, amount) => sum + amount, 0);
      }

      return {
        monthlyAmount,
        annualAmount: monthlyAmount * 12,
        isOnlyChild: false,
        siblingsCount,
        shareMethod,
        designatedAmounts: adjustedDesignatedAmounts,
        totalAmount,
        maxAmountPerPerson,
        description: this.additionalDeductions.elderlySupport.nonOnlyChild.description,
        note: this.additionalDeductions.elderlySupport.nonOnlyChild.note
      };
    }
  }

  /**
   * 计算年度汇算清缴
   * @param {Object} params - 年度汇算参数
   * @returns {Object} 年度汇算清缴结果
   */
  calculateAnnualSettlement(params) {
    const {
      salaryIncome = 0,
      laborRemuneration = 0,
      royalty = 0,
      licenseFee = 0,
      annualSocialInsurance = 0,
      annualAdditionalDeductions = 0,
      monthlyTaxPaid = 0,
      quarterlyTaxPaid = 0
    } = params;

    // 稿酬所得减按70%计税
    const royaltyTaxableAmount = royalty * 0.70;

    // 计算综合所得
    const comprehensiveIncome = salaryIncome + laborRemuneration + royaltyTaxableAmount + licenseFee;

    // 计算年度基本减除费用
    const annualBasicDeduction = this.deductions.basicDeduction.amount * 12;

    // 计算年度应纳税所得额
    const taxableIncome = Math.max(0, comprehensiveIncome - annualBasicDeduction - annualSocialInsurance - annualAdditionalDeductions);

    // 计算年度应纳税额
    const taxResult = this.calculateProgressiveTax(taxableIncome);
    const annualTax = taxResult.totalTax;

    // 计算已预缴税额
    const totalPaidTax = monthlyTaxPaid + quarterlyTaxPaid;

    // 计算应补退税额
    const refundOrPayment = annualTax - totalPaidTax;

    return {
      salaryIncome,
      laborRemuneration,
      royalty,
      royaltyTaxableAmount,
      licenseFee,
      comprehensiveIncome,
      annualBasicDeduction,
      annualSocialInsurance,
      annualAdditionalDeductions,
      taxableIncome,
      annualTax,
      totalPaidTax,
      refundOrPayment,
      isRefund: refundOrPayment < 0,
      effectiveRate: taxResult.effectiveRate,
      marginalRate: taxResult.marginalRate,
      bracket: taxResult.bracket
    };
  }

  /**
   * 获取年度汇算清缴优化建议
   * @param {Object} settlementResult - 汇算清缴结果
   * @param {Object} originalParams - 原始参数
   * @returns {Object} 优化建议
   */
  getAnnualSettlementOptimization(settlementResult, originalParams) {
    const suggestions = [];
    let potentialSavings = 0;
    const recommendedDeductions = {};

    // 检查专项附加扣除是否充分利用
    const currentAdditionalDeductions = originalParams.annualAdditionalDeductions || 0;
    const maxPossibleDeductions = this.calculateMaxAdditionalDeductions();

    if (currentAdditionalDeductions < maxPossibleDeductions) {
      const additionalDeductionSavings = (maxPossibleDeductions - currentAdditionalDeductions) * settlementResult.marginalRate;
      suggestions.push(`建议充分利用专项附加扣除，可节省税款${additionalDeductionSavings.toFixed(2)}元`);
      potentialSavings += additionalDeductionSavings;

      // 推荐具体的扣除项目
      recommendedDeductions.childEducation = this.additionalDeductions.childEducation.amount * 12;
      recommendedDeductions.elderlySupport = this.additionalDeductions.elderlySupport.onlyChild.amount * 12;
      recommendedDeductions.housingLoanInterest = this.additionalDeductions.housingLoanInterest.amount * 12;
      recommendedDeductions.continuingEducation = this.additionalDeductions.continuingEducation.academicEducation.amount * 12;
    }

    // 检查是否有大病医疗扣除机会
    if (!originalParams.seriousIllnessDeduction) {
      suggestions.push('如有符合条件的大病医疗支出，可申请专项附加扣除');
    }

    return {
      suggestions,
      potentialSavings,
      recommendedDeductions,
      currentAdditionalDeductions,
      maxPossibleDeductions
    };
  }

  /**
   * 计算最大可能的专项附加扣除
   * @returns {number} 最大专项附加扣除金额
   */
  calculateMaxAdditionalDeductions() {
    // 假设最大情况：2个子女教育 + 继续教育 + 住房贷款利息 + 赡养老人
    const childEducation = this.additionalDeductions.childEducation.amount * 2 * 12; // 2个子女
    const continuingEducation = this.additionalDeductions.continuingEducation.academicEducation.amount * 12;
    const housingLoanInterest = this.additionalDeductions.housingLoanInterest.amount * 12;
    const elderlySupport = this.additionalDeductions.elderlySupport.onlyChild.amount * 12;

    return childEducation + continuingEducation + housingLoanInterest + elderlySupport;
  }

  /**
   * 获取年终奖临界点优化建议
   * @param {number} bonusAmount - 年终奖金额
   * @returns {Object} 优化建议
   */
  getYearEndBonusOptimization(bonusAmount) {
    const currentResult = this.calculateYearEndBonusSeparate(bonusAmount);
    const monthlyAverage = bonusAmount / 12;
    
    // 年终奖税率临界点
    const criticalPoints = [36000, 144000, 300000, 420000, 660000, 960000];
    
    let suggestedAmount = bonusAmount;
    let suggestedTax = currentResult.tax;
    let recommendation = '当前年终奖金额已较为合理';
    
    // 检查是否刚好超过临界点
    for (const point of criticalPoints) {
      if (bonusAmount > point && bonusAmount <= point + 1000) {
        // 刚好超过临界点，建议降到临界点
        const suggestedResult = this.calculateYearEndBonusSeparate(point);
        if (suggestedResult.tax < currentResult.tax) {
          suggestedAmount = point;
          suggestedTax = suggestedResult.tax;
          recommendation = `建议将年终奖调整为${point}元，可避免税率跳档，节省税款${(currentResult.tax - suggestedResult.tax).toFixed(2)}元`;
        }
        break;
      }
    }
    
    return {
      currentAmount: bonusAmount,
      currentTax: currentResult.tax,
      suggestedAmount,
      suggestedTax,
      taxSavings: currentResult.tax - suggestedTax,
      recommendation
    };
  }
}

module.exports = TaxCalculator;