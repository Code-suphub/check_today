/**
 * 重构状态追踪服务
 * 记录每个计算器的拆分和更改状态
 */

class RefactorTracker {
  constructor() {
    this.statusFile = 'refactor-status.json';
    this.status = {
      version: '1.0.0',
      lastUpdated: null,
      totalCalculators: 38,
      categories: {
        tax: { total: 3, completed: 0, inProgress: 0 },
        insurance: { total: 3, completed: 0, inProgress: 0 },
        finance: { total: 3, completed: 0, inProgress: 0 },
        lifestyle: { total: 14, completed: 0, inProgress: 0 },
        mathematics: { total: 8, completed: 0, inProgress: 0 },
        medical: { total: 7, completed: 0, inProgress: 0 }
      },
      calculators: {}
    };
    this.initializeCalculatorStatus();
    this.loadStatus();
  }

  /**
   * 加载状态文件
   */
  loadStatus() {
    try {
      // 在实际环境中，这里应该从文件系统或存储中加载
      // 暂时使用内存存储
      const savedStatus = wx.getStorageSync('refactor_status');
      if (savedStatus) {
        this.status = { ...this.status, ...savedStatus };
      } else {
        this.initializeCalculatorStatus();
      }
    } catch (error) {
      console.error('加载重构状态失败:', error);
      this.initializeCalculatorStatus();
    }
  }

  /**
   * 保存状态文件
   */
  saveStatus() {
    try {
      this.status.lastUpdated = new Date().toISOString();
      wx.setStorageSync('refactor_status', this.status);
    } catch (error) {
      console.error('保存重构状态失败:', error);
    }
  }

  /**
   * 初始化计算器状态
   */
  initializeCalculatorStatus() {
    this.calculatorConfigs = [
      // 税务计算
      { id: 'personal-income-tax', name: '个人所得税计算器', category: 'tax' },
      { id: 'enterprise-income-tax', name: '企业所得税计算器', category: 'tax' },
      { id: 'vat-calculator', name: '增值税计算器', category: 'tax' },
      
      // 社保医保
      { id: 'social-insurance', name: '五险一金计算器', category: 'insurance' },
      { id: 'medical-reimbursement', name: '医保报销计算器', category: 'insurance' },
      { id: 'pension-calculator', name: '退休金计算器', category: 'insurance' },
      
      // 金融理财
      { id: 'mortgage-calculator', name: '房贷计算器', category: 'finance' },
      { id: 'investment-calculator', name: '投资收益计算器', category: 'finance' },
      { id: 'loan-calculator', name: '贷款计算器', category: 'finance' },
      
      // 生活实用
      { id: 'electricity-calculator', name: '电费计算器', category: 'lifestyle' },
      { id: 'air-conditioner-calculator', name: '空调用电计算器', category: 'lifestyle' },
      { id: 'fuel-consumption-calculator', name: '油耗计算器', category: 'lifestyle' },
      { id: 'decoration-calculator', name: '装修计算器', category: 'lifestyle' },
      { id: 'currency-converter', name: '汇率计算器', category: 'lifestyle' },
      { id: 'unit-converter', name: '单位换算器', category: 'lifestyle' },
      { id: 'date-calculator', name: '日期计算器', category: 'lifestyle' },
      { id: 'time-calculator', name: '时间计算器', category: 'lifestyle' },

      // 医疗健康
      { id: 'bmi-calculator', name: 'BMI计算器', category: 'health' },
      { id: 'calorie-calculator', name: '卡路里计算器', category: 'health' },

      // 数学工具
      { id: 'scientific-calculator', name: '科学计算器', category: 'math' },
      { id: 'geometry-calculator', name: '几何计算器', category: 'math' },
      { id: 'percentage-calculator', name: '百分比计算器', category: 'math' },

      // 实用工具
      { id: 'random-generator', name: '随机数生成器', category: 'tools' },
      { id: 'weight-loss-calculator', name: '减肥计算器', category: 'lifestyle' },
      { id: 'house-area-calculator', name: '房屋面积计算器', category: 'lifestyle' },
      { id: 'education-cost-calculator', name: '教育费用计算器', category: 'lifestyle' },
      { id: 'wedding-cost-calculator', name: '婚庆费用计算器', category: 'lifestyle' },
      { id: 'retirement-planning-calculator', name: '养老规划计算器', category: 'lifestyle' },
      { id: 'childcare-cost-calculator', name: '育儿费用计算器', category: 'lifestyle' },
      { id: 'pet-cost-calculator', name: '宠物费用计算器', category: 'lifestyle' },
      { id: 'travel-cost-calculator', name: '旅行费用计算器', category: 'lifestyle' },
      { id: 'carbon-footprint-calculator', name: '环保节能计算器', category: 'lifestyle' },
      { id: 'power-consumption-calculator', name: '功耗计算器', category: 'lifestyle' },
      
      // 数学工具
      { id: 'scientific-calculator', name: '科学计算器', category: 'mathematics' },
      { id: 'unit-converter', name: '单位换算器', category: 'mathematics' },
      { id: 'geometry-calculator', name: '几何计算器', category: 'mathematics' },
      { id: 'statistics-calculator', name: '统计计算器', category: 'mathematics' },
      { id: 'probability-calculator', name: '概率计算器', category: 'mathematics' },
      { id: 'equation-solver', name: '方程求解器', category: 'mathematics' },
      { id: 'sequence-calculator', name: '数列计算器', category: 'mathematics' },
      { id: 'function-plotter', name: '函数图像计算器', category: 'mathematics' },
      
      // 医疗健康
      { id: 'drug-dosage-calculator', name: '药物剂量计算器', category: 'medical' },
      { id: 'bmi-calculator', name: 'BMI计算器', category: 'medical' },
      { id: 'blood-pressure-evaluator', name: '血压评估器', category: 'medical' },
      { id: 'pregnancy-calculator', name: '孕期计算器', category: 'medical' },
      { id: 'nutrition-calculator', name: '营养需求计算器', category: 'medical' },
      { id: 'exercise-calculator', name: '运动消耗计算器', category: 'medical' },
      { id: 'sleep-quality-evaluator', name: '睡眠质量评估器', category: 'medical' }
    ];

    this.calculatorConfigs.forEach(calc => {
      this.status.calculators[calc.id] = {
        id: calc.id,
        name: calc.name,
        category: calc.category,
        refactorStatus: 'pending', // pending, in-progress, completed, tested
        testStatus: 'not-tested', // not-tested, testing, passed, failed
        createdAt: null,
        updatedAt: null,
        notes: '',
        issues: []
      };
    });

    this.saveStatus();
  }

  /**
   * 更新计算器状态
   */
  updateCalculatorStatus(calculatorId, updates) {
    if (!this.status.calculators[calculatorId]) {
      // 如果计算器不存在，自动创建
      const calculator = this.calculatorConfigs.find(calc => calc.id === calculatorId);
      if (calculator) {
        this.status.calculators[calculatorId] = {
          id: calculator.id,
          name: calculator.name,
          category: calculator.category,
          refactorStatus: 'pending',
          testStatus: 'not-tested',
          createdAt: null,
          updatedAt: null,
          notes: '',
          issues: []
        };
      } else {
        console.error(`计算器 ${calculatorId} 不存在于配置中`);
        return false;
      }
    }

    const calculator = this.status.calculators[calculatorId];
    const oldStatus = calculator.refactorStatus;
    
    // 更新计算器状态
    Object.assign(calculator, updates, {
      updatedAt: new Date().toISOString()
    });

    // 如果是第一次创建，设置创建时间
    if (!calculator.createdAt && updates.refactorStatus === 'in-progress') {
      calculator.createdAt = new Date().toISOString();
    }

    // 更新类别统计
    this.updateCategoryStats(calculator.category, oldStatus, calculator.refactorStatus);
    
    this.saveStatus();
    return true;
  }

  /**
   * 更新类别统计
   */
  updateCategoryStats(category, oldStatus, newStatus) {
    const categoryStats = this.status.categories[category];
    if (!categoryStats) return;

    // 减少旧状态计数
    if (oldStatus === 'in-progress') {
      categoryStats.inProgress = Math.max(0, categoryStats.inProgress - 1);
    } else if (oldStatus === 'completed') {
      categoryStats.completed = Math.max(0, categoryStats.completed - 1);
    }

    // 增加新状态计数
    if (newStatus === 'in-progress') {
      categoryStats.inProgress++;
    } else if (newStatus === 'completed') {
      categoryStats.completed++;
    }
  }

  /**
   * 获取计算器状态
   */
  getCalculatorStatus(calculatorId) {
    return this.status.calculators[calculatorId] || null;
  }

  /**
   * 获取类别状态
   */
  getCategoryStatus(category) {
    return this.status.categories[category] || null;
  }

  /**
   * 获取整体进度
   */
  getOverallProgress() {
    const total = this.status.totalCalculators;
    let completed = 0;
    let inProgress = 0;

    Object.values(this.status.categories).forEach(cat => {
      completed += cat.completed;
      inProgress += cat.inProgress;
    });

    return {
      total,
      completed,
      inProgress,
      pending: total - completed - inProgress,
      completionRate: Math.round((completed / total) * 100)
    };
  }

  /**
   * 获取所有计算器状态
   */
  getAllCalculatorStatus() {
    return Object.values(this.status.calculators);
  }

  /**
   * 根据状态筛选计算器
   */
  getCalculatorsByStatus(refactorStatus) {
    return Object.values(this.status.calculators)
      .filter(calc => calc.refactorStatus === refactorStatus);
  }

  /**
   * 根据类别获取计算器状态
   */
  getCalculatorsByCategory(category) {
    return Object.values(this.status.calculators)
      .filter(calc => calc.category === category);
  }

  /**
   * 添加问题记录
   */
  addIssue(calculatorId, issue) {
    const calculator = this.status.calculators[calculatorId];
    if (!calculator) return false;

    calculator.issues.push({
      id: Date.now(),
      description: issue,
      createdAt: new Date().toISOString(),
      resolved: false
    });

    this.saveStatus();
    return true;
  }

  /**
   * 解决问题
   */
  resolveIssue(calculatorId, issueId) {
    const calculator = this.status.calculators[calculatorId];
    if (!calculator) return false;

    const issue = calculator.issues.find(i => i.id === issueId);
    if (issue) {
      issue.resolved = true;
      issue.resolvedAt = new Date().toISOString();
      this.saveStatus();
      return true;
    }

    return false;
  }

  /**
   * 生成进度报告
   */
  generateProgressReport() {
    const overall = this.getOverallProgress();
    const categories = Object.entries(this.status.categories).map(([id, stats]) => ({
      id,
      name: this.getCategoryName(id),
      ...stats,
      completionRate: Math.round((stats.completed / stats.total) * 100)
    }));

    return {
      overall,
      categories,
      lastUpdated: this.status.lastUpdated,
      version: this.status.version
    };
  }

  /**
   * 获取类别名称
   */
  getCategoryName(categoryId) {
    const names = {
      tax: '税务计算',
      insurance: '社保医保',
      finance: '金融理财',
      lifestyle: '生活实用',
      mathematics: '数学工具',
      medical: '医疗健康'
    };
    return names[categoryId] || categoryId;
  }
}

// 创建单例实例
const refactorTracker = new RefactorTracker();

module.exports = refactorTracker;
