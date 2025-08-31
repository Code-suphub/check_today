// calculators/health/menstrual-cycle-manager/components/date-picker/date-picker.js
// 日期选择器组件

const DateUtils = require('../../utils/date-utils');

Component({
  properties: {
    // 显示状态
    show: {
      type: Boolean,
      value: false
    },
    // 当前选中日期
    selectedDate: {
      type: String,
      value: ''
    },
    // 标题
    title: {
      type: String,
      value: '选择日期'
    },
    // 最小日期（可选）
    minDate: {
      type: String,
      value: ''
    },
    // 最大日期（可选）
    maxDate: {
      type: String,
      value: ''
    }
  },

  data: {
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    calendarData: [],
    tempSelectedDate: ''
  },

  lifetimes: {
    attached() {
      this.initCalendar();
    }
  },

  observers: {
    'show': function(show) {
      if (show) {
        // 显示时初始化
        const selectedDate = this.properties.selectedDate;

        if (selectedDate) {
          const date = new Date(selectedDate);
          this.setData({
            currentYear: date.getFullYear(),
            currentMonth: date.getMonth() + 1,
            tempSelectedDate: selectedDate
          });
        }
        this.generateCalendar();
      }
    }
  },

  methods: {
    /**
     * 初始化日历
     */
    initCalendar() {
      const today = new Date();
      this.setData({
        currentYear: today.getFullYear(),
        currentMonth: today.getMonth() + 1
      });
      this.generateCalendar();
    },

    /**
     * 生成日历数据
     */
    generateCalendar() {
      const { currentYear, currentMonth } = this.data;
      const { minDate, maxDate } = this.properties;
      

      
      // 获取当月第一天和最后一天
      const firstDay = new Date(currentYear, currentMonth - 1, 1);
      const lastDay = new Date(currentYear, currentMonth, 0);
      
      // 获取当月第一天是星期几
      const firstDayWeek = firstDay.getDay();
      
      // 获取当月天数
      const daysInMonth = lastDay.getDate();
      
      const calendarData = [];
      let week = [];
      
      // 添加上月的日期（灰色显示）
      const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
      const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
      const prevMonthLastDay = new Date(prevYear, prevMonth, 0).getDate();
      
      for (let i = firstDayWeek - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i;
        const dateStr = `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        week.push({
          day: day,
          date: dateStr,
          isCurrentMonth: false,
          isSelectable: this.isDateSelectable(dateStr, minDate, maxDate),
          isSelected: dateStr === this.data.tempSelectedDate
        });
      }
      
      // 添加当月的日期
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        week.push({
          day: day,
          date: dateStr,
          isCurrentMonth: true,
          isSelectable: this.isDateSelectable(dateStr, minDate, maxDate),
          isSelected: dateStr === this.data.tempSelectedDate
        });
        
        if (week.length === 7) {
          calendarData.push([...week]);
          week = [];
        }
      }
      
      // 添加下月的日期（补足最后一周）
      if (week.length > 0) {
        const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
        const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;
        
        for (let day = 1; week.length < 7; day++) {
          const dateStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          week.push({
            day: day,
            date: dateStr,
            isCurrentMonth: false,
            isSelectable: this.isDateSelectable(dateStr, minDate, maxDate),
            isSelected: dateStr === this.data.tempSelectedDate
          });
        }
        calendarData.push(week);
      }
      
      this.setData({
        calendarData: calendarData
      });
    },

    /**
     * 判断日期是否可选
     */
    isDateSelectable(dateStr, minDate, maxDate) {
      if (!minDate && !maxDate) {
        return true;
      }
      
      const date = new Date(dateStr);
      
      if (minDate) {
        const min = new Date(minDate);
        if (date < min) return false;
      }
      
      if (maxDate) {
        const max = new Date(maxDate);
        if (date > max) return false;
      }
      
      return true;
    },

    /**
     * 上一个月
     */
    onPrevMonth() {
      let { currentYear, currentMonth } = this.data;
      currentMonth--;
      if (currentMonth < 1) {
        currentMonth = 12;
        currentYear--;
      }
      this.setData({
        currentYear: currentYear,
        currentMonth: currentMonth
      });
      this.generateCalendar();
    },

    /**
     * 下一个月
     */
    onNextMonth() {
      let { currentYear, currentMonth } = this.data;
      currentMonth++;
      if (currentMonth > 12) {
        currentMonth = 1;
        currentYear++;
      }
      this.setData({
        currentYear: currentYear,
        currentMonth: currentMonth
      });
      this.generateCalendar();
    },

    /**
     * 日期点击
     */
    onDateTap(event) {
      const { date, isSelectable } = event.currentTarget.dataset;
      
      if (!isSelectable) return;
      
      this.setData({
        tempSelectedDate: date
      });
      this.generateCalendar(); // 重新生成以更新选中状态
    },

    /**
     * 确认选择
     */
    onConfirm() {
      const { tempSelectedDate } = this.data;
      if (!tempSelectedDate) {
        wx.showToast({
          title: '请选择日期',
          icon: 'none'
        });
        return;
      }
      
      this.triggerEvent('confirm', {
        date: tempSelectedDate
      });
      this.onCancel();
    },

    /**
     * 取消选择
     */
    onCancel() {
      this.triggerEvent('cancel');
    },

    /**
     * 遮罩层点击
     */
    onMaskTap() {
      this.onCancel();
    }
  }
});