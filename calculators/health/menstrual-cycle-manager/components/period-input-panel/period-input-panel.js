// calculators/health/menstrual-cycle-manager/components/period-input-panel/period-input-panel.js
// 经期输入面板组件

Component({
  properties: {
    // 是否显示
    visible: {
      type: Boolean,
      value: false
    },
    
    // 选中的日期
    selectedDate: {
      type: String,
      value: ''
    },
    
    // 选中日期的信息
    selectedDateInfo: {
      type: Object,
      value: null
    }
  },

  data: {
    // 可用的操作类型
    availableActions: []
  },

  observers: {
    'selectedDate, selectedDateInfo': function(selectedDate, selectedDateInfo) {
      this.updateAvailableActions(selectedDate, selectedDateInfo);
    }
  },

  methods: {
    /**
     * 更新可用操作
     */
    updateAvailableActions(selectedDate, selectedDateInfo) {
      const actions = [];
      const today = new Date();
      const selectedDateObj = new Date(selectedDate);
      
      // 只有今天和过去的日期才能设置经期
      if (selectedDateObj <= today) {
        
        // 如果当前日期没有经期记录，可以设置经期开始
        if (!selectedDateInfo || !selectedDateInfo.periodId) {
          actions.push({
            type: 'period-start',
            text: '经期开始',
            icon: '🩸',
            color: '#ff4757'
          });
        }
        
        // 如果当前日期有经期记录且是手动输入的，可以设置经期结束
        if (selectedDateInfo && selectedDateInfo.periodId && selectedDateInfo.isManual) {
          actions.push({
            type: 'period-end',
            text: '经期结束',
            icon: '✅',
            color: '#ff6b9d'
          });
        }
        
        // 如果不是经期阶段，可以设置排卵日
        if (!selectedDateInfo || selectedDateInfo.phase !== 'menstrual') {
          actions.push({
            type: 'ovulation',
            text: '排卵日',
            icon: '🌸',
            color: '#2ed573'
          });
        }
      }
      
      this.setData({
        availableActions: actions
      });
    },

    /**
     * 操作按钮点击
     */
    onActionTap(event) {
      const { type } = event.currentTarget.dataset;
      
      this.triggerEvent('confirm', {
        type: type,
        date: this.data.selectedDate
      });
    },

    /**
     * 取消操作
     */
    onCancel() {
      this.triggerEvent('cancel');
    },

    /**
     * 遮罩点击
     */
    onMaskTap() {
      this.onCancel();
    },

    /**
     * 阻止事件冒泡
     */
    stopPropagation() {
      // 阻止事件冒泡到遮罩
    }
  }
});