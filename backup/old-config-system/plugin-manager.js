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
    // 从plugin-manager获取配置，优先使用配置中的中文名称
    const settings = this.pluginManager.getPluginSettings();
    const names = {};
    
    for (const [pluginId, config] of Object.entries(settings)) {
      names[pluginId] = config.name || pluginId;
    }
    
    return names;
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