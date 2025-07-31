const TaxCalculator = require('../../services/calculator-tax');
const ConfigManager = require('../../services/config-manager');

describe('TaxCalculator Integration Tests', () => {
  let taxCalculator;

  beforeEach(async () => {
    taxCalculator = new TaxCalculator();
    await taxCalculator.initialize();
  });

  describe('与计算引擎集成测试', () => {
    test('应该能够完整计算复杂的个税场景', async () => {
      // 测试一个复杂的个税计算场景
      const complexScenario = {
        monthlyIncome: 25000,
        socialInsurance: {
          pension: 2000,
          medical: 500,
          unemployment: 50,
          housingFund: 3000
        },
        additionalDeductions: {
          childEducation: 2000, // 2个孩子
          housingLoanInterest: 1000,
          elderlySupport: 2000,
          continuingEducation: 400
        }
      };

      const monthlyResult = taxCalculator.calculateMonthlySalaryTax(complexScenario);
      
      // 验证计算结果的合理性
      expect(monthlyResult.monthlyIncome).toBe(25000);
      expect(monthlyResult.basicDeduction).toBe(5000);
      expect(monthlyResult.socialInsuranceDeduction).toBe(5550);
      expect(monthlyResult.additionalDeductionTotal).toBe(5400);
      expect(monthlyResult.taxableIncome).toBe(9050); // 25000 - 5000 - 5550 - 5400
      expect(monthlyResult.tax).toBeCloseTo(271.5); // 9050 * 0.03
      expect(monthlyResult.afterTaxIncome).toBeCloseTo(24728.5);
    });

    test('应该能够处理年度汇算清缴场景', async () => {
      const annualScenario = {
        annualIncome: 300000,
        annualSocialInsurance: 66600,
        annualAdditionalDeductions: 64800,
        monthlyTaxPaid: 1000 // 每月预缴1000元
      };

      const annualResult = taxCalculator.calculateAnnualSalaryTax(annualScenario);
      
      // 验证年度汇算结果
      expect(annualResult.annualIncome).toBe(300000);
      expect(annualResult.annualBasicDeduction).toBe(60000);
      expect(annualResult.taxableIncome).toBe(108600); // 300000 - 60000 - 66600 - 64800
      expect(annualResult.annualTax).toBeCloseTo(8340); // 108600 * 0.10 - 2520
      expect(annualResult.totalPaidTax).toBe(1000); // 已预缴的总税额
      expect(annualResult.refundOrPayment).toBeCloseTo(7340); // 8340 - 1000
      expect(annualResult.isRefund).toBe(false); // 需要补税
    });

    test('应该能够比较年终奖不同计税方式', async () => {
      const bonusAmount = 120000;
      const annualSalary = 200000;
      const annualDeductions = 80000;

      const optimalResult = taxCalculator.calculateYearEndBonusOptimal(bonusAmount, annualSalary, annualDeductions);
      
      // 验证两种计税方式都有结果
      expect(optimalResult.separateMethod).toBeDefined();
      expect(optimalResult.integratedMethod).toBeDefined();
      expect(optimalResult.recommendedMethod).toMatch(/^(separate|integrated)$/);
      expect(optimalResult.taxSavings).toBeGreaterThanOrEqual(0);
      
      // 验证推荐方式确实是更优的
      const separateTax = optimalResult.separateMethod.totalTax;
      const integratedTax = optimalResult.integratedMethod.totalTax;
      
      if (optimalResult.recommendedMethod === 'separate') {
        expect(separateTax).toBeLessThanOrEqual(integratedTax);
      } else {
        expect(integratedTax).toBeLessThanOrEqual(separateTax);
      }
    });
  });

  describe('与配置系统集成测试', () => {
    test('应该能够从配置文件加载税率表', async () => {
      const taxBrackets = await taxCalculator.loadTaxBrackets();
      
      expect(taxBrackets).toBeDefined();
      expect(taxBrackets.version).toBe('2024');
      expect(Array.isArray(taxBrackets.taxBrackets)).toBe(true);
      expect(taxBrackets.taxBrackets).toHaveLength(7);
      
      // 验证税率表的完整性
      const firstBracket = taxBrackets.taxBrackets[0];
      expect(firstBracket.level).toBe(1);
      expect(firstBracket.taxRate).toBe(0.03);
      expect(firstBracket.minIncome).toBe(0);
      expect(firstBracket.maxIncome).toBe(36000);
    });

    test('应该能够从配置文件加载专项扣除标准', async () => {
      const deductions = await taxCalculator.loadDeductions();
      
      expect(deductions).toBeDefined();
      expect(deductions.basicDeduction.amount).toBe(5000);
      expect(deductions.socialInsurance.pension.rate).toBe(0.08);
      expect(deductions.socialInsurance.medical.rate).toBe(0.02);
    });

    test('应该能够从配置文件加载专项附加扣除标准', async () => {
      const additionalDeductions = await taxCalculator.loadAdditionalDeductions();
      
      expect(additionalDeductions).toBeDefined();
      expect(additionalDeductions.childEducation.amount).toBe(1000);
      expect(additionalDeductions.housingLoanInterest.amount).toBe(1000);
      expect(additionalDeductions.elderlySupport.onlyChild.amount).toBe(2000);
    });

    test('配置文件更新后应该能够重新加载', async () => {
      // 首次加载
      const initialTaxBrackets = await taxCalculator.loadTaxBrackets();
      expect(initialTaxBrackets.version).toBe('2024');
      
      // 清理缓存并重新加载
      taxCalculator.configManager.clearCache();
      const reloadedTaxBrackets = await taxCalculator.loadTaxBrackets();
      expect(reloadedTaxBrackets.version).toBe('2024');
      
      // 验证重新加载的数据是正确的
      expect(reloadedTaxBrackets.taxBrackets).toHaveLength(7);
    });
  });

  describe('边界情况和错误处理集成测试', () => {
    test('应该正确处理配置文件不存在的情况', async () => {
      // 创建一个新的税务计算器实例，使用不存在的配置文件
      const brokenTaxCalculator = new TaxCalculator();
      
      // Mock配置管理器返回错误
      jest.spyOn(brokenTaxCalculator.configManager, 'loadConfig')
        .mockRejectedValue(new Error('配置文件不存在'));
      
      await expect(brokenTaxCalculator.initialize()).rejects.toThrow('税务计算器初始化失败');
    });

    test('应该正确处理无效的计算参数', async () => {
      // 测试负收入
      expect(() => {
        taxCalculator.calculateMonthlySalaryTax({ monthlyIncome: -1000 });
      }).toThrow('月收入不能为负数');
      
      // 测试负年终奖
      expect(() => {
        taxCalculator.calculateYearEndBonusSeparate(-5000);
      }).toThrow('年终奖金额不能为负数');
    });

    test('应该正确处理极端数值', async () => {
      // 测试极高收入
      const highIncomeResult = taxCalculator.calculateMonthlySalaryTax({
        monthlyIncome: 1000000,
        socialInsurance: {},
        additionalDeductions: {}
      });
      
      expect(highIncomeResult.tax).toBeGreaterThan(0);
      expect(highIncomeResult.bracket).toBe(7); // 最高税率档
      expect(highIncomeResult.marginalRate).toBe(0.45);
      
      // 测试零收入
      const zeroIncomeResult = taxCalculator.calculateMonthlySalaryTax({
        monthlyIncome: 0,
        socialInsurance: {},
        additionalDeductions: {}
      });
      
      expect(zeroIncomeResult.tax).toBe(0);
      expect(zeroIncomeResult.taxableIncome).toBe(0);
    });

    test('应该正确处理年终奖临界点', async () => {
      // 测试36000元临界点
      const bonus36000 = taxCalculator.calculateYearEndBonusSeparate(36000);
      const bonus36001 = taxCalculator.calculateYearEndBonusSeparate(36001);
      
      expect(bonus36000.taxRate).toBe(0.03);
      expect(bonus36001.taxRate).toBe(0.10);
      
      // 验证临界点跳跃效应
      expect(bonus36001.tax - bonus36000.tax).toBeGreaterThan(2500);
    });
  });

  describe('性能和可靠性测试', () => {
    test('应该能够处理大量计算请求', async () => {
      const startTime = Date.now();
      const promises = [];
      
      // 并发执行100个计算
      for (let i = 0; i < 100; i++) {
        const promise = taxCalculator.calculateMonthlySalaryTax({
          monthlyIncome: 10000 + i * 100,
          socialInsurance: {
            pension: 800,
            medical: 200,
            unemployment: 20,
            housingFund: 1200
          },
          additionalDeductions: {
            childEducation: 1000
          }
        });
        promises.push(promise);
      }
      
      const results = await Promise.all(promises);
      const endTime = Date.now();
      
      // 验证所有计算都成功完成
      expect(results).toHaveLength(100);
      results.forEach(result => {
        expect(result.tax).toBeGreaterThanOrEqual(0);
        expect(result.afterTaxIncome).toBeGreaterThan(0);
      });
      
      // 验证性能（100个计算应该在1秒内完成）
      expect(endTime - startTime).toBeLessThan(1000);
    });

    test('应该能够处理重复初始化', async () => {
      // 多次初始化不应该出错
      await taxCalculator.initialize();
      await taxCalculator.initialize();
      await taxCalculator.initialize();
      
      // 验证计算功能仍然正常
      const result = taxCalculator.calculateMonthlySalaryTax({
        monthlyIncome: 10000,
        socialInsurance: {},
        additionalDeductions: {}
      });
      
      expect(result.tax).toBeGreaterThanOrEqual(0);
    });

    test('应该能够处理内存压力', async () => {
      // 创建大量计算器实例
      const calculators = [];
      for (let i = 0; i < 50; i++) {
        const calc = new TaxCalculator();
        await calc.initialize();
        calculators.push(calc);
      }
      
      // 验证所有实例都能正常工作
      const results = calculators.map(calc => 
        calc.calculateMonthlySalaryTax({
          monthlyIncome: 15000,
          socialInsurance: {},
          additionalDeductions: {}
        })
      );
      
      results.forEach(result => {
        expect(result.tax).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('数据一致性测试', () => {
    test('月度计算和年度计算应该保持一致', async () => {
      const monthlyParams = {
        monthlyIncome: 15000,
        socialInsurance: {
          pension: 1200,
          medical: 300,
          unemployment: 30,
          housingFund: 1800
        },
        additionalDeductions: {
          childEducation: 1000,
          housingLoanInterest: 1000
        }
      };
      
      // 计算12个月的月度税额
      const monthlyResult = taxCalculator.calculateMonthlySalaryTax(monthlyParams);
      const annualTaxFromMonthly = monthlyResult.tax * 12;
      
      // 计算年度税额
      const annualParams = {
        annualIncome: monthlyParams.monthlyIncome * 12,
        annualSocialInsurance: (monthlyParams.socialInsurance.pension + 
                               monthlyParams.socialInsurance.medical + 
                               monthlyParams.socialInsurance.unemployment + 
                               monthlyParams.socialInsurance.housingFund) * 12,
        annualAdditionalDeductions: (monthlyParams.additionalDeductions.childEducation + 
                                   monthlyParams.additionalDeductions.housingLoanInterest) * 12,
        monthlyTaxPaid: 0
      };
      
      const annualResult = taxCalculator.calculateAnnualSalaryTax(annualParams);
      
      // 年度计算和月度计算累计应该基本一致（允许较大的差异，因为累进税率的影响）
      // 月度计算是按月累进，年度计算是按年累进，会有差异
      expect(Math.abs(annualResult.annualTax - annualTaxFromMonthly)).toBeLessThan(2000);
    });

    test('年终奖优化建议应该是准确的', async () => {
      const testCases = [
        { bonus: 35999, shouldOptimize: false },
        { bonus: 36001, shouldOptimize: true },
        { bonus: 143999, shouldOptimize: false },
        { bonus: 144001, shouldOptimize: true }
      ];
      
      testCases.forEach(({ bonus, shouldOptimize }) => {
        const optimization = taxCalculator.getYearEndBonusOptimization(bonus);
        
        if (shouldOptimize) {
          expect(optimization.taxSavings).toBeGreaterThan(0);
          expect(optimization.recommendation).toContain('建议');
        } else {
          expect(optimization.taxSavings).toBe(0);
        }
      });
    });
  });
});