const fs = require('fs');
const path = require('path');

// 生成三年模拟数据
function generateMockData() {
  const startDate = new Date('2022-01-01');
  const endDate = new Date('2024-12-31');
  const historyData = [];
  
  // 初始体重
  let currentWeight = 75.0;
  let targetWeight = 65.0;
  
  // 食物数据库
  const foods = [
    { name: '燕麦粥', calories: 150 },
    { name: '全麦面包', calories: 180 },
    { name: '鸡蛋', calories: 140 },
    { name: '牛奶', calories: 120 },
    { name: '酸奶', calories: 100 },
    { name: '鸡胸肉', calories: 200 },
    { name: '三文鱼', calories: 250 },
    { name: '牛肉', calories: 280 },
    { name: '豆腐', calories: 180 },
    { name: '鱼肉', calories: 240 },
    { name: '鸡肉', calories: 200 },
    { name: '蔬菜沙拉', calories: 100 },
    { name: '糙米饭', calories: 200 },
    { name: '红薯', calories: 150 },
    { name: '蔬菜', calories: 80 },
    { name: '水果', calories: 120 },
    { name: '米饭', calories: 200 },
    { name: '面包', calories: 140 }
  ];
  
  // 运动数据库
  const exercises = [
    { name: '跑步', calories: 300 },
    { name: '游泳', calories: 400 },
    { name: '骑车', calories: 350 },
    { name: '跳绳', calories: 300 },
    { name: '椭圆机', calories: 350 },
    { name: '力量训练', calories: 150 },
    { name: '瑜伽', calories: 120 },
    { name: '拉伸', calories: 30 },
    { name: '俯卧撑', calories: 180 },
    { name: '深蹲', calories: 150 },
    { name: '平板支撑', calories: 70 }
  ];
  
  // 生成每日数据
  for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();
    
    // 周末稍微放松一些
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    // 基础热量摄入（工作日更严格）
    const baseCalories = isWeekend ? 2200 : 2000;
    const calorieVariation = Math.random() * 400 - 200; // -200 到 +200
    const totalCalories = Math.max(1500, Math.min(2500, baseCalories + calorieVariation));
    
    // 运动消耗（工作日更多）
    const baseExercise = isWeekend ? 300 : 450;
    const exerciseVariation = Math.random() * 200 - 100; // -100 到 +100
    const exerciseCalories = Math.max(100, Math.min(600, baseExercise + exerciseVariation));
    
    // 热量缺口
    const calorieDeficit = totalCalories - (2400 - exerciseCalories);
    
    // 体重变化（基于热量缺口，但有随机性）
    const weightChangeBase = calorieDeficit / 7700; // 7700卡路里约等于1kg脂肪
    const weightChangeVariation = (Math.random() - 0.5) * 0.02; // ±0.01kg随机变化
    const predictedWeightChange = weightChangeBase + weightChangeVariation;
    
    // 实际体重（基于预测但有偏差）
    const weightVariation = (Math.random() - 0.5) * 0.04; // ±0.02kg偏差
    currentWeight += predictedWeightChange + weightVariation;
    
    // 确保体重在合理范围内
    currentWeight = Math.max(targetWeight - 5, Math.min(80, currentWeight));
    
    // 水分摄入
    const water = 1800 + Math.random() * 800; // 1800-2600ml
    
    // 随机选择食物
    const dailyFoods = [];
    const foodCount = 2 + Math.floor(Math.random() * 2); // 2-3种食物
    let foodCalories = 0;
    
    for (let i = 0; i < foodCount; i++) {
      const food = foods[Math.floor(Math.random() * foods.length)];
      const time = `${8 + i * 4}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`;
      dailyFoods.push({
        name: food.name,
        calories: food.calories,
        time: time
      });
      foodCalories += food.calories;
    }
    
    // 随机选择运动
    const dailyExercises = [];
    const exerciseCount = 1 + Math.floor(Math.random() * 2); // 1-2种运动
    let exerciseCaloriesTotal = 0;
    
    for (let i = 0; i < exerciseCount; i++) {
      const exercise = exercises[Math.floor(Math.random() * exercises.length)];
      const time = `${6 + i * 13}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`;
      dailyExercises.push({
        name: exercise.name,
        calories: exercise.calories,
        time: time
      });
      exerciseCaloriesTotal += exercise.calories;
    }
    
    // 添加一些特殊事件（节假日、生病等）
    const specialEvents = {
      '2022-02-01': { type: 'holiday', calories: 2500, exercise: 200 },
      '2022-05-01': { type: 'holiday', calories: 2400, exercise: 250 },
      '2022-10-01': { type: 'holiday', calories: 2300, exercise: 300 },
      '2023-01-01': { type: 'holiday', calories: 2600, exercise: 150 },
      '2023-02-01': { type: 'holiday', calories: 2500, exercise: 200 },
      '2023-05-01': { type: 'holiday', calories: 2400, exercise: 250 },
      '2023-10-01': { type: 'holiday', calories: 2300, exercise: 300 },
      '2024-01-01': { type: 'holiday', calories: 2600, exercise: 150 },
      '2024-02-01': { type: 'holiday', calories: 2500, exercise: 200 },
      '2024-05-01': { type: 'holiday', calories: 2400, exercise: 250 },
      '2024-10-01': { type: 'holiday', calories: 2300, exercise: 300 }
    };
    
    const specialEvent = specialEvents[dateStr];
    if (specialEvent) {
      // 节假日数据调整
      const adjustedCalories = specialEvent.calories + (Math.random() * 300 - 150);
      const adjustedExercise = specialEvent.exercise + (Math.random() * 100 - 50);
      
      historyData.push({
        date: dateStr,
        actualWeight: currentWeight.toFixed(1),
        totalCalories: Math.round(adjustedCalories),
        calorieDeficit: Math.round(adjustedCalories - (2400 - adjustedExercise)),
        predictedWeightChange: parseFloat(((adjustedCalories - (2400 - adjustedExercise)) / 7700).toFixed(3)),
        exerciseCalories: Math.round(adjustedExercise),
        water: Math.round(water),
        foods: dailyFoods,
        exercises: dailyExercises
      });
    } else {
      historyData.push({
        date: dateStr,
        actualWeight: currentWeight.toFixed(1),
        totalCalories: Math.round(totalCalories),
        calorieDeficit: Math.round(calorieDeficit),
        predictedWeightChange: parseFloat(predictedWeightChange.toFixed(3)),
        exerciseCalories: Math.round(exerciseCalories),
        water: Math.round(water),
        foods: dailyFoods,
        exercises: dailyExercises
      });
    }
  }
  
  return {
    enableMockData: true,
    mockData: {
      userProfile: {
        height: "170",
        weight: "75.0",
        age: "28",
        gender: "male",
        activityLevel: "moderate",
        goal: "lose_weight",
        targetWeight: "65.0",
        targetDate: "2024-12-31"
      },
      historyData: historyData
    }
  };
}

// 生成数据并写入文件
const mockData = generateMockData();
const outputPath = path.join(__dirname, '../calculators/health/weight-loss-calculator/mock-data-config.json');

fs.writeFileSync(outputPath, JSON.stringify(mockData, null, 2), 'utf8');
console.log(`✅ 已生成 ${mockData.mockData.historyData.length} 天的模拟数据`);
console.log(`📁 文件保存至: ${outputPath}`);
console.log(`📊 数据时间范围: 2022-01-01 至 2024-12-31`);
console.log(`⚙️ 模拟数据已启用: ${mockData.enableMockData}`); 