/**
 * 医疗保险报销计算器单元测试
 * 测试各种医保报销场景的计算逻辑
 */

const MedicalInsuranceCalculator = require('../../services/calculator-medical-insurance');

describe('医疗保险报销计算器', () => {
  let calculator;

  beforeEach(() => {
    calculator = new MedicalInsuranceCalculator();
  });

  describe('职工医保门诊报销测试', () => {
    test('应该正确计算门诊报销金额 - 未达到起付线', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 1500,
        region: 'beijing'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.reimbursementAmount).toBe(0);
      expect(result.personalPayment).toBe(1500);
      expect(result.deductible).toBe(1800);
      expect(result.reimbursementRate).toBe(0);
      expect(result.details.belowDeductible).toBe(true);
    });

    test('应该正确计算门诊报销金额 - 超过起付线', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.deductible).toBe(1800);
      expect(result.reimbursableAmount).toBe(1200); // 3000 - 1800
      expect(result.reimbursementRate).toBe(0.7); // 三级医院70%
      expect(result.reimbursementAmount).toBe(840); // 1200 * 0.7
      expect(result.personalPayment).toBe(2160); // 3000 - 840
    });

    test('应该正确计算门诊报销金额 - 不同医院级别', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'beijing',
        hospitalLevel: 'secondary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.reimbursementRate).toBe(0.8); // 二级医院80%
      expect(result.reimbursementAmount).toBe(960); // 1200 * 0.8
      expect(result.personalPayment).toBe(2040); // 3000 - 960
    });

    test('应该正确计算门诊报销金额 - 一级医院', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'beijing',
        hospitalLevel: 'primary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.reimbursementRate).toBe(0.9); // 一级医院90%
      expect(result.reimbursementAmount).toBe(1080); // 1200 * 0.9
      expect(result.personalPayment).toBe(1920); // 3000 - 1080
    });

    test('应该正确处理年度累计门诊费用', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 2000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        yearlyAccumulated: 1500 // 已累计1500元
      };

      const result = calculator.calculateReimbursement(params);

      // 累计3500元，超过起付线1800元，可报销1700元
      expect(result.yearlyReimbursableAmount).toBe(1700);
      expect(result.currentReimbursableAmount).toBe(1700); // 当次全部可报销
      expect(result.reimbursementAmount).toBe(1190); // 1700 * 0.7
    });

    test('应该正确处理门诊年度最高支付限额', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 50000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        yearlyReimbursed: 18000 // 已报销18000元
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.maxPaymentLimit).toBe(20000); // 北京门诊年度最高2万
      expect(result.remainingLimit).toBe(2000); // 剩余额度2000元
      expect(result.reimbursementAmount).toBeLessThanOrEqual(2000);
    });
  });

  describe('职工医保住院报销测试', () => {
    test('应该正确计算住院报销金额 - 三级医院', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 20000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.deductible).toBe(1300); // 三级医院起付线1300元
      expect(result.reimbursableAmount).toBe(18700); // 20000 - 1300
      expect(result.reimbursementRate).toBe(0.85); // 三级医院85%
      expect(result.reimbursementAmount).toBe(15895); // 18700 * 0.85
      expect(result.personalPayment).toBe(4105); // 20000 - 15895
    });

    test('应该正确计算住院报销金额 - 二级医院', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 15000,
        region: 'beijing',
        hospitalLevel: 'secondary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.deductible).toBe(800); // 二级医院起付线800元
      expect(result.reimbursableAmount).toBe(14200); // 15000 - 800
      expect(result.reimbursementRate).toBe(0.87); // 二级医院87%
      expect(result.reimbursementAmount).toBe(12354); // 14200 * 0.87
    });

    test('应该正确计算住院报销金额 - 一级医院', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 10000,
        region: 'beijing',
        hospitalLevel: 'primary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.deductible).toBe(500); // 一级医院起付线500元
      expect(result.reimbursableAmount).toBe(9500); // 10000 - 500
      expect(result.reimbursementRate).toBe(0.9); // 一级医院90%
      expect(result.reimbursementAmount).toBe(8550); // 9500 * 0.9
    });

    test('应该正确处理住院分段报销', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 100000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      const result = calculator.calculateReimbursement(params);

      // 分段报销：起付线以上到3万85%，3万到4万90%，4万到10万95%，10万以上97%
      expect(result.segmentedReimbursement).toBeDefined();
      expect(result.segmentedReimbursement.length).toBeGreaterThan(1);
      expect(result.reimbursementAmount).toBeGreaterThan(80000);
    });
  });

  describe('居民医保报销测试', () => {
    test('应该正确计算居民医保门诊报销', () => {
      const params = {
        insuranceType: 'resident',
        treatmentType: 'outpatient',
        totalCost: 2000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.deductible).toBe(100); // 居民医保门诊起付线较低
      expect(result.reimbursementRate).toBe(0.5); // 居民医保报销比例较低
      expect(result.reimbursementAmount).toBe(950); // (2000-100) * 0.5
    });

    test('应该正确计算居民医保住院报销', () => {
      const params = {
        insuranceType: 'resident',
        treatmentType: 'inpatient',
        totalCost: 15000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.deductible).toBe(800); // 居民医保住院起付线
      expect(result.reimbursementRate).toBe(0.7); // 居民医保住院报销比例
      expect(result.reimbursementAmount).toBe(9940); // (15000-800) * 0.7
    });
  });

  describe('药品目录报销测试', () => {
    test('应该正确计算甲类药品报销', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        drugCategories: [
          { type: 'A', amount: 2000 }, // 甲类药品2000元
          { type: 'B', amount: 1000 }  // 乙类药品1000元
        ]
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.drugReimbursement).toBeDefined();
      expect(result.drugReimbursement.categoryA.personalPaymentRate).toBe(0); // 甲类药品个人不先付
      expect(result.drugReimbursement.categoryB.personalPaymentRate).toBe(0.1); // 乙类药品个人先付10%
    });

    test('应该正确计算乙类药品报销', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 2000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        drugCategories: [
          { type: 'B', amount: 2000 } // 全部为乙类药品
        ]
      };

      const result = calculator.calculateReimbursement(params);

      const categoryBReimbursement = result.drugReimbursement.categoryB;
      expect(categoryBReimbursement.personalPaymentFirst).toBe(200); // 2000 * 10%
      expect(categoryBReimbursement.reimbursableAmount).toBe(1800); // 2000 - 200
    });

    test('应该正确处理丙类药品', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        drugCategories: [
          { type: 'A', amount: 1000 }, // 甲类药品
          { type: 'B', amount: 1000 }, // 乙类药品
          { type: 'C', amount: 1000 }  // 丙类药品
        ]
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.drugReimbursement.categoryC.reimbursable).toBe(false);
      expect(result.drugReimbursement.categoryC.personalPayment).toBe(1000); // 丙类药品全部自费
    });
  });

  describe('大病保险报销测试', () => {
    test('应该正确计算大病保险报销', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 50000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        yearlyPersonalPayment: 25000 // 年度个人支付已达2.5万
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.catastrophicInsurance).toBeDefined();
      expect(result.catastrophicInsurance.deductible).toBe(20000); // 大病保险起付线2万
      expect(result.catastrophicInsurance.reimbursableAmount).toBe(5000); // 25000 - 20000
      expect(result.catastrophicInsurance.reimbursementRate).toBe(0.6); // 大病保险报销60%
      expect(result.catastrophicInsurance.reimbursementAmount).toBe(3000); // 5000 * 0.6
    });

    test('应该正确处理大病保险分段报销', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 100000,
        region: 'beijing',
        hospitalLevel: 'tertiary',
        yearlyPersonalPayment: 80000 // 年度个人支付8万
      };

      const result = calculator.calculateReimbursement(params);

      const catastrophic = result.catastrophicInsurance;
      expect(catastrophic.segmentedReimbursement).toBeDefined();
      // 2-5万60%，5-10万70%，10万以上80%
      expect(catastrophic.totalReimbursement).toBeGreaterThan(30000);
    });
  });

  describe('异地就医报销测试', () => {
    test('应该正确计算异地就医报销 - 已备案', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 20000,
        region: 'beijing',
        treatmentRegion: 'shanghai',
        hospitalLevel: 'tertiary',
        isRegistered: true // 已备案
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.remoteReimbursement).toBeDefined();
      expect(result.remoteReimbursement.isRegistered).toBe(true);
      expect(result.remoteReimbursement.reimbursementRate).toBe(0.8); // 异地就医报销比例降低5%
      expect(result.remoteReimbursement.reimbursementAmount).toBeLessThan(
        result.reimbursementAmount * 1.1
      );
    });

    test('应该正确计算异地就医报销 - 未备案', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 20000,
        region: 'beijing',
        treatmentRegion: 'shanghai',
        hospitalLevel: 'tertiary',
        isRegistered: false // 未备案
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.remoteReimbursement.isRegistered).toBe(false);
      expect(result.remoteReimbursement.reimbursementRate).toBe(0.7); // 未备案报销比例再降低10%
      expect(result.remoteReimbursement.penalty).toBeGreaterThan(0);
    });

    test('应该正确处理急诊异地就医', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'emergency',
        totalCost: 15000,
        region: 'beijing',
        treatmentRegion: 'shanghai',
        hospitalLevel: 'tertiary',
        isRegistered: false,
        isEmergency: true
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.remoteReimbursement.emergencyTreatment).toBe(true);
      expect(result.remoteReimbursement.reimbursementRate).toBeGreaterThan(0.7); // 急诊不降低报销比例
    });
  });

  describe('参数验证测试', () => {
    test('应该验证必需参数', () => {
      expect(() => {
        calculator.calculateReimbursement({});
      }).toThrow('缺少必需参数');
    });

    test('应该验证费用金额', () => {
      expect(() => {
        calculator.calculateReimbursement({
          insuranceType: 'employee',
          treatmentType: 'outpatient',
          totalCost: -1000,
          region: 'beijing'
        });
      }).toThrow('费用金额必须大于0');
    });

    test('应该验证保险类型', () => {
      expect(() => {
        calculator.calculateReimbursement({
          insuranceType: 'invalid',
          treatmentType: 'outpatient',
          totalCost: 1000,
          region: 'beijing'
        });
      }).toThrow('无效的保险类型');
    });

    test('应该验证就医类型', () => {
      expect(() => {
        calculator.calculateReimbursement({
          insuranceType: 'employee',
          treatmentType: 'invalid',
          totalCost: 1000,
          region: 'beijing'
        });
      }).toThrow('无效的就医类型');
    });
  });

  describe('边界情况测试', () => {
    test('应该处理零费用', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 0,
        region: 'beijing'
      };

      expect(() => {
        calculator.calculateReimbursement(params);
      }).toThrow('费用金额必须大于0');
    });

    test('应该处理极大费用', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 1000000,
        region: 'beijing',
        hospitalLevel: 'tertiary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.reimbursementAmount).toBeGreaterThan(0);
      expect(result.personalPayment).toBeGreaterThan(0);
      expect(result.reimbursementAmount + result.personalPayment).toBe(1000000);
    });
  });

  describe('不同地区政策测试', () => {
    test('应该正确应用上海医保政策', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'outpatient',
        totalCost: 3000,
        region: 'shanghai',
        hospitalLevel: 'tertiary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.region).toBe('shanghai');
      expect(result.deductible).toBeDefined();
      expect(result.reimbursementRate).toBeDefined();
    });

    test('应该正确应用广州医保政策', () => {
      const params = {
        insuranceType: 'employee',
        treatmentType: 'inpatient',
        totalCost: 20000,
        region: 'guangzhou',
        hospitalLevel: 'tertiary'
      };

      const result = calculator.calculateReimbursement(params);

      expect(result.region).toBe('guangzhou');
      expect(result.reimbursementAmount).toBeGreaterThan(0);
    });
  });
});