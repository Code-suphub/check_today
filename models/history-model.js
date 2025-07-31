/**
 * 历史记录模型
 * 负责历史记录的管理、存储、查询、过滤和清理
 */

/**
 * 历史记录模型错误类
 */
class HistoryModelError extends Error {
  constructor(message, code = null, details = null) {
    super(message);
    this.name = 'HistoryModelError';
    this.code = code;
    this.details = details;
  }
}

/**
 * 历史记录模型类
 */
class HistoryModel {
  constructor() {
    // 内存缓存
    this.historyCache = new Map();
    
    // 配置选项
    this.options = {
      historyLimit: 1000,
      autoCleanupEnabled: false,
      autoCleanupDays: 30,
      compressionEnabled: false
    };
    
    // 数据版本
    this.currentDataVersion = '1.0.0';
    
    // 自动清理定时器
    this.autoCleanupTimer = null;
    
    // 最后清理时间记录
    this.lastCleanupTimes = new Map();
  }

  /**
   * 验证OpenID
   * @param {string} openId - OpenID
   */
  validateOpenId(openId) {
    if (typeof openId !== 'string') {
      throw new HistoryModelError('Invalid openId', 'INVALID_OPENID');
    }
    if (!openId || openId.trim() === '') {
      throw new HistoryModelError('Invalid openId', 'INVALID_OPENID');
    }
  }

  /**
   * 验证历史记录格式
   * @param {Object} record - 历史记录
   */
  validateHistoryRecord(record) {
    if (!record || typeof record !== 'object') {
      throw new HistoryModelError('Invalid history record', 'INVALID_RECORD');
    }
    
    if (!record.calculatorId || typeof record.calculatorId !== 'string' || record.calculatorId.trim() === '') {
      throw new HistoryModelError('Invalid history record', 'INVALID_RECORD');
    }
    
    if (!record.inputs || typeof record.inputs !== 'object') {
      throw new HistoryModelError('Invalid history record', 'INVALID_RECORD');
    }
    
    if (!record.result || typeof record.result !== 'object') {
      throw new HistoryModelError('Invalid history record', 'INVALID_RECORD');
    }
    
    if (!record.timestamp || typeof record.timestamp !== 'number' || record.timestamp <= 0) {
      throw new HistoryModelError('Invalid history record', 'INVALID_RECORD');
    }
  }

  /**
   * 添加历史记录
   * @param {string} openId - 用户OpenID
   * @param {Object} record - 历史记录
   */
  async addRecord(openId, record) {
    this.validateOpenId(openId);
    this.validateHistoryRecord(record);
    
    try {
      // 获取现有历史记录
      let history = await this.getHistory(openId);
      
      // 添加新记录到开头（最新的在前）
      history.unshift(record);
      
      // 应用历史记录限制
      if (history.length > this.options.historyLimit) {
        history = history.slice(0, this.options.historyLimit);
      }
      
      // 按时间倒序排序
      history.sort((a, b) => b.timestamp - a.timestamp);
      
      // 更新缓存
      this.historyCache.set(openId, history);
      
      // 保存到存储
      await this.saveToStorage(openId, history);
      
    } catch (error) {
      if (error instanceof HistoryModelError) {
        throw error;
      }
      throw new HistoryModelError('Failed to add history record', 'ADD_RECORD_ERROR', error.message);
    }
  }

  /**
   * 获取历史记录
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Array>} 历史记录数组
   */
  async getHistory(openId) {
    this.validateOpenId(openId);
    
    try {
      // 先从缓存获取
      if (this.historyCache.has(openId)) {
        return this.historyCache.get(openId);
      }
      
      // 从存储加载
      const history = await this.loadFromStorage(openId);
      
      // 缓存到内存
      this.historyCache.set(openId, history);
      
      return history;
    } catch (error) {
      if (error instanceof HistoryModelError) {
        throw error;
      }
      throw new HistoryModelError('Failed to get history', 'GET_HISTORY_ERROR', error.message);
    }
  }

  /**
   * 按计算器类型获取历史记录
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   * @returns {Promise<Array>} 过滤后的历史记录
   */
  async getHistoryByCalculator(openId, calculatorId) {
    const history = await this.getHistory(openId);
    return history.filter(record => record.calculatorId === calculatorId);
  }

  /**
   * 按时间范围获取历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} startTime - 开始时间
   * @param {number} endTime - 结束时间
   * @returns {Promise<Array>} 过滤后的历史记录
   */
  async getHistoryByTimeRange(openId, startTime, endTime) {
    const history = await this.getHistory(openId);
    return history.filter(record => 
      record.timestamp >= startTime && record.timestamp <= endTime
    );
  }

  /**
   * 分页获取历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} page - 页码（从1开始）
   * @param {number} pageSize - 页大小
   * @returns {Promise<Object>} 分页结果
   */
  async getHistoryPaginated(openId, page, pageSize) {
    const history = await this.getHistory(openId);
    const total = history.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const records = history.slice(startIndex, endIndex);
    
    return {
      records,
      total,
      page,
      pageSize,
      totalPages
    };
  }

  /**
   * 搜索历史记录
   * @param {string} openId - 用户OpenID
   * @param {string} keyword - 搜索关键词
   * @returns {Promise<Array>} 搜索结果
   */
  async searchHistory(openId, keyword) {
    const history = await this.getHistory(openId);
    const lowerKeyword = keyword.toLowerCase();
    
    return history.filter(record => {
      const calculatorId = record.calculatorId.toLowerCase();
      const inputsStr = JSON.stringify(record.inputs).toLowerCase();
      const resultStr = JSON.stringify(record.result).toLowerCase();
      
      return calculatorId.includes(lowerKeyword) ||
             inputsStr.includes(lowerKeyword) ||
             resultStr.includes(lowerKeyword);
    });
  }

  /**
   * 获取历史记录统计信息
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object>} 统计信息
   */
  async getHistoryStats(openId) {
    const history = await this.getHistory(openId);
    const stats = {
      total: history.length,
      byCalculator: {},
      byDate: {},
      recentActivity: []
    };
    
    // 按计算器统计
    history.forEach(record => {
      const calculatorId = record.calculatorId;
      stats.byCalculator[calculatorId] = (stats.byCalculator[calculatorId] || 0) + 1;
    });
    
    // 按日期统计
    history.forEach(record => {
      const date = new Date(record.timestamp).toDateString();
      stats.byDate[date] = (stats.byDate[date] || 0) + 1;
    });
    
    // 最近活动（最近7天）
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    stats.recentActivity = history.filter(record => record.timestamp >= sevenDaysAgo);
    
    return stats;
  }

  /**
   * 设置历史记录限制
   * @param {number} limit - 限制数量
   */
  setHistoryLimit(limit) {
    if (typeof limit !== 'number' || limit <= 0) {
      throw new HistoryModelError('Invalid history limit', 'INVALID_LIMIT');
    }
    this.options.historyLimit = limit;
  }

  /**
   * 获取历史记录限制
   * @returns {number} 限制数量
   */
  getHistoryLimit() {
    return this.options.historyLimit;
  }

  /**
   * 按限制清理历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} limit - 保留数量
   * @returns {Promise<number>} 清理的记录数
   */
  async cleanHistoryByLimit(openId, limit) {
    this.validateOpenId(openId);
    
    const history = await this.getHistory(openId);
    const originalLength = history.length;
    
    if (originalLength <= limit) {
      return 0;
    }
    
    // 保留最新的记录
    const cleanedHistory = history.slice(0, limit);
    
    // 更新缓存和存储
    this.historyCache.set(openId, cleanedHistory);
    await this.saveToStorage(openId, cleanedHistory);
    
    return originalLength - limit;
  }

  /**
   * 清理指定计算器的历史记录
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   * @returns {Promise<number>} 清理的记录数
   */
  async clearHistoryByCalculator(openId, calculatorId) {
    this.validateOpenId(openId);
    
    const history = await this.getHistory(openId);
    const originalLength = history.length;
    
    const filteredHistory = history.filter(record => record.calculatorId !== calculatorId);
    
    // 更新缓存和存储
    this.historyCache.set(openId, filteredHistory);
    await this.saveToStorage(openId, filteredHistory);
    
    return originalLength - filteredHistory.length;
  }

  /**
   * 清理指定时间范围的历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} startTime - 开始时间
   * @param {number} endTime - 结束时间
   * @returns {Promise<number>} 清理的记录数
   */
  async clearHistoryByTimeRange(openId, startTime, endTime) {
    this.validateOpenId(openId);
    
    const history = await this.getHistory(openId);
    const originalLength = history.length;
    
    const filteredHistory = history.filter(record => 
      record.timestamp < startTime || record.timestamp > endTime
    );
    
    // 更新缓存和存储
    this.historyCache.set(openId, filteredHistory);
    await this.saveToStorage(openId, filteredHistory);
    
    return originalLength - filteredHistory.length;
  }

  /**
   * 清理过期的历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} expireDays - 过期天数
   * @returns {Promise<number>} 清理的记录数
   */
  async clearExpiredHistory(openId, expireDays) {
    this.validateOpenId(openId);
    
    const expireTime = Date.now() - expireDays * 24 * 60 * 60 * 1000;
    const history = await this.getHistory(openId);
    const originalLength = history.length;
    
    const filteredHistory = history.filter(record => record.timestamp >= expireTime);
    
    // 更新缓存和存储
    this.historyCache.set(openId, filteredHistory);
    await this.saveToStorage(openId, filteredHistory);
    
    return originalLength - filteredHistory.length;
  }

  /**
   * 清理所有历史记录
   * @param {string} openId - 用户OpenID
   * @returns {Promise<number>} 清理的记录数
   */
  async clearAllHistory(openId) {
    this.validateOpenId(openId);
    
    const history = await this.getHistory(openId);
    const originalLength = history.length;
    
    // 清空历史记录
    this.historyCache.set(openId, []);
    await this.saveToStorage(openId, []);
    
    return originalLength;
  }

  /**
   * 批量清理多个用户的历史记录
   * @param {Array} openIds - 用户OpenID数组
   * @returns {Promise<Object>} 清理结果
   */
  async batchClearHistory(openIds) {
    const results = {};
    
    for (const openId of openIds) {
      try {
        results[openId] = await this.clearAllHistory(openId);
      } catch (error) {
        results[openId] = 0;
      }
    }
    
    return results;
  }

  /**
   * 设置自动清理启用状态
   * @param {boolean} enabled - 是否启用
   */
  setAutoCleanupEnabled(enabled) {
    this.options.autoCleanupEnabled = enabled;
    
    if (enabled) {
      this.startAutoCleanup();
    } else {
      this.stopAutoCleanup();
    }
  }

  /**
   * 设置自动清理天数
   * @param {number} days - 天数
   */
  setAutoCleanupDays(days) {
    if (typeof days !== 'number' || days <= 0) {
      throw new HistoryModelError('Invalid cleanup days', 'INVALID_CLEANUP_DAYS');
    }
    this.options.autoCleanupDays = days;
  }

  /**
   * 执行自动清理
   * @param {string} openId - 用户OpenID
   * @returns {Promise<number>} 清理的记录数
   */
  async performAutoCleanup(openId) {
    if (!this.options.autoCleanupEnabled) {
      return 0;
    }
    
    return await this.clearExpiredHistory(openId, this.options.autoCleanupDays);
  }

  /**
   * 启动自动清理定时器
   * @private
   */
  startAutoCleanup() {
    if (this.autoCleanupTimer) {
      clearInterval(this.autoCleanupTimer);
    }
    
    // 每天执行一次自动清理
    this.autoCleanupTimer = setInterval(() => {
      this.performBatchAutoCleanup();
    }, 24 * 60 * 60 * 1000);
  }

  /**
   * 停止自动清理定时器
   * @private
   */
  stopAutoCleanup() {
    if (this.autoCleanupTimer) {
      clearInterval(this.autoCleanupTimer);
      this.autoCleanupTimer = null;
    }
  }

  /**
   * 批量执行自动清理
   * @private
   */
  async performBatchAutoCleanup() {
    const openIds = Array.from(this.historyCache.keys());
    
    for (const openId of openIds) {
      try {
        await this.performAutoCleanup(openId);
      } catch (error) {
        // 忽略单个用户的清理错误
        console.warn(`Auto cleanup failed for user ${openId}:`, error);
      }
    }
  }

  /**
   * 序列化历史记录数据
   * @param {Array} history - 历史记录数组
   * @returns {string} 序列化后的字符串
   */
  serializeHistory(history) {
    try {
      return JSON.stringify(history);
    } catch (error) {
      throw new HistoryModelError('Failed to serialize history data', 'SERIALIZE_ERROR', error.message);
    }
  }

  /**
   * 反序列化历史记录数据
   * @param {string} serializedData - 序列化的数据
   * @returns {Array} 历史记录数组
   */
  deserializeHistory(serializedData) {
    try {
      const history = JSON.parse(serializedData);
      return Array.isArray(history) ? history : [];
    } catch (error) {
      throw new HistoryModelError('Failed to deserialize history data', 'DESERIALIZE_ERROR', error.message);
    }
  }

  /**
   * 保存历史记录到存储
   * @param {string} openId - 用户OpenID
   * @param {Array} history - 历史记录数组
   * @private
   */
  async saveToStorage(openId, history) {
    try {
      const serializedData = this.serializeHistory(history);
      const storageKey = `history_data_${openId}`;
      
      // 优先使用全局的mockWx（测试环境）
      if (global.mockWx && global.mockWx.setStorageSync) {
        global.mockWx.setStorageSync(storageKey, serializedData);
      } else if (typeof wx !== 'undefined' && wx.setStorageSync) {
        wx.setStorageSync(storageKey, serializedData);
      }
    } catch (error) {
      if (error.code === 'STORAGE_QUOTA_EXCEEDED') {
        // 存储空间不足，触发清理
        await this.handleStorageQuotaExceeded(openId);
        throw error;
      }
      
      throw new HistoryModelError('Failed to save history data', 'STORAGE_SAVE_ERROR', error.message);
    }
  }

  /**
   * 从存储加载历史记录
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Array>} 历史记录数组
   * @private
   */
  async loadFromStorage(openId) {
    try {
      const storageKey = `history_data_${openId}`;
      let serializedData;
      
      // 优先使用全局的mockWx（测试环境）
      if (global.mockWx && global.mockWx.getStorageSync) {
        serializedData = global.mockWx.getStorageSync(storageKey);
      } else if (typeof wx !== 'undefined' && wx.getStorageSync) {
        serializedData = wx.getStorageSync(storageKey);
      }
      
      if (!serializedData) {
        return [];
      }
      
      return this.deserializeHistory(serializedData);
    } catch (error) {
      throw new HistoryModelError('Failed to load history data', 'STORAGE_LOAD_ERROR', error.message);
    }
  }

  /**
   * 处理存储空间不足
   * @param {string} openId - 用户OpenID
   * @private
   */
  async handleStorageQuotaExceeded(openId) {
    try {
      // 尝试清理过期记录
      const cleanedCount = await this.clearExpiredHistory(openId, 30);
      
      if (cleanedCount === 0) {
        // 如果没有过期记录，清理一半的历史记录
        const history = await this.getHistory(openId);
        const halfLimit = Math.floor(history.length / 2);
        await this.cleanHistoryByLimit(openId, halfLimit);
      }
    } catch (error) {
      // 清理失败，忽略错误
      console.warn('Failed to handle storage quota exceeded:', error);
    }
  }

  /**
   * 清理内存缓存
   * @param {string} openId - 用户OpenID（可选，不传则清理所有）
   */
  clearCache(openId) {
    if (openId) {
      this.historyCache.delete(openId);
    } else {
      this.historyCache.clear();
    }
  }

  /**
   * 获取缓存大小
   * @returns {number} 缓存中的用户数量
   */
  getCacheSize() {
    return this.historyCache.size;
  }

  /**
   * 获取存储信息
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object>} 存储信息
   */
  async getStorageInfo(openId) {
    const history = await this.getHistory(openId);
    const serializedData = this.serializeHistory(history);
    const dataSize = serializedData.length;
    
    return {
      recordCount: history.length,
      dataSize,
      estimatedSize: dataSize,
      lastModified: history.length > 0 ? Math.max(...history.map(r => r.timestamp)) : null
    };
  }

  /**
   * 导出历史记录
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object>} 导出数据
   */
  async exportHistory(openId) {
    const history = await this.getHistory(openId);
    const stats = await this.getHistoryStats(openId);
    
    return {
      version: this.currentDataVersion,
      exportTime: Date.now(),
      openId,
      history,
      stats
    };
  }

  /**
   * 导入历史记录
   * @param {string} openId - 用户OpenID
   * @param {Object} importData - 导入数据
   * @param {Object} options - 选项
   */
  async importHistory(openId, importData, options = {}) {
    this.validateOpenId(openId);
    
    if (!importData.history || !Array.isArray(importData.history)) {
      throw new HistoryModelError('Invalid import data', 'INVALID_IMPORT_DATA');
    }
    
    // 验证导入的记录
    for (const record of importData.history) {
      this.validateHistoryRecord(record);
    }
    
    if (options.merge) {
      // 合并模式：与现有记录合并
      const existingHistory = await this.getHistory(openId);
      const mergedHistory = [...importData.history, ...existingHistory];
      
      // 去重（基于时间戳和计算器ID）
      const uniqueHistory = mergedHistory.filter((record, index, array) => {
        return array.findIndex(r => 
          r.timestamp === record.timestamp && 
          r.calculatorId === record.calculatorId
        ) === index;
      });
      
      // 排序并应用限制
      uniqueHistory.sort((a, b) => b.timestamp - a.timestamp);
      const finalHistory = uniqueHistory.slice(0, this.options.historyLimit);
      
      this.historyCache.set(openId, finalHistory);
      await this.saveToStorage(openId, finalHistory);
    } else {
      // 替换模式：完全替换现有记录
      const sortedHistory = importData.history.sort((a, b) => b.timestamp - a.timestamp);
      const limitedHistory = sortedHistory.slice(0, this.options.historyLimit);
      
      this.historyCache.set(openId, limitedHistory);
      await this.saveToStorage(openId, limitedHistory);
    }
  }

  /**
   * 销毁模型实例
   */
  destroy() {
    this.stopAutoCleanup();
    this.clearCache();
    this.lastCleanupTimes.clear();
  }
  /**
   * 获取最近历史记录（简化版本，不需要openId）
   * @returns {Promise<Array>} 最近的历史记录列表
   */
  async getRecentHistory() {
    try {
      const history = wx.getStorageSync('calculator_history') || [];
      return history.slice(0, 10); // 返回最近10条记录
    } catch (error) {
      console.error('获取最近历史记录失败:', error);
      return [];
    }
  }
}

// 创建单例实例
const historyModel = new HistoryModel();

module.exports = historyModel;