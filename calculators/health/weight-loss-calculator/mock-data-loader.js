// 模拟数据加载器
// 从mock-data-config.json文件加载数据

let MOCK_DATA = {
  enableMockData: false,
  mockData: {
    userProfile: {},
    historyData: []
  }
};

try {
  console.log('🔍 开始加载mock-data-config.json...');
  
  // 尝试加载完整的mock数据配置
  const fullMockData = require('./mock-data-config.json');
  console.log('📦 成功加载mock-data-config.json文件');
  console.log('📊 文件内容:', fullMockData);
  
  if (fullMockData && fullMockData.enableMockData !== undefined) {
    MOCK_DATA = fullMockData;
    console.log('✅ 成功加载mock-data-config.json');
    console.log('⚙️ enableMockData设置为:', MOCK_DATA.enableMockData);
    console.log('📈 历史数据数量:', MOCK_DATA.mockData.historyData.length);
  } else {
    console.log('⚠️ mock-data-config.json格式不正确，使用默认数据');
    console.log('📊 文件内容:', fullMockData);
  }
} catch (error) {
  console.log('⚠️ 无法加载mock-data-config.json，使用默认数据:', error.message);
  console.log('🔍 错误详情:', error);
  
  // 使用默认的mock数据作为备选
  MOCK_DATA = {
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
      historyData: [
        // 2022年1月数据
        {
          date: "2022-01-01",
          actualWeight: "75.0",
          totalCalories: 2100,
          calorieDeficit: 300,
          predictedWeightChange: -0.04,
          exerciseCalories: 450,
          water: 2000,
          foods: [
            {name: "燕麦粥", calories: 150, time: "08:00"},
            {name: "鸡胸肉", calories: 200, time: "12:00"},
            {name: "蔬菜沙拉", calories: 100, time: "18:00"}
          ],
          exercises: [
            {name: "跑步", calories: 300, time: "07:00"},
            {name: "力量训练", calories: 150, time: "19:00"}
          ]
        },
        {
          date: "2022-01-02",
          actualWeight: "74.8",
          totalCalories: 1950,
          calorieDeficit: 450,
          predictedWeightChange: -0.06,
          exerciseCalories: 520,
          water: 2200,
          foods: [
            {name: "全麦面包", calories: 180, time: "08:30"},
            {name: "三文鱼", calories: 250, time: "12:30"},
            {name: "糙米饭", calories: 200, time: "18:30"}
          ],
          exercises: [
            {name: "游泳", calories: 400, time: "06:30"},
            {name: "瑜伽", calories: 120, time: "20:00"}
          ]
        },
        {
          date: "2022-01-03",
          actualWeight: "74.6",
          totalCalories: 2200,
          calorieDeficit: 200,
          predictedWeightChange: -0.03,
          exerciseCalories: 380,
          water: 1800,
          foods: [
            {name: "鸡蛋", calories: 140, time: "08:00"},
            {name: "牛肉", calories: 280, time: "12:00"},
            {name: "红薯", calories: 150, time: "18:00"}
          ],
          exercises: [
            {name: "骑车", calories: 350, time: "07:00"},
            {name: "拉伸", calories: 30, time: "19:30"}
          ]
        }
      ]
    }
  };
}

console.log('📊 Mock数据加载器初始化完成');
console.log('⚙️ enableMockData:', MOCK_DATA.enableMockData);
console.log('📈 历史数据数量:', MOCK_DATA.mockData.historyData.length);
console.log('👤 用户档案:', MOCK_DATA.mockData.userProfile);

module.exports = MOCK_DATA; 