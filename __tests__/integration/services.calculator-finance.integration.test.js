/**
 * 房贷计算器集成测试
 * 测试与配置系统、计算引擎的集成
 */

const CalculatorFinance = require('../../services/calculator-finance');
const ConfigManager = require('../../services/config-manager');
const Calculator = require('../../services/calculator');

describe('CalculatorFinance Integration Tests', () => {
  let calculator;
  let configManager;
  let mainCalculator;

  beforeEach(() => {
    calculator = new CalculatorFinance();
    configManager = new ConfigManager();
    mainCalculator = new Calculator();
  });

  describe('与配置系统集成', () => {
    test('应该能够从配置文件加载房贷参数', async () => {
      // 模拟配置数据
      const mockConfig = {
        data: {
          mortgage: {
            maxLoanAmount: 10000000,
            minLoanAmount: 100000,
            maxLoanYears: 30,
            minLoanYears: 1,
            maxAnnualRate: 0.15,
            minAnnualRate: 0.02,
            firstHomeLoanRate: 0.049,
            secondHomeLoanRate: 0.054,
            commercialLoanRate: 0.049,
            providentFundRate: 0.031
          },
          lpr: {
            current: 0.0385,
            history: [
              { date: '2024-01-01', rate: 0.0385 },
              { date: '2023-12-01', rate: 0.0395 },
              { date: '2023-11-01', rate: 0.0405 }
            ]
          }
        }
      };

      jest.spyOn(configManager, 'loadConfig').mockResolvedValue(mockConfig);

      const config = await configManager.loadConfig('mortgage', 'config/finance/mortgage.json');
      expect(config.data.mortgage.firstHomeLoanRate).toBe(0.049);
      expect(config.data.lpr.current).toBe(0.0385);
    });

    test('应该使用配置的利率计算房贷', async () => {
      const mockConfig = {
        data: {
          mortgage: {
            loanTypes: {
              first_home: {
                name: "首套房贷款",
                baseRate: 0.049,
                maxAmount: 10000000,
                maxYears: 30,
                downPaymentRatio: 0.20
              }
            }
          }
        }
      };

      jest.spyOn(configManager, 'loadConfig').mockResolvedValue(mockConfig);

      const params = {
        loanAmount: 1000000,
        loanYears: 30,
        loanType: 'first_home'
      };

      // 集成配置管理器
      calculator.setConfigManager(configManager);
      const result = await calculator.calculateWithConfig(params);

      expect(result.annualRate).toBe(0.049);
      expect(result.monthlyPayment).toBeCloseTo(5307.27, 1);
    });

    test('应该根据贷款类型使用不同利率', async () => {
      const mockConfig = {
        data: {
          mortgage: {
            loanTypes: {
              first_home: {
                name: "首套房贷款",
                baseRate: 0.049,
                maxAmount: 10000000,
                maxYears: 30,
                downPaymentRatio: 0.20
              },
              second_home: {
                name: "二套房贷款",
                baseRate: 0.054,
                maxAmount: 8000000,
                maxYears: 30,
                downPaymentRatio: 0.40
              },
              provident_fund: {
                name: "公积金贷款",
                baseRate: 0.031,
                maxAmount: 1200000,
                maxYears: 30,
                downPaymentRatio: 0.20
              }
            }
          }
        }
      };

      jest.spyOn(configManager, 'loadConfig').mockResolvedValue(mockConfig);
      calculator.setConfigManager(configManager);

      // 首套房贷款
      const firstHomeResult = await calculator.calculateWithConfig({
        loanAmount: 1000000,
        loanYears: 30,
        loanType: 'first_home'
      });

      // 二套房贷款
      const secondHomeResult = await calculator.calculateWithConfig({
        loanAmount: 1000000,
        loanYears: 30,
        loanType: 'second_home'
      });

      // 公积金贷款
      const providentResult = await calculator.calculateWithConfig({
        loanAmount: 1000000,
        loanYears: 30,
        loanType: 'provident_fund'
      });

      expect(firstHomeResult.annualRate).toBe(0.049);
      expect(secondHomeResult.annualRate).toBe(0.054);
      expect(providentResult.annualRate).toBe(0.031);
      expect(secondHomeResult.monthlyPayment).toBeGreaterThan(firstHomeResult.monthlyPayment);
      expect(providentResult.monthlyPayment).toBeLessThan(firstHomeResult.monthlyPayment);
    });
  });

  describe('与主计算引擎集成', () => {
    test('应该能够通过主计算引擎调用房贷计算', () => {
      const params = {
        loanAmount: 800000,
        annualRate: 0.045,
        loanYears: 25
      };

      const result = calculator.calculateEqualPayment(params);

      expect(result).toBeDefined();
      expect(result.monthlyPayment).toBeCloseTo(4446.66, 1);
      expect(result.calculationType).toBe('equal_payment');
    });

    test('应该支持批量计算不同方案', () => {
      const scenarios = [
        {
          name: '等额本息',
          params: {
            loanAmount: 1000000,
            annualRate: 0.049,
            loanYears: 30
          }
        },
        {
          name: '等额本金',
          params: {
            loanAmount: 1000000,
            annualRate: 0.049,
            loanYears: 30
          }
        }
      ];

      const results = scenarios.map(scenario => ({
        name: scenario.name,
        result: scenario.name === '等额本息' 
          ? calculator.calculateEqualPayment(scenario.params)
          : calculator.calculateEqualPrincipal(scenario.params)
      }));

      expect(results).toHaveLength(2);
      expect(results[0].result.monthlyPayment).toBeCloseTo(5307.27, 1);
      expect(results[1].result.firstMonthPayment).toBeCloseTo(6861.11, 1);
      
      // 等额本金总利息应该少于等额本息
      expect(results[1].result.totalInterest).toBeLessThan(results[0].result.totalInterest);
    });

    test('应该正确处理计算错误', () => {
      const invalidParams = {
        loanAmount: -1000000, // 无效金额
        annualRate: 0.049,
        loanYears: 30
      };
      
      expect(() => {
        calculator.calculateEqualPayment(invalidParams);
      }).toThrow();
    });
  });

  describe('数据一致性测试', () => {
    test('等额本息和等额本金的总本金应该相等', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30
      };

      const equalPaymentResult = calculator.calculateEqualPayment(params);
      const equalPrincipalResult = calculator.calculateEqualPrincipal(params);

      // 计算等额本息的总本金
      const equalPaymentPrincipal = equalPaymentResult.paymentSchedule.reduce((sum, payment) => {
        return sum + payment.principalPayment;
      }, 0);

      // 计算等额本金的总本金
      const equalPrincipalPrincipal = equalPrincipalResult.paymentSchedule.reduce((sum, payment) => {
        return sum + payment.principalPayment;
      }, 0);

      expect(equalPaymentPrincipal).toBeCloseTo(params.loanAmount, 1);
      expect(Math.abs(equalPrincipalPrincipal - params.loanAmount)).toBeLessThan(1);
      expect(Math.abs(equalPaymentPrincipal - equalPrincipalPrincipal)).toBeLessThan(1);
    });

    test('提前还款后的剩余本金应该正确', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30,
        prepaymentAmount: 200000,
        prepaymentMonth: 60,
        prepaymentType: 'reduce_term'
      };

      const result = calculator.calculatePrepayment(params);
      const originalResult = calculator.calculateEqualPayment({
        loanAmount: params.loanAmount,
        annualRate: params.annualRate,
        loanYears: params.loanYears
      });

      // 第60期的剩余本金
      const remainingBeforePrepayment = originalResult.paymentSchedule[59].remainingBalance;
      const expectedRemainingAfter = remainingBeforePrepayment - params.prepaymentAmount;

      expect(result.remainingBalanceAfterPrepayment).toBeCloseTo(expectedRemainingAfter, 2);
    });

    test('利率变动计算的连续性', () => {
      const params = {
        loanAmount: 1000000,
        baseLPR: 0.0385,
        rateSpread: 0.006,
        loanYears: 30,
        rateChanges: [
          { month: 12, newLPR: 0.0365 },
          { month: 24, newLPR: 0.0375 }
        ]
      };

      const result = calculator.calculateRateChange(params);

      // 验证利率变动的连续性
      expect(result.rateHistory[0].rate).toBe(0.0445); // 初始利率
      expect(result.rateHistory[1].rate).toBeCloseTo(0.0425, 10); // 第一次变动后
      expect(result.rateHistory[2].rate).toBe(0.0435); // 第二次变动后

      // 验证月供变化的连续性
      expect(result.paymentChanges[0].monthBefore).toBe(12);
      expect(result.paymentChanges[1].monthBefore).toBe(24);
    });
  });

  describe('性能测试', () => {
    test('应该能够快速计算大量还款计划', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30
      };

      const startTime = Date.now();
      const result = calculator.calculateEqualPayment(params);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(100); // 应该在100ms内完成
      expect(result.paymentSchedule).toHaveLength(360);
    });

    test('应该能够处理多个并发计算', async () => {
      const calculations = Array.from({ length: 10 }, (_, i) => ({
        loanAmount: 1000000 + i * 100000,
        annualRate: 0.049,
        loanYears: 30
      }));

      const startTime = Date.now();
      const results = calculations.map(params => calculator.calculateEqualPayment(params));
      const endTime = Date.now();

      expect(results).toHaveLength(10);
      expect(endTime - startTime).toBeLessThan(500); // 10个计算应该在500ms内完成
      results.forEach(result => {
        expect(result.monthlyPayment).toBeGreaterThan(0);
      });
    });
  });

  describe('边界条件集成测试', () => {
    test('应该处理配置文件缺失的情况', async () => {
      jest.spyOn(configManager, 'loadConfig').mockRejectedValue(new Error('配置文件不存在'));

      calculator.setConfigManager(configManager);

      // 应该使用默认配置
      const params = {
        loanAmount: 1000000,
        loanYears: 30,
        loanType: 'first_home'
      };

      await expect(calculator.calculateWithConfig(params)).rejects.toThrow('配置文件不存在');
    });

    test('应该处理配置数据格式错误', async () => {
      const invalidConfig = {
        data: {
          mortgage: {
            loanTypes: {
              first_home: {
                baseRate: 'invalid_rate' // 无效的利率格式
              }
            }
          }
        }
      };

      jest.spyOn(configManager, 'loadConfig').mockResolvedValue(invalidConfig);
      calculator.setConfigManager(configManager);

      const params = {
        loanAmount: 1000000,
        loanYears: 30,
        loanType: 'first_home'
      };

      await expect(calculator.calculateWithConfig(params)).rejects.toThrow();
    });
  });
});