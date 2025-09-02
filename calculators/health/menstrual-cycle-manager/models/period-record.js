// calculators/health/menstrual-cycle-manager/models/period-record.js
// 经期记录数据模型

const ValidationUtils = require('../utils/validation-utils');
const DateUtils = require('../utils/date-utils');

/**
 * 经期记录模型类
 * 用于管理单个经期记录的数据结构和操作
 */
class PeriodRecord {
  constructor(data = {}) {
    // 基础属性
    this.id = data.id || this.generateId();
    this.startDate = data.startDate || null;
    this.endDate = data.endDate || null;
    this.duration = data.duration || 0;
    this.ovulationDate = data.ovulationDate || null;
    this.isOvulationManual = data.isOvulationManual || false;
    this.cycleLength = data.cycleLength || 0;
    
    // 数据类型标识
    this.isManualInput = data.isManualInput || false;
    this.isPredicted = data.isPredicted || false;
    this.confidence = data.confidence || 0;
    
    // 预测相关数据
    this.predictionAccuracy = data.predictionAccuracy || null; // 预测准确性百分比
    this.actualCycleLength = data.actualCycleLength || null;   // 实际周期长度
    this.predictedCycleLength = data.predictedCycleLength || null; // 预测周期长度
    this.predictionDifference = data.predictionDifference || null; // 预测差值（天数）
    this.predictionDate = data.predictionDate || null;        // 预测生成日期
    
    // 扩展信息
    this.metadata = {
      symptoms: data.metadata?.symptoms || [],
      notes: data.metadata?.notes || '',
      temperature: data.metadata?.temperature || null,
      flow: data.metadata?.flow || null,
      mood: data.metadata?.mood || null,
      ...data.metadata
    };
    
    // 时间戳
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
    this.updatedAt = data.updatedAt ? new Date(data.updatedAt) : new Date();
    
    // 版本控制
    this.version = data.version || 1;
  }

  /**
   * 生成唯一ID
   * @returns {string} 唯一标识符
   */
  generateId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `period_${timestamp}_${random}`;
  }

  /**
   * 验证数据有效性
   * @returns {Object} 验证结果 {isValid: boolean, errors: string[]}
   */
  validate() {
    const errors = [];

    // 验证开始日期
    if (!this.startDate) {
      errors.push('开始日期不能为空');
    } else if (!ValidationUtils.isValidDate(this.startDate)) {
      errors.push('开始日期格式无效');
    }

    // 验证结束日期（如果存在）
    if (this.endDate) {
      if (!ValidationUtils.isValidDate(this.endDate)) {
        errors.push('结束日期格式无效');
      } else if (this.startDate && new Date(this.endDate) < new Date(this.startDate)) {
        errors.push('结束日期不能早于开始日期');
      }
    }

    // 验证持续时间
    if (this.duration < 0 || this.duration > 15) {
      errors.push('经期持续时间应在0-15天之间');
    }

    // 验证排卵日期（如果存在）
    if (this.ovulationDate && !ValidationUtils.isValidDate(this.ovulationDate)) {
      errors.push('排卵日期格式无效');
    }

    // 验证周期长度
    if (this.cycleLength < 0 || this.cycleLength > 60) {
      errors.push('周期长度应在0-60天之间');
    }

    // 验证置信度
    if (this.confidence < 0 || this.confidence > 1) {
      errors.push('置信度应在0-1之间');
    }

    // 验证数据一致性
    if (this.startDate && this.endDate) {
      const calculatedDuration = DateUtils.daysBetween(this.startDate, this.endDate) + 1;
      if (this.duration > 0 && Math.abs(calculatedDuration - this.duration) > 1) {
        errors.push('持续时间与开始结束日期不一致');
      }
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 自动计算相关属性
   */
  calculateDerivedProperties() {
    // 计算持续时间
    if (this.startDate && this.endDate) {
      this.duration = DateUtils.daysBetween(this.startDate, this.endDate) + 1;
    }

    // 如果没有设置周期长度，使用默认值28天
    if (!this.cycleLength || this.cycleLength === 0) {
      this.cycleLength = 28;
    }

    // 更新时间戳
    this.updatedAt = new Date();
    
    // 增加版本号
    this.version += 1;
  }

  /**
   * 设置经期开始
   * @param {string} startDate 开始日期
   */
  setStart(startDate) {
    if (!ValidationUtils.isValidDate(startDate)) {
      throw new Error('无效的开始日期');
    }
    
    this.startDate = startDate;
    this.isManualInput = true;
    this.calculateDerivedProperties();
  }

  /**
   * 设置经期结束
   * @param {string} endDate 结束日期
   */
  setEnd(endDate) {
    if (!ValidationUtils.isValidDate(endDate)) {
      throw new Error('无效的结束日期');
    }
    
    if (this.startDate && new Date(endDate) < new Date(this.startDate)) {
      throw new Error('结束日期不能早于开始日期');
    }
    
    this.endDate = endDate;
    this.calculateDerivedProperties();
  }

  /**
   * 设置排卵日
   * @param {string} ovulationDate 排卵日期
   * @param {boolean} isManual 是否为手动输入
   */
  setOvulation(ovulationDate, isManual = false) {
    if (!ValidationUtils.isValidDate(ovulationDate)) {
      throw new Error('无效的排卵日期');
    }
    
    this.ovulationDate = ovulationDate;
    if (isManual) {
      this.metadata.ovulationManual = true;
    }
    this.calculateDerivedProperties();
  }

  /**
   * 更新症状信息
   * @param {Object} symptoms 症状数据
   */
  updateSymptoms(symptoms) {
    this.metadata.symptoms = symptoms;
    this.calculateDerivedProperties();
  }

  /**
   * 添加备注
   * @param {string} notes 备注内容
   */
  addNotes(notes) {
    this.metadata.notes = notes;
    this.calculateDerivedProperties();
  }

  /**
   * 检查是否为完整记录
   * @returns {boolean} 是否完整
   */
  isComplete() {
    return !!(this.startDate && this.endDate && this.duration > 0);
  }

  /**
   * 检查是否正在进行中
   * @returns {boolean} 是否正在进行中
   */
  isOngoing() {
    return !!(this.startDate && !this.endDate);
  }

  /**
   * 获取经期日期范围
   * @returns {string[]} 日期数组
   */
  getDateRange() {
    if (!this.startDate) return [];
    
    const endDate = this.endDate || DateUtils.today();
    return DateUtils.getDateRange(this.startDate, endDate);
  }

  /**
   * 转换为存储格式
   * @returns {Object} 存储格式的数据
   */
  toStorageFormat() {
    return {
      id: this.id,
      startDate: this.startDate,
      endDate: this.endDate,
      duration: this.duration,
      ovulationDate: this.ovulationDate,
      isOvulationManual: this.isOvulationManual,
      cycleLength: this.cycleLength,
      isManualInput: this.isManualInput,
      isPredicted: this.isPredicted,
      confidence: this.confidence,
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
      version: this.version
    };
  }

  /**
   * 从存储格式创建实例
   * @param {Object} data 存储格式的数据
   * @returns {PeriodRecord} 实例对象
   */
  static fromStorageFormat(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('无效的存储数据');
    }
    
    return new PeriodRecord(data);
  }

  /**
   * 创建预测记录
   * @param {Object} predictionData 预测数据
   * @returns {PeriodRecord} 预测记录实例
   */
  static createPredicted(predictionData) {
    const record = new PeriodRecord({
      ...predictionData,
      isPredicted: true,
      isManualInput: false,
      confidence: predictionData.confidence || 0.5
    });
    
    return record;
  }

  /**
   * 创建手动输入记录
   * @param {Object} manualData 手动输入数据
   * @returns {PeriodRecord} 手动记录实例
   */
  static createManual(manualData) {
    const record = new PeriodRecord({
      ...manualData,
      isManualInput: true,
      isPredicted: false,
      confidence: 1.0
    });
    
    return record;
  }

  /**
   * 比较两个记录的时间顺序
   * @param {PeriodRecord} other 另一个记录
   * @returns {number} -1: 早于, 0: 相等, 1: 晚于
   */
  compareTo(other) {
    if (!this.startDate || !other.startDate) {
      return 0;
    }
    
    const thisDate = new Date(this.startDate);
    const otherDate = new Date(other.startDate);
    
    if (thisDate < otherDate) return -1;
    if (thisDate > otherDate) return 1;
    return 0;
  }

  /**
   * 克隆记录
   * @returns {PeriodRecord} 克隆的记录
   */
  clone() {
    return new PeriodRecord(this.toStorageFormat());
  }

  /**
   * 设置预测数据
   * @param {number} predictedCycleLength 预测的周期长度
   * @param {string} predictionDate 预测生成日期
   */
  setPredictionData(predictedCycleLength, predictionDate = null) {
    this.predictedCycleLength = predictedCycleLength;
    this.predictionDate = predictionDate || new Date().toISOString().split('T')[0];
    // 更新时间戳
    this.lastUpdated = new Date().toISOString();
  }

  /**
   * 计算预测准确性
   * @param {number} actualCycleLength 实际周期长度
   * @returns {Object} 预测准确性数据
   */
  calculatePredictionAccuracy(actualCycleLength) {
    if (!this.predictedCycleLength || !actualCycleLength) {
      return null;
    }

    this.actualCycleLength = actualCycleLength;
    this.predictionDifference = this.predictedCycleLength - actualCycleLength; // 预测值-实际值（正数表示预测偏高，负数表示预测偏低）
    
    // 计算准确性百分比（使用绝对差值）
    const absDifference = Math.abs(this.predictionDifference);
    const maxDifference = 7; // 最大可接受差值
    const accuracyScore = Math.max(0, 100 - (absDifference / maxDifference) * 100);
    this.predictionAccuracy = Math.round(accuracyScore);

    // 更新时间戳
    this.lastUpdated = new Date().toISOString();

    console.log(`📊 预测准确性计算: 预测${this.predictedCycleLength}天, 实际${actualCycleLength}天, 差值${this.predictionDifference}天, 准确性${this.predictionAccuracy}%`);

    return {
      accuracy: this.predictionAccuracy,
      difference: this.predictionDifference,
      actualLength: actualCycleLength,
      predictedLength: this.predictedCycleLength
    };
  }

  /**
   * 获取预测准确性等级
   * @returns {string} 准确性等级
   */
  getPredictionAccuracyLevel() {
    if (!this.predictionAccuracy) return 'unknown';
    
    if (this.predictionAccuracy >= 90) return 'excellent';
    if (this.predictionAccuracy >= 80) return 'good';
    if (this.predictionAccuracy >= 60) return 'moderate';
    return 'poor';
  }

  /**
   * 获取预测准确性描述
   * @returns {string} 准确性描述
   */
  getPredictionAccuracyDescription() {
    const level = this.getPredictionAccuracyLevel();
    
    switch (level) {
      case 'excellent': return '预测非常准确';
      case 'good': return '预测较为准确';
      case 'moderate': return '预测中等准确';
      case 'poor': return '预测准确性较低';
      default: return '暂无预测数据';
    }
  }

  /**
   * 转换为字符串表示
   * @returns {string} 字符串表示
   */
  toString() {
    return `PeriodRecord(${this.id}, ${this.startDate}-${this.endDate || '进行中'}, ${this.isManualInput ? '手动' : '预测'})`;
  }
}

module.exports = PeriodRecord;