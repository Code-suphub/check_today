/**
 * 时间日期计算器服务集成测试
 * 测试与配置系统和其他服务的集成
 */

const CalculatorDatetime = require('../../services/calculator-datetime');
const configManager = require('../../services/config-manager');

describe('CalculatorDatetime Integration', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorDatetime(configManager);
  });

  describe('配置文件集成', () => {
    test('应该正确加载节假日配置', async () => {
      const holidays = await calculator.loadHolidayConfig(2024);
      
      expect(holidays.legal).toBeDefined();
      expect(holidays.traditional).toBeDefined();
      expect(holidays.international).toBeDefined();
      expect(holidays.adjustments).toBeDefined();
    });

    test('应该正确加载时区配置', async () => {
      const timezones = await calculator.loadTimezoneConfig();
      
      expect(timezones['Asia/Shanghai']).toBeDefined();
      expect(timezones['America/New_York']).toBeDefined();
      expect(timezones['Europe/London']).toBeDefined();
    });

    test('应该正确加载生理周期配置', async () => {
      const config = await calculator.loadMenstrualConfig();
      
      expect(config.cycleRange).toEqual({ min: 21, max: 35 });
      expect(config.ovulationDay).toBe(14);
      expect(config.fertileWindow).toBe(5);
    });
  });

  describe('与其他服务集成', () => {
    test('应该与历史记录服务集成', () => {
      const result = calculator.calculateAge('1990-01-01');
      
      expect(result.calculatorId).toBe('age-calculator');
      expect(result.timestamp).toBeDefined();
      expect(result.inputs).toEqual({ birthDate: '1990-01-01', currentDate: null });
    });

    test('应该与推荐系统集成', () => {
      const result = calculator.calculateCountdown('2024-12-31');
      
      expect(result.recommendations).toBeDefined();
      expect(result.recommendations.length).toBeGreaterThan(0);
    });

    test('应该与格式化工具集成', () => {
      const result = calculator.calculateWorkdays('2024-01-08', '2024-01-12'); // 使用非节假日日期
      
      expect(result.formatted).toBeDefined();
      expect(result.formatted.workdays).toBe('5天');
      expect(result.formatted.totalDays).toBe('5天');
    });
  });

  describe('数据持久化集成', () => {
    test('应该正确保存计算历史', async () => {
      const result = calculator.calculateAge('1990-01-01');
      
      await calculator.saveToHistory(result);
      
      const history = await calculator.getHistory();
      expect(history.length).toBeGreaterThan(0);
      expect(history[0].calculatorId).toBe('age-calculator');
    });

    test('应该正确处理收藏功能', async () => {
      await calculator.addToFavorites('age-calculator');
      
      const favorites = await calculator.getFavorites();
      expect(favorites).toContain('age-calculator');
    });
  });

  describe('错误处理集成', () => {
    test('应该正确处理配置加载失败', async () => {
      // 模拟配置加载失败
      jest.spyOn(configManager, 'getConfig').mockRejectedValue(new Error('配置加载失败'));
      
      await expect(calculator.loadHolidayConfig(2024)).rejects.toThrow('配置加载失败');
    });

    test('应该正确处理网络错误', async () => {
      // 模拟网络错误
      jest.spyOn(calculator, 'fetchRealTimeData').mockRejectedValue(new Error('网络连接失败'));
      
      const result = await calculator.calculateTimezone('Asia/Shanghai', 'America/New_York');
      
      // 应该使用缓存数据
      expect(result.source).toBe('cache');
    });
  });

  describe('性能测试', () => {
    test('应该在合理时间内完成大量工作日计算', () => {
      const startTime = Date.now();
      
      for (let i = 0; i < 1000; i++) {
        calculator.calculateWorkdays('2024-01-01', '2024-12-31');
      }
      
      const endTime = Date.now();
      expect(endTime - startTime).toBeLessThan(1000); // 1秒内完成
    });

    test('应该正确处理大范围日期计算', () => {
      const result = calculator.calculateWorkdays('1900-01-01', '2100-12-31');
      
      expect(result.workdays).toBeGreaterThan(0);
      expect(result.totalDays).toBeGreaterThan(73000); // 约200年
    });
  });

  describe('缓存机制集成', () => {
    test('应该正确使用缓存', () => {
      // 第一次计算
      const result1 = calculator.calculateAge('1990-01-01');
      
      // 第二次计算应该使用缓存
      const result2 = calculator.calculateAge('1990-01-01');
      
      expect(result1).toEqual(result2);
      expect(result2.fromCache).toBe(true);
    });

    test('应该正确清理过期缓存', async () => {
      calculator.calculateAge('1990-01-01');
      
      // 模拟时间过去
      jest.advanceTimersByTime(24 * 60 * 60 * 1000); // 24小时
      
      await calculator.cleanExpiredCache();
      
      const result = calculator.calculateAge('1990-01-01');
      expect(result.fromCache).toBe(false);
    });
  });
});