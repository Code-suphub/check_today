/**
 * 贷款计算器服务
 * 提供各种贷款类型的计算功能
 */

class CalculatorLoan {
  constructor(configManager = null) {
    this.configManager = configManager;
    this.configs = new Map();
  }

  /**
   * 加载配置文件
   */
  async loadConfig(configPath) {
    if (this.configs.has(configPath)) {
      return this.configs.get(configPath);
    }

    try {
      let config;
      if (this.configManager) {
        config = await this.configManager.getConfig(configPath);
      } else {
        // 同步加载配置文件（用于测试）
        config = require(`../config/${configPath}.json`);
      }
      
      this.configs.set(configPath, config);
      return config;
    } catch (error) {
      console.warn(`配置文件加载失败: ${configPath}`, error);
      return this.getDefaultConfig(configPath);
    }
  }

  /**
   * 获取默认配置
   */
  getDefaultConfig(configPath) {
    const defaults = {
      'finance/loan/consumer_loan': {
        data: {
          rateRange: { minRate: 0.0385, maxRate: 0.24 },
          termOptions: { minMonths: 3, maxMonths: 60 }
        }
      },
      'finance/loan/credit_card': {
        data: {
          availableTerms: [3, 6, 9, 12, 18, 24],
          feeRates: { monthly: { 12: 0.0075 } }
        }
      }
    };
    
    return defaults[configPath] || { data: {} };
  }

  /**
   * 计算消费贷款
   */
  async calculateConsumerLoan(params) {
    this.validateConsumerLoanParams(params);
    
    const config = await this.loadConfig('finance/loan/consumer_loan');
    const { principal, annualRate, termMonths, repaymentType } = params;
    
    // 验证利率范围
    if (config && config.data && config.data.rateRange) {
      const { minRate, maxRate } = config.data.rateRange;
      if (annualRate > maxRate) {
        throw new Error('消费贷款年利率不能超过24%');
      }
    } else {
      // 使用默认验证
      if (annualRate > 0.24) {
        throw new Error('消费贷款年利率不能超过24%');
      }
    }
    
    // 验证期限
    if (termMonths > 360) {
      throw new Error('贷款期限不能超过30年');
    }

    const monthlyRate = annualRate / 12;
    let result;

    if (repaymentType === 'equal_installment') {
      result = this.calculateEqualInstallment(principal, monthlyRate, termMonths);
    } else if (repaymentType === 'equal_principal') {
      result = this.calculateEqualPrincipal(principal, monthlyRate, termMonths);
    } else {
      throw new Error('不支持的还款方式');
    }

    // 添加费用计算
    if (config && config.data && config.data.fees) {
      result.fees = this.calculateLoanFees(principal, config.data.fees);
    }

    return {
      ...result,
      loanType: 'consumer',
      repaymentType,
      annualRate,
      termMonths
    };
  }

  /**
   * 计算信用卡分期
   */
  async calculateCreditCardInstallment(params) {
    this.validateCreditCardParams(params);
    
    const config = await this.loadConfig('finance/loan/credit_card');
    const { amount, termMonths, feeRate, feeType } = params;
    
    // 验证期数
    const availableTerms = config && config.data && config.data.availableTerms ? 
      config.data.availableTerms : [3, 6, 9, 12, 18, 24];
    if (!availableTerms.includes(termMonths)) {
      throw new Error(`不支持的分期期数: ${termMonths}`);
    }

    const monthlyPrincipal = amount / termMonths;
    let result = {
      amount,
      termMonths,
      monthlyPrincipal,
      feeType
    };

    if (feeType === 'monthly') {
      // 按月收取手续费
      const monthlyFee = amount * feeRate;
      result.monthlyFee = monthlyFee;
      result.monthlyPayment = monthlyPrincipal + monthlyFee;
      result.totalFee = monthlyFee * termMonths;
      result.totalPayment = amount + result.totalFee;
      
      // 计算实际年化利率
      result.actualAnnualRate = this.calculateActualRate(amount, result.monthlyPayment, termMonths);
    } else if (feeType === 'upfront') {
      // 一次性收取手续费
      const upfrontFee = amount * feeRate;
      result.upfrontFee = upfrontFee;
      result.firstMonthPayment = monthlyPrincipal + upfrontFee;
      result.monthlyPayment = monthlyPrincipal;
      result.totalFee = upfrontFee;
      result.totalPayment = amount + upfrontFee;
      
      // 计算实际年化利率
      const payments = [result.firstMonthPayment, ...Array(termMonths - 1).fill(monthlyPrincipal)];
      result.actualAnnualRate = this.calculateIRR(amount, payments);
    }

    // 生成还款计划
    result.schedule = this.generateCreditCardSchedule(result);

    return result;
  }

  /**
   * 计算车贷
   */
  async calculateCarLoan(params) {
    this.validateCarLoanParams(params);
    
    const config = await this.loadConfig('finance/loan/car_loan');
    const { carPrice, downPaymentRatio, annualRate, termMonths, carType, loanType } = params;
    
    const downPayment = carPrice * downPaymentRatio;
    const loanAmount = carPrice - downPayment;
    
    // 获取对应的利率配置（如果配置不存在则使用默认值）
    let carConfig, rateConfig;
    if (config && config.data) {
      carConfig = config.data[carType === 'new' ? 'newCar' : 'usedCar'];
      if (carConfig && carConfig.interestRates) {
        rateConfig = carConfig.interestRates[loanType] || carConfig.interestRates.bank;
      }
    }
    
    const monthlyRate = annualRate / 12;
    const loanResult = this.calculateEqualInstallment(loanAmount, monthlyRate, termMonths);
    
    // 计算相关费用
    const fees = config && config.data && config.data.fees ? 
      this.calculateCarLoanFees(loanAmount, config.data.fees) : 
      { total: 0 };
    
    // 计算保险费用
    const insurance = this.calculateCarInsurance(carPrice, carType);
    
    return {
      carPrice,
      downPayment,
      loanAmount,
      ...loanResult,
      fees,
      insurance,
      totalCost: carPrice + loanResult.totalInterest + fees.total + insurance.total,
      loanType: 'car',
      carType,
      financingType: loanType
    };
  }

  /**
   * 计算装修贷
   */
  async calculateRenovationLoan(params) {
    this.validateRenovationLoanParams(params);
    
    const config = await this.loadConfig('finance/loan/renovation_loan');
    const { amount, annualRate, termMonths, repaymentType } = params;
    
    const monthlyRate = annualRate / 12;
    let result;

    if (repaymentType === 'equal_installment') {
      result = this.calculateEqualInstallment(amount, monthlyRate, termMonths);
    } else if (repaymentType === 'interest_only') {
      result = this.calculateInterestOnly(amount, monthlyRate, termMonths);
    }

    // 计算费用
    const fees = this.calculateRenovationLoanFees(amount, config.data.fees);
    
    return {
      ...result,
      fees,
      loanType: 'renovation',
      disbursementStages: config.data.disbursementMethod.stages
    };
  }

  /**
   * 计算装修贷额度
   */
  async calculateRenovationLoanLimit(params) {
    const config = await this.loadConfig('finance/loan/renovation_loan');
    const { houseValue, maxLtvRatio, maxAmount } = params;
    
    const maxLoanByLtv = houseValue * maxLtvRatio;
    const actualMaxLoan = Math.min(maxLoanByLtv, maxAmount);
    
    return {
      houseValue,
      maxLtvRatio,
      maxLoanByLtv,
      maxAmount,
      actualMaxLoan
    };
  }

  /**
   * 计算经营贷
   */
  async calculateBusinessLoan(params) {
    this.validateBusinessLoanParams(params);
    
    const config = await this.loadConfig('finance/loan/business_loan');
    const { amount, annualRate, termMonths, repaymentType, loanType, collateralValue } = params;
    
    const loanConfig = loanType === 'business_mortgage' ? 
      config.data.mortgageLoan : config.data.creditLoan;
    
    const monthlyRate = annualRate / 12;
    let result;

    if (repaymentType === 'equal_installment') {
      result = this.calculateEqualInstallment(amount, monthlyRate, termMonths);
    } else if (repaymentType === 'interest_only') {
      result = this.calculateInterestOnly(amount, monthlyRate, termMonths);
    } else if (repaymentType === 'seasonal') {
      result = this.calculateSeasonalPayment(amount, monthlyRate, termMonths);
    }

    // 计算抵押率（如果是抵押贷款）
    if (loanType === 'business_mortgage' && collateralValue) {
      result.ltvRatio = amount / collateralValue;
    }

    // 计算费用
    const fees = this.calculateBusinessLoanFees(amount, config.data.fees);

    return {
      ...result,
      fees,
      loanType: 'business',
      businessLoanType: loanType
    };
  }

  /**
   * 计算助学贷款
   */
  async calculateStudentLoan(params) {
    this.validateStudentLoanParams(params);
    
    const config = await this.loadConfig('finance/loan/student_loan');
    const { amount, years, annualRate, graceMonths, repaymentMonths, gracePeriodInterest } = params;
    
    // 验证年度额度
    if (amount > config.data.nationalLoan.annualLimit.undergraduate) {
      throw new Error('年度贷款额度不能超过12000元');
    }

    const totalLoanAmount = amount * years;
    const monthlyRate = annualRate / 12;
    
    // 计算宽限期利息
    let gracePeriodInterestAmount = 0;
    if (gracePeriodInterest) {
      gracePeriodInterestAmount = totalLoanAmount * monthlyRate * graceMonths;
    }
    
    // 计算还款期月供
    const principalWithGraceInterest = totalLoanAmount + gracePeriodInterestAmount;
    const monthlyPayment = this.calculateMonthlyPayment(principalWithGraceInterest, monthlyRate, repaymentMonths);
    
    const totalPayment = monthlyPayment * repaymentMonths;
    const totalInterest = totalPayment - totalLoanAmount;
    const totalInterestWithGrace = totalInterest + gracePeriodInterestAmount;

    return {
      amount,
      years,
      totalLoanAmount,
      graceMonths,
      repaymentMonths,
      gracePeriodInterest: gracePeriodInterestAmount,
      monthlyPayment,
      totalPayment,
      totalInterest,
      totalInterestWithGrace,
      loanType: 'student'
    };
  }

  /**
   * 贷款方案对比
   */
  async compareLoanOptions(loans) {
    const results = [];
    
    for (const loan of loans) {
      let result;
      
      switch (loan.type) {
        case 'consumer':
          result = await this.calculateConsumerLoan(loan);
          break;
        case 'credit_card':
          result = await this.calculateCreditCardInstallment(loan);
          break;
        case 'car':
          result = await this.calculateCarLoan(loan);
          break;
        default:
          continue;
      }
      
      results.push({
        name: loan.name,
        type: loan.type,
        monthlyPayment: result.monthlyPayment,
        totalPayment: result.totalPayment,
        totalCost: result.totalCost || result.totalPayment,
        totalInterest: result.totalInterest || result.totalFee,
        actualAnnualRate: result.actualAnnualRate || result.annualRate
      });
    }
    
    // 按总成本排序
    return results.sort((a, b) => a.totalCost - b.totalCost);
  }

  /**
   * 等额本息计算
   */
  calculateEqualInstallment(principal, monthlyRate, termMonths) {
    if (monthlyRate === 0) {
      const monthlyPayment = principal / termMonths;
      return {
        monthlyPayment,
        totalPayment: principal,
        totalInterest: 0,
        schedule: this.generateZeroRateSchedule(principal, termMonths)
      };
    }

    const monthlyPayment = principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths) / 
                          (Math.pow(1 + monthlyRate, termMonths) - 1);
    
    const totalPayment = monthlyPayment * termMonths;
    const totalInterest = totalPayment - principal;
    
    const schedule = this.generateEqualInstallmentSchedule(principal, monthlyRate, monthlyPayment, termMonths);
    
    return {
      monthlyPayment,
      totalPayment,
      totalInterest,
      schedule
    };
  }

  /**
   * 等额本金计算
   */
  calculateEqualPrincipal(principal, monthlyRate, termMonths) {
    const monthlyPrincipal = principal / termMonths;
    const schedule = [];
    let remainingPrincipal = principal;
    let totalInterest = 0;

    for (let month = 1; month <= termMonths; month++) {
      const monthlyInterest = remainingPrincipal * monthlyRate;
      const monthlyPayment = monthlyPrincipal + monthlyInterest;
      
      schedule.push({
        month,
        payment: monthlyPayment,
        principal: monthlyPrincipal,
        interest: monthlyInterest,
        remainingPrincipal: remainingPrincipal - monthlyPrincipal
      });
      
      remainingPrincipal -= monthlyPrincipal;
      totalInterest += monthlyInterest;
    }

    return {
      firstMonthPayment: schedule[0].payment,
      lastMonthPayment: schedule[termMonths - 1].payment,
      totalPayment: principal + totalInterest,
      totalInterest,
      schedule
    };
  }

  /**
   * 先息后本计算
   */
  calculateInterestOnly(principal, monthlyRate, termMonths) {
    const monthlyInterest = principal * monthlyRate;
    const schedule = [];
    
    // 前期只还利息
    for (let month = 1; month < termMonths; month++) {
      schedule.push({
        month,
        payment: monthlyInterest,
        principal: 0,
        interest: monthlyInterest,
        remainingPrincipal: principal
      });
    }
    
    // 最后一期还本金+利息
    schedule.push({
      month: termMonths,
      payment: principal + monthlyInterest,
      principal: principal,
      interest: monthlyInterest,
      remainingPrincipal: 0
    });
    
    const totalInterest = monthlyInterest * termMonths;
    const totalPayment = principal + totalInterest;
    
    return {
      monthlyInterest,
      finalPayment: principal + monthlyInterest,
      totalPayment,
      totalInterest,
      schedule
    };
  }

  /**
   * 季节性还款计算
   */
  calculateSeasonalPayment(principal, monthlyRate, termMonths) {
    // 简化的季节性还款：旺季多还，淡季少还
    const schedule = [];
    const basePayment = this.calculateMonthlyPayment(principal, monthlyRate, termMonths);
    let remainingPrincipal = principal;
    let totalInterest = 0;

    for (let month = 1; month <= termMonths; month++) {
      const monthlyInterest = remainingPrincipal * monthlyRate;
      
      // 假设3,6,9,12月为旺季，还款增加50%
      const isHighSeason = month % 3 === 0;
      const adjustedPayment = isHighSeason ? basePayment * 1.5 : basePayment * 0.75;
      const monthlyPrincipal = adjustedPayment - monthlyInterest;
      
      schedule.push({
        month,
        payment: adjustedPayment,
        principal: monthlyPrincipal,
        interest: monthlyInterest,
        remainingPrincipal: remainingPrincipal - monthlyPrincipal,
        season: isHighSeason ? '旺季' : '淡季'
      });
      
      remainingPrincipal -= monthlyPrincipal;
      totalInterest += monthlyInterest;
    }

    return {
      averagePayment: basePayment,
      totalPayment: principal + totalInterest,
      totalInterest,
      schedule
    };
  }

  /**
   * 生成等额本息还款计划
   */
  generateEqualInstallmentSchedule(principal, monthlyRate, monthlyPayment, termMonths) {
    const schedule = [];
    let remainingPrincipal = principal;

    for (let month = 1; month <= termMonths; month++) {
      const monthlyInterest = remainingPrincipal * monthlyRate;
      const monthlyPrincipal = monthlyPayment - monthlyInterest;
      
      schedule.push({
        month,
        payment: monthlyPayment,
        principal: monthlyPrincipal,
        interest: monthlyInterest,
        remainingPrincipal: remainingPrincipal - monthlyPrincipal
      });
      
      remainingPrincipal -= monthlyPrincipal;
    }

    return schedule;
  }

  /**
   * 生成零利率还款计划
   */
  generateZeroRateSchedule(principal, termMonths) {
    const monthlyPayment = principal / termMonths;
    const schedule = [];
    
    for (let month = 1; month <= termMonths; month++) {
      schedule.push({
        month,
        payment: monthlyPayment,
        principal: monthlyPayment,
        interest: 0,
        remainingPrincipal: principal - monthlyPayment * month
      });
    }
    
    return schedule;
  }

  /**
   * 生成信用卡分期还款计划
   */
  generateCreditCardSchedule(result) {
    const schedule = [];
    const { amount, termMonths, feeType } = result;
    
    for (let month = 1; month <= termMonths; month++) {
      let payment, principal, fee;
      
      if (feeType === 'monthly') {
        principal = result.monthlyPrincipal;
        fee = result.monthlyFee;
        payment = result.monthlyPayment;
      } else if (feeType === 'upfront') {
        principal = result.monthlyPrincipal;
        fee = month === 1 ? result.upfrontFee : 0;
        payment = month === 1 ? result.firstMonthPayment : result.monthlyPayment;
      }
      
      schedule.push({
        month,
        payment,
        principal,
        fee,
        remainingPrincipal: amount - principal * month
      });
    }
    
    return schedule;
  }

  /**
   * 计算月供
   */
  calculateMonthlyPayment(principal, monthlyRate, termMonths) {
    if (monthlyRate === 0) {
      return principal / termMonths;
    }
    
    return principal * monthlyRate * Math.pow(1 + monthlyRate, termMonths) / 
           (Math.pow(1 + monthlyRate, termMonths) - 1);
  }

  /**
   * 计算实际年化利率（简化版）
   */
  calculateActualRate(principal, monthlyPayment, termMonths) {
    // 使用近似公式计算实际年化利率
    const totalPayment = monthlyPayment * termMonths;
    const totalInterest = totalPayment - principal;
    const averagePrincipal = principal / 2;
    const monthlyRate = (totalInterest / termMonths) / averagePrincipal;
    return monthlyRate * 12;
  }

  /**
   * 计算内部收益率（IRR）
   */
  calculateIRR(principal, payments) {
    // 简化的IRR计算，实际应使用牛顿法等数值方法
    let rate = 0.1; // 初始猜测值
    const tolerance = 0.0001;
    const maxIterations = 100;
    
    for (let i = 0; i < maxIterations; i++) {
      let npv = -principal;
      let npvDerivative = 0;
      
      for (let j = 0; j < payments.length; j++) {
        const period = j + 1;
        const discountFactor = Math.pow(1 + rate / 12, period);
        npv += payments[j] / discountFactor;
        npvDerivative -= (period * payments[j]) / (12 * Math.pow(1 + rate / 12, period + 1));
      }
      
      if (Math.abs(npv) < tolerance) {
        return rate;
      }
      
      rate = rate - npv / npvDerivative;
    }
    
    return rate;
  }

  /**
   * 计算贷款费用
   */
  calculateLoanFees(principal, feesConfig) {
    const fees = {};
    let total = 0;
    
    if (feesConfig.processingFee) {
      const fee = Math.max(
        Math.min(principal * feesConfig.processingFee.rate, feesConfig.processingFee.maxFee),
        feesConfig.processingFee.minFee
      );
      fees.processingFee = fee;
      total += fee;
    }
    
    fees.total = total;
    return fees;
  }

  /**
   * 计算车贷费用
   */
  calculateCarLoanFees(loanAmount, feesConfig) {
    const fees = this.calculateLoanFees(loanAmount, feesConfig);
    
    if (feesConfig.gpsInstallation) {
      fees.gpsInstallation = feesConfig.gpsInstallation.fee;
      fees.total += feesConfig.gpsInstallation.fee;
    }
    
    return fees;
  }

  /**
   * 计算车险费用
   */
  calculateCarInsurance(carPrice, carType) {
    // 简化的车险计算
    const compulsoryInsurance = carPrice <= 60000 ? 950 : 1100;
    const commercialInsurance = carPrice * 0.04; // 约4%
    
    return {
      compulsory: compulsoryInsurance,
      commercial: commercialInsurance,
      total: compulsoryInsurance + commercialInsurance
    };
  }

  /**
   * 计算装修贷费用
   */
  calculateRenovationLoanFees(amount, feesConfig) {
    const fees = {};
    let total = 0;
    
    if (feesConfig.evaluationFee) {
      const fee = Math.max(
        Math.min(amount * feesConfig.evaluationFee.rate, feesConfig.evaluationFee.maxFee),
        feesConfig.evaluationFee.minFee
      );
      fees.evaluationFee = fee;
      total += fee;
    }
    
    if (feesConfig.processingFee) {
      const fee = Math.max(
        Math.min(amount * feesConfig.processingFee.rate, feesConfig.processingFee.maxFee),
        feesConfig.processingFee.minFee
      );
      fees.processingFee = fee;
      total += fee;
    }
    
    fees.total = total;
    return fees;
  }

  /**
   * 计算经营贷费用
   */
  calculateBusinessLoanFees(amount, feesConfig) {
    const fees = {};
    let total = 0;
    
    Object.keys(feesConfig).forEach(feeType => {
      const config = feesConfig[feeType];
      let fee;
      
      if (config.minFee && config.maxFee) {
        fee = Math.max(
          Math.min(amount * config.rate, config.maxFee),
          config.minFee
        );
      } else {
        fee = amount * config.rate;
      }
      
      fees[feeType] = fee;
      total += fee;
    });
    
    fees.total = total;
    return fees;
  }

  /**
   * 参数验证方法
   */
  validateConsumerLoanParams(params) {
    if (!params.principal || params.principal <= 0) {
      throw new Error('贷款本金必须大于0');
    }
    if (params.annualRate === undefined || params.annualRate === null || params.annualRate < 0) {
      throw new Error('年利率必须大于等于0');
    }
    if (!params.termMonths || params.termMonths <= 0) {
      throw new Error('贷款期限必须大于0');
    }
    if (!params.repaymentType) {
      throw new Error('必须指定还款方式');
    }
  }

  validateCreditCardParams(params) {
    if (!params.amount || params.amount <= 0) {
      throw new Error('分期金额必须大于0');
    }
    if (!params.termMonths || params.termMonths <= 0) {
      throw new Error('分期期数必须大于0');
    }
    if (!params.feeRate || params.feeRate < 0) {
      throw new Error('手续费率必须大于等于0');
    }
    if (!params.feeType) {
      throw new Error('必须指定手续费类型');
    }
  }

  validateCarLoanParams(params) {
    if (!params.carPrice || params.carPrice <= 0) {
      throw new Error('车价必须大于0');
    }
    if (!params.downPaymentRatio || params.downPaymentRatio < 0 || params.downPaymentRatio > 1) {
      throw new Error('首付比例必须在0-1之间');
    }
    if (!params.annualRate || params.annualRate < 0) {
      throw new Error('年利率必须大于等于0');
    }
    if (!params.termMonths || params.termMonths <= 0) {
      throw new Error('贷款期限必须大于0');
    }
  }

  validateRenovationLoanParams(params) {
    if (!params.amount || params.amount <= 0) {
      throw new Error('贷款金额必须大于0');
    }
    if (!params.annualRate || params.annualRate < 0) {
      throw new Error('年利率必须大于等于0');
    }
    if (!params.termMonths || params.termMonths <= 0) {
      throw new Error('贷款期限必须大于0');
    }
  }

  validateBusinessLoanParams(params) {
    if (!params.amount || params.amount <= 0) {
      throw new Error('贷款金额必须大于0');
    }
    if (!params.annualRate || params.annualRate < 0) {
      throw new Error('年利率必须大于等于0');
    }
    if (!params.termMonths || params.termMonths <= 0) {
      throw new Error('贷款期限必须大于0');
    }
    if (!params.loanType) {
      throw new Error('必须指定贷款类型');
    }
  }

  validateStudentLoanParams(params) {
    if (!params.amount || params.amount <= 0) {
      throw new Error('贷款金额必须大于0');
    }
    if (!params.years || params.years <= 0) {
      throw new Error('学制年限必须大于0');
    }
    if (!params.annualRate || params.annualRate < 0) {
      throw new Error('年利率必须大于等于0');
    }
  }

  /**
   * 获取最新利率（模拟网络请求）
   */
  async fetchLatestRates() {
    // 模拟网络请求
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          consumerLoan: { min: 0.0385, max: 0.24 },
          carLoan: { new: 0.045, used: 0.06 },
          businessLoan: { mortgage: 0.04, credit: 0.065 }
        });
      }, 100);
    });
  }
}

module.exports = CalculatorLoan;