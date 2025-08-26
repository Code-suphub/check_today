/**
 * 金融算法计算引擎
 * 实现专业的金融计算模型
 */

/**
 * 数学工具函数
 */
class MathUtils {
  /**
   * 正态分布累积分布函数
   */
  static normalCDF(x) {
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x) / Math.sqrt(2);

    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

    return 0.5 * (1.0 + sign * y);
  }

  /**
   * 正态分布概率密度函数
   */
  static normalPDF(x) {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  }

  /**
   * 黑色-舒尔斯期权定价辅助函数d1
   */
  static blackScholesD1(S, K, T, r, sigma) {
    return (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  }

  /**
   * 黑色-舒尔斯期权定价辅助函数d2
   */
  static blackScholesD2(S, K, T, r, sigma) {
    return this.blackScholesD1(S, K, T, r, sigma) - sigma * Math.sqrt(T);
  }

  /**
   * 蒙特卡洛随机数生成器
   */
  static normalRandom() {
    let u = 0, v = 0;
    while(u === 0) u = Math.random(); // Converting [0,1) to (0,1)
    while(v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }
}

/**
 * DCF估值模型
 */
class DCFValuation {
  /**
   * 三阶段DCF模型
   * @param {Object} params 参数对象
   * @param {number} params.currentPrice 当前价格
   * @param {number} params.fcf0 初始自由现金流
   * @param {number} params.growthRate1 第一阶段增长率
   * @param {number} params.growthRate2 第二阶段增长率
   * @param {number} params.terminalGrowthRate 永续增长率
   * @param {number} params.discountRate 折现率
   * @param {number} params.stage1Years 第一阶段年数
   * @param {number} params.stage2Years 第二阶段年数
   */
  static threeStageModel(params) {
    const {
      currentPrice,
      fcf0 = currentPrice * 0.1, // 假设FCF为价格的10%
      growthRate1 = 0.15,
      growthRate2 = 0.08,
      terminalGrowthRate = 0.03,
      discountRate = 0.10,
      stage1Years = 5,
      stage2Years = 5
    } = params;

    let presentValue = 0;
    let fcf = fcf0;

    // 第一阶段：高增长期
    for (let year = 1; year <= stage1Years; year++) {
      fcf *= (1 + growthRate1);
      presentValue += fcf / Math.pow(1 + discountRate, year);
    }

    // 第二阶段：过渡期
    for (let year = stage1Years + 1; year <= stage1Years + stage2Years; year++) {
      fcf *= (1 + growthRate2);
      presentValue += fcf / Math.pow(1 + discountRate, year);
    }

    // 第三阶段：永续期终值
    const terminalFCF = fcf * (1 + terminalGrowthRate);
    const terminalValue = terminalFCF / (discountRate - terminalGrowthRate);
    const presentTerminalValue = terminalValue / Math.pow(1 + discountRate, stage1Years + stage2Years);
    
    presentValue += presentTerminalValue;

    return {
      intrinsicValue: presentValue,
      currentPrice,
      upside: ((presentValue - currentPrice) / currentPrice) * 100,
      stage1PV: presentValue * 0.4, // 大致比例
      stage2PV: presentValue * 0.3,
      terminalPV: presentTerminalValue,
      discountRate,
      impliedReturn: ((presentValue / currentPrice) - 1) * 100
    };
  }

  /**
   * 敏感性分析
   */
  static sensitivityAnalysis(baseParams) {
    const results = {};
    const variations = [-0.02, -0.01, 0, 0.01, 0.02];

    // 折现率敏感性
    results.discountRateSensitivity = variations.map(variation => {
      const params = { ...baseParams, discountRate: baseParams.discountRate + variation };
      const result = this.threeStageModel(params);
      return {
        discountRate: params.discountRate,
        intrinsicValue: result.intrinsicValue,
        upside: result.upside
      };
    });

    // 增长率敏感性
    results.growthRateSensitivity = variations.map(variation => {
      const params = { ...baseParams, growthRate1: baseParams.growthRate1 + variation };
      const result = this.threeStageModel(params);
      return {
        growthRate: params.growthRate1,
        intrinsicValue: result.intrinsicValue,
        upside: result.upside
      };
    });

    return results;
  }
}

/**
 * Black-Scholes期权定价模型
 */
class OptionsValuation {
  /**
   * Black-Scholes期权定价
   * @param {Object} params 参数对象
   * @param {number} params.S 标的资产当前价格
   * @param {number} params.K 行权价格
   * @param {number} params.T 到期时间（年）
   * @param {number} params.r 无风险利率
   * @param {number} params.sigma 波动率
   * @param {string} params.optionType 期权类型 'call' 或 'put'
   */
  static blackScholes(params) {
    const { S, K, T, r, sigma, optionType = 'call' } = params;

    if (T <= 0) {
      // 到期时的内在价值
      if (optionType === 'call') {
        return { price: Math.max(S - K, 0), delta: S > K ? 1 : 0 };
      } else {
        return { price: Math.max(K - S, 0), delta: S < K ? -1 : 0 };
      }
    }

    const d1 = MathUtils.blackScholesD1(S, K, T, r, sigma);
    const d2 = MathUtils.blackScholesD2(S, K, T, r, sigma);

    const Nd1 = MathUtils.normalCDF(d1);
    const Nd2 = MathUtils.normalCDF(d2);
    const NnegD1 = MathUtils.normalCDF(-d1);
    const NnegD2 = MathUtils.normalCDF(-d2);

    let price, delta, gamma, theta, vega, rho;

    if (optionType === 'call') {
      price = S * Nd1 - K * Math.exp(-r * T) * Nd2;
      delta = Nd1;
      rho = K * T * Math.exp(-r * T) * Nd2;
    } else {
      price = K * Math.exp(-r * T) * NnegD2 - S * NnegD1;
      delta = -NnegD1;
      rho = -K * T * Math.exp(-r * T) * NnegD2;
    }

    // Greek计算
    gamma = MathUtils.normalPDF(d1) / (S * sigma * Math.sqrt(T));
    theta = (optionType === 'call') 
      ? -(S * MathUtils.normalPDF(d1) * sigma) / (2 * Math.sqrt(T)) - r * K * Math.exp(-r * T) * Nd2
      : -(S * MathUtils.normalPDF(d1) * sigma) / (2 * Math.sqrt(T)) + r * K * Math.exp(-r * T) * NnegD2;
    theta /= 365; // 转换为每日theta
    vega = S * Math.sqrt(T) * MathUtils.normalPDF(d1) / 100; // 波动率变化1%的影响

    return {
      price: Math.max(price, 0),
      delta: delta,
      gamma: gamma,
      theta: theta,
      vega: vega,
      rho: rho / 100, // 利率变化1%的影响
      impliedVolatility: sigma * 100
    };
  }

  /**
   * 隐含波动率计算（牛顿法）
   */
  static impliedVolatility(params) {
    const { S, K, T, r, marketPrice, optionType = 'call' } = params;
    let sigma = 0.2; // 初始猜测值
    const tolerance = 1e-6;
    const maxIterations = 100;

    for (let i = 0; i < maxIterations; i++) {
      const result = this.blackScholes({ S, K, T, r, sigma, optionType });
      const price = result.price;
      const vega = result.vega;

      const diff = price - marketPrice;
      if (Math.abs(diff) < tolerance) {
        return sigma * 100; // 转换为百分比
      }

      sigma = sigma - diff / (vega * 100); // 牛顿法迭代
      sigma = Math.max(0.01, Math.min(5, sigma)); // 限制范围
    }

    return sigma * 100;
  }
}

/**
 * VaR风险计算
 */
class RiskCalculation {
  /**
   * 历史法VaR计算
   * @param {Array} returns 历史收益率数组
   * @param {number} confidenceLevel 置信水平 (如0.95)
   * @param {number} portfolioValue 投资组合价值
   */
  static historicalVaR(returns, confidenceLevel = 0.95, portfolioValue = 100000) {
    if (returns.length === 0) return { var: 0, cvar: 0 };

    const sortedReturns = [...returns].sort((a, b) => a - b);
    const index = Math.floor((1 - confidenceLevel) * sortedReturns.length);
    const var95 = -sortedReturns[index] * portfolioValue;

    // CVaR计算（期望短缺）
    const tailReturns = sortedReturns.slice(0, index + 1);
    const cvar = tailReturns.length > 0 
      ? -tailReturns.reduce((sum, ret) => sum + ret, 0) / tailReturns.length * portfolioValue
      : 0;

    return {
      var: var95,
      cvar: cvar,
      confidenceLevel: confidenceLevel * 100,
      portfolioValue: portfolioValue
    };
  }

  /**
   * 蒙特卡洛VaR计算
   * @param {number} mu 期望收益率
   * @param {number} sigma 波动率
   * @param {number} days 时间长度（天）
   * @param {number} simulations 模拟次数
   * @param {number} portfolioValue 投资组合价值
   * @param {number} confidenceLevel 置信水平
   */
  static monteCarloVaR(mu, sigma, days = 1, simulations = 10000, portfolioValue = 100000, confidenceLevel = 0.95) {
    const dt = days / 252; // 转换为年
    const drift = (mu - 0.5 * sigma * sigma) * dt;
    const diffusion = sigma * Math.sqrt(dt);

    const finalValues = [];
    for (let i = 0; i < simulations; i++) {
      const randomShock = MathUtils.normalRandom();
      const return_ = drift + diffusion * randomShock;
      const finalValue = portfolioValue * Math.exp(return_);
      finalValues.push(finalValue);
    }

    finalValues.sort((a, b) => a - b);
    const index = Math.floor((1 - confidenceLevel) * simulations);
    const var95 = portfolioValue - finalValues[index];

    // CVaR计算
    const tailValues = finalValues.slice(0, index + 1);
    const cvar = portfolioValue - tailValues.reduce((sum, val) => sum + val, 0) / tailValues.length;

    return {
      var: var95,
      cvar: cvar,
      confidenceLevel: confidenceLevel * 100,
      portfolioValue: portfolioValue,
      simulations: simulations
    };
  }

  /**
   * 参数法VaR计算
   */
  static parametricVaR(mu, sigma, portfolioValue = 100000, confidenceLevel = 0.95, days = 1) {
    const z = {
      0.90: 1.282,
      0.95: 1.645,
      0.99: 2.326
    }[confidenceLevel] || 1.645;

    const adjustedSigma = sigma * Math.sqrt(days / 252);
    const adjustedMu = mu * days / 252;
    
    const var95 = portfolioValue * (z * adjustedSigma - adjustedMu);

    return {
      var: var95,
      confidenceLevel: confidenceLevel * 100,
      portfolioValue: portfolioValue,
      zScore: z
    };
  }
}

/**
 * 组合优化算法
 */
class PortfolioOptimization {
  /**
   * 马科维茨均值方差优化
   * @param {Array} expectedReturns 期望收益率数组
   * @param {Array} covarianceMatrix 协方差矩阵
   * @param {number} riskTolerance 风险容忍度
   */
  static meanVarianceOptimization(expectedReturns, covarianceMatrix, riskTolerance = 0.5) {
    const n = expectedReturns.length;
    
    // 简化的均值方差优化（实际应使用二次规划）
    const weights = new Array(n).fill(1 / n); // 等权重起始
    
    // 计算组合收益和风险
    const portfolioReturn = weights.reduce((sum, w, i) => sum + w * expectedReturns[i], 0);
    
    let portfolioVariance = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        portfolioVariance += weights[i] * weights[j] * covarianceMatrix[i][j];
      }
    }
    
    const portfolioRisk = Math.sqrt(portfolioVariance);
    const sharpeRatio = portfolioReturn / portfolioRisk;

    return {
      weights: weights,
      expectedReturn: portfolioReturn * 100,
      risk: portfolioRisk * 100,
      sharpeRatio: sharpeRatio,
      riskTolerance: riskTolerance
    };
  }

  /**
   * 风险平价组合
   * @param {Array} volatilities 各资产波动率
   */
  static riskParityPortfolio(volatilities) {
    const n = volatilities.length;
    const invVolatilities = volatilities.map(vol => 1 / vol);
    const sumInvVol = invVolatilities.reduce((sum, invVol) => sum + invVol, 0);
    const weights = invVolatilities.map(invVol => invVol / sumInvVol);

    return {
      weights: weights,
      method: 'Risk Parity',
      riskContribution: weights.map(() => 1 / n)
    };
  }
}

/**
 * 加密货币专用算法
 */
class CryptoAlgorithms {
  /**
   * 质押收益计算
   * @param {Object} params 参数对象
   * @param {number} params.stakingAmount 质押金额
   * @param {number} params.stakingAPR 质押年利率
   * @param {number} params.stakingPeriod 质押期间（天）
   * @param {number} params.compoundFrequency 复利频率（次/年）
   */
  static stakingRewards(params) {
    const { stakingAmount, stakingAPR, stakingPeriod, compoundFrequency = 365 } = params;
    
    const r = stakingAPR / 100;
    const t = stakingPeriod / 365;
    const n = compoundFrequency;
    
    const finalAmount = stakingAmount * Math.pow(1 + r / n, n * t);
    const totalRewards = finalAmount - stakingAmount;
    const dailyRewards = totalRewards / stakingPeriod;

    return {
      initialAmount: stakingAmount,
      finalAmount: finalAmount,
      totalRewards: totalRewards,
      dailyRewards: dailyRewards,
      effectiveAPR: ((finalAmount / stakingAmount) - 1) / t * 100,
      stakingPeriod: stakingPeriod
    };
  }

  /**
   * 资金费率套利计算
   * @param {Object} params 参数对象
   * @param {number} params.notionalAmount 名义金额
   * @param {number} params.fundingRate 资金费率
   * @param {number} params.periods 期数
   */
  static fundingRateArbitrage(params) {
    const { notionalAmount, fundingRate, periods = 365 } = params;
    
    const dailyFunding = notionalAmount * (fundingRate / 100) / periods;
    const annualFunding = dailyFunding * 365;
    const roi = (annualFunding / notionalAmount) * 100;

    return {
      notionalAmount: notionalAmount,
      dailyFunding: dailyFunding,
      annualFunding: annualFunding,
      roi: roi,
      fundingRate: fundingRate
    };
  }

  /**
   * DeFi收益farming计算
   * @param {Object} params 参数对象
   * @param {number} params.liquidityAmount 流动性金额
   * @param {number} params.tradingFees 交易手续费APR
   * @param {number} params.rewardTokenAPR 奖励代币APR
   * @param {number} params.impermanentLoss 无常损失率
   */
  static defiYieldFarming(params) {
    const { liquidityAmount, tradingFees = 0, rewardTokenAPR = 0, impermanentLoss = 0 } = params;
    
    const totalAPR = tradingFees + rewardTokenAPR;
    const netAPR = totalAPR - impermanentLoss;
    
    const annualYield = liquidityAmount * (netAPR / 100);
    const dailyYield = annualYield / 365;

    return {
      liquidityAmount: liquidityAmount,
      tradingFeesAPR: tradingFees,
      rewardTokenAPR: rewardTokenAPR,
      totalAPR: totalAPR,
      impermanentLoss: impermanentLoss,
      netAPR: netAPR,
      annualYield: annualYield,
      dailyYield: dailyYield
    };
  }
}

/**
 * 主计算引擎
 */
class FinancialAlgorithms {
  /**
   * 根据资产和参数执行计算
   * @param {Object} asset 资产对象
   * @param {Object} formData 表单数据
   */
  static async calculateInvestment(asset, formData) {
    try {
      const algorithms = asset.algorithms || ['simple_return'];
      const results = {};

      // 基础参数解析
      const investmentAmount = parseFloat(formData.investmentAmount) || 10000;
      const timeHorizon = parseInt(formData.timeHorizon) || 5;
      const expectedReturn = parseFloat(formData.expectedReturn) || parseFloat(asset.expectedReturn.replace('%', ''));

      // 根据资产类型选择主要算法
      if (algorithms.includes('dcf_valuation') && asset.category === 'equity') {
        results.main = this.calculateDCF(asset, formData);
      } else if (algorithms.includes('black_scholes') && asset.category === 'derivatives') {
        results.main = this.calculateOptions(asset, formData);
      } else if (algorithms.includes('staking_rewards') && asset.tags.includes('质押')) {
        results.main = this.calculateStaking(asset, formData);
      } else {
        results.main = this.calculateSimpleReturn(asset, formData);
      }

      // 风险分析
      if (algorithms.includes('var_calculation')) {
        results.risk = this.calculateRisk(asset, formData);
      }

      // 敏感性分析
      results.sensitivity = this.calculateSensitivity(asset, formData);

      // 投资建议
      results.advice = this.generateAdvice(asset, formData, results);

      return this.formatResults(results, asset);

    } catch (error) {
      console.error('计算失败:', error);
      throw new Error('计算过程中发生错误，请检查输入参数');
    }
  }

  /**
   * DCF估值计算
   */
  static calculateDCF(asset, formData) {
    const currentPrice = parseFloat(formData.currentPrice) || 100;
    const growthRate = parseFloat(formData.growthRate) || 0.15;
    const discountRate = parseFloat(formData.discountRate) || 0.10;

    const dcfResult = DCFValuation.threeStageModel({
      currentPrice,
      growthRate1: growthRate,
      discountRate
    });

    return {
      type: 'DCF估值',
      value: dcfResult.intrinsicValue,
      upside: dcfResult.upside,
      details: dcfResult
    };
  }

  /**
   * 期权定价计算
   */
  static calculateOptions(asset, formData) {
    const S = parseFloat(formData.currentPrice) || 100;
    const K = parseFloat(formData.strikePrice) || 100;
    const T = parseFloat(formData.timeToExpiry) / 365 || 0.25;
    const r = parseFloat(formData.riskFreeRate) / 100 || 0.05;
    const sigma = parseFloat(formData.volatility) / 100 || 0.25;

    const optionsResult = OptionsValuation.blackScholes({
      S, K, T, r, sigma,
      optionType: formData.optionType || 'call'
    });

    return {
      type: 'Black-Scholes期权定价',
      value: optionsResult.price,
      details: optionsResult
    };
  }

  /**
   * 质押收益计算
   */
  static calculateStaking(asset, formData) {
    const stakingAmount = parseFloat(formData.investmentAmount) || 10000;
    const stakingAPR = parseFloat(formData.stakingAPR) || 5;
    const stakingPeriod = parseInt(formData.timeHorizon) * 365 || 365;

    const stakingResult = CryptoAlgorithms.stakingRewards({
      stakingAmount,
      stakingAPR,
      stakingPeriod
    });

    return {
      type: '质押收益',
      value: stakingResult.totalRewards,
      details: stakingResult
    };
  }

  /**
   * 简单收益计算
   */
  static calculateSimpleReturn(asset, formData) {
    const principal = parseFloat(formData.investmentAmount) || 10000;
    const rate = parseFloat(formData.expectedReturn || asset.expectedReturn.replace('%', '')) / 100;
    const years = parseInt(formData.timeHorizon) || 5;

    const finalValue = principal * Math.pow(1 + rate, years);
    const totalReturn = finalValue - principal;

    return {
      type: '复利计算',
      value: totalReturn,
      finalValue: finalValue,
      details: {
        principal,
        rate: rate * 100,
        years,
        totalReturn,
        annualizedReturn: rate * 100
      }
    };
  }

  /**
   * 风险计算
   */
  static calculateRisk(asset, formData) {
    const portfolioValue = parseFloat(formData.investmentAmount) || 10000;
    const volatility = parseFloat(formData.volatility) / 100 || 0.2;
    const expectedReturn = parseFloat(formData.expectedReturn || asset.expectedReturn.replace('%', '')) / 100;

    const varResult = RiskCalculation.parametricVaR(
      expectedReturn, volatility, portfolioValue, 0.95, 1
    );

    return {
      var95: varResult.var,
      maxLoss: varResult.var,
      confidenceLevel: 95,
      volatility: volatility * 100
    };
  }

  /**
   * 敏感性分析
   */
  static calculateSensitivity(asset, formData) {
    // 简化的敏感性分析
    const baseReturn = parseFloat(formData.expectedReturn || asset.expectedReturn.replace('%', ''));
    const scenarios = [
      { name: '悲观', returnAdjustment: -0.5 },
      { name: '基准', returnAdjustment: 0 },
      { name: '乐观', returnAdjustment: 0.5 }
    ];

    return scenarios.map(scenario => ({
      scenario: scenario.name,
      expectedReturn: baseReturn + scenario.returnAdjustment,
      finalValue: this.calculateSimpleReturn(asset, {
        ...formData,
        expectedReturn: baseReturn + scenario.returnAdjustment
      }).finalValue
    }));
  }

  /**
   * 生成投资建议
   */
  static generateAdvice(asset, formData, results) {
    const advice = [];
    const riskLevel = asset.risk;
    const liquidity = asset.liquidity;

    // 基于风险等级的建议
    if (riskLevel === 'R5') {
      advice.push('该产品属于极高风险投资，建议仅投入可承受全部损失的资金');
    } else if (riskLevel === 'R4') {
      advice.push('该产品风险较高，建议进行分散投资');
    }

    // 基于流动性的建议
    if (liquidity === '极低') {
      advice.push('该产品流动性较差，请确保资金在投资期内不需要使用');
    }

    // 基于产品特性的建议
    if (asset.tags.includes('杠杆')) {
      advice.push('杠杆产品可能放大收益和损失，请谨慎使用止损策略');
    }

    if (asset.category === 'crypto') {
      advice.push('加密资产波动性较大，建议分批建仓，降低时机风险');
    }

    return advice;
  }

  /**
   * 格式化结果
   */
  static formatResults(results, asset) {
    const main = results.main;
    
    return {
      main: {
        label: main.type,
        value: main.value.toFixed(2),
        unit: '元'
      },
      details: [
        { label: '投资产品', value: asset.name },
        { label: '产品代码', value: asset.code },
        { label: '风险等级', value: asset.risk },
        { label: '预期收益', value: asset.expectedReturn },
        { label: '产品流动性', value: asset.liquidity },
        ...(main.details ? Object.entries(main.details).map(([key, value]) => ({
          label: this.translateKey(key),
          value: typeof value === 'number' ? value.toFixed(2) : value,
          unit: this.getUnit(key)
        })) : [])
      ],
      explanation: `基于${main.type}计算，${asset.name}的分析结果显示${main.value > 0 ? '正收益' : '负收益'}。`,
      tips: results.advice || [
        '投资有风险，入市需谨慎',
        '建议根据个人风险承受能力进行投资',
        '定期审查投资组合，适时调整策略'
      ],
      sensitivity: results.sensitivity,
      risk: results.risk
    };
  }

  /**
   * 翻译键名
   */
  static translateKey(key) {
    const translations = {
      principal: '本金',
      rate: '收益率',
      years: '投资年限',
      totalReturn: '总收益',
      finalValue: '最终价值',
      annualizedReturn: '年化收益率',
      intrinsicValue: '内在价值',
      upside: '上涨空间',
      delta: 'Delta',
      gamma: 'Gamma',
      theta: 'Theta',
      vega: 'Vega',
      price: '期权价格'
    };
    return translations[key] || key;
  }

  /**
   * 获取单位
   */
  static getUnit(key) {
    const units = {
      principal: '元',
      totalReturn: '元',
      finalValue: '元',
      intrinsicValue: '元',
      rate: '%',
      annualizedReturn: '%',
      upside: '%'
    };
    return units[key] || '';
  }

  /**
   * VaR (Value at Risk) 风险价值计算
   */
  static var(params) {
    try {
      const { portfolioValue, confidenceLevel, volatility, timeRange } = params;
      
      // 参数验证
      if (!portfolioValue || portfolioValue <= 0) {
        throw new Error('组合价值必须大于0');
      }
      if (!volatility || volatility <= 0) {
        throw new Error('波动率必须大于0');
      }
      
      // 转换参数
      const portfolio = parseFloat(portfolioValue);
      const vol = parseFloat(volatility) / 100; // 转换为小数
      
      // 获取置信水平对应的Z值
      const confidenceLevels = {
        '90%': 1.282,
        '95%': 1.645,
        '99%': 2.326
      };
      
      const zScore = confidenceLevels[confidenceLevel] || 1.645;
      
      // 获取时间范围（转换为年）
      const timeRanges = {
        '1天': 1/365,
        '5天': 5/365,
        '10天': 10/365,
        '30天': 30/365
      };
      
      const timeInYears = timeRanges[timeRange] || 1/365;
      
      // VaR计算
      const dailyVol = vol * Math.sqrt(timeInYears);
      const var95 = portfolio * zScore * dailyVol;
      
      // CVaR (Conditional VaR) 计算
      const cVar = portfolio * dailyVol * (MathUtils.normalPDF(zScore) / (1 - MathUtils.normalCDF(zScore)));
      
      // 风险等级评估
      const riskRatio = var95 / portfolio;
      let riskLevel;
      if (riskRatio < 0.02) {
        riskLevel = '低风险';
      } else if (riskRatio < 0.05) {
        riskLevel = '中等风险';
      } else if (riskRatio < 0.10) {
        riskLevel = '高风险';
      } else {
        riskLevel = '极高风险';
      }
      
      return {
        success: true,
        method: 'VaR风险价值计算',
        mainValue: `¥${var95.toFixed(2)}`,
        estimatedValue: `¥${var95.toFixed(2)}`,
        confidenceInterval: `¥${(var95 * 0.8).toFixed(2)} ~ ¥${(var95 * 1.2).toFixed(2)}`,
        riskLevel: riskLevel,
        recommendation: `在${confidenceLevel}置信水平下，${timeRange}内最大可能损失为¥${var95.toFixed(2)}`,
        details: [
          { label: 'VaR值', value: `¥${var95.toFixed(2)}` },
          { label: 'CVaR值', value: `¥${cVar.toFixed(2)}` },
          { label: '风险比率', value: `${(riskRatio * 100).toFixed(2)}%` },
          { label: '置信水平', value: confidenceLevel },
          { label: '时间范围', value: timeRange },
          { label: '波动率', value: `${volatility}%` }
        ],
        timestamp: new Date().toLocaleString()
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = FinancialAlgorithms;