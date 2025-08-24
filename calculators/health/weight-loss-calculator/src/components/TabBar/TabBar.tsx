import React from 'react';
import { User, Calendar, BarChart3, BookOpen, Settings } from 'lucide-react';
import { TabType } from '../../types';

interface TabBarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const tabs = [
  { key: 'profile', label: '用户档案', icon: User },
  { key: 'daily', label: '每日记录', icon: Calendar },
  { key: 'report', label: '数据分析', icon: BarChart3 },
  { key: 'knowledge', label: '知识中心', icon: BookOpen },
  { key: 'settings', label: '设置', icon: Settings },
] as const;

export const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-2 z-50">
      <div className="flex justify-around">
        {tabs.map(({ key, label, icon: Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => onTabChange(key as TabType)}
              className={`flex flex-col items-center py-2 px-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-blue-50 text-[#2196F3]' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={20} className="mb-1" />
              <span className="text-xs font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};