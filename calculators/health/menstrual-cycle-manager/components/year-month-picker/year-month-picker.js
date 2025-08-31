// calculators/health/menstrual-cycle-manager/components/year-month-picker/year-month-picker.js
// 年月选择器组件

Component({
  properties: {
    // 是否显示
    visible: {
      type: Boolean,
      value: false
    },
    
    // 选择器数据
    pickerData: {
      type: Object,
      value: {
        years: [],
        months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        selectedYear: new Date().getFullYear(),
        selectedMonth: new Date().getMonth() + 1
      }
    }
  },

  data: {
    yearIndex: 0,
    monthIndex: 0
  },

  observers: {
    'pickerData.selectedYear, pickerData.years': function(selectedYear, years) {
      if (years && years.length > 0) {
        const index = years.indexOf(selectedYear);
        this.setData({
          yearIndex: index >= 0 ? index : 0
        });
      }
    },
    
    'pickerData.selectedMonth': function(selectedMonth) {
      this.setData({
        monthIndex: selectedMonth - 1
      });
    }
  },

  methods: {
    /**
     * 年份选择变化
     */
    onYearChange(event) {
      const index = event.detail.value;
      const year = this.data.pickerData.years[index];
      
      this.setData({
        yearIndex: index,
        'pickerData.selectedYear': year
      });
    },

    /**
     * 月份选择变化
     */
    onMonthChange(event) {
      const index = event.detail.value;
      const month = this.data.pickerData.months[index];
      
      this.setData({
        monthIndex: index,
        'pickerData.selectedMonth': month
      });
    },

    /**
     * 确认选择
     */
    onConfirm() {
      const { selectedYear, selectedMonth } = this.data.pickerData;
      
      this.triggerEvent('confirm', {
        year: selectedYear,
        month: selectedMonth
      });
    },

    /**
     * 取消选择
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