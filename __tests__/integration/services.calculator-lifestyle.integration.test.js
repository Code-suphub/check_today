/**
 * 生活实用计算器服务集成测试
 * 测试与配置文件和其他服务的集成
 */

const CalculatorLifestyle = require('../../services/calculator-lifestyle');
const configManager = require('../../services/config-manager');

describe('CalculatorLifestyle Integration Tests', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorLifestyle(configManager);
  });

  describe('配置文件集成', () => {
    test('应该正确加载电费配置', async () => {
      const electricityConfig = await configManager.getConfig('lifestyle/electricity');
      
      expect(electricityConfig).toHaveProperty('regions');
      expect(electricityConfig.regions.beijing).toHaveProperty('residential');
      expect(electricityConfig.regions.beijing.residential).toHaveProperty('tiers');
    });

    test('应该正确加载健康配置', async () => {
      const healthConfig = await configManager.getConfig('lifestyle/health');
      
      expect(healthConfig).toHaveProperty('bmi');
      expect(healthConfig).toHaveProperty('bmr');
      expect(healthConfig.bmi).toHaveProperty('categories');
    });

    test('应该正确加载装修配置', async () => {
      const renovationConfig = await configManager.getConfig('lifestyle/renovation');
      
      expect(renovationConfig).toHaveProperty('materials');
      expect(renovationConfig).toHaveProperty('laborCosts');
      expect(renovationConfig.materials).toHaveProperty('tiles');
    });

    test('应该正确加载教育配置', async () => {
      const educationConfig = await configManager.getConfig('lifestyle/education');
      
      expect(educationConfig).toHaveProperty('stages');
      expect(educationConfig).toHaveProperty('studyAbroad');
      expect(educationConfig.stages).toHaveProperty('kindergarten');
    });
  });

  describe('跨服务集成', () => {
    test('电费计算应该与配置管理器集成', async () => {
      const params = {
        monthlyUsage: 300,
        region: 'beijing'
      };

      const result = await calculator.calculateElectricityBill(params);

      expect(result).toHaveProperty('totalCost');
      expect(result).toHaveProperty('breakdown');
      expect(result.totalCost).toBeGreaterThan(0);
    });

    test('健康计算应该与配置管理器集成', async () => {
      const params = {
        weight: 70,
        height: 175
      };

      const result = await calculator.calculateBMI(params);

      expect(result).toHaveProperty('bmi');
      expect(result).toHaveProperty('category');
      expect(result.bmi).toBeCloseTo(22.86, 2);
    });

    test('减肥计算应该与多个配置集成', async () => {
      const params = {
        currentWeight: 80,
        targetWeight: 70,
        height: 170,
        age: 30,
        gender: 'male',
        activityLevel: 'moderate'
      };

      const result = await calculator.createWeightLossPlan(params);

      expect(result).toHaveProperty('weeklyWeightLoss');
      expect(result).toHaveProperty('nutritionPlan');
      expect(result).toHaveProperty('exercisePlan');
    });
  });

  describe('数据验证集成', () => {
    test('应该验证电费计算参数', async () => {
      await expect(calculator.calculateElectricityBill({
        monthlyUsage: 'invalid'
      })).rejects.toThrow('用电量必须是有效的数字');
    });

    test('应该验证健康计算参数', async () => {
      await expect(calculator.calculateBMI({
        weight: 0,
        height: 175
      })).rejects.toThrow('体重必须大于0');

      await expect(calculator.calculateBMI({
        weight: 70,
        height: 0
      })).rejects.toThrow('身高必须大于0');
    });

    test('应该验证装修计算参数', async () => {
      await expect(calculator.calculateRenovationBudget({
        area: 'invalid'
      })).rejects.toThrow('面积必须是有效的数字');
    });
  });

  describe('结果格式化集成', () => {
    test('电费计算结果应该正确格式化', async () => {
      const params = {
        monthlyUsage: 250,
        region: 'shanghai'
      };

      const result = await calculator.calculateElectricityBill(params);

      expect(typeof result.totalCost).toBe('number');
      expect(Array.isArray(result.breakdown)).toBe(true);
      expect(result.breakdown[0]).toHaveProperty('tier');
      expect(result.breakdown[0]).toHaveProperty('usage');
      expect(result.breakdown[0]).toHaveProperty('rate');
      expect(result.breakdown[0]).toHaveProperty('cost');
    });

    test('健康计算结果应该正确格式化', async () => {
      const params = {
        weight: 65,
        height: 160
      };

      const result = await calculator.calculateBMI(params);

      expect(typeof result.bmi).toBe('number');
      expect(typeof result.category).toBe('string');
      expect(result.healthyWeightRange).toHaveProperty('min');
      expect(result.healthyWeightRange).toHaveProperty('max');
    });
  });

  describe('缓存集成', () => {
    test('应该缓存配置数据', async () => {
      // 第一次调用
      const start1 = Date.now();
      await calculator.calculateElectricityBill({
        monthlyUsage: 200,
        region: 'beijing'
      });
      const time1 = Date.now() - start1;

      // 第二次调用（应该使用缓存）
      const start2 = Date.now();
      await calculator.calculateElectricityBill({
        monthlyUsage: 300,
        region: 'beijing'
      });
      const time2 = Date.now() - start2;

      // 第二次调用应该更快（使用了缓存）
      expect(time2).toBeLessThan(time1);
    });
  });

  describe('错误处理集成', () => {
    test('应该处理配置文件缺失', async () => {
      // 模拟配置文件缺失
      jest.spyOn(configManager, 'getConfig').mockRejectedValue(new Error('配置文件不存在'));

      await expect(calculator.calculateElectricityBill({
        monthlyUsage: 200,
        region: 'nonexistent'
      })).rejects.toThrow('配置文件不存在');
    });

    test('应该处理网络错误', async () => {
      // 模拟网络错误
      jest.spyOn(configManager, 'getConfig').mockRejectedValue(new Error('网络连接失败'));

      await expect(calculator.calculateEducationCosts({
        stages: ['university'],
        region: 'beijing'
      })).rejects.toThrow('网络连接失败');
    });
  });

  describe('性能集成测试', () => {
    test('复杂计算应该在合理时间内完成', async () => {
      const start = Date.now();
      
      const params = {
        currentWeight: 80,
        targetWeight: 70,
        height: 170,
        age: 30,
        gender: 'male',
        activityLevel: 'moderate',
        targetTimeWeeks: 20
      };

      const result = await calculator.createWeightLossPlan(params);
      const duration = Date.now() - start;

      expect(result).toHaveProperty('weeklyWeightLoss');
      expect(duration).toBeLessThan(1000); // 应该在1秒内完成
    });

    test('批量计算应该高效处理', async () => {
      const calculations = [];
      
      for (let i = 0; i < 10; i++) {
        calculations.push(calculator.calculateBMI({
          weight: 60 + i * 2,
          height: 160 + i
        }));
      }

      const start = Date.now();
      const results = await Promise.all(calculations);
      const duration = Date.now() - start;

      expect(results).toHaveLength(10);
      expect(duration).toBeLessThan(2000); // 批量计算应该在2秒内完成
    });
  });
});