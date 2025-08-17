const configManager = require('../../services/config-manager');

/**
 * 增值税计算器服务
 * 提供一般纳税人和小规模纳税人增值税计算功能
 */
class VATCalculator {
  constructor() {
    this.configManager = configManager;
    this.vatRates = null;
    this.initialized = false;
  }

  /**
   * 初始化增值税计算器
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      await this.loadVATRates();
      this.initialized = true;
    } catch (error) {
      throw new Error(`增值税计算器初始化失败: ${error.message}`);
    }
  }

  /**
   * 加载增值税税率
   */
  async loadVATRates() {
    try {
      const config = await this.configManager.getConfig('vat_rates');
      this.vatRates = config.data || config;
      return this.vatRates;
    } catch (error) {
      throw new Error(`加载增值税税率失败: ${error.message}`);
    }
  }

  /**
   * 计算一般纳税人增值税
   * @param {Object} params - 计算参数
   * @returns {Object} 增值税计算结果
   */
  calculateGeneralTaxpayerVAT(params) {
    const {
      salesAmount = 0,
      taxRate = 0.13,
      inputTax = 0,
      isIncludingTax = false
    } = params;

    if (salesAmount < 0) {
      throw new Error('销售额不能为负数');
    }

    let excludingTaxAmount;
    let outputTax;

    if (isIncludingTax) {
      // 含税价格转换为不含税价格
      excludingTaxAmount = salesAmount / (1 + taxRate);
      outputTax = excludingTaxAmount * taxRate;
    } else {
      // 不含税价格
      excludingTaxAmount = salesAmount;
      outputTax = salesAmount * taxRate;
    }

    const includingTaxAmount = excludingTaxAmount * (1 + taxRate);
    const payableVAT = Math.max(0, outputTax - inputTax);

    return {
      salesAmount,
      taxRate,
      isIncludingTax,
      excludingTaxAmount,
      includingTaxAmount,
      outputTax,
      inputTax,
      payableVAT,
      effectiveRate: excludingTaxAmount > 0 ? payableVAT / excludingTaxAmount : 0
    };
  }

  /**
   * 计算小规模纳税人增值税
   * @param {Object} params - 计算参数
   * @returns {Object} 增值税计算结果
   */
  calculateSmallScaleTaxpayerVAT(params) {
    const {
      salesAmount = 0,
      collectionRate = 0.03,
      isIncludingTax = false,
      hasPreferentialPolicy = false
    } = params;

    if (salesAmount < 0) {
      throw new Error('销售额不能为负数');
    }

    let excludingTaxAmount;
    let vat;

    if (isIncludingTax) {
      // 含税价格转换为不含税价格
      excludingTaxAmount = salesAmount / (1 + collectionRate);
      vat = excludingTaxAmount * collectionRate;
    } else {
      // 不含税价格
      excludingTaxAmount = salesAmount;
      vat = salesAmount * collectionRate;
    }

    // 小规模纳税人优惠政策（月销售额15万元以下免征增值税）
    let actualVAT = vat;
    let preferentialPolicy = '';
    
    if (hasPreferentialPolicy && excludingTaxAmount <= 150000) {
      actualVAT = 0;
      preferentialPolicy = '小规模纳税人月销售额15万元以下免征增值税';
    }

    const includingTaxAmount = excludingTaxAmount * (1 + collectionRate);

    return {
      salesAmount,
      collectionRate,
      isIncludingTax,
      excludingTaxAmount,
      includingTaxAmount,
      vat,
      actualVAT,
      hasPreferentialPolicy,
      preferentialPolicy,
      effectiveRate: excludingTaxAmount > 0 ? actualVAT / excludingTaxAmount : 0
    };
  }

  /**
   * 含税价和不含税价转换
   * @param {Object} params - 转换参数
   * @returns {Object} 转换结果
   */
  convertTaxInclusivePrice(params) {
    const {
      amount = 0,
      taxRate = 0.13,
      fromIncludingTax = true
    } = params;

    if (amount < 0) {
      throw new Error('金额不能为负数');
    }

    let includingTaxAmount;
    let excludingTaxAmount;
    let taxAmount;

    if (fromIncludingTax) {
      // 含税价转不含税价
      includingTaxAmount = amount;
      excludingTaxAmount = amount / (1 + taxRate);
      taxAmount = includingTaxAmount - excludingTaxAmount;
    } else {
      // 不含税价转含税价
      excludingTaxAmount = amount;
      includingTaxAmount = amount * (1 + taxRate);
      taxAmount = includingTaxAmount - excludingTaxAmount;
    }

    return {
      originalAmount: amount,
      fromIncludingTax,
      taxRate,
      includingTaxAmount,
      excludingTaxAmount,
      taxAmount
    };
  }

  /**
   * 计算增值税税率建议
   * @param {string} businessType - 业务类型
   * @returns {Object} 税率建议
   */
  getTaxRateRecommendation(businessType) {
    const recommendations = {
      'goods': {
        rate: 0.13,
        description: '货物销售',
        note: '一般货物销售适用13%税率'
      },
      'services': {
        rate: 0.06,
        description: '现代服务业',
        note: '咨询、技术服务等现代服务业适用6%税率'
      },
      'transport': {
        rate: 0.09,
        description: '交通运输服务',
        note: '交通运输、邮政服务适用9%税率'
      },
      'construction': {
        rate: 0.09,
        description: '建筑服务',
        note: '建筑、不动产租赁服务适用9%税率'
      },
      'finance': {
        rate: 0.06,
        description: '金融服务',
        note: '金融服务适用6%税率'
      }
    };

    return recommendations[businessType] || {
      rate: 0.13,
      description: '默认税率',
      note: '请根据具体业务类型选择合适的税率'
    };
  }
}

module.exports = VATCalculator;