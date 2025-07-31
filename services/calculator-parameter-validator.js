/**
 * 计算参数验证器
 * 支持参数类型检查、范围验证、必填参数检查、依赖关系验证等功能
 */

class ParameterValidator {
  constructor() {
    // 类型转换器
    this.typeConverters = {
      number: this.convertToNumber.bind(this),
      string: this.convertToString.bind(this),
      boolean: this.convertToBoolean.bind(this),
      date: this.convertToDate.bind(this),
      array: this.convertToArray.bind(this),
      object: this.convertToObject.bind(this)
    };
    
    // 类型验证器
    this.typeValidators = {
      number: this.validateNumber.bind(this),
      string: this.validateString.bind(this),
      boolean: this.validateBoolean.bind(this),
      date: this.validateDate.bind(this),
      array: this.validateArray.bind(this),
      object: this.validateObject.bind(this)
    };
  }

  /**
   * 验证单个参数
   * @param {any} value - 参数值
   * @param {Object} schema - 验证规则
   * @param {Object} allParams - 所有参数（用于依赖验证）
   * @returns {Object} 验证结果 { isValid, value?, error? }
   */
  validate(value, schema, allParams = {}) {
    if (!schema) {
      throw new Error('Schema is required');
    }
    
    if (typeof schema !== 'object') {
      throw new Error('Schema must be an object');
    }
    
    // 空schema直接返回原值
    if (Object.keys(schema).length === 0) {
      return { isValid: true, value };
    }
    
    try {
      // 检查必填参数
      if (this.isEmpty(value)) {
        if (schema.required) {
          return { isValid: false, error: 'Parameter is required' };
        } else if (schema.default !== undefined) {
          value = schema.default;
        } else {
          return { isValid: true, value };
        }
      }
      
      // 类型转换
      if (schema.type && this.typeConverters[schema.type]) {
        const convertResult = this.typeConverters[schema.type](value, schema);
        if (!convertResult.isValid) {
          return convertResult;
        }
        value = convertResult.value;
      }
      
      // 类型验证
      if (schema.type && this.typeValidators[schema.type]) {
        const validateResult = this.typeValidators[schema.type](value, schema);
        if (!validateResult.isValid) {
          return validateResult;
        }
      }
      
      // 范围验证
      const rangeResult = this.validateRange(value, schema);
      if (!rangeResult.isValid) {
        return rangeResult;
      }
      
      // 枚举值验证
      if (schema.enum) {
        if (!schema.enum.includes(value)) {
          return { 
            isValid: false, 
            error: `Parameter must be one of: ${schema.enum.join(', ')}` 
          };
        }
      }
      
      // 正则表达式验证
      if (schema.pattern && typeof value === 'string') {
        if (!schema.pattern.test(value)) {
          return { 
            isValid: false, 
            error: 'Parameter does not match required pattern' 
          };
        }
      }
      
      // 依赖关系验证
      if (schema.dependencies) {
        for (const dependency of schema.dependencies) {
          if (dependency.condition(value, allParams)) {
            const depResult = this.validate(value, dependency.validation, allParams);
            if (!depResult.isValid) {
              return depResult;
            }
            value = depResult.value;
          }
        }
      }
      
      // 自定义验证函数
      if (schema.customValidator) {
        const customError = schema.customValidator(value, allParams);
        if (customError) {
          return { isValid: false, error: customError };
        }
      }
      
      return { isValid: true, value };
    } catch (error) {
      return { isValid: false, error: error.message };
    }
  }

  /**
   * 验证多个参数
   * @param {Object} params - 参数对象
   * @param {Object} schemas - 验证规则对象
   * @returns {Object} 验证结果 { isValid, values?, errors? }
   */
  validateMultiple(params, schemas) {
    if (!schemas || typeof schemas !== 'object') {
      throw new Error('Schemas must be an object');
    }
    
    const values = {};
    const errors = {};
    let hasErrors = false;
    
    // 检查循环依赖
    this.checkCircularDependencies(schemas);
    
    // 检查互斥参数
    const mutuallyExclusiveErrors = this.checkMutuallyExclusive(params, schemas);
    Object.assign(errors, mutuallyExclusiveErrors);
    if (Object.keys(mutuallyExclusiveErrors).length > 0) {
      hasErrors = true;
    }
    
    // 检查依赖参数
    const dependencyErrors = this.checkDependencies(params, schemas);
    Object.assign(errors, dependencyErrors);
    if (Object.keys(dependencyErrors).length > 0) {
      hasErrors = true;
    }
    
    // 验证每个参数
    for (const [key, schema] of Object.entries(schemas)) {
      const value = params[key];
      const result = this.validate(value, schema, params);
      
      if (result.isValid) {
        values[key] = result.value;
      } else {
        errors[key] = result.error;
        hasErrors = true;
      }
    }
    
    if (hasErrors) {
      return { isValid: false, errors };
    } else {
      return { isValid: true, values };
    }
  }

  /**
   * 检查值是否为空
   * @param {any} value - 值
   * @returns {boolean} 是否为空
   */
  isEmpty(value) {
    return value === null || value === undefined || value === '';
  }

  /**
   * 数字类型转换
   * @param {any} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 转换结果
   */
  convertToNumber(value, schema) {
    if (typeof value === 'number') {
      if (isNaN(value)) {
        return { isValid: false, error: 'Parameter must be a valid number' };
      }
      return { isValid: true, value };
    }
    
    const num = Number(value);
    if (isNaN(num)) {
      return { isValid: false, error: 'Parameter must be a valid number' };
    }
    
    return { isValid: true, value: num };
  }

  /**
   * 字符串类型转换
   * @param {any} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 转换结果
   */
  convertToString(value, schema) {
    if (typeof value === 'string') {
      return { isValid: true, value };
    }
    
    if (typeof value === 'number' || typeof value === 'boolean') {
      return { isValid: false, error: 'Parameter must be a string' };
    }
    
    return { isValid: true, value: String(value) };
  }

  /**
   * 布尔类型转换
   * @param {any} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 转换结果
   */
  convertToBoolean(value, schema) {
    if (typeof value === 'boolean') {
      return { isValid: true, value };
    }
    
    if (value === 'true' || value === 1) {
      return { isValid: true, value: true };
    }
    
    if (value === 'false' || value === 0) {
      return { isValid: true, value: false };
    }
    
    return { isValid: false, error: 'Parameter must be a boolean' };
  }

  /**
   * 日期类型转换
   * @param {any} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 转换结果
   */
  convertToDate(value, schema) {
    if (value instanceof Date) {
      if (isNaN(value.getTime())) {
        return { isValid: false, error: 'Parameter must be a valid date' };
      }
      return { isValid: true, value };
    }
    
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return { isValid: false, error: 'Parameter must be a valid date' };
    }
    
    return { isValid: true, value: date };
  }

  /**
   * 数组类型转换
   * @param {any} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 转换结果
   */
  convertToArray(value, schema) {
    if (!Array.isArray(value)) {
      return { isValid: false, error: 'Parameter must be an array' };
    }
    
    // 转换数组项类型
    if (schema.itemType) {
      const convertedItems = [];
      for (let i = 0; i < value.length; i++) {
        const itemResult = this.typeConverters[schema.itemType](value[i], {});
        if (!itemResult.isValid) {
          return { 
            isValid: false, 
            error: `Array item at index ${i} must be a valid ${schema.itemType}` 
          };
        }
        convertedItems.push(itemResult.value);
      }
      return { isValid: true, value: convertedItems };
    }
    
    return { isValid: true, value };
  }

  /**
   * 对象类型转换
   * @param {any} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 转换结果
   */
  convertToObject(value, schema) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return { isValid: false, error: 'Parameter must be an object' };
    }
    
    return { isValid: true, value };
  }

  /**
   * 数字类型验证
   * @param {number} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 验证结果
   */
  validateNumber(value, schema) {
    if (!isFinite(value)) {
      return { isValid: false, error: 'Parameter must be a finite number' };
    }
    
    return { isValid: true };
  }

  /**
   * 字符串类型验证
   * @param {string} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 验证结果
   */
  validateString(value, schema) {
    return { isValid: true };
  }

  /**
   * 布尔类型验证
   * @param {boolean} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 验证结果
   */
  validateBoolean(value, schema) {
    return { isValid: true };
  }

  /**
   * 日期类型验证
   * @param {Date} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 验证结果
   */
  validateDate(value, schema) {
    return { isValid: true };
  }

  /**
   * 数组类型验证
   * @param {Array} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 验证结果
   */
  validateArray(value, schema) {
    return { isValid: true };
  }

  /**
   * 对象类型验证
   * @param {Object} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 验证结果
   */
  validateObject(value, schema) {
    if (schema.properties) {
      for (const [propKey, propSchema] of Object.entries(schema.properties)) {
        const propValue = value[propKey];
        const propResult = this.validate(propValue, propSchema, value);
        
        if (!propResult.isValid) {
          // 格式化错误消息，移除重复的"Parameter"
          let errorMsg = propResult.error;
          if (errorMsg.startsWith('Parameter ')) {
            errorMsg = errorMsg.substring(10); // 移除"Parameter "
          }
          return { isValid: false, error: `Property ${propKey} ${errorMsg}` };
        }
      }
    }
    
    return { isValid: true };
  }

  /**
   * 范围验证
   * @param {any} value - 值
   * @param {Object} schema - 规则
   * @returns {Object} 验证结果
   */
  validateRange(value, schema) {
    // 数字范围
    if (typeof value === 'number') {
      if (schema.min !== undefined && value < schema.min) {
        return { isValid: false, error: `Parameter must be at least ${schema.min}` };
      }
      if (schema.max !== undefined && value > schema.max) {
        return { isValid: false, error: `Parameter must be at most ${schema.max}` };
      }
    }
    
    // 字符串长度
    if (typeof value === 'string') {
      if (schema.minLength !== undefined && value.length < schema.minLength) {
        return { 
          isValid: false, 
          error: `Parameter must be at least ${schema.minLength} characters long` 
        };
      }
      if (schema.maxLength !== undefined && value.length > schema.maxLength) {
        return { 
          isValid: false, 
          error: `Parameter must be at most ${schema.maxLength} characters long` 
        };
      }
    }
    
    // 数组长度
    if (Array.isArray(value)) {
      if (schema.minItems !== undefined && value.length < schema.minItems) {
        return { 
          isValid: false, 
          error: `Array must have at least ${schema.minItems} items` 
        };
      }
      if (schema.maxItems !== undefined && value.length > schema.maxItems) {
        return { 
          isValid: false, 
          error: `Array must have at most ${schema.maxItems} items` 
        };
      }
    }
    
    // 日期范围
    if (value instanceof Date) {
      if (schema.min instanceof Date && value < schema.min) {
        return { 
          isValid: false, 
          error: `Date must be after ${schema.min.toISOString()}` 
        };
      }
      if (schema.max instanceof Date && value > schema.max) {
        return { 
          isValid: false, 
          error: `Date must be before ${schema.max.toISOString()}` 
        };
      }
    }
    
    return { isValid: true };
  }

  /**
   * 检查互斥参数
   * @param {Object} params - 参数
   * @param {Object} schemas - 规则
   * @returns {Object} 错误信息
   */
  checkMutuallyExclusive(params, schemas) {
    const errors = {};
    
    for (const [key, schema] of Object.entries(schemas)) {
      if (schema.mutuallyExclusive && params[key] !== undefined) {
        for (const exclusiveKey of schema.mutuallyExclusive) {
          if (params[exclusiveKey] !== undefined) {
            errors[key] = `Parameter is mutually exclusive with: ${schema.mutuallyExclusive.join(', ')}`;
            break;
          }
        }
      }
    }
    
    return errors;
  }

  /**
   * 检查依赖参数
   * @param {Object} params - 参数
   * @param {Object} schemas - 规则
   * @returns {Object} 错误信息
   */
  checkDependencies(params, schemas) {
    const errors = {};
    
    for (const [key, schema] of Object.entries(schemas)) {
      if (schema.dependsOn && params[key] !== undefined) {
        for (const depKey of schema.dependsOn) {
          if (params[depKey] === undefined) {
            errors[key] = `Parameter depends on: ${schema.dependsOn.join(', ')}`;
            break;
          }
        }
      }
    }
    
    return errors;
  }

  /**
   * 检查循环依赖
   * @param {Object} schemas - 规则
   */
  checkCircularDependencies(schemas) {
    const visited = new Set();
    const recursionStack = new Set();
    
    const hasCycle = (key) => {
      if (recursionStack.has(key)) {
        return true;
      }
      
      if (visited.has(key)) {
        return false;
      }
      
      visited.add(key);
      recursionStack.add(key);
      
      const schema = schemas[key];
      if (schema && schema.dependsOn) {
        for (const depKey of schema.dependsOn) {
          if (hasCycle(depKey)) {
            return true;
          }
        }
      }
      
      recursionStack.delete(key);
      return false;
    };
    
    for (const key of Object.keys(schemas)) {
      if (hasCycle(key)) {
        throw new Error('Circular dependency detected');
      }
    }
  }
}

module.exports = ParameterValidator;