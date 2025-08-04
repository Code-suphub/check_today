/**
 * 药品分类帮助服务
 * 提供甲乙丙类药品的详细说明和帮助信息
 */

const configManager = require('./config-manager');

class DrugHelpService {
  constructor() {
    this.helpData = null;
    this.isLoading = false;
    this.loadPromise = null;
    // 立即初始化默认数据
    this.helpData = this.getDefaultHelpData();
    // 异步加载完整数据
    this.loadHelpData();
  }

  /**
   * 加载药品帮助数据
   */
  async loadHelpData() {
    if (this.isLoading) {
      return this.loadPromise;
    }

    this.isLoading = true;
    this.loadPromise = this._loadData();
    
    try {
      await this.loadPromise;
    } finally {
      this.isLoading = false;
    }
  }

  async _loadData() {
    try {
      const data = await configManager.getConfig('medical/drug_category_help');
      if (data && data.categories) {
        this.helpData = data;
      }
    } catch (error) {
      console.error('加载药品帮助数据失败:', error);
      // 保持使用默认数据
    }
  }

  /**
   * 获取指定类别的药品帮助信息
   * @param {string} category 药品类别 (A/B/C)
   * @returns {Object} 药品帮助信息
   */
  getCategoryHelp(category) {
    if (!this.helpData || !this.helpData.categories) {
      return this.getDefaultCategoryHelp(category);
    }

    try {
      const categoryData = this.helpData.categories[category];
      if (!categoryData) {
        return this.getDefaultCategoryHelp(category);
      }

      return categoryData;
    } catch (error) {
      console.error('获取药品分类帮助信息失败:', error);
      return this.getDefaultCategoryHelp(category);
    }
  }

  /**
   * 获取所有药品分类的简要信息
   * @returns {Array} 药品分类列表
   */
  getAllCategoriesBrief() {
    if (!this.helpData || !this.helpData.categories) {
      return this.getDefaultCategoriesBrief();
    }

    try {
      return Object.keys(this.helpData.categories).map(key => {
        const category = this.helpData.categories[key];
        return {
          code: key,
          name: category.name,
          shortName: category.shortName,
          shortDescription: category.shortDescription,
          icon: category.icon,
          color: category.color,
          reimbursementRate: category.reimbursementRate
        };
      });
    } catch (error) {
      console.error('获取药品分类简要信息失败:', error);
      return this.getDefaultCategoriesBrief();
    }
  }

  /**
   * 获取药品分类的通用信息
   * @returns {Object} 通用信息
   */
  getGeneralInfo() {
    if (!this.helpData) {
      return this.getDefaultGeneralInfo();
    }

    return this.helpData.generalInfo;
  }

  /**
   * 搜索药品示例
   * @param {string} keyword 搜索关键词
   * @returns {Array} 匹配的药品示例
   */
  searchDrugExamples(keyword) {
    if (!this.helpData || !keyword) {
      return [];
    }

    const results = [];
    const lowerKeyword = keyword.toLowerCase();

    Object.keys(this.helpData.categories).forEach(categoryKey => {
      const category = this.helpData.categories[categoryKey];
      const matchingExamples = category.examples.filter(example => 
        example.toLowerCase().includes(lowerKeyword)
      );

      matchingExamples.forEach(example => {
        results.push({
          category: categoryKey,
          categoryName: category.name,
          example: example,
          reimbursementRate: category.reimbursementRate
        });
      });
    });

    return results;
  }

  /**
   * 获取默认的药品帮助数据
   * @returns {Object} 默认帮助数据
   */
  getDefaultHelpData() {
    return {
      categories: {
        A: this.getDefaultCategoryHelp('A'),
        B: this.getDefaultCategoryHelp('B'),
        C: this.getDefaultCategoryHelp('C')
      },
      generalInfo: this.getDefaultGeneralInfo()
    };
  }

  /**
   * 获取默认的分类帮助信息
   * @param {string} category 药品类别
   * @returns {Object} 默认分类帮助信息
   */
  getDefaultCategoryHelp(category) {
    const defaultData = {
      A: {
        name: "甲类药品",
        shortName: "甲类",
        description: "临床治疗必需、使用广泛、疗效确切的基础药品",
        reimbursementRate: "100%",
        personalPaymentRate: "0%",
        shortDescription: "100%纳入报销，个人无需承担",
        examples: ["阿司匹林", "青霉素", "胰岛素"],
        note: "甲类药品完全由医保基金支付",
        icon: "💊",
        color: "#4CAF50"
      },
      B: {
        name: "乙类药品",
        shortName: "乙类",
        description: "临床治疗必需，但价格相对较高的药品",
        reimbursementRate: "80-95%",
        personalPaymentRate: "5-20%",
        shortDescription: "个人先付5-20%，余额按比例报销",
        examples: ["头孢类抗生素", "洛伐他汀", "奥美拉唑"],
        note: "乙类药品需要个人先承担一定比例",
        icon: "💉",
        color: "#FF9800"
      },
      C: {
        name: "丙类药品",
        shortName: "丙类",
        description: "不在医保目录内的药品",
        reimbursementRate: "0%",
        personalPaymentRate: "100%",
        shortDescription: "不纳入医保，完全个人承担",
        examples: ["保健品", "美容药品", "减肥药物"],
        note: "丙类药品完全不在医保报销范围内",
        icon: "🚫",
        color: "#F44336"
      }
    };

    return defaultData[category] || defaultData.A;
  }

  /**
   * 获取默认的分类简要信息
   * @returns {Array} 默认分类简要信息
   */
  getDefaultCategoriesBrief() {
    return [
      {
        code: 'A',
        name: '甲类药品',
        shortName: '甲类',
        shortDescription: '100%纳入报销，个人无需承担',
        icon: '💊',
        color: '#4CAF50',
        reimbursementRate: '100%'
      },
      {
        code: 'B',
        name: '乙类药品',
        shortName: '乙类',
        shortDescription: '个人先付5-20%，余额按比例报销',
        icon: '💉',
        color: '#FF9800',
        reimbursementRate: '80-95%'
      },
      {
        code: 'C',
        name: '丙类药品',
        shortName: '丙类',
        shortDescription: '不纳入医保，完全个人承担',
        icon: '🚫',
        color: '#F44336',
        reimbursementRate: '0%'
      }
    ];
  }

  /**
   * 获取默认的通用信息
   * @returns {Object} 默认通用信息
   */
  getDefaultGeneralInfo() {
    return {
      title: "医保药品分类说明",
      subtitle: "了解甲乙丙类药品的区别和报销政策",
      summary: "医保药品目录将药品分为甲、乙、丙三类，报销比例依次递减。",
      tips: [
        "就医时可询问医生开具甲类药品，减少个人负担",
        "乙类药品虽需个人先付，但整体仍有较好的报销比例",
        "丙类药品完全自费，购买前请慎重考虑"
      ],
      lastUpdated: "2024年8月2日",
      source: "基于国家医保局最新药品目录整理"
    };
  }
}

// 创建单例实例
const drugHelpService = new DrugHelpService();

module.exports = drugHelpService;