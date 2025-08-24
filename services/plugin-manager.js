/**
 * 计算器插件管理器
 * 管理计算器的开启/关闭状态
 */
class PluginManager {
  constructor() {
    this.STORAGE_KEY = 'calculator_plugin_settings';
    this.defaultSettings = this.getDefaultSettings();
  }

  /**
   * 获取默认插件设置
   */
  getDefaultSettings() {
    return {
      // 生活实用
      'electricity-calculator': { enabled: true, category: 'lifestyle' },
      'air-conditioner-calculator': { enabled: true, category: 'lifestyle' },
      'fuel-consumption-calculator': { enabled: true, category: 'lifestyle' },
      'renovation-calculator': { enabled: true, category: 'lifestyle' },
      'health-calculator': { enabled: true, category: 'lifestyle' },
      'house-area-calculator': { enabled: true, category: 'lifestyle' },
      'education-cost-calculator': { enabled: true, category: 'lifestyle' },
      'wedding-cost-calculator': { enabled: true, category: 'lifestyle' },
      'childcare-cost-calculator': { enabled: true, category: 'lifestyle' },
      'pet-cost-calculator': { enabled: true, category: 'lifestyle' },
      'travel-cost-calculator': { enabled: true, category: 'lifestyle' },
      'carbon-footprint-calculator': { enabled: true, category: 'lifestyle' },
      'power-consumption-calculator': { enabled: true, category: 'lifestyle' },

      // 金融理财
      'mortgage-calculator': { enabled: true, category: 'finance' },
      'investment-return-calculator': { enabled: true, category: 'finance' },
      'deposit-interest': { enabled: true, category: 'finance' },
      'loan-calculator': { enabled: true, category: 'finance' },
      'compound-interest': { enabled: true, category: 'finance' },

      // 社保税务
      'social-insurance': { enabled: true, category: 'insurance' },
      'pension-calculator': { enabled: true, category: 'insurance' },
      'medical-reimbursement': { enabled: true, category: 'insurance' },
      'personal-income-tax': { enabled: true, category: 'tax' },
      'enterprise-income-tax': { enabled: true, category: 'tax' },
      'vat-calculator': { enabled: true, category: 'tax' },

      // 数学工具
      'base-converter': { enabled: true, category: 'mathematics' },
      'unit-converter': { enabled: true, category: 'mathematics' },
      'advanced-unit-converter': { enabled: true, category: 'lifestyle' },
      'percentage-calculator': { enabled: true, category: 'mathematics' },
      'scientific-calculator': { enabled: true, category: 'mathematics' },
      'geometry-calculator': { enabled: true, category: 'mathematics' },
      'sequence-calculator': { enabled: true, category: 'mathematics' },
      'statistics-calculator': { enabled: true, category: 'mathematics' },

      // 时间日期
      'menstrual-cycle-calculator': { enabled: true, category: 'datetime' },
      'workday-calculator': { enabled: true, category: 'datetime' },
      'age-calculator': { enabled: true, category: 'datetime' },
      'countdown-calculator': { enabled: true, category: 'datetime' },
      'timezone-calculator': { enabled: true, category: 'datetime' },
      'pregnancy-calculator': { enabled: true, category: 'datetime' },
      'biorhythm-calculator': { enabled: true, category: 'datetime' },
      'holiday-calculator': { enabled: true, category: 'datetime' },
      'solar-term-calculator': { enabled: true, category: 'datetime' },
      'meeting-time-calculator': { enabled: true, category: 'datetime' }
    };
  }

  /**
   * 获取插件设置
   */
  getPluginSettings() {
    try {
      const settings = wx.getStorageSync(this.STORAGE_KEY);
      if (settings && typeof settings === 'object') {
        // 合并默认设置和用户设置
        return { ...this.defaultSettings, ...settings };
      }
    } catch (error) {
      console.error('读取插件设置失败:', error);
    }
    return this.defaultSettings;
  }

  /**
   * 保存插件设置
   */
  savePluginSettings(settings) {
    try {
      wx.setStorageSync(this.STORAGE_KEY, settings);
      return true;
    } catch (error) {
      console.error('保存插件设置失败:', error);
      return false;
    }
  }

  /**
   * 检查插件是否启用
   */
  isPluginEnabled(pluginId) {
    const settings = this.getPluginSettings();
    return settings[pluginId]?.enabled !== false;
  }

  /**
   * 切换插件状态
   */
  togglePlugin(pluginId) {
    const settings = this.getPluginSettings();
    if (!settings[pluginId]) {
      settings[pluginId] = { enabled: true, category: 'other' };
    }
    settings[pluginId].enabled = !settings[pluginId].enabled;
    return this.savePluginSettings(settings);
  }

  /**
   * 启用插件
   */
  enablePlugin(pluginId) {
    const settings = this.getPluginSettings();
    if (!settings[pluginId]) {
      settings[pluginId] = { enabled: true, category: 'other' };
    } else {
      settings[pluginId].enabled = true;
    }
    return this.savePluginSettings(settings);
  }

  /**
   * 禁用插件
   */
  disablePlugin(pluginId) {
    const settings = this.getPluginSettings();
    if (!settings[pluginId]) {
      settings[pluginId] = { enabled: false, category: 'other' };
    } else {
      settings[pluginId].enabled = false;
    }
    return this.savePluginSettings(settings);
  }

  /**
   * 过滤计算器分类，只显示启用的计算器
   */
  filterEnabledCalculators(categories) {
    if (!categories || !Array.isArray(categories)) {
      return [];
    }

    const settings = this.getPluginSettings();
    
    return categories.map(category => {
      const filteredCalculators = (category.calculators || []).filter(calculator => {
        return this.isPluginEnabled(calculator.id);
      });

      return {
        ...category,
        calculators: filteredCalculators
      };
    }).filter(category => {
      // 如果分类下没有启用的计算器，也不显示该分类
      return category.calculators && category.calculators.length > 0;
    });
  }

  /**
   * 获取分类下的插件列表
   */
  getPluginsByCategory(categoryId) {
    const settings = this.getPluginSettings();
    const plugins = [];

    for (const [pluginId, config] of Object.entries(settings)) {
      if (config.category === categoryId || (!config.category && categoryId === 'other')) {
        plugins.push({
          id: pluginId,
          enabled: config.enabled,
          category: config.category || 'other'
        });
      }
    }

    return plugins;
  }

  /**
   * 获取所有插件分类
   */
  getAllPluginCategories() {
    return [
      { id: 'lifestyle', name: '生活实用', icon: '🏠' },
      { id: 'finance', name: '金融理财', icon: '💰' },
      { id: 'insurance', name: '社保税务', icon: '🛡️' },
      { id: 'mathematics', name: '数学工具', icon: '🧮' },
      { id: 'datetime', name: '时间日期', icon: '📅' },
      { id: 'other', name: '其他', icon: '📦' }
    ];
  }

  /**
   * 重置所有插件设置
   */
  resetAllSettings() {
    return this.savePluginSettings(this.defaultSettings);
  }

  /**
   * 启用所有插件
   */
  enableAllPlugins() {
    const settings = this.getPluginSettings();
    for (const pluginId in settings) {
      settings[pluginId].enabled = true;
    }
    return this.savePluginSettings(settings);
  }

  /**
   * 禁用所有插件
   */
  disableAllPlugins() {
    const settings = this.getPluginSettings();
    for (const pluginId in settings) {
      settings[pluginId].enabled = false;
    }
    return this.savePluginSettings(settings);
  }
}

module.exports = PluginManager;