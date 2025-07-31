/**
 * 公式解析器测试
 * 测试覆盖：数学表达式解析、变量替换、复杂公式嵌套、语法错误处理
 */

const FormulaParser = require('../../services/calculator-formula-parser');

describe('公式解析器测试', () => {
  let parser;

  beforeEach(() => {
    parser = new FormulaParser();
  });

  describe('基础数学表达式解析测试', () => {
    
    test('简单算术运算', () => {
      // 加法
      expect(parser.parse('1 + 2')).toBe(3);
      expect(parser.parse('10 + 20')).toBe(30);
      expect(parser.parse('0.1 + 0.2')).toBeCloseTo(0.3);
      expect(parser.parse('-5 + 3')).toBe(-2);
      
      // 减法
      expect(parser.parse('5 - 3')).toBe(2);
      expect(parser.parse('10 - 20')).toBe(-10);
      expect(parser.parse('0.5 - 0.2')).toBeCloseTo(0.3);
      expect(parser.parse('-5 - 3')).toBe(-8);
      
      // 乘法
      expect(parser.parse('3 * 4')).toBe(12);
      expect(parser.parse('0.5 * 0.4')).toBeCloseTo(0.2);
      expect(parser.parse('-3 * 4')).toBe(-12);
      expect(parser.parse('-3 * -4')).toBe(12);
      
      // 除法
      expect(parser.parse('8 / 2')).toBe(4);
      expect(parser.parse('1 / 3')).toBeCloseTo(0.3333333333333333);
      expect(parser.parse('-8 / 2')).toBe(-4);
      expect(parser.parse('-8 / -2')).toBe(4);
      
      // 幂运算
      expect(parser.parse('2 ^ 3')).toBe(8);
      expect(parser.parse('5 ^ 2')).toBe(25);
      expect(parser.parse('2 ^ 0')).toBe(1);
      expect(parser.parse('4 ^ 0.5')).toBe(2);
    });

    test('运算符优先级', () => {
      // 乘除优先于加减
      expect(parser.parse('2 + 3 * 4')).toBe(14);
      expect(parser.parse('2 * 3 + 4')).toBe(10);
      expect(parser.parse('10 - 6 / 2')).toBe(7);
      expect(parser.parse('10 / 2 - 3')).toBe(2);
      
      // 幂运算优先于乘除
      expect(parser.parse('2 * 3 ^ 2')).toBe(18);
      expect(parser.parse('2 ^ 3 * 4')).toBe(32);
      expect(parser.parse('8 / 2 ^ 2')).toBe(2);
      
      // 括号改变优先级
      expect(parser.parse('(2 + 3) * 4')).toBe(20);
      expect(parser.parse('2 * (3 + 4)')).toBe(14);
      expect(parser.parse('(10 - 6) / 2')).toBe(2);
      expect(parser.parse('2 ^ (3 + 1)')).toBe(16);
    });

    test('括号嵌套', () => {
      // 简单嵌套
      expect(parser.parse('((2 + 3) * 4)')).toBe(20);
      expect(parser.parse('(2 * (3 + 4))')).toBe(14);
      
      // 复杂嵌套
      expect(parser.parse('((2 + 3) * (4 - 1))')).toBe(15);
      expect(parser.parse('(2 + (3 * (4 + 5)))')).toBe(29);
      expect(parser.parse('((10 / (2 + 3)) * 4)')).toBe(8);
      
      // 多层嵌套
      expect(parser.parse('(((2 + 3) * 4) - 5)')).toBe(15);
      expect(parser.parse('(2 * ((3 + 4) * (5 - 2)))')).toBe(42);
    });

    test('数学函数', () => {
      // 基础函数
      expect(parser.parse('abs(-5)')).toBe(5);
      expect(parser.parse('abs(5)')).toBe(5);
      expect(parser.parse('sqrt(16)')).toBe(4);
      expect(parser.parse('sqrt(2)')).toBeCloseTo(1.4142135623730951);
      
      // 三角函数
      expect(parser.parse('sin(0)')).toBe(0);
      expect(parser.parse('cos(0)')).toBe(1);
      expect(parser.parse('tan(0)')).toBe(0);
      expect(parser.parse('sin(PI/2)')).toBeCloseTo(1);
      
      // 对数函数
      expect(parser.parse('log(E)')).toBeCloseTo(1);
      expect(parser.parse('log10(100)')).toBe(2);
      expect(parser.parse('log2(8)')).toBe(3);
      
      // 取整函数
      expect(parser.parse('floor(4.7)')).toBe(4);
      expect(parser.parse('ceil(4.3)')).toBe(5);
      expect(parser.parse('round(4.5)')).toBe(5);
      expect(parser.parse('round(4.4)')).toBe(4);
      
      // 最值函数
      expect(parser.parse('max(3, 7, 2)')).toBe(7);
      expect(parser.parse('min(3, 7, 2)')).toBe(2);
    });

    test('数学常数', () => {
      expect(parser.parse('PI')).toBeCloseTo(Math.PI);
      expect(parser.parse('E')).toBeCloseTo(Math.E);
      expect(parser.parse('PI * 2')).toBeCloseTo(Math.PI * 2);
      expect(parser.parse('E ^ 2')).toBeCloseTo(Math.E * Math.E);
    });
  });

  describe('变量替换和计算测试', () => {
    
    test('简单变量替换', () => {
      const variables = { x: 5, y: 3 };
      
      expect(parser.parse('x + y', variables)).toBe(8);
      expect(parser.parse('x - y', variables)).toBe(2);
      expect(parser.parse('x * y', variables)).toBe(15);
      expect(parser.parse('x / y', variables)).toBeCloseTo(1.6666666666666667);
      expect(parser.parse('x ^ y', variables)).toBe(125);
    });

    test('复杂变量表达式', () => {
      const variables = { a: 2, b: 3, c: 4 };
      
      expect(parser.parse('a + b * c', variables)).toBe(14);
      expect(parser.parse('(a + b) * c', variables)).toBe(20);
      expect(parser.parse('a ^ b + c', variables)).toBe(12);
      expect(parser.parse('sqrt(a ^ 2 + b ^ 2)', variables)).toBeCloseTo(3.605551275463989);
    });

    test('变量与函数结合', () => {
      const variables = { x: 4, y: -3, z: 16 };
      
      expect(parser.parse('abs(y)', variables)).toBe(3);
      expect(parser.parse('sqrt(z)', variables)).toBe(4);
      expect(parser.parse('max(x, abs(y))', variables)).toBe(4);
      expect(parser.parse('min(x, abs(y))', variables)).toBe(3);
      expect(parser.parse('round(x / abs(y))', variables)).toBe(1);
    });

    test('嵌套变量计算', () => {
      const variables = { 
        principal: 10000, 
        rate: 0.05, 
        time: 10,
        compoundFreq: 12
      };
      
      // 复利公式: A = P(1 + r/n)^(nt)
      const formula = 'principal * (1 + rate / compoundFreq) ^ (compoundFreq * time)';
      const result = parser.parse(formula, variables);
      expect(result).toBeCloseTo(16470.09);
    });

    test('变量名大小写敏感', () => {
      const variables = { X: 5, x: 3 };
      
      expect(parser.parse('X + x', variables)).toBe(8);
      expect(parser.parse('X - x', variables)).toBe(2);
    });

    test('未定义变量处理', () => {
      const variables = { x: 5 };
      
      // 未定义变量应该抛出错误
      expect(() => parser.parse('x + y', variables)).toThrow('Undefined variable: y');
      expect(() => parser.parse('z * 2', variables)).toThrow('Undefined variable: z');
    });

    test('变量值类型转换', () => {
      const variables = { 
        a: '5',      // 字符串数字
        b: true,     // 布尔值
        c: null,     // null值
        d: undefined // undefined值
      };
      
      expect(parser.parse('a + 3', variables)).toBe(8);
      expect(parser.parse('b + 1', variables)).toBe(2); // true转为1
      expect(() => parser.parse('c + 1', variables)).toThrow('Invalid variable value: c');
      expect(() => parser.parse('d + 1', variables)).toThrow('Invalid variable value: d');
    });
  });

  describe('复杂公式嵌套测试', () => {
    
    test('金融计算公式', () => {
      // 复利计算公式
      const compoundVariables = { P: 1000, r: 0.05, n: 12, t: 10 };
      const compoundFormula = 'P * (1 + r / n) ^ (n * t)';
      expect(parser.parse(compoundFormula, compoundVariables)).toBeCloseTo(1647.01);
      
      // 月供计算公式
      const paymentVariables = { P: 100000, r: 0.05, n: 12, t: 10 };
      const paymentFormula = '(P * (r / n) * (1 + r / n) ^ (n * t)) / ((1 + r / n) ^ (n * t) - 1)';
      expect(parser.parse(paymentFormula, paymentVariables)).toBeCloseTo(1060.66);
    });

    test('税务计算公式', () => {
      // 个人所得税计算（简化版）
      const taxVariables = { 
        income: 10000, 
        deduction: 5000, 
        rate1: 0.03, 
        rate2: 0.1, 
        threshold1: 3000 
      };
      
      // 分段计算公式
      const taxableIncome = parser.parse('income - deduction', taxVariables);
      expect(taxableIncome).toBe(5000);
      
      // 第一档税额
      const tax1 = parser.parse('min(taxableIncome, threshold1) * rate1', 
        { ...taxVariables, taxableIncome });
      expect(tax1).toBe(90);
      
      // 第二档税额
      const tax2 = parser.parse('max(0, taxableIncome - threshold1) * rate2', 
        { ...taxVariables, taxableIncome });
      expect(tax2).toBe(200);
    });

    test('几何计算公式', () => {
      // 圆的面积和周长
      const circleVariables = { r: 5 };
      expect(parser.parse('PI * r ^ 2', circleVariables)).toBeCloseTo(78.53981633974483);
      expect(parser.parse('2 * PI * r', circleVariables)).toBeCloseTo(31.41592653589793);
      
      // 三角形面积（海伦公式）
      const triangleVariables = { a: 3, b: 4, c: 5 };
      const s = parser.parse('(a + b + c) / 2', triangleVariables);
      const area = parser.parse('sqrt(s * (s - a) * (s - b) * (s - c))', 
        { ...triangleVariables, s });
      expect(area).toBe(6);
    });

    test('统计计算公式', () => {
      // 标准差计算（简化版，假设已有平均值）
      const statsVariables = { 
        x1: 1, x2: 2, x3: 3, x4: 4, x5: 5, 
        mean: 3, n: 5 
      };
      
      // 方差计算
      const variance = parser.parse(
        '((x1 - mean)^2 + (x2 - mean)^2 + (x3 - mean)^2 + (x4 - mean)^2 + (x5 - mean)^2) / (n - 1)',
        statsVariables
      );
      expect(variance).toBe(2.5);
      
      // 标准差
      const stdDev = parser.parse('sqrt(variance)', { variance });
      expect(stdDev).toBeCloseTo(1.5811388300841898);
    });

    test('条件表达式模拟', () => {
      // 使用max/min函数模拟条件表达式
      const variables = { x: 10, threshold: 5 };
      
      // 模拟 x > threshold ? x : 0
      expect(parser.parse('max(0, x - threshold) + min(x, threshold)', variables)).toBe(10);
      
      // 模拟分段函数
      const variables2 = { income: 8000, base: 5000, rate1: 0.03, rate2: 0.1 };
      const tax = parser.parse(
        'min(income, base) * 0 + max(0, min(income - base, 3000)) * rate1 + max(0, income - base - 3000) * rate2',
        variables2
      );
      expect(tax).toBe(90); // (8000-5000) = 3000, 3000 * 0.03 = 90
    });
  });

  describe('公式语法错误处理测试', () => {
    
    test('括号不匹配', () => {
      expect(() => parser.parse('(2 + 3')).toThrow('Mismatched parentheses');
      expect(() => parser.parse('2 + 3)')).toThrow('Mismatched parentheses');
      expect(() => parser.parse('((2 + 3)')).toThrow('Mismatched parentheses');
      expect(() => parser.parse('(2 + 3))')).toThrow('Mismatched parentheses');
    });

    test('无效运算符', () => {
      expect(() => parser.parse('2 ++ 3')).toThrow('Invalid operator: ++');
      expect(() => parser.parse('2 & 3')).toThrow('Invalid operator: &');
      expect(() => parser.parse('2 | 3')).toThrow('Invalid operator: |');
      expect(() => parser.parse('2 % 3')).toThrow('Invalid operator: %');
    });

    test('无效函数名', () => {
      expect(() => parser.parse('invalidFunc(5)')).toThrow('Unknown function: invalidFunc');
      expect(() => parser.parse('sine(0)')).toThrow('Unknown function: sine'); // 应该是sin
      expect(() => parser.parse('logarithm(10)')).toThrow('Unknown function: logarithm'); // 应该是log
    });

    test('函数参数错误', () => {
      expect(() => parser.parse('sqrt()')).toThrow('Function sqrt requires 1 argument(s)');
      expect(() => parser.parse('sqrt(4, 5)')).toThrow('Function sqrt requires 1 argument(s)');
      expect(() => parser.parse('max()')).toThrow('Function max requires at least 1 argument(s)');
      expect(() => parser.parse('sin(1, 2)')).toThrow('Function sin requires 1 argument(s)');
    });

    test('除零错误', () => {
      expect(() => parser.parse('5 / 0')).toThrow('Division by zero');
      expect(() => parser.parse('10 / (2 - 2)')).toThrow('Division by zero');
      
      const variables = { x: 0 };
      expect(() => parser.parse('5 / x', variables)).toThrow('Division by zero');
    });

    test('数学域错误', () => {
      expect(() => parser.parse('sqrt(-1)')).toThrow('Math domain error: sqrt of negative number');
      expect(() => parser.parse('log(-1)')).toThrow('Math domain error: log of negative number');
      expect(() => parser.parse('log(0)')).toThrow('Math domain error: log of zero');
      
      const variables = { x: -4 };
      expect(() => parser.parse('sqrt(x)', variables)).toThrow('Math domain error: sqrt of negative number');
    });

    test('空表达式', () => {
      expect(() => parser.parse('')).toThrow('Empty expression');
      expect(() => parser.parse('   ')).toThrow('Empty expression');
      expect(() => parser.parse('\t\n')).toThrow('Empty expression');
    });

    test('无效字符', () => {
      expect(() => parser.parse('2 + 3$')).toThrow('Invalid character: $');
      expect(() => parser.parse('2 @ 3')).toThrow('Invalid character: @');
      expect(() => parser.parse('2 + 3#')).toThrow('Invalid character: #');
    });

    test('语法错误', () => {
      expect(() => parser.parse('2 +')).toThrow('Unexpected end of expression');
      expect(() => parser.parse('+ 2')).toThrow('Unexpected operator at start');
      expect(() => parser.parse('2 + + 3')).toThrow('Consecutive operators');
      expect(() => parser.parse('2 3')).toThrow('Missing operator between numbers');
    });

    test('数值溢出', () => {
      // 测试极大数值
      const largeNumber = '9'.repeat(1000);
      expect(() => parser.parse(largeNumber)).toThrow('Number too large');
      
      // 测试结果溢出
      expect(() => parser.parse('999 ^ 999')).toThrow('Result overflow');
    });
  });

  describe('边界情况和特殊值测试', () => {
    
    test('特殊数值处理', () => {
      // 零值
      expect(parser.parse('0')).toBe(0);
      expect(parser.parse('0 + 0')).toBe(0);
      expect(parser.parse('0 * 100')).toBe(0);
      
      // 负零
      expect(parser.parse('-0')).toBe(-0);
      expect(Object.is(parser.parse('-0'), -0)).toBe(true);
      
      // 无穷大
      expect(() => parser.parse('1 / 0')).toThrow('Division by zero');
      
      // 非常小的数
      const smallNumber = Number.MIN_VALUE;
      const variables = { small: smallNumber };
      expect(parser.parse('small * 2', variables)).toBe(smallNumber * 2);
    });

    test('精度处理', () => {
      // 浮点数精度问题
      expect(parser.parse('0.1 + 0.2')).toBeCloseTo(0.3);
      expect(parser.parse('0.3 - 0.1')).toBeCloseTo(0.2);
      expect(parser.parse('0.1 * 0.2')).toBeCloseTo(0.02);
      
      // 大数精度
      const largeInt = Number.MAX_SAFE_INTEGER;
      const variables = { large: largeInt };
      expect(parser.parse('large + 1', variables)).toBe(largeInt + 1);
    });

    test('复杂嵌套边界', () => {
      // 深度嵌套括号
      const deepNested = '('.repeat(100) + '1' + ')'.repeat(100);
      expect(parser.parse(deepNested)).toBe(1);
      
      // 长表达式
      const longExpr = Array(100).fill('1').join(' + ');
      expect(parser.parse(longExpr)).toBe(100);
    });

    test('变量名边界情况', () => {
      // 长变量名
      const longVarName = 'a'.repeat(100);
      const variables = { [longVarName]: 42 };
      expect(parser.parse(longVarName, variables)).toBe(42);
      
      // 特殊字符变量名
      const specialVars = { 
        '_var': 1, 
        'var_1': 2, 
        'VAR': 3,
        'π': Math.PI // Unicode字符
      };
      expect(parser.parse('_var + var_1 + VAR', specialVars)).toBe(6);
      expect(parser.parse('π * 2', specialVars)).toBeCloseTo(Math.PI * 2);
    });
  });

  describe('性能测试', () => {
    
    test('简单表达式性能', () => {
      const startTime = Date.now();
      
      // 解析1000次简单表达式
      for (let i = 0; i < 1000; i++) {
        parser.parse('2 + 3 * 4');
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 应该在合理时间内完成（比如100ms）
      expect(duration).toBeLessThan(100);
    });

    test('复杂表达式性能', () => {
      const startTime = Date.now();
      const variables = { a: 1, b: 2, c: 3, d: 4, e: 5 };
      
      // 解析100次复杂表达式
      for (let i = 0; i < 100; i++) {
        parser.parse('sqrt((a + b) ^ 2 + (c - d) ^ 2) + sin(PI * e / 180)', variables);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 应该在合理时间内完成（比如200ms）
      expect(duration).toBeLessThan(200);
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
      
      // 解析10次
      for (let i = 0; i < 10; i++) {
        parser.parse(expression, variables);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 应该在合理时间内完成（比如100ms）
      expect(duration).toBeLessThan(100);
    });
  });
});