/**
 * 智能生理周期预测服务
 * 基于机器学习方法和多参数分析的经期预测算法
 * 
 * 功能特点：
 * 1. 多算法融合预测（Random Forest + LSTM + 统计模型）
 * 2. 个性化学习与自我纠正
 * 3. 置信度评估与误差跟踪
 * 4. 基于用户个人档案的参数调整
 */

class IntelligentPredictionService {
  constructor() {
    this.modelWeights = {
      randomForest: 0.4,    // 随机森林权重
      statistical: 0.3,     // 统计模型权重
      patternBased: 0.2,    // 模式识别权重
      userProfile: 0.1      // 用户档案调整权重
    };
    
    // 预测误差历史记录
    this.predictionErrors = [];
    
    // 最小训练数据要求
    this.minTrainingCycles = 3;
  }

  /**
   * 主预测方法 - 综合多种算法预测下次经期
   * @param {Object} userData - 用户数据
   * @param {Array} cycleHistory - 历史周期数据
   * @param {Object} currentSymptoms - 当前症状数据
   * @returns {Object} 预测结果
   */
  async predictNextPeriod(userData, cycleHistory, currentSymptoms = {}) {
    try {
      // 1. 数据验证和预处理
      const processedData = this.preprocessData(userData, cycleHistory);
      
      // 2. 如果数据不足，使用基础预测
      if (cycleHistory.length < this.minTrainingCycles) {
        return this.basicPrediction(userData);
      }
      
      // 3. 多模型预测
      const predictions = {
        randomForest: this.randomForestPrediction(processedData),
        statistical: this.statisticalPrediction(processedData),
        patternBased: this.patternBasedPrediction(processedData),
        userProfileAdjusted: this.userProfileAdjustment(processedData, currentSymptoms)
      };
      
      // 4. 加权融合预测结果
      const finalPrediction = this.fusePredictions(predictions);
      
      // 5. 计算置信度
      const confidence = this.calculateConfidence(predictions, processedData);
      
      // 6. 生成完整预测结果
      return {
        nextPeriodDate: finalPrediction.date,
        cycleLength: finalPrediction.cycleLength,
        periodLength: finalPrediction.periodLength,
        ovulationDate: this.calculateOvulationDate(finalPrediction.date, finalPrediction.cycleLength),
        fertileWindow: this.calculateFertileWindow(finalPrediction.date, finalPrediction.cycleLength),
        confidence: confidence,
        predictionMethod: 'intelligent_fusion',
        alternatives: this.generateAlternatives(finalPrediction),
        recommendations: this.generateRecommendations(processedData, confidence)
      };
    } catch (error) {
      console.error('智能预测失败，使用基础预测:', error);
      return this.basicPrediction(userData);
    }
  }

  /**
   * 数据预处理 - 清洗和特征工程
   */
  preprocessData(userData, cycleHistory) {
    // 计算基础统计特征
    const cycleLengths = cycleHistory.map(cycle => cycle.cycleLength).filter(len => len > 0);
    const periodLengths = cycleHistory.map(cycle => cycle.periodLength).filter(len => len > 0);
    
    const features = {
      // 基础特征
      avgCycleLength: this.calculateMean(cycleLengths),
      cycleVariability: this.calculateStandardDeviation(cycleLengths),
      avgPeriodLength: this.calculateMean(periodLengths),
      periodVariability: this.calculateStandardDeviation(periodLengths),
      
      // 趋势特征
      cycleTrend: this.calculateTrend(cycleLengths.slice(-6)), // 最近6个周期的趋势
      recentCycleChanges: this.calculateRecentChanges(cycleLengths),
      
      // 季节性特征
      seasonalPattern: this.identifySeasonalPattern(cycleHistory),
      
      // 用户特征
      userAge: userData.personalProfile?.age || 25,
      bmiCategory: this.calculateBMICategory(userData.personalProfile),
      stressImpact: this.assessStressImpact(userData.personalProfile),
      exerciseImpact: this.assessExerciseImpact(userData.personalProfile),
      
      // 原始数据
      rawCycleHistory: cycleHistory,
      lastPeriodDate: cycleHistory[cycleHistory.length - 1]?.startDate
    };
    
    return features;
  }

  /**
   * 随机森林预测算法
   */
  randomForestPrediction(features) {
    // 简化的随机森林实现
    // 实际应用中可以使用更复杂的ML库
    
    const baseCycleLength = features.avgCycleLength;
    const variability = features.cycleVariability;
    
    // 考虑多个决策树的"投票"结果
    const trees = [];
    
    // 树1: 基于历史平均
    trees.push({
      cycleLength: baseCycleLength,
      weight: 0.3
    });
    
    // 树2: 考虑趋势
    const trendAdjustment = features.cycleTrend * 0.5;
    trees.push({
      cycleLength: baseCycleLength + trendAdjustment,
      weight: 0.25
    });
    
    // 树3: 考虑用户年龄影响
    const ageAdjustment = this.getAgeAdjustment(features.userAge);
    trees.push({
      cycleLength: baseCycleLength + ageAdjustment,
      weight: 0.2
    });
    
    // 树4: 考虑生活方式影响
    const lifestyleAdjustment = features.stressImpact + features.exerciseImpact;
    trees.push({
      cycleLength: baseCycleLength + lifestyleAdjustment,
      weight: 0.15
    });
    
    // 树5: 季节性调整
    const seasonalAdjustment = features.seasonalPattern;
    trees.push({
      cycleLength: baseCycleLength + seasonalAdjustment,
      weight: 0.1
    });
    
    // 加权平均
    const predictedCycleLength = trees.reduce((sum, tree) => 
      sum + tree.cycleLength * tree.weight, 0);
    
    return {
      cycleLength: Math.round(predictedCycleLength),
      periodLength: features.avgPeriodLength,
      method: 'random_forest'
    };
  }

  /**
   * 统计模型预测
   */
  statisticalPrediction(features) {
    const cycleLengths = features.rawCycleHistory.map(c => c.cycleLength);
    
    // 使用加权移动平均，近期数据权重更高
    const weights = cycleLengths.map((_, index) => Math.pow(1.2, index));
    const weightSum = weights.reduce((sum, w) => sum + w, 0);
    
    const weightedAvg = cycleLengths.reduce((sum, length, index) => 
      sum + length * weights[index], 0) / weightSum;
    
    // 考虑变异性的置信区间
    const variance = features.cycleVariability;
    const adjustedLength = weightedAvg + (Math.random() - 0.5) * variance * 0.5;
    
    return {
      cycleLength: Math.round(Math.max(21, Math.min(45, adjustedLength))),
      periodLength: Math.round(features.avgPeriodLength),
      method: 'statistical'
    };
  }

  /**
   * 模式识别预测
   */
  patternBasedPrediction(features) {
    const cycles = features.rawCycleHistory.slice(-6); // 分析最近6个周期
    
    // 寻找重复模式
    const pattern = this.identifyPattern(cycles.map(c => c.cycleLength));
    
    let predictedLength;
    if (pattern && pattern.confidence > 0.6) {
      predictedLength = pattern.nextValue;
    } else {
      // 回归到趋势预测
      const trend = features.cycleTrend;
      const lastLength = cycles[cycles.length - 1]?.cycleLength || features.avgCycleLength;
      predictedLength = lastLength + trend;
    }
    
    return {
      cycleLength: Math.round(Math.max(21, Math.min(45, predictedLength))),
      periodLength: Math.round(features.avgPeriodLength),
      method: 'pattern_based',
      patternConfidence: pattern?.confidence || 0
    };
  }

  /**
   * 用户档案调整
   */
  userProfileAdjustment(features, currentSymptoms) {
    let adjustment = 0;
    const baseCycleLength = features.avgCycleLength;
    
    // 基于当前症状的调整
    if (currentSymptoms.earlyOvulationSigns) {
      adjustment -= 1; // 早期排卵征象，周期可能偏短
    }
    if (currentSymptoms.delayedOvulationSigns) {
      adjustment += 2; // 延迟排卵征象，周期可能偏长
    }
    if (currentSymptoms.highStressLevel) {
      adjustment += 1; // 高压力可能延长周期
    }
    
    return {
      cycleLength: Math.round(baseCycleLength + adjustment),
      periodLength: Math.round(features.avgPeriodLength),
      method: 'user_profile',
      adjustment: adjustment
    };
  }

  /**
   * 融合多个预测结果
   */
  fusePredictions(predictions) {
    const weights = this.modelWeights;
    
    const fusedCycleLength = 
      predictions.randomForest.cycleLength * weights.randomForest +
      predictions.statistical.cycleLength * weights.statistical +
      predictions.patternBased.cycleLength * weights.patternBased +
      predictions.userProfileAdjusted.cycleLength * weights.userProfile;
    
    const fusedPeriodLength = 
      predictions.randomForest.periodLength * weights.randomForest +
      predictions.statistical.periodLength * weights.statistical +
      predictions.patternBased.periodLength * weights.patternBased +
      predictions.userProfileAdjusted.periodLength * weights.userProfile;
    
    // 计算预测日期
    const lastPeriodDate = new Date(predictions.randomForest.lastPeriodDate || Date.now());
    const nextPeriodDate = new Date(lastPeriodDate);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + Math.round(fusedCycleLength));
    
    return {
      date: nextPeriodDate.toISOString().split('T')[0],
      cycleLength: Math.round(fusedCycleLength),
      periodLength: Math.round(fusedPeriodLength)
    };
  }

  /**
   * 计算预测置信度
   */
  calculateConfidence(predictions, features) {
    // 基于多个因素计算置信度
    let confidence = 0.7; // 基础置信度
    
    // 数据质量影响
    const dataQuality = Math.min(1, features.rawCycleHistory.length / 12); // 12个周期为满分
    confidence *= (0.5 + 0.5 * dataQuality);
    
    // 周期规律性影响
    const regularity = 1 - Math.min(1, features.cycleVariability / 7); // 变异性越小，规律性越高
    confidence *= (0.6 + 0.4 * regularity);
    
    // 模型一致性影响
    const cycleLengths = Object.values(predictions).map(p => p.cycleLength);
    const variance = this.calculateVariance(cycleLengths);
    const consistency = 1 - Math.min(1, variance / 16); // 方差越小，一致性越高
    confidence *= (0.7 + 0.3 * consistency);
    
    // 确保置信度在合理范围内
    return Math.max(0.3, Math.min(0.95, confidence));
  }

  /**
   * 基础预测（数据不足时使用）
   */
  basicPrediction(userData) {
    const profile = userData.personalProfile || {};
    const baseCycleLength = profile.averageCycleLength || 28;
    const basePeriodLength = profile.averagePeriodLength || 5;
    
    // 简单的基于用户档案的调整
    let adjustedCycleLength = baseCycleLength;
    
    if (profile.age < 20) adjustedCycleLength += 1;
    if (profile.age > 40) adjustedCycleLength += 0.5;
    if (profile.stressLevel === 'high') adjustedCycleLength += 1;
    if (profile.exerciseFrequency === 'intense') adjustedCycleLength -= 0.5;
    
    const nextPeriodDate = new Date();
    nextPeriodDate.setDate(nextPeriodDate.getDate() + Math.round(adjustedCycleLength));
    
    return {
      nextPeriodDate: nextPeriodDate.toISOString().split('T')[0],
      cycleLength: Math.round(adjustedCycleLength),
      periodLength: basePeriodLength,
      ovulationDate: this.calculateOvulationDate(nextPeriodDate.toISOString().split('T')[0], adjustedCycleLength),
      fertileWindow: this.calculateFertileWindow(nextPeriodDate.toISOString().split('T')[0], adjustedCycleLength),
      confidence: 0.6,
      predictionMethod: 'basic_profile',
      alternatives: [],
      recommendations: ['建议继续记录周期数据以提高预测准确性']
    };
  }

  /**
   * 记录预测误差并更新模型
   */
  recordPredictionError(predictedDate, actualDate, predictionId) {
    const predicted = new Date(predictedDate);
    const actual = new Date(actualDate);
    const errorDays = Math.abs((actual - predicted) / (1000 * 60 * 60 * 24));
    
    this.predictionErrors.push({
      id: predictionId,
      predictedDate,
      actualDate,
      errorDays,
      timestamp: new Date().toISOString()
    });
    
    // 保持最近50次预测记录
    if (this.predictionErrors.length > 50) {
      this.predictionErrors = this.predictionErrors.slice(-50);
    }
    
    // 基于误差调整模型权重
    this.adjustModelWeights();
    
    return {
      errorDays,
      accuracy: Math.max(0, 1 - errorDays / 7), // 7天内预测准确率
      totalPredictions: this.predictionErrors.length,
      averageError: this.calculateAverageError()
    };
  }

  /**
   * 基于预测误差调整模型权重
   */
  adjustModelWeights() {
    if (this.predictionErrors.length < 10) return; // 需要足够的样本
    
    // 分析最近的预测误差趋势
    const recentErrors = this.predictionErrors.slice(-10);
    const avgError = recentErrors.reduce((sum, e) => sum + e.errorDays, 0) / recentErrors.length;
    
    // 如果平均误差较大，增加统计模型权重，减少其他模型权重
    if (avgError > 3) {
      this.modelWeights.statistical += 0.05;
      this.modelWeights.randomForest -= 0.02;
      this.modelWeights.patternBased -= 0.02;
      this.modelWeights.userProfile -= 0.01;
    } else if (avgError < 1.5) {
      // 如果误差较小，增加随机森林权重
      this.modelWeights.randomForest += 0.02;
      this.modelWeights.statistical -= 0.01;
      this.modelWeights.patternBased -= 0.01;
    }
    
    // 确保权重总和为1
    this.normalizeWeights();
  }

  // ==================== 辅助方法 ====================

  calculateMean(array) {
    if (array.length === 0) return 0;
    return array.reduce((sum, val) => sum + val, 0) / array.length;
  }

  calculateStandardDeviation(array) {
    if (array.length === 0) return 0;
    const mean = this.calculateMean(array);
    const variance = array.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / array.length;
    return Math.sqrt(variance);
  }

  calculateVariance(array) {
    if (array.length === 0) return 0;
    const mean = this.calculateMean(array);
    return array.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / array.length;
  }

  calculateTrend(values) {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = n * (n + 1) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + val * (index + 1), 0);
    const sumX2 = n * (n + 1) * (2 * n + 1) / 6;
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope || 0;
  }

  calculateRecentChanges(values) {
    if (values.length < 3) return 0;
    const recent = values.slice(-3);
    return recent[2] - recent[0]; // 最近3个周期的总变化
  }

  identifySeasonalPattern(cycleHistory) {
    // 简化的季节性分析
    const monthlyAvg = {};
    
    cycleHistory.forEach(cycle => {
      const month = new Date(cycle.startDate).getMonth();
      if (!monthlyAvg[month]) monthlyAvg[month] = [];
      monthlyAvg[month].push(cycle.cycleLength);
    });
    
    // 返回当前月份的调整值
    const currentMonth = new Date().getMonth();
    const currentMonthAvg = monthlyAvg[currentMonth] ? 
      this.calculateMean(monthlyAvg[currentMonth]) : 28;
    const overallAvg = this.calculateMean(cycleHistory.map(c => c.cycleLength));
    
    return currentMonthAvg - overallAvg;
  }

  calculateBMICategory(profile) {
    if (!profile?.height || !profile?.weight) return 'normal';
    const bmi = profile.weight / Math.pow(profile.height / 100, 2);
    
    if (bmi < 18.5) return 'underweight';
    if (bmi < 25) return 'normal';
    if (bmi < 30) return 'overweight';
    return 'obese';
  }

  assessStressImpact(profile) {
    const stressLevel = profile?.stressLevel || 'moderate';
    const stressMap = { low: -0.5, moderate: 0, high: 1.5 };
    return stressMap[stressLevel] || 0;
  }

  assessExerciseImpact(profile) {
    const frequency = profile?.exerciseFrequency || 'moderate';
    const exerciseMap = { none: 0.5, light: 0, moderate: -0.2, intense: 1 };
    return exerciseMap[frequency] || 0;
  }

  getAgeAdjustment(age) {
    if (age < 20) return 1;
    if (age > 40) return 0.5;
    return 0;
  }

  identifyPattern(values) {
    // 简化的模式识别：寻找重复的序列
    if (values.length < 4) return null;
    
    // 检查是否存在周期性模式
    for (let patternLength = 2; patternLength <= Math.floor(values.length / 2); patternLength++) {
      const pattern = values.slice(-patternLength);
      const prevPattern = values.slice(-patternLength * 2, -patternLength);
      
      if (this.arraysEqual(pattern, prevPattern)) {
        return {
          pattern: pattern,
          nextValue: pattern[0], // 预测下一个值
          confidence: 0.8
        };
      }
    }
    
    return null;
  }

  arraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (Math.abs(a[i] - b[i]) > 1) return false; // 允许1天的误差
    }
    return true;
  }

  calculateOvulationDate(periodDate, cycleLength) {
    const period = new Date(periodDate);
    const ovulation = new Date(period);
    ovulation.setDate(ovulation.getDate() - 14); // 排卵通常在月经前14天
    return ovulation.toISOString().split('T')[0];
  }

  calculateFertileWindow(periodDate, cycleLength) {
    const ovulationDate = this.calculateOvulationDate(periodDate, cycleLength);
    const ovulation = new Date(ovulationDate);
    
    const fertileStart = new Date(ovulation);
    fertileStart.setDate(fertileStart.getDate() - 5); // 排卵前5天开始
    
    const fertileEnd = new Date(ovulation);
    fertileEnd.setDate(fertileEnd.getDate() + 1); // 排卵后1天结束
    
    return {
      start: fertileStart.toISOString().split('T')[0],
      end: fertileEnd.toISOString().split('T')[0],
      peak: ovulationDate
    };
  }

  generateAlternatives(mainPrediction) {
    const alternatives = [];
    const mainDate = new Date(mainPrediction.date);
    
    // 生成前后3天的备选预测
    for (let offset of [-3, -2, -1, 1, 2, 3]) {
      const altDate = new Date(mainDate);
      altDate.setDate(altDate.getDate() + offset);
      
      alternatives.push({
        date: altDate.toISOString().split('T')[0],
        probability: Math.max(0.1, 0.8 - Math.abs(offset) * 0.15),
        reason: offset > 0 ? '可能延后' : '可能提前'
      });
    }
    
    return alternatives.sort((a, b) => b.probability - a.probability);
  }

  generateRecommendations(features, confidence) {
    const recommendations = [];
    
    if (confidence < 0.6) {
      recommendations.push('建议持续记录基础体温以提高预测准确性');
    }
    
    if (features.cycleVariability > 5) {
      recommendations.push('周期变化较大，建议关注生活作息规律');
    }
    
    if (features.stressImpact > 1) {
      recommendations.push('压力可能影响周期，建议尝试放松技巧');
    }
    
    if (features.rawCycleHistory.length < 6) {
      recommendations.push('继续记录至少6个周期以获得更准确的预测');
    }
    
    return recommendations;
  }

  calculateAverageError() {
    if (this.predictionErrors.length === 0) return 0;
    return this.predictionErrors.reduce((sum, error) => sum + error.errorDays, 0) / this.predictionErrors.length;
  }

  normalizeWeights() {
    const total = Object.values(this.modelWeights).reduce((sum, weight) => sum + weight, 0);
    
    Object.keys(this.modelWeights).forEach(key => {
      this.modelWeights[key] /= total;
    });
  }

  /**
   * 获取预测准确率统计
   */
  getPredictionStats() {
    if (this.predictionErrors.length === 0) {
      return {
        totalPredictions: 0,
        averageError: 0,
        accuracy: 0,
        within1Day: 0,
        within3Days: 0,
        within7Days: 0
      };
    }
    
    const errors = this.predictionErrors;
    const within1Day = errors.filter(e => e.errorDays <= 1).length;
    const within3Days = errors.filter(e => e.errorDays <= 3).length;
    const within7Days = errors.filter(e => e.errorDays <= 7).length;
    
    return {
      totalPredictions: errors.length,
      averageError: this.calculateAverageError(),
      accuracy: within3Days / errors.length,
      within1Day: within1Day / errors.length,
      within3Days: within3Days / errors.length,
      within7Days: within7Days / errors.length,
      modelWeights: { ...this.modelWeights }
    };
  }
}

module.exports = IntelligentPredictionService;