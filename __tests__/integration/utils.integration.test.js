/**
 * 工具函数集成测试
 * 测试工具函数组合使用场景
 */

const validator = require('../../utils/validator');
const formatter = require('../../utils/formatter');
const dateUtil = require('../../utils/date-util');
const mathUtil = require('../../utils/math-util');

describe('工具函数集成测试', () => {
  
  describe('数据验证和格式化组合', () => {
    
    test('金额验证和格式化', () => {
      const amount = '12345.67';
      
      // 验证金额
      expect(validator.isNumber(amount)).toBe(true);
      expect(validator.isInRange(amount, 0, 1000000)).toBe(true);
      
      // 格式化金额
      expect(formatter.formatThousands(amount)).toBe('12,345.67');
      expect(formatter.formatCurrency(amount, 'CNY')).toBe('¥12,345.67');
      expect(formatter.formatDecimals(amount, 2)).toBe('12345.67');
    });

    test('手机号验证和脱敏', () => {
      const phone = '13812345678';
      
      // 验证手机号
      expect(validator.isPhoneNumber(phone)).toBe(true);
      
      // 脱敏处理
      expect(formatter.maskSensitive(phone, 'phone')).toBe('138****5678');
    });

    test('邮箱验证和脱敏', () => {
      const email = 'test@example.com';
      
      // 验证邮箱
      expect(validator.isEmail(email)).toBe(true);
      
      // 脱敏处理
      expect(formatter.maskSensitive(email, 'email')).toBe('t***@example.com');
    });
  });

  describe('数学计算和格式化组合', () => {
    
    test('统计计算和格式化', () => {
      const data = [1000, 2000, 3000, 4000, 5000];
      
      // 统计计算
      const sum = mathUtil.sum(data);
      const average = mathUtil.average(data);
      const max = mathUtil.max(data);
      const min = mathUtil.min(data);
      
      expect(sum).toBe(15000);
      expect(average).toBe(3000);
      expect(max).toBe(5000);
      expect(min).toBe(1000);
      
      // 格式化结果
      expect(formatter.formatThousands(sum)).toBe('15,000');
      expect(formatter.formatCurrency(average, 'CNY')).toBe('¥3,000.00');
      expect(formatter.formatThousands(max)).toBe('5,000');
      expect(formatter.formatThousands(min)).toBe('1,000');
    });

    test('复利计算和格式化', () => {
      const principal = 100000;
      const rate = 0.05;
      const years = 10;
      
      // 复利计算
      const futureValue = mathUtil.compoundInterest(principal, rate, 1, years);
      const monthlyPayment = mathUtil.monthlyPayment(principal, rate, 12, years);
      
      // 验证计算结果
      expect(validator.isNumber(futureValue)).toBe(true);
      expect(validator.isNumber(monthlyPayment)).toBe(true);
      
      // 格式化结果
      expect(formatter.formatCurrency(futureValue, 'CNY')).toMatch(/¥[\d,]+\.\d{2}/);
      expect(formatter.formatCurrency(monthlyPayment, 'CNY')).toMatch(/¥[\d,]+\.\d{2}/);
      expect(formatter.formatDecimals(futureValue, 2)).toMatch(/\d+\.\d{2}/);
    });

    test('几何计算和格式化', () => {
      const radius = 5;
      const length = 10;
      const width = 8;
      
      // 几何计算
      const circleArea = mathUtil.circleArea(radius);
      const rectangleArea = mathUtil.rectangleArea(length, width);
      const sphereVolume = mathUtil.sphereVolume(radius);
      
      // 验证计算结果
      expect(validator.isNumber(circleArea)).toBe(true);
      expect(validator.isNumber(rectangleArea)).toBe(true);
      expect(validator.isNumber(sphereVolume)).toBe(true);
      
      // 格式化结果
      expect(formatter.formatDecimals(circleArea, 2)).toMatch(/\d+\.\d{2}/);
      expect(formatter.formatDecimals(rectangleArea, 0)).toBe('80');
      expect(formatter.formatDecimals(sphereVolume, 2)).toMatch(/\d+\.\d{2}/);
    });
  });

  describe('日期处理和格式化组合', () => {
    
    test('日期计算和格式化', () => {
      const baseDate = new Date('2024-01-15');
      
      // 日期计算
      const futureDate = dateUtil.addDays(baseDate, 30);
      const pastDate = dateUtil.addDays(baseDate, -30);
      const nextYear = dateUtil.addYears(baseDate, 1);
      
      // 验证日期
      expect(dateUtil.isValidDate(futureDate)).toBe(true);
      expect(dateUtil.isValidDate(pastDate)).toBe(true);
      expect(dateUtil.isValidDate(nextYear)).toBe(true);
      
      // 格式化日期
      expect(formatter.formatDate(futureDate, 'YYYY-MM-DD')).toMatch(/\d{4}-\d{2}-\d{2}/);
      expect(formatter.formatDate(pastDate, 'YYYY年MM月DD日')).toMatch(/\d{4}年\d{2}月\d{2}日/);
      expect(formatter.formatDate(nextYear, 'MM/DD/YYYY')).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });

    test('年龄计算和格式化', () => {
      const birthDate = new Date('1990-05-15');
      const currentDate = new Date('2024-01-15');
      
      // 年龄计算
      const age = dateUtil.calculateAge(birthDate, currentDate);
      
      // 验证年龄
      expect(validator.isNumber(age)).toBe(true);
      expect(validator.isInRange(age, 0, 150)).toBe(true);
      
      // 格式化年龄
      expect(age).toBe(33);
      expect(`${age}岁`).toBe('33岁');
    });

    test('工作日计算和格式化', () => {
      const startDate = new Date('2024-01-01'); // 周一
      const endDate = new Date('2024-01-31');   // 周三
      
      // 工作日计算
      const workdays = dateUtil.countWorkdays(startDate, endDate);
      const nextWorkday = dateUtil.addWorkdays(startDate, 5);
      
      // 验证结果
      expect(validator.isNumber(workdays)).toBe(true);
      expect(dateUtil.isValidDate(nextWorkday)).toBe(true);
      
      // 格式化结果
      expect(workdays).toBeGreaterThan(0);
      expect(formatter.formatDate(nextWorkday, 'YYYY-MM-DD')).toMatch(/\d{4}-\d{2}-\d{2}/);
    });
  });

  describe('复杂业务场景组合', () => {
    
    test('个人所得税计算场景', () => {
      const monthlyIncome = '15000';
      const socialInsurance = '2250'; // 15%
      const housingFund = '1800';     // 12%
      
      // 验证输入
      expect(validator.isNumber(monthlyIncome)).toBe(true);
      expect(validator.isNumber(socialInsurance)).toBe(true);
      expect(validator.isNumber(housingFund)).toBe(true);
      expect(validator.isInRange(monthlyIncome, 0, 100000)).toBe(true);
      
      // 计算应税收入
      const taxableIncome = mathUtil.safeSubtract(
        mathUtil.safeSubtract(monthlyIncome, socialInsurance),
        housingFund
      );
      const taxableAfterDeduction = mathUtil.safeSubtract(taxableIncome, 5000); // 基本减除费用
      
      // 验证计算结果
      expect(validator.isNumber(taxableIncome)).toBe(true);
      expect(validator.isNumber(taxableAfterDeduction)).toBe(true);
      
      // 格式化结果
      expect(formatter.formatCurrency(taxableIncome, 'CNY')).toBe('¥10,950.00');
      expect(formatter.formatCurrency(taxableAfterDeduction, 'CNY')).toBe('¥5,950.00');
    });

    test('房贷计算场景', () => {
      const loanAmount = '1000000';
      const annualRate = '0.045';
      const loanYears = '30';
      
      // 验证输入
      expect(validator.isNumber(loanAmount)).toBe(true);
      expect(validator.isInRange(annualRate, 0, 0.2)).toBe(true);
      expect(validator.isInRange(loanYears, 1, 50)).toBe(true);
      
      // 计算月供
      const monthlyPayment = mathUtil.monthlyPayment(loanAmount, annualRate, 12, loanYears);
      const totalPayment = mathUtil.safeMultiply(monthlyPayment, 12 * loanYears);
      const totalInterest = mathUtil.safeSubtract(totalPayment, loanAmount);
      
      // 验证计算结果
      expect(validator.isNumber(monthlyPayment)).toBe(true);
      expect(validator.isNumber(totalPayment)).toBe(true);
      expect(validator.isNumber(totalInterest)).toBe(true);
      
      // 格式化结果
      expect(formatter.formatCurrency(monthlyPayment, 'CNY')).toMatch(/¥[\d,]+\.\d{2}/);
      expect(formatter.formatCurrency(totalPayment, 'CNY')).toMatch(/¥[\d,]+\.\d{2}/);
      expect(formatter.formatCurrency(totalInterest, 'CNY')).toMatch(/¥[\d,]+\.\d{2}/);
      
      // 计算利息占比
      const interestRatio = mathUtil.safeDivide(totalInterest, totalPayment);
      expect(formatter.formatPercentage(interestRatio, 2)).toMatch(/\d+\.\d{2}%/);
    });

    test('投资收益计算场景', () => {
      const principal = '50000';
      const annualReturn = '0.08';
      const years = '5';
      const monthlyContribution = '1000';
      
      // 验证输入
      expect(validator.isNumber(principal)).toBe(true);
      expect(validator.isNumber(annualReturn)).toBe(true);
      expect(validator.isNumber(years)).toBe(true);
      expect(validator.isNumber(monthlyContribution)).toBe(true);
      
      // 计算复利收益
      const futureValue = mathUtil.compoundInterest(principal, annualReturn, 1, years);
      
      // 计算定投收益（简化计算）
      const monthlyRate = mathUtil.safeDivide(annualReturn, 12);
      const totalMonths = mathUtil.safeMultiply(years, 12);
      const annuityValue = mathUtil.annuityPresentValue(monthlyContribution, monthlyRate, totalMonths);
      
      // 验证计算结果
      expect(validator.isNumber(futureValue)).toBe(true);
      expect(validator.isNumber(annuityValue)).toBe(true);
      
      // 格式化结果
      expect(formatter.formatCurrency(futureValue, 'CNY')).toMatch(/¥[\d,]+\.\d{2}/);
      expect(formatter.formatCurrency(annuityValue, 'CNY')).toMatch(/¥[\d,]+\.\d{2}/);
      
      // 计算收益率
      const totalInvestment = mathUtil.safeAdd(principal, mathUtil.safeMultiply(monthlyContribution, totalMonths));
      const totalReturn = mathUtil.safeAdd(futureValue, annuityValue);
      const returnRate = mathUtil.safeDivide(
        mathUtil.safeSubtract(totalReturn, totalInvestment),
        totalInvestment
      );
      
      expect(formatter.formatPercentage(returnRate, 2)).toMatch(/\d+\.\d{2}%/);
    });

    test('健康指标计算场景', () => {
      const height = '175'; // cm
      const weight = '70';  // kg
      const age = '30';
      const gender = 'male';
      
      // 验证输入
      expect(validator.isNumber(height)).toBe(true);
      expect(validator.isNumber(weight)).toBe(true);
      expect(validator.isNumber(age)).toBe(true);
      expect(validator.isInRange(height, 100, 250)).toBe(true);
      expect(validator.isInRange(weight, 30, 200)).toBe(true);
      expect(validator.isInRange(age, 1, 120)).toBe(true);
      
      // 计算BMI
      const heightInMeters = mathUtil.safeDivide(height, 100);
      const bmi = mathUtil.safeDivide(weight, mathUtil.power(heightInMeters, 2));
      
      // 计算基础代谢率（Harris-Benedict公式）
      let bmr;
      if (gender === 'male') {
        bmr = mathUtil.safeAdd(
          mathUtil.safeAdd(
            mathUtil.safeMultiply(88.362, 1),
            mathUtil.safeMultiply(13.397, weight)
          ),
          mathUtil.safeSubtract(
            mathUtil.safeMultiply(4.799, height),
            mathUtil.safeMultiply(5.677, age)
          )
        );
      }
      
      // 验证计算结果
      expect(validator.isNumber(bmi)).toBe(true);
      expect(validator.isNumber(bmr)).toBe(true);
      
      // 格式化结果
      expect(formatter.formatDecimals(bmi, 1)).toMatch(/\d+\.\d/);
      expect(formatter.formatDecimals(bmr, 0)).toMatch(/\d+/);
      
      // BMI分类
      let bmiCategory;
      if (bmi < 18.5) {
        bmiCategory = '偏瘦';
      } else if (bmi < 24) {
        bmiCategory = '正常';
      } else if (bmi < 28) {
        bmiCategory = '超重';
      } else {
        bmiCategory = '肥胖';
      }
      
      expect(['偏瘦', '正常', '超重', '肥胖']).toContain(bmiCategory);
    });
  });

  describe('错误处理和边界情况', () => {
    
    test('无效输入的处理', () => {
      // 测试null和undefined
      expect(validator.isNumber(null)).toBe(false);
      expect(formatter.formatThousands(null)).toBe('');
      expect(mathUtil.toNumber(null)).toBeNaN();
      
      expect(validator.isNumber(undefined)).toBe(false);
      expect(formatter.formatThousands(undefined)).toBe('');
      expect(mathUtil.toNumber(undefined)).toBeNaN();
      
      // 测试非数字字符串
      expect(validator.isNumber('abc')).toBe(false);
      expect(formatter.formatThousands('abc')).toBe('abc'); // 非数字字符串保持原样
      expect(mathUtil.toNumber('abc')).toBeNaN();
      
      // 测试对象
      expect(validator.isNumber({})).toBe(false);
      expect(formatter.formatThousands({})).toBe('[object Object]'); // 对象转字符串
      expect(mathUtil.toNumber({})).toBeNaN();
      
      // 测试空字符串（会被转换为0）
      expect(validator.isNumber('')).toBe(false);
      expect(formatter.formatThousands('')).toBe('0'); // 空字符串转换为0
      expect(mathUtil.toNumber('')).toBeNaN();
      
      // 测试空数组（会被转换为0）
      expect(validator.isNumber([])).toBe(false);
      expect(formatter.formatThousands([])).toBe('0'); // 空数组转换为0
      expect(mathUtil.toNumber([])).toBeNaN(); // mathUtil.toNumber对数组返回NaN
    });

    test('极值处理', () => {
      const largeNumber = Number.MAX_SAFE_INTEGER;
      const smallNumber = Number.MIN_VALUE;
      
      // 验证极值
      expect(validator.isNumber(largeNumber)).toBe(true);
      expect(validator.isNumber(smallNumber)).toBe(true);
      
      // 格式化极值
      expect(formatter.formatThousands(largeNumber)).toMatch(/[\d,]+/);
      expect(mathUtil.isValidNumber(smallNumber)).toBe(true);
    });

    test('精度问题处理', () => {
      const a = 0.1;
      const b = 0.2;
      const expected = 0.3;
      
      // 使用安全数学运算
      const result = mathUtil.safeAdd(a, b);
      expect(result).toBeCloseTo(expected);
      
      // 格式化精度
      expect(formatter.formatDecimals(result, 1)).toBe('0.3');
    });
  });

  describe('性能测试', () => {
    
    test('大量数据处理性能', () => {
      const startTime = Date.now();
      
      // 生成大量测试数据
      const largeDataset = Array.from({length: 1000}, (_, i) => i + 1);
      
      // 执行各种操作
      for (let i = 0; i < 100; i++) {
        // 数学计算
        mathUtil.sum(largeDataset);
        mathUtil.average(largeDataset);
        mathUtil.standardDeviation(largeDataset);
        
        // 格式化操作
        largeDataset.slice(0, 10).forEach(num => {
          formatter.formatThousands(num);
          formatter.formatCurrency(num, 'CNY');
          formatter.formatPercentage(num / 100);
        });
        
        // 验证操作
        largeDataset.slice(0, 10).forEach(num => {
          validator.isNumber(num);
          validator.isInRange(num, 0, 2000);
        });
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能要求：应该在合理时间内完成
      expect(duration).toBeLessThan(2000); // 2秒内完成
    });
  });
});