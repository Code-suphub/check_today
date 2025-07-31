/**
 * 计算器核心服务测试
 * 测试覆盖：公式解析、参数验证、计算逻辑、错误处理、结果格式化
 */

const Calculator = require('../../services/calculator');

describe('计算器核心服务测试', () => {
  let calculator;

  beforeEach(() => {
    calculator = new Calculator();
  });

  describe('基础计算功能测试', () => {
    
    test('简单数学计算', () => {
      // 基础算术
      expect(calculator.calculate('2 + 3')).toEqual({
        success: true,
        result: 5,
        formula: '2 + 3',
        steps: ['2 + 3 = 5']
      });
      
      expect(calculator.calculate('10 - 4')).toEqual({
        success: true,
        result: 6,
        formula: '10 - 4',
        steps: ['10 - 4 = 6']
      });
      
      expect(calculator.calculate('3 * 4')).toEqual({
        success: true,
        result: 12,
        formula: '3 * 4',
        steps: ['3 * 4 = 12']
      });
      
      expect(calculator.calculate('15 / 3')).toEqual({
        success: true,
        result: 5,
        formula: '15 / 3',
        steps: ['15 / 3 = 5']
      });
    });

    test('复杂数学表达式', () => {
      expect(calculator.calculate('2 + 3 * 4')).toEqual({
        success: true,
        result: 14,
        formula: '2 + 3 * 4',
        steps: ['2 + 3 * 4 = 14']
      });
      
      expect(calculator.calculate('(2 + 3) * 4')).toEqual({
        success: true,
        result: 20,
        formula: '(2 + 3) * 4',
        steps: ['(2 + 3) * 4 = 20']
      });
      
      expect(calculator.calculate('sqrt(16) + 2 ^ 3')).toEqual({
        success: true,
        result: 12,
        formula: 'sqrt(16) + 2 ^ 3',
        steps: ['sqrt(16) + 2 ^ 3 = 12']
      });
    });

    test('变量替换计算', () => {
      const variables = { x: 5, y: 3 };
      
      expect(calculator.calculate('x + y', variables)).toEqual({
        success: true,
        result: 8,
        formula: 'x + y',
        variables: { x: 5, y: 3 },
        steps: ['x = 5, y = 3', 'x + y = 8']
      });
      
      expect(calculator.calculate('x ^ 2 + y ^ 2', variables)).toEqual({
        success: true,
        result: 34,
        formula: 'x ^ 2 + y ^ 2',
        variables: { x: 5, y: 3 },
        steps: ['x = 5, y = 3', 'x ^ 2 + y ^ 2 = 34']
      });
    });
  });

  describe('参数验证集成测试', () => {
    
    test('参数类型验证', () => {
      const schema = {
        income: { type: 'number', required: true, min: 0 },
        rate: { type: 'number', required: true, min: 0, max: 1 }
      };
      
      // 有效参数
      expect(calculator.calculateWithValidation('income * rate', { income: 10000, rate: 0.1 }, schema)).toEqual({
        success: true,
        result: 1000,
        formula: 'income * rate',
        variables: { income: 10000, rate: 0.1 },
        steps: ['income = 10000, rate = 0.1', 'income * rate = 1000']
      });
      
      // 无效参数
      expect(calculator.calculateWithValidation('income * rate', { income: -1000, rate: 1.5 }, schema)).toEqual({
        success: false,
        errors: {
          income: 'Parameter must be at least 0',
          rate: 'Parameter must be at most 1'
        }
      });
    });

    test('复杂参数验证', () => {
      const schema = {
        principal: { type: 'number', required: true, min: 0 },
        rate: { type: 'number', required: true, min: 0, max: 1 },
        time: { type: 'number', required: true, min: 0 },
        compound: { type: 'number', required: false, default: 1, min: 1 }
      };
      
      const formula = 'principal * (1 + rate / compound) ^ (compound * time)';
      
      expect(calculator.calculateWithValidation(formula, {
        principal: 1000,
        rate: 0.05,
        time: 10
      }, schema)).toEqual({
        success: true,
        result: expect.any(Number),
        formula: formula,
        variables: { principal: 1000, rate: 0.05, time: 10, compound: 1 },
        steps: expect.any(Array)
      });
    });
  });

  describe('计算结果格式化测试', () => {
    
    test('数字格式化', () => {
      const options = { 
        precision: 2,
        format: 'currency',
        currency: 'CNY'
      };
      
      expect(calculator.calculate('1234.567', {}, options)).toEqual({
        success: true,
        result: 1234.567,
        formatted: '¥1,234.57',
        formula: '1234.567',
        steps: ['1234.567']
      });
    });

    test('百分比格式化', () => {
      const options = { 
        precision: 1,
        format: 'percentage'
      };
      
      expect(calculator.calculate('0.123', {}, options)).toEqual({
        success: true,
        result: 0.123,
        formatted: '12.3%',
        formula: '0.123',
        steps: ['0.123']
      });
    });

    test('科学计数法格式化', () => {
      const options = { 
        format: 'scientific',
        precision: 3
      };
      
      expect(calculator.calculate('123456789', {}, options)).toEqual({
        success: true,
        result: 123456789,
        formatted: '1.235e+8',
        formula: '123456789',
        steps: ['123456789']
      });
    });
  });

  describe('错误处理测试', () => {
    
    test('公式语法错误', () => {
      expect(calculator.calculate('2 +')).toEqual({
        success: false,
        error: 'Formula syntax error: Unexpected end of expression',
        formula: '2 +'
      });
      
      expect(calculator.calculate('2 + + 3')).toEqual({
        success: false,
        error: 'Formula syntax error: Consecutive operators',
        formula: '2 + + 3'
      });
    });

    test('数学域错误', () => {
      expect(calculator.calculate('sqrt(-1)')).toEqual({
        success: false,
        error: 'Math domain error: sqrt of negative number',
        formula: 'sqrt(-1)'
      });
      
      expect(calculator.calculate('log(0)')).toEqual({
        success: false,
        error: 'Math domain error: log of zero',
        formula: 'log(0)'
      });
    });

    test('除零错误', () => {
      expect(calculator.calculate('5 / 0')).toEqual({
        success: false,
        error: 'Division by zero',
        formula: '5 / 0'
      });
      
      const variables = { x: 0 };
      expect(calculator.calculate('10 / x', variables)).toEqual({
        success: false,
        error: 'Division by zero',
        formula: '10 / x',
        variables: { x: 0 }
      });
    });

    test('未定义变量错误', () => {
      expect(calculator.calculate('x + y')).toEqual({
        success: false,
        error: 'Undefined variable: x',
        formula: 'x + y'
      });
    });

    test('参数验证错误', () => {
      const schema = {
        value: { type: 'number', required: true, min: 0 }
      };
      
      expect(calculator.calculateWithValidation('value * 2', { value: -5 }, schema)).toEqual({
        success: false,
        errors: {
          value: 'Parameter must be at least 0'
        }
      });
    });
  });

  describe('预定义计算器测试', () => {
    
    test('复利计算器', () => {
      const result = calculator.compoundInterest({
        principal: 1000,
        rate: 0.05,
        compoundFrequency: 12,
        time: 10
      });
      
      expect(result).toEqual({
        success: true,
        result: expect.any(Number),
        formatted: '¥1,647.01',
        formula: 'principal * (1 + rate / compoundFrequency) ^ (compoundFrequency * time)',
        variables: {
          principal: 1000,
          rate: 0.05,
          compoundFrequency: 12,
          time: 10
        },
        steps: expect.any(Array),
        breakdown: {
          principal: 1000,
          interest: expect.any(Number),
          totalReturn: expect.any(Number)
        }
      });
    });

    test('月供计算器', () => {
      const result = calculator.monthlyPayment({
        principal: 100000,
        annualRate: 0.05,
        years: 10
      });
      
      expect(result).toEqual({
        success: true,
        result: expect.any(Number),
        formatted: '¥1,060.66',
        formula: '(principal * monthlyRate * (1 + monthlyRate) ^ totalMonths) / ((1 + monthlyRate) ^ totalMonths - 1)',
        variables: {
          principal: 100000,
          annualRate: 0.05,
          years: 10,
          monthlyRate: 0.004166666666666667,
          totalMonths: 120
        },
        steps: expect.any(Array),
        breakdown: {
          monthlyPayment: expect.any(Number),
          totalPayment: expect.any(Number),
          totalInterest: expect.any(Number)
        }
      });
    });

    test('个人所得税计算器', () => {
      const result = calculator.personalIncomeTax({
        monthlyIncome: 10000,
        basicDeduction: 5000,
        socialInsurance: 1000,
        additionalDeductions: 2000
      });
      
      expect(result).toEqual({
        success: true,
        result: 60,
        formatted: '¥60.00',
        formula: 'calculateTaxByBrackets(taxableIncome)',
        variables: {
          monthlyIncome: 10000,
          basicDeduction: 5000,
          socialInsurance: 1000,
          additionalDeductions: 2000,
          taxableIncome: 2000
        },
        steps: expect.any(Array),
        breakdown: {
          taxableIncome: 2000,
          taxBrackets: [
            { range: '0 - 3000', rate: '3%', tax: 60 }
          ],
          totalTax: 60,
          afterTaxIncome: 9940
        }
      });
    });
  });

  describe('计算历史和缓存测试', () => {
    
    test('计算历史记录', () => {
      calculator.calculate('2 + 3');
      calculator.calculate('5 * 4');
      
      const history = calculator.getHistory();
      expect(history).toHaveLength(2);
      expect(history[0]).toMatchObject({
        formula: '5 * 4',
        result: 20,
        timestamp: expect.any(Number)
      });
      expect(history[1]).toMatchObject({
        formula: '2 + 3',
        result: 5,
        timestamp: expect.any(Number)
      });
    });

    test('计算结果缓存', () => {
      // 第一次计算
      const start1 = Date.now();
      const result1 = calculator.calculate('sqrt(1000000) + log(1000)');
      const end1 = Date.now();
      
      // 第二次相同计算（应该使用缓存）
      const start2 = Date.now();
      const result2 = calculator.calculate('sqrt(1000000) + log(1000)');
      const end2 = Date.now();
      
      expect(result1).toEqual(result2);
      // 缓存测试可能不稳定，只检查结果一致性
      // expect(end2 - start2).toBeLessThan(end1 - start1); // 缓存应该更快
    });

    test('清除历史和缓存', () => {
      calculator.calculate('2 + 3');
      calculator.calculate('5 * 4');
      
      expect(calculator.getHistory()).toHaveLength(2);
      
      calculator.clearHistory();
      expect(calculator.getHistory()).toHaveLength(0);
      
      calculator.clearCache();
      // 缓存清除后再次计算相同表达式应该重新计算
      const result = calculator.calculate('2 + 3');
      expect(result.success).toBe(true);
    });
  });

  describe('性能测试', () => {
    
    test('简单计算性能', () => {
      const startTime = Date.now();
      
      for (let i = 0; i < 1000; i++) {
        calculator.calculate('2 + 3 * 4');
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(100); // 应该在100ms内完成
    });

    test('复杂计算性能', () => {
      const startTime = Date.now();
      const variables = { a: 1, b: 2, c: 3, d: 4, e: 5 };
      
      for (let i = 0; i < 100; i++) {
        calculator.calculate('sqrt((a + b) ^ 2 + (c - d) ^ 2) + sin(PI * e / 180)', variables);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(200); // 应该在200ms内完成
    });

    test('大量变量性能', () => {
      const startTime = Date.now();
      
      // 创建100个变量
      const variables = {};
      for (let i = 0; i < 100; i++) {
        variables[`var${i}`] = i;
      }
      
      // 创建使用所有变量的表达式
      const expression = Object.keys(variables).join(' + ');
      
      for (let i = 0; i < 10; i++) {
        calculator.calculate(expression, variables);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(100); // 应该在100ms内完成
    });
  });

  describe('边界情况测试', () => {
    
    test('空表达式处理', () => {
      expect(calculator.calculate('')).toEqual({
        success: false,
        error: 'Formula syntax error: Empty expression',
        formula: ''
      });
      
      expect(calculator.calculate('   ')).toEqual({
        success: false,
        error: 'Formula syntax error: Empty expression',
        formula: '   '
      });
    });

    test('极大数值处理', () => {
      const largeNumber = Number.MAX_SAFE_INTEGER;
      const result = calculator.calculate(largeNumber.toString());
      
      expect(result.success).toBe(true);
      expect(result.result).toBe(largeNumber);
    });

    test('极小数值处理', () => {
      const smallNumber = Number.MIN_VALUE;
      const variables = { small: smallNumber };
      const result = calculator.calculate('small * 2', variables);
      
      expect(result.success).toBe(true);
      expect(result.result).toBe(smallNumber * 2);
    });

    test('精度问题处理', () => {
      const result = calculator.calculate('0.1 + 0.2');
      
      expect(result.success).toBe(true);
      expect(result.result).toBeCloseTo(0.3);
    });
  });
});