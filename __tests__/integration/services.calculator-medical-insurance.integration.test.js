/**
 * 医疗保险报销计算器集成测试
 * 测试与配置文件和其他服务的集成
 */

const MedicalInsuranceCalculator = require('../../services/calculator-medical-insurance');
const configManager = require('../../services/config-manager');

describe('医疗保险报销计算器集成测试', () => {
  let calculator;

  beforeEach(() => {
    calculator = new MedicalInsuranceCalculator();
  });

  describe('配置文件集成测试', () => {
    test('应该正确加载北京医保配置', async () => {
      const config = await configManager.getConfig('insurance/medical_insurance/beijing/employee_medical.json');
      
      expect(config).toBeDefined();
      expect(config.outpatient).toBeDefined();
      expect(config.inpatient).toBeDefined();
      expect(config.outpatient.deductible).toBe(1800);
      expect(config.inpatient.deductible.tertiary).toBe(1300);
    });

    test('应该正确加载上海医保配置', async () => {
      const config = await configManager.getConfig('insurance/medical_insurance/shanghai/employee_medical.json');
      
      expect(config).toBeDefined();
      expect(config.outpatient.deductible).toBeDefined();
      expect(config.inpatient.deductible).toBeDefined();
    });

    test('应该正确加载药品目录配置', async () => {
      const config = await configManager.getConfig('insurance/medical_insurance/beijing/drug_catalog.json');
      
      expect(config).toBeDefined();
      expect(config.categoryA).toBeDefined();
      expect(config.categoryB).toBeDefined();
      expect(config.categoryC).toBeDefined();
      expect(config.categoryB.personalPaymentRate).toBe(0.1);
    });

    test('应该正确加载大病保险配置', async () => {
      const config = await configManager.getConfig('insurance/medical_insurance/beijing/catastrophic_insurance.json');
      
      expect(config).toBeDefined();
      expect(config.deductible).toBe(20000);
      expect(config.reimbursementRates).toBeDefined();
    });
  });

  describe('完整计算流程集成测试', () => {
    test('应该完整计算职工医保门诊报销', async () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 5000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        drugCategories: [
          { type: 'A', amount: 2000 },
          { type: 'B', amount: 2000 },
          { type: 'C', amount: 1000 }
        ]
      };

      const result = await calculator.calculateReimbursementWithConfig(params);

      expect(result).toBeDefined();
      expect(result.totalCost).toBe(5000);
      expect(result.reimbursementAmount).toBeGreaterThan(0);
      expect(result.personalPayment).toBeGreaterThan(0);
      expect(result.drugReimbursement).toBeDefined();
      expect(result.details).toBeDefined();
    });

    test('应该完整计算职工医保住院报销', async () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 50000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        yearlyPersonalPayment: 15000
      };

      const result = await calculator.calculateReimbursementWithConfig(params);

      expect(result).toBeDefined();
      expect(result.basicReimbursement).toBeDefined();
      expect(result.catastrophicInsurance).toBeDefined();
      expect(result.totalReimbursement).toBeGreaterThanOrEqual(result.basicReimbursement.reimbursementAmount);
    });

    test('应该完整计算居民医保报销', async () => {
      const params = {
        insuranceType: 'resident',
        treatmentType: 'inpatient',
        totalCost: 20000,
        region: 'beijing',
        hospitalLevel: 'secondary'
      };

      const result = await calculator.calculateReimbursementWithConfig(params);

      expect(result).toBeDefined();
      expect(result.insuranceType).toBe('resident');
      expect(result.reimbursementRate).toBeLessThan(0.8); // 居民医保报销比例较低
    });

    test('应该完整计算异地就医报销', async () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 30000,
        region: 'beijing',
        treatmentRegion: 'shanghai',
        hospitalLevel: 'tertiary',
        isRegistered: true
      };

      const result = await calculator.calculateReimbursementWithConfig(params);

      expect(result).toBeDefined();
      expect(result.remoteReimbursement).toBeDefined();
      expect(result.remoteReimbursement.isRegistered).toBe(true);
      expect(result.remoteReimbursement.reimbursementAmount).toBeLessThan(
        result.basicReimbursement.reimbursementAmount
      );
    });
  });

  describe('多地区政策集成测试', () => {
    test('应该正确处理不同地区的政策差异', async () => {
      const beijingParams = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      const shanghaiParams = {
        ...beijingParams,
        region: 'shanghai'
      };

      const beijingResult = await calculator.calculateReimbursementWithConfig(beijingParams);
      const shanghaiResult = await calculator.calculateReimbursementWithConfig(shanghaiParams);

      expect(beijingResult.region).toBe('beijing');
      expect(shanghaiResult.region).toBe('shanghai');
      
      // 不同地区的起付线和报销比例可能不同
      expect(beijingResult.deductible).toBeDefined();
      expect(shanghaiResult.deductible).toBeDefined();
    });
  });

  describe('错误处理集成测试', () => {
    test('应该处理配置文件不存在的情况', async () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'nonexistent',
        hospitalLevel: 'tertiary'
      };

      await expect(calculator.calculateReimbursementWithConfig(params))
        .rejects.toThrow('不支持的地区');
    });

    test('应该处理配置文件格式错误的情况', async () => {
      // 模拟配置文件格式错误
      jest.spyOn(configManager, 'getConfig').mockRejectedValue(new Error('配置文件格式错误'));

      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      await expect(calculator.calculateReimbursementWithConfig(params))
        .rejects.toThrow('配置文件格式错误');
    });
  });

  describe('性能测试', () => {
    test('应该在合理时间内完成计算', async () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 100000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        drugCategories: [
          { type: 'A', amount: 30000 },
          { type: 'B', amount: 40000 },
          { type: 'C', amount: 30000 }
        ]
      };

      const startTime = Date.now();
      const result = await calculator.calculateReimbursementWithConfig(params);
      const endTime = Date.now();

      expect(result).toBeDefined();
      expect(endTime - startTime).toBeLessThan(1000); // 应在1秒内完成
    });

    test('应该正确处理批量计算', async () => {
      const paramsList = [
        {
          insuranceType: 'employee',
          treatmentType: 'outpatient',
          totalCost: 2000,
          region: 'beijing',
          hospitalLevel: 'tertiary'
        },
        {
          insuranceType: 'employee',
          treatmentType: 'inpatient',
          totalCost: 20000,
          region: 'shanghai',
          hospitalLevel: 'secondary'
        },
        {
          insuranceType: 'resident',
          treatmentType: 'outpatient',
          totalCost: 1500,
          region: 'guangzhou',
          hospitalLevel: 'primary'
        }
      ];

      const results = await Promise.all(
        paramsList.map(params => calculator.calculateReimbursementWithConfig(params))
      );

      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result).toBeDefined();
        expect(result.reimbursementAmount).toBeGreaterThanOrEqual(0);
        expect(result.personalPayment).toBeGreaterThan(0);
      });
    });
  });

  describe('数据一致性测试', () => {
    test('报销金额和个人支付金额之和应等于总费用', async () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 25000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      const result = await calculator.calculateReimbursementWithConfig(params);

      expect(result.totalReimbursement + result.totalPersonalPayment).toBe(25000);
    });

    test('各项费用明细之和应等于总费用', async () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 5000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        drugCategories: [
          { type: 'A', amount: 2000 },
          { type: 'B', amount: 2000 },
          { type: 'C', amount: 1000 }
        ]
      };

      const result = await calculator.calculateReimbursementWithConfig(params);

      const totalDrugCost = result.drugReimbursement.categoryA.amount +
                           result.drugReimbursement.categoryB.amount +
                           result.drugReimbursement.categoryC.amount;

      expect(totalDrugCost).toBe(5000);
    });
  });
});