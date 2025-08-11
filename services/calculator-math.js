/**
 * 数学工具计算器服务
 * 提供进制转换、单位转换、百分比计算、科学计算、几何计算、数列计算、概率统计等功能
 */

const configManager = require('./config-manager');

class CalculatorMath {
  constructor(configManagerInstance = null) {
    this.configManager = configManagerInstance || configManager;
    this.cache = new Map(); // 计算结果缓存
    this.constants = null;
    this.unitConversions = null;
    this.statisticalTables = null;
  }

  /**
   * 加载数学常数配置
   */
  async loadMathConstants() {
    if (!this.constants) {
      try {
        const config = await this.configManager.getConfig('mathematics/mathematical_constants');
        this.constants = config.constants;
      } catch (error) {
        // 使用默认常数
        this.constants = {
          PI: { value: Math.PI },
          E: { value: Math.E },
          GOLDEN_RATIO: { value: 1.618033988749895 },
          SQRT_2: { value: Math.SQRT2 },
          LN_2: { value: Math.LN2 },
          LN_10: { value: Math.LN10 },
          LOG10_E: { value: Math.LOG10E },
          LOG2_E: { value: Math.LOG2E }
        };
      }
    }
    return this.constants;
  }

  /**
   * 加载单位转换配置
   */
  async loadUnitConversions() {
    if (!this.unitConversions) {
      try {
        const config = await this.configManager.getConfig('mathematics/unit_conversion_factors');
        this.unitConversions = config;
      } catch (error) {
        // 使用默认转换配置
        this.unitConversions = this.getDefaultUnitConversions();
      }
    }
    return this.unitConversions;
  }

  /**
   * 加载统计分布表
   */
  async loadStatisticalTables() {
    if (!this.statisticalTables) {
      try {
        const config = await this.configManager.getConfig('mathematics/statistical_tables');
        this.statisticalTables = config;
      } catch (error) {
        // 使用默认统计表
        this.statisticalTables = this.getDefaultStatisticalTables();
      }
    }
    return this.statisticalTables;
  }

  // ==================== 进制转换器 ====================

  /**
   * 进制转换
   * @param {string|number} value - 要转换的值
   * @param {number} fromBase - 源进制
   * @param {number} toBase - 目标进制
   * @returns {string} 转换后的值
   */
  convertBase(value, fromBase, toBase) {
    this.validateBaseInput(value, fromBase, toBase);

    const cacheKey = `base_${value}_${fromBase}_${toBase}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    let result;
    if (typeof value === 'string' && value.includes('.')) {
      result = this.convertDecimalBase(value, fromBase, toBase);
    } else {
      // 先转换为十进制
      const decimal = fromBase === 10 ? 
        (typeof value === 'number' ? value : parseFloat(value)) :
        parseInt(value.toString(), fromBase);
      
      if (isNaN(decimal)) {
        throw new Error('无效的输入值');
      }

      // 再转换为目标进制
      result = toBase === 10 ? decimal.toString() : decimal.toString(toBase).toUpperCase();
    }

    this.cache.set(cacheKey, result);
    return result;
  }

  /**
   * 小数进制转换
   */
  convertDecimalBase(value, fromBase, toBase) {
    const [integerPart, fractionalPart] = value.split('.');
    
    // 转换整数部分
    const intDecimal = fromBase === 10 ? 
      parseInt(integerPart) : 
      parseInt(integerPart, fromBase);
    
    const intResult = toBase === 10 ? 
      intDecimal.toString() : 
      intDecimal.toString(toBase).toUpperCase();

    // 转换小数部分
    let fracDecimal = 0;
    for (let i = 0; i < fractionalPart.length; i++) {
      const digit = parseInt(fractionalPart[i], fromBase);
      fracDecimal += digit / Math.pow(fromBase, i + 1);
    }

    let fracResult = '';
    if (toBase === 10) {
      fracResult = fracDecimal.toString().substring(2); // 去掉 "0."
    } else {
      // 转换小数部分到目标进制
      let temp = fracDecimal;
      for (let i = 0; i < 10 && temp > 0; i++) { // 限制精度
        temp *= toBase;
        const digit = Math.floor(temp);
        fracResult += digit.toString(toBase).toUpperCase();
        temp -= digit;
      }
    }

    return fracResult ? `${intResult}.${fracResult}` : intResult;
  }

  /**
   * 验证进制转换输入
   */
  validateBaseInput(value, fromBase, toBase) {
    if (value === null || value === undefined || value === '') {
      throw new Error('输入值不能为空');
    }

    if (fromBase < 2 || fromBase > 36 || toBase < 2 || toBase > 36) {
      throw new Error('进制必须在2-36之间');
    }

    // 验证输入值是否符合源进制
    const valueStr = value.toString().toUpperCase();
    const validChars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'.substring(0, fromBase);
    
    for (const char of valueStr.replace('.', '')) {
      if (!validChars.includes(char)) {
        throw new Error('无效的输入值');
      }
    }
  }

  // ==================== 单位转换器 ====================

  /**
   * 单位转换
   * @param {number} value - 要转换的数值
   * @param {string} fromUnit - 源单位
   * @param {string} toUnit - 目标单位
   * @returns {number} 转换后的数值
   */
  async convertUnit(value, fromUnit, toUnit) {
    this.validateNumber(value, '数值');
    
    const conversions = await this.loadUnitConversions();
    const cacheKey = `unit_${value}_${fromUnit}_${toUnit}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    let result;

    // 特殊处理温度转换
    if (this.isTemperatureUnit(fromUnit) || this.isTemperatureUnit(toUnit)) {
      result = this.convertTemperature(value, fromUnit, toUnit, conversions);
    } else {
      result = this.convertStandardUnit(value, fromUnit, toUnit, conversions);
    }

    this.cache.set(cacheKey, result);
    return result;
  }

  /**
   * 同步单位转换（用于测试）
   */
  convertUnitSync(value, fromUnit, toUnit) {
    this.validateNumber(value, '数值');
    
    const conversions = this.getDefaultUnitConversions();
    const cacheKey = `unit_${value}_${fromUnit}_${toUnit}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    let result;

    // 特殊处理温度转换
    if (this.isTemperatureUnit(fromUnit) || this.isTemperatureUnit(toUnit)) {
      result = this.convertTemperature(value, fromUnit, toUnit, conversions);
    } else {
      result = this.convertStandardUnit(value, fromUnit, toUnit, conversions);
    }

    this.cache.set(cacheKey, result);
    return result;
  }

  /**
   * 标准单位转换
   */
  convertStandardUnit(value, fromUnit, toUnit, conversions) {
    const unitType = this.findUnitType(fromUnit, conversions);
    if (!unitType) {
      throw new Error('不支持的单位');
    }

    const toUnitType = this.findUnitType(toUnit, conversions);
    if (unitType !== toUnitType) {
      throw new Error('单位类型不兼容');
    }

    const fromFactor = conversions[unitType].units[fromUnit].factor;
    const toFactor = conversions[unitType].units[toUnit].factor;

    return value * fromFactor / toFactor;
  }

  /**
   * 温度转换
   */
  convertTemperature(value, fromUnit, toUnit, conversions) {
    if (fromUnit === toUnit) return value;

    const tempConversions = conversions.temperature.conversions;
    const conversionKey = `${fromUnit}_to_${toUnit}`;

    if (tempConversions[conversionKey]) {
      return this.evaluateTemperatureFormula(tempConversions[conversionKey].formula, value, fromUnit);
    }

    // 通过摄氏度中转
    let celsius = value;
    if (fromUnit !== 'celsius') {
      const toCelsiusKey = `${fromUnit}_to_celsius`;
      if (tempConversions[toCelsiusKey]) {
        celsius = this.evaluateTemperatureFormula(tempConversions[toCelsiusKey].formula, value, fromUnit);
      }
    }

    if (toUnit === 'celsius') return celsius;

    const fromCelsiusKey = `celsius_to_${toUnit}`;
    if (tempConversions[fromCelsiusKey]) {
      return this.evaluateTemperatureFormula(tempConversions[fromCelsiusKey].formula, celsius, 'celsius');
    }

    throw new Error('不支持的温度单位转换');
  }

  /**
   * 计算温度转换公式
   */
  evaluateTemperatureFormula(formula, value, unit) {
    const variable = unit === 'celsius' ? 'C' : 
                   unit === 'fahrenheit' ? 'F' : 
                   unit === 'kelvin' ? 'K' : 'R';
    
    // 简单的公式计算器
    let expression = formula.replace(new RegExp(variable, 'g'), value.toString());
    
    // 安全的数学表达式计算
    try {
      return Function('"use strict"; return (' + expression + ')')();
    } catch (error) {
      throw new Error('温度转换公式计算错误');
    }
  }

  /**
   * 查找单位类型
   */
  findUnitType(unit, conversions) {
    for (const [type, config] of Object.entries(conversions)) {
      if (type === 'temperature') continue;
      if (config.units && config.units[unit]) {
        return type;
      }
    }
    return null;
  }

  /**
   * 判断是否为温度单位
   */
  isTemperatureUnit(unit) {
    return ['celsius', 'fahrenheit', 'kelvin', 'rankine'].includes(unit);
  }

  // ==================== 百分比计算器 ====================

  /**
   * 计算百分比
   * @param {number} part - 部分值
   * @param {number} total - 总值
   * @returns {number} 百分比
   */
  calculatePercentage(part, total) {
    this.validateNumber(part, '部分值');
    this.validateNumber(total, '总值');
    
    if (total === 0) {
      throw new Error('除数不能为零');
    }

    return (part / total) * 100;
  }

  /**
   * 根据百分比计算数值
   * @param {number} percentage - 百分比
   * @param {number} total - 总值
   * @returns {number} 计算出的数值
   */
  calculateValueFromPercentage(percentage, total) {
    this.validateNumber(percentage, '百分比');
    this.validateNumber(total, '总值');

    return (percentage / 100) * total;
  }

  /**
   * 根据百分比和部分值计算总值
   * @param {number} part - 部分值
   * @param {number} percentage - 百分比
   * @returns {number} 总值
   */
  calculateTotalFromPercentage(part, percentage) {
    this.validateNumber(part, '部分值');
    this.validateNumber(percentage, '百分比');
    
    if (percentage === 0) {
      throw new Error('百分比不能为零');
    }

    return (part / percentage) * 100;
  }

  /**
   * 计算增长率
   * @param {number} oldValue - 原值
   * @param {number} newValue - 新值
   * @returns {number} 增长率（百分比）
   */
  calculateGrowthRate(oldValue, newValue) {
    this.validateNumber(oldValue, '原值');
    this.validateNumber(newValue, '新值');
    
    if (oldValue === 0) {
      throw new Error('原值不能为零');
    }

    return ((newValue - oldValue) / oldValue) * 100;
  }

  /**
   * 计算增长后的数值
   * @param {number} originalValue - 原值
   * @param {number} growthRate - 增长率（百分比）
   * @returns {number} 增长后的数值
   */
  calculateGrowthValue(originalValue, growthRate) {
    this.validateNumber(originalValue, '原值');
    this.validateNumber(growthRate, '增长率');

    return originalValue * (1 + growthRate / 100);
  }

  /**
   * 计算原始数值
   * @param {number} finalValue - 最终值
   * @param {number} growthRate - 增长率（百分比）
   * @returns {number} 原始数值
   */
  calculateOriginalValue(finalValue, growthRate) {
    this.validateNumber(finalValue, '最终值');
    this.validateNumber(growthRate, '增长率');

    return finalValue / (1 + growthRate / 100);
  }

  /**
   * 计算折扣价格
   * @param {number} originalPrice - 原价
   * @param {number} discountRate - 折扣率（百分比）
   * @returns {number} 折扣价格
   */
  calculateDiscountPrice(originalPrice, discountRate) {
    this.validateNumber(originalPrice, '原价');
    this.validateNumber(discountRate, '折扣率');

    return originalPrice * (1 - discountRate / 100);
  }

  /**
   * 计算折扣率
   * @param {number} originalPrice - 原价
   * @param {number} discountPrice - 折扣价
   * @returns {number} 折扣率（百分比）
   */
  calculateDiscountRate(originalPrice, discountPrice) {
    this.validateNumber(originalPrice, '原价');
    this.validateNumber(discountPrice, '折扣价');
    
    if (originalPrice === 0) {
      throw new Error('原价不能为零');
    }

    return ((originalPrice - discountPrice) / originalPrice) * 100;
  }

  /**
   * 计算原价
   * @param {number} discountPrice - 折扣价
   * @param {number} discountRate - 折扣率（百分比）
   * @returns {number} 原价
   */
  calculateOriginalPrice(discountPrice, discountRate) {
    this.validateNumber(discountPrice, '折扣价');
    this.validateNumber(discountRate, '折扣率');

    return discountPrice / (1 - discountRate / 100);
  }

  /**
   * 计算比例
   * @param {number} a - 第一个数
   * @param {number} b - 第二个数
   * @param {number} c - 第三个数
   * @returns {number} 第四个数（a:b = c:x 中的x）
   */
  calculateProportion(a, b, c) {
    this.validateNumber(a, '第一个数');
    this.validateNumber(b, '第二个数');
    this.validateNumber(c, '第三个数');
    
    if (a === 0) {
      throw new Error('第一个数不能为零');
    }

    return (b * c) / a;
  }

  /**
   * 计算百分点差异
   * @param {number} value1 - 第一个百分比
   * @param {number} value2 - 第二个百分比
   * @returns {number} 百分点差异
   */
  calculatePercentagePointDifference(value1, value2) {
    this.validateNumber(value1, '第一个百分比');
    this.validateNumber(value2, '第二个百分比');

    return value2 - value1;
  }

  // ==================== 科学计算器 ====================

  /**
   * 加法
   */
  add(a, b) {
    this.validateNumber(a, '第一个数');
    this.validateNumber(b, '第二个数');
    return a + b;
  }

  /**
   * 减法
   */
  subtract(a, b) {
    this.validateNumber(a, '第一个数');
    this.validateNumber(b, '第二个数');
    return a - b;
  }

  /**
   * 乘法
   */
  multiply(a, b) {
    this.validateNumber(a, '第一个数');
    this.validateNumber(b, '第二个数');
    return a * b;
  }

  /**
   * 除法
   */
  divide(a, b) {
    this.validateNumber(a, '被除数');
    this.validateNumber(b, '除数');
    
    if (b === 0) {
      throw new Error('除数不能为零');
    }
    
    return a / b;
  }

  /**
   * 乘方
   */
  power(base, exponent) {
    this.validateNumber(base, '底数');
    this.validateNumber(exponent, '指数');
    return Math.pow(base, exponent);
  }

  /**
   * 平方根
   */
  sqrt(x) {
    this.validateNumber(x, '数值');
    
    if (x < 0) {
      throw new Error('负数不能开平方根');
    }
    
    return Math.sqrt(x);
  }

  /**
   * 立方根
   */
  cbrt(x) {
    this.validateNumber(x, '数值');
    return Math.cbrt(x);
  }

  /**
   * n次方根
   */
  nthRoot(x, n) {
    this.validateNumber(x, '数值');
    this.validateNumber(n, '次数');
    
    if (n === 0) {
      throw new Error('次数不能为零');
    }
    
    return Math.pow(x, 1 / n);
  }

  /**
   * 阶乘
   */
  factorial(n) {
    this.validateNumber(n, '数值');
    
    if (n < 0 || !Number.isInteger(n)) {
      throw new Error('阶乘的参数必须是非负整数');
    }

    const cacheKey = `factorial_${n}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }

    this.cache.set(cacheKey, result);
    return result;
  }

  /**
   * 绝对值
   */
  abs(x) {
    this.validateNumber(x, '数值');
    return Math.abs(x);
  }

  // 三角函数
  sin(x) {
    this.validateNumber(x, '角度');
    return Math.sin(x);
  }

  cos(x) {
    this.validateNumber(x, '角度');
    return Math.cos(x);
  }

  tan(x) {
    this.validateNumber(x, '角度');
    return Math.tan(x);
  }

  asin(x) {
    this.validateNumber(x, '数值');
    if (x < -1 || x > 1) {
      throw new Error('反正弦函数的定义域为[-1,1]');
    }
    return Math.asin(x);
  }

  acos(x) {
    this.validateNumber(x, '数值');
    if (x < -1 || x > 1) {
      throw new Error('反余弦函数的定义域为[-1,1]');
    }
    return Math.acos(x);
  }

  atan(x) {
    this.validateNumber(x, '数值');
    return Math.atan(x);
  }

  sinh(x) {
    this.validateNumber(x, '数值');
    return Math.sinh(x);
  }

  cosh(x) {
    this.validateNumber(x, '数值');
    return Math.cosh(x);
  }

  tanh(x) {
    this.validateNumber(x, '数值');
    return Math.tanh(x);
  }

  /**
   * 角度转弧度
   */
  degToRad(degrees) {
    this.validateNumber(degrees, '角度');
    return degrees * Math.PI / 180;
  }

  /**
   * 弧度转角度
   */
  radToDeg(radians) {
    this.validateNumber(radians, '弧度');
    return radians * 180 / Math.PI;
  }

  // 对数函数
  ln(x) {
    this.validateNumber(x, '数值');
    if (x <= 0) {
      throw new Error('对数的真数必须大于0');
    }
    return Math.log(x);
  }

  log10(x) {
    this.validateNumber(x, '数值');
    if (x <= 0) {
      throw new Error('对数的真数必须大于0');
    }
    return Math.log10(x);
  }

  log2(x) {
    this.validateNumber(x, '数值');
    if (x <= 0) {
      throw new Error('对数的真数必须大于0');
    }
    return Math.log2(x);
  }

  logBase(x, base) {
    this.validateNumber(x, '真数');
    this.validateNumber(base, '底数');
    if (x <= 0) {
      throw new Error('对数的真数必须大于0');
    }
    if (base <= 0 || base === 1) {
      throw new Error('对数的底数必须大于0且不等于1');
    }
    return Math.log(x) / Math.log(base);
  }

  // 指数函数
  exp(x) {
    this.validateNumber(x, '指数');
    return Math.exp(x);
  }

  exp10(x) {
    this.validateNumber(x, '指数');
    return Math.pow(10, x);
  }

  exp2(x) {
    this.validateNumber(x, '指数');
    return Math.pow(2, x);
  }

  // 统计函数
  mean(array) {
    this.validateArray(array, '数组');
    return array.reduce((sum, value) => sum + value, 0) / array.length;
  }

  median(array) {
    this.validateArray(array, '数组');
    const sorted = [...array].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? 
      (sorted[mid - 1] + sorted[mid]) / 2 : 
      sorted[mid];
  }

  mode(array) {
    this.validateArray(array, '数组');
    const frequency = {};
    let maxFreq = 0;
    
    array.forEach(value => {
      frequency[value] = (frequency[value] || 0) + 1;
      maxFreq = Math.max(maxFreq, frequency[value]);
    });

    const modes = Object.keys(frequency)
      .filter(key => frequency[key] === maxFreq)
      .map(Number);

    return maxFreq === 1 ? [] : modes;
  }

  standardDeviation(array) {
    this.validateArray(array, '数组');
    const avg = this.mean(array);
    const squaredDiffs = array.map(value => Math.pow(value - avg, 2));
    const variance = squaredDiffs.reduce((sum, value) => sum + value, 0) / (array.length - 1); // Sample standard deviation
    return Math.sqrt(variance);
  }

  variance(array) {
    this.validateArray(array, '数组');
    const avg = this.mean(array);
    const squaredDiffs = array.map(value => Math.pow(value - avg, 2));
    return this.mean(squaredDiffs);
  }

  permutation(n, r) {
    this.validateInteger(n, 'n');
    this.validateInteger(r, 'r');
    
    if (n < 0 || r < 0) {
      throw new Error('n和r必须是非负整数');
    }
    
    if (r > n) {
      throw new Error('r不能大于n');
    }

    return this.factorial(n) / this.factorial(n - r);
  }

  combination(n, r) {
    this.validateInteger(n, 'n');
    this.validateInteger(r, 'r');
    
    if (n < 0 || r < 0) {
      throw new Error('n和r必须是非负整数');
    }
    
    if (r > n) {
      throw new Error('r不能大于n');
    }

    return this.factorial(n) / (this.factorial(r) * this.factorial(n - r));
  }

  // ==================== 几何计算器 ====================

  // 平面图形
  circleArea(radius) {
    this.validatePositiveNumber(radius, '半径');
    return Math.PI * radius * radius;
  }

  circlePerimeter(radius) {
    this.validatePositiveNumber(radius, '半径');
    return 2 * Math.PI * radius;
  }

  rectangleArea(length, width) {
    this.validatePositiveNumber(length, '长度');
    this.validatePositiveNumber(width, '宽度');
    return length * width;
  }

  rectanglePerimeter(length, width) {
    this.validatePositiveNumber(length, '长度');
    this.validatePositiveNumber(width, '宽度');
    return 2 * (length + width);
  }

  triangleAreaByBase(base, height) {
    this.validatePositiveNumber(base, '底边');
    this.validatePositiveNumber(height, '高');
    return 0.5 * base * height;
  }

  triangleAreaBySides(a, b, c) {
    this.validatePositiveNumber(a, '边a');
    this.validatePositiveNumber(b, '边b');
    this.validatePositiveNumber(c, '边c');
    
    // 验证三角形不等式
    if (a + b <= c || a + c <= b || b + c <= a) {
      throw new Error('不能构成三角形');
    }

    // 海伦公式
    const s = (a + b + c) / 2;
    return Math.sqrt(s * (s - a) * (s - b) * (s - c));
  }

  trianglePerimeter(a, b, c) {
    this.validatePositiveNumber(a, '边a');
    this.validatePositiveNumber(b, '边b');
    this.validatePositiveNumber(c, '边c');
    return a + b + c;
  }

  trapezoidArea(upperBase, lowerBase, height) {
    this.validatePositiveNumber(upperBase, '上底');
    this.validatePositiveNumber(lowerBase, '下底');
    this.validatePositiveNumber(height, '高');
    return 0.5 * (upperBase + lowerBase) * height;
  }

  parallelogramArea(base, height) {
    this.validatePositiveNumber(base, '底边');
    this.validatePositiveNumber(height, '高');
    return base * height;
  }

  rhombusArea(diagonal1, diagonal2) {
    this.validatePositiveNumber(diagonal1, '对角线1');
    this.validatePositiveNumber(diagonal2, '对角线2');
    return 0.5 * diagonal1 * diagonal2;
  }

  regularPolygonArea(sides, sideLength) {
    this.validateInteger(sides, '边数');
    this.validatePositiveNumber(sideLength, '边长');
    
    if (sides < 3) {
      throw new Error('多边形边数必须大于等于3');
    }

    const apothem = sideLength / (2 * Math.tan(Math.PI / sides));
    const perimeter = sides * sideLength;
    return 0.5 * perimeter * apothem;
  }

  regularPolygonPerimeter(sides, sideLength) {
    this.validateInteger(sides, '边数');
    this.validatePositiveNumber(sideLength, '边长');
    
    if (sides < 3) {
      throw new Error('多边形边数必须大于等于3');
    }

    return sides * sideLength;
  }

  // 立体图形
  sphereVolume(radius) {
    this.validatePositiveNumber(radius, '半径');
    return (4 / 3) * Math.PI * Math.pow(radius, 3);
  }

  sphereSurfaceArea(radius) {
    this.validatePositiveNumber(radius, '半径');
    return 4 * Math.PI * radius * radius;
  }

  cylinderVolume(radius, height) {
    this.validatePositiveNumber(radius, '半径');
    this.validatePositiveNumber(height, '高');
    return Math.PI * radius * radius * height;
  }

  cylinderSurfaceArea(radius, height) {
    this.validatePositiveNumber(radius, '半径');
    this.validatePositiveNumber(height, '高');
    return 2 * Math.PI * radius * (radius + height);
  }

  coneVolume(radius, height) {
    this.validatePositiveNumber(radius, '半径');
    this.validatePositiveNumber(height, '高');
    return (1 / 3) * Math.PI * radius * radius * height;
  }

  coneSurfaceArea(radius, height, slantHeight) {
    this.validatePositiveNumber(radius, '半径');
    this.validatePositiveNumber(height, '高');
    this.validatePositiveNumber(slantHeight, '母线长');
    return Math.PI * radius * (radius + slantHeight);
  }

  cuboidVolume(length, width, height) {
    this.validatePositiveNumber(length, '长');
    this.validatePositiveNumber(width, '宽');
    this.validatePositiveNumber(height, '高');
    return length * width * height;
  }

  cuboidSurfaceArea(length, width, height) {
    this.validatePositiveNumber(length, '长');
    this.validatePositiveNumber(width, '宽');
    this.validatePositiveNumber(height, '高');
    return 2 * (length * width + length * height + width * height);
  }

  cubeVolume(side) {
    this.validatePositiveNumber(side, '边长');
    return Math.pow(side, 3);
  }

  cubeSurfaceArea(side) {
    this.validatePositiveNumber(side, '边长');
    return 6 * side * side;
  }

  pyramidVolume(baseArea, height) {
    this.validatePositiveNumber(baseArea, '底面积');
    this.validatePositiveNumber(height, '高');
    return (1 / 3) * baseArea * height;
  }

  // 坐标几何
  distanceBetweenPoints(x1, y1, x2, y2) {
    this.validateNumber(x1, 'x1');
    this.validateNumber(y1, 'y1');
    this.validateNumber(x2, 'x2');
    this.validateNumber(y2, 'y2');
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  }

  midpoint(x1, y1, x2, y2) {
    this.validateNumber(x1, 'x1');
    this.validateNumber(y1, 'y1');
    this.validateNumber(x2, 'x2');
    this.validateNumber(y2, 'y2');
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  }

  lineSlope(x1, y1, x2, y2) {
    this.validateNumber(x1, 'x1');
    this.validateNumber(y1, 'y1');
    this.validateNumber(x2, 'x2');
    this.validateNumber(y2, 'y2');
    
    if (x1 === x2) {
      throw new Error('两点的横坐标不能相同');
    }
    
    return (y2 - y1) / (x2 - x1);
  }

  pointToLineDistance(x0, y0, a, b, c) {
    this.validateNumber(x0, 'x0');
    this.validateNumber(y0, 'y0');
    this.validateNumber(a, 'a');
    this.validateNumber(b, 'b');
    this.validateNumber(c, 'c');
    
    return Math.abs(a * x0 + b * y0 + c) / Math.sqrt(a * a + b * b);
  }

  // ==================== 数列计算器 ====================

  // 等差数列
  arithmeticSequenceTerm(firstTerm, commonDiff, n) {
    this.validateNumber(firstTerm, '首项');
    this.validateNumber(commonDiff, '公差');
    this.validatePositiveInteger(n, '项数');
    
    return firstTerm + (n - 1) * commonDiff;
  }

  arithmeticSequenceSum(firstTerm, commonDiff, n) {
    this.validateNumber(firstTerm, '首项');
    this.validateNumber(commonDiff, '公差');
    this.validatePositiveInteger(n, '项数');
    
    return n * (2 * firstTerm + (n - 1) * commonDiff) / 2;
  }

  arithmeticSequenceTermCount(firstTerm, commonDiff, lastTerm) {
    this.validateNumber(firstTerm, '首项');
    this.validateNumber(commonDiff, '公差');
    this.validateNumber(lastTerm, '末项');
    
    if (commonDiff === 0) {
      throw new Error('公差不能为零');
    }
    
    return Math.floor((lastTerm - firstTerm) / commonDiff) + 1;
  }

  arithmeticSequenceCommonDifference(firstTerm, lastTerm, n) {
    this.validateNumber(firstTerm, '首项');
    this.validateNumber(lastTerm, '末项');
    this.validatePositiveInteger(n, '项数');
    
    if (n === 1) {
      throw new Error('项数不能为1');
    }
    
    return (lastTerm - firstTerm) / (n - 1);
  }

  // 等比数列
  geometricSequenceTerm(firstTerm, commonRatio, n) {
    this.validateNumber(firstTerm, '首项');
    this.validateNumber(commonRatio, '公比');
    this.validatePositiveInteger(n, '项数');
    
    return firstTerm * Math.pow(commonRatio, n - 1);
  }

  geometricSequenceSum(firstTerm, commonRatio, n) {
    this.validateNumber(firstTerm, '首项');
    this.validateNumber(commonRatio, '公比');
    this.validatePositiveInteger(n, '项数');
    
    if (commonRatio === 1) {
      throw new Error('当公比为1时，需要特殊处理');
    }
    
    return firstTerm * (1 - Math.pow(commonRatio, n)) / (1 - commonRatio);
  }

  geometricSeriesInfiniteSum(firstTerm, commonRatio) {
    this.validateNumber(firstTerm, '首项');
    this.validateNumber(commonRatio, '公比');
    
    if (Math.abs(commonRatio) >= 1) {
      throw new Error('公比的绝对值必须小于1');
    }
    
    return firstTerm / (1 - commonRatio);
  }

  geometricSequenceCommonRatio(firstTerm, nthTerm, n) {
    this.validateNumber(firstTerm, '首项');
    this.validateNumber(nthTerm, '第n项');
    this.validatePositiveInteger(n, '项数');
    
    if (firstTerm === 0) {
      throw new Error('首项不能为零');
    }
    
    return Math.pow(nthTerm / firstTerm, 1 / (n - 1));
  }

  // 斐波那契数列
  fibonacciTerm(n) {
    this.validatePositiveInteger(n, '项数');
    
    const cacheKey = `fibonacci_${n}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    let result;
    if (n <= 2) {
      result = 1;
    } else {
      let a = 1, b = 1;
      for (let i = 3; i <= n; i++) {
        [a, b] = [b, a + b];
      }
      result = b;
    }

    this.cache.set(cacheKey, result);
    return result;
  }

  fibonacciSequence(n) {
    this.validatePositiveInteger(n, '项数');
    
    const sequence = [];
    for (let i = 1; i <= n; i++) {
      sequence.push(this.fibonacciTerm(i));
    }
    return sequence;
  }

  fibonacciSum(n) {
    this.validatePositiveInteger(n, '项数');
    
    return this.fibonacciTerm(n + 2) - 1;
  }

  // 其他数列
  squareSequenceTerm(n) {
    this.validatePositiveInteger(n, '项数');
    return n * n;
  }

  squareSequenceSum(n) {
    this.validatePositiveInteger(n, '项数');
    return n * (n + 1) * (2 * n + 1) / 6;
  }

  cubeSequenceTerm(n) {
    this.validatePositiveInteger(n, '项数');
    return n * n * n;
  }

  cubeSequenceSum(n) {
    this.validatePositiveInteger(n, '项数');
    const sum = n * (n + 1) / 2;
    return sum * sum;
  }

  triangularNumber(n) {
    this.validatePositiveInteger(n, '项数');
    return n * (n + 1) / 2;
  }

  // ==================== 概率统计计算器 ====================

  probability(favorableOutcomes, totalOutcomes) {
    this.validateInteger(favorableOutcomes, '有利结果数');
    this.validateInteger(totalOutcomes, '总结果数');
    
    if (totalOutcomes === 0) {
      throw new Error('总结果数不能为零');
    }
    
    if (favorableOutcomes < 0 || favorableOutcomes > totalOutcomes) {
      throw new Error('有利结果数必须在0到总结果数之间');
    }
    
    return favorableOutcomes / totalOutcomes;
  }

  binomialProbability(n, k, p) {
    this.validateInteger(n, 'n');
    this.validateInteger(k, 'k');
    this.validateNumber(p, '概率p');
    
    if (p < 0 || p > 1) {
      throw new Error('概率必须在0到1之间');
    }
    
    if (k < 0 || k > n) {
      throw new Error('k必须在0到n之间');
    }
    
    const binomialCoeff = this.combination(n, k);
    return binomialCoeff * Math.pow(p, k) * Math.pow(1 - p, n - k);
  }

  poissonProbability(k, lambda) {
    this.validateInteger(k, 'k');
    this.validateNumber(lambda, 'λ');
    
    if (k < 0) {
      throw new Error('k必须是非负整数');
    }
    
    if (lambda <= 0) {
      throw new Error('λ必须大于0');
    }
    
    return (Math.pow(lambda, k) * Math.exp(-lambda)) / this.factorial(k);
  }

  normalProbabilityDensity(x, mean, stdDev) {
    this.validateNumber(x, 'x');
    this.validateNumber(mean, '均值');
    this.validateNumber(stdDev, '标准差');
    
    if (stdDev <= 0) {
      throw new Error('标准差必须大于0');
    }
    
    const coefficient = 1 / (stdDev * Math.sqrt(2 * Math.PI));
    const exponent = -0.5 * Math.pow((x - mean) / stdDev, 2);
    return coefficient * Math.exp(exponent);
  }

  standardNormalCDF(z) {
    this.validateNumber(z, 'z值');
    
    // 使用近似公式计算标准正态分布的累积分布函数
    const a1 =  0.254829592;
    const a2 = -0.284496736;
    const a3 =  1.421413741;
    const a4 = -1.453152027;
    const a5 =  1.061405429;
    const p  =  0.3275911;
    
    const sign = z < 0 ? -1 : 1;
    z = Math.abs(z) / Math.sqrt(2);
    
    const t = 1 / (1 + p * z);
    const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-z * z);
    
    return 0.5 * (1 + sign * y);
  }

  tTest(sample, populationMean) {
    this.validateArray(sample, '样本');
    this.validateNumber(populationMean, '总体均值');
    
    if (sample.length === 0) {
      throw new Error('样本大小必须大于0');
    }
    
    const sampleMean = this.mean(sample);
    const sampleStdDev = this.standardDeviation(sample);
    const n = sample.length;
    
    const tStatistic = (sampleMean - populationMean) / (sampleStdDev / Math.sqrt(n));
    const degreesOfFreedom = n - 1;
    
    // 简化的p值计算（实际应用中需要更精确的计算）
    const pValue = 2 * (1 - this.standardNormalCDF(Math.abs(tStatistic)));
    
    return {
      tStatistic,
      degreesOfFreedom,
      pValue,
      sampleMean,
      sampleStdDev
    };
  }

  chiSquareTest(observed, expected) {
    this.validateArray(observed, '观察值');
    this.validateArray(expected, '期望值');
    
    if (observed.length !== expected.length) {
      throw new Error('观察值和期望值数组长度必须相同');
    }
    
    let chiSquare = 0;
    for (let i = 0; i < observed.length; i++) {
      if (expected[i] === 0) {
        throw new Error('期望值不能为0');
      }
      chiSquare += Math.pow(observed[i] - expected[i], 2) / expected[i];
    }
    
    const degreesOfFreedom = observed.length - 1;
    
    // 简化的p值计算
    const pValue = 1 - this.standardNormalCDF(Math.sqrt(2 * chiSquare) - Math.sqrt(2 * degreesOfFreedom - 1));
    
    return {
      chiSquare,
      degreesOfFreedom,
      pValue
    };
  }

  fTest(sample1, sample2) {
    this.validateArray(sample1, '样本1');
    this.validateArray(sample2, '样本2');
    
    if (sample1.length === 0 || sample2.length === 0) {
      throw new Error('样本大小必须大于0');
    }
    
    const var1 = this.variance(sample1);
    const var2 = this.variance(sample2);
    
    const fStatistic = var1 / var2;
    const df1 = sample1.length - 1;
    const df2 = sample2.length - 1;
    
    // 简化的p值计算
    const pValue = 0.05; // 占位符，实际需要查F分布表
    
    return {
      fStatistic,
      df1,
      df2,
      pValue
    };
  }

  linearRegression(x, y) {
    this.validateArray(x, 'x数组');
    this.validateArray(y, 'y数组');
    
    if (x.length !== y.length) {
      throw new Error('x和y数组长度必须相同');
    }
    
    if (x.length < 2) {
      throw new Error('样本大小必须大于1');
    }
    
    const n = x.length;
    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
    const sumXX = x.reduce((sum, val) => sum + val * val, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // 计算R²
    const meanY = sumY / n;
    const totalSumSquares = y.reduce((sum, val) => sum + Math.pow(val - meanY, 2), 0);
    const residualSumSquares = y.reduce((sum, val, i) => {
      const predicted = slope * x[i] + intercept;
      return sum + Math.pow(val - predicted, 2);
    }, 0);
    
    const rSquared = 1 - (residualSumSquares / totalSumSquares);
    
    return {
      slope,
      intercept,
      rSquared
    };
  }

  correlationCoefficient(x, y) {
    this.validateArray(x, 'x数组');
    this.validateArray(y, 'y数组');
    
    if (x.length !== y.length) {
      throw new Error('x和y数组长度必须相同');
    }
    
    const n = x.length;
    const meanX = this.mean(x);
    const meanY = this.mean(y);
    
    let numerator = 0;
    let sumXSquared = 0;
    let sumYSquared = 0;
    
    for (let i = 0; i < n; i++) {
      const xDiff = x[i] - meanX;
      const yDiff = y[i] - meanY;
      numerator += xDiff * yDiff;
      sumXSquared += xDiff * xDiff;
      sumYSquared += yDiff * yDiff;
    }
    
    const denominator = Math.sqrt(sumXSquared * sumYSquared);
    return denominator === 0 ? 0 : numerator / denominator;
  }

  meanConfidenceInterval(sample, confidenceLevel) {
    this.validateArray(sample, '样本');
    this.validateNumber(confidenceLevel, '置信水平');
    
    if (confidenceLevel <= 0 || confidenceLevel >= 1) {
      throw new Error('置信水平必须在0到1之间');
    }
    
    const sampleMean = this.mean(sample);
    const sampleStdDev = this.standardDeviation(sample);
    const n = sample.length;
    
    // 使用t分布临界值（简化处理）
    const alpha = 1 - confidenceLevel;
    const tCritical = this.getTCriticalValue(n - 1, alpha / 2);
    
    const margin = tCritical * sampleStdDev / Math.sqrt(n);
    
    return {
      lowerBound: sampleMean - margin,
      upperBound: sampleMean + margin,
      margin
    };
  }

  proportionConfidenceInterval(successes, total, confidenceLevel) {
    this.validateInteger(successes, '成功次数');
    this.validateInteger(total, '总次数');
    this.validateNumber(confidenceLevel, '置信水平');
    
    if (total === 0) {
      throw new Error('总次数不能为0');
    }
    
    const proportion = successes / total;
    const alpha = 1 - confidenceLevel;
    const zCritical = this.getZCriticalValue(alpha / 2);
    
    const margin = zCritical * Math.sqrt(proportion * (1 - proportion) / total);
    
    return {
      lowerBound: Math.max(0, proportion - margin),
      upperBound: Math.min(1, proportion + margin),
      margin
    };
  }

  // ==================== 辅助方法 ====================

  /**
   * 获取t分布临界值（简化版本）
   */
  getTCriticalValue(df, alpha) {
    // 简化的t分布临界值表
    const tTable = {
      1: { 0.025: 12.706, 0.05: 6.314 },
      2: { 0.025: 4.303, 0.05: 2.920 },
      5: { 0.025: 2.571, 0.05: 2.015 },
      10: { 0.025: 2.228, 0.05: 1.812 },
      30: { 0.025: 2.042, 0.05: 1.697 }
    };
    
    // 找到最接近的自由度
    const availableDf = Object.keys(tTable).map(Number).sort((a, b) => a - b);
    let closestDf = availableDf[availableDf.length - 1];
    
    for (const dfValue of availableDf) {
      if (df <= dfValue) {
        closestDf = dfValue;
        break;
      }
    }
    
    return tTable[closestDf][alpha] || 1.96; // 默认使用正态分布近似
  }

  /**
   * 获取z分布临界值
   */
  getZCriticalValue(alpha) {
    const zTable = {
      0.005: 2.576,
      0.01: 2.326,
      0.025: 1.96,
      0.05: 1.645
    };
    
    return zTable[alpha] || 1.96;
  }

  /**
   * 数字格式化（支持国际化）
   */
  formatNumber(number, locale = 'zh-CN') {
    this.validateNumber(number, '数字');
    
    try {
      return new Intl.NumberFormat(locale).format(number);
    } catch (error) {
      return number.toString();
    }
  }

  /**
   * 获取默认单位转换配置
   */
  getDefaultUnitConversions() {
    return {
      length: {
        base_unit: 'm',
        units: {
          mm: { factor: 0.001 },
          cm: { factor: 0.01 },
          m: { factor: 1 },
          km: { factor: 1000 },
          inch: { factor: 0.0254 },
          ft: { factor: 0.3048 },
          yard: { factor: 0.9144 },
          mile: { factor: 1609.344 }
        }
      },
      weight: {
        base_unit: 'kg',
        units: {
          g: { factor: 0.001 },
          kg: { factor: 1 },
          lb: { factor: 0.453592 },
          oz: { factor: 0.0283495 }
        }
      },
      temperature: {
        conversions: {
          celsius_to_fahrenheit: { formula: 'C * 9/5 + 32' },
          fahrenheit_to_celsius: { formula: '(F - 32) * 5/9' },
          celsius_to_kelvin: { formula: 'C + 273.15' },
          kelvin_to_celsius: { formula: 'K - 273.15' }
        }
      }
    };
  }

  /**
   * 获取默认统计表
   */
  getDefaultStatisticalTables() {
    return {
      tDistribution: {},
      chiSquareDistribution: {},
      fDistribution: {},
      normalDistribution: {}
    };
  }

  // ==================== 验证方法 ====================

  validateNumber(value, name) {
    if (typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
      throw new Error(`无效的数值: ${name}`);
    }
  }

  validatePositiveNumber(value, name) {
    this.validateNumber(value, name);
    if (value < 0) {
      throw new Error(`${name}不能为负数`);
    }
  }

  validateInteger(value, name) {
    this.validateNumber(value, name);
    if (!Number.isInteger(value)) {
      throw new Error(`${name}必须是整数`);
    }
  }

  validatePositiveInteger(value, name) {
    this.validateInteger(value, name);
    if (value <= 0) {
      throw new Error(`${name}必须是正整数`);
    }
  }

  validateArray(array, name) {
    if (!Array.isArray(array) || array.length === 0) {
      throw new Error(`${name}必须是非空数组`);
    }
    
    array.forEach((value, index) => {
      this.validateNumber(value, `${name}[${index}]`);
    });
  }
}

module.exports = CalculatorMath;