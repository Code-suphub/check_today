/**
 * 投资收益计算器集成测试
 * 测试与配置系统和其他服务的集成
 */

const CalculatorInvestment = require('../../services/calculator-investment');
const configManager = require('../../services/config-manager');

describe('CalculatorInvestment Integration Tests', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorInvestment(configManager);
  });

  describe('配置文件集成测试', () => {
    test('应该能够加载A股投资配置', async () => {
      const config = await configManager.getConfig('investment/stock_fees/a_stock.json');
      
      expect(config).toHaveProperty('commissionRates');
      expect(config).toHaveProperty('stampTaxRate');
      expect(config).toHaveProperty('transferFeeRate');
      expect(config).toHaveProperty('minCommission');
      
      // 验证配置数据格式
      expect(config.commissionRates).toEqual({
        standard: 0.0003,
        vip: 0.0002,
        premium: 0.0001
      });
      expect(config.stampTaxRate).toBe(0.001);
      expect(config.transferFeeRate).toBe(0.00002);
    });

    test('应该能够加载港股投资配置', async () => {
      const config = await configManager.getConfig('investment/stock_fees/hk_stock_connect.json');
      
      expect(config).toHaveProperty('commissionRate');
      expect(config).toHaveProperty('stampTaxRate');
      expect(config).toHaveProperty('tradingFeeRate');
      expect(config).toHaveProperty('settlementFeeRate');
      expect(config).toHaveProperty('exchangeRateDiff');
    });

    test('应该能够加载美股投资配置', async () => {
      const config = await configManager.getConfig('investment/stock_fees/us_stock.json');
      
      expect(config).toHaveProperty('commissionStructure');
      expect(config).toHaveProperty('secFeeRate');
      expect(config).toHaveProperty('tafFeePerShare');
      expect(config).toHaveProperty('adrFees');
    });

    test('应该能够加载基金投资配置', async () => {
      const publicFundConfig = await configManager.getConfig('investment/fund_fees/public_fund.json');
      const privateFundConfig = await configManager.getConfig('investment/fund_fees/private_fund.json');
      
      expect(publicFundConfig).toHaveProperty('subscriptionFeeRates');
      expect(publicFundConfig).toHaveProperty('redemptionFeeRates');
      expect(publicFundConfig).toHaveProperty('managementFeeRates');
      
      expect(privateFundConfig).toHaveProperty('subscriptionFeeRate');
      expect(privateFundConfig).toHaveProperty('managementFeeRate');
      expect(privateFundConfig).toHaveProperty('performanceFeeRate');
    });
  });

  describe('实际计算场景集成测试', () => {
    test('应该能够完成完整的A股投资计算流程', async () => {
      const params = {
        amount: 100000,
        operation: 'buy',
        investorType: 'standard'
      };

      const result = await calculator.calculateAStockInvestment(params);

      expect(result).toHaveProperty('tradingCosts');
      expect(result).toHaveProperty('expectedReturns');
      expect(result).toHaveProperty('riskAnalysis');
      expect(result).toHaveProperty('recommendations');
      
      // 验证计算结果的合理性
      expect(result.tradingCosts.totalFees).toBeGreaterThan(0);
      expect(result.tradingCosts.feeRatio).toBeLessThan(0.01); // 费用率应小于1%
    });

    test('应该能够完成港股通投资计算', async () => {
      const params = {
        amount: 50000,
        currency: 'HKD',
        operation: 'buy',
        exchangeRate: 0.9
      };

      const result = await calculator.calculateHKStockConnectInvestment(params);

      expect(result).toHaveProperty('tradingCostsHKD');
      expect(result).toHaveProperty('tradingCostsRMB');
      expect(result).toHaveProperty('exchangeRateRisk');
      expect(result).toHaveProperty('totalCostRMB');
    });

    test('应该能够完成基金投资组合分析', async () => {
      const portfolio = [
        { type: 'equity_fund', amount: 40000, riskLevel: 'high' },
        { type: 'bond_fund', amount: 30000, riskLevel: 'low' },
        { type: 'money_market_fund', amount: 30000, riskLevel: 'low' }
      ];

      const result = await calculator.analyzePortfolio(portfolio);

      expect(result).toHaveProperty('totalInvestment');
      expect(result).toHaveProperty('riskProfile');
      expect(result).toHaveProperty('expectedReturn');
      expect(result).toHaveProperty('diversificationScore');
      expect(result).toHaveProperty('rebalancingAdvice');
    });

    test('应该能够计算期货投资保证金和风险', async () => {
      const params = {
        product: 'commodity_futures',
        contracts: 5,
        contractValue: 50000,
        marginRate: 0.08
      };

      const result = await calculator.calculateFuturesInvestment(params);

      expect(result).toHaveProperty('marginRequired');
      expect(result).toHaveProperty('leverageRatio');
      expect(result).toHaveProperty('riskExposure');
      expect(result).toHaveProperty('marginCall');
      
      // 验证保证金计算
      expect(result.marginRequired).toBe(20000); // 5 * 50000 * 0.08
      expect(result.leverageRatio).toBe(12.5); // 1 / 0.08
    });
  });

  describe('风险分析集成测试', () => {
    test('应该能够进行投资风险评估', async () => {
      const params = {
        investmentType: 'mixed_portfolio',
        amount: 200000,
        riskTolerance: 'moderate',
        investmentHorizon: 5 // 5年
      };

      const result = await calculator.assessInvestmentRisk(params);

      expect(result).toHaveProperty('riskScore');
      expect(result).toHaveProperty('volatilityEstimate');
      expect(result).toHaveProperty('maxDrawdown');
      expect(result).toHaveProperty('riskMitigationSuggestions');
      
      expect(result.riskScore).toBeGreaterThanOrEqual(1);
      expect(result.riskScore).toBeLessThanOrEqual(10);
    });

    test('应该能够计算投资组合的VaR', async () => {
      const portfolio = [
        { asset: 'stocks', weight: 0.6, volatility: 0.2 },
        { asset: 'bonds', weight: 0.3, volatility: 0.05 },
        { asset: 'commodities', weight: 0.1, volatility: 0.3 }
      ];

      const result = await calculator.calculatePortfolioVaR(portfolio, 0.05, 252);

      expect(result).toHaveProperty('dailyVaR');
      expect(result).toHaveProperty('annualVaR');
      expect(result).toHaveProperty('confidenceLevel');
      expect(result).toHaveProperty('portfolioVolatility');
    });
  });

  describe('税务计算集成测试', () => {
    test('应该能够计算投资收益税务', async () => {
      const params = {
        capitalGains: 50000,
        dividends: 10000,
        holdingPeriod: 400, // 天数
        investorType: 'individual'
      };

      const result = await calculator.calculateInvestmentTax(params);

      expect(result).toHaveProperty('capitalGainsTax');
      expect(result).toHaveProperty('dividendTax');
      expect(result).toHaveProperty('totalTax');
      expect(result).toHaveProperty('afterTaxReturn');
      expect(result).toHaveProperty('taxOptimizationSuggestions');
    });

    test('应该能够提供税务优化建议', async () => {
      const params = {
        annualIncome: 500000,
        investmentGains: 100000,
        investmentLosses: 20000,
        holdingPeriods: [100, 200, 400] // 不同持股期限
      };

      const result = await calculator.optimizeInvestmentTax(params);

      expect(result).toHaveProperty('currentTaxLiability');
      expect(result).toHaveProperty('optimizedTaxLiability');
      expect(result).toHaveProperty('potentialSavings');
      expect(result).toHaveProperty('optimizationStrategies');
    });
  });

  describe('性能和错误处理测试', () => {
    test('应该能够处理大量投资计算请求', async () => {
      const requests = Array.from({ length: 100 }, (_, i) => ({
        amount: 10000 + i * 1000,
        operation: i % 2 === 0 ? 'buy' : 'sell'
      }));

      const startTime = Date.now();
      const results = await Promise.all(
        requests.map(params => calculator.calculateAStockFees(params))
      );
      const endTime = Date.now();

      expect(results).toHaveLength(100);
      expect(endTime - startTime).toBeLessThan(5000); // 应在5秒内完成
      
      // 验证所有结果都有效
      results.forEach(result => {
        expect(result).toHaveProperty('totalFees');
        expect(result.totalFees).toBeGreaterThan(0);
      });
    });

    test('应该能够处理无效输入参数', async () => {
      const invalidParams = [
        { amount: -1000 }, // 负数金额
        { amount: 'invalid' }, // 非数字
        { operation: 'invalid' }, // 无效操作
        {} // 空参数
      ];

      for (const params of invalidParams) {
        await expect(calculator.calculateAStockFees(params))
          .rejects.toThrow();
      }
    });

    test('应该能够处理配置文件加载失败', async () => {
      const invalidConfigPath = 'investment/nonexistent.json';
      
      await expect(configManager.getConfig(invalidConfigPath))
        .rejects.toThrow();
    });
  });

  describe('数据一致性测试', () => {
    test('不同计算方法应该产生一致的结果', async () => {
      const params = {
        amount: 50000,
        commissionRate: 0.0003,
        operation: 'buy'
      };

      const result1 = await calculator.calculateAStockFees(params);
      const result2 = await calculator.calculateAStockFeesAlternative(params);

      expect(result1.totalFees).toBeCloseTo(result2.totalFees, 2);
      expect(result1.netAmount).toBeCloseTo(result2.netAmount, 2);
    });

    test('往返交易费用计算应该正确', async () => {
      const buyParams = {
        amount: 100000,
        operation: 'buy'
      };

      const sellParams = {
        amount: 100000,
        operation: 'sell'
      };

      const buyResult = await calculator.calculateAStockFees(buyParams);
      const sellResult = await calculator.calculateAStockFees(sellParams);

      const roundTripCost = buyResult.totalFees + sellResult.totalFees;
      const roundTripResult = await calculator.calculateRoundTripCost({
        amount: 100000
      });

      expect(roundTripCost).toBeCloseTo(roundTripResult.totalCost, 2);
    });
  });
});