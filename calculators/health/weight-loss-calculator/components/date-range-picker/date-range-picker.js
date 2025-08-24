// 日期范围选择器组件
Component({
  /**
   * 组件属性
   */
  properties: {
    // 是否显示
    isOpen: {
      type: Boolean,
      value: false
    },
    // 初始开始日期
    defaultStartDate: {
      type: String,
      value: ''
    },
    // 初始结束日期
    defaultEndDate: {
      type: String,
      value: ''
    }
  },

  /**
   * 组件内部数据
   */
  data: {
    startDate: '',
    endDate: ''
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      // 初始化日期
      const today = new Date();
      const sevenDaysAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
      
      this.setData({
        startDate: this.properties.defaultStartDate || this.formatDate(sevenDaysAgo),
        endDate: this.properties.defaultEndDate || this.formatDate(today)
      });
    }
  },

  /**
   * 组件方法
   */
  methods: {
    // 格式化日期
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },

    // 开始日期改变
    onStartDateChange(e) {
      this.setData({
        startDate: e.detail.value
      });
    },

    // 结束日期改变
    onEndDateChange(e) {
      this.setData({
        endDate: e.detail.value
      });
    },

    // 快捷选择
    onQuickSelect(e) {
      const days = parseInt(e.currentTarget.dataset.days);
      const today = new Date();
      const startDate = new Date(today.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
      
      this.setData({
        startDate: this.formatDate(startDate),
        endDate: this.formatDate(today)
      });
    },

    // 确认选择
    onConfirm() {
      const { startDate, endDate } = this.data;
      
      if (!startDate || !endDate) {
        wx.showToast({
          title: '请选择完整的日期范围',
          icon: 'none'
        });
        return;
      }
      
      if (new Date(startDate) > new Date(endDate)) {
        wx.showToast({
          title: '开始日期不能大于结束日期',
          icon: 'none'
        });
        return;
      }
      
      // 触发确认事件
      this.triggerEvent('confirm', {
        startDate,
        endDate
      });
      
      this.onClose();
    },

    // 关闭选择器
    onClose() {
      this.triggerEvent('close');
    },

    // 点击遮罩层
    onOverlayTap() {
      this.onClose();
    },

    // 阻止事件冒泡
    stopPropagation() {
      // 空方法，用于阻止事件冒泡
    }
  }
});