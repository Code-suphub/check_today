import React, { useState } from 'react';
import { Search, Plus, Clock, Dumbbell, Activity } from 'lucide-react';
import { Popup } from '../Popup/Popup';
import { MOCK_EXERCISES, EXERCISE_CATEGORIES } from '../../data/mockData';

interface ExercisePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (exercise: any, duration: number, details?: any) => void;
}

export const ExercisePicker: React.FC<ExercisePickerProps> = ({ 
  isOpen, 
  onClose, 
  onSelect 
}) => {
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDurationInput, setShowDurationInput] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<any>(null);
  const [duration, setDuration] = useState('30');
  const [exerciseDetails, setExerciseDetails] = useState<any>({});
  
  // 自定义运动表单状态
  const [customExercise, setCustomExercise] = useState({
    name: '',
    category: '有氧运动',
    caloriesPerMinute: 8
  });

  const filteredExercises = MOCK_EXERCISES.filter(exercise => {
    const matchesCategory = selectedCategory === '全部' || exercise.category === selectedCategory;
    const matchesSearch = exercise.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleExerciseSelect = (exercise: any) => {
    setSelectedExercise(exercise);
    setShowDurationInput(true);
    setExerciseDetails({});
  };

  const handleConfirm = () => {
    if (selectedExercise && duration) {
      const calories = Math.round(selectedExercise.calories * parseFloat(duration));
      onSelect({
        ...selectedExercise,
        duration: parseFloat(duration),
        calories
      }, parseFloat(duration), exerciseDetails);
      resetForm();
      onClose();
    }
  };

  const handleCustomSubmit = () => {
    if (customExercise.name && duration) {
      const calories = Math.round(customExercise.caloriesPerMinute * parseFloat(duration));
      onSelect({
        id: Date.now().toString(),
        name: customExercise.name,
        category: customExercise.category,
        calories: customExercise.caloriesPerMinute,
        duration: parseFloat(duration),
        totalCalories: calories
      }, parseFloat(duration));
      resetForm();
      onClose();
    }
  };

  const resetForm = () => {
    setShowDurationInput(false);
    setShowCustomForm(false);
    setSelectedExercise(null);
    setDuration('30');
    setExerciseDetails({});
    setCustomExercise({
      name: '',
      category: '有氧运动',
      caloriesPerMinute: 8
    });
  };

  const renderExerciseDetails = () => {
    if (!selectedExercise) return null;

    switch (selectedExercise.name) {
      case '跑步':
        return (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              距离 (公里)
            </label>
            <input
              type="number"
              value={exerciseDetails.distance || ''}
              onChange={(e) => setExerciseDetails({...exerciseDetails, distance: e.target.value})}
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
              placeholder="5.0"
              step="0.1"
            />
          </div>
        );
      case '游泳':
        return (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              泳姿
            </label>
            <select
              value={exerciseDetails.style || '自由泳'}
              onChange={(e) => setExerciseDetails({...exerciseDetails, style: e.target.value})}
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
            >
              <option value="自由泳">自由泳</option>
              <option value="蛙泳">蛙泳</option>
              <option value="仰泳">仰泳</option>
              <option value="蝶泳">蝶泳</option>
            </select>
          </div>
        );
      case '举重':
      case '深蹲':
        return (
          <div className="space-y-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                重量 (kg)
              </label>
              <input
                type="number"
                value={exerciseDetails.weight || ''}
                onChange={(e) => setExerciseDetails({...exerciseDetails, weight: e.target.value})}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
                placeholder="50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                次数
              </label>
              <input
                type="number"
                value={exerciseDetails.reps || ''}
                onChange={(e) => setExerciseDetails({...exerciseDetails, reps: e.target.value})}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
                placeholder="12"
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Popup isOpen={isOpen} onClose={() => { resetForm(); onClose(); }} title="选择运动">
      {!showDurationInput && !showCustomForm ? (
        <>
          <div className="p-4 border-b border-gray-100">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="搜索运动"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2">
              {EXERCISE_CATEGORIES.map((category) => (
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
            {filteredExercises.map((exercise) => (
              <button
                key={exercise.id}
                onClick={() => handleExerciseSelect(exercise)}
                className="w-full p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      {exercise.category === '有氧运动' ? <Activity className="text-[#2196F3]" size={20} /> :
                       exercise.category === '力量训练' ? <Dumbbell className="text-[#2196F3]" size={20} /> :
                       <Clock className="text-[#2196F3]" size={20} />}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{exercise.name}</h4>
                      <p className="text-sm text-gray-500">{exercise.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{exercise.unit}</p>
                    <p className="text-xs text-gray-500">{exercise.calories}kcal</p>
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
              自定义运动
            </button>
          </div>
        </>
      ) : showCustomForm ? (
        <div className="p-4">
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                运动名称
              </label>
              <input
                type="text"
                value={customExercise.name}
                onChange={(e) => setCustomExercise({...customExercise, name: e.target.value})}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
                placeholder="输入运动名称"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                运动类别
              </label>
              <select
                value={customExercise.category}
                onChange={(e) => setCustomExercise({...customExercise, category: e.target.value})}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
              >
                {EXERCISE_CATEGORIES.slice(1).map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                每分钟消耗热量
              </label>
              <input
                type="number"
                value={customExercise.caloriesPerMinute}
                onChange={(e) => setCustomExercise({...customExercise, caloriesPerMinute: parseFloat(e.target.value)})}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
                placeholder="8"
                min="1"
                max="20"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                运动时长 (分钟)
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent text-center text-xl font-semibold"
                min="1"
                max="300"
              />
              <p className="text-center text-sm text-gray-500 mt-2">
                约 {Math.round(customExercise.caloriesPerMinute * parseFloat(duration || '0'))} kcal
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
              disabled={!customExercise.name || !duration}
              className="flex-1 py-3 bg-[#2196F3] text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              确认添加
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4">
          <div className="text-center mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">{selectedExercise?.name}</h4>
            <p className="text-sm text-gray-500">每分钟消耗{selectedExercise?.calories}kcal</p>
          </div>
          
          {renderExerciseDetails()}
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              运动时长 (分钟)
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent text-center text-xl font-semibold"
              min="1"
              max="300"
            />
            <p className="text-center text-sm text-gray-500 mt-2">
              约 {Math.round((selectedExercise?.calories * parseFloat(duration || '0')))} kcal
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowDurationInput(false);
                setSelectedExercise(null);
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