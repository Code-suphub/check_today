import React, { useState, useEffect } from 'react';
import { Plus, Droplet, Weight } from 'lucide-react';
import { DailyRecord, FoodRecord, ExerciseRecord } from '../../types';
import { FoodPicker } from '../../components/FoodPicker/FoodPicker';
import { ExercisePicker } from '../../components/ExercisePicker/ExercisePicker';

const MEAL_TYPES = [
  { key: 'breakfast', label: '早餐' },
  { key: 'lunch', label: '午餐' },
  { key: 'dinner', label: '晚餐' },
  { key: 'snack', label: '加餐' }
];

export const DailyPage: React.FC = () => {
  const [dailyRecord, setDailyRecord] = useState<DailyRecord>({
    date: new Date().toISOString().split('T')[0],
    foods: [],
    exercises: [],
    waterIntake: 0,
    totalCalories: 0,
    totalExerciseCalories: 0
  });
  
  const [showFoodPicker, setShowFoodPicker] = useState(false);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState('breakfast');
  const [waterAmount, setWaterAmount] = useState(250);
  const [todayWeight, setTodayWeight] = useState('');

  useEffect(() => {
    // 加载今日记录
    const today = new Date().toISOString().split('T')[0];
    const savedRecord = localStorage.getItem(`dailyRecord_${today}`);
    if (savedRecord) {
      setDailyRecord(JSON.parse(savedRecord));
    }
  }, []);

  const handleAddFood = (food: FoodRecord, amount: number, mealType: string) => {
    const newFood: FoodRecord = {
      ...food,
      amount,
      mealType: mealType as any,
      calories: Math.round((food.calories * amount) / 100)
    };

    const updatedRecord = {
      ...dailyRecord,
      foods: [...dailyRecord.foods, newFood],
      totalCalories: dailyRecord.totalCalories + newFood.calories
    };

    setDailyRecord(updatedRecord);
    localStorage.setItem(`dailyRecord_${dailyRecord.date}`, JSON.stringify(updatedRecord));
  };

  const handleAddExercise = (exercise: ExerciseRecord, duration: number, details?: any) => {
    const newExercise: ExerciseRecord = {
      ...exercise,
      duration,
      details,
      calories: Math.round(exercise.calories * duration)
    };

    const updatedRecord = {
      ...dailyRecord,
      exercises: [...dailyRecord.exercises, newExercise],
      totalExerciseCalories: dailyRecord.totalExerciseCalories + newExercise.calories
    };

    setDailyRecord(updatedRecord);
    localStorage.setItem(`dailyRecord_${dailyRecord.date}`, JSON.stringify(updatedRecord));
  };
  const handleAddWater = () => {
    const updatedRecord = {
      ...dailyRecord,
      waterIntake: dailyRecord.waterIntake + waterAmount
    };
    setDailyRecord(updatedRecord);
    localStorage.setItem(`dailyRecord_${dailyRecord.date}`, JSON.stringify(updatedRecord));
  };

  const handleAddWeight = () => {
    if (!todayWeight) return;
    const updatedRecord = {
      ...dailyRecord,
      weight: parseFloat(todayWeight)
    };
    setDailyRecord(updatedRecord);
    localStorage.setItem(`dailyRecord_${dailyRecord.date}`, JSON.stringify(updatedRecord));
    setTodayWeight('');
  };

  const getMealFoods = (mealType: string) => {
    return dailyRecord.foods.filter(food => food.mealType === mealType);
  };

  const getMealCalories = (mealType: string) => {
    return getMealFoods(mealType).reduce((sum, food) => sum + food.calories, 0);
  };

  const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
  const tdee = userProfile.height ? Math.round(88.362 + (13.397 * userProfile.weight) + (4.799 * userProfile.height) - (5.677 * userProfile.age)) * 1.55 : 2000;
  const calorieDeficit = tdee - dailyRecord.totalCalories + dailyRecord.totalExerciseCalories;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Top Stats */}
      <div className="bg-white p-4 shadow-sm">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-xs text-gray-500">热量缺口</div>
            <div className={`text-lg font-bold ${calorieDeficit > 0 ? 'text-[#4CAF50]' : 'text-[#FF5252]'}`}>
              {calorieDeficit > 0 ? '+' : ''}{calorieDeficit}
            </div>
            <div className="text-xs text-gray-400">kcal</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">运动消耗</div>
            <div className="text-lg font-bold text-[#2196F3]">{dailyRecord.totalExerciseCalories}</div>
            <div className="text-xs text-gray-400">kcal</div>
          </div>
          {dailyRecord.weight && (
            <div>
              <div className="text-xs text-gray-500">今日体重</div>
              <div className="text-lg font-bold text-gray-900">{dailyRecord.weight}</div>
              <div className="text-xs text-gray-400">kg</div>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Food Intake */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">食物摄入</h3>
            <div className="text-sm text-gray-500">
              已记录 {dailyRecord.foods.length} 项 共 {dailyRecord.totalCalories} kcal
            </div>
          </div>
          
          <div className="space-y-3">
            {MEAL_TYPES.map(({ key, label }) => {
              const mealFoods = getMealFoods(key);
              const mealCalories = getMealCalories(key);
              
              return (
                <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{label}</span>
                      {mealFoods.length > 0 && (
                        <span className="text-xs text-gray-500">
                          {mealFoods.length}项 {mealCalories}kcal
                        </span>
                      )}
                    </div>
                    {mealFoods.length > 0 && (
                      <div className="mt-1">
                        <div className="text-xs text-gray-600">
                          {mealFoods.map(food => food.name).join(', ')}
                        </div>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setSelectedMealType(key);
                      setShowFoodPicker(true);
                    }}
                    className="w-8 h-8 bg-[#2196F3] rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Exercise Record */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">运动记录</h3>
            <div className="text-sm text-gray-500">
              已记录 {dailyRecord.exercises.length} 项 共 {dailyRecord.totalExerciseCalories} kcal
            </div>
          </div>
          
          {dailyRecord.exercises.length > 0 && (
            <div className="space-y-2 mb-4">
              {dailyRecord.exercises.map((exercise, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{exercise.name}</div>
                    <div className="text-sm text-gray-500">
                      {exercise.duration}分钟 · {exercise.calories}kcal
                      {exercise.details?.distance && ` · ${exercise.details.distance}km`}
                      {exercise.details?.weight && ` · ${exercise.details.weight}kg`}
                      {exercise.details?.style && ` · ${exercise.details.style}`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <button 
            onClick={() => setShowExercisePicker(true)}
            className="w-full p-4 border-2 border-dashed border-gray-200 rounded-lg text-gray-500 hover:border-gray-300 hover:text-gray-600 transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            添加运动记录
          </button>
        </div>

        {/* Water Intake */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Droplet className="text-[#2196F3]" size={20} />
              <h3 className="text-lg font-semibold text-gray-900">水分摄入</h3>
            </div>
            <div className="text-sm text-gray-500">{dailyRecord.waterIntake} ml</div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <input
                type="range"
                min="100"
                max="500"
                step="50"
                value={waterAmount}
                onChange={(e) => setWaterAmount(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none slider"
                style={{
                  background: `linear-gradient(to right, #2196F3 0%, #2196F3 ${((waterAmount - 100) / 400) * 100}%, #e5e7eb ${((waterAmount - 100) / 400) * 100}%, #e5e7eb 100%)`
                }}
              />
              <div className="text-center text-sm text-gray-600 mt-1">{waterAmount} ml</div>
            </div>
            <button
              onClick={handleAddWater}
              className="px-4 py-2 bg-[#2196F3] text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              添加
            </button>
          </div>
          
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-[#2196F3] h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (dailyRecord.waterIntake / 2000) * 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0ml</span>
              <span>目标: 2000ml</span>
            </div>
          </div>
        </div>

        {/* Today's Weight */}
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Weight className="text-[#2196F3]" size={20} />
            <h3 className="text-lg font-semibold text-gray-900">今日体重</h3>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <input
                type="number"
                placeholder="输入今日体重"
                value={todayWeight}
                onChange={(e) => setTodayWeight(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2196F3] focus:border-transparent"
              />
            </div>
            <span className="text-gray-500">kg</span>
            <button
              onClick={handleAddWeight}
              disabled={!todayWeight}
              className="px-4 py-2 bg-[#2196F3] text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              添加
            </button>
          </div>
          
          {dailyRecord.weight && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
              <div className="text-sm text-[#2196F3] text-center">
                今日体重：{dailyRecord.weight} kg
              </div>
            </div>
          )}
        </div>
      </div>

      <FoodPicker
        isOpen={showFoodPicker}
        onClose={() => setShowFoodPicker(false)}
        onSelect={handleAddFood}
        mealType={selectedMealType}
      />
      
      <ExercisePicker
        isOpen={showExercisePicker}
        onClose={() => setShowExercisePicker(false)}
        onSelect={handleAddExercise}
      />
    </div>
  );
};