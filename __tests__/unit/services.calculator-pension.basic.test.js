const CalculatorPension = require('../../services/calculator-pension');

describe('CalculatorPension Basic Tests', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorPension();
  });

  describe('基础养老金计算测试', () => {
    test('应该正确计算基础养老金', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateBasicPension(params);
      
      // 基础养老金 = (退休时上年度在岗职工月平均工资 + 本人指数化月平均缴费工资) ÷ 2 × 缴费年限 × 1%
      // = (10000 + 8000) ÷ 2 × 30 × 1% = 2700
      expect(result.basicPension).toBe(2700);
      expect(result.formula).toContain('基础养老金计算公式');
    });

    test('应该处理缴费年限不足15年的情况', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 10,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateBasicPension(params);
      
      expect(result.basicPension).toBe(0);
      expect(result.warning).toContain('缴费年限不足15年');
    });
  });

  describe('个人账户养老金计算测试', () => {
    test('应该正确计算个人账户养老金', () => {
      const params = {
        retirementAge: 60,
        personalAccountBalance: 200000,
        region: 'beijing'
      };

      const result = calculator.calculatePersonalAccountPension(params);
      
      // 60岁退休计发月数为139个月
      // 个人账户养老金 = 200000 ÷ 139 ≈ 1438.85
      expect(result.personalAccountPension).toBeCloseTo(1438.85, 2);
      expect(result.calculationMonths).toBe(139);
    });

    test('应该根据不同退休年龄使用正确的计发月数', () => {
      const testCases = [
        { age: 50, months: 195 },
        { age: 55, months: 170 },
        { age: 60, months: 139 },
        { age: 65, months: 101 }
      ];

      testCases.forEach(testCase => {
        const params = {
          retirementAge: testCase.age,
          personalAccountBalance: 200000,
          region: 'beijing'
        };

        const result = calculator.calculatePersonalAccountPension(params);
        expect(result.calculationMonths).toBe(testCase.months);
      });
    });
  });

  describe('边界条件和错误处理测试', () => {
    test('应该处理无效的输入参数', () => {
      expect(() => {
        calculator.calculateTotalPension({});
      }).toThrow('必须指定地区');

      expect(() => {
        calculator.calculateBasicPension({
          retirementAge: -1,
          paymentYears: 30,
          region: 'beijing'
        });
      }).toThrow('退休年龄必须大于0');
    });

    test('应该处理不支持的地区', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        region: 'unknown'
      };

      expect(() => {
        calculator.calculateTotalPension(params);
      }).toThrow('不支持的地区');
    });
  });
});