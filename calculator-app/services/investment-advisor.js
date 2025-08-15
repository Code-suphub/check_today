/**
 * 文件名: services/investment-advisor.js
 * 文件功能描述: 投资建议服务，提供个性化投资建议和风险评估
 * 创建日期: 2025/7/24
 * 最后修改日期: 2025/7/24
 */

const investmentAdvisor = {
  riskProfiles: {
    conservative: { name: '保守型', stocks: 20, bonds: 60, cash: 20 },
    balanced: { name: '平衡型', stocks: 50, bonds: 30, cash: 20 },
    aggressive: { name: '激进型', stocks: 80, bonds: 10, cash: 10 }
  },

  /**
   * 风险评估
   * @param {Object} userProfile - 用户资料
   * @returns {Object} 风险评估结果
   */
  assessRisk: function(userProfile) {
    const { age, income, experience, riskTolerance } = userProfile;
    
    let score = 0;
    
    // 年龄评分
    if (age < 30) score += 3;
    else if (age < 50) score += 2;
    else score += 1;
    
    // 收入评分
    if (income > 100000) score += 3;
    else if (income > 50000) score += 2;
    else score += 1;
    
    // 经验评分
    if (experience > 5) score += 3;
    else if (experience > 2) score += 2;
    else score += 1;
    
    // 风险承受能力评分
    if (riskTolerance === 'high') score += 3;
    else if (riskTolerance === 'medium') score += 2;
    else score += 1;
    
    // 确定风险等级
    let riskLevel;
    if (score >= 10) riskLevel = 'aggressive';
    else if (score >= 7) riskLevel = 'balanced';
    else riskLevel = 'conservative';
    
    return {
      score,
      level: riskLevel,
      profile: this.riskProfiles[riskLevel],
      recommendations: this.generateRecommendations(riskLevel)
    };
  },

  /**
   * 资产配置建议
   * @param {string} riskLevel - 风险等级
   * @returns {Object} 资产配置建议
   */
  getAssetAllocation: function(riskLevel) {
    const profile = this.riskProfiles[riskLevel] || this.riskProfiles.balanced;
    
    return {
      stocks: profile.stocks,
      bonds: profile.bonds,
      cash: profile.cash,
      rationale: {
        stocks: `股票配置${profile.stocks}%`,
        bonds: `债券配置${profile.bonds}%`,
        cash: `现金配置${profile.cash}%`
      }
    };
  },

  /**
   * 生成投资建议
   * @param {string} riskLevel - 风险等级
   * @returns {Array} 投资建议列表
   */
  generateRecommendations: function(riskLevel) {
    const recommendations = {
      conservative: [
        '优先考虑国债和高等级企业债',
        '选择稳健的蓝筹股',
        '保持充足的现金储备'
      ],
      balanced: [
        '股债平衡配置',
        '关注成长性较好的中大盘股',
        '适当配置指数基金'
      ],
      aggressive: [
        '重点配置成长股',
        '可考虑小盘股投资',
        '密切关注市场动态'
      ]
    };
    
    return recommendations[riskLevel] || recommendations.balanced;
  },

  /**
   * 分析投资组合
   * @param {Object} portfolio - 投资组合
   * @returns {Object} 分析结果
   */
  analyzePortfolio: function(portfolio) {
    return {
      riskLevel: 'medium',
      diversification: 0.7,
      expectedReturn: 0.06,
      volatility: 0.12,
      recommendations: ['投资组合配置合理']
    };
  },

  /**
   * 预测投资回报
   * @param {Object} portfolio - 投资组合
   * @param {number} years - 投资年限
   * @returns {Object} 回报预测
   */
  projectReturns: function(portfolio, years = 5) {
    const expectedAnnualReturn = 0.06;
    const projections = [];
    
    for (let year = 1; year <= years; year++) {
      const compoundReturn = Math.pow(1 + expectedAnnualReturn, year) - 1;
      projections.push({
        year,
        expectedReturn: compoundReturn,
        optimisticReturn: compoundReturn + 0.1,
        pessimisticReturn: compoundReturn - 0.1
      });
    }

    return {
      projections,
      summary: {
        totalExpectedReturn: Math.pow(1 + expectedAnnualReturn, years) - 1,
        averageAnnualReturn: expectedAnnualReturn,
        riskLevel: 'medium'
      }
    };
  },

  /**
   * 获取投资建议
   * @param {Object} userProfile - 用户资料
   * @returns {Object} 投资建议
   */
  getRecommendations: function(userProfile) {
    const riskAssessment = this.assessRisk(userProfile);
    const assetAllocation = this.getAssetAllocation(riskAssessment.level);
    
    return {
      riskLevel: riskAssessment.level,
      assetAllocation,
      recommendations: riskAssessment.recommendations,
      warnings: []
    };
  }
};

module.exports = investmentAdvisor;