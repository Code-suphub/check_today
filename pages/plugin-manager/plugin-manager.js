/**
 * 使用统一配置管理器的插件管理页面
 * 简化配置，只需要一个文件管理所有计算器
 */

const UnifiedConfigManager = require('../../services/unified-config-manager');

Page({
  data: {
    // 统一配置管理器
    configManager: null,
    
    // 分类列表
    categories: [],
    
    // 界面状态
    isLoading: true,
    error: null
  },

  async onLoad() {
    console.log('统一配置插件管理页面加载');
    
    // 初始化统一配置管理器
    this.configManager = new UnifiedConfigManager();
    
    try {
      await this.loadCategories();
      
      this.setData({
        isLoading: false
      });
    } catch (error) {
      console.error('统一配置插件管理页面加载失败:', error);
      this.setData({
        isLoading: false,
        error: '加载失败，请重试'
      });
    }
  },

  // 加载分类数据
  async loadCategories() {
    try {
      const config = this.configManager.getConfig();
      const categories = config.categories.map(category => ({
        ...category,
        calculators: category.calculators.map(calculator => ({
          ...calculator,
          displayName: calculator.name
        }))
      }));
      
      this.setData({
        categories
      });
    } catch (error) {
      console.error('加载分类数据失败:', error);
    }
  },

  // 切换计算器启用状态
  async onToggleCalculator(e) {
    const { calculatorId, enabled } = e.currentTarget.dataset;
    
    try {
      const success = this.configManager.toggleCalculator(calculatorId, !enabled);
      
      if (success) {
        // 重新加载数据
        await this.loadCategories();
        
        wx.showToast({
          title: !enabled ? '已启用' : '已禁用',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: '操作失败',
          icon: 'error'
        });
      }
    } catch (error) {
      console.error('切换计算器状态失败:', error);
      wx.showToast({
        title: '操作失败',
        icon: 'error'
      });
    }
  },

  // 切换分类展开状态
  onToggleCategory(e) {
    const { categoryId } = e.currentTarget.dataset;
    const { categories } = this.data;
    
    const updatedCategories = categories.map(category => {
      if (category.id === categoryId) {
        return {
          ...category,
          expanded: !category.expanded
        };
      }
      return category;
    });
    
    this.setData({
      categories: updatedCategories
    });
  },

  // 重置所有设置
  onResetSettings() {
    wx.showModal({
      title: '确认重置',
      content: '确定要重置所有计算器设置吗？这将恢复默认配置。',
      success: (res) => {
        if (res.confirm) {
          try {
            // 重置配置
            this.configManager.saveConfig(this.configManager.getDefaultConfig());
            
            // 重新加载数据
            this.loadCategories();
            
            wx.showToast({
              title: '已重置',
              icon: 'success'
            });
          } catch (error) {
            console.error('重置设置失败:', error);
            wx.showToast({
              title: '重置失败',
              icon: 'error'
            });
          }
        }
      }
    });
  },

  // 导出配置
  onExportConfig() {
    try {
      const config = this.configManager.getConfig();
      const configStr = JSON.stringify(config, null, 2);
      
      // 复制到剪贴板
      wx.setClipboardData({
        data: configStr,
        success: () => {
          wx.showToast({
            title: '配置已复制到剪贴板',
            icon: 'success'
          });
        }
      });
    } catch (error) {
      console.error('导出配置失败:', error);
      wx.showToast({
        title: '导出失败',
        icon: 'error'
      });
    }
  },

  // 导入配置
  onImportConfig() {
    wx.showModal({
      title: '导入配置',
      content: '请将配置JSON粘贴到输入框中',
      editable: true,
      placeholderText: '请输入配置JSON',
      success: (res) => {
        if (res.confirm && res.content) {
          try {
            const config = JSON.parse(res.content);
            
            // 验证配置格式
            if (config && config.categories && Array.isArray(config.categories)) {
              this.configManager.saveConfig(config);
              this.loadCategories();
              
              wx.showToast({
                title: '导入成功',
                icon: 'success'
              });
            } else {
              throw new Error('配置格式错误');
            }
          } catch (error) {
            console.error('导入配置失败:', error);
            wx.showToast({
              title: '配置格式错误',
              icon: 'error'
            });
          }
        }
      }
    });
  },

  // 添加新计算器
  onAddCalculator() {
    wx.showModal({
      title: '添加计算器',
      content: '请输入计算器配置JSON',
      editable: true,
      placeholderText: '请输入计算器配置',
      success: (res) => {
        if (res.confirm && res.content) {
          try {
            const calculatorConfig = JSON.parse(res.content);
            
            // 验证必要字段
            if (calculatorConfig.id && calculatorConfig.name && calculatorConfig.categoryId) {
              const success = this.configManager.addCalculator(
                calculatorConfig.categoryId,
                calculatorConfig
              );
              
              if (success) {
                this.loadCategories();
                wx.showToast({
                  title: '添加成功',
                  icon: 'success'
                });
              } else {
                wx.showToast({
                  title: '分类不存在',
                  icon: 'error'
                });
              }
            } else {
              throw new Error('缺少必要字段');
            }
          } catch (error) {
            console.error('添加计算器失败:', error);
            wx.showToast({
              title: '配置格式错误',
              icon: 'error'
            });
          }
        }
      }
    });
  },

  // 删除计算器
  onDeleteCalculator(e) {
    const { calculatorId, calculatorName } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除计算器"${calculatorName}"吗？`,
      success: (res) => {
        if (res.confirm) {
          try {
            const success = this.configManager.removeCalculator(calculatorId);
            
            if (success) {
              this.loadCategories();
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              });
            } else {
              wx.showToast({
                title: '删除失败',
                icon: 'error'
              });
            }
          } catch (error) {
            console.error('删除计算器失败:', error);
            wx.showToast({
              title: '删除失败',
              icon: 'error'
            });
          }
        }
      }
    });
  }
}); 