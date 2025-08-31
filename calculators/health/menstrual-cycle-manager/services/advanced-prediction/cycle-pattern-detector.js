// calculators/health/menstrual-cycle-manager/services/advanced-prediction/cycle-pattern-detector.js
// 周期模式检测器

const DateUtils = require('../../utils/date-utils');

/**
 * 周期模式检测器
 * 专门负责识别复杂的周期模式和规律
 */
class CyclePatternDetector {
  
  constructor() {
    this.minPatternLength = 3;        // 最小模式长度
    this.maxPatternLength = 6;        // 最大模式长度
    this.patternThreshold = 0.7;      // 模式置信度阈值
    this.seasonalMinMonths = 6;       // 季节性分析最少月数
  }

  /**
   * 检测所有模式
   * @param {Array} records 经期记录数组
   * @param {Object} historicalAnalysis 历史分析结果
   * @returns {Array} 检测到的模式数组
   */
  detectPatterns(records, historicalAnalysis) {
    console.log('🎯 开始复杂模式检测...');
    
    if (records.length < this.minPatternLength) {
      console.log('📊 记录不足，无法进行模式检测');
      return [];
    }

    const patterns = [];

    // 1. 周期性重复模式检测
    const cyclicPatterns = this.detectCyclicPatterns(records);
    patterns.push(...cyclicPatterns);

    // 2. 季节性模式检测
    const seasonalPatterns = this.detectSeasonalPatterns(records);
    patterns.push(...seasonalPatterns);

    // 3. 生活事件影响模式
    const eventPatterns = this.detectEventInfluencePatterns(records);
    patterns.push(...eventPatterns);

    // 4. 长期趋势模式
    const trendPatterns = this.detectLongTermTrends(records);
    patterns.push(...trendPatterns);

    // 5. 波动模式检测
    const volatilityPatterns = this.detectVolatilityPatterns(records, historicalAnalysis);
    patterns.push(...volatilityPatterns);

    // 6. 稳定性区间模式
    const stabilityPatterns = this.detectStabilityPeriods(records);
    patterns.push(...stabilityPatterns);

    console.log(`🎯 模式检测完成，发现 ${patterns.length} 种模式`);
    
    return this.rankPatterns(patterns);
  }

  /**
   * 检测周期性重复模式
   * @param {Array} records 经期记录
   * @returns {Array} 周期性模式
   */
  detectCyclicPatterns(records) {
    console.log('🔄 检测周期性重复模式...');
    
    const patterns = [];
    const cycleLengths = this.extractCycleLengths(records);
    
    if (cycleLengths.length < this.minPatternLength) return patterns;

    // 检测重复序列
    for (let patternLen = this.minPatternLength; patternLen <= Math.min(this.maxPatternLength, Math.floor(cycleLengths.length / 2)); patternLen++) {
      const repeatingPattern = this.findRepeatingPattern(cycleLengths, patternLen);
      
      if (repeatingPattern && repeatingPattern.confidence > this.patternThreshold) {
        patterns.push({
          type: 'cyclic_repetition',
          description: `检测到${patternLen}周期重复模式`,
          confidence: repeatingPattern.confidence,
          details: {
            patternLength: patternLen,
            pattern: repeatingPattern.pattern,
            occurrences: repeatingPattern.occurrences,
            avgCycleLength: this.calculateAverage(repeatingPattern.pattern)
          },
          predictive: true,
          priority: 'high'
        });
      }
    }

    console.log(`🔄 发现 ${patterns.length} 个周期性重复模式`);
    return patterns;
  }

  /**
   * 检测季节性模式
   * @param {Array} records 经期记录
   * @returns {Array} 季节性模式
   */
  detectSeasonalPatterns(records) {
    console.log('🌱 检测季节性模式...');
    
    const patterns = [];
    const timeSpanMonths = this.calculateTimeSpan(records);
    
    if (timeSpanMonths < this.seasonalMinMonths) {
      console.log('📊 时间跨度不足，无法检测季节性模式');
      return patterns;
    }

    // 按月份分组分析
    const monthlyData = this.groupByMonth(records);
    const seasonalVariation = this.analyzeSeasonalVariation(monthlyData);

    if (seasonalVariation.significance > 0.3) {
      patterns.push({
        type: 'seasonal',
        description: '检测到季节性变化模式',
        confidence: seasonalVariation.significance,
        details: {
          peakMonths: seasonalVariation.peakMonths,
          lowMonths: seasonalVariation.lowMonths,
          variation: seasonalVariation.monthlyAvg,
          amplitude: seasonalVariation.amplitude
        },
        predictive: true,
        priority: 'medium'
      });
    }

    // 季节性周期长度变化
    const cyclicSeasonality = this.detectCyclicSeasonality(records);
    if (cyclicSeasonality) {
      patterns.push(cyclicSeasonality);
    }

    console.log(`🌱 发现 ${patterns.length} 个季节性模式`);
    return patterns;
  }

  /**
   * 检测生活事件影响模式
   * @param {Array} records 经期记录
   * @returns {Array} 事件影响模式
   */
  detectEventInfluencePatterns(records) {
    console.log('📅 检测生活事件影响模式...');
    
    const patterns = [];
    
    // 检测突发变化（可能由生活事件引起）
    const suddenChanges = this.detectSuddenChanges(records);
    if (suddenChanges.length > 0) {
      patterns.push({
        type: 'sudden_change',
        description: '检测到周期突发变化',
        confidence: 0.8,
        details: {
          changes: suddenChanges,
          averageRecoveryTime: this.calculateRecoveryTime(records, suddenChanges)
        },
        predictive: false,
        priority: 'high'
      });
    }

    // 检测应激反应模式（连续短周期或长周期）
    const stressPatterns = this.detectStressPatterns(records);
    patterns.push(...stressPatterns);

    console.log(`📅 发现 ${patterns.length} 个生活事件影响模式`);
    return patterns;
  }

  /**
   * 检测长期趋势模式
   * @param {Array} records 经期记录
   * @returns {Array} 趋势模式
   */
  detectLongTermTrends(records) {
    console.log('📈 检测长期趋势模式...');
    
    const patterns = [];
    
    if (records.length < 6) return patterns;

    // 周期长度趋势
    const cycleTrend = this.analyzeLongTermTrend(records, 'cycle');
    if (cycleTrend.significance > 0.5) {
      patterns.push({
        type: 'long_term_cycle_trend',
        description: `周期长度呈${cycleTrend.direction}趋势`,
        confidence: cycleTrend.significance,
        details: {
          direction: cycleTrend.direction,
          slope: cycleTrend.slope,
          timespan: cycleTrend.timespan,
          projection: cycleTrend.projection
        },
        predictive: true,
        priority: 'medium'
      });
    }

    // 经期持续时间趋势
    const durationTrend = this.analyzeLongTermTrend(records, 'duration');
    if (durationTrend.significance > 0.5) {
      patterns.push({
        type: 'long_term_duration_trend',
        description: `经期持续时间呈${durationTrend.direction}趋势`,
        confidence: durationTrend.significance,
        details: {
          direction: durationTrend.direction,
          slope: durationTrend.slope,
          timespan: durationTrend.timespan
        },
        predictive: true,
        priority: 'low'
      });
    }

    console.log(`📈 发现 ${patterns.length} 个长期趋势模式`);
    return patterns;
  }

  /**
   * 检测波动模式
   * @param {Array} records 经期记录
   * @param {Object} historicalAnalysis 历史分析
   * @returns {Array} 波动模式
   */
  detectVolatilityPatterns(records, historicalAnalysis) {
    console.log('🌊 检测波动模式...');
    
    const patterns = [];
    const cycleLengths = this.extractCycleLengths(records);
    
    if (cycleLengths.length < 4) return patterns;

    // 计算滑动方差
    const volatilityWindow = 3;
    const volatilities = this.calculateSlidingVolatility(cycleLengths, volatilityWindow);
    
    // 检测高波动期
    const highVolatilityPeriods = this.identifyHighVolatilityPeriods(volatilities, records);
    if (highVolatilityPeriods.length > 0) {
      patterns.push({
        type: 'high_volatility',
        description: '检测到高波动期',
        confidence: 0.7,
        details: {
          periods: highVolatilityPeriods,
          avgVolatility: this.calculateAverage(volatilities),
          baseline: historicalAnalysis.cycleStats.variance
        },
        predictive: false,
        priority: 'medium'
      });
    }

    // 检测波动周期
    const volatilityCycle = this.detectVolatilityCycle(volatilities);
    if (volatilityCycle) {
      patterns.push(volatilityCycle);
    }

    console.log(`🌊 发现 ${patterns.length} 个波动模式`);
    return patterns;
  }

  /**
   * 检测稳定性区间
   * @param {Array} records 经期记录
   * @returns {Array} 稳定性模式
   */
  detectStabilityPeriods(records) {
    console.log('⚖️ 检测稳定性区间...');
    
    const patterns = [];
    const cycleLengths = this.extractCycleLengths(records);
    
    if (cycleLengths.length < 4) return patterns;

    const stabilityPeriods = this.findStabilityPeriods(cycleLengths, records);
    
    if (stabilityPeriods.length > 0) {
      const longestPeriod = stabilityPeriods.reduce((max, period) => 
        period.duration > max.duration ? period : max
      );

      patterns.push({
        type: 'stability_period',
        description: `检测到稳定期(${longestPeriod.duration}个周期)`,
        confidence: longestPeriod.confidence,
        details: {
          periods: stabilityPeriods,
          longestPeriod: longestPeriod,
          totalStableMonths: stabilityPeriods.reduce((sum, p) => sum + p.duration, 0)
        },
        predictive: true,
        priority: 'medium'
      });
    }

    console.log(`⚖️ 发现 ${patterns.length} 个稳定性模式`);
    return patterns;
  }

  // ================ 辅助分析方法 ================

  /**
   * 提取周期长度数组
   */
  extractCycleLengths(records) {
    const sortedRecords = records.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    const cycleLengths = [];
    
    for (let i = 1; i < sortedRecords.length; i++) {
      const prevDate = new Date(sortedRecords[i-1].startDate);
      const currentDate = new Date(sortedRecords[i].startDate);
      const cycleLength = DateUtils.daysBetween(prevDate, currentDate);
      
      if (cycleLength >= 15 && cycleLength <= 45) {
        cycleLengths.push(cycleLength);
      }
    }
    
    return cycleLengths;
  }

  /**
   * 寻找重复模式
   */
  findRepeatingPattern(cycleLengths, patternLength) {
    const patterns = {};
    
    // 提取所有可能的模式
    for (let i = 0; i <= cycleLengths.length - patternLength; i++) {
      const pattern = cycleLengths.slice(i, i + patternLength);
      const key = pattern.join(',');
      
      if (!patterns[key]) {
        patterns[key] = { pattern, occurrences: 0, positions: [] };
      }
      patterns[key].occurrences++;
      patterns[key].positions.push(i);
    }

    // 寻找最频繁的模式
    let bestPattern = null;
    let maxOccurrences = 0;
    
    Object.values(patterns).forEach(p => {
      if (p.occurrences > maxOccurrences && p.occurrences >= 2) {
        maxOccurrences = p.occurrences;
        bestPattern = p;
      }
    });

    if (bestPattern) {
      const confidence = bestPattern.occurrences / (cycleLengths.length - patternLength + 1);
      return {
        pattern: bestPattern.pattern,
        occurrences: bestPattern.occurrences,
        confidence: confidence
      };
    }

    return null;
  }

  /**
   * 计算时间跨度（月数）
   */
  calculateTimeSpan(records) {
    if (records.length < 2) return 0;
    
    const sortedRecords = records.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    const firstDate = new Date(sortedRecords[0].startDate);
    const lastDate = new Date(sortedRecords[sortedRecords.length - 1].startDate);
    
    return DateUtils.daysBetween(firstDate, lastDate) / 30;
  }

  /**
   * 按月份分组
   */
  groupByMonth(records) {
    const monthlyData = {};
    
    records.forEach(record => {
      const month = new Date(record.startDate).getMonth() + 1;
      if (!monthlyData[month]) {
        monthlyData[month] = [];
      }
      monthlyData[month].push(record);
    });
    
    return monthlyData;
  }

  /**
   * 分析季节性变化
   */
  analyzeSeasonalVariation(monthlyData) {
    const monthlyAvg = {};
    
    // 计算每月平均周期长度
    Object.keys(monthlyData).forEach(month => {
      const records = monthlyData[month];
      if (records.length > 1) {
        const cycleLengths = this.extractCycleLengths(records);
        monthlyAvg[month] = cycleLengths.length > 0 ? this.calculateAverage(cycleLengths) : null;
      }
    });

    const validAvgs = Object.values(monthlyAvg).filter(avg => avg !== null);
    if (validAvgs.length < 4) {
      return { significance: 0 };
    }

    const overallAvg = this.calculateAverage(validAvgs);
    const variance = this.calculateVariance(validAvgs, overallAvg);
    const significance = Math.min(1, variance / 10); // 方差10以上认为有显著季节性

    // 找出峰值和低谷月份
    const sortedMonths = Object.keys(monthlyAvg)
      .filter(month => monthlyAvg[month] !== null)
      .sort((a, b) => monthlyAvg[b] - monthlyAvg[a]);

    return {
      significance,
      monthlyAvg,
      peakMonths: sortedMonths.slice(0, 2).map(Number),
      lowMonths: sortedMonths.slice(-2).map(Number),
      amplitude: validAvgs.length > 0 ? Math.max(...validAvgs) - Math.min(...validAvgs) : 0
    };
  }

  /**
   * 检测周期性季节性
   */
  detectCyclicSeasonality(records) {
    // 简化实现：检测春秋两季的周期变化
    const springRecords = records.filter(r => {
      const month = new Date(r.startDate).getMonth() + 1;
      return month >= 3 && month <= 5;
    });
    
    const autumnRecords = records.filter(r => {
      const month = new Date(r.startDate).getMonth() + 1;
      return month >= 9 && month <= 11;
    });

    if (springRecords.length >= 2 && autumnRecords.length >= 2) {
      const springCycles = this.extractCycleLengths(springRecords);
      const autumnCycles = this.extractCycleLengths(autumnRecords);
      
      if (springCycles.length > 0 && autumnCycles.length > 0) {
        const springAvg = this.calculateAverage(springCycles);
        const autumnAvg = this.calculateAverage(autumnCycles);
        const difference = Math.abs(springAvg - autumnAvg);
        
        if (difference > 2) {
          return {
            type: 'cyclic_seasonality',
            description: '春秋季节周期长度差异',
            confidence: Math.min(1, difference / 5),
            details: {
              springAvg,
              autumnAvg,
              difference
            },
            predictive: true,
            priority: 'low'
          };
        }
      }
    }

    return null;
  }

  /**
   * 检测突发变化
   */
  detectSuddenChanges(records) {
    const cycleLengths = this.extractCycleLengths(records);
    const changes = [];
    
    for (let i = 1; i < cycleLengths.length; i++) {
      const change = Math.abs(cycleLengths[i] - cycleLengths[i-1]);
      if (change > 7) { // 周期变化超过7天认为是突发变化
        changes.push({
          position: i,
          fromCycle: cycleLengths[i-1],
          toCycle: cycleLengths[i],
          change: change,
          date: records[i].startDate
        });
      }
    }
    
    return changes;
  }

  /**
   * 检测应激模式
   */
  detectStressPatterns(records) {
    const patterns = [];
    const cycleLengths = this.extractCycleLengths(records);
    
    // 检测连续短周期（可能的应激反应）
    let shortCycleCount = 0;
    let shortCycleStart = -1;
    
    cycleLengths.forEach((cycle, index) => {
      if (cycle < 25) {
        if (shortCycleCount === 0) shortCycleStart = index;
        shortCycleCount++;
      } else {
        if (shortCycleCount >= 2) {
          patterns.push({
            type: 'stress_short_cycles',
            description: `连续${shortCycleCount}个短周期`,
            confidence: Math.min(1, shortCycleCount / 4),
            details: {
              startIndex: shortCycleStart,
              count: shortCycleCount,
              avgLength: cycleLengths.slice(shortCycleStart, shortCycleStart + shortCycleCount)
                .reduce((sum, c) => sum + c, 0) / shortCycleCount
            },
            predictive: false,
            priority: 'medium'
          });
        }
        shortCycleCount = 0;
      }
    });

    return patterns;
  }

  /**
   * 分析长期趋势
   */
  analyzeLongTermTrend(records, type) {
    const values = type === 'cycle' 
      ? this.extractCycleLengths(records)
      : records.filter(r => r.duration).map(r => r.duration);
    
    if (values.length < 4) {
      return { significance: 0 };
    }

    // 简单线性回归
    const n = values.length;
    const xValues = Array.from({length: n}, (_, i) => i);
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
    const significance = Math.min(1, Math.abs(slope));
    
    if (significance > 0.3) {
      return {
        significance,
        direction: slope > 0 ? '增长' : '下降',
        slope,
        timespan: records.length,
        projection: yMean + slope * n // 下一个值的预测
      };
    }
    
    return { significance: 0 };
  }

  /**
   * 计算滑动波动率
   */
  calculateSlidingVolatility(values, windowSize) {
    const volatilities = [];
    
    for (let i = windowSize - 1; i < values.length; i++) {
      const window = values.slice(i - windowSize + 1, i + 1);
      const mean = this.calculateAverage(window);
      const variance = this.calculateVariance(window, mean);
      volatilities.push(Math.sqrt(variance));
    }
    
    return volatilities;
  }

  /**
   * 识别高波动期
   */
  identifyHighVolatilityPeriods(volatilities, records) {
    const threshold = this.calculateAverage(volatilities) * 1.5;
    const periods = [];
    
    let inHighVolatility = false;
    let start = -1;
    
    volatilities.forEach((vol, index) => {
      if (vol > threshold && !inHighVolatility) {
        inHighVolatility = true;
        start = index;
      } else if (vol <= threshold && inHighVolatility) {
        periods.push({
          start: start,
          end: index - 1,
          duration: index - start,
          avgVolatility: this.calculateAverage(volatilities.slice(start, index))
        });
        inHighVolatility = false;
      }
    });
    
    return periods;
  }

  /**
   * 检测波动周期
   */
  detectVolatilityCycle(volatilities) {
    // 简化实现：检测波动的周期性
    if (volatilities.length < 6) return null;
    
    const avg = this.calculateAverage(volatilities);
    const highPoints = volatilities.map((vol, i) => vol > avg ? i : -1).filter(i => i >= 0);
    
    if (highPoints.length >= 3) {
      const intervals = [];
      for (let i = 1; i < highPoints.length; i++) {
        intervals.push(highPoints[i] - highPoints[i-1]);
      }
      
      const avgInterval = this.calculateAverage(intervals);
      const variance = this.calculateVariance(intervals, avgInterval);
      
      if (variance < 2) { // 间隔比较规律
        return {
          type: 'volatility_cycle',
          description: `波动呈现${Math.round(avgInterval)}周期的规律`,
          confidence: 0.6,
          details: {
            avgInterval,
            variance,
            highPoints
          },
          predictive: true,
          priority: 'low'
        };
      }
    }
    
    return null;
  }

  /**
   * 寻找稳定期
   */
  findStabilityPeriods(cycleLengths, records) {
    const periods = [];
    const stabilityThreshold = 3; // 变化不超过3天认为稳定
    
    let stableStart = 0;
    let currentStableLength = 1;
    
    for (let i = 1; i < cycleLengths.length; i++) {
      const change = Math.abs(cycleLengths[i] - cycleLengths[i-1]);
      
      if (change <= stabilityThreshold) {
        currentStableLength++;
      } else {
        if (currentStableLength >= 3) {
          const stableCycles = cycleLengths.slice(stableStart, stableStart + currentStableLength);
          periods.push({
            start: stableStart,
            end: stableStart + currentStableLength - 1,
            duration: currentStableLength,
            avgCycle: this.calculateAverage(stableCycles),
            variance: this.calculateVariance(stableCycles, this.calculateAverage(stableCycles)),
            confidence: Math.min(1, currentStableLength / 6)
          });
        }
        stableStart = i;
        currentStableLength = 1;
      }
    }
    
    // 检查最后一个稳定期
    if (currentStableLength >= 3) {
      const stableCycles = cycleLengths.slice(stableStart, stableStart + currentStableLength);
      periods.push({
        start: stableStart,
        end: stableStart + currentStableLength - 1,
        duration: currentStableLength,
        avgCycle: this.calculateAverage(stableCycles),
        variance: this.calculateVariance(stableCycles, this.calculateAverage(stableCycles)),
        confidence: Math.min(1, currentStableLength / 6)
      });
    }
    
    return periods;
  }

  /**
   * 计算恢复时间
   */
  calculateRecoveryTime(records, changes) {
    if (changes.length === 0) return 0;
    
    const cycleLengths = this.extractCycleLengths(records);
    const recoveryTimes = [];
    
    changes.forEach(change => {
      // 寻找变化后回到正常的时间
      const normalRange = [25, 32]; // 正常周期范围
      let recoveryCount = 0;
      
      for (let i = change.position + 1; i < cycleLengths.length; i++) {
        if (cycleLengths[i] >= normalRange[0] && cycleLengths[i] <= normalRange[1]) {
          break;
        }
        recoveryCount++;
      }
      
      recoveryTimes.push(recoveryCount);
    });
    
    return recoveryTimes.length > 0 ? this.calculateAverage(recoveryTimes) : 0;
  }

  /**
   * 模式排序
   */
  rankPatterns(patterns) {
    const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
    
    return patterns.sort((a, b) => {
      // 优先级排序
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      // 置信度排序
      return b.confidence - a.confidence;
    });
  }

  // ================ 数学工具方法 ================

  calculateAverage(values) {
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  calculateVariance(values, average) {
    const squaredDiffs = values.map(val => Math.pow(val - average, 2));
    return this.calculateAverage(squaredDiffs);
  }
}

module.exports = CyclePatternDetector;