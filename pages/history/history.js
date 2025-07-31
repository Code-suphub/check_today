// 历史记录页面逻辑
Page({
  data: {
    history: []
  },

  onLoad() {
    console.log('历史记录页面加载');
    this.loadHistory();
  },

  onShow() {
    // 每次显示页面时重新加载历史记录
    this.loadHistory();
  },

  // 加载历史记录
  loadHistory() {
    try {
      const history = wx.getStorageSync('calculator_history') || [];
      this.setData({
        history: history
      });
      console.log('历史记录加载成功，共', history.length, '条记录');
    } catch (error) {
      console.error('加载历史记录失败:', error);
      wx.showToast({
        title: '加载历史记录失败',
        icon: 'none'
      });
    }
  },

  // 清空历史记录
  onClearHistory() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有计算历史吗？此操作不可恢复。',
      confirmText: '清空',
      confirmColor: '#ff4444',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync('calculator_history');
            this.setData({
              history: []
            });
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

  // 使用历史记录结果
  onUseResult(e) {
    const calculation = e.currentTarget.dataset.result;
    
    wx.showModal({
      title: '使用计算结果',
      content: `要将 "${calculation}" 复制到剪贴板吗？`,
      confirmText: '复制',
      success: (res) => {
        if (res.confirm) {
          // 提取计算结果（等号后面的数字）
          const result = calculation.split('=')[1]?.trim();
          if (result) {
            wx.setClipboardData({
              data: result,
              success: () => {
                wx.showToast({
                  title: '已复制到剪贴板',
                  icon: 'success'
                });
              },
              fail: () => {
                wx.showToast({
                  title: '复制失败',
                  icon: 'none'
                });
              }
            });
          }
        }
      }
    });
  },

  // 跳转到计算器
  onGotoCalculator() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '我的计算历史',
      path: '/pages/history/history'
    };
  }
});