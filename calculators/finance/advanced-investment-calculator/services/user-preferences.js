/**
 * 用户偏好设置和数据管理服务
 */

const USER_PREFERENCES_KEY = 'advanced_investment_calculator_preferences';
const FAVORITES_KEY = 'advanced_investment_calculator_favorites';
const CALCULATION_HISTORY_KEY = 'advanced_investment_calculator_history';
const RISK_PROFILE_KEY = 'advanced_investment_calculator_risk_profile';

/**
 * 用户偏好设置管理
 */
class UserPreferencesService {
  
  /**
   * 获取用户偏好设置
   */
  static async getUserPreferences() {
    try {
      const preferences = wx.getStorageSync(USER_PREFERENCES_KEY);
      return preferences || this.getDefaultPreferences();
    } catch (error) {
      console.error('获取用户偏好失败:', error);
      return this.getDefaultPreferences();
    }
  }

  /**
   * 保存用户偏好设置
   */
  static async saveUserPreferences(preferences) {
    try {
      await wx.setStorage({
        key: USER_PREFERENCES_KEY,
        data: {
          ...this.getDefaultPreferences(),
          ...preferences,
          updatedAt: Date.now()
        }
      });
      return true;
    } catch (error) {
      console.error('保存用户偏好失败:', error);
      return false;
    }
  }

  /**
   * 获取默认偏好设置
   */
  static getDefaultPreferences() {
    return {
      riskTolerance: 'moderate', // conservative, moderate, aggressive
      investmentHorizon: 'medium', // short, medium, long
      liquidityNeed: 50, // 0-100
      displayCurrency: 'CNY',
      showAdvancedFeatures: false,
      enableNotifications: true,
      defaultCalculationMethod: 'auto',
      favoriteCategories: ['equity', 'fixed-income'],
      hiddenRiskLevels: ['R5'], // 默认隐藏极高风险产品
      preferredSortBy: 'expectedReturn',
      theme: 'auto', // light, dark, auto
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  }

  /**
   * 更新特定偏好设置
   */
  static async updatePreference(key, value) {
    const preferences = await this.getUserPreferences();
    preferences[key] = value;
    preferences.updatedAt = Date.now();
    return await this.saveUserPreferences(preferences);
  }

  /**
   * 获取收藏列表
   */
  static async getFavorites() {
    try {
      const favorites = wx.getStorageSync(FAVORITES_KEY);
      return favorites || [];
    } catch (error) {
      console.error('获取收藏列表失败:', error);
      return [];
    }
  }

  /**
   * 添加收藏
   */
  static async addFavorite(assetId) {
    try {
      const favorites = await this.getFavorites();
      if (!favorites.includes(assetId)) {
        favorites.push(assetId);
        await wx.setStorage({
          key: FAVORITES_KEY,
          data: favorites
        });
        
        // 记录操作日志
        this.logUserAction('add_favorite', { assetId });
      }
      return true;
    } catch (error) {
      console.error('添加收藏失败:', error);
      return false;
    }
  }

  /**
   * 移除收藏
   */
  static async removeFavorite(assetId) {
    try {
      let favorites = await this.getFavorites();
      favorites = favorites.filter(id => id !== assetId);
      await wx.setStorage({
        key: FAVORITES_KEY,
        data: favorites
      });
      
      // 记录操作日志
      this.logUserAction('remove_favorite', { assetId });
      return true;
    } catch (error) {
      console.error('移除收藏失败:', error);
      return false;
    }
  }

  /**
   * 检查是否已收藏
   */
  static async isFavorite(assetId) {
    const favorites = await this.getFavorites();
    return favorites.includes(assetId);
  }

  /**
   * 保存计算历史
   */
  static async saveCalculationHistory(calculation) {
    try {
      const history = await this.getCalculationHistory();
      const newCalculation = {
        id: Date.now().toString(),
        ...calculation,
        timestamp: Date.now()
      };

      history.unshift(newCalculation);

      // 限制历史记录数量（保留最近100条）
      if (history.length > 100) {
        history.splice(100);
      }

      await wx.setStorage({
        key: CALCULATION_HISTORY_KEY,
        data: history
      });

      // 记录操作日志
      this.logUserAction('save_calculation', { 
        assetId: calculation.asset.id,
        calculationType: calculation.result.main.label
      });

      return newCalculation.id;
    } catch (error) {
      console.error('保存计算历史失败:', error);
      return null;
    }
  }

  /**
   * 获取计算历史
   */
  static async getCalculationHistory(limit = 50) {
    try {
      const history = wx.getStorageSync(CALCULATION_HISTORY_KEY);
      const fullHistory = history || [];
      return limit ? fullHistory.slice(0, limit) : fullHistory;
    } catch (error) {
      console.error('获取计算历史失败:', error);
      return [];
    }
  }

  /**
   * 删除计算历史记录
   */
  static async deleteCalculationHistory(calculationId) {
    try {
      let history = await this.getCalculationHistory();
      history = history.filter(calc => calc.id !== calculationId);
      await wx.setStorage({
        key: CALCULATION_HISTORY_KEY,
        data: history
      });
      return true;
    } catch (error) {
      console.error('删除计算历史失败:', error);
      return false;
    }
  }

  /**
   * 清空计算历史
   */
  static async clearCalculationHistory() {
    try {
      await wx.removeStorage({ key: CALCULATION_HISTORY_KEY });
      this.logUserAction('clear_history');
      return true;
    } catch (error) {
      console.error('清空计算历史失败:', error);
      return false;
    }
  }

  /**
   * 风险评估结果管理
   */
  static async saveRiskProfile(riskProfile) {
    try {
      const profile = {
        ...riskProfile,
        timestamp: Date.now(),
        version: '1.0'
      };

      await wx.setStorage({
        key: RISK_PROFILE_KEY,
        data: profile
      });

      // 同时更新用户偏好中的风险容忍度
      await this.updatePreference('riskTolerance', riskProfile.riskTolerance);
      
      this.logUserAction('complete_risk_assessment', { 
        riskTolerance: riskProfile.riskTolerance 
      });
      
      return true;
    } catch (error) {
      console.error('保存风险评估失败:', error);
      return false;
    }
  }

  /**
   * 获取风险评估结果
   */
  static async getRiskProfile() {
    try {
      const profile = wx.getStorageSync(RISK_PROFILE_KEY);
      return profile || null;
    } catch (error) {
      console.error('获取风险评估失败:', error);
      return null;
    }
  }

  /**
   * 风险评估问卷
   */
  static getRiskAssessmentQuestions() {
    return [
      {
        id: 'investment_experience',
        question: '您的投资经验如何？',
        type: 'single',
        options: [
          { value: 1, label: '没有投资经验', score: 1 },
          { value: 2, label: '1-3年投资经验', score: 2 },
          { value: 3, label: '3-5年投资经验', score: 3 },
          { value: 4, label: '5年以上投资经验', score: 4 }
        ]
      },
      {
        id: 'loss_tolerance',
        question: '如果投资出现20%的亏损，您会？',
        type: 'single',
        options: [
          { value: 1, label: '立即卖出止损', score: 1 },
          { value: 2, label: '减少部分持仓', score: 2 },
          { value: 3, label: '继续持有观察', score: 3 },
          { value: 4, label: '考虑加仓摊低成本', score: 4 }
        ]
      },
      {
        id: 'investment_goal',
        question: '您的主要投资目标是？',
        type: 'single',
        options: [
          { value: 1, label: '保值增值，稳定收益', score: 1 },
          { value: 2, label: '超越通胀，适度增长', score: 2 },
          { value: 3, label: '长期增值，可承受波动', score: 3 },
          { value: 4, label: '追求高收益，高风险高回报', score: 4 }
        ]
      },
      {
        id: 'time_horizon',
        question: '您的投资期限多长？',
        type: 'single',
        options: [
          { value: 1, label: '1年以内', score: 1 },
          { value: 2, label: '1-3年', score: 2 },
          { value: 3, label: '3-5年', score: 3 },
          { value: 4, label: '5年以上', score: 4 }
        ]
      },
      {
        id: 'income_stability',
        question: '您的收入稳定性如何？',
        type: 'single',
        options: [
          { value: 1, label: '收入不稳定', score: 1 },
          { value: 2, label: '收入相对稳定', score: 2 },
          { value: 3, label: '收入稳定', score: 3 },
          { value: 4, label: '收入非常稳定且有多重来源', score: 4 }
        ]
      }
    ];
  }

  /**
   * 计算风险评估结果
   */
  static calculateRiskAssessment(answers) {
    const totalScore = answers.reduce((sum, answer) => sum + answer.score, 0);
    const maxScore = this.getRiskAssessmentQuestions().length * 4;
    const percentage = (totalScore / maxScore) * 100;

    let riskTolerance, recommendation, description;

    if (percentage < 40) {
      riskTolerance = 'conservative';
      recommendation = '保守型投资者';
      description = '适合低风险投资产品，如银行存款、国债、货币基金等';
    } else if (percentage < 70) {
      riskTolerance = 'moderate';
      recommendation = '稳健型投资者';
      description = '适合中等风险投资产品，可配置部分股票基金和债券';
    } else {
      riskTolerance = 'aggressive';
      recommendation = '激进型投资者';
      description = '可承受高风险，适合股票、期货、加密货币等高收益产品';
    }

    return {
      riskTolerance,
      recommendation,
      description,
      score: totalScore,
      percentage: Math.round(percentage),
      answers,
      timestamp: Date.now()
    };
  }

  /**
   * 获取个性化推荐
   */
  static async getPersonalizedRecommendations() {
    const preferences = await this.getUserPreferences();
    const riskProfile = await this.getRiskProfile();
    const favorites = await this.getFavorites();
    const history = await this.getCalculationHistory(10);

    // 基于用户偏好和历史行为的推荐算法
    const recommendations = {
      suggestedAssets: [],
      riskWarnings: [],
      tips: []
    };

    // 基于风险偏好推荐
    if (riskProfile) {
      const riskLevel = riskProfile.riskTolerance;
      if (riskLevel === 'conservative') {
        recommendations.suggestedAssets.push('china-treasury-10y', 'money-market-fund');
        recommendations.tips.push('建议配置60%债券 + 40%现金类产品');
      } else if (riskLevel === 'moderate') {
        recommendations.suggestedAssets.push('csi300-etf', 'spy-etf');
        recommendations.tips.push('建议配置40%股票 + 60%债券的平衡组合');
      } else {
        recommendations.suggestedAssets.push('bitcoin', 'vanilla-call-option');
        recommendations.tips.push('可适当配置高风险高收益产品，但需控制仓位');
      }
    }

    // 基于历史计算的推荐
    const calculatedAssets = history.map(calc => calc.asset.id);
    const uniqueAssets = [...new Set(calculatedAssets)];
    if (uniqueAssets.length > 0) {
      recommendations.tips.push(`您最近关注的产品：${uniqueAssets.slice(0, 3).join('、')}`);
    }

    return recommendations;
  }

  /**
   * 用户行为日志记录
   */
  static logUserAction(action, data = {}) {
    try {
      const log = {
        action,
        data,
        timestamp: Date.now(),
        userAgent: wx.getSystemInfoSync()
      };
      
      // 这里可以发送到服务器进行分析
      console.log('User Action:', log);
    } catch (error) {
      console.error('记录用户行为失败:', error);
    }
  }

  /**
   * 导出用户数据
   */
  static async exportUserData() {
    try {
      const userData = {
        preferences: await this.getUserPreferences(),
        favorites: await this.getFavorites(),
        history: await this.getCalculationHistory(),
        riskProfile: await this.getRiskProfile(),
        exportTime: Date.now(),
        version: '1.0'
      };

      return userData;
    } catch (error) {
      console.error('导出用户数据失败:', error);
      return null;
    }
  }

  /**
   * 清除所有用户数据
   */
  static async clearAllUserData() {
    try {
      await wx.removeStorage({ key: USER_PREFERENCES_KEY });
      await wx.removeStorage({ key: FAVORITES_KEY });
      await wx.removeStorage({ key: CALCULATION_HISTORY_KEY });
      await wx.removeStorage({ key: RISK_PROFILE_KEY });
      
      this.logUserAction('clear_all_data');
      return true;
    } catch (error) {
      console.error('清除用户数据失败:', error);
      return false;
    }
  }

  /**
   * 数据统计
   */
  static async getUserStatistics() {
    const history = await this.getCalculationHistory();
    const favorites = await this.getFavorites();
    
    // 计算统计数据
    const totalCalculations = history.length;
    const favoriteCount = favorites.length;
    
    // 最常计算的资产类型
    const assetCategories = history.map(calc => calc.asset.category);
    const categoryCounts = assetCategories.reduce((acc, category) => {
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});
    
    const mostUsedCategory = Object.keys(categoryCounts).reduce((a, b) => 
      categoryCounts[a] > categoryCounts[b] ? a : b, ''
    );

    // 平均投资金额
    const amounts = history.map(calc => parseFloat(calc.form.investmentAmount || 0));
    const avgInvestmentAmount = amounts.length > 0 
      ? amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length 
      : 0;

    return {
      totalCalculations,
      favoriteCount,
      mostUsedCategory,
      avgInvestmentAmount: Math.round(avgInvestmentAmount),
      lastActivityTime: history[0]?.timestamp || null,
      categories: categoryCounts
    };
  }
}

module.exports = UserPreferencesService;