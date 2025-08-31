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
   * @returns {string} 显示名称
   */
  static getDisplayName(phase) {
    const names = {
      [CyclePhase.PHASES.MENSTRUAL]: '实际经期',
      [CyclePhase.PHASES.PREDICTED_PERIOD]: '预测经期',
      [CyclePhase.PHASES.OVULATION]: '排卵期',
      [CyclePhase.PHASES.FERTILE]: '易孕期',
      [CyclePhase.PHASES.SAFE_BEFORE]: '前安全期',
      [CyclePhase.PHASES.SAFE_AFTER]: '后安全期',
      [CyclePhase.PHASES.UNKNOWN]: '未知'
    };
    
    return names[phase] || '未知';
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
    const cycleLength = periodRecord.cycleLength || 28;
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
    
    // 计算排卵期（优先使用手动设置的排卵日，否则从下次月经倒推）
    let ovulationDate;
    if (periodRecord.ovulationDate && periodRecord.isOvulationManual) {
      // 使用手动设置的排卵日
      ovulationDate = periodRecord.ovulationDate;
    } else {
      // 从下次月经倒推计算
      ovulationDate = DateUtils.addDays(nextPeriodStart, -ovulationDay);
    }
    
    // 只有当排卵日不在经期内时才设置排卵期
    const menstrualEnd = ranges[phaseType].end;
    console.log(`calculatePhaseRanges - 排卵日: ${ovulationDate}, 经期结束: ${menstrualEnd}`);
    console.log(`calculatePhaseRanges - 排卵日是否在经期后: ${new Date(ovulationDate) > new Date(menstrualEnd)}`);
    
    if (new Date(ovulationDate) > new Date(menstrualEnd)) {
      ranges[CyclePhase.PHASES.OVULATION] = {
        start: ovulationDate,
        end: ovulationDate
      };
      console.log(`calculatePhaseRanges - 设置排卵期范围: ${ovulationDate}`);

      // 计算易孕期（使用配置参数）
      const cycleConfig = require('../config/cycle-config');
      const beforeDays = cycleConfig.parameters.fertileWindow.beforeOvulation;
      const afterDays = cycleConfig.parameters.fertileWindow.afterOvulation;
      
      const fertileStart = DateUtils.addDays(ovulationDate, -beforeDays);
      const fertileEnd = DateUtils.addDays(ovulationDate, afterDays);
      
      // 确保易孕期不与经期重叠
      const adjustedFertileStart = new Date(fertileStart) > new Date(menstrualEnd) ? 
        fertileStart : DateUtils.addDays(menstrualEnd, 1);
      
      if (new Date(adjustedFertileStart) <= new Date(fertileEnd)) {
        ranges[CyclePhase.PHASES.FERTILE] = {
          start: adjustedFertileStart,
          end: fertileEnd
        };

        // 计算前安全期（月经结束后到易孕期开始前）
        const safeBeforeStart = DateUtils.addDays(menstrualEnd, 1);
        const safeBeforeEnd = DateUtils.addDays(adjustedFertileStart, -1);
        
        if (new Date(safeBeforeStart) <= new Date(safeBeforeEnd)) {
          ranges[CyclePhase.PHASES.SAFE_BEFORE] = {
            start: safeBeforeStart,
            end: safeBeforeEnd
          };
        }

        // 计算后安全期（易孕期结束后到下次月经开始前）
        const safeAfterStart = DateUtils.addDays(fertileEnd, 1);
        const safeAfterEnd = DateUtils.addDays(nextPeriodStart, -1);
        
        if (new Date(safeAfterStart) <= new Date(safeAfterEnd)) {
          ranges[CyclePhase.PHASES.SAFE_AFTER] = {
            start: safeAfterStart,
            end: safeAfterEnd
          };
        }
      }
    }

    return ranges;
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