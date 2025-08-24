// 运动数据库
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
          inputs: ["duration", "distance"],
          units: { duration: "分钟", distance: "公里" },
          description: "可按时长或距离计算"
        },
        { 
          name: "快走", 
          type: "time_distance", 
          caloriesPerMinute: 5,
          caloriesPerKm: 40,
          inputs: ["duration", "distance"],
          units: { duration: "分钟", distance: "公里" },
          description: "可按时长或距离计算"
        },
        { 
          name: "游泳", 
          type: "time_style", 
          styles: [
            { name: "自由泳", caloriesPerMinute: 11 },
            { name: "蛙泳", caloriesPerMinute: 8 },
            { name: "仰泳", caloriesPerMinute: 7 },
            { name: "蝶泳", caloriesPerMinute: 13 },
            { name: "混合泳", caloriesPerMinute: 10 }
          ],
          inputs: ["style", "duration"],
          units: { duration: "分钟" },
          description: "选择泳姿和时长"
        },
        { 
          name: "骑车", 
          type: "time_distance", 
          caloriesPerMinute: 7,
          caloriesPerKm: 25,
          inputs: ["duration", "distance"],
          units: { duration: "分钟", distance: "公里" },
          description: "可按时长或距离计算"
        },
        { 
          name: "跳绳", 
          type: "time_count", 
          caloriesPerMinute: 12,
          caloriesPer100: 8,
          inputs: ["duration", "count"],
          units: { duration: "分钟", count: "个" },
          description: "可按时长或次数计算"
        },
        { 
          name: "椭圆机", 
          type: "time", 
          caloriesPerMinute: 9,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "爬楼梯", 
          type: "time_count", 
          caloriesPerMinute: 11,
          caloriesPerFloor: 2,
          inputs: ["duration", "floors"],
          units: { duration: "分钟", floors: "层" },
          description: "可按时长或楼层数计算"
        },
        { 
          name: "有氧舞蹈", 
          type: "time", 
          caloriesPerMinute: 6,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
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
          caloriesPerSet: 15,
          weightMultiplier: 0.1,
          inputs: ["sets", "reps", "weight"],
          units: { sets: "组", reps: "个", weight: "kg" },
          description: "组数×次数×重量"
        },
        { 
          name: "深蹲", 
          type: "sets_reps_weight", 
          caloriesPerSet: 20,
          weightMultiplier: 0.12,
          inputs: ["sets", "reps", "weight"],
          units: { sets: "组", reps: "个", weight: "kg" },
          description: "组数×次数×重量"
        },
        { 
          name: "硬拉", 
          type: "sets_reps_weight", 
          caloriesPerSet: 25,
          weightMultiplier: 0.15,
          inputs: ["sets", "reps", "weight"],
          units: { sets: "组", reps: "个", weight: "kg" },
          description: "组数×次数×重量"
        },
        { 
          name: "引体向上", 
          type: "sets_reps_bodyweight", 
          caloriesPerRep: 1.2,
          bodyWeightMultiplier: 0.8,
          inputs: ["sets", "reps", "additional_weight"],
          units: { sets: "组", reps: "个", additional_weight: "kg" },
          description: "组数×次数，可加负重"
        },
        { 
          name: "俯卧撑", 
          type: "sets_reps", 
          caloriesPerRep: 0.5,
          inputs: ["sets", "reps"],
          units: { sets: "组", reps: "个" },
          description: "组数×次数"
        },
        { 
          name: "仰卧起坐", 
          type: "sets_reps", 
          caloriesPerRep: 0.3,
          inputs: ["sets", "reps"],
          units: { sets: "组", reps: "个" },
          description: "组数×次数"
        },
        { 
          name: "平板支撑", 
          type: "sets_time", 
          caloriesPerMinute: 4,
          inputs: ["sets", "duration"],
          units: { sets: "组", duration: "秒" },
          description: "组数×时长"
        },
        { 
          name: "哑铃弯举", 
          type: "sets_reps_weight", 
          caloriesPerSet: 8,
          weightMultiplier: 0.08,
          inputs: ["sets", "reps", "weight"],
          units: { sets: "组", reps: "个", weight: "kg" },
          description: "组数×次数×重量"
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
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "普拉提", 
          type: "time", 
          caloriesPerMinute: 4,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "拉伸", 
          type: "time", 
          caloriesPerMinute: 2,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "太极", 
          type: "time", 
          caloriesPerMinute: 3,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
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
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "足球", 
          type: "time", 
          caloriesPerMinute: 9,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "网球", 
          type: "time", 
          caloriesPerMinute: 7,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "羽毛球", 
          type: "time", 
          caloriesPerMinute: 6,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "乒乓球", 
          type: "time", 
          caloriesPerMinute: 4,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "排球", 
          type: "time", 
          caloriesPerMinute: 5,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        }
      ]
    },
    {
      id: "other",
      name: "其他运动",
      exercises: [
        { 
          name: "登山", 
          type: "time_distance", 
          caloriesPerMinute: 10,
          caloriesPerKm: 80,
          inputs: ["duration", "distance"],
          units: { duration: "分钟", distance: "公里" },
          description: "可按时长或距离计算"
        },
        { 
          name: "滑雪", 
          type: "time", 
          caloriesPerMinute: 8,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "攀岩", 
          type: "time", 
          caloriesPerMinute: 11,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "武术", 
          type: "time", 
          caloriesPerMinute: 7,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        },
        { 
          name: "搏击", 
          type: "time", 
          caloriesPerMinute: 9,
          inputs: ["duration"],
          units: { duration: "分钟" },
          description: "按时长计算"
        }
      ]
    }
  ]
};