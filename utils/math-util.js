/**
 * 数学计算工具
 * 提供基础数学运算、统计计算、金融计算、几何计算功能
 */

/**
 * 数值验证和转换
 */

/**
 * 验证是否为有效数值
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为有效数值
 */
function isValidNumber(value) {
  if (value === null || value === undefined) {
    return false;
  }
  
  if (typeof value === 'number') {
    return !isNaN(value) && isFinite(value);
  }
  
  if (typeof value === 'string') {
    if (value.trim() === '') {
      return false;
    }
    const num = Number(value);
    return !isNaN(num) && isFinite(num);
  }
  
  return false;
}

/**
 * 转换为数值
 * @param {any} value - 待转换的值
 * @returns {number} 转换后的数值
 */
function toNumber(value) {
  if (value === null || value === undefined) {
    return NaN;
  }
  
  if (typeof value === 'number') {
    return value;
  }
  
  if (typeof value === 'string') {
    if (value.trim() === '') {
      return NaN;
    }
    return Number(value);
  }
  
  return NaN;
}

/**
 * 基础数学运算
 */

/**
 * 安全加法（处理浮点数精度问题）
 * @param {any} a - 加数
 * @param {any} b - 被加数
 * @returns {number} 计算结果
 */
function safeAdd(a, b) {
  const numA = toNumber(a);
  const numB = toNumber(b);
  
  if (isNaN(numA) || isNaN(numB)) {
    return NaN;
  }
  
  // 处理浮点数精度问题
  const decimalPlacesA = getDecimalPlaces(numA);
  const decimalPlacesB = getDecimalPlaces(numB);
  const maxDecimalPlaces = Math.max(decimalPlacesA, decimalPlacesB);
  const multiplier = Math.pow(10, maxDecimalPlaces);
  
  return (Math.round(numA * multiplier) + Math.round(numB * multiplier)) / multiplier;
}

/**
 * 安全减法
 * @param {any} a - 被减数
 * @param {any} b - 减数
 * @returns {number} 计算结果
 */
function safeSubtract(a, b) {
  const numA = toNumber(a);
  const numB = toNumber(b);
  
  if (isNaN(numA) || isNaN(numB)) {
    return NaN;
  }
  
  // 处理浮点数精度问题
  const decimalPlacesA = getDecimalPlaces(numA);
  const decimalPlacesB = getDecimalPlaces(numB);
  const maxDecimalPlaces = Math.max(decimalPlacesA, decimalPlacesB);
  const multiplier = Math.pow(10, maxDecimalPlaces);
  
  return (Math.round(numA * multiplier) - Math.round(numB * multiplier)) / multiplier;
}

/**
 * 安全乘法
 * @param {any} a - 乘数
 * @param {any} b - 被乘数
 * @returns {number} 计算结果
 */
function safeMultiply(a, b) {
  const numA = toNumber(a);
  const numB = toNumber(b);
  
  if (isNaN(numA) || isNaN(numB)) {
    return NaN;
  }
  
  // 对于极小数值，直接使用原生乘法
  if (Math.abs(numA) < 1e-100 || Math.abs(numB) < 1e-100) {
    return numA * numB;
  }
  
  // 处理浮点数精度问题
  const decimalPlacesA = getDecimalPlaces(numA);
  const decimalPlacesB = getDecimalPlaces(numB);
  const totalDecimalPlaces = decimalPlacesA + decimalPlacesB;
  const multiplier = Math.pow(10, totalDecimalPlaces);
  
  return (Math.round(numA * Math.pow(10, decimalPlacesA)) * Math.round(numB * Math.pow(10, decimalPlacesB))) / multiplier;
}

/**
 * 安全除法
 * @param {any} a - 被除数
 * @param {any} b - 除数
 * @returns {number} 计算结果
 */
function safeDivide(a, b) {
  const numA = toNumber(a);
  const numB = toNumber(b);
  
  if (isNaN(numA) || isNaN(numB)) {
    return NaN;
  }
  
  return numA / numB;
}

/**
 * 幂运算
 * @param {any} base - 底数
 * @param {any} exponent - 指数
 * @returns {number} 计算结果
 */
function power(base, exponent) {
  const numBase = toNumber(base);
  const numExponent = toNumber(exponent);
  
  if (isNaN(numBase) || isNaN(numExponent)) {
    return NaN;
  }
  
  return Math.pow(numBase, numExponent);
}

/**
 * 开方运算
 * @param {any} value - 被开方数
 * @returns {number} 计算结果
 */
function sqrt(value) {
  const num = toNumber(value);
  
  if (isNaN(num)) {
    return NaN;
  }
  
  return Math.sqrt(num);
}

/**
 * 绝对值
 * @param {any} value - 数值
 * @returns {number} 绝对值
 */
function abs(value) {
  const num = toNumber(value);
  
  if (isNaN(num)) {
    return NaN;
  }
  
  return Math.abs(num);
}

/**
 * 四舍五入
 * @param {any} value - 数值
 * @param {number} decimals - 小数位数，默认0
 * @returns {number} 四舍五入后的数值
 */
function round(value, decimals = 0) {
  const num = toNumber(value);
  
  if (isNaN(num)) {
    return NaN;
  }
  
  const decimalPlaces = toNumber(decimals);
  if (isNaN(decimalPlaces) || decimalPlaces < 0) {
    return Math.round(num);
  }
  
  const multiplier = Math.pow(10, decimalPlaces);
  return Math.round(num * multiplier) / multiplier;
}

/**
 * 获取小数位数
 * @param {number} num - 数值
 * @returns {number} 小数位数
 */
function getDecimalPlaces(num) {
  if (Math.floor(num) === num) return 0;
  const str = num.toString();
  if (str.indexOf('.') !== -1 && str.indexOf('e-') === -1) {
    return str.split('.')[1].length;
  } else if (str.indexOf('e-') !== -1) {
    const parts = str.split('e-');
    return parseInt(parts[1], 10);
  }
  return 0;
}

/**
 * 统计计算
 */

/**
 * 求和
 * @param {Array} array - 数值数组
 * @returns {number} 求和结果
 */
function sum(array) {
  if (!Array.isArray(array)) {
    return 0;
  }
  
  let total = 0;
  for (const item of array) {
    const num = toNumber(item);
    if (!isNaN(num)) {
      total = safeAdd(total, num);
    }
  }
  
  return total;
}

/**
 * 平均值
 * @param {Array} array - 数值数组
 * @returns {number} 平均值
 */
function average(array) {
  if (!Array.isArray(array)) {
    return NaN;
  }
  
  const validNumbers = array.filter(item => isValidNumber(item));
  
  if (validNumbers.length === 0) {
    return NaN;
  }
  
  return sum(validNumbers) / validNumbers.length;
}

/**
 * 中位数
 * @param {Array} array - 数值数组
 * @returns {number} 中位数
 */
function median(array) {
  if (!Array.isArray(array)) {
    return NaN;
  }
  
  const validNumbers = array.filter(item => isValidNumber(item)).map(item => toNumber(item));
  
  if (validNumbers.length === 0) {
    return NaN;
  }
  
  const sorted = validNumbers.sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  
  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  } else {
    return sorted[middle];
  }
}

/**
 * 最大值
 * @param {Array} array - 数值数组
 * @returns {number} 最大值
 */
function max(array) {
  if (!Array.isArray(array)) {
    return -Infinity;
  }
  
  const validNumbers = array.filter(item => isValidNumber(item)).map(item => toNumber(item));
  
  if (validNumbers.length === 0) {
    return -Infinity;
  }
  
  return Math.max(...validNumbers);
}

/**
 * 最小值
 * @param {Array} array - 数值数组
 * @returns {number} 最小值
 */
function min(array) {
  if (!Array.isArray(array)) {
    return Infinity;
  }
  
  const validNumbers = array.filter(item => isValidNumber(item)).map(item => toNumber(item));
  
  if (validNumbers.length === 0) {
    return Infinity;
  }
  
  return Math.min(...validNumbers);
}

/**
 * 方差
 * @param {Array} array - 数值数组
 * @returns {number} 方差
 */
function variance(array) {
  if (!Array.isArray(array)) {
    return NaN;
  }
  
  const validNumbers = array.filter(item => isValidNumber(item)).map(item => toNumber(item));
  
  if (validNumbers.length === 0) {
    return NaN;
  }
  
  if (validNumbers.length === 1) {
    return 0;
  }
  
  const mean = average(validNumbers);
  const squaredDifferences = validNumbers.map(num => Math.pow(num - mean, 2));
  
  // 使用样本方差公式 (n-1)，而不是总体方差公式 (n)
  return sum(squaredDifferences) / (validNumbers.length - 1);
}

/**
 * 标准差
 * @param {Array} array - 数值数组
 * @returns {number} 标准差
 */
function standardDeviation(array) {
  const varianceValue = variance(array);
  
  if (isNaN(varianceValue)) {
    return NaN;
  }
  
  return Math.sqrt(varianceValue);
}

/**
 * 金融计算
 */

/**
 * 复利计算
 * @param {any} principal - 本金
 * @param {any} rate - 年利率（小数形式）
 * @param {any} compoundFrequency - 复利频率（每年复利次数）
 * @param {any} time - 时间（年）
 * @returns {number} 复利后的金额
 */
function compoundInterest(principal, rate, compoundFrequency, time) {
  const p = toNumber(principal);
  const r = toNumber(rate);
  const n = toNumber(compoundFrequency);
  const t = toNumber(time);
  
  if (isNaN(p) || isNaN(r) || isNaN(n) || isNaN(t)) {
    return NaN;
  }
  
  if (n <= 0 || t < 0) {
    return NaN;
  }
  
  if (t === 0) {
    return p;
  }
  
  if (r === 0) {
    return p;
  }
  
  return p * Math.pow(1 + r / n, n * t);
}

/**
 * 现值计算
 * @param {any} futureValue - 未来值
 * @param {any} rate - 折现率
 * @param {any} time - 时间
 * @returns {number} 现值
 */
function presentValue(futureValue, rate, time) {
  const fv = toNumber(futureValue);
  const r = toNumber(rate);
  const t = toNumber(time);
  
  if (isNaN(fv) || isNaN(r) || isNaN(t)) {
    return NaN;
  }
  
  if (t < 0) {
    return NaN;
  }
  
  if (t === 0) {
    return fv;
  }
  
  if (r === 0) {
    return fv;
  }
  
  return fv / Math.pow(1 + r, t);
}

/**
 * 年金现值计算
 * @param {any} payment - 年金支付额
 * @param {any} rate - 利率
 * @param {any} periods - 期数
 * @returns {number} 年金现值
 */
function annuityPresentValue(payment, rate, periods) {
  const pmt = toNumber(payment);
  const r = toNumber(rate);
  const n = toNumber(periods);
  
  if (isNaN(pmt) || isNaN(r) || isNaN(n)) {
    return NaN;
  }
  
  if (n <= 0) {
    return NaN;
  }
  
  if (pmt === 0) {
    return 0;
  }
  
  if (r === 0) {
    return pmt * n;
  }
  
  return pmt * (1 - Math.pow(1 + r, -n)) / r;
}

/**
 * 月供计算
 * @param {any} principal - 贷款本金
 * @param {any} annualRate - 年利率
 * @param {any} paymentsPerYear - 每年还款次数
 * @param {any} years - 贷款年数
 * @returns {number} 月供金额
 */
function monthlyPayment(principal, annualRate, paymentsPerYear, years) {
  const p = toNumber(principal);
  const r = toNumber(annualRate);
  const n = toNumber(paymentsPerYear);
  const t = toNumber(years);
  
  if (isNaN(p) || isNaN(r) || isNaN(n) || isNaN(t)) {
    return NaN;
  }
  
  if (n <= 0 || t <= 0) {
    return NaN;
  }
  
  if (p === 0) {
    return 0;
  }
  
  if (r === 0) {
    return p / (n * t);
  }
  
  const monthlyRate = r / n;
  const totalPayments = n * t;
  
  return p * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / (Math.pow(1 + monthlyRate, totalPayments) - 1);
}

/**
 * 几何计算
 */

/**
 * 圆面积
 * @param {any} radius - 半径
 * @returns {number} 面积
 */
function circleArea(radius) {
  const r = toNumber(radius);
  
  if (isNaN(r) || r < 0) {
    return NaN;
  }
  
  return Math.PI * r * r;
}

/**
 * 圆周长
 * @param {any} radius - 半径
 * @returns {number} 周长
 */
function circlePerimeter(radius) {
  const r = toNumber(radius);
  
  if (isNaN(r) || r < 0) {
    return NaN;
  }
  
  return 2 * Math.PI * r;
}

/**
 * 矩形面积
 * @param {any} length - 长度
 * @param {any} width - 宽度
 * @returns {number} 面积
 */
function rectangleArea(length, width) {
  const l = toNumber(length);
  const w = toNumber(width);
  
  if (isNaN(l) || isNaN(w) || l < 0 || w < 0) {
    return NaN;
  }
  
  return l * w;
}

/**
 * 矩形周长
 * @param {any} length - 长度
 * @param {any} width - 宽度
 * @returns {number} 周长
 */
function rectanglePerimeter(length, width) {
  const l = toNumber(length);
  const w = toNumber(width);
  
  if (isNaN(l) || isNaN(w) || l < 0 || w < 0) {
    return NaN;
  }
  
  return 2 * (l + w);
}

/**
 * 三角形面积
 * @param {any} base - 底边
 * @param {any} height - 高
 * @returns {number} 面积
 */
function triangleArea(base, height) {
  const b = toNumber(base);
  const h = toNumber(height);
  
  if (isNaN(b) || isNaN(h) || b < 0 || h < 0) {
    return NaN;
  }
  
  return 0.5 * b * h;
}

/**
 * 球体积
 * @param {any} radius - 半径
 * @returns {number} 体积
 */
function sphereVolume(radius) {
  const r = toNumber(radius);
  
  if (isNaN(r) || r < 0) {
    return NaN;
  }
  
  return (4 / 3) * Math.PI * r * r * r;
}

/**
 * 圆柱体积
 * @param {any} radius - 半径
 * @param {any} height - 高度
 * @returns {number} 体积
 */
function cylinderVolume(radius, height) {
  const r = toNumber(radius);
  const h = toNumber(height);
  
  if (isNaN(r) || isNaN(h) || r < 0 || h < 0) {
    return NaN;
  }
  
  return Math.PI * r * r * h;
}

/**
 * 数值处理
 */

/**
 * 范围限制
 * @param {any} value - 数值
 * @param {any} min - 最小值
 * @param {any} max - 最大值
 * @returns {number} 限制后的数值
 */
function clamp(value, min, max) {
  const num = toNumber(value);
  const minNum = toNumber(min);
  const maxNum = toNumber(max);
  
  if (isNaN(num) || isNaN(minNum) || isNaN(maxNum)) {
    return NaN;
  }
  
  if (minNum > maxNum) {
    return NaN;
  }
  
  return Math.min(Math.max(num, minNum), maxNum);
}

/**
 * 生成范围内的随机整数
 * @param {any} min - 最小值（包含）
 * @param {any} max - 最大值（包含）
 * @returns {number} 随机整数
 */
function randomBetween(min, max) {
  const minNum = toNumber(min);
  const maxNum = toNumber(max);
  
  if (isNaN(minNum) || isNaN(maxNum)) {
    return NaN;
  }
  
  if (minNum > maxNum) {
    return NaN;
  }
  
  if (minNum === maxNum) {
    return minNum;
  }
  
  return Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum;
}

/**
 * 生成范围内的随机浮点数
 * @param {any} min - 最小值（包含）
 * @param {any} max - 最大值（不包含）
 * @returns {number} 随机浮点数
 */
function randomFloat(min, max) {
  const minNum = toNumber(min);
  const maxNum = toNumber(max);
  
  if (isNaN(minNum) || isNaN(maxNum)) {
    return NaN;
  }
  
  if (minNum > maxNum) {
    return NaN;
  }
  
  if (minNum === maxNum) {
    return minNum;
  }
  
  return Math.random() * (maxNum - minNum) + minNum;
}

// 导出所有数学计算函数
module.exports = {
  // 数值验证和转换
  isValidNumber,
  toNumber,
  
  // 基础数学运算
  safeAdd,
  safeSubtract,
  safeMultiply,
  safeDivide,
  power,
  sqrt,
  abs,
  round,
  
  // 统计计算
  sum,
  average,
  median,
  max,
  min,
  variance,
  standardDeviation,
  
  // 金融计算
  compoundInterest,
  presentValue,
  annuityPresentValue,
  monthlyPayment,
  
  // 几何计算
  circleArea,
  circlePerimeter,
  rectangleArea,
  rectanglePerimeter,
  triangleArea,
  sphereVolume,
  cylinderVolume,
  
  // 数值处理
  clamp,
  randomBetween,
  randomFloat
};