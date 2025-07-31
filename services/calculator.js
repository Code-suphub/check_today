/**
 * 计算器核心服务
 * 整合公式解析器和参数验证器，提供完整的计算功能
 */

const FormulaParser = require('./calculator-formula-parser');
const ParameterValidator = require('./calculator-parameter-validator');

class Calculator {
  constructor() {
    this.parser = new FormulaParser();
    this.validator = new ParameterValidator();
    this.history = [];
    this.cache = new Map();
    this.maxHistorySize = 100;
    this.maxCacheSize = 1000;
  }

  /**
   * 基础计算方法
   * @param {string} formula - 计算公式
   * @param {Object} variables - 变量值
   * @param {Object} options - 格式化选项
   * @returns {Object} 计算结果
   */
  calculate(formula, variables = {}, options = {}) {
    try {
      // 检查缓存
      const cacheKey = this.getCacheKey(formula, variables);
      if (this.cache.has(cacheKey)) {
        const cachedResult = this.cache.get(cacheKey);
        return this.formatResult(cachedResult, options);
      }

      // 解析和计算
      const result = this.parser.parse(formula, variables);
      
      // 生成计算步骤
      const steps = this.generateSteps(formula, variables, result);
      
      // 创建结果对象
      const calculationResult = {
        success: true,
        result: result,
        formula: formula,
        steps: steps
      };
      
      if (Object.keys(variables).length > 0) {
        calculationResult.variables = variables;
      }
      
      // 缓存结果
      this.cacheResult(cacheKey, calculationResult);
      
      // 添加到历史记录
      this.addToHistory(calculationResult);
      
      // 格式化并返回结果
      return this.formatResult(calculationResult, options);
      
    } catch (error) {
      const errorResult = {
        success: false,
        error: this.formatError(error),
        formula: formula
      };
      
      if (Object.keys(variables).length > 0) {
        errorResult.variables = variables;
      }
      
      return errorResult;
    }
  }

  /**
   * 带参数验证的计算方法
   * @param {string} formula - 计算公式
   * @param {Object} params - 参数对象
   * @param {Object} schemas - 验证规则
   * @param {Object} options - 格式化选项
   * @returns {Object} 计算结果
   */
  calculateWithValidation(formula, params, schemas, options = {}) {
    try {
      // 参数验证
      const validationResult = this.validator.validateMultiple(params, schemas);
      
      if (!validationResult.isValid) {
        return {
          success: false,
          errors: validationResult.errors
        };
      }
      
      // 使用验证后的参数进行计算
      return this.calculate(formula, validationResult.values, options);
      
    } catch (error) {
      return {
        success: false,
        error: this.formatError(error),
        formula: formula
      };
    }
  }

  /**
   * 复利计算器
   * @param {Object} params - 参数
   * @returns {Object} 计算结果
   */
  compoundInterest(params) {
    const schema = {
      principal: { type: 'number', required: true, min: 0 },
      rate: { type: 'number', required: true, min: 0, max: 1 },
      compoundFrequency: { type: 'number', required: false, default: 1, min: 1 },
      time: { type: 'number', required: true, min: 0 }
    };
    
    const formula = 'principal * (1 + rate / compoundFrequency) ^ (compoundFrequency * time)';
    const options = { format: 'currency', currency: 'CNY', precision: 2 };
    
    const result = this.calculateWithValidation(formula, params, schema, options);
    
    if (result.success) {
      // 添加详细分解
      result.breakdown = {
        principal: result.variables.principal,
        interest: result.result - result.variables.principal,
        totalReturn: result.result
      };
    }
    
    return result;
  }

  /**
   * 月供计算器
   * @param {Object} params - 参数
   * @returns {Object} 计算结果
   */
  monthlyPayment(params) {
    const schema = {
      principal: { type: 'number', required: true, min: 0 },
      annualRate: { type: 'number', required: true, min: 0, max: 1 },
      years: { type: 'number', required: true, min: 0 }
    };
    
    // 先验证基础参数
    const validationResult = this.validator.validateMultiple(params, schema);
    if (!validationResult.isValid) {
      return {
        success: false,
        errors: validationResult.errors
      };
    }
    
    // 计算月利率和总月数
    const monthlyRate = validationResult.values.annualRate / 12;
    const totalMonths = validationResult.values.years * 12;
    
    const variables = {
      ...validationResult.values,
      monthlyRate,
      totalMonths
    };
    
    const formula = '(principal * monthlyRate * (1 + monthlyRate) ^ totalMonths) / ((1 + monthlyRate) ^ totalMonths - 1)';
    const options = { format: 'currency', currency: 'CNY', precision: 2 };
    
    const result = this.calculate(formula, variables, options);
    
    if (result.success) {
      const totalPayment = result.result * totalMonths;
      const totalInterest = totalPayment - validationResult.values.principal;
      
      result.breakdown = {
        monthlyPayment: result.result,
        totalPayment: totalPayment,
        totalInterest: totalInterest
      };
    }
    
    return result;
  }

  /**
   * 个人所得税计算器
   * @param {Object} params - 参数
   * @returns {Object} 计算结果
   */
  personalIncomeTax(params) {
    const schema = {
      monthlyIncome: { type: 'number', required: true, min: 0 },
      basicDeduction: { type: 'number', required: false, default: 5000, min: 0 },
      socialInsurance: { type: 'number', required: false, default: 0, min: 0 },
      additionalDeductions: { type: 'number', required: false, default: 0, min: 0 }
    };
    
    const validationResult = this.validator.validateMultiple(params, schema);
    if (!validationResult.isValid) {
      return {
        success: false,
        errors: validationResult.errors
      };
    }
    
    const variables = validationResult.values;
    const taxableIncome = variables.monthlyIncome - variables.basicDeduction - variables.socialInsurance - variables.additionalDeductions;
    
    // 个人所得税税率表
    const taxBrackets = [
      { min: 0, max: 3000, rate: 0.03, deduction: 0 },
      { min: 3000, max: 12000, rate: 0.1, deduction: 210 },
      { min: 12000, max: 25000, rate: 0.2, deduction: 1410 },
      { min: 25000, max: 35000, rate: 0.25, deduction: 2660 },
      { min: 35000, max: 55000, rate: 0.3, deduction: 4410 },
      { min: 55000, max: 80000, rate: 0.35, deduction: 7160 },
      { min: 80000, max: Infinity, rate: 0.45, deduction: 15160 }
    ];
    
    let tax = 0;
    let breakdown = [];
    
    if (taxableIncome > 0) {
      for (const bracket of taxBrackets) {
        if (taxableIncome > bracket.min) {
          const taxableInThisBracket = Math.min(taxableIncome, bracket.max) - bracket.min;
          const taxInThisBracket = taxableInThisBracket * bracket.rate;
          
          if (taxInThisBracket > 0) {
            breakdown.push({
              range: `${bracket.min} - ${bracket.max === Infinity ? '∞' : bracket.max}`,
              rate: `${(bracket.rate * 100).toFixed(0)}%`,
              tax: taxInThisBracket
            });
          }
          
          if (taxableIncome <= bracket.max) {
            tax = taxableIncome * bracket.rate - bracket.deduction;
            break;
          }
        }
      }
    }
    
    const result = {
      success: true,
      result: Math.max(0, tax),
      formatted: this.formatCurrency(Math.max(0, tax)),
      formula: 'calculateTaxByBrackets(taxableIncome)',
      variables: {
        ...variables,
        taxableIncome
      },
      steps: this.generateTaxSteps(variables, taxableIncome, tax),
      breakdown: {
        taxableIncome,
        taxBrackets: breakdown,
        totalTax: Math.max(0, tax),
        afterTaxIncome: variables.monthlyIncome - Math.max(0, tax)
      }
    };
    
    this.addToHistory(result);
    return result;
  }

  /**
   * 生成计算步骤
   * @param {string} formula - 公式
   * @param {Object} variables - 变量
   * @param {number} result - 结果
   * @returns {Array} 步骤数组
   */
  generateSteps(formula, variables, result) {
    const steps = [];
    
    // 如果有变量，显示变量值
    if (Object.keys(variables).length > 0) {
      const varSteps = Object.entries(variables)
        .map(([key, value]) => `${key} = ${value}`)
        .join(', ');
      steps.push(varSteps);
    }
    
    // 简化的步骤生成（实际实现中可以更复杂）
    if (formula.includes('+') || formula.includes('-') || formula.includes('*') || formula.includes('/')) {
      // 对于复杂表达式，显示最终计算
      steps.push(`${formula} = ${result}`);
    } else {
      // 对于简单表达式，直接显示结果
      steps.push(result.toString());
    }
    
    return steps;
  }

  /**
   * 生成税务计算步骤
   * @param {Object} variables - 变量
   * @param {number} taxableIncome - 应税收入
   * @param {number} tax - 税额
   * @returns {Array} 步骤数组
   */
  generateTaxSteps(variables, taxableIncome, tax) {
    const steps = [];
    
    steps.push(`月收入: ${variables.monthlyIncome}`);
    steps.push(`基本减除费用: ${variables.basicDeduction}`);
    steps.push(`社保公积金: ${variables.socialInsurance}`);
    steps.push(`专项附加扣除: ${variables.additionalDeductions}`);
    steps.push(`应税收入: ${variables.monthlyIncome} - ${variables.basicDeduction} - ${variables.socialInsurance} - ${variables.additionalDeductions} = ${taxableIncome}`);
    
    if (taxableIncome > 0) {
      steps.push(`个人所得税: ${Math.max(0, tax)}`);
    } else {
      steps.push('应税收入为0，无需缴税');
    }
    
    return steps;
  }

  /**
   * 格式化错误信息
   * @param {Error} error - 错误对象
   * @returns {string} 格式化的错误信息
   */
  formatError(error) {
    const message = error.message;
    
    // 根据错误类型添加前缀
    if (message.includes('Invalid character') || 
        message.includes('Mismatched parentheses') ||
        message.includes('Consecutive operators') ||
        message.includes('Unexpected') ||
        message.includes('Empty expression')) {
      return `Formula syntax error: ${message}`;
    }
    
    if (message.includes('Math domain error')) {
      return message;
    }
    
    if (message.includes('Division by zero')) {
      return message;
    }
    
    if (message.includes('Undefined variable')) {
      return message;
    }
    
    return message;
  }

  /**
   * 格式化计算结果
   * @param {Object} result - 计算结果
   * @param {Object} options - 格式化选项
   * @returns {Object} 格式化后的结果
   */
  formatResult(result, options) {
    if (!result.success || !options.format) {
      return result;
    }
    
    const formatted = this.formatNumber(result.result, options);
    return {
      ...result,
      formatted: formatted
    };
  }

  /**
   * 格式化数字
   * @param {number} value - 数值
   * @param {Object} options - 格式化选项
   * @returns {string} 格式化后的字符串
   */
  formatNumber(value, options) {
    const { format, precision = 2, currency = 'CNY' } = options;
    
    switch (format) {
      case 'currency':
        return this.formatCurrency(value, currency, precision);
      case 'percentage':
        return this.formatPercentage(value, precision);
      case 'scientific':
        return value.toExponential(precision);
      default:
        return value.toFixed(precision);
    }
  }

  /**
   * 格式化货币
   * @param {number} value - 数值
   * @param {string} currency - 货币类型
   * @param {number} precision - 精度
   * @returns {string} 格式化后的货币字符串
   */
  formatCurrency(value, currency = 'CNY', precision = 2) {
    const formatted = value.toFixed(precision);
    const withCommas = formatted.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    
    switch (currency) {
      case 'CNY':
        return `¥${withCommas}`;
      case 'USD':
        return `$${withCommas}`;
      case 'EUR':
        return `€${withCommas}`;
      default:
        return withCommas;
    }
  }

  /**
   * 格式化百分比
   * @param {number} value - 数值
   * @param {number} precision - 精度
   * @returns {string} 格式化后的百分比字符串
   */
  formatPercentage(value, precision = 1) {
    return `${(value * 100).toFixed(precision)}%`;
  }

  /**
   * 生成缓存键
   * @param {string} formula - 公式
   * @param {Object} variables - 变量
   * @returns {string} 缓存键
   */
  getCacheKey(formula, variables) {
    const varsStr = JSON.stringify(variables);
    return `${formula}|${varsStr}`;
  }

  /**
   * 缓存计算结果
   * @param {string} key - 缓存键
   * @param {Object} result - 计算结果
   */
  cacheResult(key, result) {
    // 如果缓存已满，删除最旧的条目
    if (this.cache.size >= this.maxCacheSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    
    this.cache.set(key, result);
  }

  /**
   * 添加到历史记录
   * @param {Object} result - 计算结果
   */
  addToHistory(result) {
    const historyItem = {
      ...result,
      timestamp: Date.now()
    };
    
    this.history.unshift(historyItem);
    
    // 限制历史记录大小
    if (this.history.length > this.maxHistorySize) {
      this.history = this.history.slice(0, this.maxHistorySize);
    }
  }

  /**
   * 获取计算历史
   * @returns {Array} 历史记录数组
   */
  getHistory() {
    return [...this.history];
  }

  /**
   * 清除计算历史
   */
  clearHistory() {
    this.history = [];
  }

  /**
   * 清除计算缓存
   */
  clearCache() {
    this.cache.clear();
  }
}

module.exports = Calculator;