/**
 * 搜索历史服务
 * 提供搜索历史的本地存储和管理功能
 */
class SearchHistoryService {
  constructor() {
    this.storageKey = 'calculator_search_history';
    this.maxHistoryCount = 20; // 最多保存20条搜索历史
  }

  /**
   * 获取搜索历史
   * @returns {Array} 搜索历史数组
   */
  getSearchHistory() {
    try {
      const history = wx.getStorageSync(this.storageKey) || [];
      return Array.isArray(history) ? history : [];
    } catch (error) {
      console.error('获取搜索历史失败:', error);
      return [];
    }
  }

  /**
   * 添加搜索记录
   * @param {string} keyword - 搜索关键词
   */
  addSearchRecord(keyword) {
    if (!keyword || typeof keyword !== 'string') {
      return;
    }

    const trimmedKeyword = keyword.trim();
    if (!trimmedKeyword) {
      return;
    }

    try {
      let history = this.getSearchHistory();
      
      // 移除重复项
      history = history.filter(item => item.keyword !== trimmedKeyword);
      
      // 添加到开头
      history.unshift({
        keyword: trimmedKeyword,
        timestamp: Date.now(),
        count: this.getSearchCount(trimmedKeyword) + 1
      });
      
      // 限制数量
      history = history.slice(0, this.maxHistoryCount);
      
      wx.setStorageSync(this.storageKey, history);
    } catch (error) {
      console.error('保存搜索历史失败:', error);
    }
  }

  /**
   * 获取关键词的搜索次数
   * @param {string} keyword - 搜索关键词
   * @returns {number} 搜索次数
   */
  getSearchCount(keyword) {
    const history = this.getSearchHistory();
    const record = history.find(item => item.keyword === keyword);
    return record ? record.count : 0;
  }

  /**
   * 获取热门搜索词
   * @param {number} limit - 返回数量限制
   * @returns {Array} 热门搜索词数组
   */
  getHotSearchKeywords(limit = 5) {
    const history = this.getSearchHistory();
    return history
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)
      .map(item => item.keyword);
  }

  /**
   * 获取最近搜索词
   * @param {number} limit - 返回数量限制
   * @returns {Array} 最近搜索词数组
   */
  getRecentSearchKeywords(limit = 10) {
    const history = this.getSearchHistory();
    return history
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit)
      .map(item => item.keyword);
  }

  /**
   * 删除搜索记录
   * @param {string} keyword - 要删除的关键词
   */
  removeSearchRecord(keyword) {
    try {
      let history = this.getSearchHistory();
      history = history.filter(item => item.keyword !== keyword);
      wx.setStorageSync(this.storageKey, history);
    } catch (error) {
      console.error('删除搜索记录失败:', error);
    }
  }

  /**
   * 清空搜索历史
   */
  clearSearchHistory() {
    try {
      wx.removeStorageSync(this.storageKey);
    } catch (error) {
      console.error('清空搜索历史失败:', error);
    }
  }

  /**
   * 搜索建议
   * @param {string} input - 输入的关键词
   * @param {Array} calculators - 计算器列表
   * @returns {Array} 搜索建议数组
   */
  generateSuggestions(input, calculators = []) {
    if (!input || !input.trim()) {
      return [];
    }

    const keyword = input.toLowerCase().trim();
    const suggestions = new Set();

    // 从搜索历史中匹配
    const history = this.getSearchHistory();
    history.forEach(record => {
      if (record.keyword.toLowerCase().includes(keyword)) {
        suggestions.add(record.keyword);
      }
    });

    // 从计算器名称和标签中匹配
    calculators.forEach(calc => {
      // 匹配计算器名称
      if (calc.name && calc.name.toLowerCase().includes(keyword)) {
        suggestions.add(calc.name);
      }

      // 匹配标签
      if (calc.tags && Array.isArray(calc.tags)) {
        calc.tags.forEach(tag => {
          if (tag.toLowerCase().includes(keyword)) {
            suggestions.add(tag);
          }
        });
      }

      // 匹配描述中的关键词
      if (calc.description && calc.description.toLowerCase().includes(keyword)) {
        // 提取描述中的关键词
        const words = calc.description.match(/[\u4e00-\u9fa5]+/g) || [];
        words.forEach(word => {
          if (word.length >= 2 && word.toLowerCase().includes(keyword)) {
            suggestions.add(word);
          }
        });
      }
    });

    // 转换为数组并限制数量
    return Array.from(suggestions).slice(0, 8);
  }

  /**
   * 获取搜索统计信息
   * @returns {Object} 搜索统计信息
   */
  getSearchStats() {
    const history = this.getSearchHistory();
    const totalSearches = history.reduce((sum, item) => sum + item.count, 0);
    const uniqueKeywords = history.length;
    const mostSearched = history.length > 0 ? 
      history.reduce((max, item) => item.count > max.count ? item : max) : null;

    return {
      totalSearches,
      uniqueKeywords,
      mostSearched: mostSearched ? mostSearched.keyword : null,
      mostSearchedCount: mostSearched ? mostSearched.count : 0
    };
  }

  /**
   * 导出搜索历史
   * @returns {string} JSON格式的搜索历史
   */
  exportSearchHistory() {
    const history = this.getSearchHistory();
    const stats = this.getSearchStats();
    
    return JSON.stringify({
      exportTime: new Date().toISOString(),
      stats,
      history
    }, null, 2);
  }

  /**
   * 导入搜索历史
   * @param {string} jsonData - JSON格式的搜索历史数据
   * @returns {boolean} 导入是否成功
   */
  importSearchHistory(jsonData) {
    try {
      const data = JSON.parse(jsonData);
      if (data.history && Array.isArray(data.history)) {
        wx.setStorageSync(this.storageKey, data.history.slice(0, this.maxHistoryCount));
        return true;
      }
      return false;
    } catch (error) {
      console.error('导入搜索历史失败:', error);
      return false;
    }
  }
}

// 创建单例实例
const searchHistoryService = new SearchHistoryService();

module.exports = searchHistoryService;