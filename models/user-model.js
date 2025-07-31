/**
 * 用户数据模型
 * 负责用户数据的管理、存储、验证和持久化
 */

/**
 * 用户模型错误类
 */
class UserModelError extends Error {
  constructor(message, code = null, details = null) {
    super(message);
    this.name = 'UserModelError';
    this.code = code;
    this.details = details;
  }
}

/**
 * 用户数据模型类
 */
class UserModel {
  constructor() {
    // 内存缓存
    this.userCache = new Map();
    
    // 配置选项
    this.options = {
      historyLimit: 1000,
      compressionEnabled: false,
      incrementalUpdateEnabled: false,
      migrationBackupEnabled: false,
      transactionMode: false
    };
    
    // 数据版本
    this.currentDataVersion = '2.0.0';
    
    // 有效的枚举值
    this.validThemes = ['light', 'dark', 'auto'];
    this.validRegions = ['beijing', 'shanghai', 'guangzhou', 'shenzhen', 'hangzhou', 'nanjing'];
    this.validAdPreferences = ['relevant', 'all', 'none'];
    this.validMembershipLevels = ['free', 'basic', 'premium'];
    
    // 事务状态
    this.transactions = new Map();
    
    // 清理时间记录
    this.lastCleanupTimes = new Map();
  }

  /**
   * 创建默认用户数据结构
   * @param {string} openId - 用户OpenID
   * @returns {Object} 默认用户数据
   */
  createDefaultUserData(openId) {
    const now = Date.now();
    
    return {
      openId: openId,
      settings: {
        theme: 'light',
        region: 'beijing',
        adPreference: 'relevant'
      },
      history: [],
      favorites: [],
      recentUsed: [],
      membership: {
        level: 'free',
        expireDate: null
      },
      createdAt: now,
      updatedAt: now,
      dataVersion: this.currentDataVersion
    };
  }

  /**
   * 验证用户数据结构
   * @param {Object} userData - 用户数据
   * @returns {boolean} 是否有效
   */
  validateUserData(userData) {
    try {
      this.validateOpenId(userData.openId);
      this.validateSettings(userData.settings);
      this.validateHistory(userData.history);
      this.validateFavorites(userData.favorites);
      this.validateMembership(userData.membership);
      
      return true;
    } catch (error) {
      throw new UserModelError('Invalid user data structure', 'VALIDATION_ERROR', error.message);
    }
  }

  /**
   * 验证OpenID
   * @param {string} openId - OpenID
   */
  validateOpenId(openId) {
    if (typeof openId !== 'string') {
      throw new Error('OpenId must be a string');
    }
    if (!openId || openId.trim() === '') {
      throw new Error('OpenId cannot be empty');
    }
  }

  /**
   * 验证设置
   * @param {Object} settings - 设置对象
   */
  validateSettings(settings) {
    if (!settings || typeof settings !== 'object') {
      throw new Error('Settings must be an object');
    }
    
    if (settings.theme && !this.validThemes.includes(settings.theme)) {
      throw new Error('Invalid theme');
    }
    
    if (settings.region && !this.validRegions.includes(settings.region)) {
      throw new Error('Invalid region');
    }
    
    if (settings.adPreference && !this.validAdPreferences.includes(settings.adPreference)) {
      throw new Error('Invalid ad preference');
    }
  }

  /**
   * 验证历史记录
   * @param {Array} history - 历史记录数组
   */
  validateHistory(history) {
    if (!Array.isArray(history)) {
      throw new Error('History must be an array');
    }
    
    for (const record of history) {
      if (!record.calculatorId || typeof record.calculatorId !== 'string') {
        throw new Error('Invalid history record');
      }
      if (!record.inputs || typeof record.inputs !== 'object') {
        throw new Error('Invalid history record');
      }
      if (!record.result || typeof record.result !== 'object') {
        throw new Error('Invalid history record');
      }
      if (!record.timestamp || typeof record.timestamp !== 'number') {
        throw new Error('Invalid history record');
      }
    }
  }

  /**
   * 验证收藏列表
   * @param {Array} favorites - 收藏列表
   */
  validateFavorites(favorites) {
    if (!Array.isArray(favorites)) {
      throw new Error('Favorites must be an array');
    }
    
    for (const favorite of favorites) {
      if (typeof favorite !== 'string') {
        throw new Error('Invalid favorite item');
      }
    }
  }

  /**
   * 验证会员信息
   * @param {Object} membership - 会员信息
   */
  validateMembership(membership) {
    if (!membership || typeof membership !== 'object') {
      throw new Error('Membership must be an object');
    }
    
    if (!this.validMembershipLevels.includes(membership.level)) {
      throw new Error('Invalid membership level');
    }
    
    if (membership.expireDate !== null && typeof membership.expireDate !== 'number') {
      throw new Error('Invalid expire date');
    }
  }

  /**
   * 标准化用户数据（补充缺失字段）
   * @param {Object} userData - 部分用户数据
   * @returns {Object} 标准化后的用户数据
   */
  normalizeUserData(userData) {
    const defaultData = this.createDefaultUserData(userData.openId);
    
    return {
      ...defaultData,
      ...userData,
      settings: {
        ...defaultData.settings,
        ...userData.settings
      },
      membership: {
        ...defaultData.membership,
        ...userData.membership
      },
      updatedAt: Date.now()
    };
  }

  /**
   * 初始化用户
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object>} 用户数据
   */
  async initializeUser(openId) {
    this.validateOpenId(openId);
    
    // 检查是否已存在
    let userData = await this.loadFromStorage(openId);
    
    if (!userData) {
      // 创建新用户
      userData = this.createDefaultUserData(openId);
      // 先缓存到内存，再保存到存储
      this.userCache.set(openId, userData);
      await this.saveToStorage(openId);
    } else {
      // 检查是否需要迁移
      if (this.needsMigration(userData, this.currentDataVersion)) {
        userData = await this.migrateUserData(userData, userData.dataVersion || '1.0.0', this.currentDataVersion);
        // 先缓存到内存，再保存到存储
        this.userCache.set(openId, userData);
        await this.saveToStorage(openId);
      } else {
        // 缓存到内存
        this.userCache.set(openId, userData);
      }
    }
    
    return userData;
  }

  /**
   * 获取用户数据
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object|null>} 用户数据
   */
  async getUserData(openId) {
    // 先从缓存获取
    if (this.userCache.has(openId)) {
      return this.userCache.get(openId);
    }
    
    // 从存储加载
    let userData = await this.loadFromStorage(openId);
    
    if (!userData) {
      return null;
    }
    
    // 检查是否需要迁移
    if (this.needsMigration(userData, this.currentDataVersion)) {
      userData = await this.migrateUserData(userData, userData.dataVersion || '1.0.0', this.currentDataVersion);
      await this.saveToStorage(openId);
    }
    
    // 缓存到内存
    this.userCache.set(openId, userData);
    
    return userData;
  }

  /**
   * 更新主题
   * @param {string} openId - 用户OpenID
   * @param {string} theme - 主题
   */
  async updateTheme(openId, theme) {
    if (!this.validThemes.includes(theme)) {
      throw new UserModelError('Invalid theme', 'INVALID_THEME');
    }
    
    await this.updateSettings(openId, { theme });
  }

  /**
   * 更新地区
   * @param {string} openId - 用户OpenID
   * @param {string} region - 地区
   */
  async updateRegion(openId, region) {
    if (!this.validRegions.includes(region)) {
      throw new UserModelError('Invalid region', 'INVALID_REGION');
    }
    
    await this.updateSettings(openId, { region });
  }

  /**
   * 更新广告偏好
   * @param {string} openId - 用户OpenID
   * @param {string} adPreference - 广告偏好
   */
  async updateAdPreference(openId, adPreference) {
    if (!this.validAdPreferences.includes(adPreference)) {
      throw new UserModelError('Invalid ad preference', 'INVALID_AD_PREFERENCE');
    }
    
    await this.updateSettings(openId, { adPreference });
  }

  /**
   * 批量更新设置
   * @param {string} openId - 用户OpenID
   * @param {Object} newSettings - 新设置
   */
  async updateSettings(openId, newSettings) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      throw new UserModelError('User not found', 'USER_NOT_FOUND');
    }
    
    // 验证新设置
    const mergedSettings = { ...userData.settings, ...newSettings };
    this.validateSettings(mergedSettings);
    
    // 更新设置
    userData.settings = mergedSettings;
    userData.updatedAt = Date.now();
    
    // 更新缓存和存储
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
  }

  /**
   * 添加历史记录
   * @param {string} openId - 用户OpenID
   * @param {Object} record - 历史记录
   */
  async addHistoryRecord(openId, record) {
    // 验证记录格式
    this.validateHistory([record]);
    
    const userData = await this.getUserData(openId);
    if (!userData) {
      throw new UserModelError('User not found', 'USER_NOT_FOUND');
    }
    
    // 添加记录到开头（最新的在前）
    userData.history.unshift(record);
    
    // 应用历史记录限制
    if (userData.history.length > this.options.historyLimit) {
      userData.history = userData.history.slice(0, this.options.historyLimit);
    }
    
    // 按时间倒序排序
    userData.history.sort((a, b) => b.timestamp - a.timestamp);
    
    userData.updatedAt = Date.now();
    
    // 更新缓存和存储
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
  }

  /**
   * 获取历史记录
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Array>} 历史记录
   */
  async getHistory(openId) {
    const userData = await this.getUserData(openId);
    return userData ? userData.history : [];
  }

  /**
   * 按计算器类型获取历史记录
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   * @returns {Promise<Array>} 历史记录
   */
  async getHistoryByCalculator(openId, calculatorId) {
    const history = await this.getHistory(openId);
    return history.filter(record => record.calculatorId === calculatorId);
  }

  /**
   * 按时间范围获取历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} startTime - 开始时间
   * @param {number} endTime - 结束时间
   * @returns {Promise<Array>} 历史记录
   */
  async getHistoryByTimeRange(openId, startTime, endTime) {
    const history = await this.getHistory(openId);
    return history.filter(record => 
      record.timestamp >= startTime && record.timestamp <= endTime
    );
  }

  /**
   * 分页获取历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} page - 页码
   * @param {number} pageSize - 页大小
   * @returns {Promise<Object>} 分页结果
   */
  async getHistoryPaginated(openId, page, pageSize) {
    const history = await this.getHistory(openId);
    const total = history.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const records = history.slice(startIndex, endIndex);
    
    return {
      records,
      total,
      page,
      pageSize,
      totalPages
    };
  }

  /**
   * 设置历史记录限制
   * @param {number} limit - 限制数量
   */
  setHistoryLimit(limit) {
    this.options.historyLimit = limit;
  }

  /**
   * 按限制清理历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} limit - 保留数量
   * @returns {Promise<number>} 清理的记录数
   */
  async cleanHistoryByLimit(openId, limit) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return 0;
    }
    
    const originalLength = userData.history.length;
    if (originalLength <= limit) {
      return 0;
    }
    
    // 保留最新的记录
    userData.history = userData.history.slice(0, limit);
    userData.updatedAt = Date.now();
    
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
    
    return originalLength - limit;
  }

  /**
   * 清理指定计算器的历史记录
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   * @returns {Promise<number>} 清理的记录数
   */
  async clearHistoryByCalculator(openId, calculatorId) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return 0;
    }
    
    const originalLength = userData.history.length;
    userData.history = userData.history.filter(record => record.calculatorId !== calculatorId);
    userData.updatedAt = Date.now();
    
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
    
    return originalLength - userData.history.length;
  }

  /**
   * 清理指定时间范围的历史记录
   * @param {string} openId - 用户OpenID
   * @param {number} startTime - 开始时间
   * @param {number} endTime - 结束时间
   * @returns {Promise<number>} 清理的记录数
   */
  async clearHistoryByTimeRange(openId, startTime, endTime) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return 0;
    }
    
    const originalLength = userData.history.length;
    userData.history = userData.history.filter(record => 
      record.timestamp < startTime || record.timestamp > endTime
    );
    userData.updatedAt = Date.now();
    
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
    
    return originalLength - userData.history.length;
  }

  /**
   * 清理所有历史记录
   * @param {string} openId - 用户OpenID
   * @returns {Promise<number>} 清理的记录数
   */
  async clearAllHistory(openId) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return 0;
    }
    
    const originalLength = userData.history.length;
    userData.history = [];
    userData.updatedAt = Date.now();
    
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
    
    return originalLength;
  }

  /**
   * 添加收藏
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   */
  async addFavorite(openId, calculatorId) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      throw new UserModelError('User not found', 'USER_NOT_FOUND');
    }
    
    // 防止重复添加
    if (!userData.favorites.includes(calculatorId)) {
      userData.favorites.push(calculatorId);
      userData.updatedAt = Date.now();
      
      this.userCache.set(openId, userData);
      await this.saveToStorage(openId);
    }
  }

  /**
   * 删除收藏
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   */
  async removeFavorite(openId, calculatorId) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return;
    }
    
    const index = userData.favorites.indexOf(calculatorId);
    if (index > -1) {
      userData.favorites.splice(index, 1);
      userData.updatedAt = Date.now();
      
      this.userCache.set(openId, userData);
      await this.saveToStorage(openId);
    }
  }

  /**
   * 获取收藏列表
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Array>} 收藏列表
   */
  async getFavorites(openId) {
    const userData = await this.getUserData(openId);
    return userData ? userData.favorites : [];
  }

  /**
   * 检查是否已收藏
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   * @returns {Promise<boolean>} 是否已收藏
   */
  async isFavorite(openId, calculatorId) {
    const favorites = await this.getFavorites(openId);
    return favorites.includes(calculatorId);
  }

  /**
   * 获取收藏数量
   * @param {string} openId - 用户OpenID
   * @returns {Promise<number>} 收藏数量
   */
  async getFavoriteCount(openId) {
    const favorites = await this.getFavorites(openId);
    return favorites.length;
  }

  /**
   * 清空收藏
   * @param {string} openId - 用户OpenID
   */
  async clearFavorites(openId) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return;
    }
    
    userData.favorites = [];
    userData.updatedAt = Date.now();
    
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
  }

  /**
   * 添加带分类的收藏
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   * @param {string} category - 分类
   */
  async addFavoriteWithCategory(openId, calculatorId, category) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      throw new UserModelError('User not found', 'USER_NOT_FOUND');
    }
    
    // 初始化分类收藏结构
    if (!userData.favoriteCategories) {
      userData.favoriteCategories = {};
    }
    
    if (!userData.favoriteCategories[category]) {
      userData.favoriteCategories[category] = [];
    }
    
    // 添加到普通收藏列表
    await this.addFavorite(openId, calculatorId);
    
    // 添加到分类收藏
    if (!userData.favoriteCategories[category].includes(calculatorId)) {
      userData.favoriteCategories[category].push(calculatorId);
      userData.updatedAt = Date.now();
      
      this.userCache.set(openId, userData);
      await this.saveToStorage(openId);
    }
  }

  /**
   * 按分类获取收藏
   * @param {string} openId - 用户OpenID
   * @param {string} category - 分类
   * @returns {Promise<Array>} 收藏列表
   */
  async getFavoritesByCategory(openId, category) {
    const userData = await this.getUserData(openId);
    if (!userData || !userData.favoriteCategories) {
      return [];
    }
    
    return userData.favoriteCategories[category] || [];
  }

  /**
   * 添加带标签的收藏
   * @param {string} openId - 用户OpenID
   * @param {string} calculatorId - 计算器ID
   * @param {Array} tags - 标签数组
   */
  async addFavoriteWithTags(openId, calculatorId, tags) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      throw new UserModelError('User not found', 'USER_NOT_FOUND');
    }
    
    // 初始化标签收藏结构
    if (!userData.favoriteTags) {
      userData.favoriteTags = {};
    }
    
    // 添加到普通收藏列表
    await this.addFavorite(openId, calculatorId);
    
    // 为每个标签添加收藏
    for (const tag of tags) {
      if (!userData.favoriteTags[tag]) {
        userData.favoriteTags[tag] = [];
      }
      
      if (!userData.favoriteTags[tag].includes(calculatorId)) {
        userData.favoriteTags[tag].push(calculatorId);
      }
    }
    
    userData.updatedAt = Date.now();
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
  }

  /**
   * 按标签获取收藏
   * @param {string} openId - 用户OpenID
   * @param {string} tag - 标签
   * @returns {Promise<Array>} 收藏列表
   */
  async getFavoritesByTag(openId, tag) {
    const userData = await this.getUserData(openId);
    if (!userData || !userData.favoriteTags) {
      return [];
    }
    
    return userData.favoriteTags[tag] || [];
  }

  /**
   * 获取收藏分类统计
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object>} 分类统计
   */
  async getFavoriteCategoryStats(openId) {
    const userData = await this.getUserData(openId);
    if (!userData || !userData.favoriteCategories) {
      return {};
    }
    
    const stats = {};
    for (const [category, calculators] of Object.entries(userData.favoriteCategories)) {
      stats[category] = calculators.length;
    }
    
    return stats;
  }

  /**
   * 导出收藏数据
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object>} 导出数据
   */
  async exportFavorites(openId) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return null;
    }
    
    const exportData = {
      favorites: userData.favorites.map(id => ({
        id,
        category: this._getFavoriteCategory(userData, id),
        tags: this._getFavoriteTags(userData, id)
      })),
      version: '1.0.0',
      exportTime: Date.now()
    };
    
    return exportData;
  }

  /**
   * 导入收藏数据
   * @param {string} openId - 用户OpenID
   * @param {Object} importData - 导入数据
   * @param {Object} options - 选项
   */
  async importFavorites(openId, importData, options = {}) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      throw new UserModelError('User not found', 'USER_NOT_FOUND');
    }
    
    if (options.merge) {
      // 合并模式：不覆盖现有收藏
      for (const favorite of importData.favorites) {
        if (!userData.favorites.includes(favorite.id)) {
          await this.addFavorite(openId, favorite.id);
          
          if (favorite.category) {
            await this.addFavoriteWithCategory(openId, favorite.id, favorite.category);
          }
          
          if (favorite.tags) {
            await this.addFavoriteWithTags(openId, favorite.id, favorite.tags);
          }
        }
      }
    } else {
      // 替换模式：清空现有收藏
      await this.clearFavorites(openId);
      
      for (const favorite of importData.favorites) {
        await this.addFavorite(openId, favorite.id);
        
        if (favorite.category) {
          await this.addFavoriteWithCategory(openId, favorite.id, favorite.category);
        }
        
        if (favorite.tags) {
          await this.addFavoriteWithTags(openId, favorite.id, favorite.tags);
        }
      }
    }
  }

  /**
   * 获取收藏的分类
   * @private
   */
  _getFavoriteCategory(userData, calculatorId) {
    if (!userData.favoriteCategories) {
      return null;
    }
    
    for (const [category, calculators] of Object.entries(userData.favoriteCategories)) {
      if (calculators.includes(calculatorId)) {
        return category;
      }
    }
    
    return null;
  }

  /**
   * 获取收藏的标签
   * @private
   */
  _getFavoriteTags(userData, calculatorId) {
    if (!userData.favoriteTags) {
      return [];
    }
    
    const tags = [];
    for (const [tag, calculators] of Object.entries(userData.favoriteTags)) {
      if (calculators.includes(calculatorId)) {
        tags.push(tag);
      }
    }
    
    return tags;
  }

  /**
   * 序列化用户数据
   * @param {Object} userData - 用户数据
   * @returns {string} 序列化后的字符串
   */
  serializeUserData(userData) {
    try {
      return JSON.stringify(userData);
    } catch (error) {
      throw new UserModelError('Failed to serialize user data', 'SERIALIZE_ERROR', error.message);
    }
  }

  /**
   * 反序列化用户数据
   * @param {string} serializedData - 序列化的数据
   * @returns {Object} 用户数据对象
   */
  deserializeUserData(serializedData) {
    try {
      return JSON.parse(serializedData);
    } catch (error) {
      throw new UserModelError('Failed to deserialize user data', 'DESERIALIZE_ERROR', error.message);
    }
  }

  /**
   * 保存到本地存储
   * @param {string} openId - 用户OpenID
   */
  async saveToStorage(openId) {
    try {
      const userData = this.userCache.get(openId);
      if (!userData) {
        throw new UserModelError('User data not found in cache', 'CACHE_MISS');
      }
      
      const serializedData = this.serializeUserData(userData);
      const storageKey = `user_data_${openId}`;
      
      // 优先使用全局的mockWx（测试环境）
      if (global.mockWx && global.mockWx.setStorageSync) {
        global.mockWx.setStorageSync(storageKey, serializedData);
      } else if (typeof wx !== 'undefined' && wx.setStorageSync) {
        wx.setStorageSync(storageKey, serializedData);
      }
    } catch (error) {
      if (error.code === 'STORAGE_QUOTA_EXCEEDED') {
        // 存储空间不足，触发清理
        await this.handleStorageQuotaExceeded(openId);
        throw error;
      }
      
      throw new UserModelError('Failed to save user data to storage', 'STORAGE_SAVE_ERROR', error.message);
    }
  }

  /**
   * 从本地存储加载
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object|null>} 用户数据
   */
  async loadFromStorage(openId) {
    try {
      const storageKey = `user_data_${openId}`;
      let serializedData;
      
      // 优先使用全局的mockWx（测试环境）
      if (global.mockWx && global.mockWx.getStorageSync) {
        serializedData = global.mockWx.getStorageSync(storageKey);
      } else if (typeof wx !== 'undefined' && wx.getStorageSync) {
        serializedData = wx.getStorageSync(storageKey);
      }
      
      if (!serializedData) {
        return null;
      }
      
      return this.deserializeUserData(serializedData);
    } catch (error) {
      throw new UserModelError('Failed to load user data from storage', 'STORAGE_LOAD_ERROR', error.message);
    }
  }

  /**
   * 从本地存储删除
   * @param {string} openId - 用户OpenID
   */
  async removeFromStorage(openId) {
    const storageKey = `user_data_${openId}`;
    
    // 优先使用全局的mockWx（测试环境）
    if (global.mockWx && global.mockWx.removeStorageSync) {
      global.mockWx.removeStorageSync(storageKey);
    } else if (typeof wx !== 'undefined' && wx.removeStorageSync) {
      wx.removeStorageSync(storageKey);
    }
  }

  /**
   * 检查本地存储中是否存在用户数据
   * @param {string} openId - 用户OpenID
   * @returns {Promise<boolean>} 是否存在
   */
  async existsInStorage(openId) {
    const userData = await this.loadFromStorage(openId);
    return userData !== null;
  }

  /**
   * 批量保存到存储
   * @param {Array} openIds - 用户OpenID数组
   */
  async batchSaveToStorage(openIds) {
    const promises = openIds.map(openId => this.saveToStorage(openId));
    await Promise.all(promises);
  }

  /**
   * 检查是否需要迁移
   * @param {Object} userData - 用户数据
   * @param {string} currentVersion - 当前版本
   * @returns {boolean} 是否需要迁移
   */
  needsMigration(userData, currentVersion) {
    const dataVersion = userData.dataVersion || '1.0.0';
    return this.compareVersions(currentVersion, dataVersion) > 0;
  }

  /**
   * 比较版本号
   * @param {string} version1 - 版本1
   * @param {string} version2 - 版本2
   * @returns {number} 比较结果
   */
  compareVersions(version1, version2) {
    const v1Parts = version1.split('.').map(Number);
    const v2Parts = version2.split('.').map(Number);
    
    const maxLength = Math.max(v1Parts.length, v2Parts.length);
    
    for (let i = 0; i < maxLength; i++) {
      const v1Part = v1Parts[i] || 0;
      const v2Part = v2Parts[i] || 0;
      
      if (v1Part > v2Part) return 1;
      if (v1Part < v2Part) return -1;
    }
    
    return 0;
  }

  /**
   * 迁移用户数据
   * @param {Object} userData - 用户数据
   * @param {string} fromVersion - 源版本
   * @param {string} toVersion - 目标版本
   * @returns {Promise<Object>} 迁移后的数据
   */
  async migrateUserData(userData, fromVersion, toVersion) {
    try {
      // 备份原始数据
      if (this.options.migrationBackupEnabled) {
        await this.createMigrationBackup(userData.openId, userData, fromVersion);
      }
      
      let migratedData = { ...userData };
      
      // 执行版本迁移
      if (this.compareVersions('1.1.0', fromVersion) > 0) {
        migratedData = this._migrateToV1_1_0(migratedData);
      }
      
      if (this.compareVersions('1.2.0', fromVersion) > 0) {
        migratedData = this._migrateToV1_2_0(migratedData);
      }
      
      if (this.compareVersions('2.0.0', fromVersion) > 0) {
        migratedData = this._migrateToV2_0_0(migratedData);
      }
      
      // 更新版本号
      migratedData.dataVersion = toVersion;
      migratedData.updatedAt = Date.now();
      
      return migratedData;
    } catch (error) {
      throw new UserModelError('Data migration failed', 'MIGRATION_ERROR', error.message);
    }
  }

  /**
   * 迁移到1.1.0版本
   * @private
   */
  _migrateToV1_1_0(userData) {
    // 添加region字段
    if (!userData.settings.region) {
      userData.settings.region = 'beijing';
    }
    
    return userData;
  }

  /**
   * 迁移到1.2.0版本
   * @private
   */
  _migrateToV1_2_0(userData) {
    // 添加adPreference字段
    if (!userData.settings.adPreference) {
      userData.settings.adPreference = 'relevant';
    }
    
    return userData;
  }

  /**
   * 迁移到2.0.0版本
   * @private
   */
  _migrateToV2_0_0(userData) {
    // 添加membership字段
    if (!userData.membership) {
      userData.membership = {
        level: 'free',
        expireDate: null
      };
    }
    
    // 添加recentUsed字段
    if (!userData.recentUsed) {
      userData.recentUsed = [];
    }
    
    // 添加updatedAt字段
    if (!userData.updatedAt) {
      userData.updatedAt = userData.createdAt || Date.now();
    }
    
    return userData;
  }

  /**
   * 创建迁移备份
   * @param {string} openId - 用户OpenID
   * @param {Object} userData - 用户数据
   * @param {string} version - 版本
   */
  async createMigrationBackup(openId, userData, version) {
    const backupKey = `user_data_backup_${openId}_${version}`;
    const serializedData = this.serializeUserData(userData);
    
    // 优先使用全局的mockWx（测试环境）
    if (global.mockWx && global.mockWx.setStorageSync) {
      global.mockWx.setStorageSync(backupKey, serializedData);
    } else if (typeof wx !== 'undefined' && wx.setStorageSync) {
      wx.setStorageSync(backupKey, serializedData);
    }
  }

  /**
   * 从备份恢复数据
   * @param {string} openId - 用户OpenID
   * @param {string} version - 版本
   * @returns {Promise<Object|null>} 备份数据
   */
  async restoreFromBackup(openId, version) {
    const backupKey = `user_data_backup_${openId}_${version}`;
    let serializedData;
    
    // 优先使用全局的mockWx（测试环境）
    if (global.mockWx && global.mockWx.getStorageSync) {
      serializedData = global.mockWx.getStorageSync(backupKey);
    } else if (typeof wx !== 'undefined' && wx.getStorageSync) {
      serializedData = wx.getStorageSync(backupKey);
    }
    
    if (!serializedData) {
      return null;
    }
    
    return this.deserializeUserData(serializedData);
  }

  /**
   * 获取当前数据版本
   * @returns {string} 当前版本
   */
  getCurrentDataVersion() {
    return this.currentDataVersion;
  }

  /**
   * 设置迁移备份启用状态
   * @param {boolean} enabled - 是否启用
   */
  setMigrationBackupEnabled(enabled) {
    this.options.migrationBackupEnabled = enabled;
  }

  /**
   * 获取存储信息
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object>} 存储信息
   */
  async getStorageInfo(openId) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return null;
    }
    
    const serializedData = this.serializeUserData(userData);
    const dataSize = serializedData.length;
    
    // 估算压缩后大小
    let compressedSize = dataSize;
    if (this.options.compressionEnabled) {
      const compressedData = await this.compressUserData(userData);
      compressedSize = compressedData.length;
    }
    
    return {
      dataSize,
      estimatedSize: dataSize,
      compressedSize,
      compressionRatio: compressedSize / dataSize,
      historyCount: userData.history.length,
      favoriteCount: userData.favorites.length
    };
  }

  /**
   * 设置压缩启用状态
   * @param {boolean} enabled - 是否启用
   */
  setCompressionEnabled(enabled) {
    this.options.compressionEnabled = enabled;
  }

  /**
   * 压缩用户数据
   * @param {Object} userData - 用户数据
   * @returns {Promise<string>} 压缩后的数据
   */
  async compressUserData(userData) {
    // 简单的压缩实现（实际项目中可以使用专业的压缩库）
    const serialized = this.serializeUserData(userData);
    
    // 模拟压缩（移除空格、换行和重复字符）
    let compressed = serialized
      .replace(/\s+/g, '')  // 移除所有空白字符
      .replace(/(["{},:])\s*/g, '$1')  // 移除标点符号后的空格
      .replace(/\s*(["{},:])/g, '$1')  // 移除标点符号前的空格
      .replace(/""([^"]*)""/g, '"$1"')  // 简化重复引号
      .replace(/,,+/g, ',')  // 合并多个逗号
      .replace(/::+/g, ':'); // 合并多个冒号
    
    // 进一步压缩重复的模式
    compressed = compressed
      .replace(/"calculatorId"/g, '"cId"')
      .replace(/"timestamp"/g, '"ts"')
      .replace(/"inputs"/g, '"i"')
      .replace(/"result"/g, '"r"')
      .replace(/"settings"/g, '"s"')
      .replace(/"history"/g, '"h"')
      .replace(/"favorites"/g, '"f"');
    
    return compressed;
  }

  /**
   * 解压缩用户数据
   * @param {string} compressedData - 压缩的数据
   * @returns {Promise<Object>} 解压后的数据
   */
  async decompressUserData(compressedData) {
    // 恢复压缩时替换的字段名
    let decompressed = compressedData
      .replace(/"cId"/g, '"calculatorId"')
      .replace(/"ts"/g, '"timestamp"')
      .replace(/"i"/g, '"inputs"')
      .replace(/"r"/g, '"result"')
      .replace(/"s"/g, '"settings"')
      .replace(/"h"/g, '"history"')
      .replace(/"f"/g, '"favorites"');
    
    return this.deserializeUserData(decompressed);
  }

  /**
   * 清理旧数据
   * @param {string} openId - 用户OpenID
   * @param {number} maxAge - 最大年龄（毫秒）
   * @returns {Promise<number>} 清理的记录数
   */
  async cleanOldData(openId, maxAge) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return 0;
    }
    
    const cutoffTime = Date.now() - maxAge;
    const originalLength = userData.history.length;
    
    userData.history = userData.history.filter(record => record.timestamp > cutoffTime);
    userData.updatedAt = Date.now();
    
    this.userCache.set(openId, userData);
    await this.saveToStorage(openId);
    
    return originalLength - userData.history.length;
  }

  /**
   * 处理存储配额超限
   * @param {string} openId - 用户OpenID
   */
  async handleStorageQuotaExceeded(openId) {
    // 记录清理时间
    this.lastCleanupTimes.set(openId, Date.now());
    
    // 自动清理策略
    await this.cleanOldData(openId, 30 * 24 * 60 * 60 * 1000); // 清理30天前的数据
    await this.cleanHistoryByLimit(openId, 500); // 限制历史记录数量
  }

  /**
   * 获取最后清理时间
   * @param {string} openId - 用户OpenID
   * @returns {number|null} 清理时间
   */
  getLastCleanupTime(openId) {
    return this.lastCleanupTimes.get(openId) || null;
  }

  /**
   * 分析数据大小
   * @param {string} openId - 用户OpenID
   * @returns {Promise<Object>} 大小分析
   */
  async analyzeDataSize(openId) {
    const userData = await this.getUserData(openId);
    if (!userData) {
      return null;
    }
    
    const settingsSize = JSON.stringify(userData.settings).length;
    const historySize = JSON.stringify(userData.history).length;
    const favoritesSize = JSON.stringify(userData.favorites).length;
    const totalSize = settingsSize + historySize + favoritesSize;
    
    const recommendations = [];
    
    if (userData.history.length > 500) {
      recommendations.push('建议清理部分历史记录以节省空间');
    }
    
    if (userData.favorites.length > 100) {
      recommendations.push('建议整理收藏列表');
    }
    
    if (historySize > totalSize * 0.8) {
      recommendations.push('历史记录占用空间较大，建议定期清理');
    }
    
    return {
      totalSize,
      breakdown: {
        settings: settingsSize,
        history: historySize,
        favorites: favoritesSize
      },
      recommendations
    };
  }

  /**
   * 设置增量更新启用状态
   * @param {boolean} enabled - 是否启用
   */
  setIncrementalUpdateEnabled(enabled) {
    this.options.incrementalUpdateEnabled = enabled;
  }

  /**
   * 清除内存缓存
   * @param {string} openId - 用户OpenID
   */
  clearMemoryCache(openId) {
    if (openId) {
      this.userCache.delete(openId);
    } else {
      this.userCache.clear();
    }
  }

  /**
   * 删除用户
   * @param {string} openId - 用户OpenID
   */
  async deleteUser(openId) {
    // 清除内存缓存
    this.userCache.delete(openId);
    
    // 删除存储数据
    await this.removeFromStorage(openId);
    
    // 清理其他相关数据
    this.lastCleanupTimes.delete(openId);
    this.transactions.delete(openId);
  }

  /**
   * 设置事务模式
   * @param {boolean} enabled - 是否启用
   */
  setTransactionMode(enabled) {
    this.options.transactionMode = enabled;
  }

  /**
   * 开始事务
   * @param {string} openId - 用户OpenID
   */
  async beginTransaction(openId) {
    if (!this.options.transactionMode) {
      return;
    }
    
    const userData = await this.getUserData(openId);
    if (userData) {
      // 保存事务开始时的状态
      this.transactions.set(openId, JSON.parse(JSON.stringify(userData)));
    }
  }

  /**
   * 提交事务
   * @param {string} openId - 用户OpenID
   */
  async commitTransaction(openId) {
    if (!this.options.transactionMode) {
      return;
    }
    
    // 保存当前状态
    await this.saveToStorage(openId);
    
    // 清除事务状态
    this.transactions.delete(openId);
  }

  /**
   * 回滚事务
   * @param {string} openId - 用户OpenID
   */
  async rollbackTransaction(openId) {
    if (!this.options.transactionMode) {
      return;
    }
    
    const originalData = this.transactions.get(openId);
    if (originalData) {
      // 恢复到事务开始时的状态
      this.userCache.set(openId, originalData);
      await this.saveToStorage(openId);
    }
    
    // 清除事务状态
    this.transactions.delete(openId);
  }
  /**
   * 获取最近使用的计算器列表（简化版本，不需要openId）
   * @returns {Promise<Array>} 最近使用的计算器ID列表
   */
  async getRecentUsed() {
    try {
      const recentUsed = wx.getStorageSync('recent_used') || [];
      return recentUsed;
    } catch (error) {
      console.error('获取最近使用记录失败:', error);
      return [];
    }
  }

  /**
   * 添加到最近使用列表（简化版本，不需要openId）
   * @param {string} calculatorId - 计算器ID
   * @returns {Promise<void>}
   */
  async addRecentUsed(calculatorId) {
    try {
      let recentUsed = wx.getStorageSync('recent_used') || [];
      
      // 移除重复项
      recentUsed = recentUsed.filter(id => id !== calculatorId);
      
      // 添加到开头
      recentUsed.unshift(calculatorId);
      
      // 限制数量（最多保存20个）
      recentUsed = recentUsed.slice(0, 20);
      
      wx.setStorageSync('recent_used', recentUsed);
    } catch (error) {
      console.error('添加最近使用记录失败:', error);
    }
  }

  /**
   * 清空最近使用记录（简化版本，不需要openId）
   * @returns {Promise<void>}
   */
  async clearRecentUsed() {
    try {
      wx.removeStorageSync('recent_used');
    } catch (error) {
      console.error('清空最近使用记录失败:', error);
    }
  }

  /**
   * 获取收藏列表（简化版本，不需要openId）
   * @returns {Promise<Array>} 收藏的计算器ID列表
   */
  async getFavorites() {
    try {
      const favorites = wx.getStorageSync('favorites') || [];
      return favorites;
    } catch (error) {
      console.error('获取收藏列表失败:', error);
      return [];
    }
  }

  /**
   * 切换收藏状态（简化版本，不需要openId）
   * @param {string} calculatorId - 计算器ID
   * @returns {Promise<boolean>} 是否已收藏
   */
  async toggleFavorite(calculatorId) {
    try {
      let favorites = wx.getStorageSync('favorites') || [];
      
      const index = favorites.indexOf(calculatorId);
      if (index > -1) {
        // 已收藏，移除
        favorites.splice(index, 1);
      } else {
        // 未收藏，添加
        favorites.push(calculatorId);
      }
      
      wx.setStorageSync('favorites', favorites);
      return favorites.includes(calculatorId);
    } catch (error) {
      console.error('切换收藏状态失败:', error);
      return false;
    }
  }
}

// 创建单例实例
const userModel = new UserModel();

module.exports = userModel;