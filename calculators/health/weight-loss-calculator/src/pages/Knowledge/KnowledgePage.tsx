import React, { useState } from 'react';
import { Search, Heart, Bookmark, TrendingUp, Clock, Star } from 'lucide-react';
import { MOCK_ARTICLES } from '../../data/mockData';

const CATEGORIES = ['全部', '减脂', '增肌', '饮食', '运动', '健康'];
const SORT_OPTIONS = [
  { key: 'hot', label: '热度', icon: TrendingUp },
  { key: 'recent', label: '最新', icon: Clock },
  { key: 'favorite', label: '收藏', icon: Star }
];

export const KnowledgePage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [sortBy, setSortBy] = useState('hot');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory] = useState(['基础代谢率', '蛋白质摄入', '有氧运动']);

  const handleToggleLike = (id: string) => {
    // Toggle like logic
  };

  const handleToggleFavorite = (id: string) => {
    // Toggle favorite logic
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-4">知识中心</h1>
        
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="搜索健康知识"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
          />
        </div>

        {/* Search History */}
        {!searchQuery && (
          <div className="mb-4">
            <div className="text-sm text-gray-500 mb-2">历史搜索</div>
            <div className="flex gap-2 flex-wrap">
              {searchHistory.map((term, index) => (
                <button
                  key={index}
                  onClick={() => setSearchQuery(term)}
                  className="px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? 'bg-[#2196F3] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Sort Options */}
        <div className="flex gap-2">
          {SORT_OPTIONS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSortBy(key)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                sortBy === key
                  ? 'bg-[#2196F3] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-3">
          {MOCK_ARTICLES.map((article) => (
            <div key={article.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="relative">
                <img
                  src={article.cover}
                  alt={article.title}
                  className="w-full h-32 object-cover"
                />
                <div className="absolute top-2 left-2">
                  <span className="bg-[#2196F3] text-white text-xs px-2 py-1 rounded-full">
                    {article.category}
                  </span>
                </div>
              </div>
              
              <div className="p-3">
                <h3 className="text-sm font-medium text-gray-900 mb-2 line-clamp-2 leading-relaxed">
                  {article.title}
                </h3>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{article.publishDate}</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleLike(article.id)}
                      className={`flex items-center gap-1 transition-colors ${
                        article.isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                      }`}
                    >
                      <Heart 
                        size={12} 
                        className={article.isLiked ? 'fill-current' : ''} 
                      />
                      {article.likes}
                    </button>
                    
                    <button
                      onClick={() => handleToggleFavorite(article.id)}
                      className={`transition-colors ${
                        article.isFavorited ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'
                      }`}
                    >
                      <Bookmark 
                        size={12} 
                        className={article.isFavorited ? 'fill-current' : ''} 
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};