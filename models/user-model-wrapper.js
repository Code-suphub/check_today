/**
 * 用户模型包装器
 * 为首页提供简化的用户数据接口
 */

const UserModel = require('./user-model');

class UserModelWrapper {
  constructor() {
    this.userModel = new UserModel();
    // 使用固定的用户ID，因为这是单用户应用
    this.defaultOpenId = 'default_user';
  }

  /**
   * 获取最近使用的计算器列表
   * @returns {Promise<Array>} 最近使用的计算器ID列表
   */
  async getRecentUsed() {
    try {
      const userData = await this.userModel.getUserData(this.defaultOpenId);
      if (!userData) {
        await this.userModel.initializeUser(this.defaultOpenId);
        return [];
      }
      return userData.recentUsed || [];
    } catch (error) {
      console.error('获取最近使用记录失败:', error);
      return [];
    }
  }

  /**
   * 添加最近使用的计算器
   * @param {string} calculatorId - 计算器ID
   */
  async addRecentUsed(calculatorId) {
    try {
      let userData = await this.userModel.getUserData(this.defaultOpenId);
      if (!userData) {
        userData = await this.userModel.initializeUser(this.defaultOpenId);
      }

      if (!userData.recentUsed) {
        userData.recentUsed = [];
      }

      // 移除已存在的记录
      userData.recentUsed = userData.recentUsed.filter(id => id !== calculatorId);
      
      // 添加到开头
      userData.recentUsed.unshift(calculatorId);
      
      // 限制数量（最多保存20个）
      userData.recentUsed = userData.recentUsed.slice(0, 20);

      // 保存到缓存和存储
      this.userModel.userCache.set(this.defaultOpenId, userData);
      await this.userModel.saveToStorage(this.defaultOpenId);
    } catch (error) {
      console.error('添加最近使用记录失败:', error);
    }
  }

  /**
   * 清空最近使用记录
   */
  async clearRecentUsed() {
    try {
      let userData = await this.userModel.getUserData(this.defaultOpenId);
      if (!userData) {
        userData = await this.userModel.initializeUser(this.defaultOpenId);
      }

      userData.recentUsed = [];

      // 保存到缓存和存储
      this.userModel.userCache.set(this.defaultOpenId, userData);
      await this.userModel.saveToStorage(this.defaultOpenId);
    } catch (error) {
      console.error('清空最近使用记录失败:', error);
    }
  }

  /**
   * 获取收藏列表
   * @returns {Promise<Array>} 收藏的计算器ID列表
   */
  async getFavorites() {
    try {
      return await this.userModel.getFavorites(this.defaultOpenId);
    } catch (error) {
      console.error('获取收藏列表失败:', error);
      return [];
    }
  }

  /**
   * 切换收藏状态
   * @param {string} calculatorId - 计算器ID
   * @returns {Promise<boolean>} 切换后的收藏状态
   */
  async toggleFavorite(calculatorId) {
    try {
      const isFavorited = await this.userModel.isFavorite(this.defaultOpenId, calculatorId);
      
      if (isFavorited) {
        await this.userModel.removeFavorite(this.defaultOpenId, calculatorId);
        return false;
      } else {
        await this.userModel.addFavorite(this.defaultOpenId, calculatorId);
        return true;
      }
    } catch (error) {
      console.error('切换收藏状态失败:', error);
      return false;
    }
  }

  /**
   * 添加历史记录
   * @param {Object} record - 历史记录
   */
  async addHistory(record) {
    try {
      await this.userModel.addHistoryRecord(this.defaultOpenId, record);
    } catch (error) {
      console.error('添加历史记录失败:', error);
    }
  }

  /**
   * 获取历史记录
   * @returns {Promise<Array>} 历史记录列表
   */
  async getHistory() {
    try {
      return await this.userModel.getHistory(this.defaultOpenId);
    } catch (error) {
      console.error('获取历史记录失败:', error);
      return [];
    }
  }
}

// 创建单例实例
const userModelWrapper = new UserModelWrapper();

module.exports = userModelWrapper;