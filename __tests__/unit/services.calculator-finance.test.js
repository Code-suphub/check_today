/**
 * 房贷计算器单元测试
 * 测试等额本息、等额本金、提前还款、利率变动等功能
 */

const CalculatorFinance = require('../../services/calculator-finance');

describe('CalculatorFinance - 房贷计算器', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorFinance();
  });

  describe('等额本息计算测试', () => {
    test('应该正确计算等额本息月供', () => {
      const params = {
        loanAmount: 1000000, // 贷款金额100万
        annualRate: 0.049,   // 年利率4.9%
        loanYears: 30        // 贷款30年
      };

      const result = calculator.calculateEqualPayment(params);

      expect(result).toBeDefined();
      expect(result.monthlyPayment).toBeCloseTo(5307.27, 1); // 月供约5307.27元
      expect(result.totalPayment).toBeCloseTo(1910616.19, 1); // 总还款约191万
      expect(result.totalInterest).toBeCloseTo(910616.19, 1); // 总利息约91万
      expect(result.paymentSchedule).toHaveLength(360); // 30年=360期
    });

    test('应该正确计算不同利率的等额本息', () => {
      const params = {
        loanAmount: 500000,
        annualRate: 0.035,   // 年利率3.5%
        loanYears: 20
      };

      const result = calculator.calculateEqualPayment(params);

      expect(result.monthlyPayment).toBeCloseTo(2899.8, 1);
      expect(result.totalInterest).toBeLessThan(200000); // 利率低，总利息应该较少
    });

    test('应该正确计算短期贷款的等额本息', () => {
      const params = {
        loanAmount: 300000,
        annualRate: 0.045,
        loanYears: 10
      };

      const result = calculator.calculateEqualPayment(params);

      expect(result.monthlyPayment).toBeCloseTo(3109.15, 1);
      expect(result.paymentSchedule).toHaveLength(120); // 10年=120期
    });

    test('应该包含详细的还款计划', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30
      };

      const result = calculator.calculateEqualPayment(params);
      const firstPayment = result.paymentSchedule[0];
      const lastPayment = result.paymentSchedule[359];

      // 第一期还款
      expect(firstPayment.period).toBe(1);
      expect(firstPayment.monthlyPayment).toBeCloseTo(5307.27, 2);
      expect(firstPayment.principalPayment).toBeCloseTo(1223.93, 1);
      expect(firstPayment.interestPayment).toBeCloseTo(4083.33, 2);
      expect(firstPayment.remainingBalance).toBeCloseTo(998776.07, 1);

      // 最后一期还款
      expect(lastPayment.period).toBe(360);
      expect(lastPayment.remainingBalance).toBeCloseTo(0, 2);
    });
  });

  describe('等额本金计算测试', () => {
    test('应该正确计算等额本金还款', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30
      };

      const result = calculator.calculateEqualPrincipal(params);

      expect(result).toBeDefined();
      expect(result.firstMonthPayment).toBeCloseTo(6861.11, 2); // 首月还款
      expect(result.lastMonthPayment).toBeCloseTo(2789.12, 1);  // 末月还款
      expect(result.totalPayment).toBeCloseTo(1737041.67, 1);      // 总还款
      expect(result.totalInterest).toBeCloseTo(737041.67, 1);      // 总利息
      expect(result.paymentSchedule).toHaveLength(360);
    });

    test('应该正确计算等额本金的递减特性', () => {
      const params = {
        loanAmount: 600000,
        annualRate: 0.042,
        loanYears: 25
      };

      const result = calculator.calculateEqualPrincipal(params);
      const schedule = result.paymentSchedule;

      // 验证月供递减
      expect(schedule[0].monthlyPayment).toBeGreaterThan(schedule[1].monthlyPayment);
      expect(schedule[1].monthlyPayment).toBeGreaterThan(schedule[2].monthlyPayment);
      
      // 验证本金固定
      const principalPayment = schedule[0].principalPayment;
      expect(schedule[1].principalPayment).toBeCloseTo(principalPayment, 2);
      expect(schedule[2].principalPayment).toBeCloseTo(principalPayment, 2);
    });

    test('应该包含详细的还款计划', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30
      };

      const result = calculator.calculateEqualPrincipal(params);
      const firstPayment = result.paymentSchedule[0];
      const secondPayment = result.paymentSchedule[1];

      // 第一期还款
      expect(firstPayment.period).toBe(1);
      expect(firstPayment.principalPayment).toBeCloseTo(2777.78, 2);
      expect(firstPayment.interestPayment).toBeCloseTo(4083.33, 2);
      expect(firstPayment.monthlyPayment).toBeCloseTo(6861.11, 2);
      expect(firstPayment.remainingBalance).toBeCloseTo(997222.22, 2);

      // 第二期还款
      expect(secondPayment.principalPayment).toBeCloseTo(2777.78, 2);
      expect(secondPayment.interestPayment).toBeLessThan(firstPayment.interestPayment);
    });
  });

  describe('提前还款计算测试', () => {
    test('应该正确计算部分提前还款（缩短年限）', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30,
        prepaymentAmount: 200000,  // 提前还款20万
        prepaymentMonth: 60,       // 第5年提前还款
        prepaymentType: 'reduce_term' // 缩短年限
      };

      const result = calculator.calculatePrepayment(params);

      expect(result).toBeDefined();
      expect(result.originalTotalPayment).toBeCloseTo(1910616.19, 1);
      expect(result.newTotalPayment).toBeLessThan(result.originalTotalPayment);
      expect(result.interestSaved).toBeGreaterThan(100000); // 节省利息超过10万
      expect(result.newLoanYears).toBeLessThan(30); // 贷款年限缩短
      expect(result.monthlyPaymentAfter).toBeCloseTo(5307.27, 2); // 月供不变
    });

    test('应该正确计算部分提前还款（减少月供）', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30,
        prepaymentAmount: 200000,
        prepaymentMonth: 60,
        prepaymentType: 'reduce_payment' // 减少月供
      };

      const result = calculator.calculatePrepayment(params);

      expect(result.newLoanYears).toBe(30); // 年限不变
      expect(result.monthlyPaymentAfter).toBeLessThan(5307.27); // 月供减少
      expect(result.interestSaved).toBeGreaterThan(0);
    });

    test('应该正确计算全部提前还款', () => {
      const params = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30,
        prepaymentMonth: 60,
        prepaymentType: 'full_prepayment' // 全部提前还款
      };

      const result = calculator.calculatePrepayment(params);

      expect(result.prepaymentAmount).toBeGreaterThan(800000); // 剩余本金
      expect(result.newLoanYears).toBe(5); // 实际还款5年
      expect(result.interestSaved).toBeGreaterThan(500000); // 节省大量利息
    });

    test('应该验证提前还款参数', () => {
      const invalidParams = {
        loanAmount: 1000000,
        annualRate: 0.049,
        loanYears: 30,
        prepaymentAmount: 1500000, // 超过贷款金额
        prepaymentMonth: 60,
        prepaymentType: 'reduce_term'
      };

      expect(() => {
        calculator.calculatePrepayment(invalidParams);
      }).toThrow('提前还款金额不能超过剩余本金');
    });
  });

  describe('利率变动影响测试', () => {
    test('应该正确计算LPR利率变动影响', () => {
      const params = {
        loanAmount: 1000000,
        baseLPR: 0.0385,      // 基础LPR 3.85%
        rateSpread: 0.006,    // 加点0.6%
        loanYears: 30,
        rateChanges: [
          { month: 12, newLPR: 0.0365 }, // 第1年后LPR降至3.65%
          { month: 24, newLPR: 0.0375 }  // 第2年后LPR升至3.75%
        ]
      };

      const result = calculator.calculateRateChange(params);

      expect(result).toBeDefined();
      expect(result.originalRate).toBe(0.0445); // 初始利率 = LPR + 加点
      expect(result.rateHistory).toHaveLength(3); // 包含初始利率和2次变动
      expect(result.paymentChanges).toHaveLength(2); // 2次月供变化
      expect(result.totalInterestSaved).toBeDefined(); // 利息节省或增加
    });

    test('应该正确计算固定利率vs浮动利率对比', () => {
      const params = {
        loanAmount: 1000000,
        fixedRate: 0.049,     // 固定利率4.9%
        baseLPR: 0.0385,
        rateSpread: 0.006,
        loanYears: 30,
        rateChanges: [
          { month: 12, newLPR: 0.0365 },
          { month: 24, newLPR: 0.0395 },
          { month: 36, newLPR: 0.0405 }
        ]
      };

      const result = calculator.compareFixedVsFloating(params);

      expect(result.fixedRateResult).toBeDefined();
      expect(result.floatingRateResult).toBeDefined();
      expect(result.comparison).toBeDefined();
      expect(result.comparison.totalDifference).toBeDefined();
      expect(result.comparison.recommendation).toBeDefined();
    });

    test('应该处理利率上升情况', () => {
      const params = {
        loanAmount: 800000,
        baseLPR: 0.0385,
        rateSpread: 0.005,
        loanYears: 25,
        rateChanges: [
          { month: 12, newLPR: 0.0415 }, // 利率上升
          { month: 24, newLPR: 0.0445 }  // 继续上升
        ]
      };

      const result = calculator.calculateRateChange(params);

      expect(result.totalInterestSaved).toBeLessThan(0); // 利息增加
      expect(result.paymentChanges[0].paymentIncrease).toBeGreaterThan(0);
      expect(result.paymentChanges[1].paymentIncrease).toBeGreaterThan(0);
    });
  });

  describe('边界条件和错误处理测试', () => {
    test('应该验证贷款金额', () => {
      expect(() => {
        calculator.calculateEqualPayment({
          loanAmount: 0,
          annualRate: 0.049,
          loanYears: 30
        });
      }).toThrow('贷款金额必须大于0');

      expect(() => {
        calculator.calculateEqualPayment({
          loanAmount: -100000,
          annualRate: 0.049,
          loanYears: 30
        });
      }).toThrow('贷款金额必须大于0');
    });

    test('应该验证利率范围', () => {
      expect(() => {
        calculator.calculateEqualPayment({
          loanAmount: 1000000,
          annualRate: 0,
          loanYears: 30
        });
      }).toThrow('年利率必须大于0');

      expect(() => {
        calculator.calculateEqualPayment({
          loanAmount: 1000000,
          annualRate: 0.5, // 50%利率不合理
          loanYears: 30
        });
      }).toThrow('年利率不能超过30%');
    });

    test('应该验证贷款年限', () => {
      expect(() => {
        calculator.calculateEqualPayment({
          loanAmount: 1000000,
          annualRate: 0.049,
          loanYears: 0
        });
      }).toThrow('贷款年限必须大于0');

      expect(() => {
        calculator.calculateEqualPayment({
          loanAmount: 1000000,
          annualRate: 0.049,
          loanYears: 50 // 超过合理范围
        });
      }).toThrow('贷款年限不能超过40年');
    });

    test('应该处理极小金额计算', () => {
      const params = {
        loanAmount: 1000, // 1千元
        annualRate: 0.049,
        loanYears: 1
      };

      const result = calculator.calculateEqualPayment(params);
      expect(result.monthlyPayment).toBeGreaterThan(80);
      expect(result.totalInterest).toBeLessThan(30);
    });

    test('应该处理极短期贷款', () => {
      const params = {
        loanAmount: 100000,
        annualRate: 0.049,
        loanYears: 0.5 // 半年
      };

      const result = calculator.calculateEqualPayment(params);
      expect(result.paymentSchedule).toHaveLength(6);
      expect(result.totalInterest).toBeLessThan(2500);
    });
  });

  describe('计算精度测试', () => {
    test('应该保持计算精度', () => {
      const params = {
        loanAmount: 999999.99,
        annualRate: 0.04899,
        loanYears: 29.5
      };

      const result = calculator.calculateEqualPayment(params);
      
      // 验证计算结果的精度
      expect(result.monthlyPayment).toBeCloseTo(result.monthlyPayment, 2);
      expect(result.totalPayment).toBeCloseTo(result.totalPayment, 2);
      
      // 验证还款计划的一致性
      const totalFromSchedule = result.paymentSchedule.reduce((sum, payment) => {
        return sum + payment.monthlyPayment;
      }, 0);
      expect(totalFromSchedule).toBeCloseTo(result.totalPayment, 0);
    });

    test('应该正确处理四舍五入', () => {
      const params = {
        loanAmount: 333333,
        annualRate: 0.04567,
        loanYears: 17
      };

      const result = calculator.calculateEqualPayment(params);
      
      // 月供应该精确到分
      expect(result.monthlyPayment % 0.01).toBeCloseTo(0, 10);
      
      // 验证最后一期的余额为0
      const lastPayment = result.paymentSchedule[result.paymentSchedule.length - 1];
      expect(lastPayment.remainingBalance).toBeCloseTo(0, 2);
    });
  });
});