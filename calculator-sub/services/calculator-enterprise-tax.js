const configManager = require('../../services/config-manager');

/**
 * 企业所得税计算器服务
 * 提供企业所得税计算功能，支持小微企业优惠政策
 */
class EnterpriseTaxCalculator {
  constructor() {
    this.configManager = configManager;
    this.taxRates = null;
    this.initialized = false;
  }

  /**
   * 初始化企业税务计算器
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      await this.loadTaxRates();
      this.initialized = true;
    } catch (error) {
      throw new Error(`企业税务计算器初始化失败: ${error.message}`);
    }
  }

  /**
   * 加载企业所得税税率
   */
  async loadTaxRates() {
    try {
      const config = await this.configManager.getConfig('enterprise_tax_rates');
      this.taxRates = config.data || config;
      return this.taxRates;
    } catch (error) {
      throw new Error(`加载企业税率失败: ${error.message}`);
    }
  }

  /**
   * 计算企业所得税
   * @param {Object} params - 计算参数
   * @returns {Object} 企业所得税计算结果
   */
  calculateEnterpriseTax(params) {
    const {
      annualRevenue = 0,
      totalProfit = 0,
      taxableIncome = 0,
      isSmallMicroEnterprise = false,
      hasRDDeduction = false,
      rdExpenses = 0
    } = params;

    if (taxableIncome < 0) {
      throw new Error('应纳税所得额不能为负数');
    }

    let tax = 0;
    let effectiveRate = 0;
    let applicableRate = 0.25; // 标准税率25%
    let preferentialPolicy = '';

    // 小微企业优惠政策
    if (isSmallMicroEnterprise) {
      if (taxableIncome <= 1000000) {
        // 年应纳税所得额不超过100万元的部分，减按12.5%计入应纳税所得额，按20%的税率缴纳企业所得税
        tax = taxableIncome * 0.125 * 0.20;
        effectiveRate = 0.025; // 实际税率2.5%
        preferentialPolicy = '小微企业优惠政策：减按12.5%计入应纳税所得额，按20%税率计税';
      } else if (taxableIncome <= 3000000) {
        // 超过100万元但不超过300万元的部分，减按50%计入应纳税所得额，按20%的税率缴纳企业所得税
        const part1 = 1000000 * 0.125 * 0.20; // 前100万部分
        const part2 = (taxableIncome - 1000000) * 0.50 * 0.20; // 超过100万部分
        tax = part1 + part2;
        effectiveRate = tax / taxableIncome;
        preferentialPolicy = '小微企业优惠政策：分段计税';
      } else {
        // 超过300万元，按标准税率
        tax = taxableIncome * 0.25;
        effectiveRate = 0.25;
        applicableRate = 0.25;
        preferentialPolicy = '超过小微企业标准，按标准税率计税';
      }
    } else {
      // 一般企业按25%税率
      tax = taxableIncome * 0.25;
      effectiveRate = 0.25;
      applicableRate = 0.25;
    }

    // 研发费用加计扣除
    let rdDeduction = 0;
    if (hasRDDeduction && rdExpenses > 0) {
      rdDeduction = rdExpenses * 0.75; // 75%加计扣除
      const taxSavings = rdDeduction * applicableRate;
      tax = Math.max(0, tax - taxSavings);
      effectiveRate = taxableIncome > 0 ? tax / taxableIncome : 0;
    }

    return {
      annualRevenue,
      totalProfit,
      taxableIncome,
      tax: Math.max(0, tax),
      effectiveRate,
      applicableRate,
      isSmallMicroEnterprise,
      preferentialPolicy,
      rdDeduction,
      rdExpenses,
      afterTaxProfit: totalProfit - tax
    };
  }

  /**
   * 计算固定资产折旧
   * @param {Object} params - 折旧参数
   * @returns {Object} 折旧计算结果
   */
  calculateDepreciation(params) {
    const {
      assetValue = 0,
      usefulLife = 0,
      depreciationMethod = 'straight-line',
      salvageValue = 0
    } = params;

    if (assetValue <= 0 || usefulLife <= 0) {
      throw new Error('资产价值和使用年限必须大于0');
    }

    let annualDepreciation = 0;
    let monthlyDepreciation = 0;

    switch (depreciationMethod) {
      case 'straight-line':
        // 直线法
        annualDepreciation = (assetValue - salvageValue) / usefulLife;
        monthlyDepreciation = annualDepreciation / 12;
        break;
      case 'double-declining':
        // 双倍余额递减法（简化计算第一年）
        const rate = 2 / usefulLife;
        annualDepreciation = assetValue * rate;
        monthlyDepreciation = annualDepreciation / 12;
        break;
      default:
        throw new Error('不支持的折旧方法');
    }

    return {
      assetValue,
      usefulLife,
      depreciationMethod,
      salvageValue,
      annualDepreciation,
      monthlyDepreciation,
      totalDepreciation: annualDepreciation * usefulLife
    };
  }
}

module.exports = EnterpriseTaxCalculator;