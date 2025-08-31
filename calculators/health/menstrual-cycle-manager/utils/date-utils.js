// calculators/health/menstrual-cycle-manager/utils/date-utils.js
// 日期工具函数

/**
 * 日期工具类
 * 提供各种日期操作和计算功能
 */
class DateUtils {
  
  /**
   * 获取今天的日期字符串
   * @returns {string} YYYY-MM-DD格式的日期
   */
  static today() {
    const now = new Date();
    return this.formatDate(now);
  }

  /**
   * 格式化日期为YYYY-MM-DD格式
   * @param {Date|string} date 日期对象或字符串
   * @returns {string} 格式化后的日期字符串
   */
  static formatDate(date) {
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      throw new Error('无效的日期');
    }
    
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

  /**
   * 解析日期字符串为Date对象
   * @param {string} dateStr 日期字符串
   * @returns {Date} Date对象
   */
  static parseDate(dateStr) {
    if (!dateStr) return null;
    
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new Error(`无效的日期字符串: ${dateStr}`);
    }
    
    return date;
  }

  /**
   * 计算两个日期之间的天数差
   * @param {string|Date} startDate 开始日期
   * @param {string|Date} endDate 结束日期
   * @returns {number} 天数差（正数表示endDate在startDate之后）
   */
  static daysBetween(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new Error('无效的日期参数');
    }
    
    const diffTime = end.getTime() - start.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * 添加天数到指定日期
   * @param {string|Date} date 基准日期
   * @param {number} days 要添加的天数（可以是负数）
   * @returns {string} 新的日期字符串
   */
  static addDays(date, days) {
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      throw new Error('无效的日期');
    }
    
    d.setDate(d.getDate() + days);
    return this.formatDate(d);
  }

  /**
   * 获取日期范围内的所有日期
   * @param {string|Date} startDate 开始日期
   * @param {string|Date} endDate 结束日期
   * @returns {string[]} 日期字符串数组
   */
  static getDateRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new Error('无效的日期参数');
    }
    
    const dates = [];
    const current = new Date(start);
    
    while (current <= end) {
      dates.push(this.formatDate(current));
      current.setDate(current.getDate() + 1);
    }
    
    return dates;
  }

  /**
   * 获取指定年月的所有日期
   * @param {number} year 年份
   * @param {number} month 月份（1-12）
   * @returns {string[]} 该月所有日期的数组
   */
  static getMonthDates(year, month) {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    
    return this.getDateRange(firstDay, lastDay);
  }

  /**
   * 获取指定日期所在月份的第一天
   * @param {string|Date} date 日期
   * @returns {string} 月份第一天的日期字符串
   */
  static getMonthStart(date) {
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      throw new Error('无效的日期');
    }
    
    return this.formatDate(new Date(d.getFullYear(), d.getMonth(), 1));
  }

  /**
   * 获取指定日期所在月份的最后一天
   * @param {string|Date} date 日期
   * @returns {string} 月份最后一天的日期字符串
   */
  static getMonthEnd(date) {
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      throw new Error('无效的日期');
    }
    
    return this.formatDate(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  }

  /**
   * 获取指定日期的星期几
   * @param {string|Date} date 日期
   * @returns {number} 星期几（0=周日，1=周一，...，6=周六）
   */
  static getDayOfWeek(date) {
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      throw new Error('无效的日期');
    }
    
    return d.getDay();
  }

  /**
   * 检查是否为今天
   * @param {string|Date} date 要检查的日期
   * @returns {boolean} 是否为今天
   */
  static isToday(date) {
    const today = this.today();
    const checkDate = this.formatDate(date);
    return today === checkDate;
  }

  /**
   * 检查是否为未来日期
   * @param {string|Date} date 要检查的日期
   * @returns {boolean} 是否为未来日期
   */
  static isFuture(date) {
    const today = new Date();
    const checkDate = new Date(date);
    
    if (isNaN(checkDate.getTime())) {
      throw new Error('无效的日期');
    }
    
    // 只比较日期部分，忽略时间
    today.setHours(0, 0, 0, 0);
    checkDate.setHours(0, 0, 0, 0);
    
    return checkDate > today;
  }

  /**
   * 检查是否为过去日期
   * @param {string|Date} date 要检查的日期
   * @returns {boolean} 是否为过去日期
   */
  static isPast(date) {
    const today = new Date();
    const checkDate = new Date(date);
    
    if (isNaN(checkDate.getTime())) {
      throw new Error('无效的日期');
    }
    
    // 只比较日期部分，忽略时间
    today.setHours(0, 0, 0, 0);
    checkDate.setHours(0, 0, 0, 0);
    
    return checkDate < today;
  }

  /**
   * 生成日历网格数据
   * @param {number} year 年份
   * @param {number} month 月份（1-12）
   * @param {number} weekStartsOn 一周开始于周几（0=周日，1=周一）
   * @returns {Object[]} 日历网格数据
   */
  static generateCalendarGrid(year, month, weekStartsOn = 0) {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();
    
    // 计算第一天是周几
    let firstDayOfWeek = firstDay.getDay();
    
    // 调整周开始日
    if (weekStartsOn === 1) {
      // 周一开始：周日=6, 周一=0, 周二=1, ..., 周六=5
      firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    }
    // 如果weekStartsOn === 0（周日开始），firstDayOfWeek保持原值
    
    const calendarDays = [];
    
    // 添加上个月的日期（填充前面的空白）
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevMonthLastDay = new Date(prevYear, prevMonth, 0).getDate();
    
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      calendarDays.push({
        date: this.formatDate(new Date(prevYear, prevMonth - 1, prevMonthLastDay - i)),
        day: prevMonthLastDay - i,
        isCurrentMonth: false,
        isPrevMonth: true,
        isNextMonth: false
      });
    }
    
    // 添加当月的日期
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month - 1, day);
      calendarDays.push({
        date: this.formatDate(date),
        day: day,
        isCurrentMonth: true,
        isPrevMonth: false,
        isNextMonth: false,
        isToday: this.isToday(date)
      });
    }
    
    // 添加下个月的日期（填充后面的空白，确保6行42个格子）
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    const remainingDays = 42 - calendarDays.length;
    
    for (let day = 1; day <= remainingDays; day++) {
      calendarDays.push({
        date: this.formatDate(new Date(nextYear, nextMonth - 1, day)),
        day: day,
        isCurrentMonth: false,
        isPrevMonth: false,
        isNextMonth: true
      });
    }
    
    return calendarDays;
  }

  /**
   * 格式化相对时间
   * @param {string|Date} date 日期
   * @returns {string} 相对时间描述
   */
  static formatRelativeTime(date) {
    const now = new Date();
    const targetDate = new Date(date);
    
    if (isNaN(targetDate.getTime())) {
      throw new Error('无效的日期');
    }
    
    const diffDays = this.daysBetween(now, targetDate);
    
    if (diffDays === 0) {
      return '今天';
    } else if (diffDays === 1) {
      return '明天';
    } else if (diffDays === -1) {
      return '昨天';
    } else if (diffDays > 0 && diffDays <= 7) {
      return `${diffDays}天后`;
    } else if (diffDays < 0 && diffDays >= -7) {
      return `${Math.abs(diffDays)}天前`;
    } else {
      return this.formatDate(targetDate);
    }
  }

  /**
   * 获取两个日期之间的所有月份
   * @param {string|Date} startDate 开始日期
   * @param {string|Date} endDate 结束日期
   * @returns {Object[]} 月份信息数组 [{year, month}, ...]
   */
  static getMonthsBetween(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new Error('无效的日期参数');
    }
    
    const months = [];
    const current = new Date(start.getFullYear(), start.getMonth(), 1);
    const endMonth = new Date(end.getFullYear(), end.getMonth(), 1);
    
    while (current <= endMonth) {
      months.push({
        year: current.getFullYear(),
        month: current.getMonth() + 1
      });
      current.setMonth(current.getMonth() + 1);
    }
    
    return months;
  }
}

module.exports = DateUtils;