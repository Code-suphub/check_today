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
      'electricity-calculator': { enabled: true, category: 'lifestyle', name: '电费计算器' },
      'air-conditioner-calculator': { enabled: true, category: 'lifestyle', name: '空调用电计算器' },
      'fuel-consumption-calculator': { enabled: true, category: 'lifestyle', name: '油耗计算器' },
      'renovation-calculator': { enabled: true, category: 'lifestyle', name: '装修计算器' },
      'health-calculator': { enabled: true, category: 'lifestyle', name: '健康计算器' },
      'house-area-calculator': { enabled: true, category: 'lifestyle', name: '房屋面积计算器' },
      'education-cost-calculator': { enabled: true, category: 'lifestyle', name: '教育费用计算器' },
      'wedding-cost-calculator': { enabled: true, category: 'lifestyle', name: '婚庆费用计算器' },
      'childcare-cost-calculator': { enabled: true, category: 'lifestyle', name: '育儿费用计算器' },
      'pet-cost-calculator': { enabled: true, category: 'lifestyle', name: '宠物费用计算器' },
      'travel-cost-calculator': { enabled: true, category: 'lifestyle', name: '旅行费用计算器' },
      'carbon-footprint-calculator': { enabled: true, category: 'lifestyle', name: '环保节能计算器' },
      'power-consumption-calculator': { enabled: true, category: 'lifestyle', name: '功耗计算器' },

      // 金融理财
      'mortgage-calculator': { enabled: true, category: 'finance', name: '房贷计算器' },
      'investment-return-calculator': { enabled: true, category: 'finance', name: '投资收益计算器' },
      'deposit-interest': { enabled: true, category: 'finance', name: '存款利息计算器' },
      'loan-calculator': { enabled: true, category: 'finance', name: '贷款计算器' },
      'compound-interest': { enabled: true, category: 'finance', name: '复利计算器' },

      // 社保税务
      'social-insurance': { enabled: true, category: 'insurance', name: '五险一金计算器' },
      'pension-calculator': { enabled: true, category: 'insurance', name: '退休金计算器' },
      'medical-reimbursement': { enabled: true, category: 'insurance', name: '医保报销计算器' },
      'personal-income-tax': { enabled: true, category: 'tax', name: '个人所得税计算器' },
      'enterprise-income-tax': { enabled: true, category: 'tax', name: '企业所得税计算器' },
      'vat-calculator': { enabled: true, category: 'tax', name: '增值税计算器' },

      // 数学工具
      'base-converter': { enabled: true, category: 'mathematics', name: '进制转换器' },
      'unit-converter': { enabled: true, category: 'mathematics', name: '单位转换器' },
      'advanced-unit-converter': { enabled: true, category: 'lifestyle', name: '单位换算大师' },
      'percentage-calculator': { enabled: true, category: 'mathematics', name: '百分比计算器' },
      'scientific-calculator': { enabled: true, category: 'mathematics', name: '科学计算器' },
      'geometry-calculator': { enabled: true, category: 'mathematics', name: '几何计算器' },
      'sequence-calculator': { enabled: true, category: 'mathematics', name: '数列计算器' },
      'statistics-calculator': { enabled: true, category: 'mathematics', name: '概率统计计算器' },

      // 时间日期
      'menstrual-cycle-calculator': { enabled: true, category: 'datetime', name: '生理周期计算器' },
      'workday-calculator': { enabled: true, category: 'datetime', name: '工作日计算器' },
      'age-calculator': { enabled: true, category: 'datetime', name: '年龄计算器' },
      'countdown-calculator': { enabled: true, category: 'datetime', name: '倒计时计算器' },
      'timezone-calculator': { enabled: true, category: 'datetime', name: '时差计算器' },
      'pregnancy-calculator': { enabled: true, category: 'datetime', name: '怀孕计算器' },
      'biorhythm-calculator': { enabled: true, category: 'datetime', name: '生物钟计算器' },
      'holiday-calculator': { enabled: true, category: 'datetime', name: '节假日计算器' },
      'solar-term-calculator': { enabled: true, category: 'datetime', name: '二十四节气计算器' },
      'meeting-time-calculator': { enabled: true, category: 'datetime', name: '会议时间计算器' },

      // 实用工具
      'random-generator': { enabled: false, category: 'tools', name: '随机数生成器' },

      // 其他计算器（从config-manager.js中发现但未在plugin-manager中配置的）
      'advanced-investment-calculator': { enabled: true, category: 'finance', name: '高级投资计算器' },
      'investment-calculator': { enabled: true, category: 'finance', name: '投资计算器' },
      'decoration-calculator': { enabled: true, category: 'lifestyle', name: '装修计算器' },
      'currency-converter': { enabled: true, category: 'lifestyle', name: '汇率计算器' },
      'date-calculator': { enabled: true, category: 'lifestyle', name: '日期计算器' },
      'time-calculator': { enabled: true, category: 'lifestyle', name: '时间计算器' },
      'bmi-calculator': { enabled: true, category: 'health', name: 'BMI计算器' },
      'calorie-calculator': { enabled: true, category: 'health', name: '卡路里计算器' },
      'weight-loss-calculator': { enabled: true, category: 'health', name: '减肥计算器' },
      'retirement-planning-calculator': { enabled: true, category: 'finance', name: '养老规划计算器' },
      'medical-insurance-calculator': { enabled: true, category: 'health', name: '医疗保险计算器' },

      // 健康医疗 - 缺失的计算器
      'health-metrics-calculator': { enabled: true, category: 'health', name: '健康指标计算器' },
      'drug-dosage-calculator': { enabled: true, category: 'health', name: '药物剂量计算器' },

      // 生活实用 - 缺失的计算器
      'parking-calculator': { enabled: true, category: 'lifestyle', name: '停车费计算器' },
      'area-calculator': { enabled: true, category: 'lifestyle', name: '面积计算器' },

      // 实用工具 - 缺失的计算器
      'text-tools': { enabled: true, category: 'tools', name: '文本工具' },
      'network-tools': { enabled: true, category: 'tools', name: '网络工具' },
      'password-strength': { enabled: true, category: 'tools', name: '密码强度检测' },
      'qr-generator': { enabled: true, category: 'tools', name: '二维码生成器' },
      'color-converter': { enabled: true, category: 'tools', name: '颜色转换器' },

      // 数学工具 - 缺失的计算器
      'equation-solver': { enabled: true, category: 'mathematics', name: '方程求解器' },
      'function-calculator': { enabled: true, category: 'mathematics', name: '函数计算器' },

      // 金融理财 - 缺失的计算器
      'income-tax-calculator': { enabled: true, category: 'finance', name: '所得税计算器' },

      // 从app.json中发现但未配置的计算器
      'deposit-interest': { enabled: true, category: 'finance', name: '存款利息计算器' },
      'compound-interest': { enabled: true, category: 'finance', name: '复利计算器' },

      // 从pages/index/index.js中发现但未配置的计算器
      'health-calculator': { enabled: true, category: 'health', name: '健康计算器' }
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
      { id: 'tax', name: '税务计算', icon: '💰' },
      { id: 'mathematics', name: '数学工具', icon: '🧮' },
      { id: 'datetime', name: '时间日期', icon: '📅' },
      { id: 'health', name: '健康医疗', icon: '🏥' },
      { id: 'tools', name: '实用工具', icon: '🔧' },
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