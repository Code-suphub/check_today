const SocialInsuranceCalculator = require('../../services/calculator-social-insurance');
const fs = require('fs');
const path = require('path');

describe('SocialInsuranceCalculator Integration Tests', () => {
  let calculator;

  beforeEach(() => {
    calculator = new SocialInsuranceCalculator();
  });

  describe('配置文件集成测试', () => {
    test('配置文件存在性检查', () => {
      const regions = ['beijing', 'shanghai', 'guangzhou', 'shenzhen'];
      
      regions.forEach(region => {
        const configPath = path.join(__dirname, '../../config/insurance/social_insurance', `${region}.json`);
        expect(fs.existsSync(configPath)).toBe(true);
        
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        expect(config.region).toBe(region);
        expect(config.name).toBeDefined();
        expect(config.pension).toBeDefined();
        expect(config.medical).toBeDefined();
        expect(config.unemployment).toBeDefined();
        expect(config.workInjury).toBeDefined();
        expect(config.maternity).toBeDefined();
        expect(config.housingFund).toBeDefined();
      });
    });

    test('配置数据完整性验证', () => {
      const regions = calculator.getSupportedRegions();
      
      regions.forEach(region => {
        const config = calculator.getRegionConfig(region.code);
        expect(config).toBeDefined();
        expect(config.name).toBe(region.name);
        
        // 验证费率配置
        expect(config.pension.personal).toBeGreaterThan(0);
        expect(config.pension.company).toBeGreaterThan(0);
        expect(config.medical.personal).toBeGreaterThan(0);
        expect(config.medical.company).toBeGreaterThan(0);
        
        // 验证基数限制
        expect(config.baseLimit.min).toBeGreaterThan(0);
        expect(config.baseLimit.max).toBeGreaterThan(config.baseLimit.min);
      });
    });
  });

  describe('真实场景计算测试', () => {
    test('北京白领月薪10000元计算', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      expect(result.region).toBe('北京');
      expect(result.salary).toBe(10000);
      expect(result.actualBaseAmount).toBe(10000);
      
      // 验证各项保险计算
      expect(result.pension.personalAmount).toBe(800); // 10000 * 0.08
      expect(result.pension.companyAmount).toBe(1600); // 10000 * 0.16
      expect(result.medical.personalAmount).toBe(200); // 10000 * 0.02
      expect(result.medical.companyAmount).toBe(1000); // 10000 * 0.10
      
      // 验证总计
      expect(result.totalPersonalAmount).toBeCloseTo(2220);
      expect(result.afterDeductionSalary).toBeCloseTo(7780);
    });

    test('上海高薪员工月薪50000元计算', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 50000,
        region: 'shanghai',
        baseAmount: 50000
      });

      expect(result.region).toBe('上海');
      expect(result.salary).toBe(50000);
      // 应该被限制在最高缴费基数
      expect(result.actualBaseAmount).toBe(34188); // 50000 > 34188，所以被限制
      
      // 验证按最高基数计算
      expect(result.pension.personalAmount).toBe(34188 * 0.08);
      expect(result.pension.companyAmount).toBe(34188 * 0.16);
    });

    test('深圳低薪员工月薪2000元计算', () => {
      const result = calculator.calculateSocialInsurance({
        salary: 2000,
        region: 'shenzhen',
        baseAmount: 2000
      });

      expect(result.region).toBe('深圳');
      expect(result.salary).toBe(2000);
      // 应该被调整到最低缴费基数
      expect(result.actualBaseAmount).toBe(2360);
      
      // 验证按最低基数计算
      expect(result.pension.personalAmount).toBe(2360 * 0.08);
      expect(result.pension.companyAmount).toBe(2360 * 0.13);
    });

    test('广州制造业员工工伤保险计算', () => {
      const lowRiskResult = calculator.calculateSocialInsurance({
        salary: 8000,
        region: 'guangzhou',
        baseAmount: 8000,
        industryRisk: 'low'
      });

      const highRiskResult = calculator.calculateSocialInsurance({
        salary: 8000,
        region: 'guangzhou',
        baseAmount: 8000,
        industryRisk: 'high'
      });

      expect(lowRiskResult.workInjury.companyAmount).toBe(8000 * 0.002);
      expect(highRiskResult.workInjury.companyAmount).toBe(8000 * 0.014);
      expect(highRiskResult.workInjury.companyAmount).toBeGreaterThan(lowRiskResult.workInjury.companyAmount);
    });

    test('自定义公积金费率计算', () => {
      const result5 = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000,
        housingFundRate: 0.05
      });

      const result12 = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000,
        housingFundRate: 0.12
      });

      expect(result5.housingFund.personalAmount).toBe(500);
      expect(result12.housingFund.personalAmount).toBe(1200);
      expect(result12.totalPersonalAmount).toBeGreaterThan(result5.totalPersonalAmount);
    });
  });

  describe('跨地区对比测试', () => {
    test('同等收入不同地区对比', () => {
      const salary = 10000;
      const regions = ['beijing', 'shanghai', 'guangzhou', 'shenzhen'];
      const results = {};

      regions.forEach(region => {
        results[region] = calculator.calculateSocialInsurance({
          salary,
          region,
          baseAmount: salary
        });
      });

      // 验证不同地区结果不同
      expect(results.beijing.totalPersonalAmount).not.toBe(results.shanghai.totalPersonalAmount);
      expect(results.guangzhou.totalCompanyAmount).not.toBe(results.shenzhen.totalCompanyAmount);

      // 验证所有地区都有合理的结果
      Object.values(results).forEach(result => {
        expect(result.totalPersonalAmount).toBeGreaterThan(0);
        expect(result.totalCompanyAmount).toBeGreaterThan(0);
        expect(result.afterDeductionSalary).toBeLessThan(salary);
        expect(result.afterDeductionSalary).toBeGreaterThan(salary * 0.7); // 扣除不应超过30%
      });
    });

    test('地区特色政策验证', () => {
      const salary = 10000;

      // 上海生育保险并入医疗保险
      const shanghaiResult = calculator.calculateSocialInsurance({
        salary,
        region: 'shanghai',
        baseAmount: salary
      });
      expect(shanghaiResult.maternity.mergedIntoMedical).toBe(true);
      expect(shanghaiResult.maternity.companyAmount).toBe(0);

      // 北京有大病医疗保险
      const beijingResult = calculator.calculateSocialInsurance({
        salary,
        region: 'beijing',
        baseAmount: salary,
        includeMajorMedical: true
      });
      expect(beijingResult.medical.majorMedicalAmount).toBe(3);
    });
  });

  describe('年度计算测试', () => {
    test('年度缴费总额计算', () => {
      const monthlyResult = calculator.calculateSocialInsurance({
        salary: 10000,
        region: 'beijing',
        baseAmount: 10000
      });

      const annualPersonalAmount = monthlyResult.totalPersonalAmount * 12;
      const annualCompanyAmount = monthlyResult.totalCompanyAmount * 12;
      const annualTotalAmount = monthlyResult.totalAmount * 12;

      expect(annualPersonalAmount).toBeCloseTo(monthlyResult.totalPersonalAmount * 12);
      expect(annualCompanyAmount).toBeCloseTo(monthlyResult.totalCompanyAmount * 12);
      expect(annualTotalAmount).toBeCloseTo(monthlyResult.totalAmount * 12);

      // 验证年度金额的合理性
      expect(annualPersonalAmount).toBeGreaterThan(10000); // 年度个人缴费应该超过1万
      expect(annualCompanyAmount).toBeGreaterThan(annualPersonalAmount); // 单位缴费应该比个人多
    });
  });

  describe('边界条件集成测试', () => {
    test('最低工资标准计算', () => {
      const regions = ['beijing', 'shanghai', 'guangzhou', 'shenzhen'];
      
      regions.forEach(region => {
        const config = calculator.getRegionConfig(region);
        const result = calculator.calculateSocialInsurance({
          salary: config.baseLimit.min,
          region,
          baseAmount: config.baseLimit.min
        });

        expect(result.actualBaseAmount).toBe(config.baseLimit.min);
        expect(result.afterDeductionSalary).toBeGreaterThan(0);
      });
    });

    test('高收入计算', () => {
      const regions = ['beijing', 'shanghai', 'guangzhou', 'shenzhen'];
      
      regions.forEach(region => {
        const config = calculator.getRegionConfig(region);
        const result = calculator.calculateSocialInsurance({
          salary: config.baseLimit.max * 2, // 超过最高基数
          region,
          baseAmount: config.baseLimit.max * 2
        });

        expect(result.actualBaseAmount).toBe(config.baseLimit.max);
        expect(result.salary).toBe(config.baseLimit.max * 2);
      });
    });
  });
});