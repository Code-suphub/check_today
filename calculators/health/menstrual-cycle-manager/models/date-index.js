// calculators/health/menstrual-cycle-manager/models/date-index.js
// 日期索引数据模型

const DateUtils = require('../utils/date-utils');

/**
 * 日期索引模型类
 * 用于快速查找指定日期的周期信息
 */
class DateIndex {
  constructor() {
    // 使用Map存储日期索引，键为日期字符串，值为周期信息
    this.index = new Map();
    
    // 缓存最近查询的结果
    this.cache = new Map();
    this.cacheMaxSize = 100;
  }

  /**
   * 添加日期索引条目
   * @param {string} date 日期字符串 YYYY-MM-DD
   * @param {Object} cycleInfo 周期信息
   */
  addDateEntry(date, cycleInfo) {
    if (!DateUtils.formatDate(new Date(date))) {
      throw new Error(`无效的日期: ${date}`);
    }
    
    const entry = {
      periodId: cycleInfo.periodId || null,
      phase: cycleInfo.phase || 'unknown',
      dayOfCycle: cycleInfo.dayOfCycle || 0,
      isManual: cycleInfo.isManual || false,
      confidence: cycleInfo.confidence || 0,
      updatedAt: new Date().toISOString()
    };
    
    this.index.set(date, entry);
    
    // 清除相关缓存
    this.clearRelatedCache(date);
  }

  /**
   * 获取指定日期的周期信息
   * @param {string} date 日期字符串
   * @returns {Object|null} 周期信息
   */
  getDateInfo(date) {
    // 先检查缓存
    if (this.cache.has(date)) {
      return this.cache.get(date);
    }
    
    const info = this.index.get(date) || null;
    
    // 缓存结果
    if (this.cache.size >= this.cacheMaxSize) {
      // 删除最旧的缓存项
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(date, info);
    
    return info;
  }

  /**
   * 删除日期索引条目
   * @param {string} date 日期字符串
   * @returns {boolean} 是否成功删除
   */
  removeDateEntry(date) {
    const deleted = this.index.delete(date);
    this.cache.delete(date);
    return deleted;
  }

  /**
   * 批量更新索引
   * @param {Object[]} dateEntries 日期条目数组
   */
  batchUpdate(dateEntries) {
    if (!Array.isArray(dateEntries)) {
      throw new Error('dateEntries必须是数组');
    }
    
    dateEntries.forEach(entry => {
      if (entry.date && entry.cycleInfo) {
        this.addDateEntry(entry.date, entry.cycleInfo);
      }
    });
  }

  /**
   * 清空所有索引
   */
  clear() {
    this.index.clear();
    this.cache.clear();
  }

  /**
   * 获取日期范围内的所有索引
   * @param {string} startDate 开始日期
   * @param {string} endDate 结束日期
   * @returns {Object} 日期范围内的索引对象
   */
  getDateRange(startDate, endDate) {
    const result = {};
    const dates = DateUtils.getDateRange(startDate, endDate);
    
    dates.forEach(date => {
      const info = this.getDateInfo(date);
      if (info) {
        result[date] = info;
      }
    });
    
    return result;
  }

  /**
   * 根据经期ID删除相关的所有日期索引
   * @param {string} periodId 经期ID
   * @returns {number} 删除的条目数量
   */
  removeByPeriodId(periodId) {
    let deletedCount = 0;
    
    for (const [date, info] of this.index.entries()) {
      if (info.periodId === periodId) {
        this.index.delete(date);
        this.cache.delete(date);
        deletedCount++;
      }
    }
    
    return deletedCount;
  }

  /**
   * 更新指定经期ID的所有日期索引
   * @param {string} periodId 经期ID
   * @param {Object} updates 更新内容
   */
  updateByPeriodId(periodId, updates) {
    for (const [date, info] of this.index.entries()) {
      if (info.periodId === periodId) {
        const updatedInfo = {
          ...info,
          ...updates,
          updatedAt: new Date().toISOString()
        };
        this.index.set(date, updatedInfo);
        this.cache.delete(date); // 清除缓存
      }
    }
  }

  /**
   * 获取所有具有指定阶段的日期
   * @param {string} phase 周期阶段
   * @returns {string[]} 日期数组
   */
  getDatesByPhase(phase) {
    const dates = [];
    
    for (const [date, info] of this.index.entries()) {
      if (info.phase === phase) {
        dates.push(date);
      }
    }
    
    return dates.sort();
  }

  /**
   * 获取所有手动输入的日期
   * @returns {string[]} 日期数组
   */
  getManualDates() {
    const dates = [];
    
    for (const [date, info] of this.index.entries()) {
      if (info.isManual) {
        dates.push(date);
      }
    }
    
    return dates.sort();
  }

  /**
   * 获取所有预测的日期
   * @returns {string[]} 日期数组
   */
  getPredictedDates() {
    const dates = [];
    
    for (const [date, info] of this.index.entries()) {
      if (!info.isManual && info.confidence > 0) {
        dates.push(date);
      }
    }
    
    return dates.sort();
  }

  /**
   * 清除相关缓存
   * @param {string} date 日期
   */
  clearRelatedCache(date) {
    // 清除该日期的缓存
    this.cache.delete(date);
    
    // 可以扩展为清除相关日期的缓存
  }

  /**
   * 获取索引统计信息
   * @returns {Object} 统计信息
   */
  getStatistics() {
    const totalEntries = this.index.size;
    const manualEntries = this.getManualDates().length;
    const predictedEntries = this.getPredictedDates().length;
    
    const phaseStats = {};
    for (const [, info] of this.index.entries()) {
      phaseStats[info.phase] = (phaseStats[info.phase] || 0) + 1;
    }
    
    return {
      totalEntries,
      manualEntries,
      predictedEntries,
      phaseStats,
      cacheSize: this.cache.size
    };
  }

  /**
   * 转换为存储格式
   * @returns {Object} 存储格式的数据
   */
  toStorageFormat() {
    const data = {};
    
    for (const [date, info] of this.index.entries()) {
      data[date] = info;
    }
    
    return {
      dateIndex: data,
      metadata: {
        totalEntries: this.index.size,
        lastUpdated: new Date().toISOString(),
        version: '1.0.0'
      }
    };
  }

  /**
   * 从存储格式恢复数据
   * @param {Object} storageData 存储格式的数据
   */
  fromStorageFormat(storageData) {
    if (!storageData || !storageData.dateIndex) {
      return;
    }
    
    this.clear();
    
    for (const [date, info] of Object.entries(storageData.dateIndex)) {
      this.index.set(date, info);
    }
  }

  /**
   * 验证索引完整性
   * @returns {Object} 验证结果
   */
  validateIntegrity() {
    const errors = [];
    const warnings = [];
    
    for (const [date, info] of this.index.entries()) {
      // 验证日期格式
      if (!DateUtils.formatDate(new Date(date))) {
        errors.push(`无效的日期格式: ${date}`);
      }
      
      // 验证必需字段
      if (!info.phase) {
        errors.push(`日期 ${date} 缺少阶段信息`);
      }
      
      // 验证数据一致性
      if (info.isManual && info.confidence < 0.9) {
        warnings.push(`手动输入日期 ${date} 的置信度异常低: ${info.confidence}`);
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

module.exports = DateIndex;