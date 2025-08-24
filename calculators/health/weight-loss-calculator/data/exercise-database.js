// 运动数据库 - 完全重构版
module.exports = {
  categories: [
    {
      id: "cardio",
      name: "有氧运动",
      exercises: [
        { 
          name: "跑步", 
          type: "time_distance", 
          caloriesPerMinute: 10,
          caloriesPerKm: 60,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: false },
            { key: "distance", label: "距离", unit: "公里", type: "number", required: false }
          ],
          description: "可按时长或距离计算消耗"
        },
        { 
          name: "快走", 
          type: "time_distance", 
          caloriesPerMinute: 5,
          caloriesPerKm: 40,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: false },
            { key: "distance", label: "距离", unit: "公里", type: "number", required: false }
          ],
          description: "可按时长或距离计算消耗"
        },
        { 
          name: "游泳", 
          type: "time_style", 
          params: [
            { key: "style", label: "泳姿", unit: "", type: "select", options: ["自由泳", "蛙泳", "仰泳", "蝶泳", "混合泳"], required: true },
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: true }
          ],
          styles: {
            "自由泳": { caloriesPerMinute: 11 },
            "蛙泳": { caloriesPerMinute: 8 },
            "仰泳": { caloriesPerMinute: 7 },
            "蝶泳": { caloriesPerMinute: 13 },
            "混合泳": { caloriesPerMinute: 10 }
          },
          description: "选择泳姿和游泳时长"
        },
        { 
          name: "骑车", 
          type: "time_distance", 
          caloriesPerMinute: 7,
          caloriesPerKm: 25,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: false },
            { key: "distance", label: "距离", unit: "公里", type: "number", required: false }
          ],
          description: "可按时长或距离计算消耗"
        },
        { 
          name: "跳绳", 
          type: "time_count", 
          caloriesPerMinute: 12,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: false },
            { key: "count", label: "次数", unit: "个", type: "number", required: false }
          ],
          description: "可按时长或次数计算"
        },
        { 
          name: "椭圆机", 
          type: "time", 
          caloriesPerMinute: 9,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: true }
          ],
          description: "按时长计算消耗"
        },
        { 
          name: "动感单车", 
          type: "time", 
          caloriesPerMinute: 8,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: true }
          ],
          description: "按时长计算消耗"
        },
        { 
          name: "爬楼梯", 
          type: "time_floors", 
          caloriesPerMinute: 8,
          caloriesPerFloor: 2,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: false },
            { key: "floors", label: "楼层", unit: "层", type: "number", required: false }
          ],
          description: "可按时长或楼层数计算"
        }
      ]
    },
    {
      id: "strength",
      name: "力量训练",
      exercises: [
        { 
          name: "卧推", 
          type: "sets_reps_weight", 
          caloriesPerSet: 5,
          params: [
            { key: "sets", label: "组数", unit: "组", type: "number", required: true },
            { key: "reps", label: "每组次数", unit: "个", type: "number", required: true },
            { key: "weight", label: "重量", unit: "kg", type: "number", required: true }
          ],
          description: "记录组数、次数和重量"
        },
        { 
          name: "深蹲", 
          type: "sets_reps_weight", 
          caloriesPerSet: 6,
          params: [
            { key: "sets", label: "组数", unit: "组", type: "number", required: true },
            { key: "reps", label: "每组次数", unit: "个", type: "number", required: true },
            { key: "weight", label: "重量", unit: "kg", type: "number", required: false }
          ],
          description: "记录组数、次数，重量可选"
        },
        { 
          name: "硬拉", 
          type: "sets_reps_weight", 
          caloriesPerSet: 7,
          params: [
            { key: "sets", label: "组数", unit: "组", type: "number", required: true },
            { key: "reps", label: "每组次数", unit: "个", type: "number", required: true },
            { key: "weight", label: "重量", unit: "kg", type: "number", required: true }
          ],
          description: "记录组数、次数和重量"
        },
        { 
          name: "引体向上", 
          type: "sets_reps_weight", 
          caloriesPerSet: 5,
          params: [
            { key: "sets", label: "组数", unit: "组", type: "number", required: true },
            { key: "reps", label: "每组次数", unit: "个", type: "number", required: true },
            { key: "extraWeight", label: "额外负重", unit: "kg", type: "number", required: false }
          ],
          description: "记录组数、次数，额外负重可选"
        },
        { 
          name: "俯卧撑", 
          type: "sets_reps", 
          caloriesPerSet: 3,
          params: [
            { key: "sets", label: "组数", unit: "组", type: "number", required: true },
            { key: "reps", label: "每组次数", unit: "个", type: "number", required: true }
          ],
          description: "记录组数和每组次数"
        },
        { 
          name: "仰卧起坐", 
          type: "sets_reps", 
          caloriesPerSet: 2,
          params: [
            { key: "sets", label: "组数", unit: "组", type: "number", required: true },
            { key: "reps", label: "每组次数", unit: "个", type: "number", required: true }
          ],
          description: "记录组数和每组次数"
        },
        { 
          name: "平板支撑", 
          type: "time", 
          caloriesPerMinute: 4,
          params: [
            { key: "duration", label: "持续时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录支撑时长"
        },
        { 
          name: "哑铃飞鸟", 
          type: "sets_reps_weight", 
          caloriesPerSet: 4,
          params: [
            { key: "sets", label: "组数", unit: "组", type: "number", required: true },
            { key: "reps", label: "每组次数", unit: "个", type: "number", required: true },
            { key: "weight", label: "哑铃重量", unit: "kg", type: "number", required: true }
          ],
          description: "记录组数、次数和哑铃重量"
        }
      ]
    },
    {
      id: "flexibility",
      name: "柔韧性训练",
      exercises: [
        { 
          name: "瑜伽", 
          type: "time", 
          caloriesPerMinute: 3,
          params: [
            { key: "duration", label: "练习时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录瑜伽练习时长"
        },
        { 
          name: "普拉提", 
          type: "time", 
          caloriesPerMinute: 4,
          params: [
            { key: "duration", label: "练习时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录普拉提练习时长"
        },
        { 
          name: "拉伸", 
          type: "time", 
          caloriesPerMinute: 2,
          params: [
            { key: "duration", label: "拉伸时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录拉伸时长"
        }
      ]
    },
    {
      id: "sports",
      name: "球类运动",
      exercises: [
        { 
          name: "篮球", 
          type: "time", 
          caloriesPerMinute: 8,
          params: [
            { key: "duration", label: "运动时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录篮球运动时长"
        },
        { 
          name: "足球", 
          type: "time", 
          caloriesPerMinute: 9,
          params: [
            { key: "duration", label: "运动时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录足球运动时长"
        },
        { 
          name: "乒乓球", 
          type: "time", 
          caloriesPerMinute: 4,
          params: [
            { key: "duration", label: "运动时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录乒乓球运动时长"
        },
        { 
          name: "羽毛球", 
          type: "time", 
          caloriesPerMinute: 6,
          params: [
            { key: "duration", label: "运动时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录羽毛球运动时长"
        },
        { 
          name: "网球", 
          type: "time", 
          caloriesPerMinute: 7,
          params: [
            { key: "duration", label: "运动时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录网球运动时长"
        }
      ]
    },
    {
      id: "dance",
      name: "舞蹈健身",
      exercises: [
        { 
          name: "健身操", 
          type: "time", 
          caloriesPerMinute: 6,
          params: [
            { key: "duration", label: "运动时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录健身操时长"
        },
        { 
          name: "尊巴舞", 
          type: "time", 
          caloriesPerMinute: 8,
          params: [
            { key: "duration", label: "舞蹈时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录尊巴舞时长"
        },
        { 
          name: "街舞", 
          type: "time", 
          caloriesPerMinute: 7,
          params: [
            { key: "duration", label: "舞蹈时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录街舞时长"
        }
      ]
    },
    {
      id: "outdoor",
      name: "户外活动",
      exercises: [
        { 
          name: "登山", 
          type: "time_distance", 
          caloriesPerMinute: 8,
          caloriesPerKm: 50,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: false },
            { key: "distance", label: "距离", unit: "公里", type: "number", required: false }
          ],
          description: "可按时长或距离计算"
        },
        { 
          name: "徒步", 
          type: "time_distance", 
          caloriesPerMinute: 5,
          caloriesPerKm: 35,
          params: [
            { key: "duration", label: "时长", unit: "分钟", type: "number", required: false },
            { key: "distance", label: "距离", unit: "公里", type: "number", required: false }
          ],
          description: "可按时长或距离计算"
        },
        { 
          name: "滑雪", 
          type: "time", 
          caloriesPerMinute: 9,
          params: [
            { key: "duration", label: "滑雪时长", unit: "分钟", type: "number", required: true }
          ],
          description: "记录滑雪时长"
        }
      ]
    }
  ]
};