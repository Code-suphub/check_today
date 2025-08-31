// calculators/health/menstrual-cycle-manager/services/storage-service.js
// 本地存储服务

/**
 * 存储服务类
 * 封装微信小程序的本地存储操作
 */
class StorageService {
  
  constructor() {
    // 存储键名前缀
    this.keyPrefix = 'menstrual_manager_';
    
    // 存储键名定义
    this.keys = {
      periodRecords: `${this.keyPrefix}period_records`,
      dateIndex: `${this.keyPrefix}date_index`,
      userSettings: `${this.keyPrefix}user_settings`,
      appConfig: `${this.keyPrefix}app_config`,
      cacheData: `${this.keyPrefix}cache_data`
    };
    
    // 缓存配置
    this.cacheConfig = {
      maxSize: 100, // 最大缓存项数
      expireTime: 24 * 60 * 60 * 1000 // 24小时过期
    };
  }

  /**
   * 存储数据
   * @param {string} key 存储键名
   * @param {*} data 要存储的数据
   * @returns {Promise<boolean>} 是否成功
   */
  async setData(key, data) {
    try {
      // 添加时间戳和版本信息
      const storageData = {
        data: data,
        timestamp: Date.now(),
        version: '1.0.0'
      };
      
      await this.setStorageSync(key, storageData);
      return true;
    } catch (error) {
      console.error(`存储数据失败 [${key}]:`, error);
      return false;
    }
  }

  /**
   * 获取数据
   * @param {string} key 存储键名
   * @param {*} defaultValue 默认值
   * @returns {Promise<*>} 存储的数据
   */
  async getData(key, defaultValue = null) {
    try {
      const storageData = await this.getStorageSync(key);
      
      if (!storageData) {
        return defaultValue;
      }
      
      // 检查数据格式
      if (typeof storageData === 'object' && storageData.data !== undefined) {
        return storageData.data;
      }
      
      // 兼容旧格式数据
      return storageData;
    } catch (error) {
      console.error(`获取数据失败 [${key}]:`, error);
      return defaultValue;
    }
  }

  /**
   * 删除数据
   * @param {string} key 存储键名
   * @returns {Promise<boolean>} 是否成功
   */
  async removeData(key) {
    try {
      await this.removeStorageSync(key);
      return true;
    } catch (error) {
      console.error(`删除数据失败 [${key}]:`, error);
      return false;
    }
  }

  /**
   * 清空所有数据
   * @returns {Promise<boolean>} 是否成功
   */
  async clearAllData() {
    try {
      const keys = Object.values(this.keys);
      
      for (const key of keys) {
        await this.removeStorageSync(key);
      }
      
      return true;
    } catch (error) {
      console.error('清空所有数据失败:', error);
      return false;
    }
  }

  /**
   * 获取存储信息
   * @returns {Promise<Object>} 存储信息
   */
  async getStorageInfo() {
    try {
      return await this.getStorageInfoSync();
    } catch (error) {
      console.error('获取存储信息失败:', error);
      return {
        keys: [],
        currentSize: 0,
        limitSize: 0
      };
    }
  }

  /**
   * 存储经期记录
   * @param {Object} records 经期记录对象
   * @returns {Promise<boolean>} 是否成功
   */
  async savePeriodRecords(records) {
    return await this.setData(this.keys.periodRecords, records);
  }

  /**
   * 获取经期记录
   * @returns {Promise<Object>} 经期记录对象
   */
  async loadPeriodRecords() {
    return await this.getData(this.keys.periodRecords, {});
  }

  /**
   * 存储日期索引
   * @param {Object} dateIndex 日期索引对象
   * @returns {Promise<boolean>} 是否成功
   */
  async saveDateIndex(dateIndex) {
    return await this.setData(this.keys.dateIndex, dateIndex);
  }

  /**
   * 获取日期索引
   * @returns {Promise<Object>} 日期索引对象
   */
  async loadDateIndex() {
    return await this.getData(this.keys.dateIndex, {});
  }

  /**
   * 存储用户设置
   * @param {Object} settings 用户设置对象
   * @returns {Promise<boolean>} 是否成功
   */
  async saveUserSettings(settings) {
    return await this.setData(this.keys.userSettings, settings);
  }

  /**
   * 获取用户设置
   * @returns {Promise<Object>} 用户设置对象
   */
  async loadUserSettings() {
    const defaultSettings = {
      cycleLength: 28,
      periodLength: 5,
      ovulationDay: 14,
      notifications: {
        periodReminder: true,
        ovulationReminder: true,
        fertileWindowReminder: false
      },
      privacy: {
        dataBackup: false,
        shareAnalytics: false
      },
      display: {
        theme: 'default',
        weekStartsOn: 1,
        showPredictions: true,
        showConfidence: false
      }
    };
    
    return await this.getData(this.keys.userSettings, defaultSettings);
  }

  /**
   * 存储应用配置
   * @param {Object} config 应用配置对象
   * @returns {Promise<boolean>} 是否成功
   */
  async saveAppConfig(config) {
    return await this.setData(this.keys.appConfig, config);
  }

  /**
   * 获取应用配置
   * @returns {Promise<Object>} 应用配置对象
   */
  async loadAppConfig() {
    const defaultConfig = {
      version: '1.0.0',
      firstLaunch: true,
      lastBackup: null,
      dataVersion: 1
    };
    
    return await this.getData(this.keys.appConfig, defaultConfig);
  }

  /**
   * 缓存数据
   * @param {string} cacheKey 缓存键
   * @param {*} data 要缓存的数据
   * @param {number} expireTime 过期时间（毫秒）
   * @returns {Promise<boolean>} 是否成功
   */
  async setCacheData(cacheKey, data, expireTime = null) {
    try {
      const cacheData = await this.getData(this.keys.cacheData, {});
      
      cacheData[cacheKey] = {
        data: data,
        timestamp: Date.now(),
        expireTime: expireTime || (Date.now() + this.cacheConfig.expireTime)
      };
      
      // 清理过期缓存
      await this.cleanExpiredCache(cacheData);
      
      return await this.setData(this.keys.cacheData, cacheData);
    } catch (error) {
      console.error(`缓存数据失败 [${cacheKey}]:`, error);
      return false;
    }
  }

  /**
   * 获取缓存数据
   * @param {string} cacheKey 缓存键
   * @param {*} defaultValue 默认值
   * @returns {Promise<*>} 缓存的数据
   */
  async getCacheData(cacheKey, defaultValue = null) {
    try {
      const cacheData = await this.getData(this.keys.cacheData, {});
      const cached = cacheData[cacheKey];
      
      if (!cached) {
        return defaultValue;
      }
      
      // 检查是否过期
      if (Date.now() > cached.expireTime) {
        delete cacheData[cacheKey];
        await this.setData(this.keys.cacheData, cacheData);
        return defaultValue;
      }
      
      return cached.data;
    } catch (error) {
      console.error(`获取缓存数据失败 [${cacheKey}]:`, error);
      return defaultValue;
    }
  }

  /**
   * 清理过期缓存
   * @param {Object} cacheData 缓存数据对象
   */
  async cleanExpiredCache(cacheData) {
    const now = Date.now();
    const keys = Object.keys(cacheData);
    
    // 清理过期项
    keys.forEach(key => {
      if (cacheData[key].expireTime < now) {
        delete cacheData[key];
      }
    });
    
    // 如果缓存项过多，清理最旧的项
    const remainingKeys = Object.keys(cacheData);
    if (remainingKeys.length > this.cacheConfig.maxSize) {
      const sortedKeys = remainingKeys.sort((a, b) => 
        cacheData[a].timestamp - cacheData[b].timestamp
      );
      
      const keysToRemove = sortedKeys.slice(0, remainingKeys.length - this.cacheConfig.maxSize);
      keysToRemove.forEach(key => {
        delete cacheData[key];
      });
    }
  }

  /**
   * 数据备份
   * @returns {Promise<Object>} 备份数据
   */
  async backupData() {
    try {
      const backupData = {
        periodRecords: await this.loadPeriodRecords(),
        dateIndex: await this.loadDateIndex(),
        userSettings: await this.loadUserSettings(),
        appConfig: await this.loadAppConfig(),
        backupTime: new Date().toISOString(),
        version: '1.0.0'
      };
      
      return backupData;
    } catch (error) {
      console.error('数据备份失败:', error);
      throw error;
    }
  }

  /**
   * 数据恢复
   * @param {Object} backupData 备份数据
   * @returns {Promise<boolean>} 是否成功
   */
  async restoreData(backupData) {
    try {
      if (!backupData || typeof backupData !== 'object') {
        throw new Error('无效的备份数据');
      }
      
      // 验证备份数据结构
      const requiredKeys = ['periodRecords', 'dateIndex', 'userSettings'];
      for (const key of requiredKeys) {
        if (!(key in backupData)) {
          throw new Error(`备份数据缺少必需字段: ${key}`);
        }
      }
      
      // 恢复数据
      await this.savePeriodRecords(backupData.periodRecords);
      await this.saveDateIndex(backupData.dateIndex);
      await this.saveUserSettings(backupData.userSettings);
      
      if (backupData.appConfig) {
        await this.saveAppConfig(backupData.appConfig);
      }
      
      return true;
    } catch (error) {
      console.error('数据恢复失败:', error);
      return false;
    }
  }

  /**
   * 封装微信小程序存储API - 同步设置
   */
  async setStorageSync(key, data) {
    return new Promise((resolve, reject) => {
      try {
        wx.setStorageSync(key, data);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 封装微信小程序存储API - 同步获取
   */
  async getStorageSync(key) {
    return new Promise((resolve, reject) => {
      try {
        const data = wx.getStorageSync(key);
        resolve(data);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 封装微信小程序存储API - 同步删除
   */
  async removeStorageSync(key) {
    return new Promise((resolve, reject) => {
      try {
        wx.removeStorageSync(key);
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 封装微信小程序存储API - 获取存储信息
   */
  async getStorageInfoSync() {
    return new Promise((resolve, reject) => {
      try {
        const info = wx.getStorageInfoSync();
        resolve(info);
      } catch (error) {
        reject(error);
      }
    });
  }
}

module.exports = StorageService;