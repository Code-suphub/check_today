import React, { useState, useEffect } from 'react';
import { FavoriteDevice, CalculationResult } from '../types';
import { getFavoriteDevices, getCalculationResults, removeFavoriteDevice, removeCalculationResult, clearAllFavorites, clearAllResults } from '../utils/storage';
import { devices } from '../data/devices';
import { formatPowerConsumption, formatCost, formatCarbonFootprint } from '../utils/calculations';
import { Heart, Trash2, RotateCcw, Clock } from 'lucide-react';

interface FavoritesPageProps {
  onUseDevice: (deviceId: string, parameters: Record<string, any>) => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({ onUseDevice }) => {
  const [activeTab, setActiveTab] = useState<'devices' | 'results'>('devices');
  const [favoriteDevices, setFavoriteDevices] = useState<FavoriteDevice[]>([]);
  const [calculationResults, setCalculationResults] = useState<CalculationResult[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setFavoriteDevices(getFavoriteDevices());
    setCalculationResults(getCalculationResults());
  };

  const handleRemoveFavorite = (id: string) => {
    if (window.confirm('确定要删除这个收藏吗？')) {
      removeFavoriteDevice(id);
      loadData();
    }
  };

  const handleRemoveResult = (id: string) => {
    if (window.confirm('确定要删除这条计算记录吗？')) {
      removeCalculationResult(id);
      loadData();
    }
  };

  const handleClearAllFavorites = () => {
    if (window.confirm('确定要清空所有收藏设备吗？此操作不可撤销。')) {
      clearAllFavorites();
      loadData();
    }
  };

  const handleClearAllResults = () => {
    if (window.confirm('确定要清空所有计算记录吗？此操作不可撤销。')) {
      clearAllResults();
      loadData();
    }
  };

  const handleUseDevice = (favorite: FavoriteDevice) => {
    onUseDevice(favorite.deviceId, favorite.parameters);
  };

  const getDeviceInfo = (deviceId: string) => {
    return devices.find(d => d.id === deviceId);
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">我的收藏</h1>
        
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('devices')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'devices'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Heart className="h-4 w-4" />
            <span>设备收藏 ({favoriteDevices.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'results'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>计算记录 ({calculationResults.length})</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'devices' && (
        <div>
          {/* Toolbar */}
          {favoriteDevices.length > 0 && (
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-gray-600">
                共收藏了 {favoriteDevices.length} 个设备配置
              </p>
              <button
                onClick={handleClearAllFavorites}
                className="text-sm text-red-600 hover:text-red-700 transition-colors"
              >
                清空全部
              </button>
            </div>
          )}

          {/* Favorites List */}
          {favoriteDevices.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无收藏设备</h3>
              <p className="text-gray-500">在计算页面配置好参数后，点击收藏按钮即可保存</p>
            </div>
          ) : (
            <div className="space-y-3">
              {favoriteDevices.map(favorite => {
                const device = getDeviceInfo(favorite.deviceId);
                if (!device) return null;

                return (
                  <div
                    key={favorite.id}
                    className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{device.icon}</span>
                        <div>
                          <h3 className="font-medium text-gray-900">{device.name}</h3>
                          <p className="text-sm text-gray-500">
                            {new Date(favorite.timestamp).toLocaleString('zh-CN')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleUseDevice(favorite)}
                          className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>使用</span>
                        </button>
                        <button
                          onClick={() => handleRemoveFavorite(favorite.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'results' && (
        <div>
          {/* Toolbar */}
          {calculationResults.length > 0 && (
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-gray-600">
                共有 {calculationResults.length} 条计算记录
              </p>
              <button
                onClick={handleClearAllResults}
                className="text-sm text-red-600 hover:text-red-700 transition-colors"
              >
                清空全部
              </button>
            </div>
          )}

          {/* Results List */}
          {calculationResults.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无计算记录</h3>
              <p className="text-gray-500">完成设备功耗计算后，记录会自动保存在这里</p>
            </div>
          ) : (
            <div className="space-y-3">
              {calculationResults.map(result => (
                <div
                  key={result.id}
                  className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-gray-900">{result.deviceName}</h3>
                      <p className="text-sm text-gray-500">
                        {new Date(result.timestamp).toLocaleString('zh-CN')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveResult(result.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold text-blue-600">
                        {formatPowerConsumption(result.powerConsumption)}
                      </div>
                      <div className="text-xs text-gray-500">耗电</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-green-600">
                        {formatCost(result.cost)}
                      </div>
                      <div className="text-xs text-gray-500">电费</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-orange-600">
                        {formatCarbonFootprint(result.carbonFootprint)}
                      </div>
                      <div className="text-xs text-gray-500">碳排放</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};