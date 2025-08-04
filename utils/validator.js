/**
 * 数据验证工具
 * 提供各种数据类型验证、格式验证和业务规则验证功能
 */

/**
 * 参数类型验证
 */

/**
 * 验证是否为数字类型
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为有效数字
 */
function isNumber(value) {
  if (value === null || value === undefined) {
    return false;
  }
  
  // 排除非原始类型（除了字符串）
  if (typeof value === 'object' || typeof value === 'function' || typeof value === 'symbol') {
    return false;
  }
  
  // 处理字符串数字
  if (typeof value === 'string') {
    value = value.trim();
    if (value === '') {
      return false;
    }
  }
  
  const num = Number(value);
  return !isNaN(num) && isFinite(num);
}

/**
 * 验证是否为字符串类型
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为字符串
 */
function isString(value) {
  return typeof value === 'string';
}

/**
 * 验证是否为有效日期
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为有效日期
 */
function isDate(value) {
  if (value === null || value === undefined) {
    return false;
  }
  
  let date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string') {
    date = new Date(value);
  } else {
    return false;
  }
  
  return date instanceof Date && !isNaN(date.getTime());
}

/**
 * 验证是否为数组类型
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为数组
 */
function isArray(value) {
  return Array.isArray(value);
}

/**
 * 验证是否为对象类型（不包括数组和null）
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为对象
 */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * 验证是否为布尔类型
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为布尔值
 */
function isBoolean(value) {
  return typeof value === 'boolean';
}

/**
 * 数值范围验证
 */

/**
 * 验证数值是否大于等于最小值
 * @param {any} value - 待验证的值
 * @param {number} min - 最小值
 * @returns {boolean} 是否满足最小值要求
 */
function isMin(value, min) {
  if (!isNumber(value)) {
    return false;
  }
  return Number(value) >= min;
}

/**
 * 验证数值是否小于等于最大值
 * @param {any} value - 待验证的值
 * @param {number} max - 最大值
 * @returns {boolean} 是否满足最大值要求
 */
function isMax(value, max) {
  if (!isNumber(value)) {
    return false;
  }
  return Number(value) <= max;
}

/**
 * 验证数值是否在指定范围内
 * @param {any} value - 待验证的值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {boolean} 是否在范围内
 */
function isInRange(value, min, max) {
  if (!isNumber(value)) {
    return false;
  }
  const num = Number(value);
  return num >= min && num <= max;
}

/**
 * 验证数值的小数位数是否不超过指定位数
 * @param {any} value - 待验证的值
 * @param {number} maxDecimals - 最大小数位数
 * @returns {boolean} 是否满足精度要求
 */
function hasMaxDecimals(value, maxDecimals) {
  if (!isNumber(value)) {
    return false;
  }
  
  const str = String(value);
  const decimalIndex = str.indexOf('.');
  
  if (decimalIndex === -1) {
    return true; // 整数
  }
  
  const decimalPlaces = str.length - decimalIndex - 1;
  return decimalPlaces <= maxDecimals;
}

/**
 * 格式验证
 */

/**
 * 验证邮箱格式
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为有效邮箱格式
 */
function isEmail(value) {
  if (!isString(value) || value.trim() === '') {
    return false;
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value.trim());
}

/**
 * 验证中国大陆手机号格式
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为有效手机号格式
 */
function isPhoneNumber(value) {
  if (!isString(value)) {
    return false;
  }
  
  // 去除可能的国际区号前缀
  let phone = value.replace(/^\+86/, '');
  
  // 中国大陆手机号：1开头，第二位是3-9，总共11位数字
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

/**
 * 验证身份证号格式
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为有效身份证号格式
 */
function isIdCard(value) {
  if (!isString(value)) {
    return false;
  }
  
  // 15位或18位身份证号
  const idCard15Regex = /^\d{15}$/;
  const idCard18Regex = /^\d{17}[\dXx]$/;
  
  return idCard15Regex.test(value) || idCard18Regex.test(value);
}

/**
 * 验证URL格式
 * @param {any} value - 待验证的值
 * @returns {boolean} 是否为有效URL格式
 */
function isUrl(value) {
  if (!isString(value) || value.trim() === '') {
    return false;
  }
  
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * 业务规则验证
 */

/**
 * 验证税率是否在合理范围内（0-45%）
 * @param {any} value - 待验证的税率
 * @returns {boolean} 是否为有效税率
 */
function isTaxRate(value) {
  return isNumber(value) && isInRange(value, 0, 45);
}

/**
 * 验证年龄是否在合理范围内（0-150岁）
 * @param {any} value - 待验证的年龄
 * @returns {boolean} 是否为有效年龄
 */
function isValidAge(value) {
  return isNumber(value) && isInRange(value, 0, 150) && Number.isInteger(Number(value));
}

/**
 * 验证工资是否在合理范围内（0-1000000元）
 * @param {any} value - 待验证的工资
 * @returns {boolean} 是否为有效工资
 */
function isValidSalary(value) {
  return isNumber(value) && isInRange(value, 0, 1000000);
}

/**
 * 社保缴费基数配置
 */
const socialInsuranceConfig = {
  beijing: { min: 5869, max: 34554 },
  shanghai: { min: 7310, max: 36549 },
  guangzhou: { min: 5986, max: 29922 },
  shenzhen: { min: 7778, max: 38892 }
};

/**
 * 验证社保缴费基数是否在指定城市的合理范围内
 * @param {any} value - 待验证的缴费基数
 * @param {string} city - 城市代码
 * @returns {boolean} 是否为有效缴费基数
 */
function isValidSocialInsuranceBase(value, city) {
  if (!isNumber(value) || !isString(city)) {
    return false;
  }
  
  const config = socialInsuranceConfig[city.toLowerCase()];
  if (!config) {
    return false;
  }
  
  return isInRange(value, config.min, config.max);
}

/**
 * 验证房贷利率是否在合理范围内（1-10%）
 * @param {any} value - 待验证的利率
 * @returns {boolean} 是否为有效房贷利率
 */
function isMortgageRate(value) {
  return isNumber(value) && isInRange(value, 1, 10);
}

/**
 * 验证必需参数
 * @param {Object} params - 参数对象
 * @param {Array} requiredFields - 必需字段数组
 * @param {string} message - 错误消息
 * @throws {Error} 当缺少必需参数时抛出错误
 */
function validateRequired(params, requiredFields, message = '缺少必需参数') {
  if (!params || typeof params !== 'object') {
    throw new Error(message);
  }
  
  for (const field of requiredFields) {
    if (params[field] === undefined || params[field] === null) {
      throw new Error(`${message}: ${field}`);
    }
  }
}

/**
 * 验证正数
 * @param {any} value - 待验证的值
 * @param {string} message - 错误消息
 * @throws {Error} 当值不是正数时抛出错误
 */
function validatePositiveNumber(value, message = '必须是正数') {
  if (!isNumber(value) || Number(value) <= 0) {
    throw new Error(message);
  }
}

/**
 * 验证枚举值
 * @param {any} value - 待验证的值
 * @param {Array} validValues - 有效值数组
 * @param {string} message - 错误消息
 * @throws {Error} 当值不在有效范围内时抛出错误
 */
function validateEnum(value, validValues, message = '无效的枚举值') {
  if (!validValues.includes(value)) {
    throw new Error(`${message}: ${value}`);
  }
}

// 导出所有验证函数
module.exports = {
  // 类型验证
  isNumber,
  isString,
  isDate,
  isArray,
  isObject,
  isBoolean,
  
  // 数值范围验证
  isMin,
  isMax,
  isInRange,
  hasMaxDecimals,
  
  // 格式验证
  isEmail,
  isPhoneNumber,
  isIdCard,
  isUrl,
  
  // 业务规则验证
  isTaxRate,
  isValidAge,
  isValidSalary,
  isValidSocialInsuranceBase,
  isMortgageRate,
  
  // 验证函数
  validateRequired,
  validatePositiveNumber,
  validateEnum
};