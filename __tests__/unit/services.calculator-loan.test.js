/**
 * 贷款计算器单元测试
 * 测试各种贷款类型的计算功能
 */

const CalculatorLoan = require('../../services/calculator-loan');

describe('贷款计算器单元测试', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorLoan();
  });

  describe('消费贷款计算测试', () => {
    test('应该正确计算消费贷款月供 - 等额本息', async () => {
      const params = {
        principal: 100000,      // 贷款本金10万
        annualRate: 0.12,       // 年化利率12%
        termMonths: 24,         // 贷款期限24个月
        repaymentType: 'equal_installment'  // 等额本息
      };

      const result = await calculator.calculateConsumerLoan(params);

      expect(result).toBeDefined();
      expect(result.monthlyPayment).toBeCloseTo(4707.35, 1);
      expect(result.totalPayment).toBeCloseTo(112976.33, 1);
      expect(result.totalInterest).toBeCloseTo(12976.33, 1);
      expect(result.schedule).toHaveLength(24);
    });

    test('应该正确计算消费贷款月供 - 等额本金', async () => {
      const params = {
        principal: 100000,
        annualRate: 0.12,
        termMonths: 24,
        repaymentType: 'equal_principal'  // 等额本金
      };

      const result = await calculator.calculateConsumerLoan(params);

      expect(result).toBeDefined();
      expect(result.firstMonthPayment).toBeCloseTo(5166.67, 2);
      expect(result.lastMonthPayment).toBeCloseTo(4208.33, 2);
      expect(result.totalPayment).toBeCloseTo(112500, 2);
      expect(result.totalInterest).toBeCloseTo(12500, 2);
    });

    test('应该验证消费贷款利率范围', async () => {
      const lowRateParams = {
        principal: 50000,
        annualRate: 0.0385,     // 3.85%最低利率
        termMonths: 12,
        repaymentType: 'equal_installment'
      };

      const highRateParams = {
        principal: 50000,
        annualRate: 0.24,       // 24%最高利率
        termMonths: 12,
        repaymentType: 'equal_installment'
      };

      const lowResult = await calculator.calculateConsumerLoan(lowRateParams);
      const highResult = await calculator.calculateConsumerLoan(highRateParams);

      expect(lowResult.monthlyPayment).toBeLessThan(highResult.monthlyPayment);
      expect(lowResult.totalInterest).toBeLessThan(highResult.totalInterest);
    });

    test('应该处理无效参数', async () => {
      const invalidParams = {
        principal: -1000,       // 负数本金
        annualRate: 0.12,
        termMonths: 24,
        repaymentType: 'equal_installment'
      };

      await expect(calculator.calculateConsumerLoan(invalidParams))
        .rejects.toThrow('贷款本金必须大于0');
    });
  });

  describe('信用卡分期计算测试', () => {
    test('应该正确计算信用卡分期费用', async () => {
      const params = {
        amount: 10000,          // 分期金额1万
        termMonths: 12,         // 分期12期
        feeRate: 0.0075,        // 手续费率0.75%/月
        feeType: 'monthly'      // 按月收取手续费
      };

      const result = await calculator.calculateCreditCardInstallment(params);

      expect(result).toBeDefined();
      expect(result.monthlyPrincipal).toBeCloseTo(833.33, 2);
      expect(result.monthlyFee).toBeCloseTo(75, 2);
      expect(result.monthlyPayment).toBeCloseTo(908.33, 2);
      expect(result.totalFee).toBeCloseTo(900, 2);
      expect(result.actualAnnualRate).toBeCloseTo(0.18, 2);  // 实际年化利率约18%
    });

    test('应该计算一次性收取手续费的分期', async () => {
      const params = {
        amount: 10000,
        termMonths: 12,
        feeRate: 0.09,          // 一次性手续费9%
        feeType: 'upfront'      // 一次性收取
      };

      const result = await calculator.calculateCreditCardInstallment(params);

      expect(result.monthlyPrincipal).toBeCloseTo(833.33, 2);
      expect(result.upfrontFee).toBeCloseTo(900, 2);
      expect(result.firstMonthPayment).toBeCloseTo(1733.33, 2);
      expect(result.monthlyPayment).toBeCloseTo(833.33, 2);
    });

    test('应该验证分期期数限制', async () => {
      const validTerms = [3, 6, 9, 12, 18, 24];
      
      for (const term of validTerms) {
        const params = {
          amount: 5000,
          termMonths: term,
          feeRate: 0.0075,
          feeType: 'monthly'
        };

        const result = await calculator.calculateCreditCardInstallment(params);
        expect(result).toBeDefined();
        expect(result.termMonths).toBe(term);
      }
    });
  });

  describe('车贷计算测试', () => {
    test('应该正确计算新车贷款', async () => {
      const params = {
        carPrice: 200000,       // 车价20万
        downPaymentRatio: 0.3,  // 首付30%
        annualRate: 0.045,      // 年利率4.5%
        termMonths: 36,         // 贷款期限36个月
        carType: 'new',         // 新车
        loanType: 'bank'        // 银行贷款
      };

      const result = await calculator.calculateCarLoan(params);

      expect(result).toBeDefined();
      expect(result.downPayment).toBeCloseTo(60000, 2);
      expect(result.loanAmount).toBeCloseTo(140000, 2);
      expect(result.monthlyPayment).toBeCloseTo(4164.57, 1);
      expect(result.totalPayment).toBeCloseTo(149924.52, 1);
      expect(result.totalInterest).toBeCloseTo(9924.52, 1);
    });

    test('应该正确计算二手车贷款', async () => {
      const params = {
        carPrice: 150000,
        downPaymentRatio: 0.5,  // 二手车首付50%
        annualRate: 0.06,       // 二手车利率更高
        termMonths: 24,
        carType: 'used',        // 二手车
        loanType: 'bank'
      };

      const result = await calculator.calculateCarLoan(params);

      expect(result.downPayment).toBeCloseTo(75000, 2);
      expect(result.loanAmount).toBeCloseTo(75000, 2);
      expect(result.monthlyPayment).toBeCloseTo(3324.05, 1);
    });

    test('应该比较银行贷款vs厂商金融', async () => {
      const bankLoanParams = {
        carPrice: 200000,
        downPaymentRatio: 0.3,
        annualRate: 0.045,
        termMonths: 36,
        carType: 'new',
        loanType: 'bank'
      };

      const manufacturerLoanParams = {
        ...bankLoanParams,
        annualRate: 0.02,       // 厂商金融优惠利率
        loanType: 'manufacturer'
      };

      const bankResult = await calculator.calculateCarLoan(bankLoanParams);
      const manufacturerResult = await calculator.calculateCarLoan(manufacturerLoanParams);

      expect(manufacturerResult.monthlyPayment).toBeLessThan(bankResult.monthlyPayment);
      expect(manufacturerResult.totalInterest).toBeLessThan(bankResult.totalInterest);
    });
  });

  describe('装修贷计算测试', () => {
    test('应该正确计算装修贷款', async () => {
      const params = {
        amount: 150000,         // 装修贷15万
        annualRate: 0.055,      // 年利率5.5%
        termMonths: 60,         // 5年期
        repaymentType: 'equal_installment',
        loanType: 'renovation'
      };

      const result = await calculator.calculateRenovationLoan(params);

      expect(result).toBeDefined();
      expect(result.monthlyPayment).toBeCloseTo(2865.17, 1);
      expect(result.totalPayment).toBeCloseTo(171910.46, 0);
      expect(result.totalInterest).toBeCloseTo(21910.46, 0);
    });

    test('应该计算装修贷专项额度', async () => {
      const params = {
        houseValue: 2000000,    // 房屋价值200万
        maxLtvRatio: 0.8,       // 最高房价80%
        maxAmount: 300000,      // 最高额度30万
        annualRate: 0.055,
        termMonths: 60
      };

      const result = await calculator.calculateRenovationLoanLimit(params);

      expect(result.maxLoanByLtv).toBeCloseTo(1600000, 2);
      expect(result.actualMaxLoan).toBe(300000);  // 受最高额度限制
    });
  });

  describe('经营贷计算测试', () => {
    test('应该正确计算抵押经营贷', async () => {
      const params = {
        amount: 1000000,        // 经营贷100万
        annualRate: 0.04,       // 年利率4%
        termMonths: 36,
        repaymentType: 'equal_installment',
        loanType: 'business_mortgage',  // 抵押经营贷
        collateralValue: 2000000        // 抵押物价值200万
      };

      const result = await calculator.calculateBusinessLoan(params);

      expect(result).toBeDefined();
      expect(result.monthlyPayment).toBeCloseTo(29523.99, 1);
      expect(result.ltvRatio).toBeCloseTo(0.5, 2);  // 抵押率50%
    });

    test('应该正确计算信用经营贷', async () => {
      const params = {
        amount: 500000,         // 信用经营贷50万
        annualRate: 0.065,      // 信用贷利率更高6.5%
        termMonths: 24,
        repaymentType: 'equal_installment',
        loanType: 'business_credit'     // 信用经营贷
      };

      const result = await calculator.calculateBusinessLoan(params);

      expect(result.monthlyPayment).toBeCloseTo(22273.13, 1);
      expect(result.totalInterest).toBeCloseTo(34555.02, 1);
    });
  });

  describe('助学贷款计算测试', () => {
    test('应该正确计算国家助学贷款', async () => {
      const params = {
        amount: 12000,          // 年度贷款额度1.2万
        years: 4,               // 学制4年
        annualRate: 0.0315,     // 国家助学贷款利率3.15%
        graceMonths: 60,        // 宽限期5年（毕业后）
        repaymentMonths: 156    // 还款期13年
      };

      const result = await calculator.calculateStudentLoan(params);

      expect(result).toBeDefined();
      expect(result.totalLoanAmount).toBe(48000);  // 4年共贷款4.8万
      expect(result.graceMonths).toBe(60);
      expect(result.monthlyPayment).toBeCloseTo(375.38, 1);
    });

    test('应该计算助学贷款宽限期利息', async () => {
      const params = {
        amount: 12000,
        years: 4,
        annualRate: 0.0315,
        graceMonths: 60,
        repaymentMonths: 156,
        gracePeriodInterest: true  // 宽限期计息
      };

      const result = await calculator.calculateStudentLoan(params);

      expect(result.gracePeriodInterest).toBeGreaterThan(0);
      expect(result.totalInterestWithGrace).toBeGreaterThan(result.totalInterest);
    });

    test('应该验证助学贷款额度限制', async () => {
      const params = {
        amount: 16000,          // 超过年度限额
        years: 4,
        annualRate: 0.0315,
        graceMonths: 60,
        repaymentMonths: 156
      };

      await expect(calculator.calculateStudentLoan(params))
        .rejects.toThrow('年度贷款额度不能超过12000元');
    });
  });

  describe('贷款对比分析测试', () => {
    test('应该提供不同贷款方案对比', async () => {
      const loans = [
        {
          name: '银行消费贷',
          principal: 100000,
          annualRate: 0.08,
          termMonths: 24,
          repaymentType: 'equal_installment',
          type: 'consumer'
        },
        {
          name: '信用卡分期',
          amount: 100000,
          termMonths: 24,
          feeRate: 0.0075,
          feeType: 'monthly',
          type: 'credit_card'
        }
      ];

      const comparison = await calculator.compareLoanOptions(loans);

      expect(comparison).toBeDefined();
      expect(comparison).toHaveLength(2);
      expect(comparison[0].totalCost).toBeDefined();
      expect(comparison[1].totalCost).toBeDefined();
    });
  });

  describe('边界条件和错误处理测试', () => {
    test('应该处理零利率贷款', async () => {
      const params = {
        principal: 100000,
        annualRate: 0,          // 零利率
        termMonths: 12,
        repaymentType: 'equal_installment'
      };

      const result = await calculator.calculateConsumerLoan(params);

      expect(result.monthlyPayment).toBeCloseTo(8333.33, 2);
      expect(result.totalInterest).toBe(0);
    });

    test('应该验证贷款期限限制', async () => {
      const params = {
        principal: 100000,
        annualRate: 0.12,
        termMonths: 361,        // 超过30年
        repaymentType: 'equal_installment'
      };

      await expect(calculator.calculateConsumerLoan(params))
        .rejects.toThrow('贷款期限不能超过30年');
    });

    test('应该验证利率范围', async () => {
      const params = {
        principal: 100000,
        annualRate: 0.25,       // 超过24%上限
        termMonths: 24,
        repaymentType: 'equal_installment'
      };

      await expect(calculator.calculateConsumerLoan(params))
        .rejects.toThrow('消费贷款年利率不能超过24%');
    });
  });
});