import React, { useState, useMemo } from 'react';
import { unitsData, allCategories, getAllUnits, Unit } from './data/units';
import UnitCard from './components/UnitCard';
import ConversionPanel from './components/ConversionPanel';
import TabBar from './components/TabBar';
import TopCategorySwitch from './components/TopCategorySwitch';
import SearchBar from './components/SearchBar';
import CategoryFilter from './components/CategoryFilter';
import FavoritesTab from './components/FavoritesTab';
import useLocalStorage from './hooks/useLocalStorage';

interface Conversion {
  id: string;
  fromUnit: Unit;
  toUnit: Unit;
  inputValue: string;
  result: string;
  timestamp: string;
}

function App() {
  const [activeTab, setActiveTab] = useState('converter');
  const [activeGroup, setActiveGroup] = useState('math');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  
  // 本地存储
  const [favorites, setFavorites] = useLocalStorage<Conversion[]>('unit-converter-favorites', []);
  const [history, setHistory] = useLocalStorage<Conversion[]>('unit-converter-history', []);

  const allUnits = getAllUnits();

  // 根据当前标签页获取可见的分类
  const getVisibleCategories = () => {
    const categoryGroup = allCategories.find(group => group.id === activeGroup);
    return categoryGroup ? categoryGroup.categories : [];
  };

  // 过滤单位
  const filteredUnits = useMemo(() => {
    let units = allUnits;
    
    // 根据标签页过滤
    if (activeTab === 'converter') {
      const visibleCategories = getVisibleCategories();
      units = units.filter(unit => visibleCategories.includes(unit.category));
    }
    
    // 根据分类过滤
    if (activeCategory !== 'all') {
      units = units.filter(unit => unit.category === activeCategory);
    }
    
    // 根据搜索词过滤
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      units = units.filter(unit => 
        unit.name.toLowerCase().includes(term) ||
        unit.symbol.toLowerCase().includes(term)
      );
    }
    
    return units;
  }, [allUnits, activeTab, activeGroup, activeCategory, searchTerm]);

  // 获取当前分类选项
  const getCurrentCategories = () => {
    const visibleCategories = getVisibleCategories();
    return unitsData.filter(cat => visibleCategories.includes(cat.id));
  };

  const handleUnitClick = (unit: Unit) => {
    setSelectedUnit(unit);
    setIsPanelOpen(true);
  };

  const handleAddToFavorites = (conversion: Conversion) => {
    setFavorites(prev => [...prev, conversion]);
    
    // 同时添加到历史记录
    setHistory(prev => {
      const newHistory = [...prev, conversion];
      // 最多保存50条历史记录
      return newHistory.slice(-50);
    });
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites(prev => prev.filter(fav => fav.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const renderContent = () => {
    if (activeTab === 'favorites') {
      return (
        <div className="px-4 py-6">
          <FavoritesTab
            favorites={favorites}
            history={history}
            onRemoveFavorite={handleRemoveFavorite}
            onClearHistory={handleClearHistory}
            onUseConversion={() => {}}
          />
        </div>
      );
    }

    return (
      <div className="px-4 py-6">
        <TopCategorySwitch
          activeGroup={activeGroup}
          onGroupChange={(group) => {
            setActiveGroup(group);
            setActiveCategory('all');
            setSearchTerm('');
          }}
        />
        
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
        
        <CategoryFilter
          categories={getCurrentCategories()}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />
        
        {filteredUnits.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-4xl mb-2">🔍</div>
            <p>没有找到匹配的单位</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 pb-20">
            {filteredUnits.map((unit) => (
              <UnitCard
                key={unit.id}
                unit={unit}
                onClick={handleUnitClick}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="px-6 py-8">
          <h1 className="text-2xl font-bold mb-2">单位换算大师</h1>
          <p className="text-blue-100">覆盖99%日常、学习、工程场景</p>
        </div>
      </div>

      {/* 主要内容 */}
      {renderContent()}

      {/* 转换面板 */}
      <ConversionPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        selectedUnit={selectedUnit}
        allUnits={allUnits}
        onAddToFavorites={handleAddToFavorites}
      />

      {/* 底部导航 */}
      <TabBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </div>
  );
}

export default App;