import React from 'react';
import { CalculationResult } from '../types';
import { formatPowerConsumption, formatCost, formatCarbonFootprint } from '../utils/calculations';
import { Heart, Share2, Download } from 'lucide-react';

interface ResultCardProps {
  result: CalculationResult;
  onSaveToFavorites: () => void;
  onExportImage: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  onSaveToFavorites,
  onExportImage,
}) => {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6 shadow-lg border border-blue-100">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          计算结果
        </h3>
        <p className="text-sm text-gray-600">
          {result.deviceName}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 mb-6">
        {/* 功耗 */}
        <div className="bg-white rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600 mb-1">
            {formatPowerConsumption(result.powerConsumption)}
          </div>
          <div className="text-sm text-gray-600">本次耗电</div>
        </div>

        {/* 电费 */}
        <div className="bg-white rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600 mb-1">
            {formatCost(result.cost)}
          </div>
          <div className="text-sm text-gray-600">电费支出</div>
        </div>

        {/* 碳排放 */}
        <div className="bg-white rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-orange-600 mb-1">
            {formatCarbonFootprint(result.carbonFootprint)}
          </div>
          <div className="text-sm text-gray-600">碳排放量</div>
        </div>
      </div>

      {/* 行动按钮 */}
      <div className="flex space-x-3">
        <button
          onClick={onSaveToFavorites}
          className="flex-1 flex items-center justify-center space-x-2 bg-white border border-gray-200 text-gray-700 py-2.5 px-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Heart className="h-4 w-4" />
          <span className="text-sm font-medium">收藏</span>
        </button>
        
        <button
          onClick={onExportImage}
          className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white py-2.5 px-4 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span className="text-sm font-medium">导出</span>
        </button>
      </div>

      {/* 计算时间 */}
      <div className="text-center mt-4 text-xs text-gray-500">
        计算时间：{new Date(result.timestamp).toLocaleString('zh-CN')}
      </div>
    </div>
  );
};