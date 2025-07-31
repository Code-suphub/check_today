const TaxCalculator = require('../../services/calculator-tax');

describe('TaxCalculator', () => {
  let taxCalculator;

  beforeEach(() => {
    taxCalculator = new TaxCalculator();
  });

  describe('税率表加载测试', () => {
    test('应该能够加载个人所得税税率表', async () => {
      const taxBrackets = await taxCalculator.loadTaxBrackets();
      
      expect(taxBrackets).toBeDefined();
      expect(Array.isArray(taxBrackets.taxBrackets)).toBe(true);
      expect(taxBrackets.taxBrackets).toHaveLength(7);
      
      // 验证第一级税率
      const firstBracket = taxBrackets.taxBrackets[0];
      expect(firstBracket.level).toBe(1);
      expect(firstBracket.minIncome).toBe(0);
      expect(firstBracket.maxIncome).toBe(36000);
      expect(firstBracket.taxRate).toBe(0.03);
      expect(firstBracket.quickDeduction).toBe(0);
    });

    test('应该能够加载专项扣除标准', async () => {
      const deductions = await taxCalculator.loadDeductions();
      
      expect(deductions).toBeDefined();
      expect(deductions.basicDeduction.amount).toBe(5000);
      expect(deductions.socialInsurance.pension.rate).toBe(0.08);
      expect(deductions.socialInsurance.medical.rate).toBe(0.02);
      expect(deductions.socialInsurance.unemployment.rate).toBe(0.002);
    });

    test('应该能够加载专项附加扣除标准', async () => {
      const additionalDeductions = await taxCalculator.loadAdditionalDeductions();
      
      expect(additionalDeductions).toBeDefined();
      expect(additionalDeductions.childEducation.amount).toBe(1000);
      expect(additionalDeductions.housingLoanInterest.amount).toBe(1000);
      expect(additionalDeductions.elderlySupport.onlyChild.amount).toBe(2000);
    });

    test('税率表加载失败时应该抛出错误', async () => {
      // Mock配置管理器返回错误
      jest.spyOn(taxCalculator.configManager, 'loadConfig').mockRejectedValue(new Error('配置文件不存在'));
      
      await expect(taxCalculator.loadTaxBrackets()).rejects.toThrow('配置文件不存在');
    });
  });

  describe('七级超额累进税率计算测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算第一级税率（年收入36000元以下）', () => {
      const taxableIncome = 30000; // 年应纳税所得额
      const tax = taxCalculator.calculateProgressiveTax(taxableIncome);
      
      expect(tax.totalTax).toBe(900); // 30000 * 0.03
      expect(tax.effectiveRate).toBeCloseTo(0.03);
      expect(tax.marginalRate).toBe(0.03);
      expect(tax.bracket).toBe(1);
    });

    test('应该正确计算第二级税率（年收入36000-144000元）', () => {
      const taxableIncome = 100000;
      const tax = taxCalculator.calculateProgressiveTax(taxableIncome);
      
      // 36000 * 0.03 + (100000 - 36000) * 0.10 = 1080 + 6400 = 7480
      expect(tax.totalTax).toBe(7480);
      expect(tax.effectiveRate).toBeCloseTo(0.0748);
      expect(tax.marginalRate).toBe(0.10);
      expect(tax.bracket).toBe(2);
    });

    test('应该正确计算第三级税率（年收入144000-300000元）', () => {
      const taxableIncome = 200000;
      const tax = taxCalculator.calculateProgressiveTax(taxableIncome);
      
      // 使用速算扣除数：200000 * 0.20 - 16920 = 23080
      expect(tax.totalTax).toBe(23080);
      expect(tax.effectiveRate).toBeCloseTo(0.1154);
      expect(tax.marginalRate).toBe(0.20);
      expect(tax.bracket).toBe(3);
    });

    test('应该正确计算最高级税率（年收入960000元以上）', () => {
      const taxableIncome = 1200000;
      const tax = taxCalculator.calculateProgressiveTax(taxableIncome);
      
      // 使用速算扣除数：1200000 * 0.45 - 181920 = 358080
      expect(tax.totalTax).toBe(358080);
      expect(tax.effectiveRate).toBeCloseTo(0.2984);
      expect(tax.marginalRate).toBe(0.45);
      expect(tax.bracket).toBe(7);
    });

    test('应该正确处理边界值', () => {
      // 测试36000元边界
      const tax36000 = taxCalculator.calculateProgressiveTax(36000);
      expect(tax36000.totalTax).toBe(1080); // 36000 * 0.03
      expect(tax36000.bracket).toBe(1);

      // 测试36001元（进入第二级）
      const tax36001 = taxCalculator.calculateProgressiveTax(36001);
      expect(tax36001.totalTax).toBeCloseTo(1080.1); // 36000 * 0.03 + 1 * 0.10
      expect(tax36001.bracket).toBe(2);
    });

    test('应该正确处理零收入', () => {
      const tax = taxCalculator.calculateProgressiveTax(0);
      expect(tax.totalTax).toBe(0);
      expect(tax.effectiveRate).toBe(0);
      expect(tax.marginalRate).toBe(0.03);
      expect(tax.bracket).toBe(1);
    });

    test('应该正确处理负收入', () => {
      const tax = taxCalculator.calculateProgressiveTax(-1000);
      expect(tax.totalTax).toBe(0);
      expect(tax.effectiveRate).toBe(0);
    });
  });

  describe('基本减除费用扣除测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确扣除基本减除费用5000元/月', () => {
      const monthlyIncome = 10000;
      const basicDeduction = taxCalculator.calculateBasicDeduction(monthlyIncome);
      
      expect(basicDeduction.amount).toBe(5000);
      expect(basicDeduction.taxableIncome).toBe(5000);
    });

    test('收入低于5000元时应纳税所得额为0', () => {
      const monthlyIncome = 3000;
      const basicDeduction = taxCalculator.calculateBasicDeduction(monthlyIncome);
      
      expect(basicDeduction.amount).toBe(5000);
      expect(basicDeduction.taxableIncome).toBe(0);
    });

    test('应该正确计算年度基本减除费用', () => {
      const annualIncome = 120000;
      const basicDeduction = taxCalculator.calculateAnnualBasicDeduction(annualIncome);
      
      expect(basicDeduction.amount).toBe(60000); // 5000 * 12
      expect(basicDeduction.taxableIncome).toBe(60000);
    });
  });

  describe('三险一金扣除测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算养老保险扣除（8%）', () => {
      const monthlyIncome = 10000;
      const pensionDeduction = taxCalculator.calculatePensionInsurance(monthlyIncome);
      
      expect(pensionDeduction.rate).toBe(0.08);
      expect(pensionDeduction.amount).toBe(800);
      expect(pensionDeduction.base).toBe(10000);
    });

    test('应该正确计算医疗保险扣除（2%）', () => {
      const monthlyIncome = 10000;
      const medicalDeduction = taxCalculator.calculateMedicalInsurance(monthlyIncome);
      
      expect(medicalDeduction.rate).toBe(0.02);
      expect(medicalDeduction.amount).toBe(200);
      expect(medicalDeduction.base).toBe(10000);
    });

    test('应该正确计算失业保险扣除（0.2%）', () => {
      const monthlyIncome = 10000;
      const unemploymentDeduction = taxCalculator.calculateUnemploymentInsurance(monthlyIncome);
      
      expect(unemploymentDeduction.rate).toBe(0.002);
      expect(unemploymentDeduction.amount).toBe(20);
      expect(unemploymentDeduction.base).toBe(10000);
    });

    test('应该正确计算住房公积金扣除', () => {
      const monthlyIncome = 10000;
      const housingFundRate = 0.12; // 12%
      const housingFundDeduction = taxCalculator.calculateHousingFund(monthlyIncome, housingFundRate);
      
      expect(housingFundDeduction.rate).toBe(0.12);
      expect(housingFundDeduction.amount).toBe(1200);
      expect(housingFundDeduction.base).toBe(10000);
    });

    test('应该正确计算三险一金总扣除额', () => {
      const monthlyIncome = 10000;
      const housingFundRate = 0.12;
      const socialInsuranceDeduction = taxCalculator.calculateSocialInsuranceDeduction(monthlyIncome, housingFundRate);
      
      // 养老8% + 医疗2% + 失业0.2% + 公积金12% = 22.2%
      expect(socialInsuranceDeduction.totalRate).toBeCloseTo(0.222);
      expect(socialInsuranceDeduction.totalAmount).toBe(2220);
      expect(socialInsuranceDeduction.pension).toBe(800);
      expect(socialInsuranceDeduction.medical).toBe(200);
      expect(socialInsuranceDeduction.unemployment).toBe(20);
      expect(socialInsuranceDeduction.housingFund).toBe(1200);
    });

    test('应该处理缴费基数上下限', () => {
      const lowIncome = 2000; // 低于最低缴费基数
      const highIncome = 50000; // 高于最高缴费基数
      
      // 这里需要根据实际的缴费基数限制来测试
      // 假设最低基数3000，最高基数30000
      const lowIncomeDeduction = taxCalculator.calculateSocialInsuranceDeduction(lowIncome, 0.12, {
        minBase: 3000,
        maxBase: 30000
      });
      
      expect(lowIncomeDeduction.adjustedBase).toBe(3000);
      
      const highIncomeDeduction = taxCalculator.calculateSocialInsuranceDeduction(highIncome, 0.12, {
        minBase: 3000,
        maxBase: 30000
      });
      
      expect(highIncomeDeduction.adjustedBase).toBe(30000);
    });
  });

  describe('专项附加扣除测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算子女教育扣除', () => {
      const childrenCount = 2;
      const childEducationDeduction = taxCalculator.calculateChildEducationDeduction(childrenCount);
      
      expect(childEducationDeduction.amount).toBe(2000); // 1000 * 2
      expect(childEducationDeduction.perChild).toBe(1000);
      expect(childEducationDeduction.childrenCount).toBe(2);
    });

    test('应该正确计算继续教育扣除', () => {
      // 学历教育
      const academicEducation = taxCalculator.calculateContinuingEducationDeduction('academic');
      expect(academicEducation.monthlyAmount).toBe(400);
      expect(academicEducation.annualAmount).toBe(4800);
      
      // 职业资格教育
      const professionalEducation = taxCalculator.calculateContinuingEducationDeduction('professional');
      expect(professionalEducation.annualAmount).toBe(3600);
      expect(professionalEducation.monthlyAmount).toBe(300);
    });

    test('应该正确计算住房贷款利息扣除', () => {
      const housingLoanDeduction = taxCalculator.calculateHousingLoanInterestDeduction();
      
      expect(housingLoanDeduction.monthlyAmount).toBe(1000);
      expect(housingLoanDeduction.annualAmount).toBe(12000);
      expect(housingLoanDeduction.maxPeriod).toBe(240); // 20年
    });

    test('应该正确计算住房租金扣除', () => {
      // 一线城市
      const tier1Rent = taxCalculator.calculateHousingRentDeduction('tier1');
      expect(tier1Rent.monthlyAmount).toBe(1500);
      
      // 二线城市
      const tier2Rent = taxCalculator.calculateHousingRentDeduction('tier2');
      expect(tier2Rent.monthlyAmount).toBe(1100);
      
      // 三线城市
      const tier3Rent = taxCalculator.calculateHousingRentDeduction('tier3');
      expect(tier3Rent.monthlyAmount).toBe(800);
    });

    test('应该正确计算赡养老人扣除', () => {
      // 独生子女
      const onlyChildDeduction = taxCalculator.calculateElderlySupport(true);
      expect(onlyChildDeduction.monthlyAmount).toBe(2000);
      expect(onlyChildDeduction.annualAmount).toBe(24000);
      
      // 非独生子女
      const nonOnlyChildDeduction = taxCalculator.calculateElderlySupport(false, 800);
      expect(nonOnlyChildDeduction.monthlyAmount).toBe(800);
      expect(nonOnlyChildDeduction.maxAmount).toBe(1000);
    });

    test('应该正确计算大病医疗扣除', () => {
      const medicalExpenses = 25000;
      const seriousIllnessDeduction = taxCalculator.calculateSeriousIllnessDeduction(medicalExpenses);
      
      expect(seriousIllnessDeduction.deductibleAmount).toBe(10000); // 25000 - 15000
      expect(seriousIllnessDeduction.threshold).toBe(15000);
      expect(seriousIllnessDeduction.maxDeduction).toBe(80000);
    });

    test('大病医疗费用低于起付线时不能扣除', () => {
      const medicalExpenses = 10000;
      const seriousIllnessDeduction = taxCalculator.calculateSeriousIllnessDeduction(medicalExpenses);
      
      expect(seriousIllnessDeduction.deductibleAmount).toBe(0);
    });

    test('大病医疗扣除不应超过最高限额', () => {
      const medicalExpenses = 120000;
      const seriousIllnessDeduction = taxCalculator.calculateSeriousIllnessDeduction(medicalExpenses);
      
      expect(seriousIllnessDeduction.deductibleAmount).toBe(80000); // 不超过最高限额
    });
  });

  describe('工资薪金综合计算测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算月度工资薪金个税', () => {
      const salaryParams = {
        monthlyIncome: 15000,
        socialInsurance: {
          pension: 1200,
          medical: 300,
          unemployment: 30,
          housingFund: 1800
        },
        additionalDeductions: {
          childEducation: 1000,
          housingLoanInterest: 1000,
          elderlySupport: 2000
        }
      };
      
      const taxResult = taxCalculator.calculateMonthlySalaryTax(salaryParams);
      
      // 应纳税所得额 = 15000 - 5000 - 3330 - 4000 = 2670
      expect(taxResult.taxableIncome).toBe(2670);
      // 个税 = 2670 * 0.03 = 80.1
      expect(taxResult.tax).toBeCloseTo(80.1);
      expect(taxResult.afterTaxIncome).toBeCloseTo(14919.9);
    });

    test('应该正确计算年度工资薪金个税', () => {
      const annualSalaryParams = {
        annualIncome: 180000,
        annualSocialInsurance: 39960, // 月均3330 * 12
        annualAdditionalDeductions: 48000, // 月均4000 * 12
        monthlyTaxPaid: 960 // 已预缴税额
      };
      
      const taxResult = taxCalculator.calculateAnnualSalaryTax(annualSalaryParams);
      
      // 年应纳税所得额 = 180000 - 60000 - 39960 - 48000 = 32040
      expect(taxResult.taxableIncome).toBe(32040);
      // 年应纳税额 = 32040 * 0.03 = 961.2
      expect(taxResult.annualTax).toBeCloseTo(961.2);
      // 应补退税额 = 961.2 - 960 = 1.2
      expect(taxResult.refundOrPayment).toBeCloseTo(1.2);
    });

    test('应该正确处理退税情况', () => {
      const annualSalaryParams = {
        annualIncome: 120000,
        annualSocialInsurance: 26640,
        annualAdditionalDeductions: 36000,
        monthlyTaxPaid: 1200 // 预缴过多
      };
      
      const taxResult = taxCalculator.calculateAnnualSalaryTax(annualSalaryParams);
      
      // 年应纳税所得额 = 120000 - 60000 - 26640 - 36000 = -2640 (负数按0计算)
      expect(taxResult.taxableIncome).toBe(0);
      expect(taxResult.annualTax).toBe(0);
      expect(taxResult.refundOrPayment).toBe(-1200); // 退税1200元
      expect(taxResult.isRefund).toBe(true);
    });

    test('应该正确验证输入参数', () => {
      const invalidParams = {
        monthlyIncome: -1000 // 负收入
      };
      
      expect(() => {
        taxCalculator.calculateMonthlySalaryTax(invalidParams);
      }).toThrow('月收入不能为负数');
    });

    test('应该正确处理边界情况', () => {
      // 收入刚好等于各项扣除
      const boundaryParams = {
        monthlyIncome: 5000, // 刚好等于基本减除费用
        socialInsurance: {
          pension: 0,
          medical: 0,
          unemployment: 0,
          housingFund: 0
        },
        additionalDeductions: {}
      };
      
      const taxResult = taxCalculator.calculateMonthlySalaryTax(boundaryParams);
      
      expect(taxResult.taxableIncome).toBe(0);
      expect(taxResult.tax).toBe(0);
      expect(taxResult.afterTaxIncome).toBe(5000);
    });
  });

  describe('劳务报酬所得计算测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算劳务报酬所得税（收入不超过4000元）', () => {
      const income = 3000;
      const result = taxCalculator.calculateLaborRemunerationTax(income);
      
      // 收入不超过4000元，减除费用800元
      // 应纳税所得额 = 3000 - 800 = 2200
      // 预扣税额 = 2200 * 20% = 440
      expect(result.income).toBe(3000);
      expect(result.deductionAmount).toBe(800);
      expect(result.taxableIncome).toBe(2200);
      expect(result.preWithholdingRate).toBe(0.20);
      expect(result.tax).toBe(440);
      expect(result.afterTaxIncome).toBe(2560);
    });

    test('应该正确计算劳务报酬所得税（收入超过4000元）', () => {
      const income = 10000;
      const result = taxCalculator.calculateLaborRemunerationTax(income);
      
      // 收入超过4000元，减除20%费用
      // 应纳税所得额 = 10000 * (1 - 0.20) = 8000
      // 预扣税额 = 8000 * 20% = 1600
      expect(result.income).toBe(10000);
      expect(result.deductionRate).toBe(0.20);
      expect(result.deductionAmount).toBe(2000);
      expect(result.taxableIncome).toBe(8000);
      expect(result.preWithholdingRate).toBe(0.20);
      expect(result.tax).toBe(1600);
      expect(result.afterTaxIncome).toBe(8400);
    });

    test('应该正确计算劳务报酬所得税（收入超过20000元，适用30%预扣率）', () => {
      const income = 25000;
      const result = taxCalculator.calculateLaborRemunerationTax(income);
      
      // 收入超过20000元，减除20%费用，适用30%预扣率
      // 应纳税所得额 = 25000 * (1 - 0.20) = 20000
      // 预扣税额 = 20000 * 30% - 2000 = 4000
      expect(result.income).toBe(25000);
      expect(result.deductionRate).toBe(0.20);
      expect(result.deductionAmount).toBe(5000);
      expect(result.taxableIncome).toBe(20000);
      expect(result.preWithholdingRate).toBe(0.30);
      expect(result.quickDeduction).toBe(2000);
      expect(result.tax).toBe(4000);
      expect(result.afterTaxIncome).toBe(21000);
    });

    test('应该正确计算劳务报酬所得税（收入超过50000元，适用40%预扣率）', () => {
      const income = 60000;
      const result = taxCalculator.calculateLaborRemunerationTax(income);
      
      // 收入超过50000元，减除20%费用，适用40%预扣率
      // 应纳税所得额 = 60000 * (1 - 0.20) = 48000
      // 预扣税额 = 48000 * 40% - 7000 = 12200
      expect(result.income).toBe(60000);
      expect(result.deductionRate).toBe(0.20);
      expect(result.deductionAmount).toBe(12000);
      expect(result.taxableIncome).toBe(48000);
      expect(result.preWithholdingRate).toBe(0.40);
      expect(result.quickDeduction).toBe(7000);
      expect(result.tax).toBe(12200);
      expect(result.afterTaxIncome).toBe(47800);
    });

    test('应该正确处理劳务报酬边界值', () => {
      // 测试4000元边界
      const result4000 = taxCalculator.calculateLaborRemunerationTax(4000);
      expect(result4000.deductionAmount).toBe(800);
      expect(result4000.taxableIncome).toBe(3200);
      
      // 测试4001元边界
      const result4001 = taxCalculator.calculateLaborRemunerationTax(4001);
      expect(result4001.deductionRate).toBe(0.20);
      expect(result4001.deductionAmount).toBeCloseTo(800.2);
      expect(result4001.taxableIncome).toBeCloseTo(3200.8);
    });

    test('应该正确处理零收入和负收入', () => {
      const zeroResult = taxCalculator.calculateLaborRemunerationTax(0);
      expect(zeroResult.tax).toBe(0);
      expect(zeroResult.afterTaxIncome).toBe(0);
      
      expect(() => {
        taxCalculator.calculateLaborRemunerationTax(-1000);
      }).toThrow('劳务报酬收入不能为负数');
    });
  });

  describe('稿酬所得计算测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算稿酬所得税（收入不超过4000元）', () => {
      const income = 3000;
      const result = taxCalculator.calculateRoyaltyTax(income);
      
      // 收入不超过4000元，减除费用800元，再减按70%计税
      // 应纳税所得额 = (3000 - 800) * 70% = 1540
      // 预扣税额 = 1540 * 20% = 308
      expect(result.income).toBe(3000);
      expect(result.deductionAmount).toBe(800);
      expect(result.afterDeduction).toBe(2200);
      expect(result.reductionRate).toBe(0.70);
      expect(result.taxableIncome).toBe(1540);
      expect(result.preWithholdingRate).toBe(0.20);
      expect(result.tax).toBe(308);
      expect(result.afterTaxIncome).toBe(2692);
    });

    test('应该正确计算稿酬所得税（收入超过4000元）', () => {
      const income = 10000;
      const result = taxCalculator.calculateRoyaltyTax(income);
      
      // 收入超过4000元，减除20%费用，再减按70%计税
      // 应纳税所得额 = 10000 * (1 - 0.20) * 70% = 5600
      // 预扣税额 = 5600 * 20% = 1120
      expect(result.income).toBe(10000);
      expect(result.deductionRate).toBe(0.20);
      expect(result.deductionAmount).toBe(2000);
      expect(result.afterDeduction).toBe(8000);
      expect(result.reductionRate).toBe(0.70);
      expect(result.taxableIncome).toBe(5600);
      expect(result.preWithholdingRate).toBe(0.20);
      expect(result.tax).toBe(1120);
      expect(result.afterTaxIncome).toBe(8880);
    });

    test('应该正确处理稿酬所得边界值', () => {
      // 测试4000元边界
      const result4000 = taxCalculator.calculateRoyaltyTax(4000);
      expect(result4000.deductionAmount).toBe(800);
      expect(result4000.afterDeduction).toBe(3200);
      expect(result4000.taxableIncome).toBe(2240); // 3200 * 0.7
      
      // 测试4001元边界
      const result4001 = taxCalculator.calculateRoyaltyTax(4001);
      expect(result4001.deductionRate).toBe(0.20);
      expect(result4001.deductionAmount).toBeCloseTo(800.2);
    });

    test('应该正确处理零收入和负收入', () => {
      const zeroResult = taxCalculator.calculateRoyaltyTax(0);
      expect(zeroResult.tax).toBe(0);
      expect(zeroResult.afterTaxIncome).toBe(0);
      
      expect(() => {
        taxCalculator.calculateRoyaltyTax(-1000);
      }).toThrow('稿酬所得收入不能为负数');
    });
  });

  describe('特许权使用费所得计算测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算特许权使用费所得税（收入不超过4000元）', () => {
      const income = 3000;
      const result = taxCalculator.calculateLicenseFeeTax(income);
      
      // 收入不超过4000元，减除费用800元
      // 应纳税所得额 = 3000 - 800 = 2200
      // 预扣税额 = 2200 * 20% = 440
      expect(result.income).toBe(3000);
      expect(result.deductionAmount).toBe(800);
      expect(result.taxableIncome).toBe(2200);
      expect(result.preWithholdingRate).toBe(0.20);
      expect(result.tax).toBe(440);
      expect(result.afterTaxIncome).toBe(2560);
    });

    test('应该正确计算特许权使用费所得税（收入超过4000元）', () => {
      const income = 10000;
      const result = taxCalculator.calculateLicenseFeeTax(income);
      
      // 收入超过4000元，减除20%费用
      // 应纳税所得额 = 10000 * (1 - 0.20) = 8000
      // 预扣税额 = 8000 * 20% = 1600
      expect(result.income).toBe(10000);
      expect(result.deductionRate).toBe(0.20);
      expect(result.deductionAmount).toBe(2000);
      expect(result.taxableIncome).toBe(8000);
      expect(result.preWithholdingRate).toBe(0.20);
      expect(result.tax).toBe(1600);
      expect(result.afterTaxIncome).toBe(8400);
    });

    test('应该正确处理特许权使用费边界值', () => {
      // 测试4000元边界
      const result4000 = taxCalculator.calculateLicenseFeeTax(4000);
      expect(result4000.deductionAmount).toBe(800);
      expect(result4000.taxableIncome).toBe(3200);
      
      // 测试4001元边界
      const result4001 = taxCalculator.calculateLicenseFeeTax(4001);
      expect(result4001.deductionRate).toBe(0.20);
      expect(result4001.deductionAmount).toBeCloseTo(800.2);
    });

    test('应该正确处理零收入和负收入', () => {
      const zeroResult = taxCalculator.calculateLicenseFeeTax(0);
      expect(zeroResult.tax).toBe(0);
      expect(zeroResult.afterTaxIncome).toBe(0);
      
      expect(() => {
        taxCalculator.calculateLicenseFeeTax(-1000);
      }).toThrow('特许权使用费收入不能为负数');
    });
  });

  describe('专项附加扣除详细测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算继续教育扣除（学历教育和职业资格同时存在）', () => {
      const result = taxCalculator.calculateContinuingEducationDeduction('both', {
        hasAcademicEducation: true,
        hasProfessionalQualification: true,
        professionalQualificationMonths: 6 // 获得证书后6个月内
      });
      
      // 学历教育400元/月 + 职业资格3600元/年（按月分摊300元）
      expect(result.academicEducation.monthlyAmount).toBe(400);
      expect(result.professionalQualification.annualAmount).toBe(3600);
      expect(result.professionalQualification.monthlyAmount).toBe(300);
      expect(result.totalMonthlyAmount).toBe(700);
      expect(result.totalAnnualAmount).toBe(8400);
    });

    test('应该正确计算大病医疗扣除（多人家庭）', () => {
      const familyMedicalExpenses = {
        taxpayer: 20000,    // 纳税人本人
        spouse: 18000,      // 配偶
        children: [12000, 8000], // 子女
        parents: [25000]    // 父母
      };
      
      const result = taxCalculator.calculateFamilySeriousIllnessDeduction(familyMedicalExpenses);
      
      // 纳税人: 20000 - 15000 = 5000
      // 配偶: 18000 - 15000 = 3000
      // 子女1: 12000 - 15000 = 0（不超过起付线）
      // 子女2: 8000 - 15000 = 0（不超过起付线）
      // 父母: 25000 - 15000 = 10000
      // 总计: 5000 + 3000 + 0 + 0 + 10000 = 18000，但不超过80000
      expect(result.taxpayerDeduction).toBe(5000);
      expect(result.spouseDeduction).toBe(3000);
      expect(result.childrenDeduction).toBe(0);
      expect(result.parentsDeduction).toBe(10000);
      expect(result.totalDeduction).toBe(18000);
      expect(result.maxDeduction).toBe(80000);
    });

    test('应该正确计算住房租金扣除（与住房贷款利息互斥）', () => {
      // 同时有房贷和租房，应该选择较优的扣除方式
      const params = {
        hasHousingLoan: true,
        hasRentalHousing: true,
        cityTier: 'tier1',
        loanInterestAmount: 1000, // 房贷利息1000元/月
        rentAmount: 1500          // 租金扣除1500元/月
      };
      
      const result = taxCalculator.calculateHousingDeduction(params);
      
      // 应该选择租金扣除（1500 > 1000）
      expect(result.selectedType).toBe('rent');
      expect(result.monthlyAmount).toBe(1500);
      expect(result.reason).toContain('租金扣除金额更高');
      expect(result.housingLoan.available).toBe(false);
      expect(result.housingRent.selected).toBe(true);
    });

    test('应该正确计算赡养老人扣除（多子女分摊）', () => {
      const params = {
        isOnlyChild: false,
        siblingsCount: 3,
        shareMethod: 'equal', // 平均分摊
        totalAmount: 2000
      };
      
      const result = taxCalculator.calculateElderlySupport(params.isOnlyChild, params);
      
      // 3个子女平均分摊2000元，每人666.67元，但每人不超过1000元
      expect(result.isOnlyChild).toBe(false);
      expect(result.siblingsCount).toBe(3);
      expect(result.shareMethod).toBe('equal');
      expect(result.monthlyAmount).toBeCloseTo(666.67);
      expect(result.totalAmount).toBe(2000);
      expect(result.maxAmountPerPerson).toBe(1000);
    });

    test('应该正确计算赡养老人扣除（指定分摊）', () => {
      const params = {
        isOnlyChild: false,
        siblingsCount: 2,
        shareMethod: 'designated', // 指定分摊
        designatedAmounts: [1200, 800], // 指定每人分摊金额
        totalAmount: 2000
      };
      
      const result = taxCalculator.calculateElderlySupport(params.isOnlyChild, params);
      
      // 指定分摊，第一人1200元（超过1000元限制，按1000计算）
      expect(result.shareMethod).toBe('designated');
      expect(result.monthlyAmount).toBe(1000); // 当前纳税人分摊金额（假设是第一人）
      expect(result.designatedAmounts).toEqual([1000, 800]); // 调整后的分摊金额
      expect(result.totalAmount).toBe(1800); // 调整后的总金额
    });
  });

  describe('年度汇算清缴测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算综合所得年度汇算清缴', () => {
      const params = {
        salaryIncome: 120000,        // 工资薪金所得
        laborRemuneration: 24000,    // 劳务报酬所得
        royalty: 8000,               // 稿酬所得
        licenseFee: 12000,           // 特许权使用费所得
        annualSocialInsurance: 28800, // 年度社保缴费
        annualAdditionalDeductions: 48000, // 年度专项附加扣除
        monthlyTaxPaid: 1200,        // 已预缴税额
        quarterlyTaxPaid: 800        // 分期预缴税额
      };
      
      const result = taxCalculator.calculateAnnualSettlement(params);
      
      // 综合所得 = 120000 + 24000 + 8000 + 12000 = 164000
      // 年度应纳税所得额 = 164000 - 60000 - 28800 - 48000 = 27200
      // 年度应纳税额 = 27200 * 0.03 = 816
      // 已预缴税额 = 1200 + 800 = 2000
      // 应退税额 = 816 - 2000 = -1184（退税）
      expect(result.comprehensiveIncome).toBe(164000);
      expect(result.annualBasicDeduction).toBe(60000);
      expect(result.taxableIncome).toBe(27200);
      expect(result.annualTax).toBe(816);
      expect(result.totalPaidTax).toBe(2000);
      expect(result.refundOrPayment).toBe(-1184);
      expect(result.isRefund).toBe(true);
    });

    test('应该正确处理稿酬所得的减按70%计税', () => {
      const params = {
        salaryIncome: 0,
        laborRemuneration: 0,
        royalty: 20000,              // 稿酬所得20000元
        licenseFee: 0,
        annualSocialInsurance: 0,
        annualAdditionalDeductions: 0,
        monthlyTaxPaid: 0,
        quarterlyTaxPaid: 0
      };
      
      const result = taxCalculator.calculateAnnualSettlement(params);
      
      // 稿酬所得减按70%计税：20000 * 70% = 14000
      // 综合所得 = 14000
      // 年度应纳税所得额 = 14000 - 60000 = 0（负数按0计算）
      expect(result.royaltyTaxableAmount).toBe(14000);
      expect(result.comprehensiveIncome).toBe(14000);
      expect(result.taxableIncome).toBe(0);
      expect(result.annualTax).toBe(0);
    });

    test('应该正确计算多项收入的汇算清缴', () => {
      const params = {
        salaryIncome: 200000,
        laborRemuneration: 50000,
        royalty: 30000,
        licenseFee: 20000,
        annualSocialInsurance: 48000,
        annualAdditionalDeductions: 60000,
        monthlyTaxPaid: 8000,
        quarterlyTaxPaid: 3000
      };
      
      const result = taxCalculator.calculateAnnualSettlement(params);
      
      // 稿酬所得减按70%：30000 * 70% = 21000
      // 综合所得 = 200000 + 50000 + 21000 + 20000 = 291000
      // 年度应纳税所得额 = 291000 - 60000 - 48000 - 60000 = 123000
      // 年度应纳税额 = 123000 * 0.10 - 2520 = 9780
      // 已预缴税额 = 8000 + 3000 = 11000
      // 应退税额 = 9780 - 11000 = -1220（退税）
      expect(result.comprehensiveIncome).toBe(291000);
      expect(result.taxableIncome).toBe(123000);
      expect(result.annualTax).toBe(9780);
      expect(result.totalPaidTax).toBe(11000);
      expect(result.refundOrPayment).toBe(-1220);
      expect(result.isRefund).toBe(true);
    });

    test('应该正确处理需要补税的情况', () => {
      const params = {
        salaryIncome: 300000,
        laborRemuneration: 100000,
        royalty: 0,
        licenseFee: 0,
        annualSocialInsurance: 60000,
        annualAdditionalDeductions: 36000,
        monthlyTaxPaid: 15000,
        quarterlyTaxPaid: 0
      };
      
      const result = taxCalculator.calculateAnnualSettlement(params);
      
      // 综合所得 = 300000 + 100000 = 400000
      // 年度应纳税所得额 = 400000 - 60000 - 60000 - 36000 = 244000
      // 年度应纳税额 = 244000 * 0.20 - 16920 = 31880
      // 已预缴税额 = 15000
      // 应补税额 = 31880 - 15000 = 16880
      expect(result.comprehensiveIncome).toBe(400000);
      expect(result.taxableIncome).toBe(244000);
      expect(result.annualTax).toBe(31880);
      expect(result.totalPaidTax).toBe(15000);
      expect(result.refundOrPayment).toBe(16880);
      expect(result.isRefund).toBe(false);
    });

    test('应该提供汇算清缴优化建议', () => {
      const params = {
        salaryIncome: 150000,
        laborRemuneration: 30000,
        royalty: 0,
        licenseFee: 0,
        annualSocialInsurance: 36000,
        annualAdditionalDeductions: 24000, // 专项附加扣除较少
        monthlyTaxPaid: 3000,
        quarterlyTaxPaid: 0
      };
      
      const result = taxCalculator.calculateAnnualSettlement(params);
      const optimization = taxCalculator.getAnnualSettlementOptimization(result, params);
      
      // 应该提供增加专项附加扣除的建议
      expect(optimization.suggestions).toContain('专项附加扣除');
      expect(optimization.potentialSavings).toBeGreaterThan(0);
      expect(optimization.recommendedDeductions).toBeDefined();
      expect(optimization.recommendedDeductions.childEducation).toBeDefined();
      expect(optimization.recommendedDeductions.elderlySupport).toBeDefined();
    });
  });

  describe('年终奖计算测试', () => {
    beforeEach(async () => {
      await taxCalculator.initialize();
    });

    test('应该正确计算年终奖单独计税', () => {
      const bonusAmount = 60000;
      const bonusResult = taxCalculator.calculateYearEndBonusSeparate(bonusAmount);
      
      // 年终奖单独计税：60000 / 12 = 5000，5000*12=60000 > 36000，适用税率10%
      // 应纳税额 = 60000 * 0.10 = 6000
      expect(bonusResult.monthlyAverage).toBe(5000);
      expect(bonusResult.taxRate).toBe(0.10);
      expect(bonusResult.tax).toBe(6000);
      expect(bonusResult.afterTaxBonus).toBe(54000);
      expect(bonusResult.method).toBe('separate');
    });

    test('应该正确计算年终奖并入综合所得计税', () => {
      const bonusAmount = 60000;
      const annualSalary = 120000;
      const annualDeductions = 60000; // 基本减除费用
      
      const bonusResult = taxCalculator.calculateYearEndBonusIntegrated(bonusAmount, annualSalary, annualDeductions);
      
      // 综合所得 = 120000 + 60000 = 180000
      // 应纳税所得额 = 180000 - 60000 = 120000
      // 应纳税额 = 120000 * 0.10 - 2520 = 9480
      expect(bonusResult.totalIncome).toBe(180000);
      expect(bonusResult.taxableIncome).toBe(120000);
      expect(bonusResult.totalTax).toBeCloseTo(9480);
      expect(bonusResult.method).toBe('integrated');
    });

    test('应该正确选择最优计税方式', () => {
      const bonusAmount = 60000;
      const annualSalary = 120000;
      const annualDeductions = 60000;
      
      const optimalResult = taxCalculator.calculateYearEndBonusOptimal(bonusAmount, annualSalary, annualDeductions);
      
      // 比较两种方式，选择税负较低的
      expect(optimalResult.recommendedMethod).toBeDefined();
      expect(optimalResult.separateMethod).toBeDefined();
      expect(optimalResult.integratedMethod).toBeDefined();
      expect(optimalResult.taxSavings).toBeGreaterThanOrEqual(0);
      
      // 在这个例子中，两种方式税负相同，应该选择单独计税（默认推荐）
      expect(optimalResult.recommendedMethod).toBe('separate');
      expect(optimalResult.taxSavings).toBeCloseTo(0); // 两种方式税负相同
    });

    test('应该正确处理年终奖临界点', () => {
      // 测试36000元临界点
      const bonus36000 = taxCalculator.calculateYearEndBonusSeparate(36000);
      expect(bonus36000.taxRate).toBe(0.03);
      expect(bonus36000.tax).toBe(1080); // 36000 * 0.03
      
      // 测试36001元（进入下一档）
      const bonus36001 = taxCalculator.calculateYearEndBonusSeparate(36001);
      expect(bonus36001.taxRate).toBe(0.10);
      expect(bonus36001.tax).toBeCloseTo(3600.1); // 36001 * 0.10
      
      // 验证临界点效应
      expect(bonus36001.tax - bonus36000.tax).toBeGreaterThan(2500); // 临界点跳跃
    });

    test('应该正确处理年终奖税率跳档临界点', () => {
      // 测试各个临界点
      const testCases = [
        { amount: 36000, expectedRate: 0.03 },
        { amount: 36001, expectedRate: 0.10 },
        { amount: 144000, expectedRate: 0.10 },
        { amount: 144001, expectedRate: 0.20 },
        { amount: 300000, expectedRate: 0.20 },
        { amount: 300001, expectedRate: 0.25 }
      ];
      
      testCases.forEach(({ amount, expectedRate }) => {
        const result = taxCalculator.calculateYearEndBonusSeparate(amount);
        expect(result.taxRate).toBe(expectedRate);
      });
    });

    test('应该正确计算年终奖临界点优化建议', () => {
      // 测试36000元附近的优化建议
      const amount = 36001;
      const optimization = taxCalculator.getYearEndBonusOptimization(amount);
      
      expect(optimization.currentAmount).toBe(amount);
      expect(optimization.currentTax).toBeCloseTo(3600.1);
      expect(optimization.suggestedAmount).toBe(36000);
      expect(optimization.suggestedTax).toBe(1080);
      expect(optimization.taxSavings).toBeCloseTo(2520.1);
      expect(optimization.recommendation).toContain('建议');
    });

    test('应该正确处理零年终奖', () => {
      const bonusResult = taxCalculator.calculateYearEndBonusSeparate(0);
      
      expect(bonusResult.tax).toBe(0);
      expect(bonusResult.afterTaxBonus).toBe(0);
      expect(bonusResult.taxRate).toBe(0.03); // 默认最低税率
    });

    test('应该正确处理负年终奖（参数验证）', () => {
      expect(() => {
        taxCalculator.calculateYearEndBonusSeparate(-1000);
      }).toThrow('年终奖金额不能为负数');
    });

    test('应该正确比较不同年终奖金额的税负', () => {
      const amounts = [30000, 36000, 36001, 60000, 100000];
      const results = amounts.map(amount => ({
        amount,
        result: taxCalculator.calculateYearEndBonusSeparate(amount)
      }));
      
      // 验证税负随金额增长（除了临界点跳跃）
      for (let i = 1; i < results.length; i++) {
        const current = results[i];
        const previous = results[i - 1];
        
        if (current.amount !== 36001) { // 跳过临界点异常
          expect(current.result.tax).toBeGreaterThanOrEqual(previous.result.tax);
        }
      }
    });

    test('应该正确计算年终奖的有效税率', () => {
      const bonusAmount = 120000;
      const bonusResult = taxCalculator.calculateYearEndBonusSeparate(bonusAmount);
      
      const effectiveRate = bonusResult.tax / bonusAmount;
      expect(bonusResult.effectiveRate).toBeCloseTo(effectiveRate);
      expect(bonusResult.effectiveRate).toBeLessThanOrEqual(bonusResult.taxRate);
    });
  });
});