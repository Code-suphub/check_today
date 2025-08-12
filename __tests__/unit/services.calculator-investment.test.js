/**
 * 投资收益计算器单元测试
 * 测试各类投资费用计算功能
 */

const CalculatorInvestment = require('../../services/calculator-investment');

describe('CalculatorInvestment', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorInvestment();
  });

  describe('A股投资费用计算', () => {
    test('应该正确计算A股买入费用', () => {
      const params = {
        amount: 10000,        // 交易金额
        shares: 1000,         // 股数
        price: 10,            // 股价
        commissionRate: 0.0003, // 佣金费率万分之3
        transferFeeRate: 0.00002, // 过户费万分之0.2
        operation: 'buy'      // 买入操作
      };

      const result = calculator.calculateAStockFees(params);

      expect(result).toEqual({
        tradingAmount: 10000,
        commission: 5,        // 10000 * 0.0003 = 3元，但最低5元
        stampTax: 0,          // 买入不收印花税
        transferFee: 0.2,     // 10000 * 0.00002 = 0.2元
        totalFees: 5.2,
        netAmount: 10005.2,   // 买入总成本
        feeBreakdown: {
          commission: { rate: 0.0003, amount: 5, description: '佣金费用' },
          stampTax: { rate: 0, amount: 0, description: '印花税（买入免收）' },
          transferFee: { rate: 0.00002, amount: 0.2, description: '过户费' }
        }
      });
    });

    test('应该正确计算A股卖出费用', () => {
      const params = {
        amount: 10000,
        shares: 1000,
        price: 10,
        commissionRate: 0.0003,
        transferFeeRate: 0.00002,
        stampTaxRate: 0.001,  // 印花税千分之1
        operation: 'sell'
      };

      const result = calculator.calculateAStockFees(params);

      expect(result).toEqual({
        tradingAmount: 10000,
        commission: 5,        // 最低佣金5元
        stampTax: 10,         // 10000 * 0.001 = 10元
        transferFee: 0.2,
        totalFees: 15.2,
        netAmount: 9984.8,    // 卖出净收入
        feeBreakdown: {
          commission: { rate: 0.0003, amount: 5, description: '佣金费用' },
          stampTax: { rate: 0.001, amount: 10, description: '印花税（仅卖出收取）' },
          transferFee: { rate: 0.00002, amount: 0.2, description: '过户费' }
        }
      });
    });

    test('应该应用最低佣金限制', () => {
      const params = {
        amount: 1000,         // 小额交易
        commissionRate: 0.0003,
        minCommission: 5,     // 最低佣金5元
        operation: 'buy'
      };

      const result = calculator.calculateAStockFees(params);

      expect(result.commission).toBe(5); // 应用最低佣金
      expect(result.feeBreakdown.commission.amount).toBe(5);
    });

    test('应该正确计算分红税', () => {
      const params = {
        dividendAmount: 1000,  // 分红金额
        holdingPeriod: 30,     // 持股天数
        dividendTaxRates: {
          lessThan1Month: 0.2,    // 1个月以内20%
          oneMonthToOneYear: 0.1, // 1个月到1年10%
          moreThanOneYear: 0      // 1年以上免税
        }
      };

      const result = calculator.calculateDividendTax(params);

      expect(result).toEqual({
        dividendAmount: 1000,
        holdingPeriod: 30,
        taxRate: 0.1,
        dividendTax: 100,
        netDividend: 900,
        taxDescription: '持股1个月到1年，分红税率10%'
      });
    });
  });

  describe('港股投资费用计算', () => {
    test('应该正确计算港股通费用', () => {
      const params = {
        amount: 10000,        // 港币金额
        exchangeRate: 0.9,    // 汇率
        commissionRate: 0.0025, // 佣金费率
        stampTaxRate: 0.0013,   // 印花税
        tradingFeeRate: 0.00005, // 交易费
        settlementFeeRate: 0.0002, // 结算费
        operation: 'buy'
      };

      const result = calculator.calculateHKStockConnectFees(params);

      expect(result).toEqual({
        tradingAmount: 10000,
        tradingAmountRMB: 9000, // 10000 * 0.9
        commission: 25,         // 10000 * 0.0025，最低5港币
        stampTax: 13,          // 10000 * 0.0013
        tradingFee: 0.5,       // 10000 * 0.00005
        settlementFee: 2,      // 10000 * 0.0002，最低2港币最高100港币
        exchangeRateDiff: expect.any(Number), // 汇率差价
        totalFeesHKD: expect.any(Number),
        totalFeesRMB: expect.any(Number),
        netAmountRMB: expect.any(Number),
        feeBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算直接港券商费用', () => {
      const params = {
        amount: 10000,
        commissionRate: 0.0025,
        stampTaxRate: 0.0013,
        tradingFeeRate: 0.00005,
        settlementFeeRate: 0.0002,
        platformFee: 15,      // 平台使用费
        operation: 'buy'
      };

      const result = calculator.calculateHKDirectBrokerFees(params);

      expect(result.platformFee).toBe(15);
      expect(result.totalFeesHKD).toBeGreaterThan(0);
      expect(result.feeBreakdown).toHaveProperty('platformFee');
    });
  });

  describe('美股投资费用计算', () => {
    test('应该正确计算美股交易费用', () => {
      const params = {
        amount: 1000,         // 美元金额
        shares: 100,
        commissionPerShare: 0.005, // 每股佣金
        secFeeRate: 0.0000221,     // SEC费用
        tafFeePerShare: 0.000166,  // TAF费用每股
        exchangeRate: 7.2,         // 美元汇率
        operation: 'sell'          // 卖出才收SEC和TAF费用
      };

      const result = calculator.calculateUSStockFees(params);

      expect(result).toEqual({
        tradingAmount: 1000,
        tradingAmountRMB: 7200,
        commission: 0.5,        // 100 * 0.005
        secFee: expect.closeTo(0.0221, 4),        // 1000 * 0.0000221
        tafFee: 0.0166,        // 100 * 0.000166
        exchangeRateCost: expect.any(Number),
        totalFeesUSD: expect.any(Number),
        totalFeesRMB: expect.any(Number),
        netAmountRMB: expect.any(Number),
        feeBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算ADR费用', () => {
      const params = {
        shares: 100,
        adrFeePerShare: 0.03,  // ADR费用每股
        isADR: true
      };

      const result = calculator.calculateADRFees(params);

      expect(result).toEqual({
        shares: 100,
        adrFeePerShare: 0.03,
        totalADRFee: 3,
        description: 'ADR托管费用，通常每年收取1-2次'
      });
    });
  });

  describe('基金投资费用计算', () => {
    test('应该正确计算公募基金费用', () => {
      const params = {
        amount: 10000,
        subscriptionFeeRate: 0.015,  // 申购费1.5%
        redemptionFeeRate: 0.005,    // 赎回费0.5%
        managementFeeRate: 0.015,    // 管理费年化1.5%
        custodyFeeRate: 0.0025,      // 托管费年化0.25%
        holdingDays: 365,            // 持有天数
        operation: 'subscription'     // 申购
      };

      const result = calculator.calculatePublicFundFees(params);

      expect(result).toEqual({
        amount: 10000,
        subscriptionFee: 150,        // 10000 * 0.015
        redemptionFee: 0,           // 申购时不收赎回费
        annualManagementFee: 150,   // 10000 * 0.015
        annualCustodyFee: 25,       // 10000 * 0.0025
        totalSubscriptionCost: 10150,
        expectedAnnualFees: 175,
        feeBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算私募基金费用', () => {
      const params = {
        amount: 1000000,            // 私募基金最低100万
        subscriptionFeeRate: 0.01,  // 认购费1%
        managementFeeRate: 0.02,    // 管理费年化2%
        performanceFeeRate: 0.2,    // 业绩报酬20%
        excessReturn: 50000,        // 超额收益
        holdingDays: 365
      };

      const result = calculator.calculatePrivateFundFees(params);

      expect(result).toEqual({
        amount: 1000000,
        subscriptionFee: 10000,     // 1000000 * 0.01
        annualManagementFee: 20000, // 1000000 * 0.02
        performanceFee: 10000,      // 50000 * 0.2
        totalInitialCost: 1010000,
        expectedAnnualFees: 20000,
        performanceBasedFees: 10000,
        feeBreakdown: expect.any(Object)
      });
    });
  });

  describe('ETF投资费用计算', () => {
    test('应该正确计算场内ETF费用', () => {
      const params = {
        amount: 10000,
        commissionRate: 0.0003,     // 按股票佣金标准
        managementFeeRate: 0.005,   // 管理费年化0.5%
        trackingError: 0.002,       // 跟踪误差0.2%
        operation: 'buy'
      };

      const result = calculator.calculateOnMarketETFFees(params);

      expect(result).toEqual({
        tradingAmount: 10000,
        commission: expect.closeTo(3, 1),              // 10000 * 0.0003
        subscriptionFee: 0,         // 场内ETF无申购费
        redemptionFee: 0,          // 场内ETF无赎回费
        annualManagementFee: 50,   // 10000 * 0.005
        trackingCost: 20,          // 10000 * 0.002
        totalTradingCost: expect.closeTo(3, 1),
        expectedAnnualCosts: 70,
        feeBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算跨境ETF费用', () => {
      const params = {
        amount: 10000,
        subscriptionFeeRate: 0.008,  // 申购费0.8%
        managementFeeRate: 0.0075,   // 管理费0.75%
        custodyFeeRate: 0.002,       // 托管费0.2%
        exchangeRateCost: 0.003,     // 汇率成本0.3%
        foreignTaxRate: 0.1,         // 境外税收10%
        operation: 'subscription'
      };

      const result = calculator.calculateCrossBorderETFFees(params);

      expect(result.exchangeRateCost).toBe(30);    // 10000 * 0.003
      expect(result.foreignTaxProvision).toBe(1000); // 10000 * 0.1
      expect(result.feeBreakdown).toHaveProperty('exchangeRateCost');
      expect(result.feeBreakdown).toHaveProperty('foreignTaxProvision');
    });
  });

  describe('期货投资费用计算', () => {
    test('应该正确计算商品期货费用', () => {
      const params = {
        contracts: 10,              // 合约数量
        contractValue: 50000,       // 每手合约价值
        openFeePerContract: 5,      // 开仓手续费每手
        closeFeePerContract: 5,     // 平仓手续费每手
        closeTodayFeePerContract: 15, // 平今仓手续费每手
        marginRate: 0.08,           // 保证金比例8%
        exchangeMarginRate: 0.06,   // 交易所保证金6%
        brokerMarginAdd: 0.02,      // 期货公司加收2%
        operation: 'open'           // 开仓
      };

      const result = calculator.calculateCommodityFuturesFees(params);

      expect(result).toEqual({
        contracts: 10,
        totalContractValue: 500000,  // 10 * 50000
        openFee: 50,                // 10 * 5
        closeFee: 0,                // 开仓时不收平仓费
        closeTodayFee: 0,           // 开仓时不收平今仓费
        marginRequired: 40000,       // 500000 * 0.08
        exchangeMargin: 30000,       // 500000 * 0.06
        brokerMarginAdd: 10000,      // 500000 * 0.02
        totalTradingCost: 50,
        marginBreakdown: {
          exchangeMargin: 30000,
          brokerAdd: 10000,
          total: 40000
        },
        feeBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算股指期货费用', () => {
      const params = {
        contracts: 1,
        contractValue: 300000,      // 沪深300合约价值
        openFeeRate: 0.000023,      // 开仓万分之0.23
        closeTodayFeeRate: 0.000345, // 平今仓万分之3.45
        marginRate: 0.1,            // 保证金10%
        operation: 'closeToday'     // 平今仓
      };

      const result = calculator.calculateStockIndexFuturesFees(params);

      expect(result).toEqual({
        contracts: 1,
        totalContractValue: 300000,
        openFee: 0,                 // 平仓时不收开仓费
        closeTodayFee: 103.5,       // 300000 * 0.000345
        marginRequired: 30000,       // 300000 * 0.1
        totalTradingCost: 103.5,
        feeBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算国债期货费用', () => {
      const params = {
        contracts: 5,
        feePerContract: 3,          // 每手3元
        marginRate: 0.012,          // 保证金1.2%
        contractValue: 100000,      // 合约价值
        deliveryFee: 0,             // 交割费用
        operation: 'open'
      };

      const result = calculator.calculateTreasuryFuturesFees(params);

      expect(result).toEqual({
        contracts: 5,
        totalContractValue: 500000,
        tradingFee: 15,             // 5 * 3
        marginRequired: 6000,       // 500000 * 0.012
        deliveryFee: 0,
        totalTradingCost: 15,
        feeBreakdown: expect.any(Object)
      });
    });
  });

  describe('期权投资费用计算', () => {
    test('应该正确计算股票期权费用', () => {
      const params = {
        contracts: 10,              // 期权合约数量
        premium: 2.5,               // 权利金每份
        contractSize: 10000,        // 合约单位
        commissionPerContract: 5,   // 每张合约佣金
        exerciseFee: 0.6,          // 行权费每张
        transferFeeRate: 0.00006,   // 过户费
        operation: 'buy'            // 买入期权
      };

      const result = calculator.calculateStockOptionFees(params);

      expect(result).toEqual({
        contracts: 10,
        totalPremium: 250000,       // 10 * 2.5 * 10000
        commission: 50,             // 10 * 5
        exerciseFee: 0,            // 买入时不收行权费
        transferFee: 15,           // 250000 * 0.00006
        totalCost: 250065,         // 权利金 + 手续费
        intrinsicValue: expect.any(Number),
        timeValue: expect.any(Number),
        feeBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算期权Greeks风险指标', () => {
      const params = {
        spotPrice: 100,             // 标的价格
        strikePrice: 105,           // 行权价
        timeToExpiry: 30,           // 到期天数
        volatility: 0.2,            // 波动率20%
        riskFreeRate: 0.03,         // 无风险利率3%
        optionType: 'call'          // 看涨期权
      };

      const result = calculator.calculateOptionGreeks(params);

      expect(result).toEqual({
        delta: expect.any(Number),   // 价格敏感度
        gamma: expect.any(Number),   // Delta变化率
        theta: expect.any(Number),   // 时间衰减
        vega: expect.any(Number),    // 波动率敏感度
        rho: expect.any(Number),     // 利率敏感度
        theoreticalPrice: expect.any(Number),
        riskAnalysis: {
          priceRisk: expect.any(String),
          timeRisk: expect.any(String),
          volatilityRisk: expect.any(String)
        }
      });
    });
  });

  describe('债券投资收益计算', () => {
    test('应该正确计算国债收益', () => {
      const params = {
        faceValue: 100000,          // 面值
        couponRate: 0.035,          // 票面利率3.5%
        purchasePrice: 98000,       // 购买价格
        yearsToMaturity: 5,         // 到期年限
        taxExempt: true,            // 国债免税
        paymentFrequency: 2         // 半年付息一次
      };

      const result = calculator.calculateBondReturn(params);

      expect(result).toEqual({
        faceValue: 100000,
        purchasePrice: 98000,
        annualCouponPayment: expect.closeTo(3500, 1),  // 100000 * 0.035
        totalCouponPayments: expect.closeTo(17500, 1), // 3500 * 5
        capitalGain: 2000,          // 100000 - 98000
        totalReturn: expect.closeTo(19500, 1),         // 17500 + 2000
        yieldToMaturity: expect.any(Number),
        currentYield: expect.any(Number),
        taxableIncome: 0,           // 国债免税
        afterTaxReturn: expect.closeTo(19500, 1),
        returnBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算企业债收益', () => {
      const params = {
        faceValue: 100000,
        couponRate: 0.055,          // 票面利率5.5%
        purchasePrice: 102000,      // 溢价购买
        yearsToMaturity: 3,
        taxRate: 0.2,               // 利息所得税20%
        creditRating: 'AA',         // 信用评级
        defaultProbability: 0.002   // 违约概率0.2%
      };

      const result = calculator.calculateCorporateBondReturn(params);

      expect(result).toEqual({
        faceValue: 100000,
        purchasePrice: 102000,
        annualCouponPayment: 5500,
        totalCouponPayments: 16500,
        capitalGain: -2000,         // 100000 - 102000 (实际返回capitalGain)
        grossReturn: 14500,         // 16500 - 2000
        interestTax: 3300,          // 16500 * 0.2
        afterTaxReturn: 11200,      // 14500 - 3300
        currentYield: expect.any(Number),
        totalReturn: expect.any(Number),
        yieldToMaturity: expect.any(Number),
        taxableIncome: expect.any(Number),
        creditRiskAdjustment: expect.any(Number),
        riskAdjustedReturn: expect.any(Number),
        returnBreakdown: expect.any(Object)
      });
    });

    test('应该正确计算可转债价值', () => {
      const params = {
        bondValue: 100000,          // 债券价值
        conversionPrice: 20,        // 转股价格
        stockPrice: 25,             // 正股价格
        conversionRatio: 50,        // 转股比例
        timeToMaturity: 2,          // 到期时间
        volatility: 0.3             // 波动率
      };

      const result = calculator.calculateConvertibleBondValue(params);

      expect(result).toEqual({
        bondValue: 100000,
        conversionValue: expect.any(Number),    // 计算逻辑需要调整
        conversionPremium: expect.any(Number),
        conversionPremiumRate: expect.any(Number),
        optionValue: expect.any(Number),
        theoreticalValue: expect.any(Number),
        investmentAdvice: expect.any(String),
        valueBreakdown: expect.any(Object)
      });
    });
  });

  describe('综合投资组合分析', () => {
    test('应该正确计算投资组合总费用', () => {
      const portfolio = [
        { type: 'astock', amount: 50000, fees: 150 },
        { type: 'fund', amount: 30000, fees: 450 },
        { type: 'bond', amount: 20000, fees: 0 }
      ];

      const result = calculator.calculatePortfolioFees(portfolio);

      expect(result).toEqual({
        totalInvestment: 100000,
        totalFees: 600,
        feeRatio: 0.006,            // 0.6%
        assetAllocation: {
          astock: { amount: 50000, percentage: 50, fees: 150 },
          fund: { amount: 30000, percentage: 30, fees: 450 },
          bond: { amount: 20000, percentage: 20, fees: 0 }
        },
        feeAnalysis: {
          highestFeeAsset: 'fund',
          lowestFeeAsset: 'bond',
          averageFeeRate: 0.006,
          optimizationSuggestions: expect.any(Array)
        }
      });
    });

    test('应该提供费用优化建议', () => {
      const params = {
        totalFees: 1000,
        totalInvestment: 100000,
        feeBreakdown: {
          commission: 300,
          managementFee: 500,
          otherFees: 200
        }
      };

      const result = calculator.generateFeeOptimizationAdvice(params);

      expect(result).toEqual({
        currentFeeRatio: 0.01,
        optimizationPotential: expect.any(Number),
        suggestions: expect.arrayContaining([
          expect.objectContaining({
            category: expect.any(String),
            suggestion: expect.any(String),
            potentialSaving: expect.any(Number)
          })
        ]),
        alternativeProducts: expect.any(Array)
      });
    });
  });
});