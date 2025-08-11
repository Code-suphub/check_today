/**
 * 数学工具计算器集成测试
 * 测试数学工具计算器与配置系统、工具函数的集成
 */

const CalculatorMath = require('../../services/calculator-math');
const configManager = require('../../services/config-manager');

describe('数学工具计算器集成测试', () => {
  let calculatorMath;

  beforeEach(() => {
    calculatorMath = new CalculatorMath(configManager);
  });

  describe('配置文件集成', () => {
    test('加载数学常数配置', async () => {
      const constants = await calculatorMath.loadMathConstants();
      expect(constants).toHaveProperty('PI');
      expect(constants).toHaveProperty('E');
      expect(constants).toHaveProperty('GOLDEN_RATIO');
      expect(constants.PI).toBeCloseTo(Math.PI, 10);
      expect(constants.E).toBeCloseTo(Math.E, 10);
    });

    test('加载单位转换配置', async () => {
      const conversions = await calculatorMath.loadUnitConversions();
      expect(conversions).toHaveProperty('length');
      expect(conversions).toHaveProperty('weight');
      expect(conversions).toHaveProperty('area');
      expect(conversions).toHaveProperty('volume');
      expect(conversions).toHaveProperty('temperature');
    });

    test('加载统计分布表', async () => {
      const tables = await calculatorMath.loadStatisticalTables();
      expect(tables).toHaveProperty('tDistribution');
      expect(tables).toHaveProperty('chiSquareDistribution');
      expect(tables).toHaveProperty('fDistribution');
      expect(tables).toHaveProperty('normalDistribution');
    });
  });

  describe('复合计算场景', () => {
    test('工程计算场景', async () => {
      // 计算圆形管道的流量
      const radius = 0.1; // 0.1米
      const velocity = 2; // 2米/秒
      const area = calculatorMath.circleArea(radius);
      const flow = area * velocity;
      
      expect(area).toBeCloseTo(Math.PI * 0.01, 10);
      expect(flow).toBeCloseTo(Math.PI * 0.02, 10);
      
      // 转换单位：立方米/秒 到 升/分钟
      const flowLiterPerMinute = calculatorMath.convertUnitSync(flow, 'm3', 'l') * 60;
      expect(flowLiterPerMinute).toBeCloseTo(flow * 60000, 5);
    });

    test('金融计算场景', async () => {
      // 复利计算
      const principal = 10000; // 本金
      const rate = 0.05; // 年利率5%
      const time = 10; // 10年
      const compound = calculatorMath.power(1 + rate, time);
      const finalAmount = principal * compound;
      
      expect(finalAmount).toBeCloseTo(16288.95, 2);
      
      // 计算增长率
      const growthRate = calculatorMath.calculateGrowthRate(principal, finalAmount);
      expect(growthRate).toBeCloseTo(62.89, 2);
    });

    test('统计分析场景', async () => {
      // 质量控制数据分析
      const measurements = [98.2, 99.1, 100.5, 99.8, 101.2, 98.9, 100.1, 99.6, 100.3, 99.4];
      
      const mean = calculatorMath.mean(measurements);
      const stdDev = calculatorMath.standardDeviation(measurements);
      const confidenceInterval = calculatorMath.meanConfidenceInterval(measurements, 0.95);
      
      expect(mean).toBeCloseTo(99.71, 2);
      expect(stdDev).toBeGreaterThan(0);
      expect(confidenceInterval.lowerBound).toBeLessThan(mean);
      expect(confidenceInterval.upperBound).toBeGreaterThan(mean);
    });

    test('几何设计场景', async () => {
      // 设计一个圆形花园，周围有矩形步道
      const gardenRadius = 5; // 花园半径5米
      const pathWidth = 1; // 步道宽度1米
      
      const gardenArea = calculatorMath.circleArea(gardenRadius);
      const totalRadius = gardenRadius + pathWidth;
      const totalArea = calculatorMath.circleArea(totalRadius);
      const pathArea = totalArea - gardenArea;
      
      expect(gardenArea).toBeCloseTo(25 * Math.PI, 10);
      expect(pathArea).toBeCloseTo(11 * Math.PI, 10);
      
      // 转换面积单位：平方米到平方英尺
      const pathAreaSqFt = calculatorMath.convertUnitSync(pathArea, 'm2', 'sq_ft');
      expect(pathAreaSqFt).toBeCloseTo(pathArea * 10.764, 3);
    });
  });

  describe('数据验证集成', () => {
    test('进制转换数据验证', () => {
      // 测试大数值转换
      const largeDecimal = 1048576; // 2^20
      const binary = calculatorMath.convertBase(largeDecimal, 10, 2);
      const backToDecimal = calculatorMath.convertBase(binary, 2, 10);
      
      expect(binary).toBe('100000000000000000000');
      expect(parseInt(backToDecimal)).toBe(largeDecimal);
    });

    test('单位转换精度验证', () => {
      // 测试多次转换的精度保持
      let value = 1000; // 1000米
      value = calculatorMath.convertUnitSync(value, 'm', 'ft'); // 转换为英尺
      value = calculatorMath.convertUnitSync(value, 'ft', 'inch'); // 转换为英寸
      value = calculatorMath.convertUnitSync(value, 'inch', 'cm'); // 转换为厘米
      value = calculatorMath.convertUnitSync(value, 'cm', 'm'); // 转换回米
      
      expect(value).toBeCloseTo(1000, 1); // 允许小的精度误差
    });

    test('科学计算精度验证', () => {
      // 测试三角恒等式
      const angle = Math.PI / 6; // 30度
      const sinSquared = calculatorMath.power(calculatorMath.sin(angle), 2);
      const cosSquared = calculatorMath.power(calculatorMath.cos(angle), 2);
      const identity = sinSquared + cosSquared;
      
      expect(identity).toBeCloseTo(1, 10);
    });
  });

  describe('性能测试', () => {
    test('大数据量统计计算', () => {
      // 生成大量随机数据
      const largeDataset = Array.from({length: 10000}, () => Math.random() * 100);
      
      const startTime = Date.now();
      const mean = calculatorMath.mean(largeDataset);
      const stdDev = calculatorMath.standardDeviation(largeDataset);
      const median = calculatorMath.median(largeDataset);
      const endTime = Date.now();
      
      expect(mean).toBeGreaterThan(0);
      expect(stdDev).toBeGreaterThan(0);
      expect(median).toBeGreaterThan(0);
      expect(endTime - startTime).toBeLessThan(1000); // 应在1秒内完成
    });

    test('复杂几何计算性能', () => {
      const startTime = Date.now();
      
      // 计算100个不同大小的几何图形
      for (let i = 1; i <= 100; i++) {
        calculatorMath.circleArea(i);
        calculatorMath.sphereVolume(i);
        calculatorMath.rectangleArea(i, i + 1);
        calculatorMath.cuboidVolume(i, i + 1, i + 2);
      }
      
      const endTime = Date.now();
      expect(endTime - startTime).toBeLessThan(100); // 应在100毫秒内完成
    });
  });

  describe('错误恢复测试', () => {
    test('配置文件缺失时的降级处理', async () => {
      // 模拟配置文件加载失败
      jest.spyOn(calculatorMath.configManager, 'getConfig').mockRejectedValue(new Error('配置文件不存在'));
      
      // 应该使用默认配置
      const constants = await calculatorMath.loadMathConstants();
      expect(constants.PI.value).toBeCloseTo(Math.PI, 10);
      expect(constants.E.value).toBeCloseTo(Math.E, 10);
    });

    test('无效输入的错误处理', () => {
      const invalidInputs = [null, undefined, '', 'abc', NaN, Infinity];
      
      invalidInputs.forEach(input => {
        expect(() => calculatorMath.convertBase(input, 10, 2)).toThrow();
        expect(() => calculatorMath.convertUnitSync(input, 'm', 'cm')).toThrow();
        expect(() => calculatorMath.calculatePercentage(input, 100)).toThrow();
      });
    });
  });

  describe('缓存机制测试', () => {
    test('计算结果缓存', () => {
      // 第一次计算
      const start1 = Date.now();
      const result1 = calculatorMath.factorial(20);
      const time1 = Date.now() - start1;
      
      // 第二次计算（应该使用缓存）
      const start2 = Date.now();
      const result2 = calculatorMath.factorial(20);
      const time2 = Date.now() - start2;
      
      expect(result1).toBe(result2);
      expect(time2).toBeLessThan(time1); // 缓存应该更快
    });

    test('单位转换缓存', () => {
      // 多次相同的单位转换
      const conversions = [];
      for (let i = 0; i < 100; i++) {
        conversions.push(calculatorMath.convertUnitSync(1, 'm', 'ft'));
      }
      
      // 所有结果应该相同
      const firstResult = conversions[0];
      conversions.forEach(result => {
        expect(result).toBe(firstResult);
      });
    });
  });

  describe('国际化支持测试', () => {
    test('不同地区的数字格式', () => {
      const number = 1234567.89;
      
      // 测试不同地区的数字格式化
      const usFormat = calculatorMath.formatNumber(number, 'en-US');
      const cnFormat = calculatorMath.formatNumber(number, 'zh-CN');
      const euFormat = calculatorMath.formatNumber(number, 'de-DE');
      
      expect(usFormat).toContain('1,234,567.89');
      expect(cnFormat).toContain('1,234,567.89');
      expect(euFormat).toContain('1.234.567,89');
    });

    test('不同单位制的支持', () => {
      // 公制和英制单位的转换
      const metricUnits = ['m', 'kg', 'l', 'celsius'];
      const imperialUnits = ['ft', 'lb', 'gallon', 'fahrenheit'];
      
      metricUnits.forEach((unit, index) => {
        const result = calculatorMath.convertUnitSync(1, unit, imperialUnits[index]);
        expect(result).toBeGreaterThan(0);
      });
    });
  });
});