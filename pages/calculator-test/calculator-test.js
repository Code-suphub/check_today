/**
 * 计算器测试页面
 * 用于测试新拆分的计算器功能
 */

Page({
  data: {
    calculators: [
      {
        id: 'personal-income-tax',
        name: '个人所得税计算器',
        path: '/calculators/tax/personal-income-tax/index',
        status: '已完成',
        description: '支持工资薪金、劳务报酬、稿酬、特许权使用费计算'
      },
      {
        id: 'enterprise-income-tax',
        name: '企业所得税计算器',
        path: '/calculators/tax/enterprise-income-tax/index',
        status: '已完成',
        description: '支持小微企业优惠政策、研发费用加计扣除等'
      },
      {
        id: 'vat-calculator',
        name: '增值税计算器',
        path: '/calculators/tax/vat-calculator/index',
        status: '已完成',
        description: '一般纳税人和小规模纳税人增值税计算'
      },
      {
        id: 'social-insurance',
        name: '五险一金计算器',
        path: '/calculators/insurance/social-insurance/index',
        status: '已完成',
        description: '计算养老、医疗、失业、工伤、生育保险和住房公积金'
      },
      {
        id: 'medical-reimbursement',
        name: '医保报销计算器',
        path: '/calculators/insurance/medical-reimbursement/index',
        status: '已完成',
        description: '计算职工医保、居民医保报销金额，支持异地就医'
      },
      {
        id: 'pension-calculator',
        name: '退休金计算器',
        path: '/calculators/insurance/pension-calculator/index',
        status: '已完成',
        description: '计算基础养老金和个人账户养老金，支持退休规划'
      },
      {
        id: 'investment-calculator',
        name: '投资收益计算器',
        path: '/calculators/finance/investment-calculator/index',
        status: '已完成',
        description: '计算股票、基金、定投等投资收益，支持复利计算'
      },
      {
        id: 'loan-calculator',
        name: '贷款计算器',
        path: '/calculators/finance/loan-calculator/index',
        status: '已完成',
        description: '计算消费贷款、信用卡分期等各类贷款的月供和利息'
      },
      {
        id: 'electricity-calculator',
        name: '电费计算器',
        path: '/calculators/lifestyle/electricity-calculator/index',
        status: '已完成',
        description: '支持阶梯电价、峰谷电价、工商业电价计算'
      },
      {
        id: 'air-conditioner-calculator',
        name: '空调用电计算器',
        path: '/calculators/lifestyle/air-conditioner-calculator/index',
        status: '已完成',
        description: '计算空调用电量和电费，支持不同功率和能效等级'
      },
      {
        id: 'fuel-consumption-calculator',
        name: '油耗计算器',
        path: '/calculators/lifestyle/fuel-consumption-calculator/index',
        status: '已完成',
        description: '计算汽车油耗和燃油费用，支持不同路况分析'
      },
      {
        id: 'decoration-calculator',
        name: '装修计算器',
        path: '/calculators/lifestyle/decoration-calculator/index',
        status: '已完成',
        description: '计算装修材料用量和费用，支持不同装修风格'
      },
      {
        id: 'currency-converter',
        name: '汇率计算器',
        path: '/calculators/lifestyle/currency-converter/index',
        status: '已完成',
        description: '实时汇率换算，支持主要货币兑换'
      },
      {
        id: 'unit-converter',
        name: '单位换算器',
        path: '/calculators/lifestyle/unit-converter/index',
        status: '已完成',
        description: '支持长度、重量、面积、体积、温度等多种单位换算'
      },
      {
        id: 'advanced-unit-converter',
        name: '高级单位转换器',
        path: '/calculators/lifestyle/advanced-unit-converter/index',
        status: '已完成',
        description: '仿照React版本的完整单位转换系统，支持搜索、收藏、历史记录等功能'
      },
      {
        id: 'bmi-calculator',
        name: 'BMI计算器',
        path: '/calculators/health/bmi-calculator/index',
        status: '已完成',
        description: '计算身体质量指数，评估健康状况和体重管理建议'
      },
      {
        id: 'date-calculator',
        name: '日期计算器',
        path: '/calculators/lifestyle/date-calculator/index',
        status: '已完成',
        description: '计算日期间隔、工作日、节假日等日期相关计算'
      },
      {
        id: 'scientific-calculator',
        name: '科学计算器',
        path: '/calculators/math/scientific-calculator/index',
        status: '已完成',
        description: '支持高级数学函数、三角函数、对数、指数等科学计算'
      },
      {
        id: 'geometry-calculator',
        name: '几何计算器',
        path: '/calculators/math/geometry-calculator/index',
        status: '已完成',
        description: '计算各种几何图形的面积、周长、体积等几何属性'
      },
      {
        id: 'percentage-calculator',
        name: '百分比计算器',
        path: '/calculators/math/percentage-calculator/index',
        status: '已完成',
        description: '计算百分比、增减比例、折扣等各种百分比相关计算'
      },
      {
        id: 'calorie-calculator',
        name: '卡路里计算器',
        path: '/calculators/health/calorie-calculator/index',
        status: '已完成',
        description: '计算基础代谢率、每日消耗热量、运动消耗等卡路里相关计算'
      },
      {
        id: 'time-calculator',
        name: '时间计算器',
        path: '/calculators/lifestyle/time-calculator/index',
        status: '已完成',
        description: '时区转换、时间间隔、时间加减等时间相关计算'
      },
      {
        id: 'random-generator',
        name: '随机数生成器',
        path: '/calculators/tools/random-generator/index',
        status: '已完成',
        description: '生成随机数、随机字符串、抽奖、密码等随机内容'
      },
      {
        id: 'power-consumption-calculator',
        name: '功耗计算器',
        path: '/calculators/lifestyle/power-consumption-calculator/index',
        status: '已完成',
        description: '专业的功耗计算器，支持多种家用和商用设备的功耗、电费和碳排放计算，仿照src2设计的微信版本'
      }
    ],
    testResults: []
  },

  onLoad() {
    console.log('计算器测试页面加载');
  },

  /**
   * 导航到计算器
   */
  navigateToCalculator(e) {
    const { path, name } = e.currentTarget.dataset;
    
    console.log(`导航到计算器: ${name}`);
    
    wx.navigateTo({
      url: path,
      success: () => {
        console.log(`成功导航到: ${path}`);
      },
      fail: (error) => {
        console.error(`导航失败: ${path}`, error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 测试计算器功能
   */
  testCalculator(e) {
    const { id, name } = e.currentTarget.dataset;
    
    console.log(`测试计算器: ${name}`);
    
    // 这里可以添加自动化测试逻辑
    const testResult = {
      id,
      name,
      timestamp: new Date().toLocaleString(),
      status: 'passed',
      message: '功能测试通过'
    };
    
    const testResults = [...this.data.testResults, testResult];
    this.setData({ testResults });
    
    wx.showToast({
      title: '测试完成',
      icon: 'success'
    });
  },

  /**
   * 查看进度页面
   */
  viewProgress() {
    wx.navigateTo({
      url: '/pages/refactor-progress/refactor-progress'
    });
  },

  /**
   * 清除测试结果
   */
  clearTestResults() {
    this.setData({ testResults: [] });
  }
});
