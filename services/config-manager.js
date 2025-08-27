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
      // 生活实用计算器配置
      'lifestyle/electricity': () => {
        return {
          "regions": {
            "beijing": {
              "tiered": {
                "tiers": [
                  { "min": 0, "max": 240, "price": 0.4883 },
                  { "min": 241, "max": 400, "price": 0.5383 },
                  { "min": 401, "max": null, "price": 0.7883 }
                ]
              },
              "peak_valley": {
                "peak": { "price": 0.5683, "hours": "8:00-22:00" },
                "valley": { "price": 0.2883, "hours": "22:00-8:00" }
              }
            },
            "shanghai": {
              "tiered": {
                "tiers": [
                  { "min": 0, "max": 312, "price": 0.617 },
                  { "min": 313, "max": 480, "price": 0.677 },
                  { "min": 481, "max": null, "price": 0.977 }
                ]
              },
              "peak_valley": {
                "peak": { "price": 0.717, "hours": "8:00-22:00" },
                "valley": { "price": 0.317, "hours": "22:00-8:00" }
              }
            }
          }
        };
      },
      'lifestyle/health': () => {
        return {
          "bmr": {
            "activityFactors": {
              "sedentary": 1.2,
              "lightly_active": 1.375,
              "moderately_active": 1.55,
              "very_active": 1.725,
              "extremely_active": 1.9
            }
          },
          "bmi": {
            "categories": [
              { "min": 0, "max": 18.5, "name": "偏瘦", "risk": "低" },
              { "min": 18.5, "max": 24, "name": "正常", "risk": "低" },
              { "min": 24, "max": 28, "name": "超重", "risk": "中" },
              { "min": 28, "max": null, "name": "肥胖", "risk": "高" }
            ]
          },
          "bodyFat": {
            "male": [
              { "min": 0, "max": 6, "name": "必需脂肪", "risk": "低" },
              { "min": 6, "max": 14, "name": "运动员", "risk": "低" },
              { "min": 14, "max": 18, "name": "健康", "risk": "低" },
              { "min": 18, "max": 25, "name": "可接受", "risk": "中" },
              { "min": 25, "max": null, "name": "肥胖", "risk": "高" }
            ],
            "female": [
              { "min": 0, "max": 14, "name": "必需脂肪", "risk": "低" },
              { "min": 14, "max": 21, "name": "运动员", "risk": "低" },
              { "min": 21, "max": 25, "name": "健康", "risk": "低" },
              { "min": 25, "max": 32, "name": "可接受", "risk": "中" },
              { "min": 32, "max": null, "name": "肥胖", "risk": "高" }
            ]
          }
        };
      },
      'lifestyle/renovation': () => {
        return {
          "materials": {
            "tile": {
              "wastage": 0.05,
              "grout": 0.02,
              "adhesive": 0.15
            },
            "paint": {
              "coverage": 12,
              "coats": 2
            },
            "flooring": {
              "wastage": 0.08
            }
          },
          "labor": {
            "basic": 80,
            "standard": 120,
            "luxury": 200
          }
        };
      },
      'lifestyle/education': () => {
        return {
          "stages": {
            "primary": {
              "public": { "annual": 5000 },
              "private": { "annual": 30000 },
              "international": { "annual": 80000 }
            },
            "middle": {
              "public": { "annual": 8000 },
              "private": { "annual": 40000 },
              "international": { "annual": 100000 }
            },
            "high": {
              "public": { "annual": 10000 },
              "private": { "annual": 50000 },
              "international": { "annual": 120000 }
            }
          }
        };
      },
      'lifestyle/fuel': () => {
        return {
          "gasoline": {
            "92": 7.5,
            "95": 8.0,
            "98": 8.5
          },
          "diesel": {
            "0": 7.0,
            "-10": 7.2,
            "-20": 7.4
          }
        };
      },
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
              },
              {
                "id": "enterprise-income-tax",
                "name": "企业所得税计算器",
                "description": "计算企业所得税，支持小微企业优惠政策",
                "icon": "🏢",
                "tags": ["税务", "企业", "小微企业", "研发费用"],
                "popular": true
              },
              {
                "id": "vat-calculator",
                "name": "增值税计算器",
                "description": "一般纳税人和小规模纳税人增值税计算",
                "icon": "📊",
                "tags": ["税务", "增值税", "一般纳税人", "小规模纳税人"],
                "popular": true
              }
            ]
          },
          {
            "id": "insurance",
            "name": "社保医保",
            "icon": "🏥",
            "description": "五险一金、医保报销、退休金等社保计算工具",
            "calculators": [
              {
                "id": "social-insurance",
                "name": "五险一金计算器",
                "description": "计算养老、医疗、失业、工伤、生育保险和公积金",
                "icon": "🛡️",
                "tags": ["社保", "五险一金", "养老", "医疗", "公积金"],
                "popular": true
              },
              {
                "id": "medical-reimbursement",
                "name": "医保报销计算器",
                "description": "计算职工医保、居民医保报销金额",
                "icon": "🏥",
                "tags": ["医保", "报销", "职工医保", "居民医保"],
                "popular": true
              },
              {
                "id": "pension-calculator",
                "name": "退休金计算器",
                "description": "计算基础养老金和个人账户养老金",
                "icon": "👴",
                "tags": ["退休", "养老金", "退休规划"],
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
                "id": "advanced-investment-calculator",
                "name": "高级投资计算器",
                "description": "全面支持各类投资方案的专业金融计算器",
                "icon": "/images/calculators/advanced-investment.png",
                "tags": ["投资", "金融", "股票", "基金", "加密", "期权", "期货", "房产", "保险", "国债", "DCF", "PEG", "VaR"],
                "popular": true,
                "features": ["9大类110+投资产品", "专业金融算法", "智能投资建议", "风险测评", "个性化收藏"]
              },
              {
                "id": "mortgage-calculator",
                "name": "房贷计算器",
                "description": "等额本息、等额本金房贷计算",
                "icon": "🏠",
                "tags": ["房贷", "等额本息", "等额本金", "利息"],
                "popular": true
              },
              {
                "id": "investment-calculator",
                "name": "投资收益计算器",
                "description": "股票、基金、定投等投资收益计算",
                "icon": "📈",
                "tags": ["投资", "收益", "股票", "基金", "复利"],
                "popular": true
              },
              {
                "id": "loan-calculator",
                "name": "贷款计算器",
                "description": "消费贷款、信用卡分期等贷款计算",
                "icon": "💳",
                "tags": ["贷款", "分期", "利息", "月供"],
                "popular": true
              }
            ]
          },
          {
            "id": "lifestyle",
            "name": "生活实用",
            "icon": "🏠",
            "description": "电费、健康、装修、教育等生活实用计算工具",
            "calculators": [
              {
                "id": "electricity-calculator",
                "name": "电费计算器",
                "description": "计算居民阶梯电价、峰谷电价等",
                "icon": "⚡",
                "tags": ["电费", "阶梯电价", "峰谷电价"],
                "popular": true
              },
              {
                "id": "air-conditioner-calculator",
                "name": "空调用电计算器",
                "description": "计算空调用电量和电费，支持不同功率和能效等级",
                "icon": "❄️",
                "tags": ["空调", "用电", "电费", "能效"],
                "popular": true
              },
              {
                "id": "fuel-consumption-calculator",
                "name": "油耗计算器",
                "description": "计算汽车油耗和燃油费用，支持不同路况分析",
                "icon": "⛽",
                "tags": ["油耗", "燃油", "汽车", "费用"],
                "popular": true
              },
              {
                "id": "decoration-calculator",
                "name": "装修计算器",
                "description": "计算装修材料用量和费用，支持不同装修风格",
                "icon": "🏠",
                "tags": ["装修", "材料", "费用", "预算"],
                "popular": true
              },
              {
                "id": "currency-converter",
                "name": "汇率计算器",
                "description": "实时汇率换算，支持主要货币兑换",
                "icon": "💱",
                "tags": ["汇率", "货币", "兑换", "外汇"],
                "popular": true
              },
              {
                "id": "unit-converter",
                "name": "单位换算器",
                "description": "支持长度、重量、面积、体积、温度等多种单位换算",
                "icon": "📏",
                "tags": ["单位", "换算", "长度", "重量", "温度"],
                "popular": true
              },
              {
                "id": "advanced-unit-converter",
                "name": "单位换算大师",
                "description": "高级单位转换器，支持收藏、历史记录、精度设置，涵盖11个类别100+单位",
                "icon": "📐",
                "tags": ["单位转换", "收藏", "历史", "高精度", "科学计数法"],
                "popular": true
              },
              {
                "id": "date-calculator",
                "name": "日期计算器",
                "description": "计算日期间隔、工作日、节假日等日期相关计算",
                "icon": "📅",
                "tags": ["日期", "间隔", "工作日", "年龄"],
                "popular": true
              },
              {
                "id": "time-calculator",
                "name": "时间计算器",
                "description": "时区转换、时间间隔、时间加减等时间相关计算",
                "icon": "⏰",
                "tags": ["时间", "时区", "转换", "间隔"],
                "popular": true
              },
              {
                "id": "bmi-calculator",
                "name": "BMI计算器",
                "description": "计算身体质量指数，评估健康状况和体重管理建议",
                "icon": "💪",
                "tags": ["BMI", "健康", "体重", "身体质量指数"],
                "popular": true
              },
              {
                "id": "calorie-calculator",
                "name": "卡路里计算器",
                "description": "计算基础代谢率、每日消耗热量、运动消耗等卡路里相关计算",
                "icon": "🔥",
                "tags": ["卡路里", "代谢", "运动", "热量", "减重"],
                "popular": true
              },
              {
                "id": "weight-loss-calculator",
                "name": "减肥计算器",
                "description": "科学减肥方案和热量需求计算",
                "icon": "🏃",
                "tags": ["减肥", "热量", "运动"],
                "popular": true
              },
              {
                "id": "house-area-calculator",
                "name": "房屋面积计算器",
                "description": "计算建筑面积和公摊面积",
                "icon": "📐",
                "tags": ["房屋", "面积", "公摊"],
                "popular": false
              },
              {
                "id": "education-cost-calculator",
                "name": "教育费用计算器",
                "description": "计算学费和培训费用",
                "icon": "🎓",
                "tags": ["教育", "学费", "培训"],
                "popular": true
              },
              {
                "id": "wedding-cost-calculator",
                "name": "婚庆费用计算器",
                "description": "计算婚庆总费用和各项支出",
                "icon": "💒",
                "tags": ["婚庆", "费用", "预算"],
                "popular": false
              },
              {
                "id": "retirement-planning-calculator",
                "name": "养老规划计算器",
                "description": "计算养老需求和储蓄计划",
                "icon": "👴",
                "tags": ["养老", "规划", "储蓄"],
                "popular": false
              },
              {
                "id": "childcare-cost-calculator",
                "name": "育儿费用计算器",
                "description": "计算0-18岁育儿费用",
                "icon": "👶",
                "tags": ["育儿", "费用", "教育"],
                "popular": true
              },
              {
                "id": "pet-cost-calculator",
                "name": "宠物费用计算器",
                "description": "计算养宠物费用",
                "icon": "🐕",
                "tags": ["宠物", "费用", "养宠"],
                "popular": false
              },
              {
                "id": "travel-cost-calculator",
                "name": "旅行费用计算器",
                "description": "计算旅行总费用",
                "icon": "✈️",
                "tags": ["旅行", "费用", "预算"],
                "popular": true
              },
              {
                "id": "carbon-footprint-calculator",
                "name": "环保节能计算器",
                "description": "计算碳排放量和节能效果",
                "icon": "🌱",
                "tags": ["环保", "碳排放", "节能"],
                "popular": false
              },
              {
                "id": "power-consumption-calculator",
                "name": "功耗计算器",
                "description": "专业的功耗计算器，支持多种家用和商用设备的功耗、电费和碳排放计算",
                "icon": "⚡",
                "tags": ["功耗", "电器", "节能", "碳排放"],
                "popular": true
              },
              {
                "id": "parking-calculator",
                "name": "停车费计算器",
                "description": "计算停车费用和时间",
                "icon": "🅿️",
                "tags": ["停车", "费用", "时间", "停车场"],
                "popular": false
              },
              {
                "id": "area-calculator",
                "name": "面积计算器",
                "description": "计算各种图形的面积",
                "icon": "📐",
                "tags": ["面积", "图形", "几何"],
                "popular": false
              }
            ]
          },
          {
            "id": "datetime",
            "name": "时间日期",
            "icon": "📅",
            "description": "工作日、年龄、倒计时、时差、生理周期、节假日等时间日期计算工具",
            "calculators": [
              {
                "id": "workday-calculator",
                "name": "工作日计算器",
                "description": "计算两个日期之间的工作日天数，排除周末和节假日",
                "icon": "📊",
                "tags": ["工作日", "日期计算", "节假日", "周末"],
                "popular": true
              },
              {
                "id": "age-calculator",
                "name": "年龄计算器",
                "description": "精确计算年龄，包含生肖、星座、人生阶段分析",
                "icon": "🎂",
                "tags": ["年龄", "生肖", "星座", "人生阶段"],
                "popular": true
              },
              {
                "id": "countdown-calculator",
                "name": "倒计时计算器",
                "description": "计算距离目标日期的剩余时间，支持节日倒计时",
                "icon": "⏰",
                "tags": ["倒计时", "节日", "目标日期", "时间管理"],
                "popular": true
              },
              {
                "id": "timezone-calculator",
                "name": "时差计算器",
                "description": "计算不同时区的时间差，推荐最佳通话时间",
                "icon": "🌍",
                "tags": ["时差", "时区", "通话时间", "会议安排"],
                "popular": true
              },
              {
                "id": "menstrual-cycle-calculator",
                "name": "生理周期计算器",
                "description": "计算月经周期、排卵期、安全期，提供健康建议",
                "icon": "🌸",
                "tags": ["生理周期", "排卵期", "安全期", "健康管理"],
                "popular": true
              },
              {
                "id": "pregnancy-calculator",
                "name": "怀孕计算器",
                "description": "计算预产期、孕周，提供孕期指导",
                "icon": "🤱",
                "tags": ["怀孕", "预产期", "孕周", "孕期管理"],
                "popular": true
              },
              {
                "id": "biorhythm-calculator",
                "name": "生物钟计算器",
                "description": "计算生物钟周期，推荐最佳作息时间",
                "icon": "🔄",
                "tags": ["生物钟", "作息时间", "睡眠", "工作效率"],
                "popular": false
              },
              {
                "id": "holiday-calculator",
                "name": "节假日计算器",
                "description": "查询法定节假日、传统节日、国际节日",
                "icon": "🎉",
                "tags": ["节假日", "法定假日", "传统节日", "调休安排"],
                "popular": true
              },
              {
                "id": "solar-term-calculator",
                "name": "二十四节气计算器",
                "description": "查询二十四节气日期和相关知识",
                "icon": "🌾",
                "tags": ["二十四节气", "传统文化", "农历", "养生"],
                "popular": false
              },
              {
                "id": "meeting-time-calculator",
                "name": "会议时间计算器",
                "description": "计算多时区会议的最佳时间安排",
                "icon": "💼",
                "tags": ["会议时间", "多时区", "商务安排", "国际会议"],
                "popular": false
              }
            ]
          },
          {
            "id": "health",
            "name": "健康医疗",
            "icon": "🏥",
            "description": "BMI计算、卡路里计算、健康指标、药物剂量等健康医疗工具",
            "calculators": [
              {
                "id": "bmi-calculator",
                "name": "BMI计算器",
                "description": "计算身体质量指数，评估健康状况和体重管理建议",
                "icon": "💪",
                "tags": ["BMI", "健康", "体重", "身体质量指数"],
                "popular": true
              },
              {
                "id": "calorie-calculator",
                "name": "卡路里计算器",
                "description": "计算基础代谢率、每日消耗热量、运动消耗等卡路里相关计算",
                "icon": "🔥",
                "tags": ["卡路里", "代谢", "运动", "热量", "减重"],
                "popular": true
              },
              {
                "id": "weight-loss-calculator",
                "name": "减肥计算器",
                "description": "科学减肥方案和热量需求计算",
                "icon": "🏃",
                "tags": ["减肥", "热量", "运动"],
                "popular": true
              },
              {
                "id": "medical-insurance-calculator",
                "name": "医疗保险计算器",
                "description": "计算医疗保险报销比例和自付费用",
                "icon": "🏥",
                "tags": ["医疗保险", "报销", "自付", "医保"],
                "popular": false
              },
              {
                "id": "health-metrics-calculator",
                "name": "健康指标计算器",
                "description": "计算各种健康指标，如血压、心率、血糖等",
                "icon": "📊",
                "tags": ["健康指标", "血压", "心率", "血糖", "监测"],
                "popular": false
              },
              {
                "id": "drug-dosage-calculator",
                "name": "药物剂量计算器",
                "description": "根据体重、年龄计算药物剂量",
                "icon": "💊",
                "tags": ["药物", "剂量", "体重", "年龄", "用药"],
                "popular": false
              }
            ]
          },
          {
            "id": "mathematics",
            "name": "数学工具",
            "icon": "🧮",
            "description": "进制转换、单位转换、科学计算、几何计算、数列计算、概率统计等数学工具",
            "calculators": [
              {
                "id": "base-converter",
                "name": "进制转换器",
                "description": "二进制、八进制、十进制、十六进制之间的转换，支持小数转换",
                "icon": "🔢",
                "tags": ["进制转换", "二进制", "八进制", "十进制", "十六进制", "小数转换"],
                "popular": true
              },
              {
                "id": "unit-converter",
                "name": "单位转换器",
                "description": "长度、重量、面积、体积、温度、压力、功率等单位转换",
                "icon": "📏",
                "tags": ["单位转换", "长度", "重量", "面积", "体积", "温度", "压力", "功率"],
                "popular": true
              },
              {
                "id": "scientific-calculator",
                "name": "科学计算器",
                "description": "支持高级数学函数、三角函数、对数、指数等科学计算",
                "icon": "🧮",
                "tags": ["科学计算", "三角函数", "对数", "指数", "数学函数"],
                "popular": true
              },
              {
                "id": "geometry-calculator",
                "name": "几何计算器",
                "description": "计算各种几何图形的面积、周长、体积等几何属性",
                "icon": "📐",
                "tags": ["几何", "面积", "体积", "周长", "图形"],
                "popular": true
              },
              {
                "id": "percentage-calculator",
                "name": "百分比计算器",
                "description": "计算百分比、增减比例、折扣等各种百分比相关计算",
                "icon": "📊",
                "tags": ["百分比", "比例", "折扣", "增长率"],
                "popular": true
              },
              {
                "id": "sequence-calculator",
                "name": "数列计算器",
                "description": "等差数列、等比数列、斐波那契数列等数列计算",
                "icon": "🔢",
                "tags": ["数列", "等差数列", "等比数列", "斐波那契", "通项公式", "求和"],
                "popular": false
              },
              {
                "id": "statistics-calculator",
                "name": "概率统计计算器",
                "description": "概率分布、假设检验、回归分析、置信区间等统计计算",
                "icon": "📈",
                "tags": ["概率", "统计", "分布", "假设检验", "回归分析", "置信区间"],
                "popular": false
              },
              {
                "id": "equation-solver",
                "name": "方程求解器",
                "description": "一元二次方程、线性方程组、微分方程等方程求解",
                "icon": "🔍",
                "tags": ["方程", "求解", "二次方程", "线性方程组", "微分方程"],
                "popular": false
              },
              {
                "id": "function-calculator",
                "name": "函数计算器",
                "description": "函数图像绘制、函数求值、导数计算等函数相关计算",
                "icon": "📈",
                "tags": ["函数", "图像", "求值", "导数", "积分"],
                "popular": false
              }
            ]
          },
          {
            "id": "tools",
            "name": "实用工具",
            "icon": "🔧",
            "description": "随机数生成、密码生成、抽奖工具等实用工具",
            "calculators": [
              {
                "id": "random-generator",
                "name": "随机数生成器",
                "description": "生成随机数、随机字符串、抽奖、密码等随机内容",
                "icon": "🎲",
                "tags": ["随机数", "密码", "抽奖", "UUID", "颜色"],
                "popular": true
              },
              {
                "id": "color-converter",
                "name": "颜色转换器",
                "description": "RGB、HEX、HSL、CMYK等颜色格式转换",
                "icon": "🎨",
                "tags": ["颜色", "RGB", "HEX", "HSL", "CMYK"],
                "popular": false
              },
              {
                "id": "text-tools",
                "name": "文本工具",
                "description": "文本处理、编码转换、格式转换等文本工具",
                "icon": "📝",
                "tags": ["文本", "编码", "格式", "处理"],
                "popular": false
              },
              {
                "id": "network-tools",
                "name": "网络工具",
                "description": "网络连接测试、端口扫描、DNS查询等网络工具",
                "icon": "🌐",
                "tags": ["网络", "连接", "DNS", "端口"],
                "popular": false
              },
              {
                "id": "password-strength",
                "name": "密码强度检测",
                "description": "检测密码强度，提供安全建议",
                "icon": "🔒",
                "tags": ["密码", "安全", "强度", "检测"],
                "popular": false
              },
              {
                "id": "qr-generator",
                "name": "二维码生成器",
                "description": "生成各种类型的二维码",
                "icon": "📱",
                "tags": ["二维码", "QR", "生成"],
                "popular": false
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
      },
      
      // 退休金计算配置
      'pension_calculation/regional_parameters': () => {
        return {
          "id": "REGIONAL_PENSION_PARAMETERS_2024",
          "version": "2024.1",
          "updateTime": 1704067200000,
          "source": "各地人力资源和社会保障局",
          "validUntil": 1735689600000,
          "data": {
            "beijing": {
              "region_name": "北京市",
              "region_code": "BJ",
              "social_average_salary": {
                "2023": 11518,
                "2022": 11082,
                "2021": 10629,
                "2020": 10178
              },
              "payment_base_limits": {
                "2024": {
                  "minimum": 5869,
                  "maximum": 34554
                },
                "2023": {
                  "minimum": 5644,
                  "maximum": 33372
                }
              },
              "salary_growth_rate": {
                "historical_average": 0.045,
                "recent_5_years": 0.042,
                "projection": 0.04
              },
              "regional_subsidies": {
                "description": "北京市地方补贴政策",
                "elderly_subsidy": 100,
                "cost_of_living_adjustment": 1.15
              },
              "special_policies": [
                "北京市户籍人员可享受地方补贴",
                "在京工作满15年非京籍人员可享受部分补贴"
              ]
            },
            "shanghai": {
              "region_name": "上海市",
              "region_code": "SH",
              "social_average_salary": {
                "2023": 12183,
                "2022": 11396,
                "2021": 10338,
                "2020": 9580
              },
              "payment_base_limits": {
                "2024": {
                  "minimum": 7310,
                  "maximum": 36549
                },
                "2023": {
                  "minimum": 6520,
                  "maximum": 34188
                }
              },
              "salary_growth_rate": {
                "historical_average": 0.055,
                "recent_5_years": 0.052,
                "projection": 0.045
              },
              "regional_subsidies": {
                "description": "上海市地方补贴政策",
                "elderly_subsidy": 120,
                "cost_of_living_adjustment": 1.18
              },
              "special_policies": [
                "上海市户籍人员享受地方养老金",
                "居住证持有人满足条件可享受同等待遇"
              ]
            },
            "guangzhou": {
              "region_name": "广州市",
              "region_code": "GZ",
              "social_average_salary": {
                "2023": 9974,
                "2022": 9416,
                "2021": 8912,
                "2020": 8464
              },
              "payment_base_limits": {
                "2024": {
                  "minimum": 5986,
                  "maximum": 29922
                },
                "2023": {
                  "minimum": 5649,
                  "maximum": 28248
                }
              },
              "salary_growth_rate": {
                "historical_average": 0.048,
                "recent_5_years": 0.045,
                "projection": 0.042
              },
              "regional_subsidies": {
                "description": "广州市地方补贴政策",
                "elderly_subsidy": 80,
                "cost_of_living_adjustment": 1.08
              },
              "special_policies": [
                "广州市户籍人员享受地方补贴",
                "积分入户人员享受同等养老待遇"
              ]
            },
            "shenzhen": {
              "region_name": "深圳市",
              "region_code": "SZ",
              "social_average_salary": {
                "2023": 12964,
                "2022": 12165,
                "2021": 11620,
                "2020": 10646
              },
              "payment_base_limits": {
                "2024": {
                  "minimum": 7778,
                  "maximum": 38892
                },
                "2023": {
                  "minimum": 7299,
                  "maximum": 36495
                }
              },
              "salary_growth_rate": {
                "historical_average": 0.058,
                "recent_5_years": 0.055,
                "projection": 0.048
              },
              "regional_subsidies": {
                "description": "深圳市地方补贴政策",
                "elderly_subsidy": 150,
                "cost_of_living_adjustment": 1.22
              },
              "special_policies": [
                "深圳户籍与非户籍人员差异化政策",
                "特区补贴政策",
                "高层次人才养老保障"
              ],
              "household_registration_difference": {
                "local_resident_bonus": 0.1,
                "non_local_resident_penalty": 0.05
              }
            }
          },
          "inflation_assumptions": {
            "historical_average": 0.025,
            "recent_10_years": 0.022,
            "projection": 0.025
          },
          "economic_growth_assumptions": {
            "gdp_growth_rate": 0.055,
            "wage_growth_correlation": 0.85
          }
        };
      },
      
      'pension_calculation/national_standards': () => {
        return {
          "id": "NATIONAL_PENSION_STANDARDS_2024",
          "version": "2024.1",
          "updateTime": 1704067200000,
          "source": "人力资源和社会保障部",
          "validUntil": 1735689600000,
          "data": {
            "calculation_months": {
              "description": "不同退休年龄对应的计发月数",
              "table": {
                "50": 195,
                "51": 190,
                "52": 185,
                "53": 180,
                "54": 175,
                "55": 170,
                "56": 164,
                "57": 158,
                "58": 152,
                "59": 145,
                "60": 139,
                "61": 132,
                "62": 125,
                "63": 117,
                "64": 109,
                "65": 101,
                "66": 93,
                "67": 84,
                "68": 75,
                "69": 65,
                "70": 56
              }
            },
            "personal_account_interest_rates": {
              "description": "个人账户历年记账利率",
              "historical_rates": [
                { "year": 2016, "rate": 0.0831 },
                { "year": 2017, "rate": 0.0712 },
                { "year": 2018, "rate": 0.0829 },
                { "year": 2019, "rate": 0.0775 },
                { "year": 2020, "rate": 0.0668 },
                { "year": 2021, "rate": 0.0668 },
                { "year": 2022, "rate": 0.06 },
                { "year": 2023, "rate": 0.06 },
                { "year": 2024, "rate": 0.06 }
              ],
              "default_rate": 0.06,
              "projection_rate": 0.055
            },
            "basic_pension_formula": {
              "description": "基础养老金计算公式",
              "formula": "(社会平均工资 + 本人指数化月平均缴费工资) ÷ 2 × 缴费年限 × 1%",
              "minimum_payment_years": 15,
              "maximum_payment_years": 45
            },
            "personal_account_formula": {
              "description": "个人账户养老金计算公式",
              "formula": "个人账户储存额 ÷ 计发月数",
              "contribution_rate": 0.08
            },
            "delay_retirement_bonus": {
              "description": "延迟退休激励机制",
              "bonus_rate_per_year": 0.08,
              "maximum_delay_years": 5
            },
            "early_retirement_penalty": {
              "description": "提前退休减发机制",
              "penalty_rate_per_year": 0.05,
              "special_occupations": [
                "井下作业",
                "高温作业",
                "高空作业",
                "特别繁重体力劳动"
              ]
            },
            "minimum_pension_guarantee": {
              "description": "最低养老金保障",
              "urban_minimum": 800,
              "rural_minimum": 600
            }
          }
        };
      },
      
      // 生活实用计算器配置
      'lifestyle/electricity': () => {
        return {
          "regions": {
            "beijing": {
              "residential": {
                "tiers": [
                  { "min": 0, "max": 240, "price": 0.4883 },
                  { "min": 241, "max": 400, "price": 0.5383 },
                  { "min": 401, "max": null, "price": 0.7883 }
                ],
                "peak_valley": {
                  "peak": { "hours": "8:00-22:00", "price": 0.4883 },
                  "valley": { "hours": "22:00-8:00", "price": 0.3000 }
                }
              },
              "commercial": {
                "price": 0.8745
              }
            },
            "shanghai": {
              "residential": {
                "tiers": [
                  { "min": 0, "max": 312, "price": 0.6170 },
                  { "min": 313, "max": 480, "price": 0.6770 },
                  { "min": 481, "max": null, "price": 0.9770 }
                ]
              }
            }
          }
        };
      },
      
      'lifestyle/health': () => {
        return {
          "bmi": {
            "categories": [
              { "min": 0, "max": 18.5, "category": "偏瘦", "risk": "低" },
              { "min": 18.5, "max": 24.0, "category": "正常", "risk": "低" },
              { "min": 24.0, "max": 28.0, "category": "超重", "risk": "中" },
              { "min": 28.0, "max": null, "category": "肥胖", "risk": "高" }
            ]
          },
          "bmr": {
            "activityFactors": {
              "sedentary": 1.2,
              "lightly_active": 1.375,
              "moderately_active": 1.55,
              "very_active": 1.725,
              "extremely_active": 1.9
            }
          }
        };
      },
      
      'lifestyle/renovation': () => {
        return {
          "materials": {
            "tile": {
              "waste_factor": 0.1,
              "unit_price": 80
            },
            "paint": {
              "coverage_per_liter": 12,
              "coats": 2,
              "unit_price": 45
            }
          },
          "budgets": {
            "basic": {
              "basic": 800,
              "materials": 600,
              "labor": 400
            },
            "standard": {
              "basic": 1200,
              "materials": 900,
              "labor": 600
            },
            "luxury": {
              "basic": 2000,
              "materials": 1500,
              "labor": 1000
            }
          },
          "laborCosts": {
            "electrician": 150,
            "plumber": 120,
            "carpenter": 100,
            "painter": 80
          }
        };
      },
      
      'lifestyle/education': () => {
        return {
          "stages": {
            "kindergarten": {
              "public": { "annual": 5000, "monthly": 500 },
              "private": { "annual": 15000, "monthly": 1500 }
            },
            "primary": {
              "public": { "annual": 2000, "monthly": 200 },
              "private": { "annual": 30000, "monthly": 3000 }
            },
            "middle": {
              "public": { "annual": 3000, "monthly": 300 },
              "private": { "annual": 40000, "monthly": 4000 }
            },
            "high": {
              "public": { "annual": 4000, "monthly": 400 },
              "private": { "annual": 50000, "monthly": 5000 }
            },
            "university": {
              "public": { "annual": 8000, "monthly": 800 },
              "private": { "annual": 20000, "monthly": 2000 }
            }
          },
          "studyAbroad": {
            "usa": { "annual": 300000, "monthly": 25000 },
            "uk": { "annual": 250000, "monthly": 20000 },
            "australia": { "annual": 200000, "monthly": 17000 }
          }
        };
      },
      
      'lifestyle/fuel': () => {
        return {
          "gasoline": {
            "92": 7.5,
            "95": 8.0,
            "98": 8.5
          },
          "diesel": {
            "0": 7.0,
            "-10": 7.2,
            "-20": 7.4
          }
        };
      },
      
      // 退休金计算相关配置
      'insurance/pension_calculation/region_help.json': () => {
        return {
          "id": "PENSION_REGION_HELP_2024",
          "version": "2024.1",
          "title": "地区选择帮助",
          "description": "详细解释不同地区对退休金计算的影响和选择建议",
          "sections": {
            "overview": {
              "title": "地区选择概述",
              "content": "不同地区的社会平均工资、缴费基数上下限、计发月数等参数存在差异，直接影响退休金计算结果。选择正确的地区对准确预测退休保障水平至关重要。",
              "keyPoints": [
                "地区影响社会平均工资水平",
                "不同地区缴费基数上下限不同",
                "个人账户计发月数可能有地区差异",
                "应选择实际缴费或退休地区"
              ]
            },
            "regionalDifferences": {
              "title": "地区差异分析",
              "content": "各地区在退休金计算中的主要差异体现在社会平均工资、缴费基数上下限、计发月数和地方补贴等方面。"
            },
            "selectionGuide": {
              "title": "地区选择指南",
              "content": "建议选择实际缴费时间最长的地区，或明确的退休居住地区。"
            }
          },
          "updateTime": "2024年1月"
        };
      },
      
      'insurance/pension_calculation/salary_impact_help.json': () => {
        return {
          "id": "PENSION_SALARY_IMPACT_HELP_2024",
          "version": "2024.1",
          "title": "工资信息对退休金计算的影响说明",
          "description": "详细解释工资水平如何影响退休金计算，以及个人账户余额在不同情况下的作用",
          "sections": {
            "overview": {
              "title": "工资与退休金的关系",
              "content": "工资水平是决定退休金数额的核心因素。退休金由基础养老金和个人账户养老金两部分组成，工资水平直接影响这两部分的计算。",
              "keyPoints": [
                "工资越高，基础养老金越多",
                "工资影响个人账户积累",
                "存在缴费基数上下限",
                "个人账户余额直接影响退休金"
              ]
            },
            "salaryImpactAnalysis": {
              "title": "工资水平影响分析",
              "content": "高工资情况下缴费基数可能达到上限，个人账户积累较多；中等工资情况下两部分养老金比例均衡；低工资情况下基础养老金占比较大。"
            },
            "accountBalanceExplanation": {
              "title": "个人账户余额的作用机制",
              "content": "个人账户余额在退休金计算中的作用会根据工资水平的不同而发生变化。当前月薪较低时，个人账户余额对退休金计算影响较大。"
            }
          },
          "updateTime": "2024年1月"
        };
      },
      
      'insurance/pension_calculation/investment_return_help.json': () => {
        return {
          "id": "PENSION_INVESTMENT_RETURN_HELP_2024",
          "version": "2024.1",
          "title": "投资回报率说明",
          "description": "解释投资回报率对退休金预测的影响",
          "sections": {
            "overview": {
              "title": "投资回报率概述",
              "content": "投资回报率影响个人账户资金的增长速度，通常建议使用3-6%的年化收益率进行预测。",
              "keyPoints": [
                "影响个人账户余额增长",
                "建议使用保守估计",
                "可参考历史平均收益率",
                "考虑通胀因素"
              ]
            }
          },
          "updateTime": "2024年1月"
        };
      },
      
      'insurance/pension_calculation/prediction_results_help.json': () => {
        return {
          "id": "PENSION_PREDICTION_RESULTS_HELP_2024",
          "version": "2024.1",
          "title": "预测结果说明",
          "description": "解释退休金预测结果的含义和注意事项",
          "sections": {
            "overview": {
              "title": "预测结果说明",
              "content": "预测结果基于当前政策和输入参数计算，实际退休金可能因政策调整而有所不同。",
              "keyPoints": [
                "结果仅供参考",
                "政策可能调整",
                "建议定期更新预测",
                "考虑通胀影响"
              ]
            }
          },
          "updateTime": "2024年1月"
        };
      },

      // 名义值帮助文档
      'insurance/pension_calculation/nominal_value_help.json': () => {
        return {
          "id": "PENSION_NOMINAL_VALUE_HELP_2024",
          "version": "2024.1",
          "title": "预测退休金（名义值）说明",
          "content": {
            "definition": "预测退休金（名义值）是指按照当前政策和参数计算出的、您退休时每月可以领取的养老金金额，以未来货币价值表示。",
            "characteristics": [
              "以未来货币价值计算",
              "不考虑通胀因素的影响",
              "基于现行政策框架",
              "反映制度设计的保障水平"
            ],
            "calculation": "基础养老金 + 个人账户养老金",
            "useCase": "用于了解制度设计的保障水平，与当前收入进行对比分析。",
            "note": "此数值未考虑通胀影响，实际购买力请参考\"实际购买力（现值）\"指标。"
          }
        };
      },

      // 现值帮助文档
      'insurance/pension_calculation/real_value_help.json': () => {
        return {
          "id": "PENSION_REAL_VALUE_HELP_2024",
          "version": "2024.1",
          "title": "实际购买力（现值）说明",
          "content": {
            "definition": "实际购买力（现值）是指预测退休金经过通胀调整后，相当于当前货币价值的实际金额，反映退休金的真实保障能力。",
            "characteristics": [
              "考虑通胀因素影响",
              "以当前购买力为基准",
              "反映真实生活保障水平",
              "更贴近实际生活体验"
            ],
            "calculation": "预测退休金 ÷ (1 + 通胀率)^退休年数",
            "example": "假设30年后退休金5000元，通胀率3%，则实际购买力 = 5000 ÷ (1.03)^30 ≈ 2058元",
            "useCase": "用于评估退休后的真实生活水平，制定补充养老保险计划。",
            "note": "此数值基于通胀率假设计算，实际通胀率可能有所不同。"
          }
        };
      },

      // 时间日期计算器配置
      'datetime/holidays': () => {
        return {
          "version": "2024.1.0",
          "updateTime": 1704067200000,
          "source": "国务院办公厅",
          "validUntil": 1735689600000,
          "data": {
            "2024": {
              "legal": [
                {
                  "name": "元旦",
                  "date": "2024-01-01",
                  "type": "legal",
                  "duration": 1,
                  "description": "新年第一天"
                },
                {
                  "name": "春节",
                  "startDate": "2024-02-10",
                  "endDate": "2024-02-17",
                  "type": "legal",
                  "duration": 8,
                  "description": "农历新年",
                  "lunarDate": "甲辰年正月初一"
                },
                {
                  "name": "清明节",
                  "startDate": "2024-04-04",
                  "endDate": "2024-04-06",
                  "type": "legal",
                  "duration": 3,
                  "description": "祭祖扫墓的传统节日"
                },
                {
                  "name": "劳动节",
                  "startDate": "2024-05-01",
                  "endDate": "2024-05-05",
                  "type": "legal",
                  "duration": 5,
                  "description": "国际劳动节"
                },
                {
                  "name": "端午节",
                  "startDate": "2024-06-10",
                  "endDate": "2024-06-10",
                  "type": "legal",
                  "duration": 1,
                  "description": "纪念屈原的传统节日",
                  "lunarDate": "甲辰年五月初五"
                },
                {
                  "name": "中秋节",
                  "startDate": "2024-09-15",
                  "endDate": "2024-09-17",
                  "type": "legal",
                  "duration": 3,
                  "description": "团圆节",
                  "lunarDate": "甲辰年八月十五"
                },
                {
                  "name": "国庆节",
                  "startDate": "2024-10-01",
                  "endDate": "2024-10-07",
                  "type": "legal",
                  "duration": 7,
                  "description": "中华人民共和国成立纪念日"
                }
              ],
              "traditional": [
                {
                  "name": "立春",
                  "date": "2024-02-04",
                  "type": "solar_term",
                  "description": "二十四节气之首"
                },
                {
                  "name": "清明",
                  "date": "2024-04-04",
                  "type": "solar_term",
                  "description": "天清地明"
                }
              ],
              "international": [
                {
                  "name": "情人节",
                  "date": "2024-02-14",
                  "type": "international",
                  "description": "西方传统节日，表达爱意的日子"
                },
                {
                  "name": "母亲节",
                  "date": "2024-05-12",
                  "type": "international",
                  "description": "五月第二个星期日"
                }
              ],
              "adjustments": [
                {
                  "date": "2024-02-04",
                  "type": "work",
                  "reason": "春节调休",
                  "description": "周日上班"
                },
                {
                  "date": "2024-02-18",
                  "type": "work",
                  "reason": "春节调休",
                  "description": "周日上班"
                },
                {
                  "date": "2024-02-11",
                  "type": "rest",
                  "reason": "春节假期",
                  "description": "春节假期"
                }
              ]
            }
          }
        };
      },

      'datetime/timezones': () => {
        return {
          "version": "2024.1.0",
          "updateTime": 1704067200000,
          "source": "IANA Time Zone Database",
          "validUntil": 1735689600000,
          "data": {
            "timezones": {
              "Asia/Shanghai": {
                "name": "北京时间",
                "country": "中国",
                "offset": "+08:00",
                "dst": false,
                "description": "中国标准时间"
              },
              "America/New_York": {
                "name": "纽约时间",
                "country": "美国",
                "offset": "-05:00",
                "dst": true,
                "dstOffset": "-04:00",
                "description": "美国东部时间"
              },
              "Europe/London": {
                "name": "伦敦时间",
                "country": "英国",
                "offset": "+00:00",
                "dst": true,
                "dstOffset": "+01:00",
                "description": "格林威治标准时间"
              },
              "Pacific/Kiritimati": {
                "name": "基里巴斯时间",
                "country": "基里巴斯",
                "offset": "+14:00",
                "dst": false,
                "description": "基里巴斯时间"
              },
              "Pacific/Niue": {
                "name": "纽埃时间",
                "country": "纽埃",
                "offset": "-11:00",
                "dst": false,
                "description": "纽埃时间"
              }
            },
            "businessHours": {
              "default": {
                "start": "09:00",
                "end": "17:00",
                "description": "标准工作时间"
              }
            }
          }
        };
      },

      'datetime/menstrual_cycle': () => {
        return {
          "version": "2024.1.0",
          "updateTime": 1704067200000,
          "source": "医学研究数据",
          "validUntil": 1735689600000,
          "data": {
            "cycleParameters": {
              "normalRange": {
                "min": 21,
                "max": 35,
                "average": 28,
                "description": "正常月经周期范围"
              }
            },
            "ovulationDay": {
              "default": 14,
              "description": "从下次月经倒推的排卵日"
            },
            "fertileWindow": {
              "beforeOvulation": 5,
              "afterOvulation": 1,
              "total": 6,
              "description": "排卵前5天到排卵后1天为易孕期"
            },
            "pregnancyCalculation": {
              "gestationPeriod": 280,
              "description": "从末次月经第一天开始计算的怀孕天数"
            },
            "biorhythm": {
              "physicalCycle": 23,
              "emotionalCycle": 28,
              "intellectualCycle": 33,
              "description": "生物钟周期天数",
              "optimalTimes": {
                "sleep": {
                  "bedtime": "22:00",
                  "wakeup": "06:00",
                  "description": "最佳睡眠时间"
                },
                "work": {
                  "peak1": "09:00-11:00",
                  "peak2": "14:00-16:00",
                  "description": "工作效率高峰期"
                },
                "exercise": {
                  "morning": "06:00-08:00",
                  "evening": "17:00-19:00",
                  "description": "最佳运动时间"
                }
              }
            },
            "healthTips": {
              "menstrualPhase": [
                "注意保暖，避免剧烈运动",
                "多喝温水，适当休息"
              ],
              "follicularPhase": [
                "适合开始新的运动计划",
                "精力充沛，工作效率高"
              ],
              "ovulationPhase": [
                "体温略有升高",
                "性欲可能增强"
              ],
              "lutealPhase": [
                "可能出现经前综合征",
                "情绪波动较大"
              ]
            }
          }
        };
      },

      'datetime/zodiac_constellation': () => {
        return {
          "version": "2024.1.1",
          "updateTime": 1704067200000,
          "source": "传统文化与占星常识（参考）",
          "validUntil": 1735689600000,
          "data": {
            "chineseZodiac": {
              "animals": [
                { "name": "鼠", "icon": "🐭", "years": [1924,1936,1948,1960,1972,1984,1996,2008,2020,2032], "element": "水", "characteristics": ["机智","灵活","适应力强"] },
                { "name": "牛", "icon": "🐮", "years": [1925,1937,1949,1961,1973,1985,1997,2009,2021,2033], "element": "土", "characteristics": ["勤劳","踏实","可靠"] },
                { "name": "虎", "icon": "🐯", "years": [1926,1938,1950,1962,1974,1986,1998,2010,2022,2034], "element": "木", "characteristics": ["勇敢","果断","领导力"] },
                { "name": "兔", "icon": "🐰", "years": [1927,1939,1951,1963,1975,1987,1999,2011,2023,2035], "element": "木", "characteristics": ["温和","善良","细腻"] },
                { "name": "龙", "icon": "🐲", "years": [1928,1940,1952,1964,1976,1988,2000,2012,2024,2036], "element": "土", "characteristics": ["自信","进取","魅力"] },
                { "name": "蛇", "icon": "🐍", "years": [1929,1941,1953,1965,1977,1989,2001,2013,2025,2037], "element": "火", "characteristics": ["理性","神秘","洞察力强"] },
                { "name": "马", "icon": "🐴", "years": [1930,1942,1954,1966,1978,1990,2002,2014,2026,2038], "element": "火", "characteristics": ["活跃","独立","热情"] },
                { "name": "羊", "icon": "🐑", "years": [1931,1943,1955,1967,1979,1991,2003,2015,2027,2039], "element": "土", "characteristics": ["温柔","艺术","体贴"] },
                { "name": "猴", "icon": "🐵", "years": [1932,1944,1956,1968,1980,1992,2004,2016,2028,2040], "element": "金", "characteristics": ["聪明","机敏","幽默"] },
                { "name": "鸡", "icon": "🐔", "years": [1933,1945,1957,1969,1981,1993,2005,2017,2029,2041], "element": "金", "characteristics": ["自律","直率","效率"] },
                { "name": "狗", "icon": "🐶", "years": [1934,1946,1958,1970,1982,1994,2006,2018,2030,2042], "element": "土", "characteristics": ["忠诚","踏实","正义"] },
                { "name": "猪", "icon": "🐷", "years": [1935,1947,1959,1971,1983,1995,2007,2019,2031,2043], "element": "水", "characteristics": ["真诚","包容","享乐"] }
              ]
            },
            "westernConstellation": {
              "signs": [
                { "name": "摩羯座", "englishName": "Capricorn", "icon": "♑", "dateRange": "12-22 to 01-19", "element": "土", "characteristics": ["雄心","实际","自律"] },
                { "name": "水瓶座", "englishName": "Aquarius", "icon": "♒", "dateRange": "01-20 to 02-18", "element": "风", "characteristics": ["独立","创新","人道"] },
                { "name": "双鱼座", "englishName": "Pisces", "icon": "♓", "dateRange": "02-19 to 03-20", "element": "水", "characteristics": ["浪漫","敏感","共情"] },
                { "name": "白羊座", "englishName": "Aries", "icon": "♈", "dateRange": "03-21 to 04-19", "element": "火", "characteristics": ["热情","冲劲","直率"] },
                { "name": "金牛座", "englishName": "Taurus", "icon": "♉", "dateRange": "04-20 to 05-20", "element": "土", "characteristics": ["稳定","务实","享受"] },
                { "name": "双子座", "englishName": "Gemini", "icon": "♊", "dateRange": "05-21 to 06-21", "element": "风", "characteristics": ["机智","多变","好奇"] },
                { "name": "巨蟹座", "englishName": "Cancer", "icon": "♋", "dateRange": "06-22 to 07-22", "element": "水", "characteristics": ["体贴","顾家","敏感"] },
                { "name": "狮子座", "englishName": "Leo", "icon": "♌", "dateRange": "07-23 to 08-22", "element": "火", "characteristics": ["自信","领导","热心"] },
                { "name": "处女座", "englishName": "Virgo", "icon": "♍", "dateRange": "08-23 to 09-22", "element": "土", "characteristics": ["理性","完美","细致"] },
                { "name": "天秤座", "englishName": "Libra", "icon": "♎", "dateRange": "09-23 to 10-23", "element": "风", "characteristics": ["公平","优雅","社交"] },
                { "name": "天蝎座", "englishName": "Scorpio", "icon": "♏", "dateRange": "10-24 to 11-22", "element": "水", "characteristics": ["深刻","神秘","执着"] },
                { "name": "射手座", "englishName": "Sagittarius", "icon": "♐", "dateRange": "11-23 to 12-21", "element": "火", "characteristics": ["自由","探索","乐观"] }
              ]
            }
          }
        };
      },

      'datetime/life_stages': () => {
        return {
          "version": "2024.1.0",
          "updateTime": 1704067200000,
          "source": "心理学和社会学研究",
          "validUntil": 1735689600000,
          "data": {
            "ageStages": {
              "young_adult": {
                "name": "青年期",
                "ageRange": {
                  "min": 20,
                  "max": 35
                },
                "characteristics": [
                  "精力充沛",
                  "事业起步",
                  "恋爱结婚",
                  "独立生活"
                ]
              },
              "middle_aged": {
                "name": "中年期",
                "ageRange": {
                  "min": 36,
                  "max": 55
                },
                "characteristics": [
                  "经验丰富",
                  "责任感强",
                  "身体变化",
                  "思考人生"
                ]
              }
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
        // 补充SVG字段
        if (configId === 'calculator_categories') {
          this._ensureSvgForCategories(config);
        }
        this.cache.set(configId, config);
        return config;
      }
      
      // 尝试从本地存储加载
      const storageKey = `config_${configId}`;
      const storedConfig = wx.getStorageSync(storageKey);
      if (storedConfig) {
        // 补充SVG字段
        if (configId === 'calculator_categories') {
          this._ensureSvgForCategories(storedConfig);
        }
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

  _ensureSvgForCategories(config){
    try{
      const addSvg = (obj, idField='id') => {
        if (!obj) return;
        if (obj[idField] && !obj.svg) {
          const id = String(obj[idField]);
          // Skip adding SVG for calculators that don't have corresponding SVG files
          const skipSvgIds = [
            'power-consumption-calculator',
            'carbon-footprint-calculator',
            'house-area-calculator'
          ];
          if (skipSvgIds.includes(id)) {
            return;
          }
          obj.svg = `/images/icons/${id}.svg`;
        }
      };
      const traverse = (node) => {
        if (Array.isArray(node)) {
          node.forEach(traverse);
          return;
        }
        if (node && typeof node === 'object') {
          addSvg(node, 'id');
          if (Array.isArray(node.calculators)) {
            node.calculators.forEach(c => addSvg(c,'id'));
            node.calculators.forEach(traverse);
          }
          if (Array.isArray(node.categories)) {
            node.categories.forEach(traverse);
          }
        }
      };
      traverse(config);
    } catch (e) {
      console.warn('ensure svg failed', e);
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

  /**
   * 清理配置（别名方法，保持向后兼容）
   * @param {string} configId - 配置ID，如果不提供则清理所有配置
   */
  clearConfig(configId = null) {
    return this.clearCache(configId);
  }
}

// 创建单例实例
const configManager = new ConfigManager();

module.exports = configManager;