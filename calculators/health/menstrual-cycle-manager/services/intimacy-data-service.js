// calculators/health/menstrual-cycle-manager/services/intimacy-data-service.js
// 爱爱记录数据服务

const IntimacyRecord = require('../models/intimacy-record');

class IntimacyDataService {
  constructor() {
    this.storageKey = 'menstrual_intimacy_records';
    this.isInitialized = false;
    this.records = [];
  }

  /**
   * 确保服务已初始化
   */
  async ensureInitialized() {
    if (!this.isInitialized) {
      await this.loadRecords();
      this.isInitialized = true;
    }
  }

  /**
   * 从本地存储加载记录
   */
  async loadRecords() {
    try {
      const recordsStr = wx.getStorageSync(this.storageKey);
      if (recordsStr) {
        const recordsData = JSON.parse(recordsStr);
        this.records = recordsData.map(data => IntimacyRecord.fromStorage(data));
        console.log('📚 加载爱爱记录成功:', this.records.length, '条记录');
      } else {
        this.records = [];
        console.log('📚 未找到爱爱记录，初始化为空数组');
      }
    } catch (error) {
      console.error('❌ 加载爱爱记录失败:', error);
      this.records = [];
    }
  }

  /**
   * 保存记录到本地存储
   */
  async saveRecords() {
    try {
      const recordsData = this.records.map(record => record.toStorage());
      wx.setStorageSync(this.storageKey, JSON.stringify(recordsData));
      console.log('💾 保存了', this.records.length, '条爱爱记录');
      return true;
    } catch (error) {
      console.error('❌ 保存爱爱记录失败:', error);
      return false;
    }
  }

  /**
   * 添加新记录
   */
  async addRecord(recordData) {
    try {
      const record = new IntimacyRecord(recordData);
      const validation = record.validate();
      
      if (!validation.isValid) {
        throw new Error('记录数据验证失败: ' + validation.errors.join(', '));
      }

      this.records.push(record);
      await this.saveRecords();
      
      console.log('✅ 添加爱爱记录成功:', record, new Date().toLocaleTimeString());
      return record;
    } catch (error) {
      console.error('❌ 添加爱爱记录失败:', error);
      throw error;
    }
  }

  /**
   * 更新记录
   */
  async updateRecord(recordId, recordData) {
    try {
      const record = this.records.find(r => r.id === recordId);
      if (!record) {
        throw new Error('未找到要更新的记录');
      }

      record.update(recordData);
      const validation = record.validate();
      
      if (!validation.isValid) {
        throw new Error('记录数据验证失败: ' + validation.errors.join(', '));
      }

      await this.saveRecords();
      
      console.log('✅ 更新爱爱记录成功:', record.id);
      return record;
    } catch (error) {
      console.error('❌ 更新爱爱记录失败:', error);
      throw error;
    }
  }

  /**
   * 删除记录
   */
  async deleteRecord(recordId) {
    try {
      const index = this.records.findIndex(r => r.id === recordId);
      if (index === -1) {
        throw new Error('未找到要删除的记录');
      }

      this.records.splice(index, 1);
      await this.saveRecords();
      
      console.log('✅ 删除爱爱记录成功:', recordId);
      return true;
    } catch (error) {
      console.error('❌ 删除爱爱记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取指定日期的记录
   */
  getRecordsByDate(date) {
    return this.records.filter(r => r.date === date);
  }

  /**
   * 获取日期范围内的记录
   */
  getRecordsInRange(startDate, endDate) {
    return this.records.filter(r => r.date >= startDate && r.date <= endDate);
  }

  /**
   * 获取最近的记录
   */
  getRecentRecord() {
    if (this.records.length === 0) return null;
    return this.records.reduce((recent, record) => {
      return record.timestamp > recent.timestamp ? record : recent;
    });
  }

  /**
   * 获取统计数据
   */
  getStatistics(startDate, endDate) {
    const rangeRecords = this.getRecordsInRange(startDate, endDate);
    
    if (rangeRecords.length === 0) {
      return {
        totalRecords: 0,
        totalDays: 0,
        averageFrequency: 0,
        contraceptionStats: {}
      };
    }

    // 计算涉及的天数
    const uniqueDates = [...new Set(rangeRecords.map(r => r.date))];
    
    // 计算避孕方式统计
    const contraceptionStats = {};
    rangeRecords.forEach(record => {
      const id = record.contraceptionId;
      contraceptionStats[id] = (contraceptionStats[id] || 0) + 1;
    });

    // 计算日期范围
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    return {
      totalRecords: rangeRecords.length,
      totalDays: uniqueDates.length,
      averageFrequency: rangeRecords.length / diffDays * 7, // 每周频率
      contraceptionStats
    };
  }

  /**
   * 获取所有记录
   */
  getAllRecords() {
    return [...this.records];
  }

  /**
   * 清空所有记录
   */
  async clearAllRecords() {
    try {
      this.records = [];
      await this.saveRecords();
      console.log('✅ 清空所有爱爱记录成功');
      return true;
    } catch (error) {
      console.error('❌ 清空爱爱记录失败:', error);
      return false;
    }
  }

  /**
   * 导出记录数据
   */
  exportRecords() {
    return this.records.map(record => record.toStorage());
  }

  /**
   * 导入记录数据
   */
  async importRecords(recordsData) {
    try {
      const records = recordsData.map(data => IntimacyRecord.fromStorage(data));
      
      // 验证所有记录
      for (const record of records) {
        const validation = record.validate();
        if (!validation.isValid) {
          throw new Error(`记录 ${record.id} 验证失败: ${validation.errors.join(', ')}`);
        }
      }

      this.records = records;
      await this.saveRecords();
      
      console.log('✅ 导入爱爱记录成功:', records.length, '条');
      return true;
    } catch (error) {
      console.error('❌ 导入爱爱记录失败:', error);
      throw error;
    }
  }
}

module.exports = IntimacyDataService;