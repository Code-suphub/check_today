// 简单预测服务
// 只预测三个核心数值，通过计算生成日历数据

class SimplePredictionService {
  constructor() {
    // 预测参数的默认值
    this.defaultValues = {
      cycleLength: 28,        // 周期长度（天）
      periodDuration: 5,      // 经期持续时间（天）
      ovulationOffset: 14     // 排卵期距离下次经期的天数
    };
  }

  /**
   * 基于历史记录预测核心参数
   * @param {Array} historicalRecords 历史经期记录
   * @returns {Object} 预测参数
   */
  predictCoreParameters(historicalRecords) {
    console.log('🔮 开始简单预测 - 历史记录数量:', historicalRecords.length);
    
    // 过滤已完成的记录
    const completedRecords = historicalRecords
      .filter(record => record.isManualInput && record.endDate)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    
    console.log('📊 可用于预测的完整记录:', completedRecords.length);
    
    let prediction = {
      cycleLength: this.defaultValues.cycleLength,
      periodDuration: this.defaultValues.periodDuration,
      ovulationOffset: this.defaultValues.ovulationOffset,
      confidence: 0.3, // 默认置信度
      source: 'default'
    };
    
    if (completedRecords.length === 0) {
      console.log('📝 使用默认参数预测');
      return prediction;
    }
    
    if (completedRecords.length === 1) {
      // 只有1条记录，使用该记录的持续时间，其他用默认值
      const record = completedRecords[0];
      prediction.periodDuration = record.duration || this.defaultValues.periodDuration;
      prediction.confidence = 0.5;
      prediction.source = 'single_record';
      
      console.log('📊 单记录预测:', {
        periodDuration: prediction.periodDuration,
        cycleLength: prediction.cycleLength
      });
      
      return prediction;
    }
    
    // 多条记录，计算平均值
    const cycles = [];
    const durations = [];
    
    // 计算周期长度
    for (let i = 1; i < completedRecords.length; i++) {
      const prevRecord = completedRecords[i - 1];
      const currentRecord = completedRecords[i];
      
      const prevStart = new Date(prevRecord.startDate);
      const currentStart = new Date(currentRecord.startDate);
      const cycleLength = Math.round((currentStart - prevStart) / (1000 * 60 * 60 * 24));
      
      if (cycleLength > 20 && cycleLength < 40) { // 合理范围
        cycles.push(cycleLength);
      }
    }
    
    // 计算经期持续时间
    completedRecords.forEach(record => {
      if (record.duration && record.duration > 2 && record.duration < 10) { // 合理范围
        durations.push(record.duration);
      }
    });
    
    // 计算平均值
    if (cycles.length > 0) {
      prediction.cycleLength = Math.round(cycles.reduce((sum, val) => sum + val, 0) / cycles.length);
    }
    
    if (durations.length > 0) {
      prediction.periodDuration = Math.round(durations.reduce((sum, val) => sum + val, 0) / durations.length);
    }
    
    // 计算置信度
    const dataPoints = cycles.length + durations.length;
    prediction.confidence = Math.min(0.9, 0.4 + (dataPoints * 0.1));
    prediction.source = 'calculated';
    
    console.log('📈 多记录预测结果:', {
      cycleLength: prediction.cycleLength,
      periodDuration: prediction.periodDuration,
      ovulationOffset: prediction.ovulationOffset,
      confidence: prediction.confidence,
      cyclesAnalyzed: cycles.length,
      durationsAnalyzed: durations.length
    });
    
    return prediction;
  }

  /**
   * 基于最后一次经期和预测参数生成未来周期
   * @param {Object} lastPeriod 最后一次经期记录
   * @param {Object} prediction 预测参数
   * @param {number} monthsAhead 预测多少个月
   * @returns {Array} 预测的经期周期
   */
  generateFutureCycles(lastPeriod, prediction, monthsAhead = 6) {
    console.log('🗓️ 生成未来周期预测:', {
      lastPeriodStart: lastPeriod.startDate,
      lastPeriodEnd: lastPeriod.endDate,
      predictionParams: prediction
    });
    
    const futureCycles = [];
    const lastEndDate = new Date(lastPeriod.endDate);
    
    // 生成未来的周期
    for (let i = 1; i <= monthsAhead * 2; i++) { // 每月可能有2个周期
      const nextStartDate = new Date(lastEndDate);
      nextStartDate.setDate(nextStartDate.getDate() + (i * prediction.cycleLength));
      
      const nextEndDate = new Date(nextStartDate);
      nextEndDate.setDate(nextEndDate.getDate() + prediction.periodDuration - 1);
      
      const ovulationDate = new Date(nextStartDate);
      ovulationDate.setDate(ovulationDate.getDate() + (prediction.cycleLength - prediction.ovulationOffset));
      
      const cycle = {
        id: `predicted_cycle_${i}_${Date.now()}`,
        startDate: this.formatDate(nextStartDate),
        endDate: this.formatDate(nextEndDate),
        ovulationDate: this.formatDate(ovulationDate),
        cycleLength: prediction.cycleLength,
        duration: prediction.periodDuration,
        isPredicted: true,
        confidence: prediction.confidence,
        source: prediction.source,
        generatedAt: new Date().toISOString()
      };
      
      futureCycles.push(cycle);
      
      // 如果超过指定月份范围，停止生成
      const monthsDiff = (nextStartDate.getFullYear() - lastEndDate.getFullYear()) * 12 + 
                        (nextStartDate.getMonth() - lastEndDate.getMonth());
      if (monthsDiff >= monthsAhead) {
        break;
      }
    }
    
    console.log(`📅 生成了 ${futureCycles.length} 个预测周期`);
    return futureCycles;
  }

  /**
   * 获取指定月份的预测数据
   * @param {string} yearMonth 年月字符串 YYYY-MM
   * @param {Array} futureCycles 所有预测周期
   * @returns {Object} 该月的预测信息
   */
  getMonthPredictionData(yearMonth, futureCycles) {
    const [year, month] = yearMonth.split('-');
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);
    
    const monthData = {
      yearMonth,
      predictions: [],
      phaseData: new Map() // 日期 -> 阶段信息
    };
    
    // 找到该月涉及的预测周期
    futureCycles.forEach(cycle => {
      const cycleStart = new Date(cycle.startDate);
      const cycleEnd = new Date(cycle.endDate);
      const ovulationDate = new Date(cycle.ovulationDate);
      
      // 判断周期是否与该月重叠
      if ((cycleStart <= monthEnd && cycleEnd >= monthStart) ||
          (ovulationDate >= monthStart && ovulationDate <= monthEnd)) {
        
        monthData.predictions.push(cycle);
        
        // 生成该周期在本月的所有阶段数据
        this.generateCyclePhases(cycle, monthStart, monthEnd, monthData.phaseData);
      }
    });
    
    return monthData;
  }

  /**
   * 生成单个周期的阶段数据
   * @param {Object} cycle 周期信息
   * @param {Date} monthStart 月份开始日期
   * @param {Date} monthEnd 月份结束日期
   * @param {Map} phaseData 阶段数据映射
   */
  generateCyclePhases(cycle, monthStart, monthEnd, phaseData) {
    const cycleStart = new Date(cycle.startDate);
    const cycleEnd = new Date(cycle.endDate);
    const ovulationDate = new Date(cycle.ovulationDate);
    
    // 计算各阶段的日期范围
    const phases = this.calculatePhaseRanges(cycle);
    
    // 为每个阶段的每一天设置数据
    Object.entries(phases).forEach(([phaseName, range]) => {
      if (!range.start || !range.end) return;
      
      const phaseStart = new Date(range.start);
      const phaseEnd = new Date(range.end);
      
      // 遍历阶段内的每一天
      for (let date = new Date(phaseStart); date <= phaseEnd; date.setDate(date.getDate() + 1)) {
        // 只处理在当前月份内的日期
        if (date >= monthStart && date <= monthEnd) {
          const dateStr = this.formatDate(date);
          
          phaseData.set(dateStr, {
            periodId: cycle.id,
            phase: phaseName,
            dayOfCycle: this.calculateDayOfCycle(date, cycleStart, cycle.cycleLength),
            isManual: false,
            isPredicted: true,
            confidence: cycle.confidence,
            updatedAt: cycle.generatedAt
          });
        }
      }
    });
  }

  /**
   * 计算周期的各个阶段日期范围
   * @param {Object} cycle 周期信息
   * @returns {Object} 各阶段的日期范围
   */
  calculatePhaseRanges(cycle) {
    const startDate = new Date(cycle.startDate);
    const endDate = new Date(cycle.endDate);
    const ovulationDate = new Date(cycle.ovulationDate);
    
    // 经期
    const menstrualPhase = {
      start: this.formatDate(startDate),
      end: this.formatDate(endDate)
    };
    
    // 经期后安全期（到易孕期前）
    const safeBeforeStart = new Date(endDate);
    safeBeforeStart.setDate(safeBeforeStart.getDate() + 1);
    const safeBeforeEnd = new Date(ovulationDate);
    safeBeforeEnd.setDate(safeBeforeEnd.getDate() - 3); // 易孕期前3天
    
    const safeBeforePhase = {
      start: this.formatDate(safeBeforeStart),
      end: this.formatDate(safeBeforeEnd)
    };
    
    // 易孕期（排卵期前后3天）
    const fertileStart = new Date(ovulationDate);
    fertileStart.setDate(fertileStart.getDate() - 3);
    const fertileEnd = new Date(ovulationDate);
    fertileEnd.setDate(fertileEnd.getDate() + 2);
    
    const fertilePhase = {
      start: this.formatDate(fertileStart),
      end: this.formatDate(fertileEnd)
    };
    
    // 排卵期
    const ovulationPhase = {
      start: this.formatDate(ovulationDate),
      end: this.formatDate(ovulationDate)
    };
    
    // 易孕期后安全期（到下次经期前）
    const safeAfterStart = new Date(fertileEnd);
    safeAfterStart.setDate(safeAfterStart.getDate() + 1);
    const safeAfterEnd = new Date(startDate);
    safeAfterEnd.setDate(safeAfterEnd.getDate() + cycle.cycleLength - 1);
    
    const safeAfterPhase = {
      start: this.formatDate(safeAfterStart),
      end: this.formatDate(safeAfterEnd)
    };
    
    return {
      'predicted-period': menstrualPhase,
      'safe-before': safeBeforePhase,
      'fertile': fertilePhase,
      'ovulation': ovulationPhase,
      'safe-after': safeAfterPhase
    };
  }

  /**
   * 计算周期中的第几天
   */
  calculateDayOfCycle(currentDate, cycleStartDate, cycleLength) {
    const diffTime = currentDate - cycleStartDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return ((diffDays - 1) % cycleLength) + 1;
  }

  /**
   * 格式化日期为 YYYY-MM-DD
   */
  formatDate(date) {
    return date.toISOString().split('T')[0];
  }
}

module.exports = SimplePredictionService;