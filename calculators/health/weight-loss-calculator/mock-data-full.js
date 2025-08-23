// 完整的模拟数据配置
const MOCK_DATA_CONFIG = {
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
      // 2022年1月数据（前10天）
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
      },
      {
        date: "2022-01-04",
        actualWeight: "74.5",
        totalCalories: 2050,
        calorieDeficit: 350,
        predictedWeightChange: -0.05,
        exerciseCalories: 480,
        water: 2100,
        foods: [
          {name: "牛奶", calories: 120, time: "08:00"},
          {name: "鸡胸肉", calories: 220, time: "12:00"},
          {name: "蔬菜", calories: 80, time: "18:00"}
        ],
        exercises: [
          {name: "跳绳", calories: 300, time: "06:30"},
          {name: "俯卧撑", calories: 180, time: "19:00"}
        ]
      },
      {
        date: "2022-01-05",
        actualWeight: "74.3",
        totalCalories: 1900,
        calorieDeficit: 500,
        predictedWeightChange: -0.07,
        exerciseCalories: 550,
        water: 2300,
        foods: [
          {name: "酸奶", calories: 100, time: "08:00"},
          {name: "豆腐", calories: 180, time: "12:00"},
          {name: "水果", calories: 120, time: "18:00"}
        ],
        exercises: [
          {name: "跑步", calories: 400, time: "07:00"},
          {name: "深蹲", calories: 150, time: "19:00"}
        ]
      },
      {
        date: "2022-01-06",
        actualWeight: "74.1",
        totalCalories: 2150,
        calorieDeficit: 250,
        predictedWeightChange: -0.04,
        exerciseCalories: 420,
        water: 2000,
        foods: [
          {name: "燕麦", calories: 160, time: "08:00"},
          {name: "鱼肉", calories: 240, time: "12:00"},
          {name: "米饭", calories: 200, time: "18:00"}
        ],
        exercises: [
          {name: "椭圆机", calories: 350, time: "06:30"},
          {name: "平板支撑", calories: 70, time: "19:30"}
        ]
      },
      {
        date: "2022-01-07",
        actualWeight: "74.0",
        totalCalories: 2000,
        calorieDeficit: 400,
        predictedWeightChange: -0.06,
        exerciseCalories: 480,
        water: 2200,
        foods: [
          {name: "面包", calories: 140, time: "08:00"},
          {name: "鸡肉", calories: 200, time: "12:00"},
          {name: "蔬菜", calories: 100, time: "18:00"}
        ],
        exercises: [
          {name: "游泳", calories: 380, time: "07:00"},
          {name: "瑜伽", calories: 100, time: "20:00"}
        ]
      },
      {
        date: "2022-01-08",
        actualWeight: "73.8",
        totalCalories: 1950,
        calorieDeficit: 450,
        predictedWeightChange: -0.06,
        exerciseCalories: 520,
        water: 2100,
        foods: [
          {name: "鸡蛋", calories: 140, time: "08:00"},
          {name: "牛肉", calories: 250, time: "12:00"},
          {name: "红薯", calories: 150, time: "18:00"}
        ],
        exercises: [
          {name: "骑车", calories: 400, time: "06:30"},
          {name: "拉伸", calories: 120, time: "19:30"}
        ]
      },
      {
        date: "2022-01-09",
        actualWeight: "73.6",
        totalCalories: 2100,
        calorieDeficit: 300,
        predictedWeightChange: -0.04,
        exerciseCalories: 450,
        water: 2000,
        foods: [
          {name: "牛奶", calories: 120, time: "08:00"},
          {name: "鸡胸肉", calories: 220, time: "12:00"},
          {name: "蔬菜", calories: 80, time: "18:00"}
        ],
        exercises: [
          {name: "跳绳", calories: 300, time: "07:00"},
          {name: "俯卧撑", calories: 150, time: "19:00"}
        ]
      },
      {
        date: "2022-01-10",
        actualWeight: "73.5",
        totalCalories: 2050,
        calorieDeficit: 350,
        predictedWeightChange: -0.05,
        exerciseCalories: 480,
        water: 2200,
        foods: [
          {name: "酸奶", calories: 100, time: "08:00"},
          {name: "豆腐", calories: 180, time: "12:00"},
          {name: "水果", calories: 120, time: "18:00"}
        ],
        exercises: [
          {name: "跑步", calories: 350, time: "06:30"},
          {name: "深蹲", calories: 130, time: "19:30"}
        ]
      },
      // 2022年2月数据（示例）
      {
        date: "2022-02-01",
        actualWeight: "73.2",
        totalCalories: 2500,
        calorieDeficit: -100,
        predictedWeightChange: 0.01,
        exerciseCalories: 200,
        water: 1800,
        foods: [
          {name: "饺子", calories: 300, time: "08:00"},
          {name: "红烧肉", calories: 400, time: "12:00"},
          {name: "蛋糕", calories: 200, time: "18:00"}
        ],
        exercises: [
          {name: "散步", calories: 200, time: "19:00"}
        ]
      },
      {
        date: "2022-02-02",
        actualWeight: "73.4",
        totalCalories: 1800,
        calorieDeficit: 600,
        predictedWeightChange: -0.08,
        exerciseCalories: 600,
        water: 2500,
        foods: [
          {name: "燕麦粥", calories: 150, time: "08:00"},
          {name: "鸡胸肉", calories: 200, time: "12:00"},
          {name: "蔬菜沙拉", calories: 100, time: "18:00"}
        ],
        exercises: [
          {name: "跑步", calories: 400, time: "07:00"},
          {name: "力量训练", calories: 200, time: "19:00"}
        ]
      },
      // 2022年3月数据（示例）
      {
        date: "2022-03-01",
        actualWeight: "72.8",
        totalCalories: 2000,
        calorieDeficit: 400,
        predictedWeightChange: -0.05,
        exerciseCalories: 500,
        water: 2200,
        foods: [
          {name: "全麦面包", calories: 180, time: "08:30"},
          {name: "三文鱼", calories: 250, time: "12:30"},
          {name: "糙米饭", calories: 200, time: "18:30"}
        ],
        exercises: [
          {name: "游泳", calories: 350, time: "06:30"},
          {name: "瑜伽", calories: 150, time: "20:00"}
        ]
      },
      // 2022年6月数据（示例）
      {
        date: "2022-06-01",
        actualWeight: "71.5",
        totalCalories: 2100,
        calorieDeficit: 300,
        predictedWeightChange: -0.04,
        exerciseCalories: 450,
        water: 2400,
        foods: [
          {name: "水果沙拉", calories: 120, time: "08:00"},
          {name: "鸡胸肉", calories: 200, time: "12:00"},
          {name: "蔬菜", calories: 80, time: "18:00"}
        ],
        exercises: [
          {name: "跑步", calories: 300, time: "07:00"},
          {name: "力量训练", calories: 150, time: "19:00"}
        ]
      },
      // 2022年9月数据（示例）
      {
        date: "2022-09-01",
        actualWeight: "70.2",
        totalCalories: 1950,
        calorieDeficit: 450,
        predictedWeightChange: -0.06,
        exerciseCalories: 520,
        water: 2200,
        foods: [
          {name: "燕麦粥", calories: 150, time: "08:00"},
          {name: "鸡胸肉", calories: 200, time: "12:00"},
          {name: "蔬菜沙拉", calories: 100, time: "18:00"}
        ],
        exercises: [
          {name: "游泳", calories: 400, time: "06:30"},
          {name: "瑜伽", calories: 120, time: "20:00"}
        ]
      },
      // 2022年12月数据（示例）
      {
        date: "2022-12-01",
        actualWeight: "68.8",
        totalCalories: 2200,
        calorieDeficit: 200,
        predictedWeightChange: -0.03,
        exerciseCalories: 380,
        water: 2000,
        foods: [
          {name: "鸡蛋", calories: 140, time: "08:00"},
          {name: "牛肉", calories: 280, time: "12:00"},
          {name: "红薯", calories: 150, time: "18:00"}
        ],
        exercises: [
          {name: "骑车", calories: 350, time: "07:00"},
          {name: "拉伸", calories: 30, time: "19:30"}
        ]
      },
      // 2023年3月数据（示例）
      {
        date: "2023-03-01",
        actualWeight: "67.5",
        totalCalories: 2050,
        calorieDeficit: 350,
        predictedWeightChange: -0.05,
        exerciseCalories: 480,
        water: 2100,
        foods: [
          {name: "牛奶", calories: 120, time: "08:00"},
          {name: "鸡胸肉", calories: 220, time: "12:00"},
          {name: "蔬菜", calories: 80, time: "18:00"}
        ],
        exercises: [
          {name: "跳绳", calories: 300, time: "06:30"},
          {name: "俯卧撑", calories: 180, time: "19:00"}
        ]
      },
      // 2023年6月数据（示例）
      {
        date: "2023-06-01",
        actualWeight: "66.2",
        totalCalories: 1900,
        calorieDeficit: 500,
        predictedWeightChange: -0.07,
        exerciseCalories: 550,
        water: 2300,
        foods: [
          {name: "酸奶", calories: 100, time: "08:00"},
          {name: "豆腐", calories: 180, time: "12:00"},
          {name: "水果", calories: 120, time: "18:00"}
        ],
        exercises: [
          {name: "跑步", calories: 400, time: "07:00"},
          {name: "深蹲", calories: 150, time: "19:00"}
        ]
      },
      // 2023年9月数据（示例）
      {
        date: "2023-09-01",
        actualWeight: "65.8",
        totalCalories: 2150,
        calorieDeficit: 250,
        predictedWeightChange: -0.04,
        exerciseCalories: 420,
        water: 2000,
        foods: [
          {name: "燕麦", calories: 160, time: "08:00"},
          {name: "鱼肉", calories: 240, time: "12:00"},
          {name: "米饭", calories: 200, time: "18:00"}
        ],
        exercises: [
          {name: "椭圆机", calories: 350, time: "06:30"},
          {name: "平板支撑", calories: 70, time: "19:30"}
        ]
      },
      // 2023年12月数据（示例）
      {
        date: "2023-12-01",
        actualWeight: "65.5",
        totalCalories: 2000,
        calorieDeficit: 400,
        predictedWeightChange: -0.06,
        exerciseCalories: 480,
        water: 2200,
        foods: [
          {name: "面包", calories: 140, time: "08:00"},
          {name: "鸡肉", calories: 200, time: "12:00"},
          {name: "蔬菜", calories: 100, time: "18:00"}
        ],
        exercises: [
          {name: "游泳", calories: 380, time: "07:00"},
          {name: "瑜伽", calories: 100, time: "20:00"}
        ]
      },
      // 2024年3月数据（示例）
      {
        date: "2024-03-01",
        actualWeight: "65.2",
        totalCalories: 1950,
        calorieDeficit: 450,
        predictedWeightChange: -0.06,
        exerciseCalories: 520,
        water: 2100,
        foods: [
          {name: "鸡蛋", calories: 140, time: "08:00"},
          {name: "牛肉", calories: 250, time: "12:00"},
          {name: "红薯", calories: 150, time: "18:00"}
        ],
        exercises: [
          {name: "骑车", calories: 400, time: "06:30"},
          {name: "拉伸", calories: 120, time: "19:30"}
        ]
      },
      // 2024年6月数据（示例）
      {
        date: "2024-06-01",
        actualWeight: "65.0",
        totalCalories: 2100,
        calorieDeficit: 300,
        predictedWeightChange: -0.04,
        exerciseCalories: 450,
        water: 2000,
        foods: [
          {name: "牛奶", calories: 120, time: "08:00"},
          {name: "鸡胸肉", calories: 220, time: "12:00"},
          {name: "蔬菜", calories: 80, time: "18:00"}
        ],
        exercises: [
          {name: "跳绳", calories: 300, time: "07:00"},
          {name: "俯卧撑", calories: 150, time: "19:00"}
        ]
      },
      // 2024年9月数据（示例）
      {
        date: "2024-09-01",
        actualWeight: "65.0",
        totalCalories: 2050,
        calorieDeficit: 350,
        predictedWeightChange: -0.05,
        exerciseCalories: 480,
        water: 2200,
        foods: [
          {name: "酸奶", calories: 100, time: "08:00"},
          {name: "豆腐", calories: 180, time: "12:00"},
          {name: "水果", calories: 120, time: "18:00"}
        ],
        exercises: [
          {name: "跑步", calories: 350, time: "06:30"},
          {name: "深蹲", calories: 130, time: "19:30"}
        ]
      },
      // 2024年12月数据（示例）
      {
        date: "2024-12-01",
        actualWeight: "65.0",
        totalCalories: 2200,
        calorieDeficit: 200,
        predictedWeightChange: -0.03,
        exerciseCalories: 380,
        water: 2000,
        foods: [
          {name: "燕麦粥", calories: 150, time: "08:00"},
          {name: "鸡胸肉", calories: 200, time: "12:00"},
          {name: "蔬菜沙拉", calories: 100, time: "18:00"}
        ],
        exercises: [
          {name: "跑步", calories: 300, time: "07:00"},
          {name: "力量训练", calories: 80, time: "19:00"}
        ]
      }
    ]
  }
};

// 导出配置
module.exports = MOCK_DATA_CONFIG; 