/**
 * 日期时间计算服务
 * 为生理周期计算器提供日期时间相关的计算功能
 */

class CalculatorDatetime {
  constructor() {
    this.now = new Date();
  }

  /**
   * 获取当前日期
   */
  getCurrentDate() {
    return new Date();
  }

  /**
   * 格式化日期为 YYYY-MM-DD 格式
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * 计算两个日期之间的天数差
   */
  getDaysBetween(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000; // 一天的毫秒数
    const diffTime = Math.abs(date2 - date1);
    return Math.round(diffTime / oneDay);
  }

  /**
   * 在日期上添加天数
   */
  addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  /**
   * 获取月份的天数
   */
  getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  }

  /**
   * 获取星期几
   */
  getWeekday(date) {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return weekdays[date.getDay()];
  }

  /**
   * 检查是否为同一天
   */
  isSameDay(date1, date2) {
    return this.formatDate(date1) === this.formatDate(date2);
  }

  /**
   * 获取月份的第一天
   */
  getFirstDayOfMonth(year, month) {
    return new Date(year, month - 1, 1);
  }

  /**
   * 获取月份的最后一天
   */
  getLastDayOfMonth(year, month) {
    return new Date(year, month, 0);
  }
}

module.exports = CalculatorDatetime; 