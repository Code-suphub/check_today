import React from 'react';
import { Calculator, Heart, Settings } from 'lucide-react';

interface TopCategorySwitchProps {
  activeGroup: string;
  onGroupChange: (group: string) => void;
}

const TopCategorySwitch: React.FC<TopCategorySwitchProps> = ({
  activeGroup,
  onGroupChange
}) => {
  const groups = [
    { id: 'math', label: '数学', icon: Calculator, color: 'blue' },
    { id: 'life', label: '生活', icon: Heart, color: 'pink' },
    { id: 'engineering', label: '工程&科学', icon: Settings, color: 'purple' },
  ];

  return (
    <div className="bg-white border-b border-gray-100 px-4 py-3">
      <div className="flex gap-2">
        {groups.map((group) => {
          const Icon = group.icon;
          const isActive = activeGroup === group.id;
          
          return (
            <button
              key={group.id}
              onClick={() => onGroupChange(group.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all duration-200 ${
                isActive
                  ? `bg-${group.color}-500 text-white shadow-md`
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm">{group.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TopCategorySwitch;