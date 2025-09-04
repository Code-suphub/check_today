// calculators/health/menstrual-cycle-manager/models/intimacy-record.js
// 爱爱记录数据模型

class IntimacyRecord {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.date = data.date || this.formatDate(new Date());
    this.time = data.time || this.formatTime(new Date());
    this.timestamp = data.timestamp || Date.now();
    this.contraceptionId = data.contraceptionId || 0; // 避孕方式ID
    this.createdAt = data.createdAt || Date.now();
    this.updatedAt = data.updatedAt || Date.now();
  }

  /**
   * 生成唯一ID
   */
  generateId() {
    return `intimacy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 格式化日期为YYYY-MM-DD
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * 格式化时间为HH:MM
   */
  formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  /**
   * 更新记录
   */
  update(data) {
    Object.keys(data).forEach(key => {
      if (key !== 'id' && key !== 'createdAt') {
        this[key] = data[key];
      }
    });
    this.updatedAt = Date.now();
  }

  /**
   * 获取避孕方式名称
   */
  getContraceptionName(contraceptionOptions) {
    const option = contraceptionOptions.find(item => item.id === this.contraceptionId);
    return option ? option.name : '未选择';
  }


  /**
   * 转换为存储格式
   */
  toStorage() {
    return {
      id: this.id,
      date: this.date,
      time: this.time,
      timestamp: this.timestamp,
      contraceptionId: this.contraceptionId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  /**
   * 从存储格式创建实例
   */
  static fromStorage(data) {
    return new IntimacyRecord(data);
  }

  /**
   * 验证记录数据
   */
  validate() {
    const errors = [];

    if (!this.date) {
      errors.push('日期不能为空');
    }

    if (!this.time) {
      errors.push('时间不能为空');
    }

    if (this.contraceptionId < 0) {
      errors.push('避孕方式选择无效');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * 获取记录摘要信息
   */
  getSummary(contraceptionOptions) {
    return {
      id: this.id,
      date: this.date,
      time: this.time,
      contraceptionName: this.getContraceptionName(contraceptionOptions)
    };
  }
}

module.exports = IntimacyRecord;