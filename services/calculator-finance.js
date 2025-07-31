/**
 * 房贷计算器服务
 * 提供等额本息、等额本金、提前还款、利率变动等计算功能
 */

class CalculatorFinance {
  constructor() {
    this.configManager = null;
  }

  /**
   * 设置配置管理器
   * @param {ConfigManager} configManager 配置管理器实例
   */
  setConfigManager(configManager) {
    this.configManager = configManager;
  }

  /**
   * 计算等额本息还款
   * @param {Object} params 计算参数
   * @param {number} params.loanAmount 贷款金额
   * @param {number} params.annualRate 年利率
   * @param {number} params.loanYears 贷款年限
   * @returns {Object} 计算结果
   */
  calculateEqualPayment(params) {
    this._validateParams(params);

    const { loanAmount, annualRate, loanYears } = params;
    const monthlyRate = annualRate / 12;
    const totalMonths = loanYears * 12;

    // 计算月供：P * [r(1+r)^n] / [(1+r)^n - 1]
    const monthlyPayment = loanAmount * 
      (monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
      (Math.pow(1 + monthlyRate, totalMonths) - 1);

    const totalPayment = monthlyPayment * totalMonths;
    const totalInterest = totalPayment - loanAmount;

    // 生成还款计划
    const paymentSchedule = this._generateEqualPaymentSchedule(
      loanAmount, monthlyRate, monthlyPayment, totalMonths
    );

    return {
      loanAmount: this._round(loanAmount),
      annualRate,
      loanYears,
      monthlyPayment: this._round(monthlyPayment),
      totalPayment: this._round(totalPayment),
      totalInterest: this._round(totalInterest),
      paymentSchedule,
      calculationType: 'equal_payment'
    };
  }

  /**
   * 计算等额本金还款
   * @param {Object} params 计算参数
   * @returns {Object} 计算结果
   */
  calculateEqualPrincipal(params) {
    this._validateParams(params);

    const { loanAmount, annualRate, loanYears } = params;
    const monthlyRate = annualRate / 12;
    const totalMonths = loanYears * 12;
    const principalPayment = loanAmount / totalMonths;

    // 生成还款计划
    const paymentSchedule = this._generateEqualPrincipalSchedule(
      loanAmount, monthlyRate, principalPayment, totalMonths
    );

    const firstMonthPayment = paymentSchedule[0].monthlyPayment;
    const lastMonthPayment = paymentSchedule[totalMonths - 1].monthlyPayment;
    const totalPayment = paymentSchedule.reduce((sum, payment) => sum + payment.monthlyPayment, 0);
    const totalInterest = totalPayment - loanAmount;

    return {
      loanAmount: this._round(loanAmount),
      annualRate,
      loanYears,
      principalPayment: this._round(principalPayment),
      firstMonthPayment: this._round(firstMonthPayment),
      lastMonthPayment: this._round(lastMonthPayment),
      totalPayment: this._round(totalPayment),
      totalInterest: this._round(totalInterest),
      paymentSchedule,
      calculationType: 'equal_principal'
    };
  }

  /**
   * 计算提前还款
   * @param {Object} params 计算参数
   * @param {number} params.loanAmount 贷款金额
   * @param {number} params.annualRate 年利率
   * @param {number} params.loanYears 贷款年限
   * @param {number} params.prepaymentAmount 提前还款金额（部分提前还款时）
   * @param {number} params.prepaymentMonth 提前还款月份
   * @param {string} params.prepaymentType 提前还款类型：reduce_term, reduce_payment, full_prepayment
   * @returns {Object} 计算结果
   */
  calculatePrepayment(params) {
    this._validateParams(params);
    this._validatePrepaymentParams(params);

    const { loanAmount, annualRate, loanYears, prepaymentMonth, prepaymentType } = params;
    
    // 先计算原始还款计划
    const originalResult = this.calculateEqualPayment({ loanAmount, annualRate, loanYears });
    const originalSchedule = originalResult.paymentSchedule;

    if (prepaymentMonth > originalSchedule.length) {
      throw new Error('提前还款月份不能超过贷款期限');
    }

    // 获取提前还款时的剩余本金
    const remainingBalance = originalSchedule[prepaymentMonth - 1].remainingBalance;

    if (prepaymentType === 'full_prepayment') {
      // 全部提前还款
      return this._calculateFullPrepayment(originalResult, prepaymentMonth, remainingBalance);
    }

    const { prepaymentAmount } = params;
    if (prepaymentAmount > remainingBalance) {
      throw new Error('提前还款金额不能超过剩余本金');
    }

    if (prepaymentType === 'reduce_term') {
      // 缩短年限
      return this._calculateReduceTermPrepayment(
        originalResult, prepaymentMonth, prepaymentAmount, remainingBalance, annualRate
      );
    } else if (prepaymentType === 'reduce_payment') {
      // 减少月供
      return this._calculateReducePaymentPrepayment(
        originalResult, prepaymentMonth, prepaymentAmount, remainingBalance, annualRate, loanYears
      );
    }

    throw new Error('无效的提前还款类型');
  }

  /**
   * 计算利率变动影响
   * @param {Object} params 计算参数
   * @param {number} params.loanAmount 贷款金额
   * @param {number} params.baseLPR 基础LPR利率
   * @param {number} params.rateSpread 利率加点
   * @param {number} params.loanYears 贷款年限
   * @param {Array} params.rateChanges 利率变动数组 [{month, newLPR}]
   * @returns {Object} 计算结果
   */
  calculateRateChange(params) {
    const { loanAmount, baseLPR, rateSpread, loanYears, rateChanges } = params;
    
    if (!Array.isArray(rateChanges)) {
      throw new Error('利率变动参数必须是数组');
    }

    const initialRate = baseLPR + rateSpread;
    const totalMonths = loanYears * 12;

    // 构建利率历史
    const rateHistory = [{ month: 1, rate: initialRate, lpr: baseLPR }];
    
    rateChanges.forEach(change => {
      if (change.month <= 0 || change.month > totalMonths) {
        throw new Error('利率变动月份超出贷款期限');
      }
      rateHistory.push({
        month: change.month,
        rate: change.newLPR + rateSpread,
        lpr: change.newLPR
      });
    });

    // 按月份排序
    rateHistory.sort((a, b) => a.month - b.month);

    // 计算各阶段的还款情况
    const paymentChanges = [];
    let totalPayment = 0;
    let totalInterest = 0;
    let currentBalance = loanAmount;

    for (let i = 0; i < rateHistory.length; i++) {
      const currentPeriod = rateHistory[i];
      const nextPeriod = rateHistory[i + 1];
      const endMonth = nextPeriod ? nextPeriod.month - 1 : totalMonths;
      const periodMonths = endMonth - currentPeriod.month + 1;

      if (periodMonths <= 0) continue;

      // 计算当前利率下的月供
      const monthlyRate = currentPeriod.rate / 12;
      const remainingMonths = totalMonths - currentPeriod.month + 1;
      
      const monthlyPayment = currentBalance * 
        (monthlyRate * Math.pow(1 + monthlyRate, remainingMonths)) / 
        (Math.pow(1 + monthlyRate, remainingMonths) - 1);

      // 计算这个阶段的还款
      for (let month = 0; month < periodMonths; month++) {
        const interestPayment = currentBalance * monthlyRate;
        const principalPayment = monthlyPayment - interestPayment;
        
        currentBalance -= principalPayment;
        totalPayment += monthlyPayment;
        totalInterest += interestPayment;
      }

      if (i > 0) {
        const previousRate = rateHistory[i - 1].rate;
        const previousMonthlyRate = previousRate / 12;
        const previousMonthlyPayment = (currentBalance + (monthlyPayment - currentBalance * monthlyRate)) * 
          (previousMonthlyRate * Math.pow(1 + previousMonthlyRate, remainingMonths + periodMonths)) / 
          (Math.pow(1 + previousMonthlyRate, remainingMonths + periodMonths) - 1);

        paymentChanges.push({
          monthBefore: currentPeriod.month,
          rateBefore: previousRate,
          rateAfter: currentPeriod.rate,
          paymentBefore: this._round(previousMonthlyPayment),
          paymentAfter: this._round(monthlyPayment),
          paymentIncrease: this._round(monthlyPayment - previousMonthlyPayment)
        });
      }
    }

    // 计算原始固定利率的总利息
    const originalResult = this.calculateEqualPayment({
      loanAmount,
      annualRate: initialRate,
      loanYears
    });

    return {
      loanAmount: this._round(loanAmount),
      originalRate: initialRate,
      loanYears,
      rateHistory,
      paymentChanges,
      totalPayment: this._round(totalPayment),
      totalInterest: this._round(totalInterest),
      originalTotalInterest: originalResult.totalInterest,
      totalInterestSaved: this._round(originalResult.totalInterest - totalInterest)
    };
  }

  /**
   * 比较固定利率vs浮动利率
   * @param {Object} params 计算参数
   * @returns {Object} 比较结果
   */
  compareFixedVsFloating(params) {
    const { loanAmount, fixedRate, baseLPR, rateSpread, loanYears, rateChanges } = params;

    // 计算固定利率结果
    const fixedRateResult = this.calculateEqualPayment({
      loanAmount,
      annualRate: fixedRate,
      loanYears
    });

    // 计算浮动利率结果
    const floatingRateResult = this.calculateRateChange({
      loanAmount,
      baseLPR,
      rateSpread,
      loanYears,
      rateChanges
    });

    const totalDifference = floatingRateResult.totalPayment - fixedRateResult.totalPayment;
    const interestDifference = floatingRateResult.totalInterest - fixedRateResult.totalInterest;

    let recommendation;
    if (totalDifference < -10000) {
      recommendation = '浮动利率更优，预计可节省' + Math.abs(totalDifference).toFixed(0) + '元';
    } else if (totalDifference > 10000) {
      recommendation = '固定利率更优，预计可节省' + totalDifference.toFixed(0) + '元';
    } else {
      recommendation = '两种利率方式差异不大，可根据个人风险偏好选择';
    }

    return {
      fixedRateResult,
      floatingRateResult,
      comparison: {
        totalDifference: this._round(totalDifference),
        interestDifference: this._round(interestDifference),
        recommendation
      }
    };
  }

  /**
   * 使用配置文件计算房贷
   * @param {Object} params 计算参数
   * @returns {Promise<Object>} 计算结果
   */
  async calculateWithConfig(params) {
    if (!this.configManager) {
      throw new Error('配置管理器未设置');
    }

    const config = await this.configManager.loadConfig('mortgage', 'config/finance/mortgage.json');
    const { loanAmount, loanYears, loanType } = params;

    // 根据贷款类型获取利率
    const loanTypeConfig = config.data.mortgage.loanTypes[loanType];
    if (!loanTypeConfig) {
      throw new Error('无效的贷款类型');
    }

    const annualRate = loanTypeConfig.baseRate;
    
    // 验证利率是否为有效数字
    if (typeof annualRate !== 'number' || isNaN(annualRate) || annualRate <= 0) {
      throw new Error('配置中的利率格式无效');
    }
    
    // 验证贷款参数是否符合配置要求
    if (loanAmount > loanTypeConfig.maxAmount) {
      throw new Error(`贷款金额不能超过${loanTypeConfig.maxAmount}元`);
    }

    if (loanYears > loanTypeConfig.maxYears) {
      throw new Error(`贷款年限不能超过${loanTypeConfig.maxYears}年`);
    }

    // 计算等额本息
    const result = this.calculateEqualPayment({
      loanAmount,
      annualRate,
      loanYears
    });

    // 添加配置信息
    result.loanType = loanType;
    result.loanTypeName = loanTypeConfig.name;
    result.downPaymentRatio = loanTypeConfig.downPaymentRatio;

    return result;
  }

  /**
   * 生成等额本息还款计划
   * @private
   */
  _generateEqualPaymentSchedule(loanAmount, monthlyRate, monthlyPayment, totalMonths) {
    const schedule = [];
    let remainingBalance = loanAmount;

    for (let period = 1; period <= totalMonths; period++) {
      const interestPayment = remainingBalance * monthlyRate;
      const principalPayment = monthlyPayment - interestPayment;
      remainingBalance -= principalPayment;

      // 最后一期处理余额精度问题
      if (period === totalMonths) {
        remainingBalance = 0;
      }

      schedule.push({
        period,
        monthlyPayment: this._round(monthlyPayment),
        principalPayment: this._round(principalPayment),
        interestPayment: this._round(interestPayment),
        remainingBalance: this._round(Math.max(0, remainingBalance))
      });
    }

    return schedule;
  }

  /**
   * 生成等额本金还款计划
   * @private
   */
  _generateEqualPrincipalSchedule(loanAmount, monthlyRate, principalPayment, totalMonths) {
    const schedule = [];
    let remainingBalance = loanAmount;

    for (let period = 1; period <= totalMonths; period++) {
      const interestPayment = remainingBalance * monthlyRate;
      const monthlyPayment = principalPayment + interestPayment;
      remainingBalance -= principalPayment;

      // 最后一期处理余额精度问题
      if (period === totalMonths) {
        remainingBalance = 0;
      }

      schedule.push({
        period,
        monthlyPayment: this._round(monthlyPayment),
        principalPayment: this._round(principalPayment),
        interestPayment: this._round(interestPayment),
        remainingBalance: this._round(Math.max(0, remainingBalance))
      });
    }

    return schedule;
  }

  /**
   * 计算全部提前还款
   * @private
   */
  _calculateFullPrepayment(originalResult, prepaymentMonth, remainingBalance) {
    const actualPayments = originalResult.paymentSchedule.slice(0, prepaymentMonth);
    const actualTotalPayment = actualPayments.reduce((sum, payment) => sum + payment.monthlyPayment, 0) + remainingBalance;
    const actualTotalInterest = actualPayments.reduce((sum, payment) => sum + payment.interestPayment, 0);
    const interestSaved = originalResult.totalInterest - actualTotalInterest;

    return {
      ...originalResult,
      prepaymentType: 'full_prepayment',
      prepaymentMonth,
      prepaymentAmount: this._round(remainingBalance),
      actualPayments,
      actualTotalPayment: this._round(actualTotalPayment),
      actualTotalInterest: this._round(actualTotalInterest),
      interestSaved: this._round(interestSaved),
      newLoanYears: prepaymentMonth / 12,
      remainingBalanceAfterPrepayment: 0
    };
  }

  /**
   * 计算缩短年限的提前还款
   * @private
   */
  _calculateReduceTermPrepayment(originalResult, prepaymentMonth, prepaymentAmount, remainingBalance, annualRate) {
    const newBalance = remainingBalance - prepaymentAmount;
    const monthlyPayment = originalResult.monthlyPayment;
    const monthlyRate = annualRate / 12;

    // 计算新的贷款期限
    const newRemainingMonths = Math.ceil(
      Math.log(1 + (newBalance * monthlyRate) / monthlyPayment) / 
      Math.log(1 + monthlyRate)
    );

    const newTotalMonths = prepaymentMonth + newRemainingMonths;
    const newLoanYears = newTotalMonths / 12;

    // 生成新的还款计划
    const newSchedule = this._generateEqualPaymentSchedule(
      newBalance, monthlyRate, monthlyPayment, newRemainingMonths
    );

    // 合并原有计划和新计划
    const fullSchedule = [
      ...originalResult.paymentSchedule.slice(0, prepaymentMonth),
      ...newSchedule.map(payment => ({
        ...payment,
        period: payment.period + prepaymentMonth
      }))
    ];

    const newTotalPayment = fullSchedule.reduce((sum, payment) => sum + payment.monthlyPayment, 0) + prepaymentAmount;
    const newTotalInterest = fullSchedule.reduce((sum, payment) => sum + payment.interestPayment, 0);
    const interestSaved = originalResult.totalInterest - newTotalInterest;

    return {
      ...originalResult,
      originalTotalPayment: originalResult.totalPayment,
      prepaymentType: 'reduce_term',
      prepaymentMonth,
      prepaymentAmount: this._round(prepaymentAmount),
      newLoanYears: this._round(newLoanYears, 1),
      newTotalPayment: this._round(newTotalPayment),
      newTotalInterest: this._round(newTotalInterest),
      interestSaved: this._round(interestSaved),
      monthlyPaymentAfter: this._round(monthlyPayment),
      remainingBalanceAfterPrepayment: this._round(newBalance),
      paymentSchedule: fullSchedule
    };
  }

  /**
   * 计算减少月供的提前还款
   * @private
   */
  _calculateReducePaymentPrepayment(originalResult, prepaymentMonth, prepaymentAmount, remainingBalance, annualRate, loanYears) {
    const newBalance = remainingBalance - prepaymentAmount;
    const monthlyRate = annualRate / 12;
    const totalMonths = loanYears * 12;
    const remainingMonths = totalMonths - prepaymentMonth;

    // 计算新的月供
    const newMonthlyPayment = newBalance * 
      (monthlyRate * Math.pow(1 + monthlyRate, remainingMonths)) / 
      (Math.pow(1 + monthlyRate, remainingMonths) - 1);

    // 生成新的还款计划
    const newSchedule = this._generateEqualPaymentSchedule(
      newBalance, monthlyRate, newMonthlyPayment, remainingMonths
    );

    // 合并原有计划和新计划
    const fullSchedule = [
      ...originalResult.paymentSchedule.slice(0, prepaymentMonth),
      ...newSchedule.map(payment => ({
        ...payment,
        period: payment.period + prepaymentMonth
      }))
    ];

    const newTotalPayment = fullSchedule.reduce((sum, payment) => sum + payment.monthlyPayment, 0) + prepaymentAmount;
    const newTotalInterest = fullSchedule.reduce((sum, payment) => sum + payment.interestPayment, 0);
    const interestSaved = originalResult.totalInterest - newTotalInterest;

    return {
      ...originalResult,
      prepaymentType: 'reduce_payment',
      prepaymentMonth,
      prepaymentAmount: this._round(prepaymentAmount),
      newLoanYears: loanYears,
      newTotalPayment: this._round(newTotalPayment),
      newTotalInterest: this._round(newTotalInterest),
      interestSaved: this._round(interestSaved),
      monthlyPaymentAfter: this._round(newMonthlyPayment),
      remainingBalanceAfterPrepayment: this._round(newBalance),
      paymentSchedule: fullSchedule
    };
  }

  /**
   * 验证基本参数
   * @private
   */
  _validateParams(params) {
    const { loanAmount, annualRate, loanYears } = params;

    if (!loanAmount || loanAmount <= 0) {
      throw new Error('贷款金额必须大于0');
    }

    if (!annualRate || annualRate <= 0) {
      throw new Error('年利率必须大于0');
    }

    if (annualRate > 0.3) {
      throw new Error('年利率不能超过30%');
    }

    if (!loanYears || loanYears <= 0) {
      throw new Error('贷款年限必须大于0');
    }

    if (loanYears > 40) {
      throw new Error('贷款年限不能超过40年');
    }
  }

  /**
   * 验证提前还款参数
   * @private
   */
  _validatePrepaymentParams(params) {
    const { prepaymentMonth, prepaymentType, prepaymentAmount } = params;

    if (!prepaymentMonth || prepaymentMonth <= 0) {
      throw new Error('提前还款月份必须大于0');
    }

    if (!prepaymentType) {
      throw new Error('提前还款类型不能为空');
    }

    const validTypes = ['reduce_term', 'reduce_payment', 'full_prepayment'];
    if (!validTypes.includes(prepaymentType)) {
      throw new Error('无效的提前还款类型');
    }

    if (prepaymentType !== 'full_prepayment') {
      if (!prepaymentAmount || prepaymentAmount <= 0) {
        throw new Error('提前还款金额必须大于0');
      }
    }
  }

  /**
   * 数值四舍五入
   * @private
   */
  _round(value, decimals = 2) {
    return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  }
}

module.exports = CalculatorFinance;