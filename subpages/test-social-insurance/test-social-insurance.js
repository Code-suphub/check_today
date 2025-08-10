// 测试五险一金计算器
Page({
  data: {
    testResults: []
  },

  onLoad() {
    this.runTests();
  },

  async runTests() {
    const tests = [
      {
        name: '北京地区月薪8000元',
        params: { salary: 8000, region: 'beijing', baseAmount: 8000 }
      },
      {
        name: '上海地区月薪12000元',
        params: { salary: 12000, region: 'shanghai', baseAmount: 12000 }
      },
      {
        name: '广州地区月薪6000元',
        params: { salary: 6000, region: 'guangzhou', baseAmount: 6000 }
      },
      {
        name: '深圳地区月薪15000元',
        params: { salary: 15000, region: 'shenzhen', baseAmount: 15000 }
      }
    ];

    const results = [];

    try {
      const SocialInsuranceCalculator = require('../../services/calculator-social-insurance');
      const calculator = new SocialInsuranceCalculator();

      for (const test of tests) {
        try {
          const result = calculator.calculateSocialInsurance(test.params);
          results.push({
            name: test.name,
            success: true,
            data: {
              salary: result.salary,
              region: result.region,
              personalAmount: result.totalPersonalAmount,
              companyAmount: result.totalCompanyAmount,
              afterTaxIncome: result.afterDeductionSalary
            }
          });
        } catch (error) {
          results.push({
            name: test.name,
            success: false,
            error: error.message
          });
        }
      }

      this.setData({
        testResults: results
      });

    } catch (error) {
      console.error('测试失败:', error);
      wx.showToast({
        title: '测试失败',
        icon: 'error'
      });
    }
  }
});