// calculators/health/menstrual-cycle-manager/models/intimacy-record.js
// 爱爱记录数据模型

class IntimacyRecord {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.date = data.date || this.formatDate(new Date());
    this.time = data.time || this.formatTime(new Date());
    this.timestamp = data.timestamp || Date.now();
    this.contraceptionId = data.contraceptionId || 0; // 避孕方式ID
    this.note = data.note || ''; // 备注
    this.mood = data.mood || 3; // 心情评分 1-5
    this.satisfaction = data.satisfaction || 3; // 满意度评分 1-5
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
   * 获取心情描述
   */
  getMoodDescription() {
    const moodMap = {
      1: '很差',
      2: '一般',
      3: '正常',
      4: '很好',
      5: '极好'
    };
    return moodMap[this.mood] || '正常';
  }

  /**
   * 获取满意度描述
   */
  getSatisfactionDescription() {
    const satisfactionMap = {
      1: '很不满意',
      2: '不满意',
      3: '一般',
      4: '满意',
      5: '很满意'
    };
    return satisfactionMap[this.satisfaction] || '一般';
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
      note: this.note,
      mood: this.mood,
      satisfaction: this.satisfaction,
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

    if (this.mood < 1 || this.mood > 5) {
      errors.push('心情评分必须在1-5之间');
    }

    if (this.satisfaction < 1 || this.satisfaction > 5) {
      errors.push('满意度评分必须在1-5之间');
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
      contraceptionName: this.getContraceptionName(contraceptionOptions),
      moodDescription: this.getMoodDescription(),
      satisfactionDescription: this.getSatisfactionDescription(),
      hasNote: !!this.note
    };
  }
}

module.exports = IntimacyRecord;