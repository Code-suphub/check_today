const LifestyleCalculator = require('../../services/calculator-lifestyle');

// Mock配置管理器
jest.mock('../../services/config-manager', () => {
  // 直接导入配置文件数据
  const electricityConfig = require('../../config/lifestyle/electricity.json');
  const healthConfig = require('../../config/lifestyle/health.json');
  const renovationConfig = require('../../config/lifestyle/renovation.json');
  const educationConfig = require('../../config/lifestyle/education.json');
  
  return {
    cache: new Map(),
    
    async getConfig(configId) {
      // 根据配置ID返回相应的配置
      switch (configId) {
        case 'lifestyle/electricity':
          return { data: electricityConfig };
        case 'lifestyle/health':
          return { data: healthConfig };
        case 'lifestyle/renovation':
          return { data: renovationConfig };
        case 'lifestyle/education':
          return { data: educationConfig };
        default:
          throw new Error(`未知配置ID: ${configId}`);
      }
    }
  };
});

describe('CalculatorLifestyle - 生活实用计算器', () => {
  let calculator;

  beforeEach(async () => {
    calculator = new LifestyleCalculator();
    // 确保配置被初始化
    await calculator.initialize();
    
    // 调试信息：检查配置是否正确加载
    console.log('电费配置:', calculator.electricityConfig ? '已加载' : '未加载');
    console.log('健康配置:', calculator.healthConfig ? '已加载' : '未加载');
    console.log('装修配置:', calculator.renovationConfig ? '已加载' : '未加载');
    console.log('教育配置:', calculator.educationConfig ? '已加载' : '未加载');
  });

  describe('电费计算器', () => {
    test('应该正确计算居民阶梯电价', async () => {
      const params = {
        monthlyUsage: 300,
        region: 'beijing',
        userType: 'residential',
        priceType: 'tiered'
      };

      const result = await calculator.calculateElectricityBill(params);

      expect(result).toBeDefined();
      expect(result.totalBill).toBeGreaterThan(0);
      expect(result.details).toBeDefined();
      expect(result.details.length).toBeGreaterThan(0);
      expect(result.details[0].tier).toBe(1);
    });

    test('应该正确计算峰谷电价', async () => {
      const params = {
        monthlyUsage: 300,
        peakUsage: 200,
        valleyUsage: 100,
        region: 'shanghai',
        userType: 'residential',
        priceType: 'peak_valley'
      };

      const result = await calculator.calculateElectricityBill(params);

      expect(result).toBeDefined();
      expect(result.totalBill).toBeGreaterThan(0);
      expect(result.peakBill).toBeGreaterThan(0);
      expect(result.valleyBill).toBeGreaterThan(0);
    });

    test('应该处理无效输入', async () => {
      const params = {
        monthlyUsage: -100,
        region: 'beijing',
        userType: 'residential',
        priceType: 'tiered'
      };

      // 由于验证是同步的，我们需要使用同步的错误测试
      expect(() => {
        calculator.validateElectricityParams(params);
      }).toThrow('用电量不能为负数');
    });
  });

  describe('空调用电计算器', () => {
    test('应该正确计算空调费用', async () => {
      const params = {
        power: 1.5, // 空调功率（千瓦）
        hoursPerDay: 8, // 每天使用小时数
        daysPerMonth: 30, // 每月使用天数
        electricityRate: 0.5 // 电价（元/度）
      };
      
      const result = await calculator.calculateAirConditioningCost(params);
      
      expect(result).toBeDefined();
      expect(result.monthlyUsage).toBeGreaterThan(0);
      expect(result.monthlyCost).toBeGreaterThan(0);
      expect(result.yearlyCost).toBeGreaterThan(0);
      expect(result.dailyCost).toBeGreaterThan(0);
      expect(result.hourlyCost).toBeGreaterThan(0);
    });

    test('应该根据使用时间调整计算', async () => {
      const params = {
        power: 2.0,
        hoursPerDay: 12,
        daysPerMonth: 25,
        electricityRate: 0.6
      };
      
      const result = await calculator.calculateAirConditioningCost(params);
      
      expect(result).toBeDefined();
      expect(result.monthlyUsage).toBe(600); // 2.0 * 12 * 25
      expect(result.monthlyCost).toBe(360); // 600 * 0.6
    });
  });

  describe('油耗计算器', () => {
    test('应该正确计算百公里油耗', async () => {
      const params = {
        fuelConsumed: 50, // 升
        distance: 500, // 公里
        fuelPrice: 7.5 // 元/升
      };

      const result = await calculator.calculateFuelConsumption(params);

      expect(result).toBeDefined();
      expect(result.consumptionPer100km).toBe(10); // 50升/500公里*100
      expect(result.costPer100km).toBeGreaterThan(0);
      expect(result.efficiencyRating).toBeDefined();
    });

    test('应该计算油费', async () => {
      const params = {
        fuelConsumed: 50,
        distance: 500,
        fuelPrice: 7.5
      };

      const result = await calculator.calculateFuelCost(params);

      expect(result).toBeDefined();
      expect(result.totalCost).toBe(375); // 50 * 7.5
      expect(result.costPerKm).toBe(0.75); // 375 / 500
    });
  });

  describe('装修计算器', () => {
    test('应该正确计算材料用量', async () => {
      const params = {
        floorArea: 100, // 地板面积
        tileSize: 0.6, // 瓷砖尺寸（米）
        materialConfig: {
          wastage: 0.05, // 损耗率
          price: 80 // 每平方米价格
        }
      };

      const result = await calculator.calculateMaterialQuantity(params);

      expect(result).toBeDefined();
      expect(result.tileQuantity).toBeGreaterThan(0);
      expect(result.totalCost).toBeGreaterThan(0);
      expect(result.wastage).toBeGreaterThan(0);
    });

    test('应该计算装修预算', async () => {
      const params = {
        area: 120, // 面积（平方米）
        style: 'modern',
        quality: 'high'
      };

      const result = await calculator.calculateRenovationBudget(params);

      expect(result).toBeDefined();
      expect(result.totalBudget).toBeGreaterThan(0);
      expect(result.materialsCost).toBeGreaterThan(0);
      expect(result.laborCost).toBeGreaterThan(0);
    });
  });

  describe('健康计算器', () => {
    test('应该正确计算BMI', async () => {
      const result = await calculator.calculateBMI({
        weight: 70,
        height: 175,
        age: 30,
        gender: 'male'
      });

      expect(result).toBeDefined();
      expect(result.bmi).toBeCloseTo(22.86, 2); // 70 / (1.75^2)
      expect(result.category).toBeDefined();
      expect(result.healthRisk).toBeDefined();
    });

    test('应该计算基础代谢率', async () => {
      const result = await calculator.calculateBMR({
        weight: 70,
        height: 175,
        age: 30,
        gender: 'male',
        activityLevel: 'moderate'
      });

      expect(result).toBeDefined();
      expect(result.bmr).toBeGreaterThan(0);
      expect(result.dailyCalories).toBeDefined();
    });

    test('应该计算体脂率', async () => {
      const result = await calculator.calculateBodyFatPercentage({
        weight: 70,
        height: 175,
        waist: 80,
        hip: 95,
        gender: 'male',
        age: 30
      });

      expect(result).toBeDefined();
      expect(result.bodyFatPercentage).toBeGreaterThan(0);
      expect(result.category).toBeDefined();
    });
  });

  describe('减肥计算器', () => {
    test('应该生成科学减肥方案', async () => {
      const result = await calculator.calculateWeightLossPlan({
        currentWeight: 80,
        targetWeight: 70,
        height: 175,
        age: 30,
        gender: 'male',
        activityLevel: 'moderate',
        weeklyGoal: 0.5
      });

      expect(result).toBeDefined();
      expect(result.estimatedWeeks).toBeGreaterThan(0);
      expect(result.dailyCalories).toBeDefined();
    });

    test('应该计算热量需求', async () => {
      const result = await calculator.calculateCalorieNeeds({
        weight: 70,
        height: 175,
        age: 30,
        gender: 'male',
        activityLevel: 'moderate',
        goal: 'weight_loss'
      });

      expect(result).toBeDefined();
      expect(result.bmr).toBeGreaterThan(0);
      expect(result.adjusted).toBeGreaterThan(0);
    });
  });

  describe('房屋面积计算器', () => {
    test('应该正确计算建筑面积', async () => {
      const result = await calculator.calculateHouseArea({
        buildingArea: 100,
        sharedArea: 20
      });

      expect(result).toBeDefined();
      expect(result.actualArea).toBe(80);
      expect(result.sharedRatio).toBe(20);
    });

    test('应该计算公摊面积', async () => {
      const result = await calculator.calculateSharedArea({
        buildingArea: 100,
        sharedArea: 20
      });

      expect(result).toBeDefined();
      expect(result.actualArea).toBe(80);
      expect(result.sharedRatio).toBe(20);
    });
  });

  describe('教育费用计算器', () => {
    test('应该计算教育总费用', async () => {
      const result = await calculator.calculateEducationCost({
        stage: 'primary',
        type: 'public',
        years: 6,
        includeExtras: true
      });

      expect(result).toBeDefined();
      expect(result.totalCost).toBeGreaterThan(0);
      expect(result.monthlyAverage).toBeGreaterThan(0);
    });
  });

  describe('婚庆费用计算器', () => {
    test('应该计算婚庆总费用', async () => {
      const result = await calculator.calculateWeddingCost({
        level: 'standard',
        guestCount: 100,
        includeHoneymoon: true
      });

      expect(result).toBeDefined();
      expect(result.totalCost).toBeGreaterThan(0);
      expect(result.recommendations).toBeDefined();
    });
  });

  describe('养老规划计算器', () => {
    test('应该计算养老资金需求', async () => {
      const result = await calculator.calculateRetirementNeeds({
        currentAge: 30,
        retirementAge: 60,
        lifeExpectancy: 85,
        monthlyExpense: 5000,
        inflationRate: 0.03
      });

      expect(result).toBeDefined();
      expect(result.presentValue).toBeGreaterThan(0);
      expect(result.monthlySavings).toBeGreaterThan(0);
    });
  });

  describe('育儿费用计算器', () => {
    test('应该计算育儿总费用', async () => {
      const result = await calculator.calculateChildcareCost({
        childAge: 10,
        educationType: 'public',
        includeExtras: true
      });

      expect(result).toBeDefined();
      expect(result.totalCost).toBeGreaterThan(0);
      expect(result.monthlyAverage).toBeGreaterThan(0);
    });
  });

  describe('宠物费用计算器', () => {
    test('应该计算宠物年度费用', async () => {
      const result = await calculator.calculatePetCost({
        petType: 'dog',
        size: 'medium',
        includeMedical: true
      });

      expect(result).toBeDefined();
      expect(result.annualCost).toBeGreaterThan(0);
      expect(result.totalAnnualCost).toBeGreaterThan(0);
    });
  });

  describe('旅行费用计算器', () => {
    test('应该计算旅行总费用', async () => {
      const result = await calculator.calculateTravelCost({
        destination: '北京',
        duration: 7,
        personCount: 2,
        accommodationLevel: 'standard'
      });

      expect(result).toBeDefined();
      expect(result.totalCost).toBeGreaterThan(0);
      expect(result.recommendations).toBeDefined();
    });
  });

  describe('环保节能计算器', () => {
    test('应该计算节能效果', async () => {
      const result = await calculator.calculateEnergySaving({
        applianceType: '空调',
        oldPower: 2000,
        newPower: 1500,
        dailyUsage: 8,
        electricityPrice: 0.6
      });

      expect(result).toBeDefined();
      expect(result.annualSaving).toBeGreaterThan(0);
      expect(result.annualCostSaving).toBeGreaterThan(0);
    });
  });
}); 