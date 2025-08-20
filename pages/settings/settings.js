// 设置页面逻辑
Page({
  data: {
    soundEnabled: true,
    vibrationEnabled: true,
    autoSaveHistory: true,
    decimalOptions: ['自动', '0位', '1位', '2位', '3位', '4位'],
    decimalIndex: 0
  },

  onLoad() {
    console.log('设置页面加载');
    this.loadSettings();
  },

  // 加载设置
  loadSettings() {
    try {
      const settings = wx.getStorageSync('calculator_settings') || {};
      this.setData({
        soundEnabled: settings.soundEnabled !== false,
        vibrationEnabled: settings.vibrationEnabled !== false,
        autoSaveHistory: settings.autoSaveHistory !== false,
        decimalIndex: settings.decimalIndex || 0
      });
    } catch (error) {
      console.error('加载设置失败:', error);
    }
  },

  // 保存设置
  saveSettings() {
    const settings = {
      soundEnabled: this.data.soundEnabled,
      vibrationEnabled: this.data.vibrationEnabled,
      autoSaveHistory: this.data.autoSaveHistory,
      decimalIndex: this.data.decimalIndex
    };

    try {
      wx.setStorageSync('calculator_settings', settings);
    } catch (error) {
      console.error('保存设置失败:', error);
    }
  },

  // 声音开关
  onSoundToggle(e) {
    this.setData({
      soundEnabled: e.detail.value
    });
    this.saveSettings();
    
    if (e.detail.value) {
      wx.showToast({
        title: '声音反馈已开启',
        icon: 'success',
        duration: 1500
      });
    }
  },

  // 震动开关
  onVibrationToggle(e) {
    this.setData({
      vibrationEnabled: e.detail.value
    });
    this.saveSettings();
    
    if (e.detail.value) {
      // 测试震动
      wx.vibrateShort({
        type: 'light'
      });
      wx.showToast({
        title: '震动反馈已开启',
        icon: 'success',
        duration: 1500
      });
    }
  },

  // 自动保存历史开关
  onAutoSaveToggle(e) {
    this.setData({
      autoSaveHistory: e.detail.value
    });
    this.saveSettings();
    
    wx.showToast({
      title: e.detail.value ? '自动保存已开启' : '自动保存已关闭',
      icon: 'success',
      duration: 1500
    });
  },

  // 小数位数选择
  onDecimalChange(e) {
    this.setData({
      decimalIndex: e.detail.value
    });
    this.saveSettings();
    
    wx.showToast({
      title: `小数位数设置为${this.data.decimalOptions[e.detail.value]}`,
      icon: 'success',
      duration: 1500
    });
  },

  // 清空所有历史记录
  onClearAllHistory() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有计算历史记录吗？此操作不可恢复。',
      confirmText: '清空',
      confirmColor: '#ff4444',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync('calculator_history');
            wx.showToast({
              title: '历史记录已清空',
              icon: 'success'
            });
          } catch (error) {
            console.error('清空历史记录失败:', error);
            wx.showToast({
              title: '清空失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 关于页面
  onAbout() {
    wx.showModal({
      title: '关于计算器',
      content: '微信小程序计算器 v1.0.0\n\n功能特性：\n• 基础四则运算\n• 计算历史记录\n• 个性化设置\n• 简洁易用的界面\n\n感谢您的使用！',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 跳转到插件管理
  goToPluginManager() {
    wx.navigateTo({
      url: '/pages/plugin-manager/plugin-manager'
    });
  },

  // 意见反馈
  onFeedback() {
    wx.showModal({
      title: '意见反馈',
      content: '如果您在使用过程中遇到问题或有改进建议，欢迎通过以下方式联系我们：\n\n• 在小程序内留言\n• 发送邮件反馈\n• 参与用户调研\n\n您的反馈对我们很重要！',
      confirmText: '好的',
      cancelText: '取消'
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '推荐一个好用的计算器',
      path: '/pages/index/index'
    };
  }
});