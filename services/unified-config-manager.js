/**
 * 统一配置管理器
 * 整合所有计算器配置，包括：
 * - 计算器基本信息（名称、描述、图标等）
 * - 启用/禁用状态
 * - 页面路径配置
 * - 分类信息
 * - app.json页面注册
 */

class UnifiedConfigManager {
  constructor() {
    this.STORAGE_KEY = 'unified_calculator_config';
    this.config = this.getDefaultConfig();
  }

  /**
   * 获取默认配置
   * 包含所有计算器的完整配置信息
   */
  getDefaultConfig() {
    return {
      // 计算器分类
      categories: [        
        {
          id: 'lifestyle',
          name: '生活实用',
          icon: '🏠',
          description: '日常生活相关的实用计算工具',
          enabled: true,
          order: 1,
          calculators: [
            {
              id: 'electricity-calculator',
              name: '电费计算器',
              description: '计算电费支出',
              icon: '⚡',
              svg: '/images/icons/electricity-calculator.svg',
              svg: '/images/icons/electricity-calculator.svg',
              tags: ['电费', '用电', '节能'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/electricity-calculator/index',
              appJsonPath: 'electricity-calculator/index'
            },
            {
              id: 'air-conditioner-calculator',
              name: '空调用电计算器',
              description: '计算空调耗电量',
              icon: '❄️',
              svg: '/images/icons/air-conditioner-calculator.svg',
              svg: '/images/icons/air-conditioner-calculator.svg',
              tags: ['空调', '用电', '节能'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/air-conditioner-calculator/index',
              appJsonPath: 'air-conditioner-calculator/index'
            },
            {
              id: 'fuel-consumption-calculator',
              name: '油耗计算器',
              description: '计算汽车油耗',
              icon: '⛽',
              svg: '/images/icons/fuel-consumption-calculator.svg',
              tags: ['油耗', '汽车', '费用'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/fuel-consumption-calculator/index',
              appJsonPath: 'fuel-consumption-calculator/index'
            },
            {
              id: 'decoration-calculator',
              name: '装修计算器',
              description: '计算装修费用',
              icon: '🏠',
              svg: '/images/icons/decoration-calculator.svg',
              tags: ['装修', '费用', '预算'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/decoration-calculator/index',
              appJsonPath: 'decoration-calculator/index'
            },
            {
              id: 'currency-converter',
              name: '汇率计算器',
              description: '货币汇率转换',
              icon: '💱',
              svg: '/images/icons/currency-converter.svg',
              tags: ['汇率', '货币', '转换'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/currency-converter/index',
              appJsonPath: 'currency-converter/index'
            },
            {
              id: 'unit-converter',
              name: '单位转换器',
              description: '各种单位转换',
              icon: '📏',
              svg: '/images/icons/unit-converter.svg',
              tags: ['单位', '转换', '长度', '重量'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/unit-converter/index',
              appJsonPath: 'unit-converter/index'
            },
            {
              id: 'advanced-unit-converter',
              name: '单位换算大师',
              description: '高级单位转换工具',
              icon: '🔧',
              svg: '/images/icons/advanced-unit-converter.svg',
              tags: ['单位', '转换', '高级'],
              popular: false,
              enabled: true,
              path: '/calculators/lifestyle/advanced-unit-converter/index',
              appJsonPath: 'advanced-unit-converter/index'
            },
            {
              id: 'date-calculator',
              name: '日期计算器',
              description: '日期相关计算',
              icon: '📅',
              svg: '/images/icons/date-calculator.svg',
              tags: ['日期', '计算', '时间'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/date-calculator/index',
              appJsonPath: 'date-calculator/index'
            },
            {
              id: 'time-calculator',
              name: '时间计算器',
              description: '时间相关计算',
              icon: '⏰',
              svg: '/images/icons/time-calculator.svg',
              tags: ['时间', '计算', '转换'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/time-calculator/index',
              appJsonPath: 'time-calculator/index'
            },
            {
              id: 'education-cost-calculator',
              name: '教育费用计算器',
              description: '计算教育支出',
              icon: '🎓',
              svg: '/images/icons/education-cost-calculator.svg',
              tags: ['教育', '费用', '学费'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/education-cost-calculator/index',
              appJsonPath: 'education-cost-calculator/index'
            },
            {
              id: 'wedding-cost-calculator',
              name: '婚庆费用计算器',
              description: '计算婚庆费用',
              icon: '💒',
              svg: '/images/icons/wedding-cost-calculator.svg',
              tags: ['婚庆', '费用', '预算'],
              popular: false,
              enabled: false,
              path: '/calculators/lifestyle/wedding-cost-calculator/index',
              appJsonPath: 'wedding-cost-calculator/index'
            },
            {
              id: 'childcare-cost-calculator',
              name: '育儿费用计算器',
              description: '计算育儿费用',
              icon: '👶',
              svg: '/images/icons/childcare-cost-calculator.svg',
              tags: ['育儿', '费用', '教育'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/childcare-cost-calculator/index',
              appJsonPath: 'childcare-cost-calculator/index'
            },
            {
              id: 'pet-cost-calculator',
              name: '宠物费用计算器',
              description: '计算养宠物费用',
              icon: '🐕',
              svg: '/images/icons/pet-cost-calculator.svg',
              tags: ['宠物', '费用', '养宠'],
              popular: false,
              enabled: false,
              path: '/calculators/lifestyle/pet-cost-calculator/index',
              appJsonPath: 'pet-cost-calculator/index'
            },
            {
              id: 'travel-cost-calculator',
              name: '旅行费用计算器',
              description: '计算旅行费用',
              icon: '✈️',
              svg: '/images/icons/travel-cost-calculator.svg',
              tags: ['旅行', '费用', '预算'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/travel-cost-calculator/index',
              appJsonPath: 'travel-cost-calculator/index'
            },
            {
              id: 'renovation-calculator',
              name: '装修计算器',
              description: '计算装修费用',
              icon: '🔨',
              svg: '/images/icons/renovation-calculator.svg',
              tags: ['装修', '费用', '预算'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/renovation-calculator/index',
              appJsonPath: 'renovation-calculator/index'
            },
            {
              id: 'carbon-footprint-calculator',
              name: '环保节能计算器',
              description: '计算碳排放',
              icon: '🌱',
              svg: '/images/icons/carbon-footprint-calculator.svg',
              tags: ['环保', '碳排放', '节能'],
              popular: true,
              enabled: false,
              path: '/calculators/lifestyle/carbon-footprint-calculator/index',
              appJsonPath: 'carbon-footprint-calculator/index'
            },
            {
              id: 'house-area-calculator',
              name: '房屋面积计算器',
              description: '计算房屋面积',
              icon: '📐',
              svg: '/images/icons/house-area-calculator.svg',
              tags: ['房屋', '面积', '公摊'],
              popular: false,
              enabled: false,
              path: '/calculators/lifestyle/house-area-calculator/index',
              appJsonPath: 'house-area-calculator/index'
            },
            {
              id: 'power-consumption-calculator',
              name: '功耗计算器',
              description: '计算电器功耗',
              icon: '⚡',
              svg: '/images/icons/power-consumption-calculator.svg',
              tags: ['功耗', '电器', '节能'],
              popular: true,
              enabled: true,
              path: '/calculators/lifestyle/power-consumption-calculator/index',
              appJsonPath: 'power-consumption-calculator/index'
            },
            {
              id: 'parking-calculator',
              name: '停车费计算器',
              description: '计算停车费用',
              icon: '🅿️',
              svg: '/images/icons/parking-calculator.svg',
              tags: ['停车', '费用', '时间'],
              popular: false,
              enabled: false,
              path: '/calculators/lifestyle/parking-calculator/index',
              appJsonPath: 'parking-calculator/index'
            },
            {
              id: 'area-calculator',
              name: '面积计算器',
              description: '计算各种图形面积',
              icon: '📐',
              svg: '/images/icons/area-calculator.svg',
              tags: ['面积', '图形', '几何'],
              popular: false,
              enabled: false,
              path: '/calculators/lifestyle/area-calculator/index',
              appJsonPath: 'area-calculator/index'
            },
            {
              id: 'pension-calculator-insurance',
              name: '养老金计算器',
              description: '计算养老金待遇',
              icon: '💰',
              svg: '/images/icons/pension-calculator-insurance.svg',
              tags: ['养老金', '待遇', '计算'],
              popular: true,
              enabled: false,
              path: '/calculators/insurance/pension-calculator/index',
              appJsonPath: 'pension-calculator/index'
            }
          ]
        },
        {
          id: 'finance',
          name: '金融理财',
          icon: '💰',
          description: '金融投资相关的计算工具',
          enabled: true,
          order: 2,
          calculators: [
            {
              id: 'advanced-investment-calculator',
              name: '高级投资计算器',
              description: '专业的投资分析工具',
              icon: '📊',
              svg: '/images/icons/advanced-investment-calculator.svg',
              tags: ['投资', '分析', '专业'],
              popular: true,
              enabled: false,
              path: '/calculators/finance/advanced-investment-calculator/index',
              appJsonPath: 'advanced-investment-calculator/index'
            },
            {
              id: 'mortgage-calculator',
              name: '房贷计算器',
              description: '计算房贷月供',
              icon: '🏦',
              svg: '/images/icons/mortgage-calculator.svg',
              tags: ['房贷', '月供', '贷款'],
              popular: true,
              enabled: false,
              path: '/calculators/finance/mortgage-calculator/index',
              appJsonPath: 'mortgage-calculator/index'
            },
            {
              id: 'investment-calculator',
              name: '投资计算器',
              description: '基础投资计算',
              icon: '📈',
              svg: '/images/icons/investment-calculator.svg',
              tags: ['投资', '收益', '计算'],
              popular: true,
              enabled: false,
              path: '/calculators/finance/investment-calculator/index',
              appJsonPath: 'investment-calculator/index'
            },
            {
              id: 'loan-calculator',
              name: '贷款计算器',
              description: '计算贷款相关',
              icon: '💳',
              svg: '/images/icons/loan-calculator.svg',
              tags: ['贷款', '利息', '还款'],
              popular: true,
              enabled: false,
              path: '/calculators/finance/loan-calculator/index',
              appJsonPath: 'loan-calculator/index'
            },
            {
              id: 'retirement-planning-calculator',
              name: '养老规划计算器',
              description: '养老规划计算',
              icon: '👴',
              svg: '/images/icons/retirement-planning-calculator.svg',
              tags: ['养老', '规划', '储蓄'],
              popular: false,
              enabled: false,
              path: '/calculators/finance/retirement-planning-calculator/index',
              appJsonPath: 'retirement-planning-calculator/index'
            },
            {
              id: 'investment-return-calculator',
              name: '投资收益计算器',
              description: '计算投资收益',
              icon: '📊',
              svg: '/images/icons/investment-return-calculator.svg',
              tags: ['投资', '收益', '回报'],
              popular: true,
              enabled: false,
              path: '/calculators/finance/investment-return-calculator/index',
              appJsonPath: 'investment-return-calculator/index'
            },
            {
              id: 'pension-calculator',
              name: '退休金计算器',
              description: '计算退休金',
              icon: '💰',
              svg: '/images/icons/pension-calculator.svg',
              tags: ['退休金', '养老', '社保'],
              popular: true,
              enabled: false,
              path: '/calculators/finance/pension-calculator/index',
              appJsonPath: 'pension-calculator/index'
            },
            {
              id: 'income-tax-calculator',
              name: '所得税计算器',
              description: '计算个人所得税',
              icon: '📋',
              svg: '/images/icons/income-tax-calculator.svg',
              tags: ['所得税', '税收', '计算'],
              popular: true,
              enabled: false,
              path: '/calculators/finance/income-tax-calculator/index',
              appJsonPath: 'income-tax-calculator/index'
            }
          ]
        },
        {
          id: 'health',
          name: '健康医疗',
          icon: '🏥',
          description: '健康医疗相关的计算工具',
          enabled: true,
          order: 3,
          calculators: [{
              id: 'bmi-calculator',
              name: 'BMI计算器',
              description: '计算身体质量指数',
              icon: '💪',
              svg: '/images/icons/bmi-calculator.svg',
              tags: ['BMI', '健康', '体重'],
              popular: true,
              enabled: false,
              path: '/calculators/health/bmi-calculator/index',
              appJsonPath: 'bmi-calculator/index'
            },
            {
              id: 'calorie-calculator',
              name: '卡路里计算器',
              description: '计算卡路里消耗',
              icon: '🔥',
              svg: '/images/icons/calorie-calculator.svg',
              tags: ['卡路里', '代谢', '运动'],
              popular: true,
              enabled: false,
              path: '/calculators/health/calorie-calculator/index',
              appJsonPath: 'calorie-calculator/index'
            },
            {
              id: 'weight-loss-calculator',
              name: '减肥计算器',
              description: '科学减肥方案',
              icon: '🏃',
              svg: '/images/icons/weight-loss-calculator.svg',
              tags: ['减肥', '热量', '运动'],
              popular: true,
              enabled: true,
              path: '/calculators/health/weight-loss-calculator/index',
              appJsonPath: 'weight-loss-calculator/index'
            },
            {
              id: 'menstrual-cycle-manager',
              name: '经期管理器',
              description: '智能经期追踪和预测管理',
              icon: '🌸',
              svg: '/images/icons/menstrual-cycle-manager.svg',
              tags: ['经期', '月经', '周期', '排卵', '预测'],
              popular: true,
              enabled: true,
              path: '/calculators/health/menstrual-cycle-manager/index',
              appJsonPath: 'menstrual-cycle-manager/index'
            },
            {
              id: 'medical-insurance-calculator',
              name: '医疗保险计算器',
              description: '计算医保报销',
              icon: '🏥',
              svg: '/images/icons/medical-insurance-calculator.svg',
              tags: ['医保', '报销', '医疗'],
              popular: false,
              enabled: false,
              path: '/calculators/health/medical-insurance-calculator/index',
              appJsonPath: 'medical-insurance-calculator/index'
            },
            {
              id: 'health-metrics-calculator',
              name: '健康指标计算器',
              description: '计算健康指标',
              icon: '📊',
              svg: '/images/icons/health-metrics-calculator.svg',
              tags: ['健康指标', '血压', '心率'],
              popular: false,
              enabled: false,
              path: '/calculators/health/health-metrics-calculator/index',
              appJsonPath: 'health-metrics-calculator/index'
            },
            {
              id: 'drug-dosage-calculator',
              name: '药物剂量计算器',
              description: '计算药物剂量',
              icon: '💊',
              svg: '/images/icons/drug-dosage-calculator.svg',
              tags: ['药物', '剂量', '用药'],
              popular: false,
              enabled: false,
              path: '/calculators/health/drug-dosage-calculator/index',
              appJsonPath: 'drug-dosage-calculator/index'
            },
            {
              id: 'menstrual-cycle-calculator',
              name: '月经周期计算器',
              description: '计算月经周期和排卵期',
              icon: '🌸',
              svg: '/images/icons/menstrual-cycle-calculator.svg',
              tags: ['月经', '周期', '排卵'],
              popular: false,
              enabled: false,
              path: '/calculators/health/menstrual-cycle-calculator/index',
              appJsonPath: 'menstrual-cycle-calculator/index'
            },
            {
              id: 'cycle-tracker',
              name: '生理周期',
              description: '计算月经周期和排卵期',
              icon: '🌸',
              svg: '/images/icons/cycle-tracker.svg',
              tags: ['月经', '周期', '排卵'],
              popular: false,
              enabled: false,
              path: '/calculators/health/cycle-tracker/index',
              appJsonPath: 'cycle-tracker/index'
            },
            {
              id: 'pregnancy-calculator',
              name: '孕期计算器',
              description: '计算预产期和孕期',
              icon: '🤱',
              svg: '/images/icons/pregnancy-calculator.svg',
              tags: ['孕期', '预产期', '计算'],
              popular: false,
              enabled: false,
              path: '/calculators/health/pregnancy-calculator/index',
              appJsonPath: 'pregnancy-calculator/index'
            },
            {
              id: 'biorhythm-calculator',
              name: '生物节律计算器',
              description: '计算生物节律周期',
              icon: '📈',
              svg: '/images/icons/biorhythm-calculator.svg',
              tags: ['生物节律', '周期', '计算'],
              popular: false,
              enabled: false,
              path: '/calculators/health/biorhythm-calculator/index',
              appJsonPath: 'biorhythm-calculator/index'
            },
            {
              id: 'health-calculator',
              name: '健康计算器',
              description: '综合健康指标计算',
              icon: '💊',
              svg: '/images/icons/health-calculator.svg',
              tags: ['健康', '指标', '计算'],
              popular: true,
              enabled: false,
              path: '/calculators/health/health-calculator/index',
              appJsonPath: 'health-calculator/index'
            }
          ]
        },
        {
          id: 'mathematics',
          name: '数学工具',
          icon: '🧮',
          description: '数学计算相关的工具',
          enabled: false,
          order: 4,
          calculators: [
            {
              id: 'scientific-calculator',
              name: '科学计算器',
              description: '高级数学计算',
              icon: '🧮',
              svg: '/images/icons/scientific-calculator.svg',
              tags: ['科学计算', '数学', '函数'],
              popular: true,
              enabled: true,
              path: '/calculators/math/scientific-calculator/index',
              appJsonPath: 'scientific-calculator/index'
            },
            {
              id: 'geometry-calculator',
              name: '几何计算器',
              description: '几何图形计算',
              icon: '📐',
              svg: '/images/icons/geometry-calculator.svg',
              tags: ['几何', '面积', '体积'],
              popular: true,
              enabled: true,
              path: '/calculators/math/geometry-calculator/index',
              appJsonPath: 'geometry-calculator/index'
            },
            {
              id: 'percentage-calculator',
              name: '百分比计算器',
              description: '百分比相关计算',
              icon: '📊',
              svg: '/images/icons/percentage-calculator.svg',
              tags: ['百分比', '比例', '折扣'],
              popular: true,
              enabled: true,
              path: '/calculators/math/percentage-calculator/index',
              appJsonPath: 'percentage-calculator/index'
            },
            {
              id: 'base-converter',
              name: '进制转换器',
              description: '进制转换工具',
              icon: '🔢',
              svg: '/images/icons/base-converter.svg',
              tags: ['进制', '转换', '二进制'],
              popular: true,
              enabled: true,
              path: '/calculators/math/base-converter/index',
              appJsonPath: 'base-converter/index'
            },
            {
              id: 'sequence-calculator',
              name: '数列计算器',
              description: '数列相关计算',
              icon: '🔢',
              svg: '/images/icons/sequence-calculator.svg',
              tags: ['数列', '数学', '计算'],
              popular: false,
              enabled: true,
              path: '/calculators/math/sequence-calculator/index',
              appJsonPath: 'sequence-calculator/index'
            },
            {
              id: 'statistics-calculator',
              name: '概率统计计算器',
              description: '概率统计计算',
              icon: '📈',
              svg: '/images/icons/statistics-calculator.svg',
              tags: ['概率', '统计', '分布'],
              popular: false,
              enabled: true,
              path: '/calculators/math/statistics-calculator/index',
              appJsonPath: 'statistics-calculator/index'
            },
            {
              id: 'equation-solver',
              name: '方程求解器',
              description: '方程求解工具',
              icon: '🔍',
              svg: '/images/icons/equation-solver.svg',
              tags: ['方程', '求解', '数学'],
              popular: false,
              enabled: true,
              path: '/calculators/math/equation-solver/index',
              appJsonPath: 'equation-solver/index'
            },
            {
              id: 'function-calculator',
              name: '函数计算器',
              description: '函数计算工具',
              icon: '📈',
              svg: '/images/icons/function-calculator.svg',
              tags: ['函数', '计算', '数学'],
              popular: false,
              enabled: true,
              path: '/calculators/math/function-calculator/index',
              appJsonPath: 'function-calculator/index'
            }
          ]
        },
        {
          id: 'tools',
          name: '实用工具',
          icon: '🔧',
          description: '各种实用工具',
          enabled: false,
          order: 5,
          calculators: [{
              id: 'random-generator',
              name: '随机数生成器',
              description: '生成随机数',
              icon: '🎲',
              svg: '/images/icons/random-generator.svg',
              tags: ['随机数', '生成', '工具'],
              popular: true,
              enabled: false,
              path: '/calculators/tools/random-generator/index',
              appJsonPath: 'random-generator/index'
            },
            {
              id: 'color-converter',
              name: '颜色转换器',
              description: '颜色格式转换',
              icon: '🎨',
              svg: '/images/icons/color-converter.svg',
              tags: ['颜色', '转换', 'RGB'],
              popular: false,
              enabled: true,
              path: '/calculators/tools/color-converter/index',
              appJsonPath: 'color-converter/index'
            },
            {
              id: 'text-tools',
              name: '文本工具',
              description: '文本处理工具',
              icon: '📝',
              svg: '/images/icons/text-tools.svg',
              tags: ['文本', '处理', '工具'],
              popular: false,
              enabled: true,
              path: '/calculators/tools/text-tools/index',
              appJsonPath: 'text-tools/index'
            },
            {
              id: 'network-tools',
              name: '网络工具',
              description: '网络相关工具',
              icon: '🌐',
              svg: '/images/icons/network-tools.svg',
              tags: ['网络', '工具', '连接'],
              popular: false,
              enabled: true,
              path: '/calculators/tools/network-tools/index',
              appJsonPath: 'network-tools/index'
            },
            {
              id: 'password-strength',
              name: '密码强度检测',
              description: '检测密码强度',
              icon: '🔒',
              svg: '/images/icons/password-strength.svg',
              tags: ['密码', '安全', '检测'],
              popular: false,
              enabled: true,
              path: '/calculators/tools/password-strength/index',
              appJsonPath: 'password-strength/index'
            },
            {
              id: 'qr-generator',
              name: '二维码生成器',
              description: '生成二维码',
              icon: '📱',
              svg: '/images/icons/qr-generator.svg',
              tags: ['二维码', '生成', '工具'],
              popular: false,
              enabled: true,
              path: '/calculators/tools/qr-generator/index',
              appJsonPath: 'qr-generator/index'
            },
            {
              id: 'age-calculator',
              name: '年龄计算器',
              description: '计算年龄和生日',
              icon: '🎂',
              svg: '/images/icons/age-calculator.svg',
              tags: ['年龄', '生日', '计算'],
              popular: true,
              enabled: true,
              path: '/calculators/tools/age-calculator/index',
              appJsonPath: 'age-calculator/index'
            },
            {
              id: 'countdown-calculator',
              name: '倒计时计算器',
              description: '计算倒计时天数',
              icon: '⏳',
              svg: '/images/icons/countdown-calculator.svg',
              tags: ['倒计时', '时间', '天数'],
              popular: true,
              enabled: true,
              path: '/calculators/tools/countdown-calculator/index',
              appJsonPath: 'countdown-calculator/index'
            },
            {
              id: 'holiday-calculator',
              name: '节假日计算器',
              description: '计算节假日和调休',
              icon: '🎉',
              svg: '/images/icons/holiday-calculator.svg',
              tags: ['节假日', '调休', '工作日'],
              popular: false,
              enabled: true,
              path: '/calculators/tools/holiday-calculator/index',
              appJsonPath: 'holiday-calculator/index'
            },
            {
              id: 'meeting-time-calculator',
              name: '会议时间计算器',
              description: '计算会议时长和费用',
              icon: '📅',
              svg: '/images/icons/meeting-time-calculator.svg',
              tags: ['会议', '时间', '费用'],
              popular: false,
              enabled: true,
              path: '/calculators/tools/meeting-time-calculator/index',
              appJsonPath: 'meeting-time-calculator/index'
            },
            {
              id: 'solar-term-calculator',
              name: '节气计算器',
              description: '计算二十四节气',
              icon: '🌿',
              svg: '/images/icons/solar-term-calculator.svg',
              tags: ['节气', '农历', '传统'],
              popular: false,
              enabled: true,
              path: '/calculators/tools/solar-term-calculator/index',
              appJsonPath: 'solar-term-calculator/index'
            },
            {
              id: 'timezone-calculator',
              name: '时区转换器',
              description: '时区转换工具',
              icon: '🌍',
              svg: '/images/icons/timezone-calculator.svg',
              tags: ['时区', '转换', '时间'],
              popular: true,
              enabled: true,
              path: '/calculators/tools/timezone-calculator/index',
              appJsonPath: 'timezone-calculator/index'
            },
            {
              id: 'workday-calculator',
              name: '工作日计算器',
              description: '计算工作日天数',
              icon: '💼',
              svg: '/images/icons/workday-calculator.svg',
              tags: ['工作日', '天数', '计算'],
              popular: true,
              enabled: true,
              path: '/calculators/tools/workday-calculator/index',
              appJsonPath: 'workday-calculator/index'
            }
          ]
        },
        {
          id: 'insurance',
          name: '保险社保',
          icon: '🛡️',
          description: '保险和社保相关的计算工具',
          enabled: false,
          order: 6,
          calculators: [
            {
              id: 'social-insurance',
              name: '社保计算器',
              description: '计算社保缴费和待遇',
              icon: '🏛️',
              svg: '/images/icons/social-insurance.svg',
              tags: ['社保', '缴费', '待遇'],
              popular: true,
              enabled: true,
              path: '/calculators/insurance/social-insurance/index',
              appJsonPath: 'social-insurance/index'
            },
            {
              id: 'medical-reimbursement',
              name: '医保报销计算器',
              description: '计算医保报销比例',
              icon: '🏥',
              svg: '/images/icons/medical-reimbursement.svg',
              tags: ['医保', '报销', '比例'],
              popular: true,
              enabled: true,
              path: '/calculators/insurance/medical-reimbursement/index',
              appJsonPath: 'medical-reimbursement/index'
            }
          ]
        },
        {
          id: 'tax',
          name: '税务计算',
          icon: '💰',
          description: '税务相关的计算工具',
          enabled: true,
          order: 7,
          calculators: [
            {
              id: 'enterprise-income-tax',
              name: '企业所得税计算器',
              description: '计算企业所得税',
              icon: '🏢',
              svg: '/images/icons/enterprise-income-tax.svg',
              tags: ['企业所得税', '税务', '计算'],
              popular: false,
              enabled: false,
              path: '/calculators/tax/enterprise-income-tax/index',
              appJsonPath: 'enterprise-income-tax/index'
            },
            {
              id: 'personal-income-tax',
              name: '个人所得税计算器',
              description: '计算个人所得税',
              icon: '👤',
              svg: '/images/icons/personal-income-tax.svg',
              tags: ['个人所得税', '税务', '计算'],
              popular: true,
              enabled: true,
              path: '/calculators/tax/personal-income-tax/index',
              appJsonPath: 'personal-income-tax/index'
            },
            {
              id: 'vat-calculator',
              name: '增值税计算器',
              description: '计算增值税',
              icon: '📊',
              svg: '/images/icons/vat-calculator.svg',
              tags: ['增值税', '税务', '计算'],
              popular: false,
              enabled: false,
              path: '/calculators/tax/vat-calculator/index',
              appJsonPath: 'vat-calculator/index'
            }
          ]
        }
      ]
    };
  }

  /**
   * 获取配置
   */
  getConfig(key) {
    try {
      const savedConfig = wx.getStorageSync(this.STORAGE_KEY);
      const config = savedConfig && typeof savedConfig === 'object' 
        ? { ...this.config, ...savedConfig } 
        : this.config;
      
      // 如果提供了key参数，尝试返回特定的配置
      if (key) {
        // 处理特定的配置键
        if (key === 'datetime/menstrual_cycle') {
          return {
            data: {
              cycleParameters: {
                normalRange: { average: 28 },
                menstrualPeriod: { duration: { average: 5 } }
              },
              ovulationDay: { default: 14 },
              fertileWindow: { beforeOvulation: 5, afterOvulation: 1 }
            }
          };
        }
        // 可以添加更多特定的配置键处理
        return null;
      }
      
      return config;
    } catch (error) {
      console.error('读取统一配置失败:', error);
      return this.config;
    }
  }

  /**
   * 保存配置
   */
  saveConfig(config) {
    try {
      wx.setStorageSync(this.STORAGE_KEY, config);
      this.config = config;
      return true;
    } catch (error) {
      console.error('保存统一配置失败:', error);
      return false;
    }
  }

  /**
   * 获取所有启用的计算器
   */
  getEnabledCalculators() {
    const config = this.getConfig();
    const enabledCalculators = [];
    
    config.categories.forEach(category => {
      // 如果类别被禁用，跳过该类别下的所有计算器
      if (!category.enabled) {
        return;
      }
      
      category.calculators.forEach(calculator => {
        if (calculator.enabled) {
          enabledCalculators.push({
            ...calculator,
            categoryId: category.id,
            categoryName: category.name
          });
        }
      });
    });
    
    return enabledCalculators;
  }

  /**
   * 获取计算器分类（仅包含启用的类别和计算器，按order排序）
   */
  getCalculatorCategories() {
    const config = this.getConfig();
    return config.categories
      .filter(category => category.enabled) // 只返回启用的类别
      .map(category => ({
        ...category,
        calculators: category.calculators.filter(calc => calc.enabled)
      }))
      .filter(category => category.calculators.length > 0) // 只返回有启用计算器的类别
      .sort((a, b) => (a.order || 999) - (b.order || 999)); // 按order排序
  }

  /**
   * 根据ID获取计算器
   */
  getCalculatorById(id) {
    const config = this.getConfig();
    
    for (const category of config.categories) {
      // 如果类别被禁用，跳过该类别
      if (!category.enabled) {
        continue;
      }
      
      for (const calculator of category.calculators) {
        if (calculator.id === id) {
          return {
            ...calculator,
            categoryId: category.id,
            categoryName: category.name
          };
        }
      }
    }
    
    return null;
  }

  /**
   * 切换计算器启用状态
   */
  toggleCalculator(id, enabled) {
    const config = this.getConfig();
    
    for (const category of config.categories) {
      for (const calculator of category.calculators) {
        if (calculator.id === id) {
          calculator.enabled = enabled;
          this.saveConfig(config);
          return true;
        }
      }
    }
    
    return false;
  }

  /**
   * 获取计算器路径
   */
  getCalculatorPath(id) {
    const calculator = this.getCalculatorById(id);
    return calculator ? calculator.path : null;
  }

  /**
   * 生成app.json配置
   */
  generateAppJsonConfig() {
    const config = this.getConfig();
    const subPackages = [];
    
    // 按分类组织页面
    const categoryPages = {};
    
    config.categories.forEach(category => {
      // 如果类别被禁用，跳过该类别
      if (!category.enabled) {
        return;
      }
      
      const enabledCalculators = category.calculators.filter(calc => calc.enabled);
      if (enabledCalculators.length > 0) {
        categoryPages[category.id] = enabledCalculators.map(calc => calc.appJsonPath);
      }
    });
    
    // 生成子包配置
    Object.keys(categoryPages).forEach(categoryId => {
      const category = config.categories.find(cat => cat.id === categoryId);
      if (category) {
        subPackages.push({
          root: `calculators/${categoryId === 'mathematics' ? 'math' : categoryId}`,
          name: `${categoryId}Package`,
          pages: categoryPages[categoryId]
        });
      }
    });
    
    return subPackages;
  }

  /**
   * 添加新计算器
   */
  addCalculator(categoryId, calculator) {
    const config = this.getConfig();
    const category = config.categories.find(cat => cat.id === categoryId);
    
    if (category) {
      // 设置默认值
      const newCalculator = {
        enabled: true,
        popular: false,
        ...calculator
      };
      
      category.calculators.push(newCalculator);
      this.saveConfig(config);
      return true;
    }
    
    return false;
  }

  /**
   * 删除计算器
   */
  removeCalculator(id) {
    const config = this.getConfig();
    
    for (const category of config.categories) {
      const index = category.calculators.findIndex(calc => calc.id === id);
      if (index !== -1) {
        category.calculators.splice(index, 1);
        this.saveConfig(config);
        return true;
      }
    }
    
    return false;
  }

  /**
   * 获取所有类别（包括禁用状态，按order排序）
   */
  getAllCategories() {
    const config = this.getConfig();
    return config.categories
      .map(category => ({
        ...category,
        calculatorCount: category.calculators.length,
        enabledCalculatorCount: category.calculators.filter(calc => calc.enabled).length
      }))
      .sort((a, b) => (a.order || 999) - (b.order || 999)); // 按order排序
  }

  /**
   * 根据ID获取类别
   */
  getCategoryById(id) {
    const config = this.getConfig();
    const category = config.categories.find(cat => cat.id === id);
    
    if (category) {
      return {
        ...category,
        calculatorCount: category.calculators.length,
        enabledCalculatorCount: category.calculators.filter(calc => calc.enabled).length
      };
    }
    
    return null;
  }

  /**
   * 切换类别启用状态
   */
  toggleCategory(id, enabled) {
    const config = this.getConfig();
    const category = config.categories.find(cat => cat.id === id);
    
    if (category) {
      category.enabled = enabled;
      this.saveConfig(config);
      return true;
    }
    
    return false;
  }

  /**
   * 批量切换类别下所有计算器的启用状态
   */
  toggleCategoryCalculators(categoryId, enabled) {
    const config = this.getConfig();
    const category = config.categories.find(cat => cat.id === categoryId);
    
    if (category) {
      category.calculators.forEach(calculator => {
        calculator.enabled = enabled;
      });
      this.saveConfig(config);
      return true;
    }
    
    return false;
  }

  /**
   * 获取类别统计信息（按order排序）
   */
  getCategoryStats() {
    const config = this.getConfig();
    return config.categories
      .map(category => ({
        id: category.id,
        name: category.name,
        enabled: category.enabled,
        order: category.order,
        totalCalculators: category.calculators.length,
        enabledCalculators: category.calculators.filter(calc => calc.enabled).length,
        disabledCalculators: category.calculators.filter(calc => !calc.enabled).length
      }))
      .sort((a, b) => (a.order || 999) - (b.order || 999)); // 按order排序
  }

  /**
   * 设置类别排序
   */
  setCategoryOrder(id, order) {
    const config = this.getConfig();
    const category = config.categories.find(cat => cat.id === id);
    
    if (category) {
      category.order = order;
      this.saveConfig(config);
      return true;
    }
    
    return false;
  }

  /**
   * 批量设置类别排序
   */
  setCategoryOrders(orderMap) {
    const config = this.getConfig();
    let updated = false;
    
    Object.keys(orderMap).forEach(id => {
      const category = config.categories.find(cat => cat.id === id);
      if (category) {
        category.order = orderMap[id];
        updated = true;
      }
    });
    
    if (updated) {
      this.saveConfig(config);
      return true;
    }
    
    return false;
  }

  /**
   * 获取下一个可用的排序号
   */
  getNextOrder() {
    const config = this.getConfig();
    const maxOrder = Math.max(...config.categories.map(cat => cat.order || 0), 0);
    return maxOrder + 1;
  }

  /**
   * 重新排序所有类别（按当前顺序重新分配order）
   */
  reorderCategories() {
    const config = this.getConfig();
    const sortedCategories = [...config.categories].sort((a, b) => (a.order || 999) - (b.order || 999));
    
    sortedCategories.forEach((category, index) => {
      category.order = index + 1;
    });
    
    this.saveConfig(config);
    return true;
  }

  /**
   * 移动类别到指定位置
   */
  moveCategory(id, targetOrder) {
    const config = this.getConfig();
    const category = config.categories.find(cat => cat.id === id);
    
    if (!category) {
      return false;
    }
    
    const currentOrder = category.order || 999;
    const categories = config.categories.filter(cat => cat.id !== id);
    
    // 重新排序其他类别
    if (targetOrder < currentOrder) {
      // 向前移动
      categories.forEach(cat => {
        if ((cat.order || 999) >= targetOrder && (cat.order || 999) < currentOrder) {
          cat.order = (cat.order || 999) + 1;
        }
      });
    } else if (targetOrder > currentOrder) {
      // 向后移动
      categories.forEach(cat => {
        if ((cat.order || 999) > currentOrder && (cat.order || 999) <= targetOrder) {
          cat.order = (cat.order || 999) - 1;
        }
      });
    }
    
    // 设置目标类别的order
    category.order = targetOrder;
    
    this.saveConfig(config);
    return true;
  }
}

module.exports = UnifiedConfigManager; 