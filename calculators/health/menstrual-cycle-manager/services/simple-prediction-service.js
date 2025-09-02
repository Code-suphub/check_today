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
    const lastStartDate = new Date(lastPeriod.startDate); // 从最后经期开始日期计算
    
    // 生成未来的周期
    for (let i = 1; i <= monthsAhead * 2; i++) { // 每月可能有2个周期
      // 从最后经期开始日期计算下一个周期开始日期
      const nextStartDate = new Date(lastStartDate);
      nextStartDate.setDate(nextStartDate.getDate() + (i * prediction.cycleLength));
      
      const nextEndDate = new Date(nextStartDate);
      nextEndDate.setDate(nextEndDate.getDate() + prediction.periodDuration - 1);
      
      const cycle = {
        id: `predicted_cycle_${i}_${Date.now()}`,
        periodStart: this.formatDate(nextStartDate),
        periodEnd: this.formatDate(nextEndDate),
        cycleLength: prediction.cycleLength,
        duration: prediction.periodDuration,
        isPredicted: true,
        confidence: prediction.confidence,
        source: prediction.source,
        generatedAt: new Date().toISOString()
      };
      
      futureCycles.push(cycle);
      
      // 如果超过指定月份范围，停止生成
      const monthsDiff = (nextStartDate.getFullYear() - lastStartDate.getFullYear()) * 12 + 
                        (nextStartDate.getMonth() - lastStartDate.getMonth());
      if (monthsDiff >= monthsAhead) {
        break;
      }
    }
    
    console.log(`📅 生成了 ${futureCycles.length} 个预测周期`);
    console.log('🔍 预测周期详情:', futureCycles.map(c => ({
      start: c.periodStart,
      end: c.periodEnd,
      cycleLength: c.cycleLength
    })));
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
    // 使用字符串构造来避免时区问题
    const monthStart = new Date(`${year}-${month.padStart(2, '0')}-01`);
    const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
    const monthEnd = new Date(`${year}-${month.padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`);
    
    const monthData = {
      yearMonth,
      predictions: [],
      phaseData: new Map() // 日期 -> 阶段信息
    };
    
    console.log(`🔍 处理 ${yearMonth} 月份预测数据, 月份范围: ${this.formatDate(monthStart)} 到 ${this.formatDate(monthEnd)}`);
    
    // 找到该月涉及的预测周期 (包括跨月的周期)
    futureCycles.forEach((cycle, index) => {
      
      // 计算这个周期的完整阶段范围
      const phaseRanges = this.calculatePhaseRanges(cycle);
      
      // 检查是否有任何阶段与该月重叠
      let hasOverlap = false;
      for (const [phaseName, range] of Object.entries(phaseRanges)) {
        if (range && range.start && range.end) {
          const phaseStart = new Date(range.start);
          const phaseEnd = new Date(range.end);
          
          // 检查阶段范围是否与目标月份有重叠
          if (phaseStart <= monthEnd && phaseEnd >= monthStart) {
            hasOverlap = true;
            console.log(`📅 周期${index + 1} 的 ${phaseName} 阶段 (${range.start} 到 ${range.end}) 与 ${yearMonth} 有重叠`);
            break;
          }
        }
      }
      
      if (hasOverlap) {
        monthData.predictions.push(cycle);
        // 生成该周期在本月的所有阶段数据
        this.generateCyclePhases(cycle, monthStart, monthEnd, monthData.phaseData);
      }
    });
    
    console.log(`📊 ${yearMonth} 最终结果: ${monthData.predictions.length}个预测周期, ${monthData.phaseData.size}个阶段日期`);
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
    const cycleStart = new Date(cycle.periodStart);
    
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
    const periodStart = new Date(cycle.periodStart);
    const periodEnd = new Date(cycle.periodEnd);
    
    console.log('🔄 计算预测周期阶段:', {
      periodStart: cycle.periodStart,
      periodEnd: cycle.periodEnd,
      cycleLength: cycle.cycleLength
    });
    
    // 1. 经期阶段（预测经期）
    const predictedPeriod = {
      start: cycle.periodStart,
      end: cycle.periodEnd
    };
    
    // 2. 计算剩余天数分配
    const periodDuration = cycle.duration;
    const cycleLength = cycle.cycleLength;
    const remainingDays = cycleLength - periodDuration; // 经期后剩余天数
    
    console.log(`📊 周期分配计算: 总长度${cycleLength}天, 经期${periodDuration}天, 剩余${remainingDays}天`);
    
    // 3. 从配置读取易孕期参数
    const cycleConfig = require('../config/cycle-config');
    const beforeOvulationDays = cycleConfig.parameters.fertileWindow.beforeOvulation || 3;
    const afterOvulationDays = cycleConfig.parameters.fertileWindow.afterOvulation || 3;
    const fertileWindowDays = beforeOvulationDays + 1 + afterOvulationDays; // 排卵前 + 排卵日 + 排卵后
    const safeWindowDays = remainingDays - fertileWindowDays; // 安全期总天数
    
    // 4. 安全期按比例分配
    const safeBeforeRatio = cycleConfig.parameters.adaptivePhaseAllocation.safePhaseAllocation.safeBeforeRatio || 0.4;
    const safeBeforeDays = Math.round(safeWindowDays * safeBeforeRatio);
    const safeAfterDays = safeWindowDays - safeBeforeDays;
    
    console.log(`📊 阶段分配: 前安全期${safeBeforeDays}天, 易孕期${fertileWindowDays}天, 后安全期${safeAfterDays}天`);
    
    // 5. 计算各阶段日期范围
    // 经期结束后的第一天开始前安全期
    const safeBeforeStartDate = new Date(periodEnd);
    safeBeforeStartDate.setDate(safeBeforeStartDate.getDate() + 1);
    
    // 前安全期
    const safeBeforeEndDate = new Date(safeBeforeStartDate);
    safeBeforeEndDate.setDate(safeBeforeEndDate.getDate() + safeBeforeDays - 1);
    
    // 易孕期（前安全期结束后开始）
    const fertileStartDate = new Date(safeBeforeEndDate);
    fertileStartDate.setDate(fertileStartDate.getDate() + 1);
    const fertileEndDate = new Date(fertileStartDate);
    fertileEndDate.setDate(fertileEndDate.getDate() + fertileWindowDays - 1);
    
    // 排卵日（基于配置的beforeOvulation天数）
    const ovulationDate = new Date(fertileStartDate);
    ovulationDate.setDate(ovulationDate.getDate() + beforeOvulationDays - 1); // 排卵前N天后的排卵日
    
    // 后安全期（易孕期结束后开始）
    const safeAfterStartDate = new Date(fertileEndDate);
    safeAfterStartDate.setDate(safeAfterStartDate.getDate() + 1);
    const safeAfterEndDate = new Date(safeAfterStartDate);
    safeAfterEndDate.setDate(safeAfterEndDate.getDate() + safeAfterDays - 1);
    
    const phases = {
      'predicted-period': predictedPeriod,
      'safe-before': {
        start: this.formatDate(safeBeforeStartDate),
        end: this.formatDate(safeBeforeEndDate)
      },
      'fertile': {
        start: this.formatDate(fertileStartDate),
        end: this.formatDate(fertileEndDate)
      },
      'ovulation': {
        start: this.formatDate(ovulationDate),
        end: this.formatDate(ovulationDate)
      },
      'safe-after': {
        start: this.formatDate(safeAfterStartDate),
        end: this.formatDate(safeAfterEndDate)
      }
    };
    
    console.log('📊 预测阶段计算结果:', phases);
    return phases;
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