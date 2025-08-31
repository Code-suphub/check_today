/**
 * 经期数据统一存储服务
 * 负责所有 KimiModel 记录的持久化管理
 */

const KimiModel = require('./kimi/model');

const STORAGE_KEY = 'kimi_period_records';

class PeriodStorageService {
  /**
   * 获取所有经期记录
   * @returns {Array<KimiModel>}
   */
  getAllRecords() {
    try {
      const data = wx.getStorageSync(STORAGE_KEY) || [];
      return data.map(item => {
        const model = new KimiModel(item);
        // 恢复原有属性
        Object.assign(model, item);
        return model;
      });
    } catch (error) {
      console.error('❌ 获取经期记录失败:', error);
      return [];
    }
  }

  /**
   * 保存经期记录
   * @param {KimiModel} record 
   */
  saveRecord(record) {
    try {
      const records = this.getAllRecords();
      const existingIndex = records.findIndex(r => r.id === record.id);
      
      if (existingIndex >= 0) {
        records[existingIndex] = record;
      } else {
        records.push(record);
      }
      
      // 按开始日期排序
      records.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      
      wx.setStorageSync(STORAGE_KEY, records);
      console.log('💾 保存经期记录:', { id: record.id, startDate: record.startDate, endDate: record.endDate });
      return true;
    } catch (error) {
      console.error('❌ 保存经期记录失败:', error);
      return false;
    }
  }

  /**
   * 删除经期记录
   * @param {String} id 
   */
  deleteRecord(id) {
    try {
      const records = this.getAllRecords();
      const filteredRecords = records.filter(r => r.id !== id);
      wx.setStorageSync(STORAGE_KEY, filteredRecords);
      console.log('🗑️ 删除经期记录:', id);
      return true;
    } catch (error) {
      console.error('❌ 删除经期记录失败:', error);
      return false;
    }
  }

  /**
   * 查找包含指定日期的经期记录
   * @param {String} date YYYY-MM-DD
   * @returns {KimiModel|null}
   */
  findRecordByDate(date) {
    const records = this.getAllRecords();
    const targetDate = new Date(date);
    
    return records.find(record => {
      if (!record.isCompleted()) return false;
      const start = new Date(record.startDate);
      const end = new Date(record.endDate);
      return targetDate >= start && targetDate <= end;
    }) || null;
  }

  /**
   * 获取进行中的经期记录
   * @returns {KimiModel|null}
   */
  getOngoingRecord() {
    const records = this.getAllRecords();
    return records.find(record => record.isReal && record.isOngoing()) || null;
  }

  /**
   * 获取已完成的手动经期记录
   * @returns {Array<KimiModel>}
   */
  getCompletedManualRecords() {
    const records = this.getAllRecords();
    return records.filter(record => record.isReal && record.isCompleted());
  }

  /**
   * 获取预测经期记录
   * @returns {Array<KimiModel>}
   */
  getPredictedRecords() {
    const records = this.getAllRecords();
    return records.filter(record => !record.isReal);
  }

  /**
   * 清理所有预测记录
   */
  clearPredictedRecords() {
    try {
      const records = this.getAllRecords();
      const manualRecords = records.filter(record => record.isReal);
      wx.setStorageSync(STORAGE_KEY, manualRecords);
      console.log('🧹 清理所有预测记录');
      return true;
    } catch (error) {
      console.error('❌ 清理预测记录失败:', error);
      return false;
    }
  }

  /**
   * 从现有 settings 迁移数据
   * @param {Object} settings 
   */
  migrateFromSettings(settings) {
    if (!settings.lastPeriod) return;

    const existingRecords = this.getAllRecords();
    const settingsId = `migrate-${settings.lastPeriod}`;
    
    // 检查是否已迁移
    if (existingRecords.find(r => r.id === settingsId)) return;

    const record = new KimiModel({
      id: settingsId,
      startDate: settings.lastPeriod,
      endDate: settings.periodEndDate || '',
      isReal: true
    });

    this.saveRecord(record);
    console.log('📦 从 settings 迁移数据:', record);
  }
}

module.exports = new PeriodStorageService();