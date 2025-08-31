// calculators/health/menstrual-cycle-manager/components/calendar-view/calendar-view.js
// 日历视图组件

Component({
  properties: {
    // 日历数据
    calendar: {
      type: Object,
      value: {
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
        days: []
      }
    },
    
    // 图例显示控制
    legendVisibility: {
      type: Object,
      value: {}
    },
    
    // 周期配置
    cycleConfig: {
      type: Object,
      value: {}
    }
  },

  data: {
    weekDays: ['日', '一', '二', '三', '四', '五', '六'] // 周日开始
  },

  methods: {
    /**
     * 上一月按钮点击
     */
    onPrevMonth() {
      this.triggerEvent('prevmonth');
    },

    /**
     * 下一月按钮点击
     */
    onNextMonth() {
      this.triggerEvent('nextmonth');
    },

    /**
     * 年月标题点击
     */
    onYearMonthTap() {
      this.triggerEvent('yearmonthpicker');
    },

    /**
     * 日期点击事件
     */
    onDayTap(event) {
      const { date } = event.currentTarget.dataset;
      if (date) {
        this.triggerEvent('daytap', { date });
      }
    },

    /**
     * 获取日期的显示样式
     */
    getDayStyle(day) {
      if (!day.phase || !this.data.cycleConfig[day.phase]) {
        return {};
      }

      const config = this.data.cycleConfig[day.phase];
      const isVisible = this.data.legendVisibility[day.phase];

      return {
        backgroundColor: isVisible ? config.backgroundColor : 'transparent',
        color: isVisible ? config.textColor : '#333',
        borderColor: isVisible ? config.borderColor : 'transparent'
      };
    }
  }
});