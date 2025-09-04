// calculators/health/menstrual-cycle-manager/services/calendar-calculator.js
// 日历计算服务

const DateUtils = require('../utils/date-utils');
const CyclePhase = require('../models/cycle-phase');
const cycleConfig = require('../config/cycle-config');

/**
 * 日历计算器类
 * 负责生成日历数据和计算周期阶段
 */
class CalendarCalculator {
  
  constructor() {
    this.weekStartsOn = 0; // 周日开始
  }

  /**
   * 生成月历数据
   * @param {number} year 年份
   * @param {number} month 月份
   * @param {PeriodRecord[]} periodRecords 经期记录数组
   * @param {DateIndex} dateIndex 日期索引
   * @param {Object} legendVisibility 图例显示控制
   * @param {Object} predictionData 预测数据
   * @param {IntimacyRecord[]} intimacyRecords 爱爱记录数组
   * @returns {Object[]} 日历天数数组
   */
  generateMonthCalendar(year, month, periodRecords = [], dateIndex = null, legendVisibility = {}, predictionData = null, intimacyRecords = []) {
    try {
      // 使用DateUtils生成基础日历网格
      const calendarDays = DateUtils.generateCalendarGrid(year, month, this.weekStartsOn);
      
      // 为每个日期添加周期信息
      return calendarDays.map(day => {
        // 首先尝试从实际记录中获取信息
        const dateInfo = dateIndex ? dateIndex.getDateInfo(day.date) : null;
        
        // 然后尝试从预测数据中获取信息
        const predictionInfo = predictionData && predictionData.phaseData ? 
          predictionData.phaseData.get(day.date) : null;
        
        // 优先使用实际记录，没有实际记录时使用预测数据
        const finalInfo = dateInfo || predictionInfo;
        const phase = finalInfo ? finalInfo.phase : CyclePhase.PHASES.UNKNOWN;
        
        // 检查图例是否显示该阶段
        const isPhaseVisible = legendVisibility[phase] !== false;
        
        // 获取阶段颜色配置
        const colors = CyclePhase.getPhaseColors(phase);
        
        // 获取对应的经期记录以判断是否为预测
        const record = finalInfo && finalInfo.periodId ? 
          periodRecords.find(r => r.id === finalInfo.periodId) : null;
        const isPredicted = finalInfo ? (finalInfo.isPredicted || false) : false;

        // 检查该日期是否有爱爱记录
        const dayIntimacyRecords = intimacyRecords.filter(r => r.date === day.date);
        const hasIntimacyRecord = dayIntimacyRecords.length > 0;
        
        // 生成避孕措施图标展示数据
        const contraceptionIcons = this.generateContraceptionIcons(dayIntimacyRecords);

        return {
          ...day,
          phase: phase,
          periodId: finalInfo ? finalInfo.periodId : null,
          dayOfCycle: finalInfo ? finalInfo.dayOfCycle : 0,
          isManual: finalInfo ? finalInfo.isManual : false,
          isPredicted: isPredicted, // 添加预测标记
          confidence: finalInfo ? finalInfo.confidence : 0,
          
          // 爱爱记录相关
          hasIntimacyRecord: hasIntimacyRecord,
          intimacyRecordCount: dayIntimacyRecords.length,
          contraceptionIcons: contraceptionIcons,
          
          // 视觉样式（根据图例显示状态调整）
          backgroundColor: isPhaseVisible ? colors.background : 'transparent',
          textColor: isPhaseVisible ? colors.text : (day.isCurrentMonth ? '#333' : '#999'),
          borderColor: isPhaseVisible ? colors.border : 'transparent',
          
          // 额外的视觉标记
          hasPhaseMarker: isPhaseVisible && phase !== CyclePhase.PHASES.UNKNOWN,
          phaseIcon: this.getPhaseIcon(phase, isPredicted),
          
          // 时间相关样式（今天之后显示虚线）
          isDashed: finalInfo ? finalInfo.isDashed : false,
          
          // 交互状态
          clickable: !DateUtils.isFuture(day.date),
          disabled: DateUtils.isFuture(day.date)
        };
      });
      
    } catch (error) {
      console.error('生成月历数据失败:', error);
      return [];
    }
  }

  /**
   * 计算日期的周期阶段
   * @param {string} date 日期
   * @param {PeriodRecord[]} periodRecords 经期记录
   * @returns {string} 周期阶段
   */
  calculateDatePhase(date, periodRecords) {
    if (!date || !Array.isArray(periodRecords)) {
      return CyclePhase.PHASES.UNKNOWN;
    }

    console.log(`calculateDatePhase - 检查日期: ${date}`);

    // 查找包含该日期的经期记录
    for (const record of periodRecords) {
      console.log(`calculateDatePhase - 检查记录:`, record.id, record.startDate, record.endDate, record.ovulationDate);
      
      const phaseRanges = CyclePhase.calculatePhaseRanges(record);
      console.log(`calculateDatePhase - 记录 ${record.id} 的阶段范围:`, phaseRanges);
      
      const phase = CyclePhase.getDatePhase(date, phaseRanges);
      console.log(`calculateDatePhase - 记录 ${record.id} 返回阶段: ${phase}`);
      
      if (phase !== CyclePhase.PHASES.UNKNOWN) {
        return phase;
      }
    }

    return CyclePhase.PHASES.UNKNOWN;
  }

  /**
   * 获取阶段图标
   * @param {string} phase 阶段
   * @param {boolean} isPredicted 是否为预测
   * @returns {string} 图标
   */
  getPhaseIcon(phase, isPredicted = false) {
    const icons = {
      [CyclePhase.PHASES.MENSTRUAL]: '🩸',
      [CyclePhase.PHASES.PREDICTED_PERIOD]: isPredicted ? '🔮' : '📅', // 预测经期使用水晶球图标
      [CyclePhase.PHASES.OVULATION]: '🌸',
      [CyclePhase.PHASES.FERTILE]: '💕',
      [CyclePhase.PHASES.SAFE_BEFORE]: '💚',
      [CyclePhase.PHASES.SAFE_AFTER]: '💚',
      [CyclePhase.PHASES.UNKNOWN]: ''
    };
    
    return icons[phase] || '';
  }

  /**
   * 计算周期进度
   * @param {string} currentDate 当前日期
   * @param {PeriodRecord} periodRecord 经期记录
   * @returns {Object} 进度信息
   */
  calculateCycleProgress(currentDate, periodRecord) {
    if (!currentDate || !periodRecord || !periodRecord.startDate) {
      return {
        dayOfCycle: 0,
        totalDays: 0,
        progress: 0,
        phase: CyclePhase.PHASES.UNKNOWN
      };
    }

    const cycleLength = periodRecord.cycleLength || 28;
    const dayOfCycle = CyclePhase.calculateDayOfCycle(currentDate, periodRecord.startDate);
    const progress = Math.min(dayOfCycle / cycleLength, 1);
    
    // 计算当前阶段
    const phaseRanges = CyclePhase.calculatePhaseRanges(periodRecord);
    const currentPhase = CyclePhase.getDatePhase(currentDate, phaseRanges);

    return {
      dayOfCycle: dayOfCycle,
      totalDays: cycleLength,
      progress: progress,
      phase: currentPhase,
              phaseDisplayName: CyclePhase.getDisplayName(currentPhase, finalInfo.isPredicted),
      phaseDescription: CyclePhase.getDescription(currentPhase)
    };
  }

  /**
   * 生成月份摘要信息
   * @param {number} year 年份
   * @param {number} month 月份
   * @param {PeriodRecord[]} periodRecords 经期记录
   * @returns {Object} 月份摘要
   */
  generateMonthSummary(year, month, periodRecords) {
    const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
    const monthEnd = DateUtils.getMonthEnd(monthStart);
    
    const summary = {
      year,
      month,
      totalDays: new Date(year, month, 0).getDate(),
      periodsInMonth: 0,
      predictedPeriods: 0,
      ovulationDays: 0,
      phases: {}
    };

    // 统计各阶段天数
    const monthDates = DateUtils.getMonthDates(year, month);
    
    monthDates.forEach(date => {
      const phase = this.calculateDatePhase(date, periodRecords);
      summary.phases[phase] = (summary.phases[phase] || 0) + 1;
    });

    // 统计经期数量
    periodRecords.forEach(record => {
      if (this.isRecordInMonth(record, year, month)) {
        if (record.isManualInput) {
          summary.periodsInMonth++;
        } else if (record.isPredicted) {
          summary.predictedPeriods++;
        }
      }
    });

    return summary;
  }

  /**
   * 检查经期记录是否在指定月份内
   * @param {PeriodRecord} record 经期记录
   * @param {number} year 年份
   * @param {number} month 月份
   * @returns {boolean} 是否在月份内
   */
  isRecordInMonth(record, year, month) {
    if (!record.startDate) return false;
    
    const recordDate = new Date(record.startDate);
    return recordDate.getFullYear() === year && (recordDate.getMonth() + 1) === month;
  }

  /**
   * 生成避孕措施图标展示数据
   * @param {IntimacyRecord[]} intimacyRecords 当天的爱爱记录
   * @returns {Array} 图标展示数组
   */
  generateContraceptionIcons(intimacyRecords) {
    if (!intimacyRecords || intimacyRecords.length === 0) {
      return [];
    }

    const config = cycleConfig.contraception;
    if (!config || !config.display.enabled) {
      return [];
    }

    // 获取所有避孕措施ID
    const contraceptionIds = intimacyRecords
      .map(record => record.contraceptionId)
      .filter((id, index, self) => self.indexOf(id) === index); // 去重

    // 生成图标展示数据
    const icons = contraceptionIds
      .slice(0, config.display.maxIcons) // 限制最大显示数量
      .map((contraceptionId, index) => {
        const option = config.options.find(opt => opt.id === contraceptionId);
        if (!option) return null;

        const position = config.display.positionOrder[index % config.display.positionOrder.length];
        
        return {
          contraceptionId: contraceptionId,
          icon: option.icon,
          color: option.color,
          name: option.name,
          position: position,
          size: config.display.iconSize[position] || 10,
          offset: config.display.iconOffset[position] || 2
        };
      })
      .filter(icon => icon !== null);

    return icons;
  }

  /**
   * 生成日历的视觉样式配置
   * @param {string} date 日期
   * @param {string} phase 阶段
   * @param {boolean} isToday 是否今天
   * @param {boolean} isVisible 是否显示该阶段
   * @returns {Object} 样式配置
   */
  generateDateStyles(date, phase, isToday = false, isVisible = true) {
    const colors = CyclePhase.getPhaseColors(phase);
    
    return {
      backgroundColor: isVisible ? colors.background : 'transparent',
      textColor: isVisible ? colors.text : '#333',
      borderColor: isVisible ? colors.border : 'transparent',
      opacity: isVisible ? 1 : 0.5,
      fontWeight: isToday ? 'bold' : 'normal',
      position: 'relative'
    };
  }
}

module.exports = CalendarCalculator;