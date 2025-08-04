const CalculatorPension = require('../../services/calculator-pension');

describe('CalculatorPension', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorPension();
  });

  describe('基础养老金计算测试', () => {
    test('应该正确计算基础养老金', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateBasicPension(params);
      
      // 基础养老金 = (退休时上年度在岗职工月平均工资 + 本人指数化月平均缴费工资) ÷ 2 × 缴费年限 × 1%
      // = (10000 + 8000) ÷ 2 × 30 × 1% = 2700
      expect(result.basicPension).toBe(2700);
      expect(result.formula).toContain('基础养老金计算公式');
    });

    test('应该处理缴费年限不足15年的情况', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 10,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateBasicPension(params);
      
      expect(result.basicPension).toBe(0);
      expect(result.warning).toContain('缴费年限不足15年');
    });

    test('应该正确处理不同地区的社会平均工资', () => {
      const beijingParams = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 11518, // 北京2023年标准
        region: 'beijing'
      };

      const shanghaiParams = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 12183, // 上海2023年标准
        region: 'shanghai'
      };

      const beijingResult = calculator.calculateBasicPension(beijingParams);
      const shanghaiResult = calculator.calculateBasicPension(shanghaiParams);
      
      expect(shanghaiResult.basicPension).toBeGreaterThan(beijingResult.basicPension);
    });
  });

  describe('个人账户养老金计算测试', () => {
    test('应该正确计算个人账户养老金', () => {
      const params = {
        retirementAge: 60,
        personalAccountBalance: 200000,
        region: 'beijing'
      };

      const result = calculator.calculatePersonalAccountPension(params);
      
      // 60岁退休计发月数为139个月
      // 个人账户养老金 = 200000 ÷ 139 ≈ 1438.85
      expect(result.personalAccountPension).toBeCloseTo(1438.85, 2);
      expect(result.calculationMonths).toBe(139);
    });

    test('应该根据不同退休年龄使用正确的计发月数', () => {
      const testCases = [
        { age: 50, months: 195 },
        { age: 55, months: 170 },
        { age: 60, months: 139 },
        { age: 65, months: 101 }
      ];

      testCases.forEach(testCase => {
        const params = {
          retirementAge: testCase.age,
          personalAccountBalance: 200000,
          region: 'beijing'
        };

        const result = calculator.calculatePersonalAccountPension(params);
        expect(result.calculationMonths).toBe(testCase.months);
      });
    });

    test('应该正确计算个人账户累积余额', () => {
      const params = {
        currentAge: 30,
        retirementAge: 60,
        monthlySalary: 10000,
        paymentBase: 10000,
        personalContributionRate: 0.08,
        annualInterestRate: 0.06,
        region: 'beijing'
      };

      const result = calculator.calculatePersonalAccountBalance(params);
      
      expect(result.totalBalance).toBeGreaterThan(0);
      expect(result.yearlyDetails).toHaveLength(30); // 30年缴费
      expect(result.totalContribution).toBe(10000 * 0.08 * 12 * 30); // 288000
    });
  });

  describe('各地区差异化计算测试', () => {
    test('北京地区退休金计算', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 11518,
        personalAccountBalance: 200000,
        region: 'beijing'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.region).toBe('beijing');
      expect(result.regionalPolicy).toContain('北京市');
      expect(result.totalPension).toBeGreaterThan(0);
    });

    test('上海地区退休金计算', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 12183,
        personalAccountBalance: 200000,
        region: 'shanghai'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.region).toBe('shanghai');
      expect(result.regionalPolicy).toContain('上海市');
      expect(result.totalPension).toBeGreaterThan(0);
    });

    test('广州地区退休金计算', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 9974,
        personalAccountBalance: 200000,
        region: 'guangzhou'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.region).toBe('guangzhou');
      expect(result.regionalPolicy).toContain('广州市');
      expect(result.totalPension).toBeGreaterThan(0);
    });

    test('深圳地区退休金计算', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 12964,
        personalAccountBalance: 200000,
        region: 'shenzhen'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.region).toBe('shenzhen');
      expect(result.regionalPolicy).toContain('深圳市');
      expect(result.totalPension).toBeGreaterThan(0);
    });
  });

  describe('缴费年限影响测试', () => {
    test('缴费年限每增加1年，基础养老金应增加1%', () => {
      const baseParams = {
        retirementAge: 60,
        paymentYears: 15,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const extendedParams = {
        ...baseParams,
        paymentYears: 16
      };

      const baseResult = calculator.calculateBasicPension(baseParams);
      const extendedResult = calculator.calculateBasicPension(extendedParams);
      
      // 缴费年限增加1年，基础养老金应增加1%
      const expectedIncrease = (baseParams.socialAverageSalary + baseParams.averageIndexedSalary) / 2 * 0.01;
      expect(extendedResult.basicPension - baseResult.basicPension).toBeCloseTo(expectedIncrease, 2);
    });

    test('应该正确计算超过15年缴费的激励机制', () => {
      const params15Years = {
        retirementAge: 60,
        paymentYears: 15,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const params35Years = {
        ...params15Years,
        paymentYears: 35
      };

      const result15 = calculator.calculateBasicPension(params15Years);
      const result35 = calculator.calculateBasicPension(params35Years);
      
      // 35年缴费应该比15年缴费多20%的基础养老金
      expect(result35.basicPension / result15.basicPension).toBeCloseTo(35/15, 1);
    });

    test('应该提供缴费年限不足的警告', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 10,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.warnings).toContain('缴费年限不足15年，无法享受基础养老金');
      expect(result.suggestions).toContain('建议继续缴费至满15年');
    });
  });

  describe('退休年龄影响测试', () => {
    test('延迟退休应该增加养老金', () => {
      const normalRetirement = {
        retirementAge: 60,
        paymentYears: 30,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        personalAccountBalance: 200000,
        region: 'beijing'
      };

      const delayedRetirement = {
        ...normalRetirement,
        retirementAge: 65,
        paymentYears: 35 // 多缴费5年
      };

      const normalResult = calculator.calculateTotalPension(normalRetirement);
      const delayedResult = calculator.calculateTotalPension(delayedRetirement);
      
      // 延迟退休应该获得更高的养老金
      expect(delayedResult.totalPension).toBeGreaterThan(normalResult.totalPension);
      expect(delayedResult.delayRetirementBonus).toBeGreaterThan(0);
    });

    test('应该正确计算不同退休年龄的计发月数', () => {
      const testAges = [50, 55, 60, 65];
      const expectedMonths = [195, 170, 139, 101];

      testAges.forEach((age, index) => {
        const params = {
          retirementAge: age,
          personalAccountBalance: 200000,
          region: 'beijing'
        };

        const result = calculator.calculatePersonalAccountPension(params);
        expect(result.calculationMonths).toBe(expectedMonths[index]);
      });
    });

    test('提前退休应该有相应的减少', () => {
      const params = {
        retirementAge: 50, // 提前退休
        paymentYears: 25,
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        personalAccountBalance: 150000,
        region: 'beijing'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.earlyRetirementPenalty).toBeDefined();
      expect(result.warnings).toContain('提前退休');
    });
  });

  describe('缴费基数选择测试', () => {
    test('按最低基数缴费的影响', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        paymentBaseType: 'minimum', // 最低基数
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.paymentStrategy).toBe('minimum');
      expect(result.costBenefitAnalysis).toBeDefined();
      expect(result.suggestions).toContain('最低基数缴费');
    });

    test('按平均工资缴费的影响', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        paymentBaseType: 'average', // 平均工资
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.paymentStrategy).toBe('average');
      expect(result.costBenefitAnalysis).toBeDefined();
    });

    test('按最高基数缴费的影响', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        paymentBaseType: 'maximum', // 最高基数
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateTotalPension(params);
      
      expect(result.paymentStrategy).toBe('maximum');
      expect(result.costBenefitAnalysis).toBeDefined();
      expect(result.suggestions).toContain('最高基数缴费');
    });

    test('不同缴费基数的投入产出比分析', () => {
      const strategies = ['minimum', 'average', 'maximum'];
      const results = [];

      strategies.forEach(strategy => {
        const params = {
          retirementAge: 60,
          paymentYears: 30,
          paymentBaseType: strategy,
          socialAverageSalary: 10000,
          region: 'beijing'
        };

        const result = calculator.calculateTotalPension(params);
        results.push(result);
      });

      // 最高基数应该有最高的总养老金，但投入产出比可能不是最优
      expect(results[2].totalPension).toBeGreaterThan(results[1].totalPension);
      expect(results[1].totalPension).toBeGreaterThan(results[0].totalPension);
      
      // 每个策略都应该有投入产出比分析
      results.forEach(result => {
        expect(result.costBenefitAnalysis.roi).toBeDefined();
        expect(result.costBenefitAnalysis.paybackPeriod).toBeDefined();
      });
    });
  });

  describe('预测功能测试', () => {
    test('应该考虑工资增长率进行预测', () => {
      const params = {
        currentAge: 30,
        retirementAge: 60,
        currentSalary: 8000,
        salaryGrowthRate: 0.05, // 5%年增长率
        socialAverageSalary: 10000,
        socialSalaryGrowthRate: 0.03, // 3%年增长率
        region: 'beijing'
      };

      const result = calculator.predictRetirementPension(params);
      
      expect(result.predictedTotalPension).toBeGreaterThan(0);
      expect(result.salaryProjection).toHaveLength(30); // 30年预测
      expect(result.assumptions.salaryGrowthRate).toBe(0.05);
      expect(result.assumptions.socialSalaryGrowthRate).toBe(0.03);
    });

    test('应该考虑通胀因素对购买力的影响', () => {
      const params = {
        currentAge: 30,
        retirementAge: 60,
        currentSalary: 8000,
        salaryGrowthRate: 0.05,
        inflationRate: 0.025, // 2.5%通胀率
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.predictRetirementPension(params);
      
      expect(result.realPurchasingPower).toBeDefined();
      expect(result.inflationAdjustedPension).toBeLessThan(result.predictedTotalPension);
      expect(result.assumptions.inflationRate).toBe(0.025);
    });

    test('应该提供不同缴费策略的长期收益对比', () => {
      const params = {
        currentAge: 30,
        retirementAge: 60,
        currentSalary: 8000,
        salaryGrowthRate: 0.05,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.comparePaymentStrategies(params);
      
      expect(result.strategies).toHaveLength(3); // minimum, average, maximum
      expect(result.strategies[0].strategy).toBe('minimum');
      expect(result.strategies[1].strategy).toBe('average');
      expect(result.strategies[2].strategy).toBe('maximum');
      
      result.strategies.forEach(strategy => {
        expect(strategy.totalContribution).toBeGreaterThan(0);
        expect(strategy.predictedPension).toBeGreaterThan(0);
        expect(strategy.roi).toBeGreaterThan(0);
      });
    });

    test('应该考虑个人账户利率变化', () => {
      const params = {
        currentAge: 30,
        retirementAge: 60,
        currentSalary: 8000,
        personalAccountInterestRates: [
          { year: 2024, rate: 0.06 },
          { year: 2025, rate: 0.055 },
          { year: 2026, rate: 0.05 }
        ],
        region: 'beijing'
      };

      const result = calculator.predictRetirementPension(params);
      
      expect(result.personalAccountProjection).toBeDefined();
      expect(result.interestRateAssumptions).toHaveLength(3);
    });
  });

  describe('边界条件和错误处理测试', () => {
    test('应该处理无效的输入参数', () => {
      expect(() => {
        calculator.calculateTotalPension({});
      }).toThrow('缺少必要参数');

      expect(() => {
        calculator.calculateTotalPension({
          retirementAge: -1,
          paymentYears: 30
        });
      }).toThrow('退休年龄必须大于0');
    });

    test('应该处理不支持的地区', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 30,
        region: 'unknown'
      };

      expect(() => {
        calculator.calculateTotalPension(params);
      }).toThrow('不支持的地区');
    });

    test('应该处理极端的缴费年限', () => {
      const params = {
        retirementAge: 60,
        paymentYears: 50, // 极长缴费年限
        averageIndexedSalary: 8000,
        socialAverageSalary: 10000,
        region: 'beijing'
      };

      const result = calculator.calculateBasicPension(params);
      expect(result.basicPension).toBeGreaterThan(0);
      expect(result.warnings).toContain('缴费年限过长');
    });
  });
});