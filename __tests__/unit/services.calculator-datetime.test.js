/**
 * 时间日期计算器服务单元测试
 * 测试各种时间日期计算功能
 */

const CalculatorDatetime = require('../../services/calculator-datetime');

describe('CalculatorDatetime', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorDatetime();
  });

  describe('工作日计算器', () => {
    test('应该正确计算两个日期之间的工作日天数', () => {
      const startDate = '2024-01-08'; // 周一
      const endDate = '2024-01-12';   // 周五
      const result = calculator.calculateWorkdays(startDate, endDate);
      
      expect(result.workdays).toBe(5);
      expect(result.totalDays).toBe(5);
      expect(result.weekends).toBe(0);
    });

    test('应该正确排除周末', () => {
      const startDate = '2024-01-08'; // 周一
      const endDate = '2024-01-14';   // 周日
      const result = calculator.calculateWorkdays(startDate, endDate);
      
      expect(result.workdays).toBe(5);
      expect(result.totalDays).toBe(7);
      expect(result.weekends).toBe(2);
    });

    test('应该正确排除法定节假日', () => {
      const startDate = '2024-01-01'; // 元旦
      const endDate = '2024-01-03';
      const holidays = ['2024-01-01'];
      const result = calculator.calculateWorkdays(startDate, endDate, holidays);
      
      expect(result.workdays).toBe(2);
      expect(result.holidays).toBe(1);
    });

    test('应该处理跨月份的工作日计算', () => {
      const startDate = '2024-01-29'; // 周一
      const endDate = '2024-02-02';   // 周五
      const result = calculator.calculateWorkdays(startDate, endDate);
      
      expect(result.workdays).toBe(5);
    });

    test('应该处理相同日期', () => {
      const startDate = '2024-01-08'; // 周一，非节假日
      const endDate = '2024-01-08';
      const result = calculator.calculateWorkdays(startDate, endDate);
      
      expect(result.workdays).toBe(1);
      expect(result.totalDays).toBe(1);
    });

    test('应该处理无效日期输入', () => {
      expect(() => {
        calculator.calculateWorkdays('invalid-date', '2024-01-01');
      }).toThrow('无效的日期格式');
    });

    test('应该处理结束日期早于开始日期', () => {
      expect(() => {
        calculator.calculateWorkdays('2024-01-02', '2024-01-01');
      }).toThrow('结束日期不能早于开始日期');
    });
  });

  describe('年龄计算器', () => {
    test('应该正确计算精确年龄', () => {
      const birthDate = '1990-01-01';
      const currentDate = '2024-01-01';
      const result = calculator.calculateAge(birthDate, currentDate);
      
      expect(result.years).toBe(34);
      expect(result.months).toBe(0);
      expect(result.days).toBe(0);
      expect(result.totalDays).toBe(12418); // 大约34年的天数
    });

    test('应该正确计算跨月年龄', () => {
      const birthDate = '1990-06-15';
      const currentDate = '2024-08-20';
      const result = calculator.calculateAge(birthDate, currentDate);
      
      expect(result.years).toBe(34);
      expect(result.months).toBe(2);
      expect(result.days).toBe(5);
    });

    test('应该正确计算生肖', () => {
      const birthDate = '1990-01-01';
      const result = calculator.calculateAge(birthDate);
      
      expect(result.zodiac).toBe('马');
    });

    test('应该正确计算星座', () => {
      const birthDate = '1990-01-15';
      const result = calculator.calculateAge(birthDate);
      
      expect(result.constellation).toBe('摩羯座');
    });

    test('应该计算生命周期阶段', () => {
      const birthDate = '1990-01-01';
      const result = calculator.calculateAge(birthDate);
      
      expect(result.lifeStage).toBe('青年期');
    });

    test('应该处理未来出生日期', () => {
      const birthDate = '2030-01-01';
      expect(() => {
        calculator.calculateAge(birthDate);
      }).toThrow('出生日期不能是未来日期');
    });

    test('应该处理无效出生日期', () => {
      expect(() => {
        calculator.calculateAge('invalid-date');
      }).toThrow('无效的日期格式');
    });
  });

  describe('倒计时计算器', () => {
    test('应该正确计算倒计时', () => {
      const targetDate = '2024-12-31 23:59:59';
      const currentDate = '2024-01-01 00:00:00';
      const result = calculator.calculateCountdown(targetDate, currentDate);
      
      expect(result.days).toBe(365);
      expect(result.hours).toBe(23);
      expect(result.minutes).toBe(59);
      expect(result.seconds).toBe(59);
    });

    test('应该正确计算已过期的倒计时', () => {
      const targetDate = '2024-01-01 00:00:00';
      const currentDate = '2024-01-02 00:00:00';
      const result = calculator.calculateCountdown(targetDate, currentDate);
      
      expect(result.isExpired).toBe(true);
      expect(result.days).toBe(-1);
    });

    test('应该计算重要节日倒计时', () => {
      const result = calculator.calculateHolidayCountdown('春节', '2024-01-01');
      
      expect(result.holiday).toBe('春节');
      expect(result.date).toBeDefined();
      expect(result.days).toBeGreaterThanOrEqual(0);
    });

    test('应该处理无效目标日期', () => {
      expect(() => {
        calculator.calculateCountdown('invalid-date');
      }).toThrow('无效的日期格式');
    });
  });

  describe('时差计算器', () => {
    test('应该正确计算时区时差', async () => {
      const result = await calculator.calculateTimezone('Asia/Shanghai', 'America/New_York');
      
      expect(result.timeDifference).toBe(13); // 北京比纽约快13小时
      expect(result.sourceTime).toBeDefined();
      expect(result.targetTime).toBeDefined();
    });

    test('应该推荐最佳通话时间', async () => {
      const result = await calculator.getBestCallTime('Asia/Shanghai', 'America/New_York');
      
      expect(result.bestTimes).toHaveLength(2);
      expect(result.bestTimes[0].sourceTime).toBeDefined();
      expect(result.bestTimes[0].targetTime).toBeDefined();
    });

    test('应该计算会议时间', async () => {
      const timezones = ['Asia/Shanghai', 'America/New_York', 'Europe/London'];
      const result = await calculator.calculateMeetingTime(timezones, '09:00');
      
      expect(result.times).toHaveLength(3);
      expect(result.times[0].timezone).toBe('Asia/Shanghai');
      expect(result.times[0].time).toBe('09:00');
    });

    test('应该处理无效时区', async () => {
      await expect(async () => {
        await calculator.calculateTimezone('Invalid/Timezone', 'Asia/Shanghai');
      }).rejects.toThrow('无效的时区');
    });
  });

  describe('生理周期计算器', () => {
    test('应该正确计算月经周期', () => {
      const lastPeriod = '2024-01-01';
      const cycleLength = 28;
      const result = calculator.calculateMenstrualCycle(lastPeriod, cycleLength);
      
      expect(result.nextPeriod).toBe('2024-01-29');
      expect(result.ovulationDate).toBe('2024-01-15');
      expect(result.fertileWindow.start).toBe('2024-01-13');
      expect(result.fertileWindow.end).toBe('2024-01-17');
    });

    test('应该计算安全期', () => {
      const lastPeriod = '2024-01-01';
      const cycleLength = 28;
      const result = calculator.calculateMenstrualCycle(lastPeriod, cycleLength);
      
      expect(result.safeWindow.before.start).toBe('2024-01-01');
      expect(result.safeWindow.before.end).toBe('2024-01-12');
      expect(result.safeWindow.after.start).toBe('2024-01-18');
      expect(result.safeWindow.after.end).toBe('2024-01-28');
    });

    test('应该计算怀孕预产期', () => {
      const lastPeriod = '2024-01-01';
      const result = calculator.calculatePregnancy(lastPeriod);
      
      expect(result.dueDate).toBe('2024-10-08');
      expect(result.gestationalWeeks).toBeDefined();
      expect(result.trimester).toBeDefined();
    });

    test('应该计算生物钟最佳时间', () => {
      const result = calculator.calculateBiorhythm('1990-01-01');
      
      expect(result.bestSleepTime).toBeDefined();
      expect(result.bestWorkTime).toBeDefined();
      expect(result.bestExerciseTime).toBeDefined();
    });

    test('应该处理无效周期长度', () => {
      expect(() => {
        calculator.calculateMenstrualCycle('2024-01-01', 15);
      }).toThrow('周期长度应在21-35天之间');
    });
  });

  describe('节假日计算器', () => {
    test('应该正确计算法定节假日', () => {
      const result = calculator.getLegalHolidays(2024);
      
      expect(result.some(h => h.name === '元旦' && h.date === '2024-01-01')).toBe(true);
      expect(result.some(h => h.name === '春节' && h.startDate === '2024-02-10')).toBe(true);
    });

    test('应该计算传统节日', () => {
      const result = calculator.getTraditionalHolidays(2024);
      
      expect(result.some(h => h.name === '立春')).toBe(true);
      expect(result.some(h => h.name === '清明')).toBe(true);
    });

    test('应该计算国际节日', () => {
      const result = calculator.getInternationalHolidays(2024);
      
      expect(result.some(h => h.name === '情人节')).toBe(true);
      expect(result.some(h => h.name === '母亲节')).toBe(true);
    });

    test('应该判断是否为工作日', () => {
      expect(calculator.isWorkday('2024-01-01')).toBe(false); // 元旦
      expect(calculator.isWorkday('2024-01-02')).toBe(true);  // 工作日
      expect(calculator.isWorkday('2024-01-06')).toBe(false); // 周六
    });

    test('应该计算调休安排', () => {
      const result = calculator.getWorkdayAdjustments(2024);
      
      expect(result.some(adj => adj.type === 'work')).toBe(true);
      expect(result.some(adj => adj.type === 'rest')).toBe(true);
    });
  });

  describe('边界条件测试', () => {
    test('应该处理闰年计算', () => {
      const result = calculator.calculateAge('2000-02-29', '2024-02-29');
      expect(result.years).toBe(24);
    });

    test('应该处理时区边界情况', async () => {
      const result = await calculator.calculateTimezone('Pacific/Kiritimati', 'Pacific/Niue');
      expect(Math.abs(result.timeDifference)).toBe(25); // 最大时差
    });

    test('应该处理极端日期', () => {
      const result = calculator.calculateWorkdays('1900-01-01', '2100-12-31');
      expect(result.workdays).toBeGreaterThan(0);
    });
  });
});