/**
 * 计算参数验证器测试
 * 测试覆盖：参数类型检查、参数范围验证、必填参数检查、参数依赖关系验证
 */

const ParameterValidator = require('../../services/calculator-parameter-validator');

describe('计算参数验证器测试', () => {
  let validator;

  beforeEach(() => {
    validator = new ParameterValidator();
  });

  describe('参数类型检查测试', () => {
    
    test('数字类型验证', () => {
      const schema = {
        type: 'number',
        required: true
      };
      
      // 有效数字
      expect(validator.validate(123, schema)).toEqual({ isValid: true, value: 123 });
      expect(validator.validate(123.45, schema)).toEqual({ isValid: true, value: 123.45 });
      expect(validator.validate(-123, schema)).toEqual({ isValid: true, value: -123 });
      expect(validator.validate(0, schema)).toEqual({ isValid: true, value: 0 });
      expect(validator.validate('123', schema)).toEqual({ isValid: true, value: 123 });
      expect(validator.validate('123.45', schema)).toEqual({ isValid: true, value: 123.45 });
      
      // 无效数字
      expect(validator.validate('abc', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be a valid number' 
      });
      expect(validator.validate(null, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      expect(validator.validate(undefined, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      expect(validator.validate('', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      expect(validator.validate(NaN, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be a valid number' 
      });
      expect(validator.validate(Infinity, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be a finite number' 
      });
    });

    test('字符串类型验证', () => {
      const schema = {
        type: 'string',
        required: true
      };
      
      // 有效字符串
      expect(validator.validate('hello', schema)).toEqual({ isValid: true, value: 'hello' });
      expect(validator.validate('123', schema)).toEqual({ isValid: true, value: '123' });
      expect(validator.validate('', { type: 'string', required: false })).toEqual({ isValid: true, value: '' });
      
      // 无效字符串
      expect(validator.validate(null, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      expect(validator.validate(undefined, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      expect(validator.validate(123, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be a string' 
      });
    });

    test('布尔类型验证', () => {
      const schema = {
        type: 'boolean',
        required: true
      };
      
      // 有效布尔值
      expect(validator.validate(true, schema)).toEqual({ isValid: true, value: true });
      expect(validator.validate(false, schema)).toEqual({ isValid: true, value: false });
      expect(validator.validate('true', schema)).toEqual({ isValid: true, value: true });
      expect(validator.validate('false', schema)).toEqual({ isValid: true, value: false });
      expect(validator.validate(1, schema)).toEqual({ isValid: true, value: true });
      expect(validator.validate(0, schema)).toEqual({ isValid: true, value: false });
      
      // 无效布尔值
      expect(validator.validate(null, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      expect(validator.validate('abc', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be a boolean' 
      });
    });

    test('日期类型验证', () => {
      const schema = {
        type: 'date',
        required: true
      };
      
      const validDate = new Date('2023-01-01');
      
      // 有效日期
      expect(validator.validate(validDate, schema)).toEqual({ isValid: true, value: validDate });
      expect(validator.validate('2023-01-01', schema)).toEqual({ 
        isValid: true, 
        value: new Date('2023-01-01') 
      });
      expect(validator.validate('2023/01/01', schema)).toEqual({ 
        isValid: true, 
        value: new Date('2023/01/01') 
      });
      
      // 无效日期
      expect(validator.validate('invalid-date', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be a valid date' 
      });
      expect(validator.validate(null, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
    });

    test('数组类型验证', () => {
      const schema = {
        type: 'array',
        required: true,
        itemType: 'number'
      };
      
      // 有效数组
      expect(validator.validate([1, 2, 3], schema)).toEqual({ isValid: true, value: [1, 2, 3] });
      expect(validator.validate(['1', '2', '3'], schema)).toEqual({ isValid: true, value: [1, 2, 3] });
      expect(validator.validate([], { type: 'array', required: false })).toEqual({ isValid: true, value: [] });
      
      // 无效数组
      expect(validator.validate('not array', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be an array' 
      });
      expect(validator.validate([1, 'abc', 3], schema)).toEqual({ 
        isValid: false, 
        error: 'Array item at index 1 must be a valid number' 
      });
      expect(validator.validate(null, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
    });

    test('对象类型验证', () => {
      const schema = {
        type: 'object',
        required: true,
        properties: {
          name: { type: 'string', required: true },
          age: { type: 'number', required: false }
        }
      };
      
      // 有效对象
      expect(validator.validate({ name: 'John', age: 30 }, schema)).toEqual({ 
        isValid: true, 
        value: { name: 'John', age: 30 } 
      });
      expect(validator.validate({ name: 'John' }, schema)).toEqual({ 
        isValid: true, 
        value: { name: 'John' } 
      });
      
      // 无效对象
      expect(validator.validate({ age: 30 }, schema)).toEqual({ 
        isValid: false, 
        error: 'Property name is required' 
      });
      expect(validator.validate('not object', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be an object' 
      });
      expect(validator.validate(null, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
    });
  });

  describe('参数范围验证测试', () => {
    
    test('数字范围验证', () => {
      const schema = {
        type: 'number',
        required: true,
        min: 0,
        max: 100
      };
      
      // 有效范围
      expect(validator.validate(50, schema)).toEqual({ isValid: true, value: 50 });
      expect(validator.validate(0, schema)).toEqual({ isValid: true, value: 0 });
      expect(validator.validate(100, schema)).toEqual({ isValid: true, value: 100 });
      
      // 超出范围
      expect(validator.validate(-1, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be at least 0' 
      });
      expect(validator.validate(101, schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be at most 100' 
      });
    });

    test('字符串长度验证', () => {
      const schema = {
        type: 'string',
        required: true,
        minLength: 2,
        maxLength: 10
      };
      
      // 有效长度
      expect(validator.validate('hello', schema)).toEqual({ isValid: true, value: 'hello' });
      expect(validator.validate('hi', schema)).toEqual({ isValid: true, value: 'hi' });
      expect(validator.validate('1234567890', schema)).toEqual({ isValid: true, value: '1234567890' });
      
      // 无效长度
      expect(validator.validate('a', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be at least 2 characters long' 
      });
      expect(validator.validate('12345678901', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be at most 10 characters long' 
      });
    });

    test('数组长度验证', () => {
      const schema = {
        type: 'array',
        required: true,
        itemType: 'number',
        minItems: 1,
        maxItems: 5
      };
      
      // 有效长度
      expect(validator.validate([1], schema)).toEqual({ isValid: true, value: [1] });
      expect(validator.validate([1, 2, 3], schema)).toEqual({ isValid: true, value: [1, 2, 3] });
      expect(validator.validate([1, 2, 3, 4, 5], schema)).toEqual({ isValid: true, value: [1, 2, 3, 4, 5] });
      
      // 无效长度
      expect(validator.validate([], schema)).toEqual({ 
        isValid: false, 
        error: 'Array must have at least 1 items' 
      });
      expect(validator.validate([1, 2, 3, 4, 5, 6], schema)).toEqual({ 
        isValid: false, 
        error: 'Array must have at most 5 items' 
      });
    });

    test('日期范围验证', () => {
      const minDate = new Date('2023-01-01');
      const maxDate = new Date('2023-12-31');
      const schema = {
        type: 'date',
        required: true,
        min: minDate,
        max: maxDate
      };
      
      // 有效日期范围
      expect(validator.validate(new Date('2023-06-15'), schema)).toEqual({ 
        isValid: true, 
        value: new Date('2023-06-15') 
      });
      expect(validator.validate(minDate, schema)).toEqual({ isValid: true, value: minDate });
      expect(validator.validate(maxDate, schema)).toEqual({ isValid: true, value: maxDate });
      
      // 超出日期范围
      expect(validator.validate(new Date('2022-12-31'), schema)).toEqual({ 
        isValid: false, 
        error: 'Date must be after 2023-01-01T00:00:00.000Z' 
      });
      expect(validator.validate(new Date('2024-01-01'), schema)).toEqual({ 
        isValid: false, 
        error: 'Date must be before 2023-12-31T00:00:00.000Z' 
      });
    });

    test('枚举值验证', () => {
      const schema = {
        type: 'string',
        required: true,
        enum: ['red', 'green', 'blue']
      };
      
      // 有效枚举值
      expect(validator.validate('red', schema)).toEqual({ isValid: true, value: 'red' });
      expect(validator.validate('green', schema)).toEqual({ isValid: true, value: 'green' });
      expect(validator.validate('blue', schema)).toEqual({ isValid: true, value: 'blue' });
      
      // 无效枚举值
      expect(validator.validate('yellow', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter must be one of: red, green, blue' 
      });
    });

    test('正则表达式验证', () => {
      const schema = {
        type: 'string',
        required: true,
        pattern: /^[a-zA-Z0-9]+$/
      };
      
      // 匹配正则
      expect(validator.validate('abc123', schema)).toEqual({ isValid: true, value: 'abc123' });
      expect(validator.validate('ABC', schema)).toEqual({ isValid: true, value: 'ABC' });
      expect(validator.validate('123', schema)).toEqual({ isValid: true, value: '123' });
      
      // 不匹配正则
      expect(validator.validate('abc-123', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter does not match required pattern' 
      });
      expect(validator.validate('abc 123', schema)).toEqual({ 
        isValid: false, 
        error: 'Parameter does not match required pattern' 
      });
    });
  });

  describe('必填参数检查测试', () => {
    
    test('必填参数验证', () => {
      const requiredSchema = {
        type: 'string',
        required: true
      };
      
      const optionalSchema = {
        type: 'string',
        required: false
      };
      
      // 必填参数
      expect(validator.validate('value', requiredSchema)).toEqual({ isValid: true, value: 'value' });
      expect(validator.validate(null, requiredSchema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      expect(validator.validate(undefined, requiredSchema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      expect(validator.validate('', requiredSchema)).toEqual({ 
        isValid: false, 
        error: 'Parameter is required' 
      });
      
      // 可选参数
      expect(validator.validate('value', optionalSchema)).toEqual({ isValid: true, value: 'value' });
      expect(validator.validate(null, optionalSchema)).toEqual({ isValid: true, value: null });
      expect(validator.validate(undefined, optionalSchema)).toEqual({ isValid: true, value: undefined });
      expect(validator.validate('', optionalSchema)).toEqual({ isValid: true, value: '' });
    });

    test('默认值处理', () => {
      const schema = {
        type: 'number',
        required: false,
        default: 10
      };
      
      // 有值时使用提供的值
      expect(validator.validate(5, schema)).toEqual({ isValid: true, value: 5 });
      
      // 无值时使用默认值
      expect(validator.validate(null, schema)).toEqual({ isValid: true, value: 10 });
      expect(validator.validate(undefined, schema)).toEqual({ isValid: true, value: 10 });
    });

    test('多参数验证', () => {
      const schemas = {
        name: { type: 'string', required: true },
        age: { type: 'number', required: true, min: 0, max: 150 },
        email: { type: 'string', required: false, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }
      };
      
      const validParams = {
        name: 'John',
        age: 30,
        email: 'john@example.com'
      };
      
      const invalidParams = {
        name: '',
        age: -5,
        email: 'invalid-email'
      };
      
      // 有效参数
      expect(validator.validateMultiple(validParams, schemas)).toEqual({
        isValid: true,
        values: validParams
      });
      
      // 无效参数
      expect(validator.validateMultiple(invalidParams, schemas)).toEqual({
        isValid: false,
        errors: {
          name: 'Parameter is required',
          age: 'Parameter must be at least 0',
          email: 'Parameter does not match required pattern'
        }
      });
    });
  });

  describe('参数依赖关系验证测试', () => {
    
    test('条件依赖验证', () => {
      const schema = {
        type: 'number',
        required: true,
        dependencies: [
          {
            condition: (value, allParams) => allParams.type === 'percentage',
            validation: { min: 0, max: 100 }
          },
          {
            condition: (value, allParams) => allParams.type === 'currency',
            validation: { min: 0 }
          }
        ]
      };
      
      // 百分比类型
      expect(validator.validate(50, schema, { type: 'percentage' })).toEqual({ 
        isValid: true, 
        value: 50 
      });
      expect(validator.validate(150, schema, { type: 'percentage' })).toEqual({ 
        isValid: false, 
        error: 'Parameter must be at most 100' 
      });
      
      // 货币类型
      expect(validator.validate(100, schema, { type: 'currency' })).toEqual({ 
        isValid: true, 
        value: 100 
      });
      expect(validator.validate(-50, schema, { type: 'currency' })).toEqual({ 
        isValid: false, 
        error: 'Parameter must be at least 0' 
      });
    });

    test('互斥参数验证', () => {
      const schemas = {
        startDate: { 
          type: 'date', 
          required: false,
          mutuallyExclusive: ['period']
        },
        endDate: { 
          type: 'date', 
          required: false,
          dependsOn: ['startDate']
        },
        period: { 
          type: 'string', 
          required: false,
          enum: ['1month', '3months', '6months', '1year'],
          mutuallyExclusive: ['startDate', 'endDate']
        }
      };
      
      // 使用日期范围
      expect(validator.validateMultiple({
        startDate: '2023-01-01',
        endDate: '2023-12-31'
      }, schemas)).toEqual({
        isValid: true,
        values: {
          startDate: new Date('2023-01-01'),
          endDate: new Date('2023-12-31')
        }
      });
      
      // 使用预设周期
      expect(validator.validateMultiple({
        period: '1year'
      }, schemas)).toEqual({
        isValid: true,
        values: {
          period: '1year'
        }
      });
      
      // 互斥参数冲突
      expect(validator.validateMultiple({
        startDate: '2023-01-01',
        period: '1year'
      }, schemas)).toEqual({
        isValid: false,
        errors: {
          startDate: 'Parameter is mutually exclusive with: period',
          period: 'Parameter is mutually exclusive with: startDate, endDate'
        }
      });
      
      // 依赖参数缺失
      expect(validator.validateMultiple({
        endDate: '2023-12-31'
      }, schemas)).toEqual({
        isValid: false,
        errors: {
          endDate: 'Parameter depends on: startDate'
        }
      });
    });

    test('自定义验证函数', () => {
      const schema = {
        type: 'object',
        required: true,
        customValidator: (value) => {
          if (value.startDate && value.endDate) {
            const start = new Date(value.startDate);
            const end = new Date(value.endDate);
            if (start >= end) {
              return 'Start date must be before end date';
            }
          }
          return null; // 验证通过
        }
      };
      
      // 有效日期范围
      expect(validator.validate({
        startDate: '2023-01-01',
        endDate: '2023-12-31'
      }, schema)).toEqual({
        isValid: true,
        value: {
          startDate: '2023-01-01',
          endDate: '2023-12-31'
        }
      });
      
      // 无效日期范围
      expect(validator.validate({
        startDate: '2023-12-31',
        endDate: '2023-01-01'
      }, schema)).toEqual({
        isValid: false,
        error: 'Start date must be before end date'
      });
    });

    test('复杂业务规则验证', () => {
      // 模拟个人所得税计算参数验证
      const taxSchemas = {
        income: { 
          type: 'number', 
          required: true, 
          min: 0,
          max: 10000000 // 1000万上限
        },
        deductions: {
          type: 'object',
          required: false,
          properties: {
            basic: { type: 'number', min: 0, max: 5000, default: 5000 },
            insurance: { type: 'number', min: 0 },
            housing: { type: 'number', min: 0 },
            children: { type: 'number', min: 0, max: 12000 }, // 每年最多12000
            elderly: { type: 'number', min: 0, max: 24000 }   // 每年最多24000
          },
          customValidator: (deductions) => {
            const total = Object.values(deductions).reduce((sum, val) => sum + (val || 0), 0);
            if (total > 100000) { // 总扣除不能超过10万
              return 'Total deductions cannot exceed 100,000';
            }
            return null;
          }
        },
        taxYear: { 
          type: 'number', 
          required: true,
          min: 2019, // 新税法实施年份
          max: new Date().getFullYear()
        }
      };
      
      // 有效税务参数
      expect(validator.validateMultiple({
        income: 120000,
        deductions: {
          basic: 5000,
          insurance: 2000,
          housing: 1000,
          children: 1000,
          elderly: 2000
        },
        taxYear: 2023
      }, taxSchemas)).toEqual({
        isValid: true,
        values: {
          income: 120000,
          deductions: {
            basic: 5000,
            insurance: 2000,
            housing: 1000,
            children: 1000,
            elderly: 2000
          },
          taxYear: 2023
        }
      });
      
      // 无效税务参数
      expect(validator.validateMultiple({
        income: -1000, // 负收入
        deductions: {
          basic: 5000,
          children: 15000 // 超过子女教育扣除上限
        },
        taxYear: 2018 // 早于新税法实施年份
      }, taxSchemas)).toEqual({
        isValid: false,
        errors: {
          income: 'Parameter must be at least 0',
          deductions: 'Property children must be at most 12000',
          taxYear: 'Parameter must be at least 2019'
        }
      });
    });
  });

  describe('边界情况和错误处理测试', () => {
    
    test('空schema处理', () => {
      expect(validator.validate('value', {})).toEqual({ isValid: true, value: 'value' });
      expect(validator.validate(null, {})).toEqual({ isValid: true, value: null });
    });

    test('无效schema处理', () => {
      expect(() => validator.validate('value', null)).toThrow('Schema is required');
      expect(() => validator.validate('value', 'invalid')).toThrow('Schema must be an object');
    });

    test('循环依赖检测', () => {
      const schemas = {
        a: { type: 'string', dependsOn: ['b'] },
        b: { type: 'string', dependsOn: ['a'] }
      };
      
      expect(() => validator.validateMultiple({ a: 'value', b: 'value' }, schemas))
        .toThrow('Circular dependency detected');
    });

    test('大数据量处理', () => {
      const largeArray = Array(10000).fill(1);
      const schema = {
        type: 'array',
        itemType: 'number',
        maxItems: 20000
      };
      
      const startTime = Date.now();
      const result = validator.validate(largeArray, schema);
      const endTime = Date.now();
      
      expect(result.isValid).toBe(true);
      expect(result.value).toEqual(largeArray);
      expect(endTime - startTime).toBeLessThan(100); // 性能要求
    });

    test('深度嵌套对象处理', () => {
      const deepObject = { level1: { level2: { level3: { value: 'deep' } } } };
      const schema = {
        type: 'object',
        properties: {
          level1: {
            type: 'object',
            properties: {
              level2: {
                type: 'object',
                properties: {
                  level3: {
                    type: 'object',
                    properties: {
                      value: { type: 'string', required: true }
                    }
                  }
                }
              }
            }
          }
        }
      };
      
      expect(validator.validate(deepObject, schema)).toEqual({
        isValid: true,
        value: deepObject
      });
    });
  });

  describe('性能测试', () => {
    
    test('简单验证性能', () => {
      const schema = { type: 'number', min: 0, max: 100 };
      const startTime = Date.now();
      
      for (let i = 0; i < 10000; i++) {
        validator.validate(50, schema);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(100); // 应该在100ms内完成
    });

    test('复杂验证性能', () => {
      const schemas = {
        name: { type: 'string', required: true, minLength: 2, maxLength: 50 },
        age: { type: 'number', required: true, min: 0, max: 150 },
        email: { type: 'string', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
        address: {
          type: 'object',
          properties: {
            street: { type: 'string', required: true },
            city: { type: 'string', required: true },
            zipCode: { type: 'string', pattern: /^\d{5}$/ }
          }
        }
      };
      
      const params = {
        name: 'John Doe',
        age: 30,
        email: 'john@example.com',
        address: {
          street: '123 Main St',
          city: 'Anytown',
          zipCode: '12345'
        }
      };
      
      const startTime = Date.now();
      
      for (let i = 0; i < 1000; i++) {
        validator.validateMultiple(params, schemas);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(200); // 应该在200ms内完成
    });
  });
});