const ConfigManager = require('../../services/config-manager');
const validator = require('../../utils/validator');
const formatter = require('../../utils/formatter');
const mathUtil = require('../../utils/math-util');

/**
 * 退休金计算器
 * 提供基础养老金、个人账户养老金计算，支持多地区差异化计算和预测功能
 */
class CalculatorPension {
  constructor() {
    this.configManager = ConfigManager;
    this.validator = validator;
    this.formatter = formatter;
    this.mathUtil = mathUtil;
    this.cache = new Map();
  }

  /**
   * 计算基础养老金
   * @param {Object} params - 计算参数
   * @param {number} params.retirementAge - 退休年龄
   * @param {number} params.paymentYears - 缴费年限
   * @param {number} params.averageIndexedSalary - 本人指数化月平均缴费工资
   * @param {number} params.socialAverageSalary - 社会平均工资
   * @param {string} params.region - 地区
   * @returns {Object} 基础养老金计算结果
   */
  calculateBasicPension(params) {
    this._validateBasicParams(params);

    const { retirementAge, paymentYears, averageIndexedSalary, socialAverageSalary, region } = params;

    // 检查最低缴费年限
    if (paymentYears < 15) {
      return {
        basicPension: 0,
        paymentYears,
        warning: '缴费年限不足15年，无法享受基础养老金',
        suggestion: '建议继续缴费至满15年以享受基础养老金'
      };
    }

    // 确保数值有效，避免NaN
    const validSocialSalary = Number(socialAverageSalary) || 0;
    const validIndexedSalary = Number(averageIndexedSalary) || validSocialSalary;

    // 基础养老金计算公式：(社会平均工资 + 本人指数化月平均缴费工资) ÷ 2 × 缴费年限 × 1%
    const basicPension = (validSocialSalary + validIndexedSalary) / 2 * paymentYears * 0.01;

    const result = {
      basicPension: Math.round(basicPension * 100) / 100,
      paymentYears,
      socialAverageSalary,
      averageIndexedSalary,
      formula: '基础养老金计算公式：(社会平均工资 + 本人指数化月平均缴费工资) ÷ 2 × 缴费年限 × 1%',
      region
    };

    // 添加缴费年限过长的警告
    if (paymentYears > 45) {
      result.warnings = ['缴费年限过长，超过45年的部分收益递减'];
    }

    return result;
  }

  /**
   * 计算个人账户养老金
   * @param {Object} params - 计算参数
   * @param {number} params.retirementAge - 退休年龄
   * @param {number} params.personalAccountBalance - 个人账户余额
   * @param {string} params.region - 地区
   * @returns {Object} 个人账户养老金计算结果
   */
  calculatePersonalAccountPension(params) {
    this._validatePersonalAccountParams(params);

    const { retirementAge, personalAccountBalance, region } = params;

    // 获取计发月数
    const calculationMonths = this._getCalculationMonths(retirementAge);

    // 确保数值有效，避免NaN
    const validBalance = Number(personalAccountBalance) || 0;
    const validMonths = Number(calculationMonths) || 139;

    // 个人账户养老金 = 个人账户储存额 ÷ 计发月数
    const personalAccountPension = validBalance / validMonths;

    return {
      personalAccountPension: Math.round(personalAccountPension * 100) / 100,
      personalAccountBalance,
      calculationMonths,
      retirementAge,
      formula: '个人账户养老金 = 个人账户储存额 ÷ 计发月数',
      region
    };
  }

  /**
   * 计算个人账户累积余额
   * @param {Object} params - 计算参数
   * @returns {Object} 个人账户余额计算结果
   */
  calculatePersonalAccountBalance(params) {
    const {
      currentAge,
      retirementAge,
      monthlySalary,
      paymentBase,
      personalContributionRate = 0.08,
      annualInterestRate = 0.06,
      region
    } = params;

    const paymentYears = retirementAge - currentAge;
    const monthlyContribution = paymentBase * personalContributionRate;
    const monthlyInterestRate = annualInterestRate / 12;

    let totalBalance = 0;
    let totalContribution = 0;
    const yearlyDetails = [];

    for (let year = 0; year < paymentYears; year++) {
      let yearlyBalance = 0;
      let yearlyContribution = monthlyContribution * 12;
      
      for (let month = 0; month < 12; month++) {
        totalBalance = (totalBalance + monthlyContribution) * (1 + monthlyInterestRate);
        yearlyBalance += monthlyContribution;
      }
      
      totalContribution += yearlyContribution;
      yearlyDetails.push({
        year: currentAge + year + 1,
        yearlyContribution,
        yearlyBalance,
        cumulativeBalance: Math.round(totalBalance * 100) / 100
      });
    }

    return {
      totalBalance: Math.round(totalBalance * 100) / 100,
      totalContribution,
      yearlyDetails,
      assumptions: {
        personalContributionRate,
        annualInterestRate,
        paymentYears
      }
    };
  }

  /**
   * 计算总退休金
   * @param {Object} params - 计算参数
   * @returns {Object} 总退休金计算结果
   */
  async calculateTotalPension(params) {
    this._validateTotalPensionParams(params);

    // 创建一个包含所有相关参数的缓存键
    const cacheKey = JSON.stringify({
      ...params,
      // 确保所有影响计算的参数都包含在缓存键中
      timestamp: Math.floor(Date.now() / (1000 * 60 * 5)) // 5分钟缓存
    });
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      // 获取地区配置
      const regionalData = await this._getRegionalData(params.region);
      
      // 如果没有提供社会平均工资，使用地区默认值
      if (!params.socialAverageSalary) {
        params.socialAverageSalary = regionalData.social_average_salary['2023'];
      }

      // 如果没有提供本人指数化月平均缴费工资，使用社会平均工资作为默认值
      if (!params.averageIndexedSalary) {
        // 如果有当前月薪，优先使用当前月薪作为指数化工资
        if (params.currentSalary) {
          params.averageIndexedSalary = params.currentSalary;
        } else {
          params.averageIndexedSalary = params.socialAverageSalary;
        }
      }

      // 如果有当前年龄和退休年龄，但没有缴费年限，自动计算缴费年限
      if (params.currentAge && params.retirementAge && !params.paymentYears) {
        params.paymentYears = params.retirementAge - params.currentAge;
      }

      // 如果有当前月薪和年龄信息，智能计算个人账户余额
      if (params.currentSalary && params.currentAge && params.retirementAge) {
        // 如果没有提供个人账户余额，或者提供了当前月薪（说明要基于月薪重新计算）
        if (!params.personalAccountBalance || params.currentSalary) {
          const accountParams = {
            currentAge: params.currentAge,
            retirementAge: params.retirementAge,
            paymentBase: params.currentSalary,
            personalContributionRate: 0.08,
            annualInterestRate: 0.06
          };
          const accountResult = this.calculatePersonalAccountBalance(accountParams);
          params.personalAccountBalance = accountResult.totalBalance;
          
          // 调试信息
          console.log(`智能计算个人账户余额: ${params.personalAccountBalance.toFixed(2)}元 (基于月薪${params.currentSalary}元)`);
        }
      }

      // 计算基础养老金
      const basicPensionResult = this.calculateBasicPension(params);

      // 计算个人账户养老金
      let personalAccountResult = { personalAccountPension: 0 };
      if (params.personalAccountBalance) {
        personalAccountResult = this.calculatePersonalAccountPension(params);
      }

      // 计算延迟退休奖励
      let delayRetirementBonus = 0;
      const standardRetirementAge = this._getStandardRetirementAge(params.gender || 'male');
      if (params.retirementAge > standardRetirementAge) {
        const delayYears = params.retirementAge - standardRetirementAge;
        delayRetirementBonus = (basicPensionResult.basicPension + personalAccountResult.personalAccountPension) * delayYears * 0.08;
      }

      // 计算提前退休减发
      let earlyRetirementPenalty = 0;
      if (params.retirementAge < standardRetirementAge) {
        const earlyYears = standardRetirementAge - params.retirementAge;
        earlyRetirementPenalty = (basicPensionResult.basicPension + personalAccountResult.personalAccountPension) * earlyYears * 0.05;
      }

      // 应用地区调整
      const regionalAdjustment = this._applyRegionalAdjustment(
        basicPensionResult.basicPension + personalAccountResult.personalAccountPension,
        regionalData
      );

      const totalPension = Math.max(
        basicPensionResult.basicPension + 
        personalAccountResult.personalAccountPension + 
        delayRetirementBonus - 
        earlyRetirementPenalty + 
        regionalAdjustment,
        regionalData.minimum_pension || 800
      );

      const result = {
        totalPension: Math.round(totalPension * 100) / 100,
        basicPension: basicPensionResult.basicPension,
        personalAccountPension: personalAccountResult.personalAccountPension,
        delayRetirementBonus,
        earlyRetirementPenalty,
        regionalAdjustment,
        region: params.region,
        regionalData,
        regionalPolicy: `${regionalData.region_name}养老保险政策`,
        paymentStrategy: params.paymentBaseType || 'custom',
        costBenefitAnalysis: this._calculateCostBenefitAnalysis(params, totalPension),
        warnings: this._generateWarnings(params, basicPensionResult),
        suggestions: this._generateSuggestions(params, totalPension)
      };

      this.cache.set(cacheKey, result);
      return result;

    } catch (error) {
      // 使用默认配置进行计算
      const result = await this._calculateWithDefaults(params);
      result.warnings = result.warnings || [];
      result.warnings.push('使用默认配置进行计算，结果可能不够准确');
      return result;
    }
  }

  /**
   * 预测退休金
   * @param {Object} params - 预测参数
   * @returns {Object} 预测结果
   */
  async predictRetirementPension(params) {
    // 验证预测参数
    this._validatePredictionParams(params);
    
    const {
      currentAge,
      retirementAge,
      currentSalary,
      salaryGrowthRate = 0.05,
      socialSalaryGrowthRate = 0.03,
      inflationRate = 0.025,
      personalAccountInterestRates,
      region
    } = params;

    const paymentYears = retirementAge - currentAge;
    const salaryProjection = [];
    const socialSalaryProjection = [];

    // 获取地区数据
    const regionalData = await this._getRegionalData(region);
    let currentSocialSalary = regionalData.social_average_salary['2023'];

    // 预测工资增长
    for (let year = 0; year < paymentYears; year++) {
      const projectedSalary = currentSalary * Math.pow(1 + salaryGrowthRate, year + 1);
      const projectedSocialSalary = currentSocialSalary * Math.pow(1 + socialSalaryGrowthRate, year + 1);
      
      salaryProjection.push({
        year: currentAge + year + 1,
        salary: Math.round(projectedSalary),
        socialSalary: Math.round(projectedSocialSalary)
      });
    }

    // 计算平均指数化工资
    if (salaryProjection.length === 0) {
      throw new Error('工资预测数据为空，无法计算退休金预测');
    }
    
    const totalIndexedSalary = salaryProjection.reduce((sum, item) => {
      return sum + (item.salary / item.socialSalary);
    }, 0);
    const averageIndex = totalIndexedSalary / paymentYears;
    const finalSocialSalary = salaryProjection[salaryProjection.length - 1].socialSalary;
    const averageIndexedSalary = averageIndex * finalSocialSalary;

    // 计算个人账户余额
    const personalAccountParams = {
      currentAge,
      retirementAge,
      monthlySalary: currentSalary,
      paymentBase: currentSalary,
      personalContributionRate: 0.08,
      annualInterestRate: personalAccountInterestRates ? 
        this._calculateAverageInterestRate(personalAccountInterestRates) : 0.06,
      region
    };

    const personalAccountResult = this.calculatePersonalAccountBalance(personalAccountParams);

    // 预测退休金
    const pensionParams = {
      retirementAge,
      paymentYears,
      averageIndexedSalary,
      socialAverageSalary: finalSocialSalary,
      personalAccountBalance: personalAccountResult.totalBalance,
      region
    };

    const pensionResult = await this.calculateTotalPension(pensionParams);

    // 计算通胀调整后的购买力
    const inflationAdjustedPension = pensionResult.totalPension / Math.pow(1 + inflationRate, paymentYears);

    return {
      predictedTotalPension: pensionResult.totalPension,
      inflationAdjustedPension: Math.round(inflationAdjustedPension * 100) / 100,
      realPurchasingPower: Math.round(inflationAdjustedPension * 100) / 100,
      salaryProjection,
      personalAccountProjection: personalAccountResult,
      assumptions: {
        salaryGrowthRate,
        socialSalaryGrowthRate,
        inflationRate,
        paymentYears
      },
      interestRateAssumptions: personalAccountInterestRates || [
        { year: 2024, rate: 0.06 }
      ]
    };
  }

  /**
   * 比较不同缴费策略
   * @param {Object} params - 比较参数
   * @returns {Object} 策略比较结果
   */
  async comparePaymentStrategies(params) {
    const { region } = params;
    const regionalData = await this._getRegionalData(region);
    const socialSalary = regionalData.social_average_salary['2023'];
    const limits = regionalData.payment_base_limits['2024'];

    const strategies = [
      {
        strategy: 'minimum',
        paymentBase: limits.minimum,
        description: '按最低基数缴费'
      },
      {
        strategy: 'average',
        paymentBase: socialSalary,
        description: '按社会平均工资缴费'
      },
      {
        strategy: 'maximum',
        paymentBase: limits.maximum,
        description: '按最高基数缴费'
      }
    ];

    const results = [];

    for (const strategy of strategies) {
      const strategyParams = {
        ...params,
        paymentBase: strategy.paymentBase
      };

      // 计算总缴费
      const totalContribution = strategy.paymentBase * 0.28 * 12 * (params.retirementAge - params.currentAge);

      // 预测退休金
      const pensionResult = await this.predictRetirementPension({
        ...strategyParams,
        currentSalary: strategy.paymentBase
      });

      // 计算投资回报率
      const roi = (pensionResult.predictedTotalPension * 12 * 20) / totalContribution; // 假设领取20年

      results.push({
        strategy: strategy.strategy,
        description: strategy.description,
        paymentBase: strategy.paymentBase,
        totalContribution: Math.round(totalContribution),
        predictedPension: pensionResult.predictedTotalPension,
        roi: Math.round(roi * 100) / 100,
        paybackPeriod: Math.round(totalContribution / (pensionResult.predictedTotalPension * 12) * 10) / 10
      });
    }

    return {
      strategies: results,
      recommendation: this._getStrategyRecommendation(results)
    };
  }

  /**
   * 生成详细报告
   * @param {Object} params - 报告参数
   * @returns {Object} 详细报告
   */
  async generateDetailedReport(params) {
    const pensionResult = await this.calculateTotalPension(params);
    const predictionResult = params.currentAge ? 
      await this.predictRetirementPension(params) : null;
    const strategyComparison = params.currentAge ? 
      await this.comparePaymentStrategies(params) : null;

    return {
      summary: {
        totalPension: pensionResult.totalPension,
        basicPension: pensionResult.basicPension,
        personalAccountPension: pensionResult.personalAccountPension,
        region: pensionResult.region
      },
      calculations: {
        basicPensionCalculation: {
          formula: pensionResult.formula || '基础养老金计算公式',
          parameters: {
            socialAverageSalary: params.socialAverageSalary,
            averageIndexedSalary: params.averageIndexedSalary,
            paymentYears: params.paymentYears
          }
        },
        personalAccountCalculation: {
          balance: params.personalAccountBalance,
          calculationMonths: this._getCalculationMonths(params.retirementAge),
          monthlyPension: pensionResult.personalAccountPension
        }
      },
      breakdown: {
        basicPension: pensionResult.basicPension,
        personalAccountPension: pensionResult.personalAccountPension,
        regionalAdjustment: pensionResult.regionalAdjustment,
        delayRetirementBonus: pensionResult.delayRetirementBonus,
        earlyRetirementPenalty: pensionResult.earlyRetirementPenalty
      },
      assumptions: {
        retirementAge: params.retirementAge,
        paymentYears: params.paymentYears,
        region: params.region,
        dataSource: '官方政策数据'
      },
      predictions: predictionResult,
      strategyComparison,
      recommendations: pensionResult.suggestions,
      charts: this._generateChartData(pensionResult, predictionResult)
    };
  }

  /**
   * 批量计算
   * @param {Array} batchParams - 批量参数
   * @returns {Array} 批量结果
   */
  async batchCalculate(batchParams) {
    const results = [];
    const batchSize = 10;

    for (let i = 0; i < batchParams.length; i += batchSize) {
      const batch = batchParams.slice(i, i + batchSize);
      const batchPromises = batch.map(params => this.calculateTotalPension(params));
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }

    return results;
  }

  /**
   * 分析历史趋势
   * @param {Object} params - 分析参数
   * @returns {Object} 趋势分析结果
   */
  async analyzeHistoricalTrends(params) {
    const regionalData = await this._getRegionalData(params.region);
    const historicalSalaries = regionalData.social_average_salary;

    const trends = {
      salaryGrowth: this._calculateGrowthTrend(historicalSalaries),
      projections: this._projectFutureTrends(historicalSalaries, params.retirementAge - params.currentAge)
    };

    return {
      historicalData: historicalSalaries,
      trends,
      projections: trends.projections
    };
  }

  /**
   * 评估退休风险
   * @param {Object} params - 风险评估参数
   * @returns {Object} 风险评估结果
   */
  async assessRetirementRisks(params) {
    const pensionResult = await this.calculateTotalPension(params);
    const predictionResult = await this.predictRetirementPension(params);

    const riskFactors = [];
    let riskLevel = 'low';

    // 评估缴费年限风险
    if (params.paymentYears < 20) {
      riskFactors.push('缴费年限较短，退休金水平可能偏低');
      riskLevel = 'medium';
    }

    // 评估通胀风险
    const inflationImpact = (predictionResult.predictedTotalPension - predictionResult.inflationAdjustedPension) / predictionResult.predictedTotalPension;
    if (inflationImpact > 0.3) {
      riskFactors.push('通胀对退休金购买力影响较大');
      riskLevel = 'high';
    }

    // 评估地区政策风险
    const regionalData = await this._getRegionalData(params.region);
    if (!regionalData.special_policies || regionalData.special_policies.length === 0) {
      riskFactors.push('地区缺乏特殊养老保障政策');
    }

    return {
      riskFactors,
      riskLevel,
      mitigation: this._generateRiskMitigation(riskFactors),
      recommendations: this._generateRiskRecommendations(riskLevel, params)
    };
  }

  /**
   * 完整退休规划计算
   * @param {Object} params - 规划参数
   * @returns {Object} 完整规划结果
   */
  async calculateCompleteRetirementPlan(params) {
    const pensionResult = await this.calculateTotalPension(params);
    const predictionResult = await this.predictRetirementPension(params);
    const strategyComparison = await this.comparePaymentStrategies(params);
    const riskAssessment = await this.assessRetirementRisks(params);

    return {
      basicPension: pensionResult.basicPension,
      personalAccountPension: pensionResult.personalAccountPension,
      totalPension: pensionResult.totalPension,
      predictions: predictionResult,
      strategyComparison,
      riskAnalysis: riskAssessment,
      recommendations: this._generateComprehensiveRecommendations(
        pensionResult, 
        predictionResult, 
        strategyComparison, 
        riskAssessment
      )
    };
  }

  // 私有方法

  /**
   * 验证基础参数
   */
  _validateBasicParams(params) {
    if (!params.retirementAge || params.retirementAge <= 0) {
      throw new Error('退休年龄必须大于0');
    }
    if (!params.paymentYears || params.paymentYears < 0) {
      throw new Error('缴费年限不能为负数');
    }
    if (!params.region) {
      throw new Error('必须指定地区');
    }
  }

  /**
   * 验证个人账户参数
   */
  _validatePersonalAccountParams(params) {
    if (!params.retirementAge || params.retirementAge <= 0) {
      throw new Error('退休年龄必须大于0');
    }
    if (params.personalAccountBalance !== undefined && params.personalAccountBalance < 0) {
      throw new Error('个人账户余额不能为负数');
    }
  }

  /**
   * 验证总退休金参数
   */
  _validateTotalPensionParams(params) {
    if (!params || typeof params !== 'object') {
      throw new Error('缺少必要参数');
    }
    if (!params.region) {
      throw new Error('必须指定地区');
    }
    const supportedRegions = ['beijing', 'shanghai', 'guangzhou', 'shenzhen', 'hangzhou', 'nanjing', 'wuhan', 'chengdu', 'xian', 'suzhou', 'national'];
    if (!supportedRegions.includes(params.region)) {
      throw new Error('不支持的地区');
    }
  }

  /**
   * 验证预测参数
   */
  _validatePredictionParams(params) {
    if (!params || typeof params !== 'object') {
      throw new Error('缺少必要参数');
    }
    
    const required = ['currentAge', 'retirementAge', 'currentSalary', 'region'];
    const missing = required.filter(field => !params[field] && params[field] !== 0);
    
    if (missing.length > 0) {
      throw new Error(`缺少必要参数: ${missing.join(', ')}`);
    }
    
    if (params.currentAge >= params.retirementAge) {
      throw new Error('当前年龄必须小于退休年龄');
    }
    
    if (params.currentAge < 16 || params.currentAge > 70) {
      throw new Error('当前年龄必须在16-70岁之间');
    }
    
    if (params.retirementAge < 50 || params.retirementAge > 70) {
      throw new Error('退休年龄必须在50-70岁之间');
    }
    
    if (params.currentSalary <= 0) {
      throw new Error('当前月薪必须大于0');
    }
  }

  /**
   * 获取计发月数
   */
  _getCalculationMonths(retirementAge) {
    const monthsTable = {
      50: 195, 51: 190, 52: 185, 53: 180, 54: 175,
      55: 170, 56: 164, 57: 158, 58: 152, 59: 145,
      60: 139, 61: 132, 62: 125, 63: 117, 64: 109,
      65: 101, 66: 93, 67: 84, 68: 75, 69: 65, 70: 56
    };
    return monthsTable[retirementAge] || 139;
  }

  /**
   * 获取地区数据
   */
  async _getRegionalData(region) {
    try {
      const config = await this.configManager.getConfig('pension_calculation/regional_parameters');
      return config.data[region];
    } catch (error) {
      // 返回默认数据
      return this._getDefaultRegionalData(region);
    }
  }

  /**
   * 获取默认地区数据
   */
  _getDefaultRegionalData(region) {
    const defaults = {
      beijing: { region_name: '北京市', social_average_salary: { '2023': 11518 }, minimum_pension: 800 },
      shanghai: { region_name: '上海市', social_average_salary: { '2023': 12183 }, minimum_pension: 800 },
      guangzhou: { region_name: '广州市', social_average_salary: { '2023': 9974 }, minimum_pension: 800 },
      shenzhen: { region_name: '深圳市', social_average_salary: { '2023': 12964 }, minimum_pension: 800 },
      hangzhou: { region_name: '杭州市', social_average_salary: { '2023': 10500 }, minimum_pension: 900 },
      nanjing: { region_name: '南京市', social_average_salary: { '2023': 9800 }, minimum_pension: 850 },
      wuhan: { region_name: '武汉市', social_average_salary: { '2023': 8500 }, minimum_pension: 800 },
      chengdu: { region_name: '成都市', social_average_salary: { '2023': 8200 }, minimum_pension: 800 },
      xian: { region_name: '西安市', social_average_salary: { '2023': 7800 }, minimum_pension: 780 },
      suzhou: { region_name: '苏州市', social_average_salary: { '2023': 9200 }, minimum_pension: 820 },
      national: { region_name: '全国平均', social_average_salary: { '2023': 8500 }, minimum_pension: 800 }
    };
    return defaults[region] || defaults.national;
  }

  /**
   * 计算退休金（简化版本，用于新的退休金计算器页面）
   * @param {Object} params - 计算参数
   * @param {number} params.currentAge - 当前年龄
   * @param {number} params.retirementAge - 退休年龄
   * @param {number} params.currentSalary - 当前月薪
   * @param {number} params.accountBalance - 个人账户余额
   * @param {number} params.contributionYears - 缴费年限
   * @param {string} params.region - 地区
   * @param {number} params.investmentReturn - 投资回报率
   * @param {number} params.inflationRate - 通胀率
   * @param {number} params.salaryGrowthRate - 工资增长率
   * @returns {Object} 计算结果
   */
  async calculatePension(params) {
    try {
      // 验证必要参数
      if (!params.currentAge || params.currentAge < 16 || params.currentAge > 65) {
        return {
          error: '请输入有效的当前年龄（16-65岁）'
        };
      }
      
      if (!params.retirementAge || params.retirementAge < 50 || params.retirementAge > 70) {
        return {
          error: '请输入有效的退休年龄（50-70岁）'
        };
      }
      
      if (params.currentAge >= params.retirementAge) {
        return {
          error: '当前年龄不能大于或等于退休年龄'
        };
      }
      
      // 计算缴费年限（如果没有提供）
      const contributionYears = params.contributionYears || (params.retirementAge - params.currentAge);
      
      // 获取地区数据
      const regionalData = await this._getRegionalData(params.region);
      const socialAverageSalary = regionalData?.social_average_salary?.['2023'] || 8000;
      
      // 计算基础养老金
      const currentSalary = params.currentSalary || 0;
      const indexedSalary = currentSalary || socialAverageSalary;
      const basicPension = (socialAverageSalary + indexedSalary) / 2 * contributionYears * 0.01;
      
      // 计算个人账户养老金
      const accountBalance = params.accountBalance || 0;
      const monthsForCalculation = this._getCalculationMonths(params.retirementAge);
      const personalAccountPension = accountBalance / monthsForCalculation;
      
      // 计算总退休金
      const monthlyPension = basicPension + personalAccountPension;
      
      // 考虑通胀影响的实际购买力
      const yearsToRetirement = params.retirementAge - params.currentAge;
      const inflationRate = params.inflationRate || 0.03;
      const realPurchasingPower = monthlyPension / Math.pow(1 + inflationRate, yearsToRetirement);
      
      return {
        monthlyPension: monthlyPension.toFixed(2),
        realPurchasingPower: realPurchasingPower.toFixed(2),
        basicPension: basicPension.toFixed(2),
        personalAccountPension: personalAccountPension.toFixed(2),
        contributionYears: contributionYears,
        socialAverageSalary: socialAverageSalary.toFixed(2),
        details: {
          indexedSalary: indexedSalary.toFixed(2),
          accountBalance: accountBalance.toFixed(2),
          monthsForCalculation: monthsForCalculation,
          yearsToRetirement: yearsToRetirement,
          inflationAdjustment: (1 / Math.pow(1 + inflationRate, yearsToRetirement)).toFixed(4)
        }
      };
    } catch (error) {
      console.error('退休金计算失败:', error);
      return {
        error: '计算失败，请检查输入参数'
      };
    }
  }

  /**
   * 获取计发月数
   * @param {number} retirementAge - 退休年龄
   * @returns {number} 计发月数
   */
  _getCalculationMonths(retirementAge) {
    // 根据退休年龄确定计发月数
    const monthsMap = {
      50: 195,
      51: 190,
      52: 185,
      53: 180,
      54: 175,
      55: 170,
      56: 164,
      57: 158,
      58: 152,
      59: 145,
      60: 139,
      61: 132,
      62: 125,
      63: 117,
      64: 109,
      65: 101
    };
    
    return monthsMap[retirementAge] || 139; // 默认60岁退休的计发月数
  }

  /**
   * 获取地区数据
   * @param {string} region - 地区代码
   * @returns {Object} 地区数据
   */
  async _getRegionalData(region) {
    try {
      const regionalData = await this.configManager.getConfig('pension_calculation/regional_parameters');
      return regionalData.data[region] || regionalData.data['beijing']; // 默认使用北京数据
    } catch (error) {
      console.error('获取地区数据失败:', error);
      // 返回默认数据
      return {
        social_average_salary: {
          '2023': 8000
        }
      };
    }
  }

  /**
   * 获取标准退休年龄
   */
  _getStandardRetirementAge(gender) {
    return gender === 'female' ? 55 : 60;
  }

  /**
   * 应用地区调整
   */
  _applyRegionalAdjustment(basePension, regionalData) {
    const adjustment = regionalData.regional_subsidies?.cost_of_living_adjustment || 1;
    const subsidy = regionalData.regional_subsidies?.elderly_subsidy || 0;
    return (basePension * (adjustment - 1)) + subsidy;
  }

  /**
   * 计算成本效益分析
   */
  _calculateCostBenefitAnalysis(params, totalPension) {
    const paymentYears = params.paymentYears || 30;
    const averageBase = params.averageIndexedSalary || params.socialAverageSalary || 10000;
    const totalContribution = averageBase * 0.28 * 12 * paymentYears; // 个人+单位
    const roi = (totalPension * 12 * 20) / totalContribution; // 假设领取20年
    const paybackPeriod = totalContribution / (totalPension * 12);

    return {
      totalContribution: Math.round(totalContribution),
      roi: Math.round(roi * 100) / 100,
      paybackPeriod: Math.round(paybackPeriod * 10) / 10
    };
  }

  /**
   * 生成警告信息
   */
  _generateWarnings(params, basicPensionResult) {
    const warnings = [];
    
    if (params.paymentYears < 15) {
      warnings.push('缴费年限不足15年，无法享受基础养老金');
    }
    
    if (params.retirementAge < 60) {
      warnings.push('提前退休将影响退休金水平');
    }
    
    if (basicPensionResult.warning) {
      warnings.push(basicPensionResult.warning);
    }

    return warnings;
  }

  /**
   * 生成建议信息
   */
  _generateSuggestions(params, totalPension) {
    const suggestions = [];
    
    if (params.paymentYears < 15) {
      suggestions.push('建议继续缴费至满15年');
    }
    
    if (params.paymentBaseType === 'minimum') {
      suggestions.push('最低基数缴费虽然负担轻，但退休金水平较低，建议根据经济能力适当提高缴费基数');
    }
    
    if (params.paymentBaseType === 'maximum') {
      suggestions.push('最高基数缴费能获得较高退休金，但要注意投入产出比');
    }
    
    if (totalPension < 3000) {
      suggestions.push('预计退休金水平较低，建议考虑商业养老保险作为补充');
    }

    return suggestions;
  }

  /**
   * 使用默认配置计算
   */
  async _calculateWithDefaults(params) {
    const regionalData = this._getDefaultRegionalData(params.region);
    
    if (!params.socialAverageSalary) {
      params.socialAverageSalary = regionalData.social_average_salary['2023'];
    }

    const basicPensionResult = this.calculateBasicPension(params);
    let personalAccountResult = { personalAccountPension: 0 };
    
    if (params.personalAccountBalance) {
      personalAccountResult = this.calculatePersonalAccountPension(params);
    }

    const totalPension = basicPensionResult.basicPension + personalAccountResult.personalAccountPension;

    return {
      totalPension: Math.round(totalPension * 100) / 100,
      basicPension: basicPensionResult.basicPension,
      personalAccountPension: personalAccountResult.personalAccountPension,
      region: params.region,
      regionalData,
      dataSource: 'cache',
      warnings: ['使用默认配置'],
      suggestions: ['建议更新配置数据以获得更准确的计算结果']
    };
  }

  /**
   * 计算平均利率
   */
  _calculateAverageInterestRate(rates) {
    if (!rates || rates.length === 0) return 0.06;
    const sum = rates.reduce((acc, rate) => acc + rate.rate, 0);
    return sum / rates.length;
  }

  /**
   * 获取策略推荐
   */
  _getStrategyRecommendation(strategies) {
    const bestROI = strategies.reduce((best, current) => 
      current.roi > best.roi ? current : best
    );
    
    return {
      recommended: bestROI.strategy,
      reason: `该策略投资回报率最高(${bestROI.roi})，回本期${bestROI.paybackPeriod}年`
    };
  }

  /**
   * 生成图表数据
   */
  _generateChartData(pensionResult, predictionResult) {
    const charts = {
      pensionBreakdown: {
        type: 'pie',
        data: [
          { name: '基础养老金', value: pensionResult.basicPension },
          { name: '个人账户养老金', value: pensionResult.personalAccountPension }
        ]
      }
    };

    if (predictionResult) {
      charts.salaryProjection = {
        type: 'line',
        data: predictionResult.salaryProjection.map(item => ({
          year: item.year,
          salary: item.salary,
          socialSalary: item.socialSalary
        }))
      };
    }

    return charts;
  }

  /**
   * 计算增长趋势
   */
  _calculateGrowthTrend(historicalData) {
    const years = Object.keys(historicalData).sort();
    const values = years.map(year => historicalData[year]);
    
    let totalGrowth = 0;
    for (let i = 1; i < values.length; i++) {
      totalGrowth += (values[i] - values[i-1]) / values[i-1];
    }
    
    return {
      averageGrowthRate: totalGrowth / (values.length - 1),
      recentGrowthRate: (values[values.length - 1] - values[values.length - 2]) / values[values.length - 2]
    };
  }

  /**
   * 预测未来趋势
   */
  _projectFutureTrends(historicalData, years) {
    const trend = this._calculateGrowthTrend(historicalData);
    const latestYear = Math.max(...Object.keys(historicalData).map(Number));
    const latestValue = historicalData[latestYear];
    
    const projections = [];
    for (let i = 1; i <= years; i++) {
      projections.push({
        year: latestYear + i,
        projectedValue: Math.round(latestValue * Math.pow(1 + trend.averageGrowthRate, i))
      });
    }
    
    return projections;
  }

  /**
   * 生成风险缓解措施
   */
  _generateRiskMitigation(riskFactors) {
    const mitigation = [];
    
    riskFactors.forEach(risk => {
      if (risk.includes('缴费年限')) {
        mitigation.push('延长缴费年限或提高缴费基数');
      }
      if (risk.includes('通胀')) {
        mitigation.push('考虑投资型养老保险产品');
      }
      if (risk.includes('政策')) {
        mitigation.push('关注政策变化，及时调整养老规划');
      }
    });
    
    return mitigation;
  }

  /**
   * 生成风险建议
   */
  _generateRiskRecommendations(riskLevel, params) {
    const recommendations = [];
    
    switch (riskLevel) {
      case 'high':
        recommendations.push('建议增加商业养老保险');
        recommendations.push('考虑延迟退休以增加养老金');
        break;
      case 'medium':
        recommendations.push('适当提高缴费基数');
        recommendations.push('关注投资理财增加养老储备');
        break;
      default:
        recommendations.push('保持当前缴费策略');
        recommendations.push('定期评估养老规划');
    }
    
    return recommendations;
  }

  /**
   * 生成综合建议
   */
  _generateComprehensiveRecommendations(pensionResult, predictionResult, strategyComparison, riskAssessment) {
    const recommendations = {
      immediate: [],
      longTerm: [],
      riskManagement: []
    };

    // 即时建议
    if (pensionResult.totalPension < 3000) {
      recommendations.immediate.push('当前退休金预期较低，建议提高缴费基数');
    }

    // 长期建议
    if (strategyComparison.recommendation) {
      recommendations.longTerm.push(`推荐采用${strategyComparison.recommendation.recommended}缴费策略`);
    }

    // 风险管理建议
    recommendations.riskManagement = riskAssessment.recommendations;

    return recommendations;
  }
}

module.exports = CalculatorPension;