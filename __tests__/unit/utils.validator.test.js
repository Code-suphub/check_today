/**
 * 数据验证工具测试
 * 测试覆盖：参数类型验证、数值范围验证、格式验证、业务规则验证
 */

const validator = require('../../utils/validator');

describe('数据验证工具测试', () => {
  
  describe('参数类型验证测试', () => {
    
    test('数字类型验证', () => {
      // 正常情况
      expect(validator.isNumber(123)).toBe(true);
      expect(validator.isNumber(0)).toBe(true);
      expect(validator.isNumber(-123)).toBe(true);
      expect(validator.isNumber(123.45)).toBe(true);
      expect(validator.isNumber('123')).toBe(true); // 数字字符串
      
      // 异常情况
      expect(validator.isNumber('abc')).toBe(false);
      expect(validator.isNumber(null)).toBe(false);
      expect(validator.isNumber(undefined)).toBe(false);
      expect(validator.isNumber({})).toBe(false);
      expect(validator.isNumber([])).toBe(false);
      expect(validator.isNumber(NaN)).toBe(false);
      expect(validator.isNumber(Infinity)).toBe(false);
    });

    test('字符串类型验证', () => {
      // 正常情况
      expect(validator.isString('hello')).toBe(true);
      expect(validator.isString('')).toBe(true);
      expect(validator.isString('123')).toBe(true);
      
      // 异常情况
      expect(validator.isString(123)).toBe(false);
      expect(validator.isString(null)).toBe(false);
      expect(validator.isString(undefined)).toBe(false);
      expect(validator.isString({})).toBe(false);
      expect(validator.isString([])).toBe(false);
    });

    test('日期类型验证', () => {
      // 正常情况
      expect(validator.isDate(new Date())).toBe(true);
      expect(validator.isDate('2024-01-01')).toBe(true);
      expect(validator.isDate('2024/01/01')).toBe(true);
      expect(validator.isDate('2024-01-01 10:30:00')).toBe(true);
      
      // 异常情况
      expect(validator.isDate('invalid-date')).toBe(false);
      expect(validator.isDate('2024-13-01')).toBe(false); // 无效月份
      expect(validator.isDate('2024-01-32')).toBe(false); // 无效日期
      expect(validator.isDate(123)).toBe(false);
      expect(validator.isDate(null)).toBe(false);
      expect(validator.isDate(undefined)).toBe(false);
    });

    test('数组类型验证', () => {
      // 正常情况
      expect(validator.isArray([])).toBe(true);
      expect(validator.isArray([1, 2, 3])).toBe(true);
      expect(validator.isArray(['a', 'b', 'c'])).toBe(true);
      
      // 异常情况
      expect(validator.isArray('array')).toBe(false);
      expect(validator.isArray({})).toBe(false);
      expect(validator.isArray(null)).toBe(false);
      expect(validator.isArray(undefined)).toBe(false);
    });

    test('对象类型验证', () => {
      // 正常情况
      expect(validator.isObject({})).toBe(true);
      expect(validator.isObject({ a: 1 })).toBe(true);
      
      // 异常情况
      expect(validator.isObject([])).toBe(false); // 数组不是对象
      expect(validator.isObject(null)).toBe(false);
      expect(validator.isObject(undefined)).toBe(false);
      expect(validator.isObject('object')).toBe(false);
      expect(validator.isObject(123)).toBe(false);
    });

    test('布尔类型验证', () => {
      // 正常情况
      expect(validator.isBoolean(true)).toBe(true);
      expect(validator.isBoolean(false)).toBe(true);
      
      // 异常情况
      expect(validator.isBoolean('true')).toBe(false);
      expect(validator.isBoolean(1)).toBe(false);
      expect(validator.isBoolean(0)).toBe(false);
      expect(validator.isBoolean(null)).toBe(false);
      expect(validator.isBoolean(undefined)).toBe(false);
    });
  });

  describe('数值范围验证测试', () => {
    
    test('最小值验证', () => {
      // 正常情况
      expect(validator.isMin(10, 5)).toBe(true);
      expect(validator.isMin(5, 5)).toBe(true); // 等于最小值
      expect(validator.isMin('10', 5)).toBe(true); // 字符串数字
      
      // 异常情况
      expect(validator.isMin(3, 5)).toBe(false);
      expect(validator.isMin('abc', 5)).toBe(false); // 非数字
      expect(validator.isMin(null, 5)).toBe(false);
      expect(validator.isMin(undefined, 5)).toBe(false);
    });

    test('最大值验证', () => {
      // 正常情况
      expect(validator.isMax(5, 10)).toBe(true);
      expect(validator.isMax(10, 10)).toBe(true); // 等于最大值
      expect(validator.isMax('5', 10)).toBe(true); // 字符串数字
      
      // 异常情况
      expect(validator.isMax(15, 10)).toBe(false);
      expect(validator.isMax('abc', 10)).toBe(false); // 非数字
      expect(validator.isMax(null, 10)).toBe(false);
      expect(validator.isMax(undefined, 10)).toBe(false);
    });

    test('范围验证', () => {
      // 正常情况
      expect(validator.isInRange(5, 1, 10)).toBe(true);
      expect(validator.isInRange(1, 1, 10)).toBe(true); // 等于最小值
      expect(validator.isInRange(10, 1, 10)).toBe(true); // 等于最大值
      expect(validator.isInRange('5', 1, 10)).toBe(true); // 字符串数字
      
      // 异常情况
      expect(validator.isInRange(0, 1, 10)).toBe(false); // 小于最小值
      expect(validator.isInRange(11, 1, 10)).toBe(false); // 大于最大值
      expect(validator.isInRange('abc', 1, 10)).toBe(false); // 非数字
      expect(validator.isInRange(null, 1, 10)).toBe(false);
      expect(validator.isInRange(undefined, 1, 10)).toBe(false);
    });

    test('精度验证', () => {
      // 正常情况
      expect(validator.hasMaxDecimals(123.45, 2)).toBe(true);
      expect(validator.hasMaxDecimals(123.4, 2)).toBe(true);
      expect(validator.hasMaxDecimals(123, 2)).toBe(true); // 整数
      expect(validator.hasMaxDecimals('123.45', 2)).toBe(true); // 字符串数字
      
      // 异常情况
      expect(validator.hasMaxDecimals(123.456, 2)).toBe(false); // 超过精度
      expect(validator.hasMaxDecimals('abc', 2)).toBe(false); // 非数字
      expect(validator.hasMaxDecimals(null, 2)).toBe(false);
      expect(validator.hasMaxDecimals(undefined, 2)).toBe(false);
    });
  });

  describe('格式验证测试', () => {
    
    test('邮箱格式验证', () => {
      // 正常情况
      expect(validator.isEmail('test@example.com')).toBe(true);
      expect(validator.isEmail('user.name@domain.co.uk')).toBe(true);
      expect(validator.isEmail('user+tag@example.org')).toBe(true);
      expect(validator.isEmail('123@456.com')).toBe(true);
      
      // 异常情况
      expect(validator.isEmail('invalid-email')).toBe(false);
      expect(validator.isEmail('test@')).toBe(false);
      expect(validator.isEmail('@example.com')).toBe(false);
      expect(validator.isEmail('test@.com')).toBe(false);
      expect(validator.isEmail('test.example.com')).toBe(false); // 缺少@
      expect(validator.isEmail('')).toBe(false);
      expect(validator.isEmail(null)).toBe(false);
      expect(validator.isEmail(undefined)).toBe(false);
    });

    test('手机号格式验证', () => {
      // 正常情况 - 中国大陆手机号
      expect(validator.isPhoneNumber('13812345678')).toBe(true);
      expect(validator.isPhoneNumber('15987654321')).toBe(true);
      expect(validator.isPhoneNumber('18612345678')).toBe(true);
      expect(validator.isPhoneNumber('+8613812345678')).toBe(true); // 带国际区号
      
      // 异常情况
      expect(validator.isPhoneNumber('12345678901')).toBe(false); // 不是1开头
      expect(validator.isPhoneNumber('1381234567')).toBe(false); // 位数不够
      expect(validator.isPhoneNumber('138123456789')).toBe(false); // 位数过多
      expect(validator.isPhoneNumber('13a12345678')).toBe(false); // 包含字母
      expect(validator.isPhoneNumber('')).toBe(false);
      expect(validator.isPhoneNumber(null)).toBe(false);
      expect(validator.isPhoneNumber(undefined)).toBe(false);
    });

    test('身份证号格式验证', () => {
      // 正常情况
      expect(validator.isIdCard('110101199001011234')).toBe(true); // 18位
      expect(validator.isIdCard('11010119900101123X')).toBe(true); // 末位X
      expect(validator.isIdCard('110101900101123')).toBe(true); // 15位
      
      // 异常情况
      expect(validator.isIdCard('11010119900101123')).toBe(false); // 17位
      expect(validator.isIdCard('1101011990010112345')).toBe(false); // 19位
      expect(validator.isIdCard('11010119900101123a')).toBe(false); // 末位非数字非X
      expect(validator.isIdCard('abcdef199001011234')).toBe(false); // 包含字母
      expect(validator.isIdCard('')).toBe(false);
      expect(validator.isIdCard(null)).toBe(false);
      expect(validator.isIdCard(undefined)).toBe(false);
    });

    test('URL格式验证', () => {
      // 正常情况
      expect(validator.isUrl('https://www.example.com')).toBe(true);
      expect(validator.isUrl('http://example.com')).toBe(true);
      expect(validator.isUrl('https://example.com/path?query=1')).toBe(true);
      expect(validator.isUrl('ftp://files.example.com')).toBe(true);
      
      // 异常情况
      expect(validator.isUrl('www.example.com')).toBe(false); // 缺少协议
      expect(validator.isUrl('example.com')).toBe(false);
      expect(validator.isUrl('invalid-url')).toBe(false);
      expect(validator.isUrl('')).toBe(false);
      expect(validator.isUrl(null)).toBe(false);
      expect(validator.isUrl(undefined)).toBe(false);
    });
  });

  describe('业务规则验证测试', () => {
    
    test('税率范围验证', () => {
      // 正常情况 - 个人所得税税率范围 0-45%
      expect(validator.isTaxRate(0)).toBe(true);
      expect(validator.isTaxRate(3)).toBe(true);
      expect(validator.isTaxRate(45)).toBe(true);
      expect(validator.isTaxRate(25.5)).toBe(true); // 小数
      
      // 异常情况
      expect(validator.isTaxRate(-1)).toBe(false); // 负数
      expect(validator.isTaxRate(46)).toBe(false); // 超过最大值
      expect(validator.isTaxRate('abc')).toBe(false); // 非数字
      expect(validator.isTaxRate(null)).toBe(false);
      expect(validator.isTaxRate(undefined)).toBe(false);
    });

    test('年龄限制验证', () => {
      // 正常情况 - 合理年龄范围 0-150
      expect(validator.isValidAge(0)).toBe(true); // 新生儿
      expect(validator.isValidAge(18)).toBe(true);
      expect(validator.isValidAge(65)).toBe(true);
      expect(validator.isValidAge(100)).toBe(true);
      expect(validator.isValidAge(150)).toBe(true); // 极限年龄
      
      // 异常情况
      expect(validator.isValidAge(-1)).toBe(false); // 负数
      expect(validator.isValidAge(151)).toBe(false); // 超过极限
      expect(validator.isValidAge('abc')).toBe(false); // 非数字
      expect(validator.isValidAge(null)).toBe(false);
      expect(validator.isValidAge(undefined)).toBe(false);
    });

    test('工资范围验证', () => {
      // 正常情况 - 合理工资范围 0-1000000
      expect(validator.isValidSalary(0)).toBe(true); // 无工资
      expect(validator.isValidSalary(3000)).toBe(true); // 最低工资
      expect(validator.isValidSalary(50000)).toBe(true); // 高薪
      expect(validator.isValidSalary(1000000)).toBe(true); // 极高薪
      
      // 异常情况
      expect(validator.isValidSalary(-1)).toBe(false); // 负数
      expect(validator.isValidSalary(1000001)).toBe(false); // 超过极限
      expect(validator.isValidSalary('abc')).toBe(false); // 非数字
      expect(validator.isValidSalary(null)).toBe(false);
      expect(validator.isValidSalary(undefined)).toBe(false);
    });

    test('社保缴费基数验证', () => {
      // 正常情况 - 以北京为例，缴费基数范围 5869-34554
      expect(validator.isValidSocialInsuranceBase(5869, 'beijing')).toBe(true); // 最低基数
      expect(validator.isValidSocialInsuranceBase(10000, 'beijing')).toBe(true);
      expect(validator.isValidSocialInsuranceBase(34554, 'beijing')).toBe(true); // 最高基数
      
      // 异常情况
      expect(validator.isValidSocialInsuranceBase(5868, 'beijing')).toBe(false); // 低于最低基数
      expect(validator.isValidSocialInsuranceBase(34555, 'beijing')).toBe(false); // 高于最高基数
      expect(validator.isValidSocialInsuranceBase('abc', 'beijing')).toBe(false); // 非数字
      expect(validator.isValidSocialInsuranceBase(10000, 'invalid_city')).toBe(false); // 无效城市
      expect(validator.isValidSocialInsuranceBase(null, 'beijing')).toBe(false);
      expect(validator.isValidSocialInsuranceBase(undefined, 'beijing')).toBe(false);
    });

    test('房贷利率验证', () => {
      // 正常情况 - 房贷利率范围 1-10%
      expect(validator.isMortgageRate(1)).toBe(true); // 最低利率
      expect(validator.isMortgageRate(4.2)).toBe(true); // 常见利率
      expect(validator.isMortgageRate(10)).toBe(true); // 最高利率
      
      // 异常情况
      expect(validator.isMortgageRate(0.5)).toBe(false); // 过低
      expect(validator.isMortgageRate(10.1)).toBe(false); // 过高
      expect(validator.isMortgageRate('abc')).toBe(false); // 非数字
      expect(validator.isMortgageRate(null)).toBe(false);
      expect(validator.isMortgageRate(undefined)).toBe(false);
    });
  });

  describe('边界值测试', () => {
    
    test('数值边界测试', () => {
      // 测试JavaScript数值边界
      expect(validator.isNumber(Number.MAX_SAFE_INTEGER)).toBe(true);
      expect(validator.isNumber(Number.MIN_SAFE_INTEGER)).toBe(true);
      expect(validator.isNumber(Number.MAX_VALUE)).toBe(true);
      expect(validator.isNumber(Number.MIN_VALUE)).toBe(true);
      
      // 测试特殊数值
      expect(validator.isNumber(0)).toBe(true);
      expect(validator.isNumber(-0)).toBe(true);
      expect(validator.isNumber(Infinity)).toBe(false);
      expect(validator.isNumber(-Infinity)).toBe(false);
      expect(validator.isNumber(NaN)).toBe(false);
    });

    test('字符串长度边界测试', () => {
      // 空字符串
      expect(validator.isString('')).toBe(true);
      
      // 长字符串
      const longString = 'a'.repeat(10000);
      expect(validator.isString(longString)).toBe(true);
      
      // 特殊字符
      expect(validator.isString('中文测试')).toBe(true);
      expect(validator.isString('🎉😊')).toBe(true); // emoji
      expect(validator.isString('\n\t\r')).toBe(true); // 控制字符
    });

    test('数组长度边界测试', () => {
      // 空数组
      expect(validator.isArray([])).toBe(true);
      
      // 大数组
      const largeArray = new Array(10000).fill(1);
      expect(validator.isArray(largeArray)).toBe(true);
      
      // 嵌套数组
      expect(validator.isArray([[1, 2], [3, 4]])).toBe(true);
    });
  });

  describe('组合验证测试', () => {
    
    test('多条件验证', () => {
      const value = 25.5;
      
      // 同时满足多个条件
      expect(validator.isNumber(value) && validator.isInRange(value, 0, 100)).toBe(true);
      expect(validator.isNumber(value) && validator.hasMaxDecimals(value, 2)).toBe(true);
      
      // 不满足某个条件
      expect(validator.isNumber(value) && validator.isInRange(value, 30, 100)).toBe(false);
    });

    test('复杂对象验证', () => {
      const userInfo = {
        name: '张三',
        age: 25,
        email: 'zhangsan@example.com',
        phone: '13812345678',
        salary: 8000
      };
      
      // 验证对象各字段
      expect(validator.isString(userInfo.name)).toBe(true);
      expect(validator.isValidAge(userInfo.age)).toBe(true);
      expect(validator.isEmail(userInfo.email)).toBe(true);
      expect(validator.isPhoneNumber(userInfo.phone)).toBe(true);
      expect(validator.isValidSalary(userInfo.salary)).toBe(true);
    });
  });

  describe('异常处理测试', () => {
    
    test('null和undefined处理', () => {
      // 所有验证函数都应该能正确处理null和undefined
      expect(validator.isNumber(null)).toBe(false);
      expect(validator.isNumber(undefined)).toBe(false);
      expect(validator.isString(null)).toBe(false);
      expect(validator.isString(undefined)).toBe(false);
      expect(validator.isEmail(null)).toBe(false);
      expect(validator.isEmail(undefined)).toBe(false);
    });

    test('类型转换处理', () => {
      // 测试隐式类型转换
      expect(validator.isNumber('123')).toBe(true); // 字符串转数字
      expect(validator.isNumber('123.45')).toBe(true);
      expect(validator.isNumber('0')).toBe(true);
      expect(validator.isNumber('')).toBe(false); // 空字符串
      expect(validator.isNumber(' ')).toBe(false); // 空格
    });

    test('错误输入处理', () => {
      // 测试各种错误输入
      const errorInputs = [
        {},
        [],
        function() {},
        Symbol('test'),
        new Date('invalid'),
        /regex/
      ];
      
      errorInputs.forEach(input => {
        expect(validator.isNumber(input)).toBe(false);
        expect(validator.isString(input)).toBe(false);
        expect(validator.isEmail(input)).toBe(false);
      });
    });
  });
});