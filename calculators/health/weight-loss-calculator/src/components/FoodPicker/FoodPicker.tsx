import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Popup } from '../Popup/Popup';
import { MOCK_FOODS, FOOD_CATEGORIES } from '../../data/mockData';

interface FoodPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (food: any, amount: number, mealType: string) => void;
  mealType: string;
}

export const FoodPicker: React.FC<FoodPickerProps> = ({ 
  isOpen, 
  onClose, 
  onSelect,
  mealType 
}) => {
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAmountInput, setShowAmountInput] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [selectedFood, setSelectedFood] = useState<any>(null);
  const [amount, setAmount] = useState('100');
  
  // 自定义食物表单状态
  const [customFood, setCustomFood] = useState({
    name: '',
    category: '谷物主食',
    calories: 100
  });

  const filteredFoods = MOCK_FOODS.filter(food => {
    const matchesCategory = selectedCategory === '全部' || food.category === selectedCategory;
    const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleFoodSelect = (food: any) => {
    setSelectedFood(food);
    setShowAmountInput(true);
  };

  const handleConfirm = () => {
    if (selectedFood && amount) {
      const calories = Math.round((selectedFood.calories * parseFloat(amount)) / 100);
      onSelect({
        ...selectedFood,
        amount: parseFloat(amount),
        calories
      }, parseFloat(amount), mealType);
      resetForm();
      onClose();
    }
  };

  const handleCustomSubmit = () => {
    if (customFood.name && amount) {
      const calories = Math.round((customFood.calories * parseFloat(amount)) / 100);
      onSelect({
        id: Date.now().toString(),
        name: customFood.name,
        category: customFood.category,
        calories: customFood.calories,
        unit: '100g',
        amount: parseFloat(amount),
        totalCalories: calories
      }, parseFloat(amount), mealType);
      resetForm();
      onClose();
    }
  };

  const resetForm = () => {
    setShowAmountInput(false);
    setShowCustomForm(false);
    setSelectedFood(null);
    setAmount('100');
    setCustomFood({
      name: '',
      category: '谷物主食',
      calories: 100
    });
  };
  return (
    <Popup isOpen={isOpen} onClose={onClose} title="选择食物">
      {!showAmountInput && !showCustomForm ? (
        <>
          <div className="p-4 border-b border-gray-100">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="搜索食物"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2">
              {FOOD_CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === category
                      ? 'bg-[#2196F3] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredFoods.map((food) => (
              <button
                key={food.id}
                onClick={() => handleFoodSelect(food)}
                className="w-full p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{food.name}</h4>
                    <p className="text-sm text-gray-500">{food.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{food.unit}</p>
                    <p className="text-xs text-gray-500">{food.calories}kcal</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-gray-100">
            <button 
              onClick={() => setShowCustomForm(true)}
              className="w-full py-3 border border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={16} />
              自定义食物
            </button>
          </div>
        </>
      ) : showCustomForm ? (
        <div className="p-4">
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                食物名称
              </label>
              <input
                type="text"
                value={customFood.name}
                onChange={(e) => setCustomFood({...customFood, name: e.target.value})}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
                placeholder="输入食物名称"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                食物类别
              </label>
              <select
                value={customFood.category}
                onChange={(e) => setCustomFood({...customFood, category: e.target.value})}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
              >
                {FOOD_CATEGORIES.slice(1).map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                每100g热量 (kcal)
              </label>
              <input
                type="number"
                value={customFood.calories}
                onChange={(e) => setCustomFood({...customFood, calories: parseFloat(e.target.value)})}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
                placeholder="100"
                min="1"
                max="900"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                食用量 (克)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent text-center text-xl font-semibold"
                min="1"
                max="9999"
              />
              <p className="text-center text-sm text-gray-500 mt-2">
                约 {Math.round((customFood.calories * parseFloat(amount || '0')) / 100)} kcal
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowCustomForm(false)}
              className="flex-1 py-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            >
              返回
            </button>
            <button
              onClick={handleCustomSubmit}
              disabled={!customFood.name || !amount}
              className="flex-1 py-3 bg-[#2196F3] text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              确认添加
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4">
          <div className="text-center mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">{selectedFood?.name}</h4>
            <p className="text-sm text-gray-500">每100g含{selectedFood?.calories}kcal</p>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              食用量 (克)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent text-center text-xl font-semibold"
              min="1"
              max="9999"
            />
            <p className="text-center text-sm text-gray-500 mt-2">
              约 {Math.round((selectedFood?.calories * parseFloat(amount || '0')) / 100)} kcal
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                resetForm();
              }}
              className="flex-1 py-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            >
              返回
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 py-3 bg-[#2196F3] text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              确认添加
            </button>
          </div>
        </div>
      )}
    </Popup>
  );
};