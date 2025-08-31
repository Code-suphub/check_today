/*
 * Period Adjustment Service - 重构版
 * 专门负责：
 * 1. 多经期段管理与冲突处理
 * 2. 预测段智能缩放
 * 3. 自动扩散机制
 * 4. 统一的经期操作API
 */

const intelligentPredictionService = require('./intelligent-prediction-service');
const KimiModel = require('./kimi/model');
const periodStorageService = require('./period-storage-service');

// 辅助工具
function toDate(str) { const d = new Date(str); d.setHours(0, 0, 0, 0); return d; }
function format(d) { return d.toISOString().split('T')[0]; }
function daysBetween(a, b) { return Math.ceil((toDate(b) - toDate(a)) / 86400000); }

const service = {
  /**
   * 初始化服务（在 onLoad 调用）
   * @param {Object} settings 用户设置（用于迁移）
   */
  init(settings = {}) {
    // 从旧 settings 迁移数据
    periodStorageService.migrateFromSettings(settings);
    console.log('🔧 周期调整服务初始化完成');
  },

  /**
   * 手动插入经期开始
   * @param {String} date YYYY-MM-DD
   * @returns {Object} { success: boolean, message: string, record?: KimiModel }
   */
  insertManualStart(date) {
    // 检查是否已有进行中的经期
    const ongoing = periodStorageService.getOngoingRecord();
    if (ongoing) {
      return { 
        success: false, 
        message: `已有进行中的经期 ${ongoing.startDate}，请先结束或删除` 
      };
    }

    // 检查是否与已有经期冲突
    const existing = periodStorageService.findRecordByDate(date);
    if (existing) {
      return {
        success: false,
        message: `该日期已在经期 ${existing.startDate}~${existing.endDate} 范围内`
      };
    }

    // 创建新的 KimiModel 记录
    const newRecord = new KimiModel({
      startDate: date,
      isReal: true
    });
    
    periodStorageService.saveRecord(newRecord);
    return { success: true, message: '经期开始记录成功', record: newRecord };
  },

  /**
   * 手动插入经期结束
   * @param {String} date YYYY-MM-DD
   * @returns {Object} { success: boolean, message: string, record?: KimiModel }
   */
  insertManualEnd(date) {
    // 找到进行中的记录
    const ongoing = periodStorageService.getOngoingRecord();
    if (!ongoing) {
      return { success: false, message: '没有找到进行中的经期记录' };
    }

    // 验证结束日期不能早于开始日期
    if (new Date(date) < new Date(ongoing.startDate)) {
      return { success: false, message: '结束日期不能早于开始日期' };
    }

    // 更新记录
    ongoing.setEndDate(date);
    periodStorageService.saveRecord(ongoing);

    // 清理预测记录，准备重新预测
    periodStorageService.clearPredictedRecords();

    // 重新生成预测记录
    this.generatePredictedRecords();

    return { success: true, message: '经期结束记录成功', record: ongoing };
  },

  /**
   * 生成预测经期记录
   * 基于已有手动经期预测后续经期
   */
  generatePredictedRecords() {
    const manualRecords = periodStorageService.getCompletedManualRecords();
    if (manualRecords.length === 0) return;

    // 获取最后一个手动经期
    const lastRecord = manualRecords[manualRecords.length - 1];
    const lastEndDate = new Date(lastRecord.endDate);
    
    // 使用智能预测服务预测下次经期
    const prediction = intelligentPredictionService.basicPrediction({
      personalProfile: {
        averageCycleLength: 28,
        averagePeriodLength: lastRecord.length || 5
      }
    });

    // 计算预测的开始日期
    const predictedStart = new Date(lastEndDate);
    predictedStart.setDate(predictedStart.getDate() + (prediction.cycleLength - lastRecord.length));

    // 创建预测记录
    const predictedRecord = new KimiModel({
      id: `pred_${Date.now()}`,
      startDate: format(predictedStart),
      endDate: format(new Date(predictedStart.getTime() + (prediction.periodLength - 1) * 86400000)),
      isReal: false
    });

    // 检查是否与后续手动经期冲突，如果冲突则缩放或跳过
    const conflictRecord = this.findConflictingRecord(predictedRecord);
    if (conflictRecord) {
      const scaledRecord = this.scalePredictedRecord(predictedRecord, lastRecord, conflictRecord);
      if (scaledRecord) {
        periodStorageService.saveRecord(scaledRecord);
      }
    } else {
      periodStorageService.saveRecord(predictedRecord);
    }
  },

  /**
   * 查找与预测记录冲突的手动记录
   */
  findConflictingRecord(predictedRecord) {
    const manualRecords = periodStorageService.getCompletedManualRecords();
    const predStart = new Date(predictedRecord.startDate);
    const predEnd = new Date(predictedRecord.endDate);

    return manualRecords.find(record => {
      const start = new Date(record.startDate);
      const end = new Date(record.endDate);
      return (predEnd >= start && predStart <= end);
    });
  },

  /**
   * 缩放预测记录以避免冲突
   */
  scalePredictedRecord(predictedRecord, prevRecord, nextRecord) {
    const prevEnd = new Date(prevRecord.endDate);
    const nextStart = new Date(nextRecord.startDate);
    const availableDays = daysBetween(format(prevEnd), format(nextStart)) - 1;

    // 如果可用天数太少，直接跳过
    if (availableDays < 3) {
      console.log('⚠️ 可用天数不足，跳过预测记录');
      return null;
    }

    // 按比例缩放：经期占40%，前后安全期各占30%
    const periodDays = Math.max(1, Math.round(availableDays * 0.4));
    const safeDays = Math.max(1, Math.round(availableDays * 0.3));

    const scaledStart = new Date(prevEnd);
    scaledStart.setDate(scaledStart.getDate() + safeDays);

    const scaledEnd = new Date(scaledStart);
    scaledEnd.setDate(scaledEnd.getDate() + periodDays - 1);

    return new KimiModel({
      id: `scaled_${Date.now()}`,
      startDate: format(scaledStart),
      endDate: format(scaledEnd),
      isReal: false
    });
  },

  /**
   * 根据当前 records 返回裁剪/缩放后的预测 ranges（占位实现）
   * @param {Date} monthStart 第一日
   * @param {Date} monthEnd   最后一日
   * @param {Array} predictedRanges 原预测 ranges
   */
  getAdjustedPredictedRanges(monthStart, monthEnd, predictedRanges = []) {
    // TODO: 实现冲突检测与缩放算法
    // 目前直接返回未处理的 predictedRanges 以保证兼容
    return predictedRanges;
  },

  /**
   * 自动扩散进行中的经期到今天
   * @param {String} todayStr YYYY-MM-DD
   */
  autoExpandOngoing(todayStr) {
    const ongoing = periodStorageService.getOngoingRecord();
    if (!ongoing) return;
    
    const today = toDate(todayStr);
    const start = toDate(ongoing.startDate);
    
    if (today > start) {
      ongoing.setEndDate(format(today));
      periodStorageService.saveRecord(ongoing);
      console.log('🔄 自动扩散经期到今天:', { start: ongoing.startDate, end: ongoing.endDate });
    }
  },

  /**
   * 获取所有经期记录（手动+预测）用于范围生成
   * @returns {Array} 包含所有经期记录的数组
   */
  getAllRecordsForRangeGeneration() {
    return periodStorageService.getAllRecords();
  },

  /**
   * 获取指定日期的经期分类
   * @param {String} date YYYY-MM-DD
   * @returns {String} 'period' | 'predicted-period' | null
   */
  getDateClassification(date) {
    const record = periodStorageService.findRecordByDate(date);
    if (!record) return null;
    
    return record.isReal ? 'period' : 'predicted-period';
  },
};

// =============== 辅助工具 ===============

// =============== 核心算法 ===============

/**
 * 根据手动经期记录裁剪 predictedRanges，防止与手动重叠
 * 规则：
 *  - 若 predicted 完全被两侧手动经期包围，且剩余天数<3 → 丢弃
 *  - 否则按可用窗口比例缩放各阶段（简单实现：统一截断在手动边界）
 */
function cropPredicted(predRange, manualRanges){
  let { periodStart, periodEnd } = predRange;
  let start = toDate(periodStart);
  let end   = toDate(periodEnd);
  manualRanges.forEach(m=>{
    const ms=toDate(m.startDate); const me=toDate(m.endDate||m.startDate);
    // 如果 predicted 与手动重叠，截断
    if (me>=start && ms<=end){
      // overlap
      if (ms<=start && me>=end){ // 完全被覆盖
        start=end; // 标记为0长度
      }else if (ms<=start){
        start=new Date(me.getTime()+86400000);
      }else if (me>=end){
        end=new Date(ms.getTime()-86400000);
      }else{
        // 手动经期在 predicted 中间 -> 直接丢弃 predicted
        start=end;
      }
    }
  });
  if (end<=start) return null;
  return { ...predRange, periodStart: format(start), periodEnd: format(end) };
}

service.getAdjustedPredictedRanges = function(monthStart, monthEnd, predictedRanges=[]){
  const manual = _state.periodRecords.filter(r=>r.source==='manual'&&r.endDate);
  const result=[];
  predictedRanges.forEach(r=>{
    const cropped=cropPredicted(r, manual);
    if(!cropped) return;
    // 再次确保与目标月份有交集
    const s=toDate(cropped.periodStart); const e=toDate(cropped.periodEnd);
    if (e>=monthStart && s<=monthEnd) result.push(cropped);
  });
  return result;
};

/**
 * 清理错误的历史状态
 * @param {String} date YYYY-MM-DD
 * @param {String} incorrectState 错误的状态类型
 */
service.clearIncorrectHistoricalState = function(date, incorrectState) {
  try {
    const historicalStates = wx.getStorageSync('historical_day_states') || {};
    if (historicalStates[date] && historicalStates[date].state === incorrectState) {
      delete historicalStates[date];
      wx.setStorageSync('historical_day_states', historicalStates);
      console.log('🧹 清理错误历史状态:', { date, incorrectState });
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ 清理错误历史状态失败:', error);
    return false;
  }
};

module.exports = service;