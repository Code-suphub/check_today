/**
 * 配置管理器
 * 专门处理 tools-sub 目录下的配置需求
 */

class ConfigManager {
  constructor() {
    this.cache = new Map();
  }

  /**
   * 获取配置
   * @param {string} key - 配置键，如 'datetime/menstrual_cycle'
   * @returns {Promise<Object>} 配置对象
   */
  async getConfig(key) {
    try {
      // 检查缓存
      if (this.cache.has(key)) {
        return this.cache.get(key);
      }

      // 根据key加载相应的配置文件
      let configData = null;
      
      if (key === 'datetime/menstrual_cycle') {
        configData = require('../tools-sub/config/datetime/menstrual_cycle.json');
      } else if (key === 'datetime/holidays') {
        configData = require('../tools-sub/config/datetime/holidays.json');
      } else if (key === 'datetime/timezones') {
        configData = require('../tools-sub/config/datetime/timezones.json');
      } else if (key === 'datetime/zodiac_constellation') {
        configData = require('../tools-sub/config/datetime/zodiac_constellation.json');
      } else if (key === 'datetime/life_stages') {
        configData = require('../tools-sub/config/datetime/life_stages.json');
      } else {
        // 默认返回空对象
        configData = { data: {} };
      }

      // 缓存结果
      this.cache.set(key, configData);
      
      return configData;
    } catch (error) {
      console.error(`加载配置失败 [${key}]:`, error);
      
      // 返回默认配置
      const defaultConfig = {
        data: {
          cycleParameters: {
            normalRange: { average: 28 },
            menstrualPeriod: { duration: { average: 5 } }
          },
          ovulationDay: { default: 14 },
          fertileWindow: { beforeOvulation: 5, afterOvulation: 1 }
        }
      };
      
      this.cache.set(key, defaultConfig);
      return defaultConfig;
    }
  }

  /**
   * 清除缓存
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * 获取缓存大小
   */
  getCacheSize() {
    return this.cache.size;
  }
}

// 创建单例实例
const configManager = new ConfigManager();

module.exports = configManager; 