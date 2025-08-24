import React from 'react';
import { Unit } from '../data/units';

interface UnitCardProps {
  unit: Unit;
  onClick: (unit: Unit) => void;
  className?: string;
}

const UnitCard: React.FC<UnitCardProps> = ({ unit, onClick, className = '' }) => {
  const getUnitIcon = (categoryId: string): string => {
    const iconMap: Record<string, string> = {
      length: '📏',
      area: '⬜',
      volume: '🧊',
      temperature: '🌡️',
      weight: '⚖️',
      time: '⏰',
      speed: '💨',
      pressure: '🌪️',
      energy: '⚡',
      power: '⚙️',
      data: '💾',
    };
    return iconMap[categoryId] || '📐';
  };

  return (
    <div
      className={`bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all duration-200 cursor-pointer group ${className}`}
      onClick={() => onClick(unit)}
    >
      <div className="text-center">
        <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-200">
          {getUnitIcon(unit.category)}
        </div>
        <h3 className="text-sm font-medium text-gray-900 mb-1">{unit.name}</h3>
        <p className="text-xs text-gray-500">{unit.symbol}</p>
      </div>
    </div>
  );
};

export default UnitCard;