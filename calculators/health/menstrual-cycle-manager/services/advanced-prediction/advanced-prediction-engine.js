// calculators/health/menstrual-cycle-manager/services/advanced-prediction/advanced-prediction-engine.js
// 高级预测引擎

const HistoricalDataAnalyzer = require('./historical-data-analyzer');
const CyclePatternDetector = require('./cycle-pattern-detector');
const MLPredictor = require('./ml-predictor');

/**
 * 高级预测引擎
 * 整合多种分析和预测组件，提供统一的智能预测服务
 */
class AdvancedPredictionEngine {
  
  constructor(config = {}) {
    this.config = {
      // 缓存配置
      enableCache: true,
      cacheExpiryHours: 24,
      
      // 预测策略配置
      analysisDepth: 'comprehensive', // 'basic', 'standard', 'comprehensive'
      adaptiveWeighting: true,
      
      // 质量阈值配置
      minDataQuality: 0.5,
      minPatternConfidence: 0.6,
      minPredictionConfidence: 0.4,
      
      // 性能配置
      maxAnalysisRecords: 100,
      enableParallelAnalysis: true,
      
      ...config
    };
    
    // 初始化组件
    this.historicalAnalyzer = new HistoricalDataAnalyzer();
    this.patternDetector = new CyclePatternDetector();
    this.mlPredictor = new MLPredictor();
    
    // 缓存系统
    this.predictionCache = new Map();
    
    console.log('🚀 高级预测引擎初始化完成');
  }

  /**
   * 执行全面预测分析
   * @param {Array} records 历史经期记录
   * @param {Object} options 预测选项
   * @returns {Object} 综合预测结果
   */
  async predict(records, options = {}) {
    console.log('🔮 启动高级预测引擎...');
    
    const startTime = Date.now();
    
    try {
      // 检查输入数据
      const validationResult = this.validateInput(records);
      if (!validationResult.isValid) {
        return this.createErrorResponse(validationResult.message);
      }

      // 检查缓存
      const cacheKey = this.generateCacheKey(records, options);
      if (this.config.enableCache && this.predictionCache.has(cacheKey)) {
        const cachedResult = this.predictionCache.get(cacheKey);
        if (this.isCacheValid(cachedResult.timestamp)) {
          console.log('📋 使用缓存结果');
          return cachedResult.data;
        }
      }

      // Phase 1: 历史数据分析
      console.log('📊 Phase 1: 执行历史数据分析...');
      const historicalAnalysis = await this.performHistoricalAnalysis(records);
      
      // Phase 2: 模式检测
      console.log('🎯 Phase 2: 执行模式检测...');
      const patternAnalysis = await this.performPatternDetection(records, historicalAnalysis);
      
      // Phase 3: 机器学习预测
      console.log('🤖 Phase 3: 执行机器学习预测...');
      const mlPredictions = await this.performMLPrediction(records, patternAnalysis.patterns, historicalAnalysis);
      
      // Phase 4: 综合预测结果
      console.log('🔧 Phase 4: 综合预测结果...');
      const comprehensiveResult = await this.synthesizePredictions(
        historicalAnalysis,
        patternAnalysis,
        mlPredictions,
        records,
        options
      );
      
      // Phase 5: 质量评估和建议
      console.log('📈 Phase 5: 质量评估和建议生成...');
      const finalResult = await this.enhanceWithQualityMetrics(comprehensiveResult, records);
      
      const processingTime = Date.now() - startTime;
      finalResult.metadata.processingTime = processingTime;
      
      // 更新缓存
      if (this.config.enableCache) {
        this.updateCache(cacheKey, finalResult);
      }
      
      console.log(`✅ 预测引擎完成，用时 ${processingTime}ms`);
      return finalResult;
      
    } catch (error) {
      console.error('❌ 预测引擎执行错误:', error);
      return this.createErrorResponse(`预测引擎错误: ${error.message}`);
    }
  }

  /**
   * 执行历史数据分析
   */
  async performHistoricalAnalysis(records) {
    const limitedRecords = records.slice(-this.config.maxAnalysisRecords);
    return await this.historicalAnalyzer.analyze(limitedRecords);
  }

  /**
   * 执行模式检测
   */
  async performPatternDetection(records, historicalAnalysis) {
    const patterns = this.patternDetector.detectPatterns(records, historicalAnalysis);
    
    // 过滤低置信度模式
    const highQualityPatterns = patterns.filter(
      pattern => pattern.confidence >= this.config.minPatternConfidence
    );
    
    return {
      patterns: highQualityPatterns,
      allPatterns: patterns,
      patternQuality: this.assessPatternQuality(patterns),
      dominantPatterns: this.identifyDominantPatterns(highQualityPatterns)
    };
  }

  /**
   * 执行机器学习预测
   */
  async performMLPrediction(records, patterns, historicalAnalysis) {
    return this.mlPredictor.predict(records, patterns, historicalAnalysis);
  }

  /**
   * 综合预测结果
   */
  async synthesizePredictions(historicalAnalysis, patternAnalysis, mlPredictions, records, options) {
    const synthesizedResult = {
      success: true,
      predictions: [],
      confidence: {
        overall: 0,
        byMethod: {},
        factors: []
      },
      insights: {
        historical: this.extractHistoricalInsights(historicalAnalysis),
        patterns: this.extractPatternInsights(patternAnalysis),
        predictions: this.extractPredictionInsights(mlPredictions)
      },
      recommendations: [],
      metadata: {
        analysisDepth: this.config.analysisDepth,
        dataQuality: historicalAnalysis.dataQuality || 0,
        methodsUsed: ['historical', 'pattern', 'ml'],
        recordsAnalyzed: records.length,
        patternsDetected: patternAnalysis.patterns.length
      }
    };

    // 如果ML预测成功，使用其结果作为基础
    if (mlPredictions.success && mlPredictions.predictions.length > 0) {
      synthesizedResult.predictions = mlPredictions.predictions;
      
      // 增强预测结果
      synthesizedResult.predictions = synthesizedResult.predictions.map((prediction, index) => {
        return this.enhancePrediction(
          prediction, 
          index, 
          historicalAnalysis, 
          patternAnalysis, 
          records
        );
      });
      
      // 计算综合置信度
      synthesizedResult.confidence = this.calculateComprehensiveConfidence(
        historicalAnalysis,
        patternAnalysis,
        mlPredictions,
        synthesizedResult.predictions
      );
      
    } else {
      // ML预测失败，使用备用策略
      console.log('⚠️ ML预测失败，使用备用预测策略');
      synthesizedResult.predictions = this.generateFallbackPredictions(
        records, 
        historicalAnalysis, 
        patternAnalysis
      );
      
      synthesizedResult.confidence.overall = 0.3; // 较低的置信度
      synthesizedResult.metadata.usedFallback = true;
    }

    // 生成个性化建议
    synthesizedResult.recommendations = this.generateRecommendations(
      synthesizedResult,
      historicalAnalysis,
      patternAnalysis
    );

    return synthesizedResult;
  }

  /**
   * 增强预测结果
   */
  enhancePrediction(prediction, index, historicalAnalysis, patternAnalysis, records) {
    const enhanced = { ...prediction };
    
    // 添加历史上下文
    enhanced.historicalContext = {
      averageCycle: historicalAnalysis.cycleStats?.average || 28,
      variance: historicalAnalysis.cycleStats?.variance || 0,
      trend: historicalAnalysis.trends?.cycle || 'stable'
    };
    
    // 添加模式上下文
    enhanced.patternContext = {
      dominantPattern: patternAnalysis.dominantPatterns[0]?.type || 'none',
      seasonalFactor: this.getSeasonalFactor(prediction.startDate, patternAnalysis.patterns),
      cyclicPosition: this.getCyclicPosition(index, patternAnalysis.patterns)
    };
    
    // 添加风险评估
    enhanced.riskAssessment = {
      delayRisk: this.calculateDelayRisk(prediction, historicalAnalysis),
      irregularityRisk: this.calculateIrregularityRisk(prediction, patternAnalysis),
      confidenceLevel: this.mapConfidenceToLevel(prediction.confidence)
    };
    
    // 添加用户友好的解释
    enhanced.explanation = this.generatePredictionExplanation(enhanced, historicalAnalysis, patternAnalysis);
    
    return enhanced;
  }

  /**
   * 计算综合置信度
   */
  calculateComprehensiveConfidence(historicalAnalysis, patternAnalysis, mlPredictions, predictions) {
    const dataQuality = historicalAnalysis.dataQuality || 0.5;
    const patternQuality = patternAnalysis.patternQuality || 0.5;
    const mlConfidence = mlPredictions.success ? 
      (predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length) : 0;
    
    // 加权综合置信度
    const overall = (dataQuality * 0.3 + patternQuality * 0.3 + mlConfidence * 0.4);
    
    return {
      overall: Math.max(0, Math.min(1, overall)),
      byMethod: {
        historical: dataQuality,
        pattern: patternQuality,
        ml: mlConfidence
      },
      factors: [
        { name: '数据质量', value: dataQuality, weight: 0.3 },
        { name: '模式质量', value: patternQuality, weight: 0.3 },
        { name: '算法置信度', value: mlConfidence, weight: 0.4 }
      ]
    };
  }

  /**
   * 生成备用预测
   */
  generateFallbackPredictions(records, historicalAnalysis, patternAnalysis) {
    const predictions = [];
    const lastRecord = records[records.length - 1];
    const lastDate = new Date(lastRecord.startDate);
    
    // 使用历史平均值作为备用
    const averageCycle = historicalAnalysis.cycleStats?.average || 28;
    let currentDate = new Date(lastDate);
    
    for (let i = 0; i < 6; i++) {
      currentDate = new Date(currentDate.getTime() + averageCycle * 24 * 60 * 60 * 1000);
      
      predictions.push({
        id: `fallback_prediction_${i + 1}`,
        cycleNumber: i + 1,
        startDate: currentDate.toISOString().split('T')[0],
        endDate: new Date(currentDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        cycleLength: averageCycle,
        duration: 5,
        confidence: 0.3,
        isPredicted: true,
        algorithm: 'fallback_historical',
        metadata: {
          isFallback: true,
          basedOn: 'historical_average'
        }
      });
    }
    
    return predictions;
  }

  /**
   * 增强质量指标
   */
  async enhanceWithQualityMetrics(result, records) {
    const enhanced = { ...result };
    
    // 添加质量指标
    enhanced.qualityMetrics = {
      dataCompleteness: this.calculateDataCompleteness(records),
      predictionReliability: this.calculatePredictionReliability(result),
      consistencyScore: this.calculateConsistencyScore(result.predictions),
      overallScore: 0
    };
    
    // 计算总体质量分数
    enhanced.qualityMetrics.overallScore = (
      enhanced.qualityMetrics.dataCompleteness * 0.3 +
      enhanced.qualityMetrics.predictionReliability * 0.4 +
      enhanced.qualityMetrics.consistencyScore * 0.3
    );
    
    // 添加改进建议
    enhanced.improvementSuggestions = this.generateImprovementSuggestions(enhanced.qualityMetrics, records);
    
    // 添加预测精度评估
    enhanced.accuracyAssessment = this.assessPredictionAccuracy(result.predictions, records);
    
    return enhanced;
  }

  // ================ 辅助方法 ================

  /**
   * 验证输入数据
   */
  validateInput(records) {
    if (!Array.isArray(records)) {
      return { isValid: false, message: '输入数据必须是数组' };
    }
    
    if (records.length < 2) {
      return { isValid: false, message: '至少需要2条历史记录进行预测' };
    }
    
    // 检查记录格式
    for (const record of records) {
      if (!record.startDate) {
        return { isValid: false, message: '记录必须包含开始日期' };
      }
      // 正在进行的经期可能没有持续时间，只有已结束的经期才需要持续时间进行预测
      if (record.endDate && !record.duration) {
        return { isValid: false, message: '已结束的记录必须包含持续时间' };
      }
    }
    
    return { isValid: true };
  }

  /**
   * 生成缓存键
   */
  generateCacheKey(records, options) {
    const recordHash = records.map(r => `${r.startDate}_${r.duration}`).join('|');
    const optionsHash = JSON.stringify(options);
    return `prediction_${Buffer.from(recordHash + optionsHash).toString('base64').slice(0, 16)}`;
  }

  /**
   * 检查缓存是否有效
   */
  isCacheValid(timestamp) {
    const now = Date.now();
    const expiryTime = this.config.cacheExpiryHours * 60 * 60 * 1000;
    return (now - timestamp) < expiryTime;
  }

  /**
   * 更新缓存
   */
  updateCache(key, data) {
    this.predictionCache.set(key, {
      data,
      timestamp: Date.now()
    });
    
    // 清理过期缓存
    this.cleanupExpiredCache();
  }

  /**
   * 清理过期缓存
   */
  cleanupExpiredCache() {
    const now = Date.now();
    const expiryTime = this.config.cacheExpiryHours * 60 * 60 * 1000;
    
    for (const [key, value] of this.predictionCache.entries()) {
      if ((now - value.timestamp) >= expiryTime) {
        this.predictionCache.delete(key);
      }
    }
  }

  /**
   * 评估模式质量
   */
  assessPatternQuality(patterns) {
    if (patterns.length === 0) return 0;
    
    const avgConfidence = patterns.reduce((sum, p) => sum + p.confidence, 0) / patterns.length;
    const diversityScore = Math.min(1, patterns.length / 5); // 最多5种模式为满分
    
    return (avgConfidence * 0.7 + diversityScore * 0.3);
  }

  /**
   * 识别主导模式
   */
  identifyDominantPatterns(patterns) {
    return patterns
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 3); // 取前3个最重要的模式
  }

  /**
   * 提取历史洞察
   */
  extractHistoricalInsights(analysis) {
    return {
      averageCycle: analysis.cycleStats?.average,
      variance: analysis.cycleStats?.variance,
      trend: analysis.trends?.cycle,
      dataQuality: analysis.dataQuality,
      outliers: analysis.outliers?.length || 0
    };
  }

  /**
   * 提取模式洞察
   */
  extractPatternInsights(patternAnalysis) {
    return {
      totalPatterns: patternAnalysis.allPatterns.length,
      highQualityPatterns: patternAnalysis.patterns.length,
      dominantTypes: patternAnalysis.dominantPatterns.map(p => p.type),
      patternQuality: patternAnalysis.patternQuality
    };
  }

  /**
   * 提取预测洞察
   */
  extractPredictionInsights(mlPredictions) {
    if (!mlPredictions.success) {
      return { status: 'failed', reason: mlPredictions.message };
    }
    
    return {
      status: 'success',
      algorithmWeights: mlPredictions.metadata?.algorithmWeights,
      dataQuality: mlPredictions.metadata?.dataQuality,
      predictiveFactors: mlPredictions.metadata?.predictiveFactors
    };
  }

  /**
   * 获取季节性因子
   */
  getSeasonalFactor(dateString, patterns) {
    const seasonalPattern = patterns.find(p => p.type === 'seasonal');
    if (!seasonalPattern) return 'none';
    
    const month = new Date(dateString).getMonth() + 1;
    const monthlyAvg = seasonalPattern.details?.monthlyAverages;
    
    if (monthlyAvg && monthlyAvg[month]) {
      return monthlyAvg[month] > 28 ? 'longer' : 'shorter';
    }
    
    return 'neutral';
  }

  /**
   * 获取周期位置
   */
  getCyclicPosition(index, patterns) {
    const cyclicPattern = patterns.find(p => p.type === 'cyclic_repetition');
    if (!cyclicPattern) return 'unknown';
    
    const patternLength = cyclicPattern.details?.patternLength || 4;
    return index % patternLength;
  }

  /**
   * 计算延迟风险
   */
  calculateDelayRisk(prediction, historicalAnalysis) {
    const variance = historicalAnalysis.cycleStats?.variance || 0;
    if (variance > 9) return 'high';
    if (variance > 4) return 'medium';
    return 'low';
  }

  /**
   * 计算不规律风险
   */
  calculateIrregularityRisk(prediction, patternAnalysis) {
    const hasHighVariabilityPattern = patternAnalysis.patterns.some(
      p => p.type === 'high_volatility'
    );
    
    if (hasHighVariabilityPattern) return 'high';
    if (patternAnalysis.patterns.length === 0) return 'medium';
    return 'low';
  }

  /**
   * 映射置信度到级别
   */
  mapConfidenceToLevel(confidence) {
    if (confidence >= 0.8) return 'very_high';
    if (confidence >= 0.6) return 'high';
    if (confidence >= 0.4) return 'medium';
    if (confidence >= 0.2) return 'low';
    return 'very_low';
  }

  /**
   * 生成预测解释
   */
  generatePredictionExplanation(prediction, historicalAnalysis, patternAnalysis) {
    const explanations = [];
    
    // 基于历史数据的解释
    if (historicalAnalysis.cycleStats?.average) {
      const avgCycle = Math.round(historicalAnalysis.cycleStats.average);
      explanations.push(`基于历史平均${avgCycle}天周期`);
    }
    
    // 基于模式的解释
    if (patternAnalysis.dominantPatterns.length > 0) {
      const dominantType = patternAnalysis.dominantPatterns[0].type;
      switch(dominantType) {
        case 'cyclic_repetition':
          explanations.push('检测到重复模式');
          break;
        case 'seasonal':
          explanations.push('考虑季节性变化');
          break;
        case 'stability_period':
          explanations.push('基于稳定期模式');
          break;
      }
    }
    
    // 基于置信度的解释
    const confidenceLevel = prediction.confidence;
    if (confidenceLevel >= 0.8) {
      explanations.push('高置信度预测');
    } else if (confidenceLevel >= 0.6) {
      explanations.push('中等置信度预测');
    } else {
      explanations.push('较低置信度预测，建议关注');
    }
    
    return explanations.join('，');
  }

  /**
   * 生成建议
   */
  generateRecommendations(result, historicalAnalysis, patternAnalysis) {
    const recommendations = [];
    
    // 基于数据质量的建议
    if (result.metadata.dataQuality < 0.7) {
      recommendations.push({
        type: 'data_improvement',
        priority: 'high',
        message: '建议记录更多周期数据以提高预测准确性',
        actionable: true
      });
    }
    
    // 基于模式的建议
    if (patternAnalysis.patterns.length === 0) {
      recommendations.push({
        type: 'pattern_awareness',
        priority: 'medium',
        message: '周期模式不明显，建议保持规律的作息习惯',
        actionable: true
      });
    }
    
    // 基于置信度的建议
    if (result.confidence.overall < 0.5) {
      recommendations.push({
        type: 'monitoring',
        priority: 'high',
        message: '预测置信度较低，建议密切关注实际周期变化',
        actionable: true
      });
    }
    
    // 基于趋势的建议
    if (historicalAnalysis.trends?.cycle === 'increasing') {
      recommendations.push({
        type: 'trend_awareness',
        priority: 'medium',
        message: '周期呈延长趋势，如有异常请咨询医生',
        actionable: false
      });
    }
    
    return recommendations;
  }

  /**
   * 计算数据完整性
   */
  calculateDataCompleteness(records) {
    const requiredFields = ['startDate', 'duration'];
    const optionalFields = ['endDate', 'ovulationDate', 'symptoms'];
    
    let totalFields = 0;
    let completedFields = 0;
    
    records.forEach(record => {
      totalFields += requiredFields.length + optionalFields.length;
      
      requiredFields.forEach(field => {
        if (record[field] !== undefined && record[field] !== null && record[field] !== '') {
          completedFields++;
        }
      });
      
      optionalFields.forEach(field => {
        if (record[field] !== undefined && record[field] !== null && record[field] !== '') {
          completedFields++;
        }
      });
    });
    
    return totalFields > 0 ? completedFields / totalFields : 0;
  }

  /**
   * 计算预测可靠性
   */
  calculatePredictionReliability(result) {
    if (!result.predictions || result.predictions.length === 0) return 0;
    
    const avgConfidence = result.predictions.reduce((sum, p) => sum + p.confidence, 0) / result.predictions.length;
    const confidenceVariance = result.predictions.reduce((sum, p) => 
      sum + Math.pow(p.confidence - avgConfidence, 2), 0
    ) / result.predictions.length;
    
    // 可靠性 = 平均置信度 - 置信度方差惩罚
    return Math.max(0, avgConfidence - Math.sqrt(confidenceVariance) * 0.5);
  }

  /**
   * 计算一致性分数
   */
  calculateConsistencyScore(predictions) {
    if (predictions.length < 2) return 1;
    
    const cycleLengths = predictions.map(p => p.cycleLength);
    const average = cycleLengths.reduce((sum, len) => sum + len, 0) / cycleLengths.length;
    const variance = cycleLengths.reduce((sum, len) => sum + Math.pow(len - average, 2), 0) / cycleLengths.length;
    
    // 一致性 = 1 - (标准差 / 平均值)
    return Math.max(0, 1 - Math.sqrt(variance) / average);
  }

  /**
   * 生成改进建议
   */
  generateImprovementSuggestions(qualityMetrics, records) {
    const suggestions = [];
    
    if (qualityMetrics.dataCompleteness < 0.8) {
      suggestions.push('完善记录信息，包括经期结束日期和相关症状');
    }
    
    if (qualityMetrics.predictionReliability < 0.6) {
      suggestions.push('增加更多历史记录以提高预测可靠性');
    }
    
    if (qualityMetrics.consistencyScore < 0.7) {
      suggestions.push('关注生活规律，保持稳定的作息时间');
    }
    
    if (records.length < 12) {
      suggestions.push('建议记录至少12个月的周期数据以获得更准确的预测');
    }
    
    return suggestions;
  }

  /**
   * 评估预测精度
   */
  assessPredictionAccuracy(predictions, records) {
    // 简化实现：基于置信度和数据质量的理论评估
    const avgConfidence = predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length;
    const dataSpan = records.length;
    
    const theoreticalAccuracy = avgConfidence * Math.min(1, dataSpan / 12);
    
    return {
      theoreticalAccuracy,
      expectedRange: [
        Math.max(0.5, theoreticalAccuracy - 0.2),
        Math.min(1.0, theoreticalAccuracy + 0.1)
      ],
      note: '实际精度需要通过后续验证确定'
    };
  }

  /**
   * 创建错误响应
   */
  createErrorResponse(message) {
    return {
      success: false,
      error: message,
      predictions: [],
      confidence: { overall: 0 },
      metadata: {
        timestamp: new Date().toISOString(),
        engine: 'advanced_prediction_engine'
      }
    };
  }
}

module.exports = AdvancedPredictionEngine;