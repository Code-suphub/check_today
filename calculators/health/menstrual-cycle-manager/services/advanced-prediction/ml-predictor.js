// calculators/health/menstrual-cycle-manager/services/advanced-prediction/ml-predictor.js
// 机器学习预测器

const DateUtils = require('../../utils/date-utils');

/**
 * 机器学习预测器
 * 使用多种算法进行周期预测
 */
class MLPredictor {
  
  constructor(config = {}) {
    this.config = {
      // 预测算法权重
      weights: {
        linearRegression: 0.3,
        weightedAverage: 0.4,
        seasonalAdjustment: 0.2,
        patternBased: 0.1
      },
      
      // 最小数据要求
      minDataPoints: 3,
      maxDataPoints: 50,
      
      // 权重衰减参数
      weightDecay: 0.1,
      
      // 季节性参数
      seasonalWindowMonths: 12,
      seasonalSensitivity: 0.7,
      
      // 预测参数
      predictionHorizon: 6, // 预测未来6个周期
      confidenceThreshold: 0.6,
      
      ...config
    };
    
    console.log('🤖 机器学习预测器初始化完成');
  }

  /**
   * 执行智能预测
   * @param {Array} records 历史经期记录
   * @param {Object} patterns 检测到的模式
   * @param {Object} historicalAnalysis 历史分析结果
   * @returns {Object} 预测结果
   */
  predict(records, patterns = [], historicalAnalysis = {}) {
    console.log('🔮 开始智能周期预测...');
    
    if (records.length < this.config.minDataPoints) {
      console.log('⚠️ 数据不足，无法进行预测');
      return {
        success: false,
        message: '历史数据不足，需要至少 ' + this.config.minDataPoints + ' 条记录',
        predictions: []
      };
    }

    // 数据预处理
    const processedData = this.preprocessData(records);
    
    // 检查预处理后的数据是否足够
    if (processedData.cycleLengths.length < this.config.minDataPoints) {
      console.log('⚠️ 预处理后数据不足，无法进行预测');
      return {
        success: false,
        message: '有效周期数据不足，需要至少 ' + this.config.minDataPoints + ' 个有效周期',
        predictions: []
      };
    }
    
    // 多算法预测
    const predictions = {
      linearRegression: this.linearRegressionPredict(processedData),
      weightedAverage: this.weightedAveragePredict(processedData),
      seasonalAdjustment: this.seasonalAdjustmentPredict(processedData, patterns),
      patternBased: this.patternBasedPredict(processedData, patterns)
    };
    
    // 集成预测结果
    const ensemblePredictions = this.ensemblePredictions(predictions, patterns);
    
    // 计算置信度
    const confidenceScores = this.calculateConfidence(predictions, ensemblePredictions, historicalAnalysis);
    
    // 生成最终预测
    const finalPredictions = this.generateFinalPredictions(ensemblePredictions, confidenceScores, records);
    
    console.log(`🎯 预测完成，生成 ${finalPredictions.length} 个周期预测`);
    
    return {
      success: true,
      predictions: finalPredictions,
      metadata: {
        algorithmWeights: this.config.weights,
        dataQuality: this.assessDataQuality(processedData),
        predictiveFactors: this.identifyPredictiveFactors(patterns),
        lastUpdated: new Date().toISOString()
      }
    };
  }

  /**
   * 数据预处理
   */
  preprocessData(records) {
    const sortedRecords = records
      .filter(r => r.startDate && r.duration)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .slice(-this.config.maxDataPoints); // 限制最大数据点数
    
    const processedData = {
      records: sortedRecords,
      cycleLengths: [],
      durations: [],
      dates: [],
      timeWeights: []
    };
    
    // 计算周期长度
    for (let i = 1; i < sortedRecords.length; i++) {
      const prevDate = new Date(sortedRecords[i-1].startDate);
      const currentDate = new Date(sortedRecords[i].startDate);
      const cycleLength = DateUtils.daysBetween(prevDate, currentDate);
      
      if (cycleLength >= 18 && cycleLength <= 45) { // 合理范围
        processedData.cycleLengths.push(cycleLength);
        processedData.durations.push(sortedRecords[i].duration || 5);
        processedData.dates.push(currentDate);
      }
    }
    
    // 计算时间权重（越近的数据权重越高）
    const totalRecords = processedData.cycleLengths.length;
    for (let i = 0; i < totalRecords; i++) {
      const weight = Math.exp(-this.config.weightDecay * (totalRecords - i - 1));
      processedData.timeWeights.push(weight);
    }
    
    return processedData;
  }

  /**
   * 线性回归预测
   */
  linearRegressionPredict(data) {
    if (data.cycleLengths.length < 2) {
      return { predictions: [], confidence: 0 };
    }

    const n = data.cycleLengths.length;
    const x = Array.from({length: n}, (_, i) => i);
    const y = data.cycleLengths;
    
    // 计算线性回归参数
    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
    const sumXX = x.reduce((sum, val) => sum + val * val, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // 计算R²
    const yMean = sumY / n;
    const totalSumSquares = y.reduce((sum, val) => sum + Math.pow(val - yMean, 2), 0);
    const residualSumSquares = y.reduce((sum, val, i) => {
      const predicted = slope * i + intercept;
      return sum + Math.pow(val - predicted, 2);
    }, 0);
    
    const rSquared = 1 - (residualSumSquares / totalSumSquares);
    
    // 生成预测
    const predictions = [];
    for (let i = 0; i < this.config.predictionHorizon; i++) {
      const predictedCycle = slope * (n + i) + intercept;
      predictions.push(Math.max(20, Math.min(40, Math.round(predictedCycle))));
    }
    
    return {
      predictions,
      confidence: Math.max(0, rSquared),
      slope,
      intercept,
      rSquared
    };
  }

  /**
   * 加权移动平均预测
   */
  weightedAveragePredict(data) {
    if (data.cycleLengths.length === 0) {
      return { predictions: [], confidence: 0 };
    }

    const weights = data.timeWeights;
    const values = data.cycleLengths;
    
    // 计算加权平均
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    const weightedSum = values.reduce((sum, val, i) => sum + val * weights[i], 0);
    const weightedAverage = weightedSum / totalWeight;
    
    // 计算加权方差
    const weightedVariance = values.reduce((sum, val, i) => {
      return sum + weights[i] * Math.pow(val - weightedAverage, 2);
    }, 0) / totalWeight;
    
    // 生成预测（考虑趋势调整）
    const recentTrend = this.calculateRecentTrend(data.cycleLengths.slice(-3));
    const predictions = [];
    
    for (let i = 0; i < this.config.predictionHorizon; i++) {
      let prediction = weightedAverage + recentTrend * (i + 1) * 0.5;
      prediction = Math.max(20, Math.min(40, Math.round(prediction)));
      predictions.push(prediction);
    }
    
    const confidence = Math.max(0, 1 - Math.sqrt(weightedVariance) / weightedAverage);
    
    return {
      predictions,
      confidence,
      weightedAverage,
      weightedVariance,
      recentTrend
    };
  }

  /**
   * 季节性调整预测
   */
  seasonalAdjustmentPredict(data, patterns) {
    if (data.cycleLengths.length < 4) {
      return { predictions: [], confidence: 0 };
    }

    // 查找季节性模式
    const seasonalPattern = patterns.find(p => p.type === 'seasonal');
    
    if (!seasonalPattern || !seasonalPattern.details) {
      // 无季节性，回退到简单平均
      const average = data.cycleLengths.reduce((sum, val) => sum + val, 0) / data.cycleLengths.length;
      const predictions = Array(this.config.predictionHorizon).fill(Math.round(average));
      return { predictions, confidence: 0.3, hasSeasonality: false };
    }
    
    // 基于季节性调整预测
    const baseAverage = data.cycleLengths.reduce((sum, val) => sum + val, 0) / data.cycleLengths.length;
    const monthlyAdjustments = seasonalPattern.details.monthlyAverages || {};
    
    const predictions = [];
    const lastDate = data.dates[data.dates.length - 1] || new Date();
    
    for (let i = 0; i < this.config.predictionHorizon; i++) {
      const futureDate = new Date(lastDate);
      futureDate.setMonth(futureDate.getMonth() + i);
      const month = futureDate.getMonth() + 1;
      
      const seasonalAdjustment = monthlyAdjustments[month] 
        ? (monthlyAdjustments[month] - baseAverage) * this.config.seasonalSensitivity
        : 0;
      
      const prediction = Math.round(baseAverage + seasonalAdjustment);
      predictions.push(Math.max(20, Math.min(40, prediction)));
    }
    
    return {
      predictions,
      confidence: seasonalPattern.confidence * 0.8,
      baseAverage,
      monthlyAdjustments,
      hasSeasonality: true
    };
  }

  /**
   * 基于模式的预测
   */
  patternBasedPredict(data, patterns) {
    if (data.cycleLengths.length < 3) {
      return { predictions: [], confidence: 0 };
    }

    // 查找重复模式
    const cyclicPattern = patterns.find(p => p.type === 'cyclic_repetition');
    
    if (cyclicPattern && cyclicPattern.details.pattern) {
      const pattern = cyclicPattern.details.pattern;
      const patternLength = pattern.length;
      
      // 确定当前在模式中的位置
      const currentPosition = data.cycleLengths.length % patternLength;
      
      const predictions = [];
      for (let i = 0; i < this.config.predictionHorizon; i++) {
        const patternIndex = (currentPosition + i) % patternLength;
        predictions.push(pattern[patternIndex]);
      }
      
      return {
        predictions,
        confidence: cyclicPattern.confidence,
        pattern,
        currentPosition,
        isRepeating: true
      };
    }
    
    // 查找稳定期模式
    const stabilityPattern = patterns.find(p => p.type === 'stability_period');
    
    if (stabilityPattern && stabilityPattern.details.longestPeriod) {
      const stableValue = Math.round(stabilityPattern.details.longestPeriod.avgCycle);
      const predictions = Array(this.config.predictionHorizon).fill(stableValue);
      
      return {
        predictions,
        confidence: stabilityPattern.confidence * 0.7,
        stableValue,
        isStable: true
      };
    }
    
    // 基于趋势模式
    const trendPattern = patterns.find(p => p.type.includes('trend'));
    
    if (trendPattern && trendPattern.details.slope) {
      const lastValue = data.cycleLengths[data.cycleLengths.length - 1];
      const slope = trendPattern.details.slope;
      
      const predictions = [];
      for (let i = 0; i < this.config.predictionHorizon; i++) {
        const prediction = Math.round(lastValue + slope * (i + 1));
        predictions.push(Math.max(20, Math.min(40, prediction)));
      }
      
      return {
        predictions,
        confidence: trendPattern.confidence * 0.6,
        slope,
        lastValue,
        hasTrend: true
      };
    }
    
    // 无明显模式，使用最近几次的平均值
    const recentValues = data.cycleLengths.slice(-3);
    const average = recentValues.reduce((sum, val) => sum + val, 0) / recentValues.length;
    const predictions = Array(this.config.predictionHorizon).fill(Math.round(average));
    
    return {
      predictions,
      confidence: 0.4,
      average,
      isDefault: true
    };
  }

  /**
   * 集成多算法预测结果
   */
  ensemblePredictions(predictions, patterns) {
    const ensemble = [];
    
    for (let i = 0; i < this.config.predictionHorizon; i++) {
      let weightedSum = 0;
      let totalWeight = 0;
      
      Object.keys(predictions).forEach(algorithmName => {
        const algorithmResult = predictions[algorithmName];
        if (algorithmResult.predictions && algorithmResult.predictions[i]) {
          const baseWeight = this.config.weights[algorithmName] || 0;
          const confidenceWeight = algorithmResult.confidence || 0.5;
          const finalWeight = baseWeight * (0.5 + confidenceWeight * 0.5);
          
          weightedSum += algorithmResult.predictions[i] * finalWeight;
          totalWeight += finalWeight;
        }
      });
      
      const ensembleValue = totalWeight > 0 
        ? Math.round(weightedSum / totalWeight)
        : this.getDefaultPrediction(i);
      
      ensemble.push(Math.max(20, Math.min(40, ensembleValue)));
    }
    
    return ensemble;
  }

  /**
   * 计算预测置信度
   */
  calculateConfidence(predictions, ensemblePredictions, historicalAnalysis) {
    const confidenceScores = [];
    
    for (let i = 0; i < ensemblePredictions.length; i++) {
      // 算法一致性得分
      const algorithmValues = Object.values(predictions)
        .map(p => p.predictions && p.predictions[i])
        .filter(v => v !== undefined);
      
      const consistency = this.calculateConsistency(algorithmValues);
      
      // 算法置信度得分
      const algorithmConfidences = Object.values(predictions)
        .map(p => p.confidence || 0);
      
      const avgAlgorithmConfidence = algorithmConfidences.reduce((sum, c) => sum + c, 0) / algorithmConfidences.length;
      
      // 数据质量得分
      const dataQuality = historicalAnalysis.dataQuality || 0.7;
      
      // 时间衰减（越远的预测置信度越低）
      const timeDecay = Math.exp(-0.1 * i);
      
      // 综合置信度
      const confidence = (consistency * 0.3 + avgAlgorithmConfidence * 0.4 + dataQuality * 0.3) * timeDecay;
      
      confidenceScores.push(Math.max(0, Math.min(1, confidence)));
    }
    
    return confidenceScores;
  }

  /**
   * 生成最终预测结果
   */
  generateFinalPredictions(ensemblePredictions, confidenceScores, originalRecords) {
    const lastRecord = originalRecords[originalRecords.length - 1];
    const lastDate = new Date(lastRecord.startDate);
    
    const finalPredictions = [];
    let currentDate = new Date(lastDate);
    
    for (let i = 0; i < ensemblePredictions.length; i++) {
      // 计算下一个经期开始日期
      currentDate = new Date(currentDate.getTime() + ensemblePredictions[i] * 24 * 60 * 60 * 1000);
      
      const prediction = {
        id: `ml_prediction_${i + 1}`,
        cycleNumber: i + 1,
        startDate: currentDate.toISOString().split('T')[0],
        endDate: new Date(currentDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        cycleLength: ensemblePredictions[i],
        duration: 5, // 默认持续时间
        confidence: confidenceScores[i],
        isPredicted: true,
        algorithm: 'ensemble_ml',
        metadata: {
          algorithmContributions: this.getAlgorithmContributions(i),
          riskFactors: this.identifyRiskFactors(confidenceScores[i]),
          recommendedActions: this.getRecommendations(confidenceScores[i])
        }
      };
      
      finalPredictions.push(prediction);
    }
    
    return finalPredictions;
  }

  // ================ 辅助方法 ================

  /**
   * 计算最近趋势
   */
  calculateRecentTrend(recentValues) {
    if (recentValues.length < 2) return 0;
    
    const n = recentValues.length;
    const x = Array.from({length: n}, (_, i) => i);
    const y = recentValues;
    
    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
    const sumXX = x.reduce((sum, val) => sum + val * val, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return isNaN(slope) ? 0 : slope;
  }

  /**
   * 计算一致性
   */
  calculateConsistency(values) {
    if (values.length < 2) return 0.5;
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const standardDeviation = Math.sqrt(variance);
    
    // 一致性 = 1 - (标准差 / 均值)
    return Math.max(0, 1 - standardDeviation / mean);
  }

  /**
   * 获取默认预测值
   */
  getDefaultPrediction(index) {
    return 28; // 默认28天周期
  }

  /**
   * 评估数据质量
   */
  assessDataQuality(data) {
    if (data.cycleLengths.length === 0) return 0;
    
    // 数据完整性
    const completeness = Math.min(1, data.cycleLengths.length / 12);
    
    // 数据一致性
    const mean = data.cycleLengths.reduce((sum, val) => sum + val, 0) / data.cycleLengths.length;
    const variance = data.cycleLengths.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.cycleLengths.length;
    const consistency = Math.max(0, 1 - Math.sqrt(variance) / mean);
    
    // 时间跨度
    const timeSpan = data.dates.length > 1 
      ? DateUtils.daysBetween(data.dates[0], data.dates[data.dates.length - 1]) / 365
      : 0;
    const timeSpanScore = Math.min(1, timeSpan / 2); // 2年为满分
    
    return (completeness * 0.4 + consistency * 0.4 + timeSpanScore * 0.2);
  }

  /**
   * 识别预测因子
   */
  identifyPredictiveFactors(patterns) {
    const factors = [];
    
    patterns.forEach(pattern => {
      switch(pattern.type) {
        case 'cyclic_repetition':
          factors.push('重复模式');
          break;
        case 'seasonal':
          factors.push('季节性变化');
          break;
        case 'long_term_cycle_trend':
          factors.push('长期趋势');
          break;
        case 'stability_period':
          factors.push('稳定期');
          break;
      }
    });
    
    return factors.length > 0 ? factors : ['基础统计'];
  }

  /**
   * 获取算法贡献度
   */
  getAlgorithmContributions(predictionIndex) {
    // 简化实现，返回配置的权重
    return this.config.weights;
  }

  /**
   * 识别风险因素
   */
  identifyRiskFactors(confidence) {
    const factors = [];
    
    if (confidence < 0.5) {
      factors.push('数据不足');
      factors.push('模式不明确');
    }
    
    if (confidence < 0.7) {
      factors.push('周期不规律');
    }
    
    return factors;
  }

  /**
   * 获取建议
   */
  getRecommendations(confidence) {
    const recommendations = [];
    
    if (confidence < 0.6) {
      recommendations.push('建议记录更多经期数据以提高预测准确性');
    }
    
    if (confidence >= 0.8) {
      recommendations.push('预测可信度较高，可作为参考');
    }
    
    recommendations.push('如有异常情况请及时记录');
    
    return recommendations;
  }
}

module.exports = MLPredictor;