/**
 * 数学工具计算器单元测试
 * 测试进制转换、单位转换、百分比计算、科学计算、几何计算、数列计算、概率统计等功能
 */

const CalculatorMath = require('../../services/calculator-math');

describe('数学工具计算器', () => {
  let calculatorMath;

  beforeEach(() => {
    calculatorMath = new CalculatorMath();
  });

  describe('进制转换器', () => {
    test('十进制转二进制', () => {
      expect(calculatorMath.convertBase(10, 10, 2)).toBe('1010');
      expect(calculatorMath.convertBase(255, 10, 2)).toBe('11111111');
      expect(calculatorMath.convertBase(0, 10, 2)).toBe('0');
      expect(calculatorMath.convertBase(1, 10, 2)).toBe('1');
    });

    test('二进制转十进制', () => {
      expect(calculatorMath.convertBase('1010', 2, 10)).toBe('10');
      expect(calculatorMath.convertBase('11111111', 2, 10)).toBe('255');
      expect(calculatorMath.convertBase('0', 2, 10)).toBe('0');
    });

    test('十六进制转换', () => {
      expect(calculatorMath.convertBase('A', 16, 10)).toBe('10');
      expect(calculatorMath.convertBase('FF', 16, 10)).toBe('255');
      expect(calculatorMath.convertBase(10, 10, 16)).toBe('A');
    });

    test('无效输入处理', () => {
      expect(() => calculatorMath.convertBase('G', 16, 10)).toThrow('无效的输入值');
      expect(() => calculatorMath.convertBase('2', 2, 10)).toThrow('无效的输入值');
      expect(() => calculatorMath.convertBase(10, 1, 10)).toThrow('进制必须在2-36之间');
    });
  });

  describe('单位转换器', () => {
    test('长度转换', () => {
      expect(calculatorMath.convertUnitSync(1000, 'mm', 'm')).toBe(1);
      expect(calculatorMath.convertUnitSync(1, 'm', 'cm')).toBe(100);
      expect(calculatorMath.convertUnitSync(1, 'km', 'm')).toBe(1000);
    });

    test('重量转换', () => {
      expect(calculatorMath.convertUnitSync(1000, 'g', 'kg')).toBe(1);
      expect(calculatorMath.convertUnitSync(1, 'kg', 'g')).toBe(1000);
    });

    test('温度转换', () => {
      expect(calculatorMath.convertUnitSync(0, 'celsius', 'fahrenheit')).toBe(32);
      expect(calculatorMath.convertUnitSync(100, 'celsius', 'fahrenheit')).toBe(212);
      expect(calculatorMath.convertUnitSync(32, 'fahrenheit', 'celsius')).toBe(0);
    });
  });

  describe('百分比计算器', () => {
    test('基础百分比计算', () => {
      expect(calculatorMath.calculatePercentage(25, 100)).toBe(25);
      expect(calculatorMath.calculatePercentage(50, 200)).toBe(25);
    });

    test('增长率计算', () => {
      expect(calculatorMath.calculateGrowthRate(100, 120)).toBe(20);
      expect(calculatorMath.calculateGrowthRate(50, 75)).toBe(50);
      expect(calculatorMath.calculateGrowthRate(200, 150)).toBe(-25);
    });

    test('折扣计算', () => {
      expect(calculatorMath.calculateDiscountPrice(100, 20)).toBe(80);
      expect(calculatorMath.calculateDiscountRate(100, 80)).toBe(20);
    });
  });

  describe('科学计算器', () => {
    test('基础运算', () => {
      expect(calculatorMath.add(2, 3)).toBe(5);
      expect(calculatorMath.subtract(5, 3)).toBe(2);
      expect(calculatorMath.multiply(4, 3)).toBe(12);
      expect(calculatorMath.divide(12, 3)).toBe(4);
      expect(calculatorMath.power(2, 3)).toBe(8);
      expect(calculatorMath.sqrt(4)).toBe(2);
      expect(calculatorMath.factorial(5)).toBe(120);
    });

    test('三角函数', () => {
      expect(calculatorMath.sin(0)).toBeCloseTo(0, 10);
      expect(calculatorMath.cos(0)).toBeCloseTo(1, 10);
      expect(calculatorMath.tan(0)).toBeCloseTo(0, 10);
    });

    test('对数函数', () => {
      expect(calculatorMath.ln(1)).toBeCloseTo(0, 10);
      expect(calculatorMath.log10(10)).toBeCloseTo(1, 10);
      expect(calculatorMath.log2(8)).toBeCloseTo(3, 10);
    });
  });

  describe('几何计算器', () => {
    test('圆形计算', () => {
      expect(calculatorMath.circleArea(1)).toBeCloseTo(Math.PI, 10);
      expect(calculatorMath.circlePerimeter(1)).toBeCloseTo(2 * Math.PI, 10);
    });

    test('矩形计算', () => {
      expect(calculatorMath.rectangleArea(3, 4)).toBe(12);
      expect(calculatorMath.rectanglePerimeter(3, 4)).toBe(14);
    });

    test('立体图形', () => {
      expect(calculatorMath.sphereVolume(1)).toBeCloseTo(4 * Math.PI / 3, 10);
      expect(calculatorMath.cubeVolume(2)).toBe(8);
    });
  });

  describe('数列计算器', () => {
    test('等差数列', () => {
      expect(calculatorMath.arithmeticSequenceTerm(2, 3, 5)).toBe(14);
      expect(calculatorMath.arithmeticSequenceSum(2, 3, 5)).toBe(40);
    });

    test('等比数列', () => {
      expect(calculatorMath.geometricSequenceTerm(2, 3, 4)).toBe(54);
      expect(calculatorMath.geometricSequenceSum(2, 3, 4)).toBe(80);
    });

    test('斐波那契数列', () => {
      expect(calculatorMath.fibonacciTerm(1)).toBe(1);
      expect(calculatorMath.fibonacciTerm(10)).toBe(55);
    });
  });

  describe('概率统计计算器', () => {
    test('排列组合', () => {
      expect(calculatorMath.permutation(5, 3)).toBe(60);
      expect(calculatorMath.combination(5, 3)).toBe(10);
    });

    test('统计函数', () => {
      expect(calculatorMath.mean([1, 2, 3, 4, 5])).toBe(3);
      expect(calculatorMath.median([1, 2, 3, 4, 5])).toBe(3);
      expect(calculatorMath.standardDeviation([1, 2, 3, 4, 5])).toBeCloseTo(1.58, 2);
    });

    test('概率分布', () => {
      expect(calculatorMath.binomialProbability(10, 3, 0.5)).toBeCloseTo(0.1172, 4);
      expect(calculatorMath.poissonProbability(3, 2)).toBeCloseTo(0.1804, 4);
    });
  });
});