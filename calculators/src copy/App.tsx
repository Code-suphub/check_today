import React, { useState, useEffect } from 'react';
import { Calculator, Heart, Settings, ChevronLeft } from 'lucide-react';
import { Device, CalculationResult, FavoriteDevice } from './types';
import { devices, categories } from './data/devices';
import { DeviceCard } from './components/DeviceCard';
import { ParameterForm } from './components/ParameterForm';
import { ResultCard } from './components/ResultCard';
import { CategoryFilter } from './components/CategoryFilter';
import { SearchBar } from './components/SearchBar';
import { FavoritesPage } from './components/FavoritesPage';
import { SettingsPage } from './components/SettingsPage';
import { calculatePowerConsumption, calculateCost, calculateCarbonFootprint } from './utils/calculations';
import { saveFavoriteDevice, saveCalculationResult } from './utils/storage';
import { exportResultAsImage } from './utils/export';

type Page = 'calculate' | 'favorites' | 'settings';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('calculate');
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [showParameterForm, setShowParameterForm] = useState(false);
  const [currentParameters, setCurrentParameters] = useState<Record<string, any>>({});
  const [calculationResult, setCalculationResult] = useState<CalculationResult | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // 过滤设备
  const filteredDevices = devices.filter(device => {
    const matchesCategory = activeCategory === 'all' || device.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.category.includes(searchQuery.toLowerCase()) ||
      device.subcategory.includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  const handleDeviceClick = (device: Device) => {
    setSelectedDevice(device);
    setShowParameterForm(true);
    setCalculationResult(null);
  };

  const handleParametersChange = (parameters: Record<string, any>) => {
    setCurrentParameters(parameters);
    
    // 实时计算
    if (selectedDevice) {
      const powerConsumption = calculatePowerConsumption(selectedDevice, parameters);
      const cost = calculateCost(powerConsumption);
      const carbonFootprint = calculateCarbonFootprint(powerConsumption);
      
      const result: CalculationResult = {
        id: Date.now().toString(),
        deviceName: selectedDevice.name,
        parameters,
        powerConsumption,
        cost,
        carbonFootprint,
        timestamp: Date.now(),
      };
      
      setCalculationResult(result);
    }
  };

  const handleCalculate = (parameters: Record<string, any>) => {
    if (!selectedDevice) return;
    
    const powerConsumption = calculatePowerConsumption(selectedDevice, parameters);
    const cost = calculateCost(powerConsumption);
    const carbonFootprint = calculateCarbonFootprint(powerConsumption);
    
    const result: CalculationResult = {
      id: Date.now().toString(),
      deviceName: selectedDevice.name,
      parameters,
      powerConsumption,
      cost,
      carbonFootprint,
      timestamp: Date.now(),
    };
    
    setCalculationResult(result);
    saveCalculationResult(result);
    setShowParameterForm(false);
  };

  const handleSaveToFavorites = () => {
    if (!selectedDevice || !calculationResult) return;
    
    const favorite: FavoriteDevice = {
      id: Date.now().toString(),
      deviceId: selectedDevice.id,
      deviceName: selectedDevice.name,
      parameters: currentParameters,
      timestamp: Date.now(),
    };
    
    saveFavoriteDevice(favorite);
    
    // 显示简单的反馈
    const button = document.querySelector('[data-favorite-button]') as HTMLElement;
    if (button) {
      const originalText = button.textContent;
      button.textContent = '已收藏';
      button.style.backgroundColor = '#10B981';
      setTimeout(() => {
        button.textContent = originalText;
        button.style.backgroundColor = '';
      }, 1500);
    }
  };

  const handleExportImage = () => {
    if (calculationResult) {
      exportResultAsImage(calculationResult);
    }
  };

  const handleUseDevice = (deviceId: string, parameters: Record<string, any>) => {
    const device = devices.find(d => d.id === deviceId);
    if (device) {
      setCurrentPage('calculate');
      setSelectedDevice(device);
      setCurrentParameters(parameters);
      setShowParameterForm(true);
      
      // 触发计算
      setTimeout(() => {
        handleCalculate(parameters);
      }, 100);
    }
  };

  const handleCloseForms = () => {
    setShowParameterForm(false);
    setCalculationResult(null);
    setSelectedDevice(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              {currentPage !== 'calculate' && (
                <button
                  onClick={() => setCurrentPage('calculate')}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>
              )}
              <div className="text-2xl">⚡</div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  功耗计算器
                </h1>
                <p className="text-xs text-gray-500">
                  {currentPage === 'calculate' && '选择设备 → 填写参数 → 查看结果'}
                  {currentPage === 'favorites' && '我的收藏和计算记录'}
                  {currentPage === 'settings' && '应用设置和关于信息'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {currentPage === 'calculate' && (
          <div className="max-w-7xl mx-auto">
            {!calculationResult && (
              <>
                {/* Search Bar */}
                <div className="p-4">
                  <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                  />
                </div>

                {/* Category Filter */}
                <CategoryFilter
                  activeCategory={activeCategory}
                  onCategoryChange={setActiveCategory}
                />

                {/* Device Grid */}
                <div className="p-4">
                  {filteredDevices.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="text-6xl text-gray-300 mb-4">🔍</div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        没有找到相关设备
                      </h3>
                      <p className="text-gray-500">
                        请尝试其他搜索关键词或选择不同的分类
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                      {filteredDevices.map(device => (
                        <DeviceCard
                          key={device.id}
                          device={device}
                          onClick={() => handleDeviceClick(device)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Result Display */}
            {calculationResult && (
              <div className="p-4">
                <div className="max-w-lg mx-auto">
                  <div className="mb-4">
                    <button
                      onClick={handleCloseForms}
                      className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="text-sm">重新选择设备</span>
                    </button>
                  </div>
                  
                  <ResultCard
                    result={calculationResult}
                    onSaveToFavorites={handleSaveToFavorites}
                    onExportImage={handleExportImage}
                  />
                </div>
              </div>
            )}

            {/* Parameter Form Modal */}
            {selectedDevice && (
              <ParameterForm
                device={selectedDevice}
                isOpen={showParameterForm}
                onClose={() => setShowParameterForm(false)}
                onParametersChange={handleParametersChange}
                onCalculate={handleCalculate}
              />
            )}
          </div>
        )}

        {currentPage === 'favorites' && (
          <FavoritesPage onUseDevice={handleUseDevice} />
        )}

        {currentPage === 'settings' && <SettingsPage />}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-around h-16">
            <button
              onClick={() => setCurrentPage('calculate')}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
                currentPage === 'calculate'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Calculator className="h-5 w-5" />
              <span className="text-xs font-medium">计算</span>
            </button>
            
            <button
              onClick={() => setCurrentPage('favorites')}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
                currentPage === 'favorites'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Heart className="h-5 w-5" />
              <span className="text-xs font-medium">收藏</span>
            </button>
            
            <button
              onClick={() => setCurrentPage('settings')}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
                currentPage === 'settings'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Settings className="h-5 w-5" />
              <span className="text-xs font-medium">设置</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;