/**
 * 实时计算服务
 * 基于最后实际经期实时计算所有周期信息，不依赖预测数据存储
 */
class RealtimeCalculator {
  constructor() {
    // 从配置文件读取参数
    this.cycleConfig = require('../config/cycle-config');
    
    this.config = {
      cycleLength: this.cycleConfig.parameters.normalCycleRange.average || 28,
      periodDuration: this.cycleConfig.parameters.menstrualDuration.average || 5,
      fertileWindow: this.cycleConfig.parameters.fertileWindow.fixedDuration || 6,
      safeBeforeRatio: this.cycleConfig.parameters.adaptivePhaseAllocation.safePhaseAllocation.safeBeforeRatio || 0.4
    };
    
    // 添加缓存机制
    this.predictionCache = new Map();
    this.cycleCache = new Map();
    this.lastRecordsHash = null;
    
    // console.log('⚙️ RealtimeCalculator 配置加载:', this.config);
  }

  /**
   * 基于最后实际经期计算指定日期的周期信息
   * @param {string} targetDate 目标日期 YYYY-MM-DD
   * @param {Array} actualRecords 实际经期记录列表
   * @returns {Object|null} 周期信息或null
   */
  calculateDateInfo(targetDate, actualRecords) {
    const target = new Date(targetDate);
    
    // 1. 检查是否在实际经期范围内
    const actualInfo = this.getActualPeriodInfo(targetDate, actualRecords);
    if (actualInfo) {
      return actualInfo;
    }
    
    // 2. 获取预测基准经期（优先进行中的，其次完整的）
    const lastPeriod = this.getLastPeriodForPrediction(actualRecords);
    if (!lastPeriod) {
      return null; // 没有历史数据
    }
    
    // 2.1. 检查目标日期是否早于最早的实际经期，如果是则返回null触发兜底策略
    const earliestRecord = actualRecords
      .filter(record => record.isManualInput && record.startDate)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];
    
    if (earliestRecord && target < new Date(earliestRecord.startDate)) {
      return null; // 早于最早实际经期，触发兜底策略
    }
    
    // 3. 预测核心参数
    const prediction = this.predictParameters(actualRecords);
    
    // 4. 计算目标日期所在的预测周期
    const cycleInfo = this.findTargetCycle(targetDate, lastPeriod, prediction);
    if (!cycleInfo) {
      return null;
    }
    
    // 5. 计算目标日期在预测周期中的阶段
    return this.calculatePhaseAtDate(targetDate, cycleInfo, prediction);
  }

  /**
   * 检查指定日期是否在实际经期记录中
   */
  getActualPeriodInfo(targetDate, actualRecords) {
    for (const record of actualRecords) {
      if (record.isManualInput && record.startDate && record.endDate) {
        const startDate = new Date(record.startDate);
        const endDate = new Date(record.endDate);
        const target = new Date(targetDate);
        
        if (target >= startDate && target <= endDate) {
          const dayOfCycle = Math.floor((target - startDate) / (1000 * 60 * 60 * 24)) + 1;
          return {
            periodId: record.id,
            phase: 'menstrual',
            dayOfCycle: dayOfCycle,
            isManual: true,
            isPredicted: false,
            confidence: 1.0,
            updatedAt: record.updatedAt
          };
        }
      }
    }
    return null;
  }

  /**
   * 获取最后一次完整的经期记录（用于预测基准）
   */
  getLastCompletedPeriod(actualRecords) {
    const completedRecords = actualRecords
      .filter(record => record.isManualInput && record.startDate && record.endDate)
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    
    return completedRecords.length > 0 ? completedRecords[0] : null;
  }

  /**
   * 获取用于预测的基准经期（优先进行中的，其次完整的）
   */
  getLastPeriodForPrediction(actualRecords) {
    const allRecords = actualRecords
      .filter(record => record.isManualInput && record.startDate)
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    
    if (allRecords.length === 0) {
      return null;
    }
    
    // 检查是否有进行中的经期（选择最新的）
    const ongoingPeriods = allRecords.filter(record => record.startDate && !record.endDate);
    if (ongoingPeriods.length > 0) {
      const latestOngoing = ongoingPeriods.sort((a, b) => new Date(b.startDate) - new Date(a.startDate))[0];
      console.log(`🔮 使用最新进行中的经期作为预测基准: ${latestOngoing.startDate}`);
      return latestOngoing;
    }
    
    // 没有进行中的经期，使用最后完整的
    const lastCompleted = this.getLastCompletedPeriod(actualRecords);
    if (lastCompleted) {
      console.log(`🔮 使用完整经期作为预测基准: ${lastCompleted.startDate} 到 ${lastCompleted.endDate}`);
    }
    return lastCompleted;
  }

  /**
   * 预测核心参数
   */
  predictParameters(actualRecords) {
    // 检查缓存
    const recordsHash = this.hashRecords(actualRecords);
    if (recordsHash === this.lastRecordsHash && this.predictionCache.has('parameters')) {
      return this.predictionCache.get('parameters');
    }
    
    const completedRecords = actualRecords
      .filter(record => record.isManualInput && record.startDate && record.endDate)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      
    const allRecords = actualRecords
      .filter(record => record.isManualInput && record.startDate)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    let prediction = {
      cycleLength: this.config.cycleLength,
      periodDuration: this.config.periodDuration,
      confidence: 0.3
    };

    if (allRecords.length === 0) {
      return prediction;
    }

    // 检查是否有进行中的经期，并尝试基于它计算实际周期长度
    // 选择最新的进行中经期
    const ongoingPeriods = allRecords.filter(record => record.startDate && !record.endDate);
    const ongoingPeriod = ongoingPeriods.length > 0 ? 
      ongoingPeriods.sort((a, b) => new Date(b.startDate) - new Date(a.startDate))[0] : null;
    
    // 用于标记是否已基于进行中经期计算了周期长度
    let hasOngoingCycleLength = false;
    
    if (ongoingPeriod && completedRecords.length > 0) {
      // 找到进行中经期之前的最后一个完整记录
      const lastCompleted = completedRecords
        .filter(record => new Date(record.startDate) < new Date(ongoingPeriod.startDate))
        .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))[0];
      
      if (lastCompleted) {
        const prevStart = new Date(lastCompleted.startDate);
        const currentStart = new Date(ongoingPeriod.startDate);
        const actualCycleLength = Math.round((currentStart - prevStart) / (1000 * 60 * 60 * 24));
        
        if (actualCycleLength > 15 && actualCycleLength < 45) { // 合理范围
          prediction.cycleLength = actualCycleLength;
          prediction.confidence = 0.8;
          hasOngoingCycleLength = true;
          console.log(`🔍 基于进行中经期计算周期长度: ${actualCycleLength}天 (${lastCompleted.startDate} -> ${ongoingPeriod.startDate})`);
        }
      }
    }

    if (completedRecords.length === 0) {
      return prediction;
    }

    if (completedRecords.length === 1) {
      prediction.periodDuration = completedRecords[0].duration || this.config.periodDuration;
      if (prediction.confidence < 0.5) prediction.confidence = 0.5;
      return prediction;
    }

    // 多条记录计算平均值
    const cycles = [];
    const durations = [];

    // 计算周期长度
    for (let i = 1; i < completedRecords.length; i++) {
      const prevStart = new Date(completedRecords[i - 1].startDate);
      const currentStart = new Date(completedRecords[i].startDate);
      const cycleLength = Math.round((currentStart - prevStart) / (1000 * 60 * 60 * 24));
      
      if (cycleLength > 20 && cycleLength < 40) {
        cycles.push(cycleLength);
      }
    }

    // 计算经期持续时间
    completedRecords.forEach(record => {
      if (record.duration && record.duration > 2 && record.duration < 10) {
        durations.push(record.duration);
      }
    });

    if (cycles.length > 0 && !hasOngoingCycleLength) {
      prediction.cycleLength = Math.round(cycles.reduce((sum, val) => sum + val, 0) / cycles.length);
      console.log(`🔍 基于完整记录平均值计算周期长度: ${prediction.cycleLength}天`);
    }

    if (durations.length > 0) {
      prediction.periodDuration = Math.round(durations.reduce((sum, val) => sum + val, 0) / durations.length);
    }

    prediction.confidence = Math.min(0.9, 0.4 + ((cycles.length + durations.length) * 0.1));
    
    // 保存到缓存
    this.predictionCache.set('parameters', prediction);
    this.lastRecordsHash = recordsHash;
    
    return prediction;
  }

  /**
   * 生成记录的哈希值用于缓存检查
   */
  hashRecords(records) {
    if (!records || records.length === 0) return 'empty';
    
    const recordsData = records
      .filter(record => record.isManualInput)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .map(record => `${record.id}:${record.startDate}:${record.endDate}:${record.lastUpdated}`)
      .join('|');
    
    // 简单的哈希函数
    let hash = 0;
    for (let i = 0; i < recordsData.length; i++) {
      const char = recordsData.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }

  /**
   * 清除缓存
   */
  clearCache() {
    this.predictionCache.clear();
    this.cycleCache.clear();
    this.lastRecordsHash = null;
  }

  /**
   * 找到目标日期所在的预测周期
   */
  findTargetCycle(targetDate, lastPeriod, prediction) {
    const target = new Date(targetDate);
    const lastStart = new Date(lastPeriod.startDate);
    
    // 如果是进行中的经期，需要计算下一个周期的开始时间
    const isOngoingPeriod = lastPeriod.startDate && !lastPeriod.endDate;
    let firstFutureCycleStart;
    
    if (isOngoingPeriod) {
      // 进行中的经期：下个周期 = 当前开始 + 周期长度
      firstFutureCycleStart = new Date(lastStart);
      firstFutureCycleStart.setDate(firstFutureCycleStart.getDate() + prediction.cycleLength);
      console.log(`📅 进行中经期预测基准: ${lastPeriod.startDate} + ${prediction.cycleLength}天 = ${this.formatDate(firstFutureCycleStart)}`);
    } else {
      // 完整经期：下个周期 = 开始日期 + 周期长度
      firstFutureCycleStart = new Date(lastStart);
      firstFutureCycleStart.setDate(firstFutureCycleStart.getDate() + prediction.cycleLength);
    }
    
    // 计算目标日期距离第一个未来周期的天数
    const daysSinceFirstFuture = Math.floor((target - firstFutureCycleStart) / (1000 * 60 * 60 * 24));
    
    if (daysSinceFirstFuture < 0) {
      // 目标日期在第一个未来周期之前，创建过渡期预测
      // 这种情况下，目标日期应该被视为当前周期的后安全期延续
      const daysBeforeFirstFuture = Math.abs(daysSinceFirstFuture);
      const transitionCycleStart = new Date(firstFutureCycleStart);
      transitionCycleStart.setDate(transitionCycleStart.getDate() - prediction.cycleLength);
      
      // 计算在当前过渡周期中的天数
      const dayInTransitionCycle = Math.floor((target - transitionCycleStart) / (1000 * 60 * 60 * 24));
      
      return {
        cycleIndex: 0, // 过渡周期标记为0
        cycleStart: this.formatDate(transitionCycleStart),
        periodStart: this.formatDate(transitionCycleStart), // 过渡期开始
        periodEnd: this.formatDate(new Date(transitionCycleStart.getTime() + (prediction.periodDuration - 1) * 24 * 60 * 60 * 1000)),
        dayInCycle: dayInTransitionCycle + 1,
        cycleLength: prediction.cycleLength,
        periodDuration: prediction.periodDuration,
        isTransition: true // 标记为过渡期
      };
    }
    
    // 计算目标日期在第几个未来周期
    const cycleIndex = Math.floor(daysSinceFirstFuture / prediction.cycleLength);
    const dayInCycle = daysSinceFirstFuture % prediction.cycleLength;
    
    // 计算这个周期的开始和结束日期
    const cycleStart = new Date(firstFutureCycleStart);
    cycleStart.setDate(cycleStart.getDate() + (cycleIndex * prediction.cycleLength));
    
    const periodStart = new Date(cycleStart);
    const periodEnd = new Date(cycleStart);
    periodEnd.setDate(periodEnd.getDate() + prediction.periodDuration - 1);
    
    return {
      cycleIndex: cycleIndex + 1, // 从1开始（未来周期）
      cycleStart: this.formatDate(cycleStart),
      periodStart: this.formatDate(periodStart),
      periodEnd: this.formatDate(periodEnd),
      dayInCycle: dayInCycle + 1, // 从1开始
      cycleLength: prediction.cycleLength,
      periodDuration: prediction.periodDuration
    };
  }

  /**
   * 计算目标日期在预测周期中的阶段
   */
  calculatePhaseAtDate(targetDate, cycleInfo, prediction) {
    const target = new Date(targetDate);
    const periodStart = new Date(cycleInfo.periodStart);
    const periodEnd = new Date(cycleInfo.periodEnd);
    
    // 1. 检查是否在预测经期内
    if (target >= periodStart && target <= periodEnd) {
      const dayOfPeriod = Math.floor((target - periodStart) / (1000 * 60 * 60 * 24)) + 1;
      return {
        periodId: `predicted_cycle_${cycleInfo.cycleIndex}`,
        phase: 'predicted-period',
        dayOfCycle: cycleInfo.dayInCycle,
        isManual: false,
        isPredicted: true,
        confidence: prediction.confidence,
        updatedAt: new Date().toISOString()
      };
    }
    
    // 2. 计算其他阶段
    const phases = this.calculateCyclePhases(cycleInfo, prediction);
    
    // 优先检查排卵日（避免被易孕期覆盖）
    if (phases.ovulation && phases.ovulation.start && phases.ovulation.end) {
      const ovulationStart = new Date(phases.ovulation.start);
      const ovulationEnd = new Date(phases.ovulation.end);
      
      if (target >= ovulationStart && target <= ovulationEnd) {
        return {
          periodId: `predicted_cycle_${cycleInfo.cycleIndex}`,
          phase: 'ovulation',
          dayOfCycle: cycleInfo.dayInCycle,
          isManual: false,
          isPredicted: true,
          confidence: prediction.confidence,
          updatedAt: new Date().toISOString()
        };
      }
    }
    
    // 检查其他阶段（除了已检查的排卵日）
    for (const [phaseName, range] of Object.entries(phases)) {
      if (phaseName === 'ovulation') continue; // 已检查过
      
      if (range && range.start && range.end) {
        const phaseStart = new Date(range.start);
        const phaseEnd = new Date(range.end);
        
        if (target >= phaseStart && target <= phaseEnd) {
          return {
            periodId: `predicted_cycle_${cycleInfo.cycleIndex}`,
            phase: phaseName,
            dayOfCycle: cycleInfo.dayInCycle,
            isManual: false,
            isPredicted: true,
            confidence: prediction.confidence,
            updatedAt: new Date().toISOString()
          };
        }
      }
    }
    
    return null; // 不在任何阶段内
  }

  /**
   * 计算预测周期的各个阶段范围
   */
  calculateCyclePhases(cycleInfo, prediction) {
    const periodStart = new Date(cycleInfo.periodStart);
    const periodEnd = new Date(cycleInfo.periodEnd);
    
    // 计算剩余天数分配
    const remainingDays = prediction.cycleLength - prediction.periodDuration;
    const fertileWindowDays = this.config.fertileWindow;
    const safeWindowDays = remainingDays - fertileWindowDays;
    
    // 安全期按比例分配
    const safeBeforeDays = Math.round(safeWindowDays * this.config.safeBeforeRatio);
    const safeAfterDays = safeWindowDays - safeBeforeDays;
    
    // 前安全期（经期结束后）
    const safeBeforeStart = new Date(periodEnd);
    safeBeforeStart.setDate(safeBeforeStart.getDate() + 1);
    const safeBeforeEnd = new Date(safeBeforeStart);
    safeBeforeEnd.setDate(safeBeforeEnd.getDate() + safeBeforeDays - 1);
    
    // 先计算排卵日位置（在安全期结束后的固定位置）
    const beforeOvulationDays = this.cycleConfig.parameters.fertileWindow.beforeOvulation || 3;
    const afterOvulationDays = this.cycleConfig.parameters.fertileWindow.afterOvulation || 3;
    
    // 排卵日 = 前安全期结束后 + beforeOvulation天 + 1
    const ovulationDate = new Date(safeBeforeEnd);
    ovulationDate.setDate(ovulationDate.getDate() + beforeOvulationDays + 1);
    
    // 基于排卵日计算易孕期范围
    const fertileStart = new Date(ovulationDate);
    fertileStart.setDate(fertileStart.getDate() - beforeOvulationDays);
    
    const fertileEnd = new Date(ovulationDate);
    fertileEnd.setDate(fertileEnd.getDate() + afterOvulationDays);
    
    // 后安全期 - 确保连续到下一个周期开始
    const safeAfterStart = new Date(fertileEnd);
    safeAfterStart.setDate(safeAfterStart.getDate() + 1);
    
    // 下一个周期开始日期
    const nextCycleStart = new Date(periodStart);
    nextCycleStart.setDate(nextCycleStart.getDate() + prediction.cycleLength);
    
    // 后安全期结束日期应该是下一个周期开始前一天
    const safeAfterEnd = new Date(nextCycleStart);
    safeAfterEnd.setDate(safeAfterEnd.getDate() - 1);
    
    // 验证日期连续性
    const phases = {
      'safe-before': {
        start: this.formatDate(safeBeforeStart),
        end: this.formatDate(safeBeforeEnd)
      },
      'fertile': {
        start: this.formatDate(fertileStart),
        end: this.formatDate(fertileEnd)
      },
      'ovulation': {
        start: this.formatDate(ovulationDate),
        end: this.formatDate(ovulationDate)
      },
      'safe-after': {
        start: this.formatDate(safeAfterStart),
        end: this.formatDate(safeAfterEnd)
      }
    };
    
    // 添加预测经期信息（仅用于完整性检查）
    phases['predicted-period'] = {
      start: this.formatDate(nextCycleStart),
      end: this.formatDate(new Date(nextCycleStart.getTime() + (prediction.periodDuration - 1) * 24 * 60 * 60 * 1000))
    };
    
    return phases;
  }

  /**
   * 检查日期是否在今天之后（用于确定是否显示虚线）
   */
  isAfterToday(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date > today;
  }

  /**
   * 格式化日期为 YYYY-MM-DD
   */
  formatDate(date) {
    return date.toISOString().split('T')[0];
  }
}

module.exports = RealtimeCalculator;