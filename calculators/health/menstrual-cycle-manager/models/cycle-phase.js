// calculators/health/menstrual-cycle-manager/models/cycle-phase.js
// 周期阶段数据模型

/**
 * 周期阶段模型类
 * 定义和管理月经周期的各个阶段
 */
class CyclePhase {
  
  /**
   * 周期阶段常量定义
   */
  static PHASES = {
    MENSTRUAL: 'menstrual',           // 实际经期
    PREDICTED_PERIOD: 'predicted-period', // 预测经期
    OVULATION: 'ovulation',           // 排卵期
    FERTILE: 'fertile',               // 易孕期
    SAFE_BEFORE: 'safe-before',       // 前安全期
    SAFE_AFTER: 'safe-after',         // 后安全期
    UNKNOWN: 'unknown'                // 未知阶段
  };

  /**
   * 阶段优先级（数字越大优先级越高）
   */
  static PRIORITIES = {
    [CyclePhase.PHASES.MENSTRUAL]: 10,
    [CyclePhase.PHASES.OVULATION]: 8,
    [CyclePhase.PHASES.FERTILE]: 7,
    [CyclePhase.PHASES.PREDICTED_PERIOD]: 5,
    [CyclePhase.PHASES.SAFE_AFTER]: 4,
    [CyclePhase.PHASES.SAFE_BEFORE]: 3,
    [CyclePhase.PHASES.UNKNOWN]: 1
  };

  constructor(phase, data = {}) {
    this.phase = phase;
    this.startDate = data.startDate || null;
    this.endDate = data.endDate || null;
    this.periodId = data.periodId || null;
    this.dayOfCycle = data.dayOfCycle || 0;
    this.isManual = data.isManual || false;
    this.confidence = data.confidence || 0;
    this.metadata = data.metadata || {};
  }

  /**
   * 验证阶段是否有效
   * @param {string} phase 阶段名称
   * @returns {boolean} 是否有效
   */
  static isValidPhase(phase) {
    return Object.values(CyclePhase.PHASES).includes(phase);
  }

  /**
   * 获取阶段的优先级
   * @param {string} phase 阶段名称
   * @returns {number} 优先级数值
   */
  static getPriority(phase) {
    return CyclePhase.PRIORITIES[phase] || 0;
  }

  /**
   * 比较两个阶段的优先级
   * @param {string} phase1 阶段1
   * @param {string} phase2 阶段2
   * @returns {number} 比较结果（-1, 0, 1）
   */
  static comparePriority(phase1, phase2) {
    const priority1 = CyclePhase.getPriority(phase1);
    const priority2 = CyclePhase.getPriority(phase2);
    
    if (priority1 < priority2) return -1;
    if (priority1 > priority2) return 1;
    return 0;
  }

  /**
   * 获取阶段的显示名称
   * @param {string} phase 阶段名称
   * @param {boolean} isPredicted 是否为预测数据
   * @returns {string} 显示名称
   */
  static getDisplayName(phase, isPredicted = false) {
    const names = {
      [CyclePhase.PHASES.MENSTRUAL]: '实际经期',
      [CyclePhase.PHASES.PREDICTED_PERIOD]: '预测经期',
      [CyclePhase.PHASES.OVULATION]: '排卵期',
      [CyclePhase.PHASES.FERTILE]: '易孕期',
      [CyclePhase.PHASES.SAFE_BEFORE]: '前安全期',
      [CyclePhase.PHASES.SAFE_AFTER]: '后安全期',
      [CyclePhase.PHASES.UNKNOWN]: '未知'
    };
    
    const baseName = names[phase] || '未知';
    
    // 如果是预测数据且不是已经带"预测"前缀的，添加预测前缀
    if (isPredicted && !baseName.startsWith('预测')) {
      return `预测${baseName}`;
    }
    
    return baseName;
  }

  /**
   * 获取阶段的描述信息
   * @param {string} phase 阶段名称
   * @returns {string} 描述信息
   */
  static getDescription(phase) {
    const descriptions = {
      [CyclePhase.PHASES.MENSTRUAL]: '用户手动记录的月经期',
      [CyclePhase.PHASES.PREDICTED_PERIOD]: '基于历史数据预测的月经期',
      [CyclePhase.PHASES.OVULATION]: '排卵日，受孕概率最高',
      [CyclePhase.PHASES.FERTILE]: '排卵前5天到排卵后1天，易受孕期',
      [CyclePhase.PHASES.SAFE_BEFORE]: '排卵前第6天到上个月经结束，相对安全期',
      [CyclePhase.PHASES.SAFE_AFTER]: '排卵后第2天到下次月经开始，相对安全期',
      [CyclePhase.PHASES.UNKNOWN]: '无法确定的周期阶段'
    };
    
    return descriptions[phase] || '未知阶段';
  }

  /**
   * 计算周期各阶段的日期范围
   * @param {Object} periodRecord 经期记录
   * @param {Array} allRecords 所有经期记录，用于查找实际的下一个经期
   * @returns {Object} 各阶段的日期范围
   */
  static calculatePhaseRanges(periodRecord, allRecords = []) {
    if (!periodRecord || !periodRecord.startDate) {
      return {};
    }

    const DateUtils = require('../utils/date-utils');
    const ranges = {};
    
    // 智能计算周期长度
    let cycleLength = periodRecord.cycleLength || 28;
    
    // 如果是进行中的经期，尝试基于历史记录计算实际周期长度
    if (periodRecord.startDate && !periodRecord.endDate && allRecords.length > 1) {
      const completedRecords = allRecords
        .filter(record => record.isManualInput && record.startDate && record.endDate && record.id !== periodRecord.id)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      
      if (completedRecords.length > 0) {
        // 查找当前进行中经期之前的最后一个完整记录
        const lastCompleted = completedRecords
          .filter(record => new Date(record.startDate) < new Date(periodRecord.startDate))
          .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))[0];
        
        if (lastCompleted) {
          const actualCycleLength = Math.round((new Date(periodRecord.startDate) - new Date(lastCompleted.startDate)) / (1000 * 60 * 60 * 24));
          if (actualCycleLength > 15 && actualCycleLength < 45) {
            cycleLength = actualCycleLength;
            console.log(`🔄 进行中经期使用实际周期长度: ${actualCycleLength}天 (${lastCompleted.startDate} -> ${periodRecord.startDate})`);
          }
        }
      }
    }
    
    const periodLength = periodRecord.duration || 5;
    const ovulationDay = 14; // 从下次月经倒推14天

    // 计算经期范围
    const phaseType = periodRecord.isManualInput ? CyclePhase.PHASES.MENSTRUAL : CyclePhase.PHASES.PREDICTED_PERIOD;
    
    if (periodRecord.endDate) {
      ranges[phaseType] = {
        start: periodRecord.startDate,
        end: periodRecord.endDate
      };
    } else {
      // 如果没有结束日期，使用预测长度
      const endDate = DateUtils.addDays(periodRecord.startDate, periodLength - 1);
      ranges[phaseType] = {
        start: periodRecord.startDate,
        end: endDate
      };
    }

    // 计算下次经期开始时间（优先使用实际的下一个经期记录）
    let nextPeriodStart;
    
    // 查找实际的下一个经期记录
    const nextRecord = allRecords
      .filter(record => record.id !== periodRecord.id && record.startDate > periodRecord.startDate)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];
    
    if (nextRecord) {
      nextPeriodStart = nextRecord.startDate;
      console.log(`calculatePhaseRanges - 找到实际下次经期: ${nextPeriodStart}`);
    } else {
      // 如果没有下一个经期记录，使用默认周期长度
      nextPeriodStart = DateUtils.addDays(periodRecord.startDate, cycleLength);
      console.log(`calculatePhaseRanges - 使用默认周期长度计算下次经期: ${nextPeriodStart}`);
    }
    
    // 使用新的自适应阶段分配策略
    const adaptiveRanges = CyclePhase.calculateAdaptivePhaseRanges(
      periodRecord, 
      nextPeriodStart, 
      ranges[phaseType].end
    );
    
    // 合并自适应计算的阶段范围
    Object.assign(ranges, adaptiveRanges);

    return ranges;
  }

  /**
   * 计算自适应阶段分配
   * @param {Object} periodRecord 经期记录
   * @param {string} nextPeriodStart 下次经期开始日期
   * @param {string} menstrualEnd 当前经期结束日期
   * @returns {Object} 计算的阶段范围
   */
  static calculateAdaptivePhaseRanges(periodRecord, nextPeriodStart, menstrualEnd) {
    const DateUtils = require('../utils/date-utils');
    const cycleConfig = require('../config/cycle-config');
    const adaptiveConfig = cycleConfig.parameters.adaptivePhaseAllocation;
    
    const ranges = {};
    
    console.log(`=== 自适应阶段分配开始 ===`);
    console.log(`经期结束: ${menstrualEnd}, 下次经期开始: ${nextPeriodStart}`);
    
    // 计算总周期长度和经期后剩余时间
    const totalCycleDays = DateUtils.daysBetween(periodRecord.startDate, nextPeriodStart);
    const menstrualDuration = DateUtils.daysBetween(periodRecord.startDate, menstrualEnd) + 1;
    const postMenstrualDays = totalCycleDays - menstrualDuration;
    
    console.log(`总周期长度: ${totalCycleDays}天, 经期持续: ${menstrualDuration}天, 经期后剩余: ${postMenstrualDays}天`);
    
    // 易孕期固定6天
    const fertileFixedDays = cycleConfig.parameters.fertileWindow.fixedDuration;
    const availableSafeDays = postMenstrualDays - fertileFixedDays;
    
    console.log(`易孕期固定: ${fertileFixedDays}天, 可分配安全期: ${availableSafeDays}天`);
    
    if (availableSafeDays <= 0) {
      console.log(`警告: 可分配安全期天数不足，周期过短`);
      return ranges;
    }
    
    // 分配前后安全期天数
    const safeAllocation = CyclePhase.allocateSafePhaseDays(availableSafeDays, adaptiveConfig.safePhaseAllocation);
    console.log(`安全期分配结果:`, safeAllocation);
    
    // 计算各阶段的具体日期范围
    const menstrualEndNext = DateUtils.addDays(menstrualEnd, 1);
    
    // 前安全期
    if (safeAllocation.safeBefore > 0) {
      const safeBeforeStart = menstrualEndNext;
      const safeBeforeEnd = DateUtils.addDays(safeBeforeStart, safeAllocation.safeBefore - 1);
      
      ranges[CyclePhase.PHASES.SAFE_BEFORE] = {
        start: safeBeforeStart,
        end: safeBeforeEnd
      };
      console.log(`前安全期: ${safeBeforeStart} 到 ${safeBeforeEnd}`);
    }
    
    // 易孕期（包含排卵期）
    const fertileStart = safeAllocation.safeBefore > 0 ? 
      DateUtils.addDays(ranges[CyclePhase.PHASES.SAFE_BEFORE].end, 1) : 
      menstrualEndNext;
    const fertileEnd = DateUtils.addDays(fertileStart, fertileFixedDays - 1);
    
    // 计算排卵日（易孕期中间位置）
    const ovulationOffset = cycleConfig.parameters.fertileWindow.beforeOvulation;
    const ovulationDate = DateUtils.addDays(fertileStart, ovulationOffset);
    
    ranges[CyclePhase.PHASES.OVULATION] = {
      start: ovulationDate,
      end: ovulationDate
    };
    
    ranges[CyclePhase.PHASES.FERTILE] = {
      start: fertileStart,
      end: fertileEnd
    };
    
    console.log(`易孕期: ${fertileStart} 到 ${fertileEnd}`);
    console.log(`排卵日: ${ovulationDate}`);
    
    // 后安全期
    if (safeAllocation.safeAfter > 0) {
      const safeAfterStart = DateUtils.addDays(fertileEnd, 1);
      const safeAfterEnd = DateUtils.addDays(nextPeriodStart, -1);
      
      ranges[CyclePhase.PHASES.SAFE_AFTER] = {
        start: safeAfterStart,
        end: safeAfterEnd
      };
      console.log(`后安全期: ${safeAfterStart} 到 ${safeAfterEnd}`);
    }
    
    console.log(`=== 自适应阶段分配完成 ===`);
    return ranges;
  }

  /**
   * 分配安全期天数
   * @param {number} totalSafeDays 总的安全期天数
   * @param {Object} allocationConfig 分配配置
   * @returns {Object} 分配结果 {safeBefore, safeAfter}
   */
  static allocateSafePhaseDays(totalSafeDays, allocationConfig) {
    const ratio = allocationConfig.safeBeforeRatio;
    const roundingRules = allocationConfig.roundingRules;
    
    // 按比例计算
    const safeBeforeFloat = totalSafeDays * ratio;
    const safeAfterFloat = totalSafeDays * (1 - ratio);
    
    console.log(`按比例计算: 前安全期=${safeBeforeFloat.toFixed(2)}, 后安全期=${safeAfterFloat.toFixed(2)}`);
    
    let safeBefore, safeAfter;
    
    if (roundingRules.useSmartAllocation) {
      // 智能分配：基于小数部分大小
      const allocation = CyclePhase.smartRoundAllocation(safeBeforeFloat, safeAfterFloat, totalSafeDays);
      safeBefore = allocation.safeBefore;
      safeAfter = allocation.safeAfter;
    } else {
      // 传统分配：按配置的取整规则
      safeBefore = CyclePhase.applyRoundingMethod(safeBeforeFloat, roundingRules.method);
      safeAfter = totalSafeDays - safeBefore;
      
      // 处理多余或缺少的天数
      const diff = totalSafeDays - (safeBefore + safeAfter);
      if (diff > 0) {
        // 多出天数
        if (roundingRules.extraDayPreference === 'safe_before') {
          safeBefore += diff;
        } else {
          safeAfter += diff;
        }
      } else if (diff < 0) {
        // 缺少天数
        if (roundingRules.missingDayFrom === 'safe_before') {
          safeBefore += diff; // diff是负数
        } else {
          safeAfter += diff;
        }
      }
    }
    
    // 确保非负数
    safeBefore = Math.max(0, safeBefore);
    safeAfter = Math.max(0, safeAfter);
    
    console.log(`最终分配: 前安全期=${safeBefore}天, 后安全期=${safeAfter}天`);
    
    return { safeBefore, safeAfter };
  }

  /**
   * 智能取整分配
   * @param {number} safeBeforeFloat 前安全期浮点数
   * @param {number} safeAfterFloat 后安全期浮点数
   * @param {number} totalDays 总天数
   * @returns {Object} 分配结果
   */
  static smartRoundAllocation(safeBeforeFloat, safeAfterFloat, totalDays) {
    const safeBeforeBase = Math.floor(safeBeforeFloat);
    const safeAfterBase = Math.floor(safeAfterFloat);
    const baseTotal = safeBeforeBase + safeAfterBase;
    const extraDays = totalDays - baseTotal;
    
    const safeBeforeFraction = safeBeforeFloat - safeBeforeBase;
    const safeAfterFraction = safeAfterFloat - safeAfterBase;
    
    console.log(`智能分配: 前安全期小数=${safeBeforeFraction.toFixed(3)}, 后安全期小数=${safeAfterFraction.toFixed(3)}, 多余天数=${extraDays}`);
    
    let safeBefore = safeBeforeBase;
    let safeAfter = safeAfterBase;
    
    // 按小数部分大小分配多余天数
    if (extraDays === 1) {
      if (safeBeforeFraction > safeAfterFraction) {
        safeBefore += 1;
      } else {
        safeAfter += 1;
      }
    } else if (extraDays === 2) {
      safeBefore += 1;
      safeAfter += 1;
    }
    
    return { safeBefore, safeAfter };
  }

  /**
   * 应用取整方法
   * @param {number} value 浮点数值
   * @param {string} method 取整方法
   * @returns {number} 取整后的值
   */
  static applyRoundingMethod(value, method) {
    switch (method) {
      case 'floor':
        return Math.floor(value);
      case 'ceil':
        return Math.ceil(value);
      case 'round':
      default:
        return Math.round(value);
    }
  }

  /**
   * 判断指定日期属于哪个阶段
   * @param {string} date 日期字符串
   * @param {Object} phaseRanges 阶段范围对象
   * @returns {string} 阶段名称
   */
  static getDatePhase(date, phaseRanges) {
    const checkDate = new Date(date);
    
    console.log(`getDatePhase - 检查日期: ${date}`);
    console.log('getDatePhase - 阶段范围:', phaseRanges);
    
    // 特殊处理：优先检查排卵期（确保排卵日显示为排卵期而不是易孕期）
    const ovulationRange = phaseRanges[CyclePhase.PHASES.OVULATION];
    console.log('getDatePhase - 排卵期范围:', ovulationRange);
    
    if (ovulationRange && ovulationRange.start && ovulationRange.end) {
      const ovulationStart = new Date(ovulationRange.start);
      const ovulationEnd = new Date(ovulationRange.end);
      
      console.log(`getDatePhase - 检查排卵期: ${ovulationRange.start} 到 ${ovulationRange.end}`);
      console.log(`getDatePhase - 当前日期在排卵期内?: ${checkDate >= ovulationStart && checkDate <= ovulationEnd}`);
      
      if (checkDate >= ovulationStart && checkDate <= ovulationEnd) {
        console.log('getDatePhase - 返回排卵期');
        return CyclePhase.PHASES.OVULATION;
      }
    }
    
    // 按优先级检查其他阶段
    const phases = Object.keys(CyclePhase.PHASES)
      .map(key => CyclePhase.PHASES[key])
      .filter(phase => phase !== CyclePhase.PHASES.OVULATION) // 排除排卵期，已经优先检查过了
      .sort((a, b) => CyclePhase.getPriority(b) - CyclePhase.getPriority(a));

    for (const phase of phases) {
      const range = phaseRanges[phase];
      if (range && range.start && range.end) {
        const startDate = new Date(range.start);
        const endDate = new Date(range.end);
        
        if (checkDate >= startDate && checkDate <= endDate) {
          return phase;
        }
      }
    }

    return CyclePhase.PHASES.UNKNOWN;
  }

  /**
   * 计算周期中的第几天
   * @param {string} date 日期字符串
   * @param {string} cycleStartDate 周期开始日期
   * @returns {number} 周期中的第几天
   */
  static calculateDayOfCycle(date, cycleStartDate) {
    if (!date || !cycleStartDate) {
      return 0;
    }
    
    const DateUtils = require('../utils/date-utils');
    const daysDiff = DateUtils.daysBetween(cycleStartDate, date);
    return daysDiff + 1;
  }

  /**
   * 检查两个阶段是否冲突
   * @param {Object} phase1 阶段1信息
   * @param {Object} phase2 阶段2信息
   * @returns {boolean} 是否冲突
   */
  static hasConflict(phase1, phase2) {
    if (!phase1.startDate || !phase1.endDate || !phase2.startDate || !phase2.endDate) {
      return false;
    }
    
    const start1 = new Date(phase1.startDate);
    const end1 = new Date(phase1.endDate);
    const start2 = new Date(phase2.startDate);
    const end2 = new Date(phase2.endDate);
    
    // 检查日期范围是否重叠
    return !(end1 < start2 || end2 < start1);
  }

  /**
   * 获取阶段的颜色配置
   * @param {string} phase 阶段名称
   * @returns {Object} 颜色配置
   */
  static getPhaseColors(phase) {
    const colors = {
      [CyclePhase.PHASES.MENSTRUAL]: {
        background: '#ff4757',
        text: '#ffffff',
        border: '#ff4757'
      },
      [CyclePhase.PHASES.PREDICTED_PERIOD]: {
        background: '#ffe0e6',
        text: '#ff4757',
        border: '#ff6b9d'
      },
      [CyclePhase.PHASES.OVULATION]: {
        background: '#2ed573',
        text: '#ffffff',
        border: '#2ed573'
      },
      [CyclePhase.PHASES.FERTILE]: {
        background: '#fff5e6',
        text: '#ff6348',
        border: '#ffa502'
      },
      [CyclePhase.PHASES.SAFE_BEFORE]: {
        background: '#e6f2ff',
        text: '#5352ed',
        border: '#70a1ff'
      },
      [CyclePhase.PHASES.SAFE_AFTER]: {
        background: '#e6fff2',
        text: '#2ed573',
        border: '#7bed9f'
      },
      [CyclePhase.PHASES.UNKNOWN]: {
        background: 'transparent',
        text: '#333',
        border: 'transparent'
      }
    };
    
    return colors[phase] || colors[CyclePhase.PHASES.UNKNOWN];
  }
}

module.exports = CyclePhase;