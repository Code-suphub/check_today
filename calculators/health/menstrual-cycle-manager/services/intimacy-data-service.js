// calculators/health/menstrual-cycle-manager/services/intimacy-data-service.js
// 爱爱记录数据服务

const IntimacyRecord = require('../models/intimacy-record');

class IntimacyDataService {
  constructor() {
    this.storageKey = 'menstrual_intimacy_records';
    this.records = new Map(); // date -> IntimacyRecord[]
    this.initialized = false;
  }

  /**
   * 初始化服务
   */
  async initialize() {
    if (this.initialized) return;

    try {
      await this.loadFromStorage();
      this.initialized = true;
      console.log('🔥 爱爱记录服务初始化完成');
    } catch (error) {
      console.error('❌ 爱爱记录服务初始化失败:', error);
      throw error;
    }
  }

  /**
   * 确保服务已初始化
   */
  async ensureInitialized() {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  /**
   * 从存储中加载数据
   */
  async loadFromStorage() {
    try {
      const storedData = wx.getStorageSync(this.storageKey) || {};
      this.records.clear();

      Object.keys(storedData).forEach(date => {
        const dayRecords = storedData[date].map(recordData => 
          IntimacyRecord.fromStorage(recordData)
        );
        this.records.set(date, dayRecords);
      });

      console.log(`📥 加载了 ${this.records.size} 天的爱爱记录`);
    } catch (error) {
      console.error('❌ 从存储加载爱爱记录失败:', error);
      this.records.clear();
    }
  }

  /**
   * 保存数据到存储
   */
  async saveToStorage() {
    try {
      const storageData = {};
      
      this.records.forEach((dayRecords, date) => {
        if (dayRecords && dayRecords.length > 0) {
          storageData[date] = dayRecords.map(record => record.toStorage());
        }
      });

      wx.setStorageSync(this.storageKey, storageData);
      console.log(`💾 保存了 ${Object.keys(storageData).length} 天的爱爱记录`);
    } catch (error) {
      console.error('❌ 保存爱爱记录到存储失败:', error);
      throw error;
    }
  }

  /**
   * 添加爱爱记录
   */
  async addRecord(recordData) {
    await this.ensureInitialized();

    try {
      const record = new IntimacyRecord(recordData);
      const validation = record.validate();

      if (!validation.isValid) {
        throw new Error(`记录验证失败: ${validation.errors.join(', ')}`);
      }

      const date = record.date;
      if (!this.records.has(date)) {
        this.records.set(date, []);
      }

      this.records.get(date).push(record);
      await this.saveToStorage();

      console.log(`✅ 添加爱爱记录成功: ${date} ${record.time}`);
      return record;
    } catch (error) {
      console.error('❌ 添加爱爱记录失败:', error);
      throw error;
    }
  }

  /**
   * 更新爱爱记录
   */
  async updateRecord(recordId, updateData) {
    await this.ensureInitialized();

    try {
      let targetRecord = null;
      let targetDate = null;

      // 查找目标记录
      for (const [date, dayRecords] of this.records.entries()) {
        const record = dayRecords.find(r => r.id === recordId);
        if (record) {
          targetRecord = record;
          targetDate = date;
          break;
        }
      }

      if (!targetRecord) {
        throw new Error(`未找到ID为 ${recordId} 的记录`);
      }

      targetRecord.update(updateData);
      const validation = targetRecord.validate();

      if (!validation.isValid) {
        throw new Error(`记录验证失败: ${validation.errors.join(', ')}`);
      }

      await this.saveToStorage();
      console.log(`✅ 更新爱爱记录成功: ${recordId}`);
      return targetRecord;
    } catch (error) {
      console.error('❌ 更新爱爱记录失败:', error);
      throw error;
    }
  }

  /**
   * 删除爱爱记录
   */
  async deleteRecord(recordId) {
    await this.ensureInitialized();

    try {
      let deleted = false;

      for (const [date, dayRecords] of this.records.entries()) {
        const index = dayRecords.findIndex(r => r.id === recordId);
        if (index !== -1) {
          dayRecords.splice(index, 1);
          
          // 如果该日期没有记录了，删除该日期条目
          if (dayRecords.length === 0) {
            this.records.delete(date);
          }
          
          deleted = true;
          break;
        }
      }

      if (!deleted) {
        throw new Error(`未找到ID为 ${recordId} 的记录`);
      }

      await this.saveToStorage();
      console.log(`✅ 删除爱爱记录成功: ${recordId}`);
      return true;
    } catch (error) {
      console.error('❌ 删除爱爱记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取指定日期的爱爱记录
   */
  getRecordsByDate(date) {
    this.ensureInitialized();
    return this.records.get(date) || [];
  }

  /**
   * 获取日期范围内的爱爱记录
   */
  getRecordsInRange(startDate, endDate) {
    this.ensureInitialized();
    
    const result = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    for (const [date, dayRecords] of this.records.entries()) {
      const recordDate = new Date(date);
      if (recordDate >= start && recordDate <= end) {
        result.push(...dayRecords);
      }
    }

    return result.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  /**
   * 获取所有爱爱记录
   */
  getAllRecords() {
    this.ensureInitialized();
    
    const allRecords = [];
    this.records.forEach(dayRecords => {
      allRecords.push(...dayRecords);
    });

    return allRecords.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  /**
   * 获取记录统计信息
   */
  getStatistics(startDate, endDate) {
    const records = startDate && endDate 
      ? this.getRecordsInRange(startDate, endDate)
      : this.getAllRecords();

    if (records.length === 0) {
      return {
        totalRecords: 0,
        totalDays: 0,
        averageFrequency: 0,
        contraceptionStats: {},
        moodStats: {},
        satisfactionStats: {}
      };
    }

    // 统计避孕方式
    const contraceptionStats = {};
    records.forEach(record => {
      const id = record.contraceptionId;
      contraceptionStats[id] = (contraceptionStats[id] || 0) + 1;
    });

    // 统计心情
    const moodStats = {};
    records.forEach(record => {
      const mood = record.mood;
      moodStats[mood] = (moodStats[mood] || 0) + 1;
    });

    // 统计满意度
    const satisfactionStats = {};
    records.forEach(record => {
      const satisfaction = record.satisfaction;
      satisfactionStats[satisfaction] = (satisfactionStats[satisfaction] || 0) + 1;
    });

    // 计算涉及的天数
    const uniqueDates = new Set(records.map(r => r.date));
    const totalDays = uniqueDates.size;

    // 计算平均频率（每月）
    const firstRecord = records[0];
    const lastRecord = records[records.length - 1];
    const daysDiff = Math.max(1, 
      Math.ceil((new Date(lastRecord.date) - new Date(firstRecord.date)) / (1000 * 60 * 60 * 24))
    );
    const averageFrequency = Math.round((records.length / daysDiff) * 30 * 10) / 10;

    return {
      totalRecords: records.length,
      totalDays,
      averageFrequency,
      contraceptionStats,
      moodStats,
      satisfactionStats,
      dateRange: {
        start: firstRecord.date,
        end: lastRecord.date
      }
    };
  }

  /**
   * 检查指定日期是否有爱爱记录
   */
  hasRecordsOnDate(date) {
    return this.getRecordsByDate(date).length > 0;
  }

  /**
   * 获取最近的爱爱记录
   */
  getRecentRecord() {
    const allRecords = this.getAllRecords();
    return allRecords.length > 0 ? allRecords[allRecords.length - 1] : null;
  }

  /**
   * 清空所有记录
   */
  async clearAllRecords() {
    try {
      this.records.clear();
      wx.removeStorageSync(this.storageKey);
      console.log('✅ 清空所有爱爱记录成功');
      return true;
    } catch (error) {
      console.error('❌ 清空爱爱记录失败:', error);
      throw error;
    }
  }

  /**
   * 导出数据
   */
  exportData() {
    const exportData = {};
    this.records.forEach((dayRecords, date) => {
      exportData[date] = dayRecords.map(record => record.toStorage());
    });

    return {
      version: '1.0',
      exportTime: new Date().toISOString(),
      data: exportData
    };
  }

  /**
   * 导入数据
   */
  async importData(importData) {
    try {
      if (!importData.data) {
        throw new Error('导入数据格式错误');
      }

      this.records.clear();
      
      Object.keys(importData.data).forEach(date => {
        const dayRecords = importData.data[date].map(recordData => 
          IntimacyRecord.fromStorage(recordData)
        );
        this.records.set(date, dayRecords);
      });

      await this.saveToStorage();
      console.log('✅ 导入爱爱记录成功');
      return true;
    } catch (error) {
      console.error('❌ 导入爱爱记录失败:', error);
      throw error;
    }
  }
}

module.exports = IntimacyDataService;