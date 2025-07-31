/**
 * 日期处理工具测试
 * 测试覆盖：日期计算、日期比较、日期验证、工作日计算等
 */

const dateUtil = require('../../utils/date-util');

describe('日期处理工具测试', () => {
  
  describe('日期计算测试', () => {
    
    test('日期加减天数', () => {
      const baseDate = new Date('2024-01-15');
      
      // 加天数
      expect(dateUtil.addDays(baseDate, 5)).toEqual(new Date('2024-01-20'));
      expect(dateUtil.addDays(baseDate, 0)).toEqual(baseDate);
      expect(dateUtil.addDays(baseDate, 31)).toEqual(new Date('2024-02-15'));
      
      // 减天数
      expect(dateUtil.addDays(baseDate, -5)).toEqual(new Date('2024-01-10'));
      expect(dateUtil.addDays(baseDate, -15)).toEqual(new Date('2023-12-31'));
      
      // 字符串日期
      expect(dateUtil.addDays('2024-01-15', 5)).toEqual(new Date(2024, 0, 20));
      
      // 异常情况
      expect(dateUtil.addDays('invalid-date', 5)).toBeNull();
      expect(dateUtil.addDays(null, 5)).toBeNull();
      expect(dateUtil.addDays(baseDate, 'abc')).toBeNull();
    });

    test('日期加减月数', () => {
      const baseDate = new Date('2024-01-31');
      
      // 加月数
      expect(dateUtil.addMonths(baseDate, 1)).toEqual(new Date('2024-02-29')); // 闰年2月
      expect(dateUtil.addMonths(baseDate, 2)).toEqual(new Date('2024-03-31'));
      expect(dateUtil.addMonths(baseDate, 12)).toEqual(new Date('2025-01-31'));
      
      // 减月数
      expect(dateUtil.addMonths(baseDate, -1)).toEqual(new Date('2023-12-31'));
      expect(dateUtil.addMonths(baseDate, -13)).toEqual(new Date('2022-12-31'));
      
      // 月末日期处理
      const jan31 = new Date('2024-01-31');
      expect(dateUtil.addMonths(jan31, 1)).toEqual(new Date('2024-02-29')); // 1月31日+1月=2月29日
      
      const mar31 = new Date('2024-03-31');
      expect(dateUtil.addMonths(mar31, 1)).toEqual(new Date('2024-04-30')); // 3月31日+1月=4月30日
      
      // 异常情况
      expect(dateUtil.addMonths('invalid-date', 1)).toBeNull();
      expect(dateUtil.addMonths(null, 1)).toBeNull();
      expect(dateUtil.addMonths(baseDate, 'abc')).toBeNull();
    });

    test('日期加减年数', () => {
      const baseDate = new Date('2024-02-29'); // 闰年
      
      // 加年数
      expect(dateUtil.addYears(baseDate, 1)).toEqual(new Date(2025, 1, 28)); // 非闰年
      expect(dateUtil.addYears(baseDate, 4)).toEqual(new Date(2028, 1, 29)); // 闰年
      expect(dateUtil.addYears(baseDate, 0)).toEqual(baseDate);
      
      // 减年数
      expect(dateUtil.addYears(baseDate, -1)).toEqual(new Date(2023, 1, 28)); // 非闰年
      expect(dateUtil.addYears(baseDate, -4)).toEqual(new Date(2020, 1, 29)); // 闰年
      
      // 异常情况
      expect(dateUtil.addYears('invalid-date', 1)).toBeNull();
      expect(dateUtil.addYears(null, 1)).toBeNull();
      expect(dateUtil.addYears(baseDate, 'abc')).toBeNull();
    });
  });

  describe('日期比较测试', () => {
    
    test('日期差值计算', () => {
      const date1 = new Date('2024-01-01');
      const date2 = new Date('2024-01-15');
      const date3 = new Date('2024-02-01');
      
      // 天数差
      expect(dateUtil.diffInDays(date1, date2)).toBe(14);
      expect(dateUtil.diffInDays(date2, date1)).toBe(-14);
      expect(dateUtil.diffInDays(date1, date3)).toBe(31);
      expect(dateUtil.diffInDays(date1, date1)).toBe(0);
      
      // 月数差
      expect(dateUtil.diffInMonths(date1, date3)).toBe(1);
      expect(dateUtil.diffInMonths(date3, date1)).toBe(-1);
      expect(dateUtil.diffInMonths(date1, new Date('2025-01-01'))).toBe(12);
      
      // 年数差
      expect(dateUtil.diffInYears(date1, new Date('2025-01-01'))).toBe(1);
      expect(dateUtil.diffInYears(date1, new Date('2023-01-01'))).toBe(-1);
      expect(dateUtil.diffInYears(date1, new Date('2024-12-31'))).toBe(0); // 同年
      
      // 字符串日期
      expect(dateUtil.diffInDays('2024-01-01', '2024-01-15')).toBe(14);
      
      // 异常情况
      expect(dateUtil.diffInDays('invalid-date', date2)).toBeNull();
      expect(dateUtil.diffInDays(date1, 'invalid-date')).toBeNull();
      expect(dateUtil.diffInDays(null, date2)).toBeNull();
    });

    test('日期比较', () => {
      const date1 = new Date('2024-01-01');
      const date2 = new Date('2024-01-15');
      const date3 = new Date('2024-01-01');
      
      // 是否相等
      expect(dateUtil.isSameDate(date1, date3)).toBe(true);
      expect(dateUtil.isSameDate(date1, date2)).toBe(false);
      
      // 是否之前
      expect(dateUtil.isBefore(date1, date2)).toBe(true);
      expect(dateUtil.isBefore(date2, date1)).toBe(false);
      expect(dateUtil.isBefore(date1, date3)).toBe(false);
      
      // 是否之后
      expect(dateUtil.isAfter(date2, date1)).toBe(true);
      expect(dateUtil.isAfter(date1, date2)).toBe(false);
      expect(dateUtil.isAfter(date1, date3)).toBe(false);
      
      // 字符串日期
      expect(dateUtil.isSameDate('2024-01-01', '2024-01-01')).toBe(true);
      expect(dateUtil.isBefore('2024-01-01', '2024-01-15')).toBe(true);
      
      // 异常情况
      expect(dateUtil.isSameDate('invalid-date', date2)).toBe(false);
      expect(dateUtil.isBefore(null, date2)).toBe(false);
      expect(dateUtil.isAfter(date1, 'invalid-date')).toBe(false);
    });
  });

  describe('日期验证测试', () => {
    
    test('闰年判断', () => {
      // 闰年
      expect(dateUtil.isLeapYear(2024)).toBe(true);
      expect(dateUtil.isLeapYear(2000)).toBe(true);
      expect(dateUtil.isLeapYear(1600)).toBe(true);
      
      // 非闰年
      expect(dateUtil.isLeapYear(2023)).toBe(false);
      expect(dateUtil.isLeapYear(1900)).toBe(false);
      expect(dateUtil.isLeapYear(1700)).toBe(false);
      
      // 边界情况
      expect(dateUtil.isLeapYear(4)).toBe(true);
      expect(dateUtil.isLeapYear(1)).toBe(false);
      
      // 异常情况
      expect(dateUtil.isLeapYear('abc')).toBe(false);
      expect(dateUtil.isLeapYear(null)).toBe(false);
      expect(dateUtil.isLeapYear(undefined)).toBe(false);
    });

    test('日期有效性验证', () => {
      // 有效日期
      expect(dateUtil.isValidDate(new Date('2024-01-01'))).toBe(true);
      expect(dateUtil.isValidDate('2024-01-01')).toBe(true);
      expect(dateUtil.isValidDate('2024/01/01')).toBe(true);
      expect(dateUtil.isValidDate('2024-02-29')).toBe(true); // 闰年
      
      // 无效日期
      expect(dateUtil.isValidDate('2023-02-29')).toBe(false); // 非闰年
      expect(dateUtil.isValidDate('2024-13-01')).toBe(false); // 无效月份
      expect(dateUtil.isValidDate('2024-01-32')).toBe(false); // 无效日期
      expect(dateUtil.isValidDate('invalid-date')).toBe(false);
      expect(dateUtil.isValidDate(null)).toBe(false);
      expect(dateUtil.isValidDate(undefined)).toBe(false);
      expect(dateUtil.isValidDate('')).toBe(false);
    });

    test('月份天数获取', () => {
      // 正常月份
      expect(dateUtil.getDaysInMonth(2024, 1)).toBe(31); // 1月
      expect(dateUtil.getDaysInMonth(2024, 4)).toBe(30); // 4月
      expect(dateUtil.getDaysInMonth(2024, 2)).toBe(29); // 闰年2月
      expect(dateUtil.getDaysInMonth(2023, 2)).toBe(28); // 非闰年2月
      
      // 边界情况
      expect(dateUtil.getDaysInMonth(2024, 12)).toBe(31); // 12月
      
      // 异常情况
      expect(dateUtil.getDaysInMonth(2024, 0)).toBe(null); // 无效月份
      expect(dateUtil.getDaysInMonth(2024, 13)).toBe(null); // 无效月份
      expect(dateUtil.getDaysInMonth('abc', 1)).toBe(null); // 无效年份
      expect(dateUtil.getDaysInMonth(2024, 'abc')).toBe(null); // 无效月份
    });
  });

  describe('工作日计算测试', () => {
    
    test('工作日判断', () => {
      // 工作日（周一到周五）
      expect(dateUtil.isWorkday(new Date('2024-01-15'))).toBe(true); // 周一
      expect(dateUtil.isWorkday(new Date('2024-01-16'))).toBe(true); // 周二
      expect(dateUtil.isWorkday(new Date('2024-01-17'))).toBe(true); // 周三
      expect(dateUtil.isWorkday(new Date('2024-01-18'))).toBe(true); // 周四
      expect(dateUtil.isWorkday(new Date('2024-01-19'))).toBe(true); // 周五
      
      // 周末
      expect(dateUtil.isWorkday(new Date('2024-01-20'))).toBe(false); // 周六
      expect(dateUtil.isWorkday(new Date('2024-01-21'))).toBe(false); // 周日
      
      // 字符串日期
      expect(dateUtil.isWorkday('2024-01-15')).toBe(true);
      expect(dateUtil.isWorkday('2024-01-20')).toBe(false);
      
      // 异常情况
      expect(dateUtil.isWorkday('invalid-date')).toBe(false);
      expect(dateUtil.isWorkday(null)).toBe(false);
    });

    test('工作日计算', () => {
      const startDate = new Date('2024-01-15'); // 周一
      const endDate = new Date('2024-01-19'); // 周五
      
      // 同一周的工作日
      expect(dateUtil.countWorkdays(startDate, endDate)).toBe(5);
      
      // 跨周末的工作日
      const mondayToMonday = new Date('2024-01-22'); // 下周一
      expect(dateUtil.countWorkdays(startDate, mondayToMonday)).toBe(6); // 不包括周末
      
      // 包含周末的计算
      const fridayToSunday = new Date('2024-01-21'); // 周日
      expect(dateUtil.countWorkdays(new Date('2024-01-19'), fridayToSunday)).toBe(1); // 只有周五
      
      // 反向计算
      expect(dateUtil.countWorkdays(endDate, startDate)).toBe(-5);
      
      // 同一天
      expect(dateUtil.countWorkdays(startDate, startDate)).toBe(1);
      
      // 字符串日期
      expect(dateUtil.countWorkdays('2024-01-15', '2024-01-19')).toBe(5);
      
      // 异常情况
      expect(dateUtil.countWorkdays('invalid-date', endDate)).toBeNull();
      expect(dateUtil.countWorkdays(startDate, 'invalid-date')).toBeNull();
    });

    test('添加工作日', () => {
      const startDate = new Date('2024-01-15'); // 周一
      
      // 添加工作日
      expect(dateUtil.addWorkdays(startDate, 1)).toEqual(new Date('2024-01-16')); // 周二
      expect(dateUtil.addWorkdays(startDate, 5)).toEqual(new Date('2024-01-22')); // 下周一
      expect(dateUtil.addWorkdays(startDate, 0)).toEqual(startDate);
      
      // 从周五开始
      const friday = new Date('2024-01-19');
      expect(dateUtil.addWorkdays(friday, 1)).toEqual(new Date('2024-01-22')); // 跳过周末到周一
      expect(dateUtil.addWorkdays(friday, 3)).toEqual(new Date('2024-01-24')); // 周三
      
      // 减少工作日
      expect(dateUtil.addWorkdays(startDate, -1)).toEqual(new Date('2024-01-12')); // 上周五
      expect(dateUtil.addWorkdays(startDate, -5)).toEqual(new Date('2024-01-08')); // 上周一
      
      // 字符串日期
      expect(dateUtil.addWorkdays('2024-01-15', 1)).toEqual(new Date(2024, 0, 16));
      
      // 异常情况
      expect(dateUtil.addWorkdays('invalid-date', 1)).toBeNull();
      expect(dateUtil.addWorkdays(startDate, 'abc')).toBeNull();
    });
  });

  describe('特殊日期计算测试', () => {
    
    test('月初月末计算', () => {
      const date = new Date('2024-01-15');
      
      // 月初
      expect(dateUtil.getStartOfMonth(date)).toEqual(new Date(2024, 0, 1));
      expect(dateUtil.getStartOfMonth('2024-01-15')).toEqual(new Date(2024, 0, 1));
      
      // 月末
      expect(dateUtil.getEndOfMonth(date)).toEqual(new Date(2024, 0, 31));
      expect(dateUtil.getEndOfMonth('2024-02-15')).toEqual(new Date(2024, 1, 29)); // 闰年
      expect(dateUtil.getEndOfMonth('2023-02-15')).toEqual(new Date(2023, 1, 28)); // 非闰年
      
      // 异常情况
      expect(dateUtil.getStartOfMonth('invalid-date')).toBeNull();
      expect(dateUtil.getEndOfMonth(null)).toBeNull();
    });

    test('年初年末计算', () => {
      const date = new Date('2024-06-15');
      
      // 年初
      expect(dateUtil.getStartOfYear(date)).toEqual(new Date(2024, 0, 1));
      expect(dateUtil.getStartOfYear('2024-06-15')).toEqual(new Date(2024, 0, 1));
      
      // 年末
      expect(dateUtil.getEndOfYear(date)).toEqual(new Date(2024, 11, 31));
      expect(dateUtil.getEndOfYear('2024-06-15')).toEqual(new Date(2024, 11, 31));
      
      // 异常情况
      expect(dateUtil.getStartOfYear('invalid-date')).toBeNull();
      expect(dateUtil.getEndOfYear(null)).toBeNull();
    });

    test('周初周末计算', () => {
      const wednesday = new Date('2024-01-17'); // 周三
      
      // 周初（周一）
      expect(dateUtil.getStartOfWeek(wednesday)).toEqual(new Date(2024, 0, 15)); // 周一
      expect(dateUtil.getStartOfWeek('2024-01-17')).toEqual(new Date(2024, 0, 15));
      
      // 周末（周日）
      expect(dateUtil.getEndOfWeek(wednesday)).toEqual(new Date('2024-01-21')); // 周日
      expect(dateUtil.getEndOfWeek('2024-01-17')).toEqual(new Date('2024-01-21'));
      
      // 边界情况
      const monday = new Date('2024-01-15');
      expect(dateUtil.getStartOfWeek(monday)).toEqual(monday); // 周一本身
      
      const sunday = new Date('2024-01-21');
      expect(dateUtil.getEndOfWeek(sunday)).toEqual(sunday); // 周日本身
      
      // 异常情况
      expect(dateUtil.getStartOfWeek('invalid-date')).toBeNull();
      expect(dateUtil.getEndOfWeek(null)).toBeNull();
    });
  });

  describe('日期格式化和解析测试', () => {
    
    test('日期解析', () => {
      // 标准格式
      expect(dateUtil.parseDate('2024-01-15')).toEqual(new Date(2024, 0, 15));
      expect(dateUtil.parseDate('2024/01/15')).toEqual(new Date(2024, 0, 15));
      expect(dateUtil.parseDate('2024-01-15 10:30:00')).toEqual(new Date('2024-01-15T10:30:00'));
      
      // 中文格式
      expect(dateUtil.parseDate('2024年1月15日')).toEqual(new Date(2024, 0, 15));
      expect(dateUtil.parseDate('2024年01月15日')).toEqual(new Date(2024, 0, 15));
      
      // 时间戳
      const timestamp = new Date('2024-01-15').getTime();
      expect(dateUtil.parseDate(timestamp)).toEqual(new Date('2024-01-15'));
      
      // Date对象
      const dateObj = new Date('2024-01-15');
      expect(dateUtil.parseDate(dateObj)).toEqual(dateObj);
      
      // 异常情况
      expect(dateUtil.parseDate('invalid-date')).toBeNull();
      expect(dateUtil.parseDate('')).toBeNull();
      expect(dateUtil.parseDate(null)).toBeNull();
      expect(dateUtil.parseDate(undefined)).toBeNull();
    });

    test('年龄计算', () => {
      const today = new Date('2024-01-15');
      
      // 正常年龄计算
      expect(dateUtil.calculateAge('1990-01-15', today)).toBe(34);
      expect(dateUtil.calculateAge('1990-01-16', today)).toBe(33); // 生日未到
      expect(dateUtil.calculateAge('1990-01-14', today)).toBe(34); // 生日已过
      
      // 同年出生
      expect(dateUtil.calculateAge('2024-01-01', today)).toBe(0);
      expect(dateUtil.calculateAge('2024-01-16', today)).toBe(0); // 未出生
      
      // 闰年处理
      expect(dateUtil.calculateAge('2000-02-29', new Date('2024-02-28'))).toBe(23); // 闰年生日未到
      expect(dateUtil.calculateAge('2000-02-29', new Date('2024-03-01'))).toBe(24); // 闰年生日已过
      
      // 异常情况
      expect(dateUtil.calculateAge('invalid-date', today)).toBeNull();
      expect(dateUtil.calculateAge('1990-01-15', 'invalid-date')).toBeNull();
      expect(dateUtil.calculateAge(null, today)).toBeNull();
    });
  });

  describe('边界值和异常处理测试', () => {
    
    test('极端日期处理', () => {
      // 最小日期
      const minDate = new Date('1900-01-01');
      expect(dateUtil.addDays(minDate, -1)).toEqual(new Date('1899-12-31'));
      
      // 最大日期
      const maxDate = new Date('2099-12-31');
      expect(dateUtil.addDays(maxDate, 1)).toEqual(new Date('2100-01-01'));
      
      // 跨世纪
      expect(dateUtil.addYears(new Date('1999-12-31'), 1)).toEqual(new Date('2000-12-31'));
      expect(dateUtil.addYears(new Date('2000-01-01'), -1)).toEqual(new Date('1999-01-01'));
    });

    test('时区处理', () => {
      // 确保日期计算不受时区影响
      const date1 = new Date(2024, 0, 15);
      const date2 = new Date(2024, 0, 16);
      
      expect(dateUtil.diffInDays(date1, date2)).toBe(1);
      expect(dateUtil.isSameDate(date1, new Date(2024, 0, 15, 23, 59, 59))).toBe(true);
    });

    test('性能测试', () => {
      const startTime = Date.now();
      
      // 大量日期计算
      for (let i = 0; i < 1000; i++) {
        const date = new Date('2024-01-01');
        dateUtil.addDays(date, i);
        dateUtil.addMonths(date, i % 12);
        dateUtil.isWorkday(date);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能测试：应该在合理时间内完成
      expect(duration).toBeLessThan(1000);
    });
  });
});