import React from 'react';
import { Trash2, Clock, Star, Copy } from 'lucide-react';

interface Conversion {
  id: string;
  fromUnit: any;
  toUnit: any;
  inputValue: string;
  result: string;
  timestamp: string;
}

interface FavoritesTabProps {
  favorites: Conversion[];
  history: Conversion[];
  onRemoveFavorite: (id: string) => void;
  onClearHistory: () => void;
  onUseConversion: (conversion: Conversion) => void;
}

const FavoritesTab: React.FC<FavoritesTabProps> = ({
  favorites,
  history,
  onRemoveFavorite,
  onClearHistory,
  onUseConversion
}) => {
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  return (
    <div className="pb-20">
      {/* 收藏列表 */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-5 h-5 text-yellow-500" />
          <h2 className="text-lg font-semibold text-gray-900">收藏转换</h2>
          <span className="text-sm text-gray-500">({favorites.length})</span>
        </div>
        
        {favorites.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Star className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>还没有收藏的转换</p>
          </div>
        ) : (
          <div className="space-y-3">
            {favorites.map((conversion) => (
              <div key={conversion.id} className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900 mb-1">
                      {conversion.inputValue} {conversion.fromUnit.symbol} = {conversion.result} {conversion.toUnit.symbol}
                    </div>
                    <div className="text-xs text-gray-500">
                      {conversion.fromUnit.name} → {conversion.toUnit.name}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(conversion.result)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRemoveFavorite(conversion.id)}
                      className="p-2 text-red-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 历史记录 */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            <h2 className="text-lg font-semibold text-gray-900">转换历史</h2>
            <span className="text-sm text-gray-500">({history.length})</span>
          </div>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-sm text-red-500 hover:text-red-600 font-medium"
            >
              清空历史
            </button>
          )}
        </div>
        
        {history.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>还没有转换历史</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.slice().reverse().map((conversion) => (
              <div key={conversion.id} className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900 mb-1">
                      {conversion.inputValue} {conversion.fromUnit.symbol} = {conversion.result} {conversion.toUnit.symbol}
                    </div>
                    <div className="text-xs text-gray-500">
                      {conversion.fromUnit.name} → {conversion.toUnit.name} · {new Date(conversion.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(conversion.result)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesTab;