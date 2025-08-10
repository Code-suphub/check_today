/**
 * 生活实用计算器服务单元测试
 * 测试各种生活实用计算功能
 */

const CalculatorLifestyle = require('../../../services/calculator-lifestyle');

describe('CalculatorLifestyle', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorLifestyle();
  });

  describe('电费计算器', () => {
    test('应该正确计算居民阶梯电价', async () => {
      const params = {
        monthlyUsage: 300, // 月用电量300度
        region: 'beijing'
      };

      const result = await calculator.calculateElectricityBill(params);

      expect(result).toHaveProperty('totalCost');
      expect(result).toHaveProperty('breakdown');
      expect(result.breakdown).toHaveLength(2); // 第一档210度 + 第二档90度
      expect(result.breakdown[0]).toEqual({
        tier: 1,
        usage: 210,
        rate: 0.4883,
        cost: 102.54
      });
      expect(result.breakdown[1]).toEqual({
        tier: 2,
        usage: 90,
        rate: 0.5383,
        cost: 48.45
      });
      expect(result.totalCost).toBe(150.99);
    });

    test('应该正确计算峰谷电价', async () => {
      const params = {
        peakUsage: 100,    // 峰时用电100度
        valleyUsage: 200,  // 谷时用电200度
        region: 'shanghai',
        priceType: 'peak_valley'
      };

      const result = await calculator.calculateElectricityBill(params);

      expect(result).toHaveProperty('totalCost');
      expect(result).toHaveProperty('breakdown');
      expect(result.breakdown).toHaveLength(2);
      expect(result.breakdown[0]).toEqual({
        type: 'peak',
        usage: 100,
        rate: 0.617,
        cost: 61.7
      });
      expect(result.breakdown[1]).toEqual({
        type: 'valley',
        usage: 200,
        rate: 0.307,
        cost: 61.4
      });
      expect(result.totalCost).toBe(123.1);
    });

    test('应该处理无效输入', () => {
      expect(() => {
        calculator.calculateElectricityBill({ monthlyUsage: -100 });
      }).toThrow('用电量不能为负数');

      expect(() => {
        calculator.calculateElectricityBill({ monthlyUsage: 'invalid' });
      }).toThrow('用电量必须是数字');
    });
  });

  describe('空调用电计算器', () => {
    test('应该正确计算空调用电成本', async () => {
      const params = {
        power: 1500,        // 功率1500W
        efficiency: 3.5,    // 能效比3.5
        hoursPerDay: 8,     // 每天使用8小时
        daysPerMonth: 30,   // 每月30天
        electricityRate: 0.5 // 电价0.5元/度
      };

      const result = await calculator.calculateAirConditioningCost(params);

      expect(result).toHaveProperty('monthlyUsage'); // 月用电量
      expect(result).toHaveProperty('monthlyCost');  // 月电费
      expect(result).toHaveProperty('dailyCost');    // 日电费
      expect(result.monthlyUsage).toBe(360); // 1.5kW * 8h * 30d = 360度
      expect(result.monthlyCost).toBe(180);  // 360度 * 0.5元 = 180元
      expect(result.dailyCost).toBe(6);      // 180元 / 30天 = 6元
    });

    test('应该考虑能效等级影响', () => {
      const params = {
        power: 2000,
        efficiency: 2.8,    // 较低能效比
        hoursPerDay: 10,
        daysPerMonth: 30,
        electricityRate: 0.6
      };

      const result = calculator.calculateAirConditioningCost(params);

      expect(result.monthlyUsage).toBe(600); // 2kW * 10h * 30d = 600度
      expect(result.monthlyCost).toBe(360);  // 600度 * 0.6元 = 360元
      expect(result.efficiencyRating).toBe('三级'); // 能效等级
    });
  });

  describe('油耗计算器', () => {
    test('应该正确计算百公里油耗', () => {
      const params = {
        fuelAdded: 50,      // 加油50升
        distanceTraveled: 600, // 行驶600公里
        fuelPrice: 7.5      // 油价7.5元/升
      };

      const result = calculator.calculateFuelConsumption(params);

      expect(result).toHaveProperty('fuelConsumption'); // 百公里油耗
      expect(result).toHaveProperty('costPer100km');    // 百公里油费
      expect(result).toHaveProperty('totalCost');       // 总油费
      expect(result.fuelConsumption).toBe(8.33);        // 50L / 600km * 100 = 8.33L/100km
      expect(result.costPer100km).toBe(62.5);           // 8.33L * 7.5元 = 62.5元
      expect(result.totalCost).toBe(375);               // 50L * 7.5元 = 375元
    });

    test('应该计算不同油品的费用', () => {
      const params = {
        fuelConsumption: 8,  // 百公里油耗8升
        distance: 1000,      // 行驶1000公里
        fuelType: '95',      // 95号汽油
        region: 'beijing'
      };

      const result = calculator.calculateFuelCost(params);

      expect(result).toHaveProperty('fuelNeeded');  // 所需油量
      expect(result).toHaveProperty('totalCost');   // 总费用
      expect(result).toHaveProperty('fuelPrice');   // 油价
      expect(result.fuelNeeded).toBe(80);           // 1000km / 100 * 8L = 80L
      expect(result.fuelPrice).toBe(7.8);           // 北京95号汽油价格
      expect(result.totalCost).toBe(624);           // 80L * 7.8元 = 624元
    });
  });

  describe('装修计算器', () => {
    test('应该正确计算装修面积', () => {
      const params = {
        buildingArea: 100,   // 建筑面积100平米
        roomHeight: 2.8,     // 房高2.8米
        windowArea: 15,      // 窗户面积15平米
        doorArea: 8          // 门面积8平米
      };

      const result = calculator.calculateRenovationArea(params);

      expect(result).toHaveProperty('floorArea');    // 地面面积
      expect(result).toHaveProperty('wallArea');     // 墙面面积
      expect(result).toHaveProperty('ceilingArea');  // 顶面面积
      expect(result.floorArea).toBe(100);
      expect(result.ceilingArea).toBe(100);
      // 墙面面积 = 周长 * 房高 - 门窗面积
      expect(result.wallArea).toBe(89); // 假设周长35米，35*2.8-15-8=89
    });

    test('应该正确计算材料用量', () => {
      const params = {
        floorArea: 80,       // 地面面积80平米
        materialType: 'tile', // 瓷砖
        tileSize: '800x800'   // 瓷砖规格
      };

      const result = calculator.calculateMaterialQuantity(params);

      expect(result).toHaveProperty('quantity');     // 材料数量
      expect(result).toHaveProperty('wastage');      // 损耗量
      expect(result).toHaveProperty('totalQuantity'); // 总需求量
      expect(result.quantity).toBe(125);             // 80平米 / 0.64平米/片 = 125片
      expect(result.wastage).toBe(4);                // 3%损耗 = 4片
      expect(result.totalQuantity).toBe(129);        // 125 + 4 = 129片
    });

    test('应该正确计算装修预算', () => {
      const params = {
        area: 100,           // 面积100平米
        renovationLevel: 'mid', // 中档装修
        includeAppliances: true  // 包含家电
      };

      const result = calculator.calculateRenovationBudget(params);

      expect(result).toHaveProperty('basicRenovation'); // 基础装修
      expect(result).toHaveProperty('mainMaterials');   // 主材费用
      expect(result).toHaveProperty('appliances');      // 家电费用
      expect(result).toHaveProperty('totalBudget');     // 总预算
      expect(result.basicRenovation).toBe(80000);       // 800元/平米
      expect(result.mainMaterials).toBe(120000);        // 1200元/平米
      expect(result.appliances).toBe(50000);            // 500元/平米
      expect(result.totalBudget).toBe(250000);          // 总计25万
    });
  });

  describe('健康计算器', () => {
    test('应该正确计算BMI', () => {
      const params = {
        weight: 70,  // 体重70公斤
        height: 175  // 身高175厘米
      };

      const result = calculator.calculateBMI(params);

      expect(result).toHaveProperty('bmi');
      expect(result).toHaveProperty('category');
      expect(result).toHaveProperty('healthyWeightRange');
      expect(result.bmi).toBe(22.86);
      expect(result.category).toBe('正常');
      expect(result.healthyWeightRange).toEqual({
        min: 56.7,
        max: 76.6
      });
    });

    test('应该正确计算基础代谢率', () => {
      const params = {
        gender: 'male',
        age: 30,
        weight: 70,
        height: 175
      };

      const result = calculator.calculateBMR(params);

      expect(result).toHaveProperty('bmr');
      expect(result).toHaveProperty('dailyCalories');
      expect(result.bmr).toBe(1707); // Harris-Benedict公式
      expect(result.dailyCalories).toEqual({
        sedentary: 2048,    // 久坐 BMR * 1.2
        light: 2347,        // 轻度活动 BMR * 1.375
        moderate: 2646,     // 中度活动 BMR * 1.55
        active: 2945,       // 重度活动 BMR * 1.725
        veryActive: 3244    // 极重度活动 BMR * 1.9
      });
    });

    test('应该估算体脂率', () => {
      const params = {
        gender: 'female',
        age: 25,
        bmi: 22
      };

      const result = calculator.estimateBodyFat(params);

      expect(result).toHaveProperty('bodyFatPercentage');
      expect(result).toHaveProperty('category');
      expect(result.bodyFatPercentage).toBe(25.2); // 基于BMI和年龄的估算
      expect(result.category).toBe('正常');
    });
  });

  describe('减肥计算器', () => {
    test('应该制定科学减肥方案', () => {
      const params = {
        currentWeight: 80,
        targetWeight: 70,
        height: 170,
        age: 30,
        gender: 'male',
        activityLevel: 'moderate',
        targetTimeWeeks: 20
      };

      const result = calculator.createWeightLossPlan(params);

      expect(result).toHaveProperty('weeklyWeightLoss');
      expect(result).toHaveProperty('dailyCalorieDeficit');
      expect(result).toHaveProperty('targetCalories');
      expect(result).toHaveProperty('nutritionPlan');
      expect(result).toHaveProperty('exercisePlan');
      expect(result).toHaveProperty('timeline');

      expect(result.weeklyWeightLoss).toBe(0.5); // 每周减重0.5公斤
      expect(result.dailyCalorieDeficit).toBe(385); // 每日热量缺口
      expect(result.targetCalories).toBe(2261); // 目标每日摄入热量
    });

    test('应该提供营养建议', () => {
      const params = {
        targetCalories: 2000,
        dietType: 'balanced'
      };

      const result = calculator.getNutritionRecommendations(params);

      expect(result).toHaveProperty('protein');
      expect(result).toHaveProperty('carbohydrates');
      expect(result).toHaveProperty('fat');
      expect(result).toHaveProperty('fiber');
      expect(result.protein).toEqual({
        grams: 150,
        calories: 600,
        percentage: 30
      });
      expect(result.carbohydrates).toEqual({
        grams: 225,
        calories: 900,
        percentage: 45
      });
      expect(result.fat).toEqual({
        grams: 56,
        calories: 500,
        percentage: 25
      });
    });

    test('应该提供运动建议', () => {
      const params = {
        currentWeight: 75,
        fitnessLevel: 'beginner',
        availableTime: 60, // 每天可用时间60分钟
        preferredExercise: 'mixed'
      };

      const result = calculator.getExerciseRecommendations(params);

      expect(result).toHaveProperty('weeklyPlan');
      expect(result).toHaveProperty('caloriesBurned');
      expect(result.weeklyPlan).toHaveLength(7);
      expect(result.weeklyPlan[0]).toEqual({
        day: 1,
        type: 'cardio',
        duration: 30,
        intensity: 'moderate',
        exercises: ['快走', '慢跑'],
        caloriesBurned: 240
      });
    });
  });

  describe('房屋面积计算器', () => {
    test('应该正确计算房屋各类面积', () => {
      const params = {
        buildingArea: 120,   // 建筑面积120平米
        poolArea: 20,        // 公摊面积20平米
        balconyArea: 10      // 阳台面积10平米
      };

      const result = calculator.calculateHouseArea(params);

      expect(result).toHaveProperty('usableArea');     // 使用面积
      expect(result).toHaveProperty('actualArea');     // 实际面积
      expect(result).toHaveProperty('efficiencyRatio'); // 得房率
      expect(result.usableArea).toBe(100);             // 120 - 20 = 100
      expect(result.actualArea).toBe(105);             // 100 + 10/2 = 105
      expect(result.efficiencyRatio).toBe(83.33);      // 100/120 = 83.33%
    });

    test('应该计算装修面积', () => {
      const params = {
        rooms: [
          { length: 4, width: 3, height: 2.8 },
          { length: 5, width: 4, height: 2.8 }
        ],
        windowArea: 12,
        doorArea: 6
      };

      const result = calculator.calculateRenovationArea(params);

      expect(result).toHaveProperty('totalFloorArea');
      expect(result).toHaveProperty('totalWallArea');
      expect(result).toHaveProperty('totalCeilingArea');
      expect(result.totalFloorArea).toBe(32);  // 4*3 + 5*4 = 32
      expect(result.totalCeilingArea).toBe(32);
      // 墙面面积计算较复杂，这里简化处理
      expect(result.totalWallArea).toBeGreaterThan(0);
    });
  });

  describe('教育费用计算器', () => {
    test('应该计算各阶段教育费用', () => {
      const params = {
        stages: ['kindergarten', 'primary', 'middle', 'high', 'university'],
        region: 'beijing',
        schoolType: 'public'
      };

      const result = calculator.calculateEducationCosts(params);

      expect(result).toHaveProperty('totalCost');
      expect(result).toHaveProperty('stageBreakdown');
      expect(result.stageBreakdown).toHaveLength(5);
      expect(result.stageBreakdown[0]).toEqual({
        stage: 'kindergarten',
        duration: 3,
        annualCost: 15000,
        totalCost: 45000
      });
      expect(result.totalCost).toBe(195000); // 各阶段费用总和
    });

    test('应该计算留学费用', () => {
      const params = {
        country: 'usa',
        degree: 'master',
        duration: 2,
        major: 'business'
      };

      const result = calculator.calculateStudyAbroadCosts(params);

      expect(result).toHaveProperty('tuitionFee');
      expect(result).toHaveProperty('livingCost');
      expect(result).toHaveProperty('totalCost');
      expect(result.tuitionFee).toBe(80000); // 年学费4万美元 * 2年 * 汇率
      expect(result.livingCost).toBe(60000); // 年生活费1.5万美元 * 2年 * 汇率
      expect(result.totalCost).toBe(140000);
    });
  });

  describe('婚庆费用计算器', () => {
    test('应该计算婚礼总费用', () => {
      const params = {
        guestCount: 200,     // 宾客数量
        venueType: 'hotel',  // 酒店婚礼
        weddingLevel: 'mid', // 中档婚礼
        region: 'shanghai'
      };

      const result = calculator.calculateWeddingCosts(params);

      expect(result).toHaveProperty('venueCost');      // 场地费用
      expect(result).toHaveProperty('cateringCost');   // 餐饮费用
      expect(result).toHaveProperty('photographyCost'); // 摄影费用
      expect(result).toHaveProperty('decorationCost'); // 装饰费用
      expect(result).toHaveProperty('totalCost');      // 总费用
      expect(result.venueCost).toBe(8000);
      expect(result.cateringCost).toBe(60000);         // 200人 * 300元/人
      expect(result.photographyCost).toBe(15000);
      expect(result.totalCost).toBeGreaterThan(80000);
    });

    test('应该计算彩礼参考', () => {
      const params = {
        region: 'jiangsu',
        cityTier: 2,
        familyIncome: 'middle'
      };

      const result = calculator.calculateBetrothalGifts(params);

      expect(result).toHaveProperty('suggestedAmount');
      expect(result).toHaveProperty('range');
      expect(result).toHaveProperty('customInfo');
      expect(result.suggestedAmount).toBe(100000);
      expect(result.range).toEqual({
        min: 80000,
        max: 150000
      });
    });
  });

  describe('养老规划计算器', () => {
    test('应该计算养老资金缺口', () => {
      const params = {
        currentAge: 30,
        retirementAge: 60,
        currentSalary: 10000,
        expectedRetirementIncome: 8000,
        inflationRate: 0.03,
        investmentReturn: 0.06
      };

      const result = calculator.calculateRetirementPlanning(params);

      expect(result).toHaveProperty('fundingGap');
      expect(result).toHaveProperty('monthlySavingsNeeded');
      expect(result).toHaveProperty('totalSavingsNeeded');
      expect(result).toHaveProperty('projectedPension');
      expect(result.fundingGap).toBeGreaterThan(0);
      expect(result.monthlySavingsNeeded).toBeGreaterThan(0);
    });

    test('应该计算商业养老保险需求', () => {
      const params = {
        targetMonthlyIncome: 5000,
        startAge: 35,
        retirementAge: 60,
        lifeExpectancy: 80
      };

      const result = calculator.calculateAnnuityInsurance(params);

      expect(result).toHaveProperty('totalPremiumNeeded');
      expect(result).toHaveProperty('annualPremium');
      expect(result).toHaveProperty('totalBenefit');
      expect(result.totalBenefit).toBe(1200000); // 5000 * 12 * 20年
      expect(result.annualPremium).toBeGreaterThan(0);
    });
  });

  describe('育儿费用计算器', () => {
    test('应该计算奶粉费用', () => {
      const params = {
        babyAge: 6,          // 6个月大
        weight: 8,           // 体重8公斤
        formulaType: 'stage2', // 二段奶粉
        brand: 'premium'     // 高端品牌
      };

      const result = calculator.calculateFormulaFeedingCost(params);

      expect(result).toHaveProperty('dailyAmount');    // 每日奶量
      expect(result).toHaveProperty('monthlyAmount');  // 每月奶量
      expect(result).toHaveProperty('monthlyCost');    // 每月费用
      expect(result.dailyAmount).toBe(960);            // 8kg * 120ml/kg = 960ml
      expect(result.monthlyAmount).toBe(28800);        // 960ml * 30天
      expect(result.monthlyCost).toBe(800);            // 约800元/月
    });

    test('应该计算尿布费用', () => {
      const params = {
        babyAge: 12,         // 12个月大
        diaperType: 'premium', // 高端尿布
        changesPerDay: 6     // 每天换6次
      };

      const result = calculator.calculateDiaperCost(params);

      expect(result).toHaveProperty('monthlyQuantity');
      expect(result).toHaveProperty('monthlyCost');
      expect(result.monthlyQuantity).toBe(180);        // 6次 * 30天
      expect(result.monthlyCost).toBe(540);            // 180片 * 3元/片
    });

    test('应该计算早教费用', () => {
      const params = {
        childAge: 24,        // 24个月大
        programType: 'comprehensive', // 综合早教
        frequency: 'twice_weekly',    // 每周两次
        region: 'beijing'
      };

      const result = calculator.calculateEarlyEducationCost(params);

      expect(result).toHaveProperty('monthlyFee');
      expect(result).toHaveProperty('annualFee');
      expect(result).toHaveProperty('materialFee');
      expect(result.monthlyFee).toBe(2000);
      expect(result.annualFee).toBe(24000);
      expect(result.materialFee).toBe(1000);
    });

    test('应该计算育儿总费用', () => {
      const params = {
        childAge: 36,        // 3岁
        includeEducation: true,
        includeMedical: true,
        includeClothing: true,
        region: 'shanghai'
      };

      const result = calculator.calculateTotalChildcareCost(params);

      expect(result).toHaveProperty('monthlyTotal');
      expect(result).toHaveProperty('annualTotal');
      expect(result).toHaveProperty('breakdown');
      expect(result.breakdown).toHaveProperty('food');
      expect(result.breakdown).toHaveProperty('education');
      expect(result.breakdown).toHaveProperty('medical');
      expect(result.breakdown).toHaveProperty('clothing');
      expect(result.monthlyTotal).toBeGreaterThan(3000);
    });
  });

  describe('宠物费用计算器', () => {
    test('应该计算宠物购买费用', () => {
      const params = {
        petType: 'dog',
        breed: 'golden_retriever',
        source: 'breeder'
      };

      const result = calculator.calculatePetPurchaseCost(params);

      expect(result).toHaveProperty('price');
      expect(result).toHaveProperty('priceRange');
      expect(result).toHaveProperty('factors');
      expect(result.price).toBe(3000);
      expect(result.priceRange).toEqual({
        min: 2000,
        max: 5000
      });
    });

    test('应该计算宠物日常费用', () => {
      const params = {
        petType: 'cat',
        weight: 4,           // 4公斤
        age: 2,              // 2岁
        foodQuality: 'premium' // 高端猫粮
      };

      const result = calculator.calculatePetDailyCost(params);

      expect(result).toHaveProperty('monthlyFood');
      expect(result).toHaveProperty('monthlyLitter');
      expect(result).toHaveProperty('monthlyToys');
      expect(result).toHaveProperty('monthlyTotal');
      expect(result.monthlyFood).toBe(300);
      expect(result.monthlyLitter).toBe(80);
      expect(result.monthlyToys).toBe(50);
      expect(result.monthlyTotal).toBe(430);
    });

    test('应该计算宠物医疗费用', () => {
      const params = {
        petType: 'dog',
        age: 1,
        includeVaccination: true,
        includeNeutering: true,
        region: 'beijing'
      };

      const result = calculator.calculatePetMedicalCost(params);

      expect(result).toHaveProperty('vaccination');
      expect(result).toHaveProperty('neutering');
      expect(result).toHaveProperty('annualCheckup');
      expect(result).toHaveProperty('firstYearTotal');
      expect(result.vaccination).toBe(800);
      expect(result.neutering).toBe(1500);
      expect(result.annualCheckup).toBe(300);
      expect(result.firstYearTotal).toBe(2600);
    });
  });

  describe('旅行费用计算器', () => {
    test('应该计算国内旅游费用', () => {
      const params = {
        destination: 'sanya',
        duration: 5,         // 5天
        travelers: 2,        // 2人
        travelStyle: 'comfort', // 舒适型
        season: 'peak'       // 旺季
      };

      const result = calculator.calculateDomesticTravelCost(params);

      expect(result).toHaveProperty('transportation');
      expect(result).toHaveProperty('accommodation');
      expect(result).toHaveProperty('meals');
      expect(result).toHaveProperty('attractions');
      expect(result).toHaveProperty('totalCost');
      expect(result.transportation).toBe(2000);
      expect(result.accommodation).toBe(2500);  // 500/晚 * 5晚
      expect(result.meals).toBe(1500);          // 150/人/天 * 2人 * 5天
      expect(result.totalCost).toBeGreaterThan(6000);
    });

    test('应该计算出境旅游费用', () => {
      const params = {
        destination: 'japan',
        duration: 7,
        travelers: 2,
        travelStyle: 'mid_range',
        includeVisa: true,
        includeInsurance: true
      };

      const result = calculator.calculateInternationalTravelCost(params);

      expect(result).toHaveProperty('visa');
      expect(result).toHaveProperty('insurance');
      expect(result).toHaveProperty('flights');
      expect(result).toHaveProperty('accommodation');
      expect(result).toHaveProperty('totalCost');
      expect(result.visa).toBe(600);            // 300/人 * 2人
      expect(result.insurance).toBe(200);       // 100/人 * 2人
      expect(result.flights).toBe(6000);        // 3000/人 * 2人
      expect(result.totalCost).toBeGreaterThan(15000);
    });

    test('应该计算自驾游费用', () => {
      const params = {
        distance: 2000,      // 总里程2000公里
        fuelConsumption: 8,  // 百公里油耗8升
        fuelPrice: 7.5,      // 油价7.5元/升
        tollFees: 800,       // 过路费800元
        duration: 10,        // 10天
        travelers: 4         // 4人
      };

      const result = calculator.calculateSelfDriveTravelCost(params);

      expect(result).toHaveProperty('fuelCost');
      expect(result).toHaveProperty('tollCost');
      expect(result).toHaveProperty('accommodation');
      expect(result).toHaveProperty('totalCost');
      expect(result.fuelCost).toBe(1200);       // 2000/100 * 8 * 7.5
      expect(result.tollCost).toBe(800);
      expect(result.accommodation).toBe(4000);  // 200/晚 * 2房间 * 10晚
    });
  });

  describe('环保节能计算器', () => {
    test('应该计算个人碳足迹', () => {
      const params = {
        electricity: 200,    // 月用电200度
        gas: 50,            // 月用气50立方米
        carMileage: 1000,   // 月行驶1000公里
        flights: 2,         // 年乘机2次
        diet: 'mixed'       // 混合饮食
      };

      const result = calculator.calculateCarbonFootprint(params);

      expect(result).toHaveProperty('monthlyEmissions');
      expect(result).toHaveProperty('annualEmissions');
      expect(result).toHaveProperty('breakdown');
      expect(result.breakdown).toHaveProperty('electricity');
      expect(result.breakdown).toHaveProperty('transportation');
      expect(result.breakdown).toHaveProperty('diet');
      expect(result.monthlyEmissions).toBeGreaterThan(0);
      expect(result.annualEmissions).toBeGreaterThan(0);
    });

    test('应该计算节能效果', () => {
      const params = {
        oldAppliance: 'incandescent_bulb',
        newAppliance: 'led_bulb',
        usage: 8,           // 每天使用8小时
        quantity: 10,       // 10个灯泡
        electricityRate: 0.6
      };

      const result = calculator.calculateEnergySavings(params);

      expect(result).toHaveProperty('energySaved');     // 节省电量
      expect(result).toHaveProperty('costSaved');       // 节省费用
      expect(result).toHaveProperty('co2Reduced');      // 减少碳排放
      expect(result).toHaveProperty('paybackPeriod');   // 回本周期
      expect(result.energySaved).toBeGreaterThan(0);
      expect(result.costSaved).toBeGreaterThan(0);
      expect(result.co2Reduced).toBeGreaterThan(0);
    });

    test('应该计算绿色出行效益', () => {
      const params = {
        currentTransport: 'car',
        alternativeTransport: 'public_transit',
        dailyDistance: 20,   // 每日通勤20公里
        workDays: 22        // 每月工作22天
      };

      const result = calculator.calculateGreenTransportBenefit(params);

      expect(result).toHaveProperty('costSavings');
      expect(result).toHaveProperty('co2Reduction');
      expect(result).toHaveProperty('healthBenefit');
      expect(result.costSavings).toBeGreaterThan(0);
      expect(result.co2Reduction).toBeGreaterThan(0);
    });
  });
});