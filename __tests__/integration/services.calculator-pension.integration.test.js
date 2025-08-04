const CalculatorPension = require('../../services/calculator-pension');
const ConfigManager = require('../../services/config-manager');

describe('CalculatorPension Integration Tests', () => {
  let calculator;
  let configManager;

  beforeEach(() => {
    configManager = ConfigManager;
    calculator = new CalculatorPension();
  });

  describe('与配置系统集成测试', () => {
    test('应该能够加载退休金计算配置', async () => {
      const config = await configManager.getConfig('pension_calculation');
      
      expect(config).toBeDefined();
      expect(config.national_standards).toBeDefined();
      expect(config.regional_parameters).toBeDefined();
    });

    test('应该使用配置文件中的地区参数', async () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        region: 'beijing'
      };

      const result = await calculator.calculateTotalPension(params);
      
      expect(result.regionalData).toBeDefined();
      expect(result.regionalData.socialAverageSalary).toBe(11518); // 从配置文件读取
    });

    test('应该使用配置文件中的计发月数表', async () => {
      const ages = [50, 55, 60, 65];
      const expectedMonths = [195, 170, 139, 101];

      for (let i = 0; i < ages.length; i++) {
        const params = {
          retirementAge: ages[i],
          personalAccountBalance: 200000,
          region: 'beijing'
        };

        const result = await calculator.calculatePersonalAccountPension(params);
        expect(result.calculationMonths).toBe(expectedMonths[i]);
      }
    });
  });

  describe('完整计算流程集成测试', () => {
    test('应该完成完整的退休金计算流程', async () => {
      const params = {
        currentAge: 35,
        retirementAge: 60,
        currentSalary: 10000,
        paymentYears: 25,
        paymentBaseType: 'average',
        salaryGrowthRate: 0.05,
        inflationRate: 0.025,
        region: 'shanghai'
      };

      const result = await calculator.calculateCompleteRetirementPlan(params);
      
      // 验证所有组件都正常工作
      expect(result.basicPension).toBeGreaterThan(0);
      expect(result.personalAccountPension).toBeGreaterThan(0);
      expect(result.totalPension).toBeGreaterThan(0);
      expect(result.predictions).toBeDefined();
      expect(result.recommendations).toBeDefined();
      expect(result.riskAnalysis).toBeDefined();
    });

    test('应该生成详细的计算报告', async () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        personalAccountBalance: 200000,
        region: 'beijing'
      };

      const result = await calculator.generateDetailedReport(params);
      
      expect(result.summary).toBeDefined();
      expect(result.calculations).toBeDefined();
      expect(result.breakdown).toBeDefined();
      expect(result.assumptions).toBeDefined();
      expect(result.recommendations).toBeDefined();
      expect(result.charts).toBeDefined();
    });
  });

  describe('多地区对比集成测试', () => {
    test('应该能够对比不同地区的退休金水平', async () => {
      const baseParams = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        personalAccountBalance: 200000
      };

      const regions = ['beijing', 'shanghai', 'guangzhou', 'shenzhen'];
      const results = [];

      for (const region of regions) {
        const params = { ...baseParams, region };
        const result = await calculator.calculateTotalPension(params);
        results.push({ region, result });
      }

      // 验证每个地区都有结果
      expect(results).toHaveLength(4);
      results.forEach(({ region, result }) => {
        expect(result.totalPension).toBeGreaterThan(0);
        expect(result.region).toBe(region);
      });

      // 上海和深圳的社会平均工资较高，退休金应该相对较高
      const shanghai = results.find(r => r.region === 'shanghai').result;
      const beijing = results.find(r => r.region === 'beijing').result;
      expect(shanghai.totalPension).toBeGreaterThan(beijing.totalPension);
    });
  });

  describe('历史数据和趋势分析集成测试', () => {
    test('应该能够分析历史数据趋势', async () => {
      const params = {
        currentAge: 30,
        retirementAge: 60,
        currentSalary: 8000,
        region: 'beijing'
      };

      const result = await calculator.analyzeHistoricalTrends(params);
      
      expect(result.historicalData).toBeDefined();
      expect(result.trends).toBeDefined();
      expect(result.projections).toBeDefined();
    });

    test('应该提供基于历史数据的风险评估', async () => {
      const params = {
        currentAge: 40,
        retirementAge: 60,
        currentSalary: 12000,
        paymentYears: 20,
        region: 'shanghai'
      };

      const result = await calculator.assessRetirementRisks(params);
      
      expect(result.riskFactors).toBeDefined();
      expect(result.riskLevel).toBeDefined();
      expect(result.mitigation).toBeDefined();
      expect(result.recommendations).toBeDefined();
    });
  });

  describe('性能和缓存集成测试', () => {
    test('重复计算应该使用缓存提高性能', async () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        personalAccountBalance: 200000,
        region: 'beijing'
      };

      const startTime1 = Date.now();
      const result1 = await calculator.calculateTotalPension(params);
      const duration1 = Date.now() - startTime1;

      const startTime2 = Date.now();
      const result2 = await calculator.calculateTotalPension(params);
      const duration2 = Date.now() - startTime2;

      // 第二次计算应该更快（使用缓存）
      expect(duration2).toBeLessThan(duration1);
      expect(result1.totalPension).toBe(result2.totalPension);
    });

    test('大批量计算应该在合理时间内完成', async () => {
      const batchParams = [];
      for (let i = 0; i < 100; i++) {
        batchParams.push({
          retirementAge: 60,
          paymentYears: 20 + (i % 20),
          averageIndexedSalary: 5000 + (i * 100),
          socialAverageSalary: 10000,
          personalAccountBalance: 100000 + (i * 1000),
          region: ['beijing', 'shanghai', 'guangzhou', 'shenzhen'][i % 4]
        });
      }

      const startTime = Date.now();
      const results = await calculator.batchCalculate(batchParams);
      const duration = Date.now() - startTime;

      expect(results).toHaveLength(100);
      expect(duration).toBeLessThan(5000); // 应该在5秒内完成
      
      results.forEach(result => {
        expect(result.totalPension).toBeGreaterThan(0);
      });
    });
  });

  describe('错误处理和恢复集成测试', () => {
    test('配置文件缺失时应该使用默认值', async () => {
      // 模拟配置文件缺失
      jest.spyOn(configManager, 'getConfig').mockRejectedValue(new Error('Config not found'));

      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        personalAccountBalance: 200000,
        region: 'beijing'
      };

      const result = await calculator.calculateTotalPension(params);
      
      expect(result.totalPension).toBeGreaterThan(0);
      expect(result.warnings).toContain('使用默认配置');
    });

    test('网络错误时应该使用本地缓存', async () => {
      // 模拟网络错误
      jest.spyOn(configManager, 'updateConfig').mockRejectedValue(new Error('Network error'));

      const params = {
        retirementAge: 60,
        paymentYears: 30,
        region: 'beijing'
      };

      const result = await calculator.calculateTotalPension(params);
      
      expect(result.totalPension).toBeGreaterThan(0);
      expect(result.dataSource).toBe('cache');
    });
  });
});