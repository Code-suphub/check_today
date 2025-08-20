/**
 * 医疗保险报销计算器
 *
 * ⚠️ 此文件已拆分到独立计算器: calculators/health/medical-insurance-calculator/
 *
 * 支持职工医保、居民医保的门诊、住院、急诊报销计算
 * 包含药品目录报销、大病保险、异地就医等功能
 */

const configManager = require('./config-manager');
const { validateRequired, validatePositiveNumber, validateEnum } = require('../utils/validator');

class MedicalInsuranceCalculator {
  constructor() {
    this.configManager = configManager;
    this.supportedInsuranceTypes = ['employee', 'resident'];
    this.supportedTreatmentTypes = ['outpatient', 'inpatient', 'emergency'];
    this.supportedHospitalLevels = ['tertiary', 'secondary', 'primary'];
    this.supportedRegions = ['beijing', 'shanghai', 'guangzhou'];
  }

  /**
   * 计算医疗保险报销金额
   * @param {Object} params 计算参数
   * @param {string} params.insuranceType 保险类型 (employee/resident)
   * @param {string} params.treatmentType 就医类型 (outpatient/inpatient/emergency)
   * @param {number} params.totalCost 总费用
   * @param {string} params.region 地区
   * @param {string} params.hospitalLevel 医院级别 (tertiary/secondary/primary)
   * @param {Array} params.drugCategories 药品分类费用
   * @param {number} params.yearlyAccumulated 年度累计费用
   * @param {number} params.yearlyReimbursed 年度已报销金额
   * @param {number} params.yearlyPersonalPayment 年度个人支付金额
   * @param {string} params.treatmentRegion 就医地区
   * @param {boolean} params.isRegistered 是否已备案
   * @param {boolean} params.isEmergency 是否急诊
   * @returns {Object} 报销计算结果
   */
  calculateReimbursement(params) {
    // 参数验证
    this._validateParams(params);

    const {
      insuranceType,
      treatmentType,
      totalCost,
      region,
      hospitalLevel = 'tertiary',
      drugCategories = [],
      yearlyAccumulated = 0,
      yearlyReimbursed = 0,
      yearlyPersonalPayment = 0,
      treatmentRegion,
      isRegistered = false,
      isEmergency = false
    } = params;

    // 基础报销计算
    const basicReimbursement = this._calculateBasicReimbursement({
      insuranceType,
      treatmentType,
      totalCost,
      region,
      hospitalLevel,
      yearlyAccumulated,
      yearlyReimbursed
    });

    // 药品目录报销计算
    const drugReimbursement = this._calculateDrugReimbursement({
      drugCategories,
      region,
      basicReimbursement
    });

    // 大病保险计算
    const catastrophicInsurance = this._calculateCatastrophicInsurance({
      insuranceType,
      region,
      yearlyPersonalPayment: yearlyPersonalPayment || 0
    });

    // 异地就医计算
    const remoteReimbursement = treatmentRegion && treatmentRegion !== region
      ? this._calculateRemoteReimbursement({
          basicReimbursement,
          region,
          treatmentRegion,
          isRegistered,
          isEmergency
        })
      : null;

    // 汇总结果
    return this._summarizeResults({
      params,
      basicReimbursement,
      drugReimbursement,
      catastrophicInsurance,
      remoteReimbursement
    });
  }

  /**
   * 使用配置文件计算报销金额
   */
  async calculateReimbursementWithConfig(params) {
    const { region, insuranceType } = params;
    
    // 加载配置文件
    const configPath = `insurance/medical_insurance/${region}/${insuranceType}_medical.json`;
    const config = await this.configManager.getConfig(configPath);
    
    if (!config) {
      throw new Error(`配置文件不存在: ${configPath}`);
    }

    // 使用配置进行计算
    return this._calculateWithConfig(params, config);
  }

  /**
   * 参数验证
   */
  _validateParams(params) {
    validateRequired(params, ['insuranceType', 'treatmentType', 'totalCost', 'region']);
    
    validateEnum(params.insuranceType, this.supportedInsuranceTypes, '无效的保险类型');
    validateEnum(params.treatmentType, this.supportedTreatmentTypes, '无效的就医类型');
    validateEnum(params.region, this.supportedRegions, '不支持的地区');
    
    validatePositiveNumber(params.totalCost, '费用金额必须大于0');
    
    if (params.hospitalLevel) {
      validateEnum(params.hospitalLevel, this.supportedHospitalLevels, '无效的医院级别');
    }
  }

  /**
   * 计算基础报销
   */
  _calculateBasicReimbursement(params) {
    const { insuranceType, treatmentType, totalCost, region, hospitalLevel, yearlyAccumulated, yearlyReimbursed } = params;
    
    // 获取起付线和报销比例（这里使用硬编码，实际应从配置文件读取）
    const config = this._getBasicConfig(region, insuranceType, treatmentType);
    
    const deductible = config.deductible[hospitalLevel] || config.deductible;
    const reimbursementRate = config.reimbursementRates[hospitalLevel];
    const maxPaymentLimit = config.maxPaymentLimit;

    // 计算可报销金额
    let reimbursableAmount = 0;
    let currentReimbursableAmount = 0;
    let belowDeductible = false;

    if (treatmentType === 'outpatient') {
      // 门诊按年度累计计算
      const totalAccumulated = yearlyAccumulated + totalCost;
      if (totalAccumulated > deductible) {
        const yearlyReimbursableAmount = totalAccumulated - deductible;
        currentReimbursableAmount = Math.min(totalCost, yearlyReimbursableAmount);
        reimbursableAmount = currentReimbursableAmount;
      } else {
        belowDeductible = true;
      }
    } else {
      // 住院和急诊按次计算
      if (totalCost > deductible) {
        reimbursableAmount = totalCost - deductible;
        currentReimbursableAmount = reimbursableAmount;
      } else {
        belowDeductible = true;
      }
    }

    // 计算报销金额
    let reimbursementAmount = 0;
    let segmentedReimbursement = [];
    let actualReimbursementRate = reimbursableAmount > 0 ? reimbursementRate : 0;

    if (reimbursableAmount > 0) {
      if (config.segmentedRates && treatmentType === 'inpatient') {
        // 分段报销
        const segmentResult = this._calculateSegmentedReimbursement(reimbursableAmount, config.segmentedRates, hospitalLevel);
        reimbursementAmount = segmentResult.totalReimbursement;
        segmentedReimbursement = segmentResult.segments;
      } else {
        // 固定比例报销
        reimbursementAmount = reimbursableAmount * reimbursementRate;
      }

      // 检查年度最高支付限额
      if (maxPaymentLimit && yearlyReimbursed + reimbursementAmount > maxPaymentLimit) {
        const remainingLimit = maxPaymentLimit - yearlyReimbursed;
        reimbursementAmount = Math.max(0, remainingLimit);
      }
    }

    const personalPayment = totalCost - reimbursementAmount;

    return {
      totalCost,
      deductible,
      reimbursableAmount,
      currentReimbursableAmount,
      reimbursementRate: actualReimbursementRate,
      reimbursementAmount,
      personalPayment,
      maxPaymentLimit,
      remainingLimit: maxPaymentLimit ? Math.max(0, maxPaymentLimit - (yearlyReimbursed || 0)) : null,
      segmentedReimbursement,
      details: {
        belowDeductible: belowDeductible,
        yearlyAccumulated: yearlyAccumulated + totalCost,
        yearlyReimbursableAmount: treatmentType === 'outpatient' ? Math.max(0, yearlyAccumulated + totalCost - deductible) : null
      }
    };
  }

  /**
   * 计算分段报销
   */
  _calculateSegmentedReimbursement(amount, segmentedRates, hospitalLevel) {
    const segments = [];
    let totalReimbursement = 0;
    let remainingAmount = amount;

    for (const segment of segmentedRates.segments) {
      if (remainingAmount <= 0) break;

      const segmentMin = segment.min;
      const segmentMax = segment.max || Infinity;
      const segmentAmount = Math.min(remainingAmount, segmentMax - segmentMin);
      
      if (segmentAmount > 0) {
        const rate = segment.rates[hospitalLevel];
        const segmentReimbursement = segmentAmount * rate;
        
        segments.push({
          range: `${segmentMin}-${segment.max || '∞'}`,
          amount: segmentAmount,
          rate,
          reimbursement: segmentReimbursement
        });
        
        totalReimbursement += segmentReimbursement;
        remainingAmount -= segmentAmount;
      }
    }

    return {
      totalReimbursement,
      segments
    };
  }

  /**
   * 计算药品目录报销
   */
  _calculateDrugReimbursement(params) {
    const { drugCategories, region } = params;
    
    if (!drugCategories || drugCategories.length === 0) {
      return null;
    }

    // 获取药品目录配置（硬编码，实际应从配置文件读取）
    const drugConfig = this._getDrugConfig(region);

    const result = {
      categoryA: { amount: 0, personalPaymentFirst: 0, reimbursableAmount: 0, personalPaymentRate: 0 },
      categoryB: { amount: 0, personalPaymentFirst: 0, reimbursableAmount: 0, personalPaymentRate: 0.1 },
      categoryC: { amount: 0, personalPayment: 0, reimbursable: false }
    };

    drugCategories.forEach(drug => {
      const { type, amount } = drug;
      
      switch (type) {
        case 'A':
          // 甲类药品：100%报销
          result.categoryA.amount += amount;
          result.categoryA.reimbursableAmount += amount;
          result.categoryA.reimbursementAmount = result.categoryA.reimbursableAmount;
          result.categoryA.personalPayment = 0;
          break;
        case 'B':
          // 乙类药品：个人先付10%，剩余部分纳入报销
          result.categoryB.amount += amount;
          result.categoryB.personalPaymentFirst += amount * drugConfig.categoryB.personalPaymentRate;
          result.categoryB.reimbursableAmount += amount * (1 - drugConfig.categoryB.personalPaymentRate);
          result.categoryB.reimbursementAmount = result.categoryB.reimbursableAmount;
          result.categoryB.personalPayment = result.categoryB.personalPaymentFirst;
          break;
        case 'C':
          // 丙类药品：完全自费
          result.categoryC.amount += amount;
          result.categoryC.personalPayment += amount;
          result.categoryC.reimbursementAmount = 0;
          break;
      }
    });

    return result;
  }

  /**
   * 计算大病保险
   */
  _calculateCatastrophicInsurance(params) {
    const { insuranceType, region, yearlyPersonalPayment } = params;
    
    // 获取大病保险配置（硬编码，实际应从配置文件读取）
    const config = this._getCatastrophicConfig(region);
    
    if (yearlyPersonalPayment <= config.deductible) {
      return {
        deductible: config.deductible,
        reimbursableAmount: 0,
        reimbursementAmount: 0,
        eligible: false
      };
    }

    const reimbursableAmount = yearlyPersonalPayment - config.deductible;
    
    // 分段计算大病保险报销
    let totalReimbursement = 0;
    let remainingAmount = reimbursableAmount;
    const segmentedReimbursement = [];

    for (const segment of config.reimbursementRates.segments) {
      if (remainingAmount <= 0) break;

      const segmentMin = segment.min - config.deductible;
      const segmentMax = segment.max ? segment.max - config.deductible : Infinity;
      const segmentAmount = Math.min(remainingAmount, segmentMax - segmentMin);
      
      if (segmentAmount > 0) {
        const segmentReimbursement = segmentAmount * segment.rate;
        
        segmentedReimbursement.push({
          range: segment.description,
          amount: segmentAmount,
          rate: segment.rate,
          reimbursement: segmentReimbursement
        });
        
        totalReimbursement += segmentReimbursement;
        remainingAmount -= segmentAmount;
      }
    }

    return {
      deductible: config.deductible,
      reimbursableAmount,
      reimbursementAmount: totalReimbursement,
      totalReimbursement: totalReimbursement,
      reimbursementRate: totalReimbursement / reimbursableAmount,
      segmentedReimbursement,
      maxPaymentLimit: config.maxPaymentLimit,
      eligible: true
    };
  }

  /**
   * 计算异地就医报销
   */
  _calculateRemoteReimbursement(params) {
    const { basicReimbursement, region, treatmentRegion, isRegistered, isEmergency } = params;
    
    // 获取异地就医配置
    const config = this._getRemoteConfig(region);
    
    let penalty = 0;
    let reimbursementRate = basicReimbursement.reimbursementRate;

    if (isEmergency) {
      // 急诊不降低报销比例
      penalty = 0;
    } else if (isRegistered) {
      // 已备案降低5%
      penalty = config.registeredPenalty || 0.05;
    } else {
      // 未备案降低15%
      penalty = config.unregisteredPenalty || 0.15;
    }

    reimbursementRate = Math.max(0, reimbursementRate - penalty);
    reimbursementRate = Math.round(reimbursementRate * 10000) / 10000; // 四舍五入到4位小数
    const reimbursementAmount = basicReimbursement.reimbursableAmount * reimbursementRate;
    const personalPayment = basicReimbursement.totalCost - reimbursementAmount;

    return {
      isRegistered,
      isEmergency: isEmergency || false,
      emergencyTreatment: isEmergency || false,
      penalty,
      reimbursementRate,
      reimbursementAmount,
      personalPayment,
      originalReimbursement: basicReimbursement.reimbursementAmount,
      reimbursementReduction: basicReimbursement.reimbursementAmount - reimbursementAmount
    };
  }

  /**
   * 汇总计算结果
   */
  _summarizeResults(params) {
    const { params: inputParams, basicReimbursement, drugReimbursement, catastrophicInsurance, remoteReimbursement } = params;
    
    // 计算总报销金额
    let totalReimbursement = remoteReimbursement 
      ? remoteReimbursement.reimbursementAmount 
      : basicReimbursement.reimbursementAmount;
    
    if (catastrophicInsurance && catastrophicInsurance.eligible) {
      totalReimbursement += catastrophicInsurance.reimbursementAmount;
    }

    const totalPersonalPayment = inputParams.totalCost - totalReimbursement;

    return {
      // 基本信息
      region: inputParams.region,
      insuranceType: inputParams.insuranceType,
      treatmentType: inputParams.treatmentType,
      hospitalLevel: inputParams.hospitalLevel,
      totalCost: inputParams.totalCost,
      
      // 基础报销属性（扁平化到顶层）
      deductible: basicReimbursement.deductible,
      reimbursableAmount: basicReimbursement.reimbursableAmount,
      currentReimbursableAmount: basicReimbursement.currentReimbursableAmount,
      reimbursementRate: basicReimbursement.reimbursementRate,
      reimbursementAmount: basicReimbursement.reimbursementAmount,
      personalPayment: basicReimbursement.personalPayment,
      maxPaymentLimit: basicReimbursement.maxPaymentLimit,
      remainingLimit: basicReimbursement.remainingLimit,
      segmentedReimbursement: basicReimbursement.segmentedReimbursement,
      yearlyReimbursableAmount: basicReimbursement.details?.yearlyReimbursableAmount,
      details: {
        ...basicReimbursement.details,
        belowDeductible: basicReimbursement.details?.belowDeductible
      },
      
      // 详细报销信息
      basicReimbursement,
      
      // 药品报销
      drugReimbursement,
      
      // 大病保险
      catastrophicInsurance,
      
      // 异地就医
      remoteReimbursement,
      
      // 汇总结果
      totalReimbursement,
      totalPersonalPayment,
      overallReimbursementRate: totalReimbursement / inputParams.totalCost,
      
      // 详细信息
      details: {
        ...basicReimbursement.details,
        calculationTime: new Date().toISOString(),
        hasRemoteTreatment: !!remoteReimbursement,
        hasCatastrophicInsurance: catastrophicInsurance && catastrophicInsurance.eligible,
        hasDrugReimbursement: !!drugReimbursement
      }
    };
  }

  /**
   * 使用配置文件进行计算
   */
  async _calculateWithConfig(params, config) {
    // 这里应该使用实际的配置文件数据进行计算
    // 为了简化，先使用现有的计算逻辑
    return this.calculateReimbursement(params);
  }

  /**
   * 获取基础配置（硬编码，实际应从配置文件读取）
   */
  _getBasicConfig(region, insuranceType, treatmentType) {
    const configs = {
      beijing: {
        employee: {
          outpatient: {
            deductible: 1800,
            reimbursementRates: { tertiary: 0.7, secondary: 0.8, primary: 0.9 },
            maxPaymentLimit: 20000
          },
          inpatient: {
            deductible: { tertiary: 1300, secondary: 800, primary: 500 },
            reimbursementRates: { tertiary: 0.85, secondary: 0.87, primary: 0.9 },
            maxPaymentLimit: 500000,
            segmentedRates: {
              segments: [
                { min: 0, max: 30000, rates: { tertiary: 0.85, secondary: 0.87, primary: 0.9 } },
                { min: 30000, max: 40000, rates: { tertiary: 0.9, secondary: 0.92, primary: 0.95 } },
                { min: 40000, max: 100000, rates: { tertiary: 0.95, secondary: 0.95, primary: 0.95 } },
                { min: 100000, max: null, rates: { tertiary: 0.97, secondary: 0.97, primary: 0.97 } }
              ]
            }
          },
          emergency: {
            deductible: { tertiary: 1300, secondary: 800, primary: 500 },
            reimbursementRates: { tertiary: 0.85, secondary: 0.87, primary: 0.9 },
            maxPaymentLimit: 500000
          }
        },
        resident: {
          outpatient: {
            deductible: 100,
            reimbursementRates: { tertiary: 0.5, secondary: 0.6, primary: 0.7 },
            maxPaymentLimit: 3000
          },
          inpatient: {
            deductible: { tertiary: 800, secondary: 400, primary: 200 },
            reimbursementRates: { tertiary: 0.7, secondary: 0.75, primary: 0.8 },
            maxPaymentLimit: 200000
          },
          emergency: {
            deductible: { tertiary: 800, secondary: 400, primary: 200 },
            reimbursementRates: { tertiary: 0.7, secondary: 0.75, primary: 0.8 },
            maxPaymentLimit: 200000
          }
        }
      }
    };

    return configs[region]?.[insuranceType]?.[treatmentType] || configs.beijing.employee.outpatient;
  }

  /**
   * 获取药品目录配置
   */
  _getDrugConfig(region) {
    return {
      categoryA: { personalPaymentRate: 0 },
      categoryB: { personalPaymentRate: 0.1 },
      categoryC: { personalPaymentRate: 1.0 }
    };
  }

  /**
   * 获取大病保险配置
   */
  _getCatastrophicConfig(region) {
    return {
      deductible: 20000,
      reimbursementRates: {
        segments: [
          { min: 20000, max: 50000, rate: 0.6 },
          { min: 50000, max: 100000, rate: 0.7 },
          { min: 100000, max: null, rate: 0.8 }
        ]
      },
      maxPaymentLimit: 300000
    };
  }

  /**
   * 获取异地就医配置
   */
  _getRemoteConfig(region) {
    return {
      registeredPenalty: 0.05,
      unregisteredPenalty: 0.15,
      emergencyException: true
    };
  }
}

module.exports = MedicalInsuranceCalculator;