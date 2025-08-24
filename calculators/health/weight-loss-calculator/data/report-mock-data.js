// 报告页面模拟数据
// 
// 🔧 快速配置说明：
// enableMockData: true  - 使用模拟数据，可以查看丰富的图表曲线效果
// enableMockData: false - 使用真实数据，从用户的实际记录中读取
// 
module.exports = {
  // 启用mock数据的标志位 - 修改这里来切换数据源
  enableMockData: true,
  
  // 模拟历史数据 - 过去90天的数据
  mockHistoryData: (() => {
    const data = [];
    const today = new Date();
    
    // 生成过去90天的数据
    for (let i = 89; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // 模拟体重变化趋势 (从75kg逐渐减到70kg)
      const baseWeight = 75 - (89 - i) * 0.056; // 90天减5kg
      const weightVariation = (Math.random() - 0.5) * 0.8; // ±0.4kg的随机波动
      const weight = Math.round((baseWeight + weightVariation) * 10) / 10;
      
      // 模拟热量摄入 (目标2000卡，有波动)
      const baseCalories = 2000;
      const caloriesVariation = (Math.random() - 0.5) * 600; // ±300卡的波动
      const caloriesIntake = Math.max(1200, Math.round(baseCalories + caloriesVariation));
      
      // 模拟运动消耗 (目标300卡，有波动)
      const baseExercise = 300;
      const exerciseVariation = (Math.random() - 0.5) * 200; // ±100卡的波动
      const exerciseBurn = Math.max(0, Math.round(baseExercise + exerciseVariation));
      
      // 模拟BMI变化
      const height = 170; // cm
      const bmi = Math.round((weight / Math.pow(height / 100, 2)) * 10) / 10;
      
      // 模拟体脂率变化 (从20%逐渐减到17%)
      const baseBodyFat = 20 - (89 - i) * 0.033; // 90天减3%
      const bodyFatVariation = (Math.random() - 0.5) * 0.4; // ±0.2%的波动
      const bodyFat = Math.max(10, Math.round((baseBodyFat + bodyFatVariation) * 10) / 10);
      
      // 模拟身体维度变化 (逐渐减小)
      const progress = (89 - i) / 89; // 进度比例 0-1
      
      // 腰围：从85cm减到80cm
      const baseWaist = 85 - progress * 5;
      const waistVariation = (Math.random() - 0.5) * 0.8;
      const waist = Math.round((baseWaist + waistVariation) * 10) / 10;
      
      // 手臂围度：从30cm减到28cm
      const baseArm = 30 - progress * 2;
      const armVariation = (Math.random() - 0.5) * 0.4;
      const leftArm = Math.round((baseArm + armVariation) * 10) / 10;
      const rightArm = Math.round((baseArm + armVariation + (Math.random() - 0.5) * 0.2) * 10) / 10;
      
      // 大腿围度：从58cm减到55cm
      const baseThigh = 58 - progress * 3;
      const thighVariation = (Math.random() - 0.5) * 0.6;
      const leftThigh = Math.round((baseThigh + thighVariation) * 10) / 10;
      const rightThigh = Math.round((baseThigh + thighVariation + (Math.random() - 0.5) * 0.3) * 10) / 10;
      
      // 小腿围度：从38cm减到36cm
      const baseCalf = 38 - progress * 2;
      const calfVariation = (Math.random() - 0.5) * 0.4;
      const leftCalf = Math.round((baseCalf + calfVariation) * 10) / 10;
      const rightCalf = Math.round((baseCalf + calfVariation + (Math.random() - 0.5) * 0.2) * 10) / 10;
      
      const dataPoint = {
        date: date.toISOString().split('T')[0], // YYYY-MM-DD格式
        weight: weight,
        calories: caloriesIntake,
        exercise: exerciseBurn,
        bmi: bmi,
        bodyFat: bodyFat,
        steps: Math.round(6000 + Math.random() * 6000), // 6000-12000步
        water: Math.round(1500 + Math.random() * 1000), // 1.5-2.5L水
        sleep: Math.round((6.5 + Math.random() * 2) * 10) / 10, // 6.5-8.5小时睡眠
        // 身体维度数据
        waist: waist,
        leftArm: leftArm,
        rightArm: rightArm,
        leftThigh: leftThigh,
        rightThigh: rightThigh,
        leftCalf: leftCalf,
        rightCalf: rightCalf
      };
      
      // 调试：每10天输出一次数据样本
      if (i % 10 === 0) {
        console.log(`📊 Mock数据样本 (第${90-i}天):`, {
          日期: dataPoint.date,
          腰围: dataPoint.waist,
          左手臂: dataPoint.leftArm,
          右手臂: dataPoint.rightArm
        });
      }
      
      data.push(dataPoint);
    }
    
    return data;
  })(),
  
  // 模拟每日记录数据 - 最近7天的详细记录
  mockDailyRecords: (() => {
    const records = {};
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      
      // 模拟食物记录
      const foods = [
        { name: '鸡胸肉', amount: 150, calories: 200, time: '12:30' },
        { name: '西兰花', amount: 100, calories: 33, time: '12:30' },
        { name: '糙米饭', amount: 120, calories: 148, time: '12:30' },
        { name: '苹果', amount: 200, calories: 108, time: '15:00' },
        { name: '酸奶', amount: 150, calories: 105, time: '19:00' },
        { name: '三文鱼', amount: 100, calories: 139, time: '19:00' }
      ];
      
      // 模拟运动记录
      const exercises = [
        { name: '跑步', duration: 30, calories: 300, time: '07:00' },
        { name: '力量训练', duration: 45, calories: 270, time: '19:30' }
      ];
      
      // 随机选择部分食物和运动
      const selectedFoods = foods.slice(0, 3 + Math.floor(Math.random() * 3));
      const selectedExercises = i % 2 === 0 ? exercises.slice(0, 1) : exercises;
      
      records[dateKey] = {
        foods: selectedFoods,
        exercises: selectedExercises,
        water: Math.round(1500 + Math.random() * 1000), // 水摄入量
        weight: 70 + Math.random() * 5, // 当日体重
        notes: i === 0 ? '今天感觉很好，继续保持！' : ''
      };
    }
    
    return records;
  })(),
  
  // 模拟用户目标设置
  mockUserGoals: {
    targetWeight: 68, // 目标体重
    targetCalories: 1800, // 目标热量摄入
    targetExercise: 400, // 目标运动消耗
    targetBodyFat: 15, // 目标体脂率
    timeframe: 60, // 目标达成时间（天）
    weeklyWeightLoss: 0.5 // 每周减重目标（kg）
  },
  
  // 模拟健康指标范围
  mockHealthRanges: {
    weight: { min: 68, max: 75, ideal: 70 },
    bmi: { min: 20, max: 25, ideal: 22 },
    bodyFat: { min: 12, max: 20, ideal: 15 },
    calories: { min: 1500, max: 2200, ideal: 1800 },
    exercise: { min: 200, max: 500, ideal: 350 }
  },
  
  // 模拟趋势分析数据
  mockTrendAnalysis: {
    weightTrend: {
      direction: 'decreasing', // increasing, decreasing, stable
      rate: -0.056, // kg/day
      prediction7Days: 69.6,
      prediction30Days: 68.8
    },
    caloriesTrend: {
      average7Days: 1950,
      average30Days: 2010,
      adherenceRate: 0.78 // 目标达成率
    },
    exerciseTrend: {
      average7Days: 285,
      average30Days: 310,
      consistency: 0.85 // 运动一致性
    }
  },
  
  // 模拟成就数据
  mockAchievements: [
    {
      id: 'weight_loss_5kg',
      title: '减重5公斤',
      description: '成功减重5公斤，继续保持！',
      achieved: true,
      achievedDate: '2024-01-15',
      icon: '🎯'
    },
    {
      id: 'exercise_30days',
      title: '坚持运动30天',
      description: '连续30天完成运动目标',
      achieved: true,
      achievedDate: '2024-01-10',
      icon: '💪'
    },
    {
      id: 'calorie_goal_week',
      title: '热量控制一周',
      description: '连续一周达成热量目标',
      achieved: false,
      progress: 0.71,
      icon: '🍎'
    }
  ]
};