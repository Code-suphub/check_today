/**
 * 税率计算器API服务
 * 封装与后端calculator-service的交互
 */

const config = require('../backend/config.js');

/**
 * 计算月度薪资（五险一金和个税）
 * @param {Object} params 计算参数
 * @param {string} params.cityCode 城市代码 (如: 'shanghai', 'beijing', 'default')
 * @param {number} params.baseSalary 基本工资
 * @param {number} params.month 月份 (1-12)
 * @param {number} params.housingFundRate 公积金比例 (0.05-0.12)
 * @param {number} params.bonus 奖金（可选）
 * @param {number} params.otherIncome 其他收入（可选）
 * @param {boolean} params.hasSupplementaryFund 是否有补充公积金（可选）
 * @param {number} params.supplementaryFundRate 补充公积金比例（可选）
 * @param {boolean} params.hasAnnuity 是否有企业年金（可选）
 * @param {number} params.annuityRate 企业年金比例（可选）
 * @param {number} params.yearEndBonus 年终奖（可选）
 * @param {string} params.yearEndBonusType 年终奖计税方式：'separate'单独计税或'combined'合并计税（可选）
 * @param {number} params.accumulatedSalary 累计工资薪金（可选）
 * @param {number} params.accumulatedTax 累计已缴税额（可选）
 * @returns {Promise<Object>} 计算结果
 */
function calculateSalary(params) {
  return new Promise((resolve, reject) => {
    const url = config.getCalculatorUrl('SALARY');
    
    // 构建请求体
    const requestBody = {
      city_code: params.cityCode || 'default',
      base_salary: params.baseSalary,
      month: params.month || 1,
      housing_fund_rate: params.housingFundRate || 0.07
    };
    
    // 添加可选参数
    if (params.bonus !== undefined) requestBody.bonus = params.bonus;
    if (params.otherIncome !== undefined) requestBody.other_income = params.otherIncome;
    if (params.hasSupplementaryFund !== undefined) requestBody.has_supplementary_fund = params.hasSupplementaryFund;
    if (params.supplementaryFundRate !== undefined) requestBody.supplementary_fund_rate = params.supplementaryFundRate;
    if (params.hasAnnuity !== undefined) requestBody.has_annuity = params.hasAnnuity;
    if (params.annuityRate !== undefined) requestBody.annuity_rate = params.annuityRate;
    if (params.yearEndBonus !== undefined) requestBody.year_end_bonus = params.yearEndBonus;
    if (params.yearEndBonusType !== undefined) requestBody.year_end_bonus_type = params.yearEndBonusType;
    if (params.accumulatedSalary !== undefined) requestBody.accumulated_salary = params.accumulatedSalary;
    if (params.accumulatedTax !== undefined) requestBody.accumulated_tax = params.accumulatedTax;
    
    wx.request({
      url: url,
      method: 'POST',
      data: requestBody,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject({
            code: res.statusCode,
            message: res.data.message || '计算失败'
          });
        }
      },
      fail: (err) => {
        reject({
          code: -1,
          message: err.errMsg || '网络请求失败'
        });
      }
    });
  });
}

/**
 * 获取城市费率配置
 * @param {string} cityCode 城市代码
 * @param {number} year 年份（可选，默认当前年份）
 * @returns {Promise<Object>} 城市费率配置
 */
function getCityRates(cityCode, year) {
  return new Promise((resolve, reject) => {
    const baseUrl = config.getCalculatorUrl('CITY_RATES');
    let url = `${baseUrl}/${cityCode}`;
    
    if (year) {
      url += `?year=${year}`;
    }
    
    wx.request({
      url: url,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject({
            code: res.statusCode,
            message: res.data.message || '获取费率失败'
          });
        }
      },
      fail: (err) => {
        reject({
          code: -1,
          message: err.errMsg || '网络请求失败'
        });
      }
    });
  });
}

/**
 * 保存薪资计算记录
 * @param {Object} params 记录参数
 * @param {string} params.cityCode 城市代码
 * @param {number} params.year 年份
 * @param {number} params.month 月份
 * @param {Object} params.detail 薪资详情
 * @returns {Promise<Object>} 保存结果
 */
function saveSalaryRecord(params) {
  return new Promise((resolve, reject) => {
    const url = config.getCalculatorUrl('SAVE_RECORD');
    
    wx.request({
      url: url,
      method: 'POST',
      data: {
        city_code: params.cityCode,
        year: params.year,
        month: params.month,
        detail: params.detail
      },
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject({
            code: res.statusCode,
            message: res.data.message || '保存失败'
          });
        }
      },
      fail: (err) => {
        reject({
          code: -1,
          message: err.errMsg || '网络请求失败'
        });
      }
    });
  });
}

/**
 * 获取薪资计算历史记录
 * @param {Object} params 查询参数
 * @param {number} params.year 年份（可选）
 * @param {number} params.month 月份（可选）
 * @param {number} params.limit 限制数量（可选）
 * @returns {Promise<Object>} 历史记录
 */
function getSalaryRecords(params = {}) {
  return new Promise((resolve, reject) => {
    let url = config.getCalculatorUrl('GET_RECORDS');
    const queryParams = [];
    
    if (params.year) queryParams.push(`year=${params.year}`);
    if (params.month) queryParams.push(`month=${params.month}`);
    if (params.limit) queryParams.push(`limit=${params.limit}`);
    
    if (queryParams.length > 0) {
      url += '?' + queryParams.join('&');
    }
    
    wx.request({
      url: url,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject({
            code: res.statusCode,
            message: res.data.message || '获取记录失败'
          });
        }
      },
      fail: (err) => {
        reject({
          code: -1,
          message: err.errMsg || '网络请求失败'
        });
      }
    });
  });
}

/**
 * 获取年度薪资汇总
 * @param {number} year 年份
 * @returns {Promise<Object>} 年度汇总数据
 */
function getYearSummary(year) {
  return new Promise((resolve, reject) => {
    const url = config.getCalculatorUrl('YEAR_SUMMARY') + `?year=${year}`;
    
    wx.request({
      url: url,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject({
            code: res.statusCode,
            message: res.data.message || '获取汇总失败'
          });
        }
      },
      fail: (err) => {
        reject({
          code: -1,
          message: err.errMsg || '网络请求失败'
        });
      }
    });
  });
}

/**
 * 转换城市代码
 * 将小程序的城市代码转换为后端API的城市代码
 * @param {string} miniappCityCode 小程序城市代码
 * @returns {string} 后端API城市代码
 */
function convertCityCode(miniappCityCode) {
  const cityCodeMap = {
    'default': 'default',
    'shanghai': 'shanghai',
    'beijing': 'beijing',
    'guangzhou': 'guangzhou',
    'shenzhen': 'shenzhen'
  };
  
  return cityCodeMap[miniappCityCode] || 'default';
}

/**
 * 转换后端响应为小程序格式
 * @param {Object} apiResponse 后端API响应
 * @returns {Object} 小程序格式的数据
 */
function convertApiResponseToMiniapp(apiResponse) {
  if (!apiResponse || !apiResponse.detail) {
    return null;
  }
  
  const detail = apiResponse.detail;
  
  return {
    grossSalary: detail.base_salary + (detail.bonus || 0),
    netSalary: detail.net_salary,
    totalTax: (detail.personal_insurance?.total || 0) + (detail.company_insurance?.total || 0) + (detail.personal_tax || 0),
    companyTotal: detail.company_insurance?.total || 0,
    personalTotal: (detail.personal_insurance?.total || 0) + (detail.personal_tax || 0),
    details: {
      pension: {
        company: detail.company_insurance?.pension || 0,
        personal: detail.personal_insurance?.pension || 0
      },
      medical: {
        company: detail.company_insurance?.medical || 0,
        personal: detail.personal_insurance?.medical || 0
      },
      unemployment: {
        company: detail.company_insurance?.unemployment || 0,
        personal: detail.personal_insurance?.unemployment || 0
      },
      injury: {
        company: detail.company_insurance?.injury || 0,
        personal: detail.personal_insurance?.injury || 0
      },
      maternity: {
        company: detail.company_insurance?.maternity || 0,
        personal: detail.personal_insurance?.maternity || 0
      },
      housingFund: {
        company: detail.company_insurance?.housing_fund || 0,
        personal: detail.personal_insurance?.housing_fund || 0
      },
      supplementaryFund: {
        company: detail.company_insurance?.supplementary_fund || 0,
        personal: detail.personal_insurance?.supplementary_fund || 0
      },
      incomeTax: detail.personal_tax || 0,
      specialDeductions: 0 // 后端API暂不支持，使用默认值
    }
  };
}

module.exports = {
  calculateSalary,
  getCityRates,
  saveSalaryRecord,
  getSalaryRecords,
  getYearSummary,
  convertCityCode,
  convertApiResponseToMiniapp
};
