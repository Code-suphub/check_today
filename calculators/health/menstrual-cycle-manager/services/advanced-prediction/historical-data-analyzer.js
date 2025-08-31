// calculators/health/menstrual-cycle-manager/services/advanced-prediction/historical-data-analyzer.js
// 历史数据分析器

const { HistoricalAnalysis } = require('../../models/interfaces');
const DateUtils = require('../../utils/date-utils');

/**
 * 历史数据分析器
 * 负责分析用户的历史经期数据，提取统计信息和模式
 */
class HistoricalDataAnalyzer {
  
  constructor() {
    this.minRecordsForAnalysis = 3;      // 最少需要3个记录进行分析
    this.maxAnalysisMonths = 12;         // 最多分析12个月的数据
    this.anomalyThreshold = 2.5;         // 异常值阈值（标准差倍数）
  }

  /**
   * 分析历史数据
   * @param {Array} periodRecords 经期记录数组
   * @returns {HistoricalAnalysis} 分析结果
   */
  analyze(periodRecords) {
    console.log(`🔍 开始历史数据分析，记录数量: ${periodRecords.length}`);
    
    const analysis = new HistoricalAnalysis();
    
    if (periodRecords.length < this.minRecordsForAnalysis) {
      console.log(`⚠️ 数据不足，需要至少 ${this.minRecordsForAnalysis} 条记录`);
      analysis.dataQuality = 0.1;
      return analysis;
    }

    // 过滤和排序数据
    const validRecords = this.filterValidRecords(periodRecords);
    const sortedRecords = validRecords.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    
    console.log(`📊 有效记录数量: ${sortedRecords.length}`);

    // 分析周期长度统计
    analysis.cycleStats = this.analyzeCycleLengths(sortedRecords);
    
    // 分析经期持续时间统计
    analysis.periodStats = this.analyzePeriodDurations(sortedRecords);
    
    // 检测异常值
    analysis.anomalies = this.detectAnomalies(sortedRecords);
    
    // 识别模式
    analysis.patterns = this.identifyPatterns(sortedRecords);
    
    // 季节性分析
    analysis.seasonality = this.analyzeSeasonality(sortedRecords);
    
    // 计算数据质量评分
    analysis.dataQuality = this.calculateDataQuality(sortedRecords, analysis);

    console.log(`✅ 历史数据分析完成，数据质量评分: ${(analysis.dataQuality * 100).toFixed(1)}%`);
    
    return analysis;
  }

  /**
   * 过滤有效记录
   * @param {Array} records 原始记录
   * @returns {Array} 有效记录
   */
  filterValidRecords(records) {
    const cutoffDate = DateUtils.addDays(DateUtils.today(), -this.maxAnalysisMonths * 30);
    
    return records.filter(record => {
      // 必须有开始日期
      if (!record.startDate) return false;
      
      // 必须是手动输入的记录
      if (!record.isManualInput) return false;
      
      // 在分析时间范围内
      if (new Date(record.startDate) < new Date(cutoffDate)) return false;
      
      // 经期长度合理（1-15天）
      if (record.duration && (record.duration < 1 || record.duration > 15)) return false;
      
      return true;
    });
  }

  /**
   * 分析周期长度统计
   * @param {Array} records 排序后的记录
   * @returns {Object} 周期统计信息
   */
  analyzeCycleLengths(records) {
    console.log('📈 分析周期长度统计...');
    
    const cycleLengths = [];
    
    for (let i = 1; i < records.length; i++) {
      const prevStart = new Date(records[i-1].startDate);
      const currentStart = new Date(records[i].startDate);
      const cycleLength = DateUtils.daysBetween(prevStart, currentStart);
      
      // 合理的周期长度（15-45天）
      if (cycleLength >= 15 && cycleLength <= 45) {
        cycleLengths.push(cycleLength);
      }
    }

    if (cycleLengths.length === 0) {
      return { average: 28, variance: 0, trend: 'unknown' };
    }

    const average = this.calculateAverage(cycleLengths);
    const variance = this.calculateVariance(cycleLengths, average);
    const trend = this.calculateTrend(cycleLengths);

    console.log(`📊 周期统计 - 平均: ${average.toFixed(1)}天, 方差: ${variance.toFixed(2)}, 趋势: ${trend}`);

    return { average, variance, trend };
  }

  /**
   * 分析经期持续时间统计
   * @param {Array} records 记录数组
   * @returns {Object} 经期统计信息
   */
  analyzePeriodDurations(records) {
    console.log('📈 分析经期持续时间统计...');
    
    const durations = records
      .filter(record => record.duration && record.duration > 0)
      .map(record => record.duration);

    if (durations.length === 0) {
      return { average: 5, variance: 0, trend: 'unknown' };
    }

    const average = this.calculateAverage(durations);
    const variance = this.calculateVariance(durations, average);
    const trend = this.calculateTrend(durations);

    console.log(`📊 经期统计 - 平均: ${average.toFixed(1)}天, 方差: ${variance.toFixed(2)}, 趋势: ${trend}`);

    return { average, variance, trend };
  }

  /**
   * 检测异常值
   * @param {Array} records 记录数组
   * @returns {Array} 异常值数组
   */
  detectAnomalies(records) {
    console.log('🔍 检测异常值...');
    
    const anomalies = [];
    
    // 检测周期长度异常
    const cycleLengths = this.extractCycleLengths(records);
    const cycleAnomalies = this.detectStatisticalAnomalies(cycleLengths, 'cycle_length');
    anomalies.push(...cycleAnomalies);
    
    // 检测经期持续时间异常
    const durations = records
      .filter(record => record.duration)
      .map(record => ({ value: record.duration, recordId: record.id, type: 'period_duration' }));
    const durationAnomalies = this.detectStatisticalAnomalies(durations, 'period_duration');
    anomalies.push(...durationAnomalies);

    console.log(`⚠️ 检测到 ${anomalies.length} 个异常值`);
    
    return anomalies;
  }

  /**
   * 识别模式
   * @param {Array} records 记录数组
   * @returns {Array} 识别的模式
   */
  identifyPatterns(records) {
    console.log('🎯 识别周期模式...');
    
    const patterns = [];
    
    // 周期稳定性模式
    const stabilityPattern = this.identifyStabilityPattern(records);
    if (stabilityPattern) patterns.push(stabilityPattern);
    
    // 长度趋势模式
    const trendPattern = this.identifyTrendPattern(records);
    if (trendPattern) patterns.push(trendPattern);
    
    // 周期性模式
    const cyclicPattern = this.identifyCyclicPattern(records);
    if (cyclicPattern) patterns.push(cyclicPattern);

    console.log(`🎯 识别到 ${patterns.length} 种模式`);
    
    return patterns;
  }

  /**
   * 季节性分析
   * @param {Array} records 记录数组
   * @returns {Object|null} 季节性信息
   */
  analyzeSeasonality(records) {
    console.log('🌱 分析季节性变化...');
    
    if (records.length < 8) {
      console.log('📊 数据不足，无法进行季节性分析');
      return null;
    }

    const monthlyStats = this.calculateMonthlyStatistics(records);
    const seasonalVariation = this.calculateSeasonalVariation(monthlyStats);
    
    if (seasonalVariation.significance > 0.3) {
      console.log(`🌱 检测到显著季节性变化，强度: ${(seasonalVariation.significance * 100).toFixed(1)}%`);
      
      return {
        hasSeasonality: true,
        significance: seasonalVariation.significance,
        peakMonths: seasonalVariation.peakMonths,
        lowMonths: seasonalVariation.lowMonths,
        monthlyStats: monthlyStats
      };
    }

    console.log('🌱 未检测到显著季节性变化');
    return { hasSeasonality: false, significance: 0 };
  }

  /**
   * 计算数据质量评分
   * @param {Array} records 记录数组
   * @param {Object} analysis 分析结果
   * @returns {number} 质量评分 (0-1)
   */
  calculateDataQuality(records, analysis) {
    let score = 0;
    let maxScore = 0;

    // 数据数量评分 (0-0.3)
    const recordCount = Math.min(records.length, 12);
    score += (recordCount / 12) * 0.3;
    maxScore += 0.3;

    // 数据时间跨度评分 (0-0.2)
    if (records.length >= 2) {
      const firstDate = new Date(records[0].startDate);
      const lastDate = new Date(records[records.length - 1].startDate);
      const spanMonths = DateUtils.daysBetween(firstDate, lastDate) / 30;
      score += Math.min(spanMonths / 6, 1) * 0.2;
    }
    maxScore += 0.2;

    // 数据完整性评分 (0-0.2)
    const completeRecords = records.filter(r => r.endDate && r.duration).length;
    if (records.length > 0) {
      score += (completeRecords / records.length) * 0.2;
    }
    maxScore += 0.2;

    // 数据一致性评分 (0-0.2)
    const cycleVariation = analysis.cycleStats.variance;
    const consistencyScore = Math.max(0, 1 - (cycleVariation / 50)); // 方差50以上认为不一致
    score += consistencyScore * 0.2;
    maxScore += 0.2;

    // 异常值评分 (0-0.1)
    const anomalyRatio = analysis.anomalies.length / records.length;
    const anomalyScore = Math.max(0, 1 - anomalyRatio * 2); // 异常值超过50%严重扣分
    score += anomalyScore * 0.1;
    maxScore += 0.1;

    const finalScore = Math.max(0, Math.min(1, score / maxScore));
    console.log(`📊 数据质量评分详情: 总分 ${(finalScore * 100).toFixed(1)}%`);
    
    return finalScore;
  }

  // ================ 辅助方法 ================

  /**
   * 计算平均值
   */
  calculateAverage(values) {
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  /**
   * 计算方差
   */
  calculateVariance(values, average) {
    const squaredDiffs = values.map(val => Math.pow(val - average, 2));
    return this.calculateAverage(squaredDiffs);
  }

  /**
   * 计算趋势
   */
  calculateTrend(values) {
    if (values.length < 3) return 'stable';
    
    // 简单线性回归计算趋势
    const n = values.length;
    const xValues = values.map((_, i) => i);
    const yValues = values;
    
    const xMean = this.calculateAverage(xValues);
    const yMean = this.calculateAverage(yValues);
    
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < n; i++) {
      numerator += (xValues[i] - xMean) * (yValues[i] - yMean);
      denominator += Math.pow(xValues[i] - xMean, 2);
    }
    
    const slope = denominator === 0 ? 0 : numerator / denominator;
    
    if (Math.abs(slope) < 0.1) return 'stable';
    return slope > 0 ? 'increasing' : 'decreasing';
  }

  /**
   * 提取周期长度
   */
  extractCycleLengths(records) {
    const cycleLengths = [];
    for (let i = 1; i < records.length; i++) {
      const prevStart = new Date(records[i-1].startDate);
      const currentStart = new Date(records[i].startDate);
      const cycleLength = DateUtils.daysBetween(prevStart, currentStart);
      
      if (cycleLength >= 15 && cycleLength <= 45) {
        cycleLengths.push({
          value: cycleLength,
          recordId: records[i].id,
          type: 'cycle_length'
        });
      }
    }
    return cycleLengths;
  }

  /**
   * 检测统计异常值
   */
  detectStatisticalAnomalies(dataPoints, type) {
    if (dataPoints.length < 3) return [];
    
    const values = dataPoints.map(dp => dp.value);
    const mean = this.calculateAverage(values);
    const variance = this.calculateVariance(values, mean);
    const stdDev = Math.sqrt(variance);
    
    const anomalies = [];
    
    dataPoints.forEach(dp => {
      const zScore = Math.abs(dp.value - mean) / stdDev;
      if (zScore > this.anomalyThreshold) {
        anomalies.push({
          recordId: dp.recordId,
          type: type,
          value: dp.value,
          expectedRange: [mean - 2 * stdDev, mean + 2 * stdDev],
          severity: zScore > 3 ? 'high' : 'medium'
        });
      }
    });
    
    return anomalies;
  }

  /**
   * 识别稳定性模式
   */
  identifyStabilityPattern(records) {
    const cycleLengths = this.extractCycleLengths(records).map(cl => cl.value);
    if (cycleLengths.length < 3) return null;
    
    const variance = this.calculateVariance(cycleLengths, this.calculateAverage(cycleLengths));
    const stability = Math.max(0, 1 - (variance / 25)); // 方差25以上认为不稳定
    
    if (stability > 0.7) {
      return {
        type: 'stability',
        description: '周期长度稳定',
        confidence: stability,
        details: { variance, averageCycle: this.calculateAverage(cycleLengths) }
      };
    }
    
    return null;
  }

  /**
   * 识别趋势模式
   */
  identifyTrendPattern(records) {
    const cycleLengths = this.extractCycleLengths(records).map(cl => cl.value);
    const trend = this.calculateTrend(cycleLengths);
    
    if (trend !== 'stable') {
      return {
        type: 'trend',
        description: `周期长度呈${trend === 'increasing' ? '增长' : '缩短'}趋势`,
        confidence: 0.8,
        details: { trend, dataPoints: cycleLengths.length }
      };
    }
    
    return null;
  }

  /**
   * 识别周期性模式
   */
  identifyCyclicPattern(records) {
    // 简化的周期性检测，实际可以用更复杂的频域分析
    if (records.length < 6) return null;
    
    const cycleLengths = this.extractCycleLengths(records).map(cl => cl.value);
    const variance = this.calculateVariance(cycleLengths, this.calculateAverage(cycleLengths));
    
    // 如果方差适中，可能存在周期性变化
    if (variance > 5 && variance < 20) {
      return {
        type: 'cyclic',
        description: '检测到可能的周期性变化',
        confidence: 0.6,
        details: { variance, pattern: 'irregular_cycle' }
      };
    }
    
    return null;
  }

  /**
   * 计算月度统计
   */
  calculateMonthlyStatistics(records) {
    const monthlyData = {};
    
    records.forEach(record => {
      const month = new Date(record.startDate).getMonth() + 1;
      if (!monthlyData[month]) {
        monthlyData[month] = { cycles: [], durations: [] };
      }
      
      if (record.duration) {
        monthlyData[month].durations.push(record.duration);
      }
    });
    
    // 计算每月平均值
    const monthlyStats = {};
    Object.keys(monthlyData).forEach(month => {
      const data = monthlyData[month];
      monthlyStats[month] = {
        avgDuration: data.durations.length > 0 ? this.calculateAverage(data.durations) : null,
        recordCount: data.durations.length
      };
    });
    
    return monthlyStats;
  }

  /**
   * 计算季节性变化
   */
  calculateSeasonalVariation(monthlyStats) {
    const months = Object.keys(monthlyStats).map(Number);
    const durations = months
      .map(month => monthlyStats[month].avgDuration)
      .filter(duration => duration !== null);
    
    if (durations.length < 4) {
      return { significance: 0 };
    }
    
    const overall = this.calculateAverage(durations);
    const variance = this.calculateVariance(durations, overall);
    const significance = Math.min(1, variance / 4); // 方差4以上认为有季节性
    
    // 找出峰值和低谷月份
    const sortedMonths = months
      .filter(month => monthlyStats[month].avgDuration !== null)
      .sort((a, b) => monthlyStats[b].avgDuration - monthlyStats[a].avgDuration);
    
    return {
      significance,
      peakMonths: sortedMonths.slice(0, 2),
      lowMonths: sortedMonths.slice(-2)
    };
  }
}

module.exports = HistoricalDataAnalyzer;
 