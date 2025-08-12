/**
 * 贷款计算器集成测试
 * 测试与配置系统和其他服务的集成
 */

const CalculatorLoan = require('../../services/calculator-loan');
const configManager = require('../../services/config-manager');

describe('贷款计算器集成测试', () => {
  let calculator;

  beforeEach(() => {
    calculator = new CalculatorLoan(configManager);
  });

  describe('配置文件集成测试', () => {
    test('应该从配置文件加载贷款利率', async () => {
      // 测试默认配置加载
      const config = calculator.getDefaultConfig('finance/loan/consumer_loan');
      
      expect(config).toBeDefined();
      expect(config.data).toBeDefined();
      expect(config.data.rateRange).toBeDefined();
      expect(config.data.termOptions).toBeDefined();
    });

    test('应该从配置文件加载信用卡分期费率', async () => {
      const config = calculator.getDefaultConfig('finance/loan/credit_card');
      
      expect(config).toBeDefined();
      expect(config.data).toBeDefined();
      expect(config.data.availableTerms).toBeDefined();
      expect(config.data.feeRates).toBeDefined();
    });

    test('应该从配置文件加载车贷政策', async () => {
      // 测试配置文件是否存在
      const fs = require('fs');
      const path = require('path');
      const configPath = path.join(__dirname, '../../config/finance/loan/car_loan.json');
      
      expect(fs.existsSync(configPath)).toBe(true);
      
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      expect(config).toBeDefined();
      expect(config.data.newCar).toBeDefined();
      expect(config.data.usedCar).toBeDefined();
    });
  });

  describe('实际计算场景集成测试', () => {
    test('应该完整计算消费贷款流程', async () => {
      const params = {
        principal: 200000,
        annualRate: 0.10,
        termMonths: 36,
        repaymentType: 'equal_installment'
      };

      const result = await calculator.calculateConsumerLoan(params);
      
      expect(result).toBeDefined();
      expect(result.monthlyPayment).toBeGreaterThan(0);
      expect(result.schedule).toHaveLength(36);
      expect(result.loanType).toBe('consumer');
      
      // 验证还款计划的完整性
      const totalPrincipal = result.schedule.reduce((sum, payment) => sum + payment.principal, 0);
      const totalInterest = result.schedule.reduce((sum, payment) => sum + payment.interest, 0);
      
      expect(totalPrincipal).toBeCloseTo(params.principal, 2);
      expect(totalInterest).toBeCloseTo(result.totalInterest, 2);
    });

    test('应该完整计算信用卡分期流程', async () => {
      const params = {
        amount: 50000,
        termMonths: 12,
        feeRate: 0.0075,
        feeType: 'monthly'
      };

      const result = await calculator.calculateCreditCardInstallment(params);
      
      expect(result).toBeDefined();
      expect(result.schedule).toHaveLength(12);
      expect(result.actualAnnualRate).toBeGreaterThan(0);
      
      // 验证实际年化利率计算的准确性
      expect(result.actualAnnualRate).toBeGreaterThan(params.feeRate * 12);
    });

    test('应该完整计算车贷流程', async () => {
      const params = {
        carPrice: 300000,
        downPaymentRatio: 0.3,
        annualRate: 0.045,
        termMonths: 36,
        carType: 'new',
        loanType: 'bank'
      };

      const result = await calculator.calculateCarLoan(params);
      
      expect(result).toBeDefined();
      expect(result.downPayment).toBe(90000);
      expect(result.loanAmount).toBe(210000);
      expect(result.schedule).toHaveLength(36);
      expect(result.insurance).toBeDefined();
      expect(result.totalCost).toBeDefined();
    });
  });

  describe('数据验证集成测试', () => {
    test('应该验证贷款参数的完整性', async () => {
      const incompleteParams = {
        principal: 100000,
        // 缺少利率和期限
      };

      await expect(calculator.calculateConsumerLoan(incompleteParams))
        .rejects.toThrow('年利率必须大于等于0');
    });

    test('应该验证利率范围的合规性', async () => {
      const invalidParams = {
        principal: 100000,
        annualRate: 0.25,  // 超过24%最大利率
        termMonths: 24,
        repaymentType: 'equal_installment'
      };

      await expect(calculator.calculateConsumerLoan(invalidParams))
        .rejects.toThrow('消费贷款年利率不能超过24%');
    });
  });

  describe('性能测试', () => {
    test('应该在合理时间内完成复杂计算', async () => {
      const startTime = Date.now();
      
      const params = {
        principal: 1000000,
        annualRate: 0.08,
        termMonths: 360,  // 30年期
        repaymentType: 'equal_installment'
      };

      const result = await calculator.calculateConsumerLoan(params);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(1000);  // 应在1秒内完成
      expect(result.schedule).toHaveLength(360);
    });

    test('应该高效处理批量贷款对比', async () => {
      const loans = Array.from({ length: 10 }, (_, i) => ({
        name: `贷款方案${i + 1}`,
        principal: 100000,
        annualRate: 0.05 + i * 0.01,
        termMonths: 24,
        repaymentType: 'equal_installment',
        type: 'consumer'
      }));

      const startTime = Date.now();
      const comparison = await calculator.compareLoanOptions(loans);
      const endTime = Date.now();
      
      expect(endTime - startTime).toBeLessThan(2000);  // 应在2秒内完成
      expect(comparison).toHaveLength(10);
    });
  });

  describe('错误恢复测试', () => {
    test('应该处理配置文件加载失败', async () => {
      // 模拟配置文件不存在
      jest.spyOn(configManager, 'getConfig').mockRejectedValue(new Error('配置文件不存在'));

      const params = {
        principal: 100000,
        annualRate: 0.12,
        termMonths: 24,
        repaymentType: 'equal_installment'
      };

      // 应该使用默认配置继续计算
      const result = await calculator.calculateConsumerLoan(params);
      expect(result).toBeDefined();
    });

    test('应该处理网络请求失败', async () => {
      // 模拟网络请求失败
      jest.spyOn(calculator, 'fetchLatestRates').mockRejectedValue(new Error('网络错误'));

      const params = {
        principal: 100000,
        annualRate: 0.12,
        termMonths: 24,
        repaymentType: 'equal_installment'
      };

      // 应该使用缓存的利率数据
      const result = await calculator.calculateConsumerLoan(params);
      expect(result).toBeDefined();
    });
  });
});