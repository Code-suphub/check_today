import React, { useState } from 'react';
import { Info } from 'lucide-react';

interface HealthCardProps {
  title: string;
  value: string | number;
  unit: string;
  description?: string;
  trend?: 'up' | 'down' | 'stable';
}

export const HealthCard: React.FC<HealthCardProps> = ({ 
  title, 
  value, 
  unit, 
  description,
  trend 
}) => {
  const [showModal, setShowModal] = useState(false);

  const getTrendColor = () => {
    switch (trend) {
      case 'up': return 'text-red-500';
      case 'down': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium text-gray-700">{title}</h3>
              {description && (
                <button
                  onClick={() => setShowModal(true)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Info size={14} />
                </button>
              )}
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-bold text-gray-900">{value}</span>
              <span className="text-sm text-gray-500">{unit}</span>
              {trend && (
                <span className={`text-xs ${getTrendColor()}`}>
                  {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-3 text-gray-900">{title}</h3>
            <p className="text-gray-600 text-sm leading-relaxed mb-4">{description}</p>
            <button
              onClick={() => setShowModal(false)}
              className="w-full bg-[#2196F3] text-white py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              确定
            </button>
          </div>
        </div>
      )}
    </>
  );
};