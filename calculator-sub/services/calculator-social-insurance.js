/**
 * 五险一金计算器
 * 支持各地区不同的缴费比例和基数限制
 */
class SocialInsuranceCalculator {
  constructor() {
    this.regions = {
      beijing: {
        name: '北京',
        pension: { personal: 0.08, company: 0.16 },
        medical: { personal: 0.02, company: 0.10, majorMedical: 3 },
        unemployment: { personal: 0.002, company: 0.008 },
        workInjury: { personal: 0, company: { low: 0.002, medium: 0.007, high: 0.019 } },
        maternity: { personal: 0, company: 0.008 },
        housingFund: { personal: 0.12, company: 0.12, min: 0.05, max: 0.12 },
        baseLimit: { min: 5869, max: 29346 },
        housingFundLimit: { min: 2320, max: 28221 }
      },
      shanghai: {
        name: '上海',
        pension: { personal: 0.08, company: 0.16 },
        medical: { personal: 0.02, company: 0.095, majorMedical: 0 },
        unemployment: { personal: 0.005, company: 0.005 },
        workInjury: { personal: 0, company: { low: 0.002, medium: 0.005, high: 0.016 } },
        maternity: { personal: 0, company: 0, mergedIntoMedical: true },
        housingFund: { personal: 0.07, company: 0.07, min: 0.05, max: 0.12 },
        baseLimit: { min: 6520, max: 34188 },
        housingFundLimit: { min: 2590, max: 31014 }
      },
      guangzhou: {
        name: '广州',
        pension: { personal: 0.08, company: 0.14 },
        medical: { personal: 0.02, company: 0.08, majorMedical: 0 },
        unemployment: { personal: 0.002, company: 0.008 },
        workInjury: { personal: 0, company: { low: 0.002, medium: 0.006, high: 0.014 } },
        maternity: { personal: 0, company: 0.0085 },
        housingFund: { personal: 0.05, company: 0.05, min: 0.05, max: 0.12 },
        baseLimit: { min: 2300, max: 33786 },
        housingFundLimit: { min: 1895, max: 33786 }
      },
      shenzhen: {
        name: '深圳',
        pension: { personal: 0.08, company: 0.13 },
        medical: { personal: 0.02, company: 0.06, majorMedical: 0 },
        unemployment: { personal: 0.003, company: 0.007 },
        workInjury: { personal: 0, company: { low: 0.0014, medium: 0.0056, high: 0.0126 } },
        maternity: { personal: 0, company: 0.0045 },
        housingFund: { personal: 0.05, company: 0.05, min: 0.05, max: 0.12 },
        baseLimit: { min: 2360, max: 34860 },
        housingFundLimit: { min: 2360, max: 34860 }
      }
    };
  }

  /**
   * 计算五险一金
   * @param {Object} params 计算参数
   * @param {number} params.salary 月工资
   * @param {string} params.region 地区代码
   * @param {number} params.baseAmount 缴费基数（可选，默认为工资）
   * @param {string} params.industryRisk 行业风险等级（low/medium/high）
   * @param {number} params.housingFundRate 公积金费率（可选）
   * @param {boolean} params.includeMajorMedical 是否包含大病医疗
   * @returns {Object} 计算结果
   */
  calculateSocialInsurance(params) {
    const {
      salary,
      region,
      baseAmount = salary,
      industryRisk = 'low',
      housingFundRate,
      includeMajorMedical = true
    } = params;

    // 参数验证
    this.validateParams(params);

    const regionConfig = this.regions[region];
    if (!regionConfig) {
      throw new Error('不支持的地区代码');
    }

    // 计算实际缴费基数
    const actualBaseAmount = this.calculateActualBaseAmount(baseAmount, regionConfig);
    const housingFundBaseAmount = this.calculateHousingFundBaseAmount(baseAmount, regionConfig);

    // 计算各项保险
    const pension = this.calculatePension(actualBaseAmount, regionConfig);
    const medical = this.calculateMedical(actualBaseAmount, regionConfig, includeMajorMedical);
    const unemployment = this.calculateUnemployment(actualBaseAmount, regionConfig);
    const workInjury = this.calculateWorkInjury(actualBaseAmount, regionConfig, industryRisk);
    const maternity = this.calculateMaternity(actualBaseAmount, regionConfig);
    const housingFund = this.calculateHousingFund(
      housingFundBaseAmount, 
      regionConfig, 
      housingFundRate
    );

    // 计算总计
    const totalPersonalAmount = pension.personalAmount + 
                               medical.personalAmount + 
                               unemployment.personalAmount + 
                               workInjury.personalAmount + 
                               maternity.personalAmount + 
                               housingFund.personalAmount;

    const totalCompanyAmount = pension.companyAmount + 
                              medical.companyAmount + 
                              unemployment.companyAmount + 
                              workInjury.companyAmount + 
                              maternity.companyAmount + 
                              housingFund.companyAmount;

    return {
      region: regionConfig.name,
      salary,
      actualBaseAmount,
      pension,
      medical,
      unemployment,
      workInjury,
      maternity,
      housingFund,
      totalPersonalAmount: Math.round(totalPersonalAmount * 100) / 100,
      totalCompanyAmount: Math.round(totalCompanyAmount * 100) / 100,
      totalAmount: Math.round((totalPersonalAmount + totalCompanyAmount) * 100) / 100,
      afterDeductionSalary: Math.round((salary - totalPersonalAmount) * 100) / 100
    };
  }

  /**
   * 参数验证
   */
  validateParams(params) {
    const { salary, region, housingFundRate } = params;

    if (!salary || salary <= 0) {
      throw new Error('工资金额必须大于0');
    }

    if (!region) {
      throw new Error('必须指定地区');
    }

    if (housingFundRate && (housingFundRate < 0.05 || housingFundRate > 0.12)) {
      throw new Error('公积金费率必须在5%-12%之间');
    }
  }

  /**
   * 计算实际缴费基数（考虑上下限）
   */
  calculateActualBaseAmount(baseAmount, regionConfig) {
    const { min, max } = regionConfig.baseLimit;
    return Math.min(Math.max(baseAmount, min), max);
  }

  /**
   * 计算公积金缴费基数
   */
  calculateHousingFundBaseAmount(baseAmount, regionConfig) {
    const { min, max } = regionConfig.housingFundLimit;
    return Math.min(Math.max(baseAmount, min), max);
  }

  /**
   * 计算养老保险
   */
  calculatePension(baseAmount, regionConfig) {
    const { personal, company } = regionConfig.pension;
    const personalAmount = Math.round(baseAmount * personal * 100) / 100;
    const companyAmount = Math.round(baseAmount * company * 100) / 100;

    return {
      name: '养老保险',
      baseAmount,
      personalRate: personal,
      companyRate: company,
      personalAmount,
      companyAmount,
      totalAmount: personalAmount + companyAmount
    };
  }

  /**
   * 计算医疗保险
   */
  calculateMedical(baseAmount, regionConfig, includeMajorMedical) {
    const { personal, company, majorMedical } = regionConfig.medical;
    const personalAmount = Math.round(baseAmount * personal * 100) / 100;
    const companyAmount = Math.round(baseAmount * company * 100) / 100;
    const majorMedicalAmount = includeMajorMedical ? majorMedical : 0;

    return {
      name: '医疗保险',
      baseAmount,
      personalRate: personal,
      companyRate: company,
      personalAmount,
      companyAmount,
      majorMedicalAmount,
      totalPersonalAmount: personalAmount + majorMedicalAmount,
      totalAmount: personalAmount + companyAmount + majorMedicalAmount
    };
  }

  /**
   * 计算失业保险
   */
  calculateUnemployment(baseAmount, regionConfig) {
    const { personal, company } = regionConfig.unemployment;
    const personalAmount = Math.round(baseAmount * personal * 100) / 100;
    const companyAmount = Math.round(baseAmount * company * 100) / 100;

    return {
      name: '失业保险',
      baseAmount,
      personalRate: personal,
      companyRate: company,
      personalAmount,
      companyAmount,
      totalAmount: personalAmount + companyAmount
    };
  }

  /**
   * 计算工伤保险
   */
  calculateWorkInjury(baseAmount, regionConfig, industryRisk) {
    const companyRate = regionConfig.workInjury.company[industryRisk];
    const companyAmount = Math.round(baseAmount * companyRate * 100) / 100;

    return {
      name: '工伤保险',
      baseAmount,
      personalRate: 0,
      companyRate,
      industryRisk,
      personalAmount: 0,
      companyAmount,
      totalAmount: companyAmount
    };
  }

  /**
   * 计算生育保险
   */
  calculateMaternity(baseAmount, regionConfig) {
    const { personal, company, mergedIntoMedical } = regionConfig.maternity;
    
    if (mergedIntoMedical) {
      return {
        name: '生育保险',
        baseAmount,
        personalRate: 0,
        companyRate: 0,
        personalAmount: 0,
        companyAmount: 0,
        totalAmount: 0,
        mergedIntoMedical: true
      };
    }

    const companyAmount = Math.round(baseAmount * company * 100) / 100;

    return {
      name: '生育保险',
      baseAmount,
      personalRate: personal,
      companyRate: company,
      personalAmount: 0,
      companyAmount,
      totalAmount: companyAmount
    };
  }

  /**
   * 计算住房公积金
   */
  calculateHousingFund(baseAmount, regionConfig, customRate) {
    const rate = customRate || regionConfig.housingFund.personal;
    const personalAmount = Math.round(baseAmount * rate * 100) / 100;
    const companyAmount = Math.round(baseAmount * rate * 100) / 100;

    return {
      name: '住房公积金',
      baseAmount,
      personalRate: rate,
      companyRate: rate,
      personalAmount,
      companyAmount,
      totalAmount: personalAmount + companyAmount
    };
  }

  /**
   * 获取支持的地区列表
   */
  getSupportedRegions() {
    return Object.keys(this.regions).map(code => ({
      code,
      name: this.regions[code].name
    }));
  }

  /**
   * 获取地区详细配置
   */
  getRegionConfig(regionCode) {
    return this.regions[regionCode];
  }
}

module.exports = SocialInsuranceCalculator;