const SocialInsuranceCalculator = require('../../services/calculator-social-insurance');

describe('SocialInsuranceCalculator', () => {
  let calculator;

  beforeEach(() => {
    calculator = new SocialInsuranceCalculator();
  });

  describe('各地区缴费比例测试', () => {
    test('北京地区缴费比例计算', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      expect(result.pension.personalRate).toBe(0.08);
      expect(result.pension.companyRate).toBe(0.16);
      expect(result.medical.personalRate).toBe(0.02);
      expect(result.medical.companyRate).toBe(0.10);
      expect(result.unemployment.personalRate).toBe(0.002);
      expect(result.unemployment.companyRate).toBe(0.008);
      expect(result.housingFund.personalRate).toBe(0.12);
      expect(result.housingFund.companyRate).toBe(0.12);
    });

    test('上海地区缴费比例计算', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'shanghai',
        baseAmount: 10000
      });

      expect(result.pension.personalRate).toBe(0.08);
      expect(result.pension.companyRate).toBe(0.16);
      expect(result.medical.personalRate).toBe(0.02);
      expect(result.medical.companyRate).toBe(0.095);
      expect(result.unemployment.personalRate).toBe(0.005);
      expect(result.unemployment.companyRate).toBe(0.005);
    });

    test('广州地区缴费比例计算', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'guangzhou',
        baseAmount: 10000
      });

      expect(result.pension.personalRate).toBe(0.08);
      expect(result.pension.companyRate).toBe(0.14);
      expect(result.medical.personalRate).toBe(0.02);
      expect(result.medical.companyRate).toBe(0.08);
    });

    test('深圳地区缴费比例计算', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'shenzhen',
        baseAmount: 10000
      });

      expect(result.pension.personalRate).toBe(0.08);
      expect(result.pension.companyRate).toBe(0.13);
      expect(result.medical.personalRate).toBe(0.02);
      expect(result.medical.companyRate).toBe(0.06);
    });
  });

  describe('缴费基数上下限测试', () => {
    test('工资低于最低缴费基数', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 2000,
        region: 'beijing',
        baseAmount: 2000
      });

      // 北京2024年最低缴费基数约为5869元
      expect(result.actualBaseAmount).toBe(5869);
      expect(result.pension.personalAmount).toBe(5869 * 0.08);
    });

    test('工资高于最高缴费基数', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 50000,
        region: 'beijing',
        baseAmount: 50000
      });

      // 北京2024年最高缴费基数约为29346元
      expect(result.actualBaseAmount).toBe(29346);
      expect(result.pension.personalAmount).toBe(29346 * 0.08);
    });

    test('工资在正常范围内', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      expect(result.actualBaseAmount).toBe(10000);
      expect(result.pension.personalAmount).toBe(800);
    });
  });

  describe('养老保险计算测试', () => {
    test('个人8%，单位16%', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      expect(result.pension.personalAmount).toBe(800);
      expect(result.pension.companyAmount).toBe(1600);
      expect(result.pension.totalAmount).toBe(2400);
    });

    test('边界值测试', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 5869,
        region: 'beijing',
        baseAmount: 5869
      });

      expect(result.pension.personalAmount).toBe(469.52);
      expect(result.pension.companyAmount).toBe(939.04);
    });
  });

  describe('医疗保险计算测试', () => {
    test('个人2%，单位6%-10%', () => {
      const beijingResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      expect(beijingResult.medical.personalAmount).toBe(200);
      expect(beijingResult.medical.companyAmount).toBe(1000);

      const shanghaiResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'shanghai',
        baseAmount: 10000
      });

      expect(shanghaiResult.medical.personalAmount).toBe(200);
      expect(shanghaiResult.medical.companyAmount).toBe(950);
    });

    test('包含大病医疗保险', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000,
        includeMajorMedical: true
      });

      expect(result.medical.majorMedicalAmount).toBe(3); // 北京大病医疗3元/月
      expect(result.medical.totalPersonalAmount).toBe(203);
    });
  });

  describe('失业保险计算测试', () => {
    test('不同地区失业保险费率', () => {
      const beijingResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      expect(beijingResult.unemployment.personalAmount).toBe(20);
      expect(beijingResult.unemployment.companyAmount).toBe(80);

      const shanghaiResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'shanghai',
        baseAmount: 10000
      });

      expect(shanghaiResult.unemployment.personalAmount).toBe(50);
      expect(shanghaiResult.unemployment.companyAmount).toBe(50);
    });
  });

  describe('工伤保险计算测试', () => {
    test('工伤保险只有单位缴费', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000,
        industryRisk: 'low' // 低风险行业
      });

      expect(result.workInjury.personalAmount).toBe(0);
      expect(result.workInjury.companyAmount).toBe(20); // 0.2%
      expect(result.workInjury.companyRate).toBe(0.002);
    });

    test('不同行业风险等级', () => {
      const lowRiskResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000,
        industryRisk: 'low'
      });

      const highRiskResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000,
        industryRisk: 'high'
      });

      expect(lowRiskResult.workInjury.companyRate).toBe(0.002);
      expect(highRiskResult.workInjury.companyRate).toBe(0.019);
    });
  });

  describe('生育保险计算测试', () => {
    test('生育保险只有单位缴费', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      expect(result.maternity.personalAmount).toBe(0);
      expect(result.maternity.companyAmount).toBe(80); // 0.8%
      expect(result.maternity.companyRate).toBe(0.008);
    });

    test('部分地区生育保险并入医疗保险', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'shanghai',
        baseAmount: 10000
      });

      // 上海生育保险已并入医疗保险
      expect(result.maternity.mergedIntoMedical).toBe(true);
      expect(result.maternity.companyAmount).toBe(0);
    });
  });

  describe('住房公积金计算测试', () => {
    test('5%-12%可调', () => {
      const result5 = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000,
        housingFundRate: 0.05
      });

      expect(result5.housingFund.personalAmount).toBe(500);
      expect(result5.housingFund.companyAmount).toBe(500);

      const result12 = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000,
        housingFundRate: 0.12
      });

      expect(result12.housingFund.personalAmount).toBe(1200);
      expect(result12.housingFund.companyAmount).toBe(1200);
    });

    test('公积金缴费基数上限', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 50000,
        region: 'beijing',
        baseAmount: 50000,
        housingFundRate: 0.12
      });

      // 北京公积金缴费基数上限约为28221元
      expect(result.housingFund.baseAmount).toBe(28221);
      expect(result.housingFund.personalAmount).toBe(28221 * 0.12);
    });
  });

  describe('综合计算测试', () => {
    test('总计算结果', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      // 个人缴费：养老800 + 医疗200 + 失业20 + 工伤0 + 生育0 + 公积金1200 = 2220
      expect(result.totalPersonalAmount).toBeCloseTo(2220);
      // 单位缴费：养老1600 + 医疗1000 + 失业80 + 工伤20 + 生育80 + 公积金1200 = 3980
      expect(result.totalCompanyAmount).toBeCloseTo(3980);
      expect(result.totalAmount).toBeCloseTo(6200); // 2220 + 3980
      expect(result.afterDeductionSalary).toBeCloseTo(7780); // 10000 - 2220
    });

    test('不同地区综合对比', () => {
      const beijingResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      const shanghaiResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'shanghai',
        baseAmount: 10000
      });

      expect(beijingResult.totalPersonalAmount).not.toBe(shanghaiResult.totalPersonalAmount);
      expect(beijingResult.totalCompanyAmount).not.toBe(shanghaiResult.totalCompanyAmount);
    });
  });

  describe('错误处理测试', () => {
    test('无效地区代码', () => {
      expect(() => {
        calculator.calculateSocialInsurance({
          salary: 10000,
          region: 'invalid',
          baseAmount: 10000
        });
      }).toThrow('不支持的地区代码');
    });

    test('无效工资金额', () => {
      expect(() => {
        calculator.calculateSocialInsurance({
          salary: -1000,
          region: 'beijing',
          baseAmount: 10000
        });
      }).toThrow('工资金额必须大于0');
    });

    test('无效公积金费率', () => {
      expect(() => {
        calculator.calculateSocialInsurance({
          salary: 10000,
          region: 'beijing',
          baseAmount: 10000,
          housingFundRate: 0.15
        });
      }).toThrow('公积金费率必须在5%-12%之间');
    });
  });
});