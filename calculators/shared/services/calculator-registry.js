/**
 * 计算器注册表服务
 * 管理所有计算器的注册、配置和路由
 */

class CalculatorRegistry {
  constructor() {
    this.calculators = new Map();
    this.categories = new Map();
    this.initialized = false;
  }

  /**
   * 初始化注册表
   */
  async initialize() {
    if (this.initialized) return;

    try {
      await this.loadCalculatorConfigs();
      this.initialized = true;
    } catch (error) {
      console.error('初始化计算器注册表失败:', error);
      throw error;
    }
  }

  /**
   * 加载所有计算器配置
   */
  async loadCalculatorConfigs() {
    const categories = [
      'tax', 'insurance', 'finance', 
      'lifestyle', 'mathematics', 'medical'
    ];

    for (const category of categories) {
      await this.loadCategoryCalculators(category);
    }
  }

  /**
   * 加载指定类别的计算器
   */
  async loadCategoryCalculators(categoryId) {
    try {
      // 这里应该根据实际的文件结构来加载配置
      // 暂时使用硬编码的配置
      const categoryConfig = this.getCategoryConfig(categoryId);
      
      this.categories.set(categoryId, categoryConfig);
      
      // 注册该类别下的所有计算器
      if (categoryConfig.calculators) {
        categoryConfig.calculators.forEach(calculator => {
          this.registerCalculator(calculator);
        });
      }
    } catch (error) {
      console.error(`加载类别 ${categoryId} 的计算器失败:`, error);
    }
  }

  /**
   * 获取类别配置（临时硬编码，后续应该从配置文件加载）
   */
  getCategoryConfig(categoryId) {
    const configs = {
      tax: {
        id: 'tax',
        name: '税务计算',
        icon: '💰',
        description: '个人所得税、企业所得税、增值税等税务计算工具',
        calculators: [
          {
            id: 'personal-income-tax',
            name: '个人所得税计算器',
            description: '计算工资薪金、劳务报酬等个人所得税',
            category: 'tax',
            path: '/calculators/tax/personal-income-tax/index',
            icon: '🧮',
            tags: ['税务', '个人', '工资', '薪金'],
            popular: true
          },
          {
            id: 'enterprise-income-tax',
            name: '企业所得税计算器',
            description: '计算企业所得税，支持小微企业优惠政策',
            category: 'tax',
            path: '/calculators/tax/enterprise-income-tax/index',
            icon: '🏢',
            tags: ['税务', '企业', '小微企业'],
            popular: false
          },
          {
            id: 'vat-calculator',
            name: '增值税计算器',
            description: '一般纳税人和小规模纳税人增值税计算',
            category: 'tax',
            path: '/calculators/tax/vat-calculator/index',
            icon: '📊',
            tags: ['税务', '增值税', '一般纳税人'],
            popular: true
          }
        ]
      },
      insurance: {
        id: 'insurance',
        name: '社保医保',
        icon: '🏥',
        description: '五险一金、医保报销、退休金等社保计算工具',
        calculators: [
          {
            id: 'social-insurance',
            name: '五险一金计算器',
            description: '计算养老、医疗、失业、工伤、生育保险和公积金',
            category: 'insurance',
            path: '/calculators/insurance/social-insurance/index',
            icon: '🛡️',
            tags: ['社保', '五险一金', '养老', '医疗'],
            popular: true
          },
          {
            id: 'medical-reimbursement',
            name: '医保报销计算器',
            description: '职工医保、居民医保门诊住院报销计算',
            category: 'insurance',
            path: '/calculators/insurance/medical-reimbursement/index',
            icon: '🏥',
            tags: ['医保', '报销', '职工', '居民'],
            popular: true
          },
          {
            id: 'pension-calculator',
            name: '退休金计算器',
            description: '计算退休后养老金数额',
            category: 'insurance',
            path: '/calculators/insurance/pension-calculator/index',
            icon: '👴',
            tags: ['退休', '养老金', '社保'],
            popular: false
          }
        ]
      },
      finance: {
        id: 'finance',
        name: '金融理财',
        icon: '🏦',
        description: '房贷、投资收益、存款利息等金融计算工具',
        calculators: [
          {
            id: 'mortgage-calculator',
            name: '房贷计算器',
            description: '等额本息、等额本金房贷计算',
            category: 'finance',
            path: '/calculators/finance/mortgage-calculator/index',
            icon: '🏠',
            tags: ['房贷', '等额本息', '等额本金'],
            popular: true
          },
          {
            id: 'investment-return-calculator',
            name: '投资收益计算器',
            description: 'A股、港股、美股、基金、期货等投资费用和收益计算',
            category: 'finance',
            path: '/calculators/finance/investment-return-calculator/index',
            icon: '📈',
            tags: ['投资', '股票', '基金', '期货'],
            popular: true
          },
          {
            id: 'loan-calculator',
            name: '贷款计算器',
            description: '消费贷款、信用卡分期、车贷等各类贷款计算',
            category: 'finance',
            path: '/calculators/finance/loan-calculator/index',
            icon: '💳',
            tags: ['贷款', '消费贷', '信用卡分期'],
            popular: true
          }
        ]
      },
      lifestyle: {
        id: 'lifestyle',
        name: '生活实用',
        icon: '🏠',
        description: '电费、健康、装修、教育等生活实用计算工具',
        calculators: [
          {
            id: 'electricity-calculator',
            name: '电费计算器',
            description: '计算居民阶梯电价、峰谷电价等',
            category: 'lifestyle',
            path: '/calculators/lifestyle/electricity-calculator/index',
            icon: '⚡',
            tags: ['电费', '阶梯电价', '峰谷电价'],
            popular: true
          },
          {
            id: 'power-consumption-calculator',
            name: '功耗计算器',
            description: '专业的功耗计算器，支持多种家用和商用设备的功耗、电费和碳排放计算',
            category: 'lifestyle',
            path: '/calculators/lifestyle/power-consumption-calculator/index',
            icon: '⚡',
            tags: ['功耗', '电器', '节能', '碳排放'],
            popular: true
          }
          // 其他生活实用计算器...
        ]
      },
      mathematics: {
        id: 'mathematics',
        name: '数学工具',
        icon: '🔢',
        description: '科学计算、单位换算、几何计算等数学工具',
        calculators: [
          {
            id: 'scientific-calculator',
            name: '科学计算器',
            description: '支持三角函数、对数、指数等科学计算',
            category: 'mathematics',
            path: '/calculators/mathematics/scientific-calculator/index',
            icon: '🧮',
            tags: ['科学计算', '三角函数', '对数'],
            popular: true
          }
          // 其他数学工具...
        ]
      },
      medical: {
        id: 'medical',
        name: '医疗健康',
        icon: '⚕️',
        description: '药物剂量、BMI、血压评估等医疗健康计算工具',
        calculators: [
          {
            id: 'drug-dosage-calculator',
            name: '药物剂量计算器',
            description: '根据体重、年龄计算药物剂量',
            category: 'medical',
            path: '/calculators/medical/drug-dosage-calculator/index',
            icon: '💊',
            tags: ['药物', '剂量', '体重'],
            popular: true
          }
          // 其他医疗健康计算器...
        ]
      }
    };

    return configs[categoryId] || null;
  }

  /**
   * 注册计算器
   */
  registerCalculator(calculator) {
    this.calculators.set(calculator.id, calculator);
  }

  /**
   * 获取计算器配置
   */
  getCalculator(calculatorId) {
    return this.calculators.get(calculatorId);
  }

  /**
   * 获取所有计算器
   */
  getAllCalculators() {
    return Array.from(this.calculators.values());
  }

  /**
   * 根据类别获取计算器
   */
  getCalculatorsByCategory(categoryId) {
    return this.getAllCalculators().filter(calc => calc.category === categoryId);
  }

  /**
   * 获取所有类别
   */
  getAllCategories() {
    return Array.from(this.categories.values());
  }

  /**
   * 获取类别配置
   */
  getCategory(categoryId) {
    return this.categories.get(categoryId);
  }

  /**
   * 搜索计算器
   */
  searchCalculators(keyword) {
    const lowerKeyword = keyword.toLowerCase();
    return this.getAllCalculators().filter(calc => {
      return calc.name.toLowerCase().includes(lowerKeyword) ||
             calc.description.toLowerCase().includes(lowerKeyword) ||
             calc.tags.some(tag => tag.toLowerCase().includes(lowerKeyword));
    });
  }

  /**
   * 获取热门计算器
   */
  getPopularCalculators() {
    return this.getAllCalculators().filter(calc => calc.popular);
  }

  /**
   * 获取计算器路径
   */
  getCalculatorPath(calculatorId) {
    const calculator = this.getCalculator(calculatorId);
    return calculator ? calculator.path : null;
  }
}

// 创建单例实例
const calculatorRegistry = new CalculatorRegistry();

module.exports = calculatorRegistry;
