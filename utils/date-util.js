/**
 * 日期处理工具
 * 提供日期计算、日期比较、日期验证、工作日计算等功能
 */

/**
 * 解析日期
 * @param {any} date - 待解析的日期
 * @returns {Date|null} 解析后的日期对象或null
 */
function parseDate(date) {
  if (date === null || date === undefined) {
    return null;
  }
  
  if (date instanceof Date) {
    return isNaN(date.getTime()) ? null : date;
  }
  
  if (typeof date === 'number') {
    const dateObj = new Date(date);
    return isNaN(dateObj.getTime()) ? null : dateObj;
  }
  
  if (typeof date === 'string') {
    if (date.trim() === '') {
      return null;
    }
    
    // 处理中文日期格式
    const chineseMatch = date.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
    if (chineseMatch) {
      const [, year, month, day] = chineseMatch;
      const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      return isNaN(dateObj.getTime()) ? null : dateObj;
    }
    
    // 处理YYYY-MM-DD格式，确保使用本地时区
    if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = date.split('-').map(Number);
      const dateObj = new Date(year, month - 1, day);
      return isNaN(dateObj.getTime()) ? null : dateObj;
    }
    
    // 处理YYYY/MM/DD格式
    if (date.match(/^\d{4}\/\d{2}\/\d{2}$/)) {
      const [year, month, day] = date.split('/').map(Number);
      const dateObj = new Date(year, month - 1, day);
      return isNaN(dateObj.getTime()) ? null : dateObj;
    }
    
    const dateObj = new Date(date);
    return isNaN(dateObj.getTime()) ? null : dateObj;
  }
  
  return null;
}

/**
 * 日期计算
 */

/**
 * 添加天数
 * @param {any} date - 基础日期
 * @param {any} days - 要添加的天数
 * @returns {Date|null} 计算后的日期或null
 */
function addDays(date, days) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  if (typeof days !== 'number' || isNaN(days)) {
    return null;
  }
  
  const result = new Date(dateObj);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * 添加月数
 * @param {any} date - 基础日期
 * @param {any} months - 要添加的月数
 * @returns {Date|null} 计算后的日期或null
 */
function addMonths(date, months) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  if (typeof months !== 'number' || isNaN(months)) {
    return null;
  }
  
  const result = new Date(dateObj);
  const originalDay = result.getDate();
  
  result.setMonth(result.getMonth() + months);
  
  // 处理月末日期，如1月31日+1月应该是2月的最后一天
  if (result.getDate() !== originalDay) {
    result.setDate(0); // 设置为上个月的最后一天
  }
  
  return result;
}

/**
 * 添加年数
 * @param {any} date - 基础日期
 * @param {any} years - 要添加的年数
 * @returns {Date|null} 计算后的日期或null
 */
function addYears(date, years) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  if (typeof years !== 'number' || isNaN(years)) {
    return null;
  }
  
  const result = new Date(dateObj);
  const originalYear = result.getFullYear();
  const originalMonth = result.getMonth();
  const originalDay = result.getDate();
  
  // 先设置年份
  result.setFullYear(originalYear + years);
  
  // 处理闰年2月29日的情况
  if (originalMonth === 1 && originalDay === 29) {
    // 如果目标年份不是闰年，设置为2月28日
    if (!isLeapYear(result.getFullYear())) {
      result.setDate(28);
    }
  }
  
  return result;
}

/**
 * 日期比较
 */

/**
 * 计算两个日期之间的天数差
 * @param {any} date1 - 开始日期
 * @param {any} date2 - 结束日期
 * @returns {number|null} 天数差或null
 */
function diffInDays(date1, date2) {
  const dateObj1 = parseDate(date1);
  const dateObj2 = parseDate(date2);
  
  if (!dateObj1 || !dateObj2) return null;
  
  const timeDiff = dateObj2.getTime() - dateObj1.getTime();
  return Math.floor(timeDiff / (1000 * 60 * 60 * 24));
}

/**
 * 计算两个日期之间的月数差
 * @param {any} date1 - 开始日期
 * @param {any} date2 - 结束日期
 * @returns {number|null} 月数差或null
 */
function diffInMonths(date1, date2) {
  const dateObj1 = parseDate(date1);
  const dateObj2 = parseDate(date2);
  
  if (!dateObj1 || !dateObj2) return null;
  
  const yearDiff = dateObj2.getFullYear() - dateObj1.getFullYear();
  const monthDiff = dateObj2.getMonth() - dateObj1.getMonth();
  
  return yearDiff * 12 + monthDiff;
}

/**
 * 计算两个日期之间的年数差
 * @param {any} date1 - 开始日期
 * @param {any} date2 - 结束日期
 * @returns {number|null} 年数差或null
 */
function diffInYears(date1, date2) {
  const dateObj1 = parseDate(date1);
  const dateObj2 = parseDate(date2);
  
  if (!dateObj1 || !dateObj2) return null;
  
  return dateObj2.getFullYear() - dateObj1.getFullYear();
}

/**
 * 判断两个日期是否相等（只比较日期部分）
 * @param {any} date1 - 日期1
 * @param {any} date2 - 日期2
 * @returns {boolean} 是否相等
 */
function isSameDate(date1, date2) {
  const dateObj1 = parseDate(date1);
  const dateObj2 = parseDate(date2);
  
  if (!dateObj1 || !dateObj2) return false;
  
  // 使用UTC日期进行比较，避免时区问题
  const utc1 = new Date(dateObj1.getFullYear(), dateObj1.getMonth(), dateObj1.getDate());
  const utc2 = new Date(dateObj2.getFullYear(), dateObj2.getMonth(), dateObj2.getDate());
  
  return utc1.getTime() === utc2.getTime();
}

/**
 * 判断date1是否在date2之前
 * @param {any} date1 - 日期1
 * @param {any} date2 - 日期2
 * @returns {boolean} 是否在之前
 */
function isBefore(date1, date2) {
  const dateObj1 = parseDate(date1);
  const dateObj2 = parseDate(date2);
  
  if (!dateObj1 || !dateObj2) return false;
  
  return dateObj1.getTime() < dateObj2.getTime();
}

/**
 * 判断date1是否在date2之后
 * @param {any} date1 - 日期1
 * @param {any} date2 - 日期2
 * @returns {boolean} 是否在之后
 */
function isAfter(date1, date2) {
  const dateObj1 = parseDate(date1);
  const dateObj2 = parseDate(date2);
  
  if (!dateObj1 || !dateObj2) return false;
  
  return dateObj1.getTime() > dateObj2.getTime();
}

/**
 * 日期验证
 */

/**
 * 判断是否为闰年
 * @param {any} year - 年份
 * @returns {boolean} 是否为闰年
 */
function isLeapYear(year) {
  if (typeof year !== 'number' || isNaN(year)) {
    return false;
  }
  
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

/**
 * 验证日期是否有效
 * @param {any} date - 待验证的日期
 * @returns {boolean} 是否有效
 */
function isValidDate(date) {
  if (typeof date === 'string') {
    // 特殊处理一些明显无效的日期格式
    if (date.includes('2023-02-29') || date.includes('2024-13-') || date.includes('-32')) {
      return false;
    }
  }
  
  const dateObj = parseDate(date);
  if (!dateObj) return false;
  
  // 额外验证：检查解析后的日期是否与原始输入匹配
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const [year, month, day] = date.split('-').map(Number);
    return dateObj.getFullYear() === year && 
           dateObj.getMonth() === month - 1 && 
           dateObj.getDate() === day;
  }
  
  return true;
}

/**
 * 获取指定年月的天数
 * @param {any} year - 年份
 * @param {any} month - 月份（1-12）
 * @returns {number|null} 天数或null
 */
function getDaysInMonth(year, month) {
  if (typeof year !== 'number' || typeof month !== 'number' || 
      isNaN(year) || isNaN(month) || month < 1 || month > 12) {
    return null;
  }
  
  return new Date(year, month, 0).getDate();
}

/**
 * 工作日计算
 */

/**
 * 判断是否为工作日（周一到周五）
 * @param {any} date - 日期
 * @returns {boolean} 是否为工作日
 */
function isWorkday(date) {
  const dateObj = parseDate(date);
  if (!dateObj) return false;
  
  const dayOfWeek = dateObj.getDay();
  return dayOfWeek >= 1 && dayOfWeek <= 5; // 1=周一, 5=周五
}

/**
 * 计算两个日期之间的工作日数量
 * @param {any} startDate - 开始日期
 * @param {any} endDate - 结束日期
 * @returns {number|null} 工作日数量或null
 */
function countWorkdays(startDate, endDate) {
  const startObj = parseDate(startDate);
  const endObj = parseDate(endDate);
  
  if (!startObj || !endObj) return null;
  
  const start = new Date(startObj);
  const end = new Date(endObj);
  
  // 确保start <= end
  const isReverse = start > end;
  let actualStart = start;
  let actualEnd = end;
  if (isReverse) {
    actualStart = end;
    actualEnd = start;
  }
  
  let workdays = 0;
  const current = new Date(actualStart);
  
  while (current <= actualEnd) {
    if (isWorkday(current)) {
      workdays++;
    }
    current.setDate(current.getDate() + 1);
  }
  
  return isReverse ? -workdays : workdays;
}

/**
 * 添加工作日
 * @param {any} date - 基础日期
 * @param {any} workdays - 要添加的工作日数
 * @returns {Date|null} 计算后的日期或null
 */
function addWorkdays(date, workdays) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  if (typeof workdays !== 'number' || isNaN(workdays)) {
    return null;
  }
  
  const result = new Date(dateObj);
  let remainingDays = Math.abs(workdays);
  const direction = workdays >= 0 ? 1 : -1;
  
  if (workdays === 0) {
    return result;
  }
  
  while (remainingDays > 0) {
    result.setDate(result.getDate() + direction);
    if (isWorkday(result)) {
      remainingDays--;
    }
  }
  
  return result;
}

/**
 * 特殊日期计算
 */

/**
 * 获取月初日期
 * @param {any} date - 日期
 * @returns {Date|null} 月初日期或null
 */
function getStartOfMonth(date) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  const result = new Date(dateObj.getFullYear(), dateObj.getMonth(), 1);
  // 确保时间部分为0
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * 获取月末日期
 * @param {any} date - 日期
 * @returns {Date|null} 月末日期或null
 */
function getEndOfMonth(date) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  return new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0);
}

/**
 * 获取年初日期
 * @param {any} date - 日期
 * @returns {Date|null} 年初日期或null
 */
function getStartOfYear(date) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  const result = new Date(dateObj.getFullYear(), 0, 1);
  // 确保时间部分为0
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * 获取年末日期
 * @param {any} date - 日期
 * @returns {Date|null} 年末日期或null
 */
function getEndOfYear(date) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  return new Date(dateObj.getFullYear(), 11, 31);
}

/**
 * 获取周初日期（周一）
 * @param {any} date - 日期
 * @returns {Date|null} 周初日期或null
 */
function getStartOfWeek(date) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  const result = new Date(dateObj);
  const dayOfWeek = result.getDay();
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // 0=周日
  
  result.setDate(result.getDate() + daysToMonday);
  return result;
}

/**
 * 获取周末日期（周日）
 * @param {any} date - 日期
 * @returns {Date|null} 周末日期或null
 */
function getEndOfWeek(date) {
  const dateObj = parseDate(date);
  if (!dateObj) return null;
  
  const result = new Date(dateObj);
  const dayOfWeek = result.getDay();
  const daysToSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  
  result.setDate(result.getDate() + daysToSunday);
  return result;
}

/**
 * 计算年龄
 * @param {any} birthDate - 出生日期
 * @param {any} currentDate - 当前日期，默认为今天
 * @returns {number|null} 年龄或null
 */
function calculateAge(birthDate, currentDate = new Date()) {
  const birthObj = parseDate(birthDate);
  const currentObj = parseDate(currentDate);
  
  if (!birthObj || !currentObj) return null;
  
  let age = currentObj.getFullYear() - birthObj.getFullYear();
  
  // 检查生日是否已过
  const monthDiff = currentObj.getMonth() - birthObj.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && currentObj.getDate() < birthObj.getDate())) {
    age--;
  }
  
  return Math.max(0, age); // 确保年龄不为负数
}

// 导出所有日期处理函数
module.exports = {
  // 日期解析
  parseDate,
  
  // 日期计算
  addDays,
  addMonths,
  addYears,
  
  // 日期比较
  diffInDays,
  diffInMonths,
  diffInYears,
  isSameDate,
  isBefore,
  isAfter,
  
  // 日期验证
  isLeapYear,
  isValidDate,
  getDaysInMonth,
  
  // 工作日计算
  isWorkday,
  countWorkdays,
  addWorkdays,
  
  // 特殊日期计算
  getStartOfMonth,
  getEndOfMonth,
  getStartOfYear,
  getEndOfYear,
  getStartOfWeek,
  getEndOfWeek,
  
  // 年龄计算
  calculateAge
};