import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Star, 
  TrendingUp,
  Shield,
  Home,
  Globe,
  Layers,
  Zap,
  Vault,
  Umbrella,
  Coins
} from 'lucide-react';
import { investmentCategories, investmentAssets, riskLevels, investmentTags } from '../data/investmentUniverse';

const Discovery: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRiskLevel, setActiveRiskLevel] = useState('all');
  const [activeTag, setActiveTag] = useState('all');
  const [showFavorites, setShowFavorites] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  const iconMap = {
    Vault,
    Shield,
    TrendingUp,
    Zap,
    Layers,
    Umbrella,
    Home,
    Coins,
    Star,
    Globe
  };

  const allCategories = [
    { id: 'all', name: '全部', icon: 'Globe', riskRange: 'R0-R5', color: 'bg-slate-100 text-slate-800' },
    ...investmentCategories
  ];

  const allRiskLevels = [
    { id: 'all', name: '全部风险', color: 'bg-slate-100 text-slate-800' },
    ...riskLevels
  ];

  const allTags = [
    { id: 'all', name: '全部标签', color: 'bg-slate-100 text-slate-800' },
    ...investmentTags
  ];

  const getRiskColor = (risk: string) => {
    const colors = {
      'R0': 'bg-green-100 text-green-800',
      'R1': 'bg-emerald-100 text-emerald-800',
      'R2': 'bg-yellow-100 text-yellow-800',
      'R3': 'bg-orange-100 text-orange-800',
      'R4': 'bg-red-100 text-red-800',
      'R5': 'bg-purple-100 text-purple-800',
    };
    return colors[risk as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const filteredAssets = investmentAssets.filter(asset => {
    const matchesCategory = activeCategory === 'all' || asset.category === activeCategory;
    const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         asset.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRisk = activeRiskLevel === 'all' || asset.risk === activeRiskLevel;
    const matchesTag = activeTag === 'all' || asset.tags.some(tag => 
      investmentTags.find(t => t.name === tag)?.id === activeTag
    );
    const matchesFavorites = !showFavorites || favorites.includes(asset.id);
    
    return matchesCategory && matchesSearch && matchesRisk && matchesTag && matchesFavorites;
  });

  const toggleFavorite = (assetId: string) => {
    setFavorites(prev => 
      prev.includes(assetId) 
        ? prev.filter(id => id !== assetId)
        : [...prev, assetId]
    );
  };

  const getTagColor = (tagName: string) => {
    const tag = investmentTags.find(t => t.name === tagName);
    return tag ? tag.color : 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">资产发现</h1>
        <p className="text-slate-600 mt-1">探索9大类110+种投资产品，找到适合的投资方案</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col space-y-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="搜索资产名称或代码..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-slate-600" />
              <select
                value={activeRiskLevel}
                onChange={(e) => setActiveRiskLevel(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {allRiskLevels.map(level => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
              </select>
            </div>
            
            <select
              value={activeTag}
              onChange={(e) => setActiveTag(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {allTags.map(tag => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
            
            <button
              onClick={() => setShowFavorites(!showFavorites)}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                showFavorites 
                  ? 'bg-yellow-100 text-yellow-800 border border-yellow-300' 
                  : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Star className={`w-4 h-4 ${showFavorites ? 'fill-current' : ''}`} />
              <span>收藏夹 ({favorites.length})</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Category Sidebar */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">投资分类</h2>
          <nav className="space-y-2">
            {allCategories.map((category) => {
              const Icon = iconMap[category.icon as keyof typeof iconMap];
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors ${
                    activeCategory === category.id
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                      : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  {category.riskRange && (
                    <span className={`text-xs px-2 py-1 rounded ${
                      activeCategory === category.id
                        ? 'bg-white/20 text-white'
                        : category.color
                    }`}>
                      {category.riskRange}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Asset Grid */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-6">
            <p className="text-slate-600">
              找到 <span className="font-bold text-slate-800">{filteredAssets.length}</span> 个投资产品
            </p>
            <div className="flex items-center space-x-2 text-sm text-slate-600">
              <span>排序:</span>
              <select className="border border-slate-300 rounded px-2 py-1">
                <option>预期收益</option>
                <option>风险等级</option>
                <option>流动性</option>
                <option>最小投资额</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredAssets.map((asset, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{asset.name}</h3>
                    <p className="text-sm text-slate-600">{asset.code}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getRiskColor(asset.risk)}`}>
                      {asset.risk}
                    </span>
                    <button 
                      onClick={() => toggleFavorite(asset.id)}
                      className={`transition-colors ${
                        favorites.includes(asset.id) 
                          ? 'text-yellow-500' 
                          : 'text-slate-400 hover:text-yellow-500'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${favorites.includes(asset.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-600 mb-4">{asset.description}</p>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">年化收益</p>
                    <p className="text-lg font-bold text-green-600">{asset.expectedReturn}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">流动性</p>
                    <p className="text-sm font-medium text-slate-700">{asset.liquidity}</p>
                  </div>
                </div>
                
                {asset.region && (
                  <div className="mb-4">
                    <p className="text-xs text-slate-500">地区/货币</p>
                    <p className="text-sm text-slate-700">{asset.region} / {asset.currency}</p>
                  </div>
                )}
                
                {asset.minInvestment && (
                  <div className="mb-4">
                    <p className="text-xs text-slate-500">最小投资额</p>
                    <p className="text-sm text-slate-700">{asset.minInvestment}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mb-4">
                  {asset.tags.map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className={`px-2 py-1 text-xs rounded ${getTagColor(tag)}`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex space-x-2">
                  <button className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-lg transition-shadow">
                    详情
                  </button>
                  <button 
                    onClick={() => toggleFavorite(asset.id)}
                    className={`px-4 py-2 border rounded-lg transition-colors ${
                      favorites.includes(asset.id)
                        ? 'border-yellow-300 bg-yellow-50 text-yellow-700'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {favorites.includes(asset.id) ? '已收藏' : '收藏'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {filteredAssets.length === 0 && (
            <div className="text-center py-12">
              <div className="text-slate-400 mb-4">
                <Search className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-slate-800 mb-2">未找到匹配的投资产品</h3>
              <p className="text-slate-600">请尝试调整搜索条件或筛选器</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Discovery;