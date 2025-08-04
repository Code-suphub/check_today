/**
 * 配置管理器 - WeChat Mini Program版本
 * 负责配置文件的加载、缓存和管理
 */

/**
 * 配置管理器类
 */
class ConfigManager {
  constructor() {
    // 内存缓存
    this.cache = new Map();
    
    // 预定义的配置数据
    this.predefinedConfigs = {
      // 医疗保险配置
      'insurance/medical_insurance/beijing/employee_medical.json': () => {
        return {
          "region": "beijing",
          "insuranceType": "employee",
          "version": "2024.1",
          "updateTime": "2024-01-01",
          "outpatient": {
            "deductible": 1800,
            "maxPaymentLimit": 20000,
            "reimbursementRates": {
              "tertiary": 0.70,
              "secondary": 0.80,
              "primary": 0.90
            }
          },
          "inpatient": {
            "deductible": {
              "tertiary": 1300,
              "secondary": 800,
              "primary": 500
            },
            "reimbursementRates": {
              "tertiary": 0.85,
              "secondary": 0.87,
              "primary": 0.90
            }
          }
        };
      },
      'insurance/medical_insurance/shanghai/employee_medical.json': () => {
        return {
          "region": "shanghai",
          "insuranceType": "employee",
          "outpatient": {
            "deductible": 1500,
            "maxPaymentLimit": 25000
          },
          "inpatient": {
            "deductible": {
              "tertiary": 1200,
              "secondary": 700,
              "primary": 400
            }
          }
        };
      },
      'insurance/medical_insurance/beijing/drug_catalog.json': () => {
        return {
          "region": "beijing",
          "version": "2024.1",
          "categoryA": {
            "name": "甲类药品",
            "personalPaymentRate": 0,
            "reimbursable": true
          },
          "categoryB": {
            "name": "乙类药品",
            "personalPaymentRate": 0.1,
            "reimbursable": true
          },
          "categoryC": {
            "name": "丙类药品",
            "personalPaymentRate": 1.0,
            "reimbursable": false
          }
        };
      },
      'insurance/medical_insurance/beijing/catastrophic_insurance.json': () => {
        return {
          "region": "beijing",
          "version": "2024.1",
          "deductible": 20000,
          "reimbursementRates": {
            "segments": [
              {
                "min": 20000,
                "max": 50000,
                "rate": 0.60
              },
              {
                "min": 50000,
                "max": 100000,
                "rate": 0.70
              },
              {
                "min": 100000,
                "max": null,
                "rate": 0.80
              }
            ]
          }
        };
      },
      'tax_brackets': () => {
        return {
          "version": "2024",
          "updateTime": 1704067200000,
          "description": "个人所得税七级超额累进税率表",
          "taxBrackets": [
            {
              "level": 1,
              "minIncome": 0,
              "maxIncome": 36000,
              "taxRate": 0.03,
              "quickDeduction": 0,
              "description": "不超过36,000元的部分"
            },
            {
              "level": 2,
              "minIncome": 36000,
              "maxIncome": 144000,
              "taxRate": 0.10,
              "quickDeduction": 2520,
              "description": "超过36,000元至144,000元的部分"
            },
            {
              "level": 3,
              "minIncome": 144000,
              "maxIncome": 300000,
              "taxRate": 0.20,
              "quickDeduction": 16920,
              "description": "超过144,000元至300,000元的部分"
            },
            {
              "level": 4,
              "minIncome": 300000,
              "maxIncome": 420000,
              "taxRate": 0.25,
              "quickDeduction": 31920,
              "description": "超过300,000元至420,000元的部分"
            },
            {
              "level": 5,
              "minIncome": 420000,
              "maxIncome": 660000,
              "taxRate": 0.30,
              "quickDeduction": 52920,
              "description": "超过420,000元至660,000元的部分"
            },
            {
              "level": 6,
              "minIncome": 660000,
              "maxIncome": 960000,
              "taxRate": 0.35,
              "quickDeduction": 85920,
              "description": "超过660,000元至960,000元的部分"
            },
            {
              "level": 7,
              "minIncome": 960000,
              "maxIncome": null,
              "taxRate": 0.45,
              "quickDeduction": 181920,
              "description": "超过960,000元的部分"
            }
          ]
        };
      },
      'deductions': () => {
        return {
          "version": "2024",
          "updateTime": 1704067200000,
          "description": "个人所得税专项扣除标准",
          "basicDeduction": {
            "amount": 5000,
            "description": "基本减除费用",
            "unit": "元/月"
          },
          "socialInsurance": {
            "pension": {
              "rate": 0.08,
              "description": "养老保险个人缴费部分"
            },
            "medical": {
              "rate": 0.02,
              "description": "医疗保险个人缴费部分"
            },
            "unemployment": {
              "rate": 0.002,
              "description": "失业保险个人缴费部分"
            },
            "housingFund": {
              "minRate": 0.05,
              "maxRate": 0.12,
              "description": "住房公积金个人缴费部分"
            }
          }
        };
      },
      'additional_deductions': () => {
        return {
          "version": "2024",
          "updateTime": 1704067200000,
          "description": "个人所得税专项附加扣除标准",
          "childEducation": {
            "amount": 1000,
            "description": "子女教育",
            "unit": "元/月/子女",
            "scope": "学前教育至博士研究生"
          },
          "continuingEducation": {
            "academicEducation": {
              "amount": 400,
              "description": "学历教育",
              "unit": "元/月"
            },
            "professionalQualification": {
              "amount": 3600,
              "description": "职业资格教育",
              "unit": "元/年"
            }
          },
          "seriousIllness": {
            "threshold": 15000,
            "maxAmount": 80000,
            "description": "大病医疗",
            "unit": "元/年",
            "note": "超过15000元部分，最高80000元"
          },
          "housingLoanInterest": {
            "amount": 1000,
            "description": "住房贷款利息",
            "unit": "元/月",
            "maxPeriod": 240,
            "note": "首套房贷，最长20年"
          },
          "housingRent": {
            "tier1Cities": {
              "amount": 1500,
              "description": "直辖市、省会城市、计划单列市",
              "unit": "元/月"
            },
            "tier2Cities": {
              "amount": 1100,
              "description": "市辖区户籍人口超过100万的城市",
              "unit": "元/月"
            },
            "tier3Cities": {
              "amount": 800,
              "description": "其他城市",
              "unit": "元/月"
            }
          },
          "elderlySupport": {
            "onlyChild": {
              "amount": 2000,
              "description": "独生子女",
              "unit": "元/月"
            },
            "nonOnlyChild": {
              "maxAmount": 1000,
              "description": "非独生子女分摊",
              "unit": "元/月",
              "note": "每人分摊不超过1000元"
            }
          }
        };
      },
      'regional_insurance_rates': () => {
        return {
          "version": "2024",
          "updateTime": 1704067200000,
          "description": "地域化五险一金费率配置",
          "default": {
            "pension": 0.08,
            "medical": 0.02,
            "unemployment": 0.002,
            "housingFund": 0.12,
            "workInjury": 0.002,
            "maternity": 0.008,
            "region": "全国默认"
          },
          "beijing": {
            "pension": 0.08,
            "medical": 0.02,
            "unemployment": 0.002,
            "housingFund": 0.12,
            "workInjury": 0.002,
            "maternity": 0.008,
            "region": "北京市",
            "minBase": 5869,
            "maxBase": 31884
          },
          "shanghai": {
            "pension": 0.08,
            "medical": 0.02,
            "unemployment": 0.005,
            "housingFund": 0.07,
            "workInjury": 0.002,
            "maternity": 0.01,
            "region": "上海市",
            "minBase": 6520,
            "maxBase": 36549
          },
          "regions": [
            { "code": "default", "name": "全国默认", "description": "适用于大部分地区的默认费率" },
            { "code": "beijing", "name": "北京市", "description": "北京市社保公积金费率" },
            { "code": "shanghai", "name": "上海市", "description": "上海市社保公积金费率" },
            { "code": "guangzhou", "name": "广州市", "description": "广州市社保公积金费率" },
            { "code": "shenzhen", "name": "深圳市", "description": "深圳市社保公积金费率" }
          ]
        };
      },
      'calculator_categories': () => {
        // 直接返回配置数据，避免require JSON文件的问题
        return [
          {
            "id": "tax",
            "name": "税务计算",
            "icon": "💰",
            "description": "个人所得税、企业所得税、增值税等税务计算工具",
            "calculators": [
              {
                "id": "personal-income-tax",
                "name": "个人所得税计算器",
                "description": "计算工资薪金、劳务报酬等个人所得税",
                "icon": "🧮",
                "tags": ["税务", "个人", "工资", "薪金", "劳务"],
                "popular": true
              }
            ]
          },
          {
            "id": "finance",
            "name": "金融理财",
            "icon": "🏦",
            "description": "房贷、投资收益、存款利息等金融计算工具",
            "calculators": [
              {
                "id": "mortgage-calculator",
                "name": "房贷计算器",
                "description": "等额本息、等额本金房贷计算",
                "icon": "🏠",
                "tags": ["房贷", "等额本息", "等额本金", "利息"],
                "popular": true
              }
            ]
          }
        ];
      },
      
      'medical/drug_category_help': () => {
        return {
          "version": "2024.1",
          "lastUpdated": "2024-08-02",
          "description": "医保药品分类详细说明",
          "categories": {
            "A": {
              "name": "甲类药品",
              "shortName": "甲类",
              "description": "临床治疗必需、使用广泛、疗效确切、同类药品中价格较低的药品",
              "reimbursementRate": "100%",
              "personalPaymentRate": "0%",
              "examples": ["阿司匹林", "青霉素", "胰岛素"],
              "note": "甲类药品完全由医保基金支付，个人无需承担费用",
              "shortDescription": "100%纳入报销，个人无需承担",
              "icon": "💊",
              "color": "#4CAF50"
            },
            "B": {
              "name": "乙类药品",
              "shortName": "乙类",
              "description": "临床治疗必需、疗效确切，但价格相对较高或有更便宜替代品的药品",
              "reimbursementRate": "80-95%",
              "personalPaymentRate": "5-20%",
              "examples": ["头孢类抗生素", "洛伐他汀", "奥美拉唑"],
              "note": "乙类药品需要个人先承担一定比例，具体比例因地区和药品而异",
              "shortDescription": "个人先付5-20%，余额按比例报销",
              "icon": "💉",
              "color": "#FF9800"
            },
            "C": {
              "name": "丙类药品",
              "shortName": "丙类",
              "description": "不在医保目录内的药品，包括营养滋补类、美容类等非治疗必需药品",
              "reimbursementRate": "0%",
              "personalPaymentRate": "100%",
              "examples": ["保健品", "美容药品", "减肥药物"],
              "note": "丙类药品完全不在医保报销范围内，所有费用均由个人承担",
              "shortDescription": "不纳入医保，完全个人承担",
              "icon": "🚫",
              "color": "#F44336"
            }
          }
        };
      }
    };
  }

  /**
   * 获取配置
   * @param {string} configId - 配置ID
   * @returns {Promise<Object>} 配置对象
   */
  async getConfig(configId) {
    try {
      // 先检查缓存
      if (this.cache.has(configId)) {
        return this.cache.get(configId);
      }
      
      // 尝试从预定义配置加载
      if (this.predefinedConfigs[configId]) {
        const config = this.predefinedConfigs[configId]();
        this.cache.set(configId, config);
        return config;
      }
      
      // 尝试从本地存储加载
      const storageKey = `config_${configId}`;
      const storedConfig = wx.getStorageSync(storageKey);
      if (storedConfig) {
        this.cache.set(configId, storedConfig);
        return storedConfig;
      }
      
      // 如果都没有找到，返回空数组
      console.warn(`Configuration not found: ${configId}`);
      return [];
      
    } catch (error) {
      console.error(`Failed to load config ${configId}:`, error);
      // 对于存储错误，返回空数组而不是抛出错误
      return [];
    }
  }

  /**
   * 设置配置
   * @param {string} configId - 配置ID
   * @param {Object} config - 配置对象
   */
  setConfig(configId, config) {
    this.cache.set(configId, config);
    
    // 同时保存到本地存储
    try {
      const storageKey = `config_${configId}`;
      wx.setStorageSync(storageKey, config);
    } catch (error) {
      console.warn(`Failed to save config to storage: ${configId}`, error);
    }
  }

  /**
   * 清理缓存
   * @param {string} configId - 配置ID，如果不提供则清理所有缓存
   */
  clearCache(configId = null) {
    if (configId) {
      this.cache.delete(configId);
      // 同时清理本地存储
      try {
        const storageKey = `config_${configId}`;
        wx.removeStorageSync(storageKey);
      } catch (error) {
        console.warn(`Failed to remove config from storage: ${configId}`, error);
      }
    } else {
      this.cache.clear();
      // 清理所有配置相关的本地存储比较复杂，这里只清理内存缓存
    }
  }
}

// 创建单例实例
const configManager = new ConfigManager();

module.exports = configManager;