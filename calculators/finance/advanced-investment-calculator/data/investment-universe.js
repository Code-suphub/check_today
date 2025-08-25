/**
 * 投资产品数据库
 * 基于React版本的完整投资产品分类体系
 */

// 投资分类定义
const investmentCategories = [
  {
    id: 'cash',
    name: '现金存款',
    icon: '🏦',
    description: '无风险现金类产品',
    riskRange: 'R0',
    color: 'bg-green-100 text-green-800'
  },
  {
    id: 'fixed-income',
    name: '固定收益',
    icon: '🛡️',
    description: '债券及固收类产品',
    riskRange: 'R1-R2',
    color: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'equity',
    name: '股票权益',
    icon: '📈',
    description: '股票及股票基金',
    riskRange: 'R2-R4',
    color: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'derivatives',
    name: '衍生产品',
    icon: '⚡',
    description: '期货期权等衍生品',
    riskRange: 'R3-R5',
    color: 'bg-orange-100 text-orange-800'
  },
  {
    id: 'funds',
    name: '基金资管',
    icon: '📊',
    description: '各类投资基金产品',
    riskRange: 'R2-R4',
    color: 'bg-indigo-100 text-indigo-800'
  },
  {
    id: 'insurance',
    name: '保险产品',
    icon: '☂️',
    description: '保险理财产品',
    riskRange: 'R1-R3',
    color: 'bg-cyan-100 text-cyan-800'
  },
  {
    id: 'real-estate',
    name: '房地产',
    icon: '🏠',
    description: '房地产投资产品',
    riskRange: 'R2-R4',
    color: 'bg-emerald-100 text-emerald-800'
  },
  {
    id: 'crypto',
    name: '加密资产',
    icon: '₿',
    description: '数字货币及DeFi',
    riskRange: 'R4-R5',
    color: 'bg-yellow-100 text-yellow-800'
  },
  {
    id: 'alternative',
    name: '另类投资',
    icon: '⭐',
    description: '新兴另类投资品',
    riskRange: 'R3-R5',
    color: 'bg-rose-100 text-rose-800'
  }
];

// 风险等级定义
const riskLevels = [
  { id: 'R0', name: 'R0 - 无风险', color: 'bg-green-100 text-green-800', description: '银行存款等无风险产品' },
  { id: 'R1', name: 'R1 - 极低风险', color: 'bg-emerald-100 text-emerald-800', description: '国债、货币基金等' },
  { id: 'R2', name: 'R2 - 低风险', color: 'bg-blue-100 text-blue-800', description: '投资级债券、保险产品等' },
  { id: 'R3', name: 'R3 - 中等风险', color: 'bg-yellow-100 text-yellow-800', description: '股票基金、REITs等' },
  { id: 'R4', name: 'R4 - 高风险', color: 'bg-orange-100 text-orange-800', description: '个股、商品期货等' },
  { id: 'R5', name: 'R5 - 极高风险', color: 'bg-red-100 text-red-800', description: '杠杆产品、加密货币等' }
];

// 完整投资产品数据库
const investmentAssets = [
  // A. 现金 & 存款（R0）
  {
    id: 'demand-deposit',
    name: '活期存款',
    code: 'DEMAND',
    category: 'cash',
    subcategory: '活期存款',
    risk: 'R0',
    expectedReturn: '0.3%',
    liquidity: '极高',
    tags: ['监管', '流动性'],
    description: '银行活期存款，随时存取',
    currency: 'CNY',
    minInvestment: '¥1',
    algorithms: ['simple_interest']
  },
  {
    id: 'time-deposit-1y',
    name: '1年期定期存款',
    code: 'TD1Y',
    category: 'cash',
    subcategory: '定期存款',
    risk: 'R0',
    expectedReturn: '2.1%',
    liquidity: '低',
    tags: ['监管', '保本'],
    description: '银行1年期定期存款产品',
    currency: 'CNY',
    minInvestment: '¥1,000',
    algorithms: ['compound_interest']
  },

  // B. 固收（R1-R2）
  {
    id: 'china-treasury-10y',
    name: '中国10年期国债',
    code: '019666',
    category: 'fixed-income',
    subcategory: '国债',
    risk: 'R1',
    expectedReturn: '2.6%',
    liquidity: '高',
    tags: ['监管', '对冲'],
    description: '中华人民共和国10年期国债',
    region: '中国',
    currency: 'CNY',
    algorithms: ['bond_pricing', 'duration_analysis']
  },
  {
    id: 'us-treasury-10y',
    name: '美国10年期国债',
    code: 'US10Y',
    category: 'fixed-income',
    subcategory: '国债',
    risk: 'R1',
    expectedReturn: '4.2%',
    liquidity: '高',
    tags: ['监管', '对冲'],
    description: '美国政府10年期国债',
    region: '美国',
    currency: 'USD',
    algorithms: ['bond_pricing', 'duration_analysis']
  },

  // C. 股票（R2-R4）
  {
    id: 'csi300-etf',
    name: '沪深300ETF',
    code: '510300',
    category: 'equity',
    subcategory: 'A股ETF',
    risk: 'R3',
    expectedReturn: '8.5%',
    liquidity: '极高',
    tags: ['监管', '流动性'],
    description: '跟踪沪深300指数的ETF',
    region: '中国',
    currency: 'CNY',
    algorithms: ['dcf_valuation', 'capm', 'var_calculation']
  },
  {
    id: 'spy-etf',
    name: 'SPDR S&P 500 ETF',
    code: 'SPY',
    category: 'equity',
    subcategory: '美股ETF',
    risk: 'R3',
    expectedReturn: '10.2%',
    liquidity: '极高',
    tags: ['监管'],
    description: '跟踪标普500指数的ETF',
    region: '美国',
    currency: 'USD',
    algorithms: ['dcf_valuation', 'capm', 'var_calculation']
  },

  // D. 衍生品（R3-R5）
  {
    id: 'vanilla-call-option',
    name: '看涨期权',
    code: 'CALL',
    category: 'derivatives',
    subcategory: 'Vanilla期权',
    risk: 'R5',
    expectedReturn: '35.6%',
    liquidity: '高',
    tags: ['衍生品', '杠杆'],
    description: '标准看涨期权',
    currency: 'USD',
    algorithms: ['black_scholes', 'greek_calculation', 'monte_carlo']
  },
  {
    id: 'btc-perpetual',
    name: 'BTC永续合约',
    code: 'BTC-PERP',
    category: 'derivatives',
    subcategory: '永续合约',
    risk: 'R5',
    expectedReturn: '38.7%',
    liquidity: '极高',
    tags: ['衍生品', '链上', '杠杆'],
    description: '比特币永续合约',
    currency: 'USDT',
    algorithms: ['funding_rate_arbitrage', 'var_calculation']
  },

  // E. 基金 & 资管（R2-R4）
  {
    id: 'money-market-fund',
    name: '货币市场基金',
    code: 'MMF',
    category: 'funds',
    subcategory: '货币基金',
    risk: 'R1',
    expectedReturn: '2.3%',
    liquidity: '极高',
    tags: ['监管', '流动性'],
    description: '投资短期货币市场工具的基金',
    currency: 'CNY',
    algorithms: ['simple_interest', 'nav_calculation']
  },

  // F. 保险（R1-R3）
  {
    id: 'whole-life-insurance',
    name: '增额终身寿险',
    code: 'WHOLE-LIFE',
    category: 'insurance',
    subcategory: '增额终身寿',
    risk: 'R1',
    expectedReturn: '3.5%',
    liquidity: '低',
    tags: ['监管', '保障'],
    description: '保额递增的终身寿险产品',
    currency: 'CNY',
    algorithms: ['actuarial_calculation', 'compound_interest']
  },

  // G. 房地产（R2-R4）
  {
    id: 'residential-property',
    name: '住宅房产',
    code: 'RESIDENTIAL',
    category: 'real-estate',
    subcategory: '住宅',
    risk: 'R3',
    expectedReturn: '5.8%',
    liquidity: '极低',
    tags: ['实物'],
    description: '住宅类房地产投资',
    currency: 'CNY',
    algorithms: ['real_estate_valuation', 'rental_yield']
  },

  // H. 加密资产（R4-R5）
  {
    id: 'bitcoin',
    name: '比特币',
    code: 'BTC',
    category: 'crypto',
    subcategory: '现货',
    risk: 'R5',
    expectedReturn: '45.6%',
    liquidity: '极高',
    tags: ['链上'],
    description: '第一大加密货币比特币',
    currency: 'USD',
    algorithms: ['stock_to_flow', 'var_calculation', 'volatility_analysis']
  },
  {
    id: 'ethereum',
    name: '以太坊',
    code: 'ETH',
    category: 'crypto',
    subcategory: '现货',
    risk: 'R5',
    expectedReturn: '38.9%',
    liquidity: '极高',
    tags: ['链上', 'DeFi'],
    description: '智能合约平台以太坊',
    currency: 'USD',
    algorithms: ['defi_yield_farming', 'staking_rewards', 'var_calculation']
  },
  {
    id: 'lido-staking',
    name: 'Lido 质押',
    code: 'stETH',
    category: 'crypto',
    subcategory: '质押',
    risk: 'R4',
    expectedReturn: '5.2%',
    liquidity: '中',
    tags: ['链上', '质押'],
    description: '以太坊流动性质押',
    currency: 'ETH',
    algorithms: ['staking_rewards', 'defi_yield_calculation']
  },

  // I. 新兴 & 另类（R3-R5）
  {
    id: 'carbon-credits-verra',
    name: 'Verra碳信用',
    code: 'VCS',
    category: 'alternative',
    subcategory: '碳信用',
    risk: 'R4',
    expectedReturn: '18.7%',
    liquidity: '低',
    tags: ['ESG', '实物'],
    description: 'Verra标准碳信用额度',
    currency: 'USD',
    algorithms: ['commodity_pricing', 'esg_valuation']
  }
];

// 投资标签
const investmentTags = [
  { id: 'regulated', name: '监管', color: 'bg-blue-100 text-blue-800' },
  { id: 'liquidity', name: '流动性', color: 'bg-green-100 text-green-800' },
  { id: 'hedge', name: '对冲', color: 'bg-purple-100 text-purple-800' },
  { id: 'onchain', name: '链上', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'derivatives', name: '衍生品', color: 'bg-orange-100 text-orange-800' },
  { id: 'physical', name: '实物', color: 'bg-gray-100 text-gray-800' },
  { id: 'esg', name: 'ESG', color: 'bg-emerald-100 text-emerald-800' },
  { id: 'defi', name: 'DeFi', color: 'bg-indigo-100 text-indigo-800' },
  { id: 'staking', name: '质押', color: 'bg-violet-100 text-violet-800' },
  { id: 'leverage', name: '杠杆', color: 'bg-red-100 text-red-800' },
  { id: 'insurance', name: '保险', color: 'bg-cyan-100 text-cyan-800' }
];

/**
 * 投资产品数据服务
 */
class InvestmentUniverseService {
  
  /**
   * 获取所有分类
   */
  static getCategories() {
    return investmentCategories;
  }

  /**
   * 获取所有资产
   */
  static getAllAssets() {
    return investmentAssets;
  }

  /**
   * 根据ID获取资产
   */
  static getAssetById(id) {
    return investmentAssets.find(asset => asset.id === id);
  }

  /**
   * 根据分类获取资产
   */
  static getAssetsByCategory(categoryId) {
    return investmentAssets.filter(asset => asset.category === categoryId);
  }

  /**
   * 根据风险等级获取资产
   */
  static getAssetsByRisk(riskLevel) {
    return investmentAssets.filter(asset => asset.risk === riskLevel);
  }

  /**
   * 搜索资产
   */
  static searchAssets(query) {
    const lowercaseQuery = query.toLowerCase();
    return investmentAssets.filter(asset => 
      asset.name.toLowerCase().includes(lowercaseQuery) ||
      asset.code.toLowerCase().includes(lowercaseQuery) ||
      asset.description.toLowerCase().includes(lowercaseQuery) ||
      asset.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }

  /**
   * 获取风险等级定义
   */
  static getRiskLevels() {
    return riskLevels;
  }

  /**
   * 获取投资标签
   */
  static getInvestmentTags() {
    return investmentTags;
  }

  /**
   * 根据分类获取分类信息
   */
  static getCategoryById(categoryId) {
    return investmentCategories.find(category => category.id === categoryId);
  }

  /**
   * 获取资产的算法列表
   */
  static getAssetAlgorithms(assetId) {
    const asset = this.getAssetById(assetId);
    return asset ? asset.algorithms || [] : [];
  }

  /**
   * 筛选资产
   */
  static filterAssets(filters = {}) {
    let assets = [...investmentAssets];

    // 按分类筛选
    if (filters.category && filters.category !== 'all') {
      assets = assets.filter(asset => asset.category === filters.category);
    }

    // 按风险等级筛选
    if (filters.riskLevel && filters.riskLevel !== 'all') {
      assets = assets.filter(asset => asset.risk === filters.riskLevel);
    }

    // 按标签筛选
    if (filters.tags && filters.tags.length > 0) {
      assets = assets.filter(asset => 
        filters.tags.some(tag => asset.tags.includes(tag))
      );
    }

    // 按流动性筛选
    if (filters.liquidity) {
      assets = assets.filter(asset => asset.liquidity === filters.liquidity);
    }

    // 按预期收益排序
    if (filters.sortBy === 'expectedReturn') {
      assets.sort((a, b) => {
        const aReturn = parseFloat(a.expectedReturn.replace('%', ''));
        const bReturn = parseFloat(b.expectedReturn.replace('%', ''));
        return filters.sortOrder === 'desc' ? bReturn - aReturn : aReturn - bReturn;
      });
    }

    return assets;
  }

  /**
   * 获取投资建议
   */
  static getInvestmentAdvice(asset, userProfile = {}) {
    const riskTolerance = userProfile.riskTolerance || 'moderate';
    const investmentHorizon = userProfile.investmentHorizon || 'medium';
    
    const advice = {
      suitability: this.calculateSuitability(asset, userProfile),
      recommendations: [],
      warnings: [],
      tips: []
    };

    // 基于风险等级的建议
    const riskLevel = asset.risk;
    if (riskLevel === 'R5' && riskTolerance !== 'aggressive') {
      advice.warnings.push('该产品风险极高，仅适合风险承受能力极强的投资者');
    }

    // 基于流动性的建议
    if (asset.liquidity === '极低' && investmentHorizon === 'short') {
      advice.warnings.push('该产品流动性较差，不适合短期投资');
    }

    // 基于产品特性的建议
    if (asset.tags.includes('杠杆')) {
      advice.tips.push('杠杆产品可能放大收益和损失，请谨慎使用');
    }

    if (asset.tags.includes('链上')) {
      advice.tips.push('加密资产具有较高波动性，建议分散投资');
    }

    return advice;
  }

  /**
   * 计算产品适合度
   */
  static calculateSuitability(asset, userProfile) {
    let score = 50; // 基础分数

    const riskMapping = { 'R0': 0, 'R1': 20, 'R2': 40, 'R3': 60, 'R4': 80, 'R5': 100 };
    const userRiskMapping = { 'conservative': 20, 'moderate': 60, 'aggressive': 100 };
    
    const assetRisk = riskMapping[asset.risk] || 50;
    const userRisk = userRiskMapping[userProfile.riskTolerance] || 50;

    // 风险匹配度
    const riskDiff = Math.abs(assetRisk - userRisk);
    score -= riskDiff * 0.5;

    // 流动性匹配度
    const liquidityScore = {
      '极高': 100, '高': 80, '中': 60, '低': 40, '极低': 20
    };
    const assetLiquidity = liquidityScore[asset.liquidity] || 50;
    const requiredLiquidity = userProfile.liquidityNeed || 50;
    const liquidityDiff = Math.abs(assetLiquidity - requiredLiquidity);
    score -= liquidityDiff * 0.3;

    return Math.max(0, Math.min(100, score));
  }
}

module.exports = InvestmentUniverseService;