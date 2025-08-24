// 插件管理页面
const PluginManager = require('../../services/plugin-manager');

Page({
  data: {
    pluginManager: null,
    categories: [],
    selectedCategoryId: 'lifestyle',
    plugins: [],
    
    // 统计信息
    totalPlugins: 0,
    enabledPlugins: 0,
    disabledPlugins: 0,
    
    loading: false
  },

  onLoad() {
    console.log('插件管理页面加载');
    this.pluginManager = new PluginManager();
    this.loadCategories();
    this.loadPlugins();
    this.updateStatistics();
  },

  // 加载插件分类
  loadCategories() {
    const categories = this.pluginManager.getAllPluginCategories();
    this.setData({
      categories: categories
    });
  },

  // 加载插件列表
  loadPlugins() {
    const plugins = this.pluginManager.getPluginsByCategory(this.data.selectedCategoryId);
    const settings = this.pluginManager.getPluginSettings();
    
    // 获取计算器名称映射
    const pluginNames = this.getPluginNames();
    
    const pluginList = plugins.map(plugin => ({
      ...plugin,
      name: pluginNames[plugin.id] || plugin.id
    }));
    
    this.setData({
      plugins: pluginList
    });
  },

  // 获取插件名称映射
  getPluginNames() {
    return {
      'electricity-calculator': '电费计算器',
      'air-conditioner-calculator': '空调用电计算器',
      'fuel-consumption-calculator': '油耗计算器',
      'renovation-calculator': '装修计算器',
      'health-calculator': '健康计算器',
      'house-area-calculator': '房屋面积计算器',
      'education-cost-calculator': '教育费用计算器',
      'wedding-cost-calculator': '婚庆费用计算器',
      'childcare-cost-calculator': '育儿费用计算器',
      'pet-cost-calculator': '宠物费用计算器',
      'travel-cost-calculator': '旅行费用计算器',
      'carbon-footprint-calculator': '环保节能计算器',
      'power-consumption-calculator': '功耗计算器',
      'mortgage-calculator': '房贷计算器',
      'investment-return-calculator': '投资收益计算器',
      'deposit-interest': '存款利息计算器',
      'loan-calculator': '贷款计算器',
      'compound-interest': '复利计算器',
      'social-insurance': '五险一金计算器',
      'pension-calculator': '退休金计算器',
      'medical-reimbursement': '医保报销计算器',
      'personal-income-tax': '个人所得税计算器',
      'enterprise-income-tax': '企业所得税计算器',
      'vat-calculator': '增值税计算器',
      'base-converter': '进制转换器',
      'unit-converter': '单位转换器',
      'percentage-calculator': '百分比计算器',
      'scientific-calculator': '科学计算器',
      'geometry-calculator': '几何计算器',
      'sequence-calculator': '数列计算器',
      'statistics-calculator': '概率统计计算器',
      'menstrual-cycle-calculator': '生理周期计算器',
      'workday-calculator': '工作日计算器',
      'age-calculator': '年龄计算器',
      'countdown-calculator': '倒计时计算器',
      'timezone-calculator': '时差计算器',
      'pregnancy-calculator': '怀孕计算器',
      'biorhythm-calculator': '生物钟计算器',
      'holiday-calculator': '节假日计算器',
      'solar-term-calculator': '二十四节气计算器',
      'meeting-time-calculator': '会议时间计算器'
    };
  },

  // 切换分类
  onCategoryChange(e) {
    const categoryId = e.currentTarget.dataset.categoryId;
    this.setData({
      selectedCategoryId: categoryId
    });
    this.loadPlugins();
  },

  // 切换插件状态
  onPluginToggle(e) {
    const pluginId = e.currentTarget.dataset.pluginId;
    const success = this.pluginManager.togglePlugin(pluginId);
    
    if (success) {
      this.loadPlugins();
      this.updateStatistics();
      
      // 触觉反馈
      wx.vibrateShort();
      
      wx.showToast({
        title: '设置已保存',
        icon: 'success',
        duration: 1000
      });
    } else {
      wx.showToast({
        title: '设置失败',
        icon: 'error',
        duration: 1500
      });
    }
  },

  // 更新统计信息
  updateStatistics() {
    const settings = this.pluginManager.getPluginSettings();
    let enabled = 0;
    let disabled = 0;
    let total = 0;

    for (const pluginId in settings) {
      total++;
      if (settings[pluginId].enabled) {
        enabled++;
      } else {
        disabled++;
      }
    }

    this.setData({
      totalPlugins: total,
      enabledPlugins: enabled,
      disabledPlugins: disabled
    });
  },

  // 全部启用
  onEnableAll() {
    wx.showModal({
      title: '确认操作',
      content: '确定要启用所有计算器插件吗？',
      confirmText: '启用',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true });
          
          const success = this.pluginManager.enableAllPlugins();
          
          setTimeout(() => {
            this.setData({ loading: false });
            
            if (success) {
              this.loadPlugins();
              this.updateStatistics();
              
              wx.showToast({
                title: '已启用所有插件',
                icon: 'success',
                duration: 1500
              });
            } else {
              wx.showToast({
                title: '操作失败',
                icon: 'error',
                duration: 1500
              });
            }
          }, 500);
        }
      }
    });
  },

  // 全部禁用
  onDisableAll() {
    wx.showModal({
      title: '确认操作',
      content: '确定要禁用所有计算器插件吗？\n\n警告：这将隐藏所有计算器功能！',
      confirmText: '禁用',
      cancelText: '取消',
      confirmColor: '#ff4757',
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true });
          
          const success = this.pluginManager.disableAllPlugins();
          
          setTimeout(() => {
            this.setData({ loading: false });
            
            if (success) {
              this.loadPlugins();
              this.updateStatistics();
              
              wx.showToast({
                title: '已禁用所有插件',
                icon: 'success',
                duration: 1500
              });
            } else {
              wx.showToast({
                title: '操作失败',
                icon: 'error',
                duration: 1500
              });
            }
          }, 500);
        }
      }
    });
  },

  // 重置设置
  onReset() {
    wx.showModal({
      title: '重置设置',
      content: '确定要重置为默认设置吗？\n\n这将启用所有计算器插件。',
      confirmText: '重置',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.setData({ loading: true });
          
          const success = this.pluginManager.resetAllSettings();
          
          setTimeout(() => {
            this.setData({ loading: false });
            
            if (success) {
              this.loadPlugins();
              this.updateStatistics();
              
              wx.showToast({
                title: '已重置为默认设置',
                icon: 'success',
                duration: 1500
              });
            } else {
              wx.showToast({
                title: '重置失败',
                icon: 'error',
                duration: 1500
              });
            }
          }, 500);
        }
      }
    });
  }
});