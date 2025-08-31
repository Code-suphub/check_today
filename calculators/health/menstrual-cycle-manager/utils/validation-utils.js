// calculators/health/menstrual-cycle-manager/utils/validation-utils.js
// 数据验证工具函数

/**
 * 验证工具类
 * 提供各种数据验证功能
 */
class ValidationUtils {
  
  /**
   * 验证日期格式是否有效
   * @param {string} dateStr 日期字符串
   * @returns {boolean} 是否有效
   */
  static isValidDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') {
      return false;
    }
    
    // 检查基本格式 YYYY-MM-DD
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateStr)) {
      return false;
    }
    
    // 检查日期是否真实存在
    const date = new Date(dateStr);
    return !isNaN(date.getTime()) && dateStr === date.toISOString().split('T')[0];
  }

  /**
   * 验证日期范围是否合理
   * @param {string} startDate 开始日期
   * @param {string} endDate 结束日期
   * @returns {Object} 验证结果
   */
  static validateDateRange(startDate, endDate) {
    const errors = [];
    
    if (!this.isValidDate(startDate)) {
      errors.push('开始日期格式无效');
    }
    
    if (!this.isValidDate(endDate)) {
      errors.push('结束日期格式无效');
    }
    
    if (errors.length === 0) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (end < start) {
        errors.push('结束日期不能早于开始日期');
      }
      
      // 检查日期范围是否过大（超过1年）
      const daysDiff = Math.floor((end - start) / (1000 * 60 * 60 * 24));
      if (daysDiff > 365) {
        errors.push('日期范围不能超过1年');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证经期持续时间是否合理
   * @param {number} duration 持续天数
   * @returns {Object} 验证结果
   */
  static validatePeriodDuration(duration) {
    const errors = [];
    
    if (typeof duration !== 'number' || isNaN(duration)) {
      errors.push('持续时间必须是数字');
    } else if (duration < 1) {
      errors.push('持续时间不能少于1天');
    } else if (duration > 15) {
      errors.push('持续时间不能超过15天');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证月经周期长度是否合理
   * @param {number} cycleLength 周期长度
   * @returns {Object} 验证结果
   */
  static validateCycleLength(cycleLength) {
    const errors = [];
    
    if (typeof cycleLength !== 'number' || isNaN(cycleLength)) {
      errors.push('周期长度必须是数字');
    } else if (cycleLength < 15) {
      errors.push('周期长度不能少于15天');
    } else if (cycleLength > 60) {
      errors.push('周期长度不能超过60天');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证置信度值是否有效
   * @param {number} confidence 置信度（0-1）
   * @returns {Object} 验证结果
   */
  static validateConfidence(confidence) {
    const errors = [];
    
    if (typeof confidence !== 'number' || isNaN(confidence)) {
      errors.push('置信度必须是数字');
    } else if (confidence < 0 || confidence > 1) {
      errors.push('置信度必须在0-1之间');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证经期记录数据
   * @param {Object} recordData 经期记录数据
   * @returns {Object} 验证结果
   */
  static validatePeriodRecord(recordData) {
    const errors = [];
    
    if (!recordData || typeof recordData !== 'object') {
      return {
        isValid: false,
        errors: ['记录数据无效']
      };
    }
    
    // 验证必需字段
    if (!recordData.startDate) {
      errors.push('开始日期不能为空');
    } else if (!this.isValidDate(recordData.startDate)) {
      errors.push('开始日期格式无效');
    }
    
    // 验证可选字段
    if (recordData.endDate) {
      if (!this.isValidDate(recordData.endDate)) {
        errors.push('结束日期格式无效');
      } else if (recordData.startDate && new Date(recordData.endDate) < new Date(recordData.startDate)) {
        errors.push('结束日期不能早于开始日期');
      }
    }
    
    if (recordData.ovulationDate && !this.isValidDate(recordData.ovulationDate)) {
      errors.push('排卵日期格式无效');
    }
    
    if (recordData.duration !== undefined) {
      const durationValidation = this.validatePeriodDuration(recordData.duration);
      if (!durationValidation.isValid) {
        errors.push(...durationValidation.errors);
      }
    }
    
    if (recordData.cycleLength !== undefined) {
      const cycleLengthValidation = this.validateCycleLength(recordData.cycleLength);
      if (!cycleLengthValidation.isValid) {
        errors.push(...cycleLengthValidation.errors);
      }
    }
    
    if (recordData.confidence !== undefined) {
      const confidenceValidation = this.validateConfidence(recordData.confidence);
      if (!confidenceValidation.isValid) {
        errors.push(...confidenceValidation.errors);
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证年份是否合理
   * @param {number} year 年份
   * @returns {Object} 验证结果
   */
  static validateYear(year) {
    const errors = [];
    const currentYear = new Date().getFullYear();
    
    if (typeof year !== 'number' || isNaN(year)) {
      errors.push('年份必须是数字');
    } else if (year < 1900 || year > currentYear + 10) {
      errors.push(`年份必须在1900-${currentYear + 10}之间`);
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证月份是否合理
   * @param {number} month 月份（1-12）
   * @returns {Object} 验证结果
   */
  static validateMonth(month) {
    const errors = [];
    
    if (typeof month !== 'number' || isNaN(month)) {
      errors.push('月份必须是数字');
    } else if (month < 1 || month > 12) {
      errors.push('月份必须在1-12之间');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证用户输入的文本
   * @param {string} text 文本内容
   * @param {Object} options 验证选项
   * @returns {Object} 验证结果
   */
  static validateText(text, options = {}) {
    const {
      required = false,
      minLength = 0,
      maxLength = 1000,
      allowEmpty = true
    } = options;
    
    const errors = [];
    
    if (required && (!text || text.trim().length === 0)) {
      errors.push('此字段不能为空');
    }
    
    if (text && typeof text !== 'string') {
      errors.push('内容必须是文本');
    }
    
    if (text && text.length < minLength) {
      errors.push(`内容长度不能少于${minLength}个字符`);
    }
    
    if (text && text.length > maxLength) {
      errors.push(`内容长度不能超过${maxLength}个字符`);
    }
    
    if (!allowEmpty && text === '') {
      errors.push('内容不能为空');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证症状数据
   * @param {Object} symptoms 症状数据
   * @returns {Object} 验证结果
   */
  static validateSymptoms(symptoms) {
    const errors = [];
    
    if (!symptoms || typeof symptoms !== 'object') {
      return {
        isValid: false,
        errors: ['症状数据格式无效']
      };
    }
    
    // 验证体温
    if (symptoms.temperature !== undefined) {
      const temp = parseFloat(symptoms.temperature);
      if (isNaN(temp) || temp < 35 || temp > 42) {
        errors.push('体温必须在35-42°C之间');
      }
    }
    
    // 验证经血量等级
    if (symptoms.flow !== undefined) {
      const flow = parseInt(symptoms.flow);
      if (isNaN(flow) || flow < 1 || flow > 5) {
        errors.push('经血量等级必须在1-5之间');
      }
    }
    
    // 验证情绪等级
    if (symptoms.mood !== undefined) {
      const mood = parseInt(symptoms.mood);
      if (isNaN(mood) || mood < 1 || mood > 5) {
        errors.push('情绪等级必须在1-5之间');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * 验证ID格式
   * @param {string} id ID字符串
   * @returns {boolean} 是否有效
   */
  static isValidId(id) {
    if (!id || typeof id !== 'string') {
      return false;
    }
    
    // 检查ID格式：period_timestamp_random
    const idRegex = /^period_\d+_[a-z0-9]+$/;
    return idRegex.test(id);
  }

  /**
   * 清理和标准化日期字符串
   * @param {string} dateStr 日期字符串
   * @returns {string|null} 清理后的日期字符串或null
   */
  static sanitizeDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') {
      return null;
    }
    
    // 移除多余的空白字符
    const cleaned = dateStr.trim();
    
    // 验证格式
    if (!this.isValidDate(cleaned)) {
      return null;
    }
    
    return cleaned;
  }

  /**
   * 批量验证多个经期记录
   * @param {Object[]} records 经期记录数组
   * @returns {Object} 验证结果
   */
  static validateMultiplePeriodRecords(records) {
    if (!Array.isArray(records)) {
      return {
        isValid: false,
        errors: ['记录数据必须是数组'],
        invalidRecords: []
      };
    }
    
    const errors = [];
    const invalidRecords = [];
    
    records.forEach((record, index) => {
      const validation = this.validatePeriodRecord(record);
      if (!validation.isValid) {
        errors.push(`记录${index + 1}: ${validation.errors.join(', ')}`);
        invalidRecords.push({
          index: index,
          record: record,
          errors: validation.errors
        });
      }
    });
    
    // 检查记录之间的逻辑一致性
    if (records.length > 1) {
      const sortedRecords = records
        .filter(r => r.startDate)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      
      for (let i = 1; i < sortedRecords.length; i++) {
        const prev = sortedRecords[i - 1];
        const current = sortedRecords[i];
        
        if (prev.endDate && new Date(current.startDate) <= new Date(prev.endDate)) {
          errors.push(`记录${i + 1}的开始时间与前一条记录重叠`);
        }
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors,
      invalidRecords: invalidRecords
    };
  }
}

module.exports = ValidationUtils;