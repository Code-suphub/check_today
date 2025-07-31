/**
 * 计算器服务集成测试
 * 测试计算器与配置系统的集成
 */

const Calculator = require('../../services/calculator');
const ConfigManager = require('../../services/config-manager');

describe('计算器服务集成测试', () => {
  let calculator;
  let configManager;

  beforeEach(() => {
    calculator = new Calculator();
    configManager = new ConfigManager();
  });

  describe('与配置系统集成测试', () => {
    
    test('使用配置数据进行税务计算', async () => {
      // 模拟税务配置数据
      const taxConfig = {
        personalIncomeTax: {
          basicDeduction: 5000,
          taxBrackets: [
            { min: 0, max: 3000, rate: 0.03, deduction: 0 },
            { min: 3000, max: 12000, rate: 0.1, deduction: 210 },
            { min: 12000, max: 25000, rate: 0.2, deduction: 1410 }
          ]
        }
      };
      
      // 设置配置
      configManager.setConfig('tax', taxConfig);
      
      // 使用配置进行计算
      const result = calculator.personalIncomeTax({
        monthlyIncome: 10000,
        socialInsurance: 1000,
        additionalDeductions: 1000
      });
      
      expect(result.success).toBe(true);
      expect(result.result).toBeGreaterThan(0);
      expect(result.breakdown).toBeDefined();
      expect(result.breakdown.taxableIncome).toBe(3000); // 10000 - 5000 - 1000 - 1000
    });

    test('使用配置数据进行金融计算', async () => {
      // 模拟金融配置数据
      const financeConfig = {
        interestRates: {
          mortgage: {
            firstHome: 0.049,
            secondHome: 0.054
          },
          deposit: {
            demand: 0.0035,
            fixed1Year: 0.015,
            fixed3Year: 0.0275
          }
        }
      };
      
      // 设置配置
      configManager.setConfig('finance', financeConfig);
      
      // 获取配置中的利率
      const mortgageRate = configManager.getConfig('finance.interestRates.mortgage.firstHome');
      
      // 使用配置的利率进行房贷计算
      const result = calculator.monthlyPayment({
        principal: 1000000,
        annualRate: mortgageRate,
        years: 30
      });
      
      expect(result.success).toBe(true);
      expect(result.result).toBeGreaterThan(0);
      expect(result.breakdown).toBeDefined();
      expect(result.variables.annualRate).toBe(mortgageRate);
    });

    test('配置更新后计算结果变化', async () => {
      // 初始配置
      const initialConfig = {
        personalIncomeTax: {
          basicDeduction: 5000
        }
      };
      
      configManager.setConfig('tax', initialConfig);
      
      // 第一次计算
      const result1 = calculator.personalIncomeTax({
        monthlyIncome: 10000,
        socialInsurance: 1000,
        additionalDeductions: 0
      });
      
      // 更新配置
      const updatedConfig = {
        personalIncomeTax: {
          basicDeduction: 6000 // 提高基本扣除额
        }
      };
      
      configManager.setConfig('tax', updatedConfig);
      
      // 第二次计算
      const result2 = calculator.personalIncomeTax({
        monthlyIncome: 10000,
        socialInsurance: 1000,
        additionalDeductions: 0
      });
      
      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
      
      // 基本扣除额提高后，应税收入减少，税额也应该减少
      expect(result2.breakdown.taxableIncome).toBeLessThan(result1.breakdown.taxableIncome);
      expect(result2.result).toBeLessThan(result1.result);
    });

    test('配置缺失时的错误处理', async () => {
      // 清除所有配置
      configManager.clearConfig();
      
      // 尝试获取不存在的配置
      const missingConfig = configManager.getConfig('nonexistent.config');
      expect(missingConfig).toBeNull();
      
      // 计算器应该能够处理配置缺失的情况
      const result = calculator.personalIncomeTax({
        monthlyIncome: 10000
      });
      
      // 使用默认值进行计算
      expect(result.success).toBe(true);
      expect(result.variables.basicDeduction).toBe(5000); // 默认值
    });

    test('配置验证和错误处理', async () => {
      // 设置无效的配置数据
      const invalidConfig = {
        personalIncomeTax: {
          basicDeduction: -1000, // 无效的负数
          taxBrackets: 'invalid' // 无效的数据类型
        }
      };
      
      // 配置管理器应该验证配置数据
      expect(() => {
        configManager.setConfig('tax', invalidConfig);
      }).toThrow();
    });
  });

  describe('计算器缓存与配置集成测试', () => {
    
    test('配置变化后缓存失效', async () => {
      // 设置初始配置
      const config1 = {
        rates: { value: 0.05 }
      };
      configManager.setConfig('test', config1);
      
      // 第一次计算（会被缓存）
      const formula = '1000 * rate';
      const variables = { rate: configManager.getConfig('test.rates.value') };
      const result1 = calculator.calculate(formula, variables);
      
      // 更新配置
      const config2 = {
        rates: { value: 0.06 }
      };
      configManager.setConfig('test', config2);
      
      // 清除缓存（模拟配置变化时的缓存清理）
      calculator.clearCache();
      
      // 第二次计算（使用新配置）
      const newVariables = { rate: configManager.getConfig('test.rates.value') };
      const result2 = calculator.calculate(formula, newVariables);
      
      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
      expect(result1.result).toBe(50); // 1000 * 0.05
      expect(result2.result).toBe(60); // 1000 * 0.06
    });
  });

  describe('复杂业务场景集成测试', () => {
    
    test('完整的个人所得税计算流程', async () => {
      // 设置完整的税务配置
      const taxConfig = {
        personalIncomeTax: {
          basicDeduction: 5000,
          taxBrackets: [
            { min: 0, max: 3000, rate: 0.03, deduction: 0 },
            { min: 3000, max: 12000, rate: 0.1, deduction: 210 },
            { min: 12000, max: 25000, rate: 0.2, deduction: 1410 },
            { min: 25000, max: 35000, rate: 0.25, deduction: 2660 },
            { min: 35000, max: 55000, rate: 0.3, deduction: 4410 },
            { min: 55000, max: 80000, rate: 0.35, deduction: 7160 },
            { min: 80000, max: Infinity, rate: 0.45, deduction: 15160 }
          ],
          additionalDeductions: {
            childEducation: 1000,
            elderCare: 2000,
            continuingEducation: 400,
            housingLoan: 1000,
            housingRent: 1500,
            medicalExpenses: 0
          }
        }
      };
      
      configManager.setConfig('tax', taxConfig);
      
      // 模拟高收入用户的税务计算
      const highIncomeResult = calculator.personalIncomeTax({
        monthlyIncome: 50000,
        socialInsurance: 5000,
        additionalDeductions: 3000 // 子女教育 + 房贷利息 + 继续教育
      });
      
      expect(highIncomeResult.success).toBe(true);
      expect(highIncomeResult.result).toBeGreaterThan(0);
      expect(highIncomeResult.breakdown.taxableIncome).toBe(37000); // 50000 - 5000 - 5000 - 3000
      expect(highIncomeResult.breakdown.totalTax).toBeGreaterThan(10000);
      
      // 模拟低收入用户的税务计算
      const lowIncomeResult = calculator.personalIncomeTax({
        monthlyIncome: 8000,
        socialInsurance: 1000,
        additionalDeductions: 1000
      });
      
      expect(lowIncomeResult.success).toBe(true);
      expect(lowIncomeResult.result).toBeGreaterThan(0);
      expect(lowIncomeResult.breakdown.taxableIncome).toBe(1000); // 8000 - 5000 - 1000 - 1000
      expect(lowIncomeResult.breakdown.totalTax).toBeLessThan(100);
    });

    test('房贷计算与利率配置集成', async () => {
      // 设置房贷利率配置
      const mortgageConfig = {
        rates: {
          commercial: {
            firstHome: 0.049,
            secondHome: 0.054
          },
          providentFund: {
            firstHome: 0.031,
            secondHome: 0.036
          }
        },
        policies: {
          maxLoanRatio: {
            firstHome: 0.8,
            secondHome: 0.6
          },
          maxLoanAmount: {
            commercial: 10000000,
            providentFund: 1200000
          }
        }
      };
      
      configManager.setConfig('mortgage', mortgageConfig);
      
      // 首套房商业贷款计算
      const firstHomeCommercial = calculator.monthlyPayment({
        principal: 2000000,
        annualRate: configManager.getConfig('mortgage.rates.commercial.firstHome'),
        years: 30
      });
      
      // 首套房公积金贷款计算
      const firstHomeProvident = calculator.monthlyPayment({
        principal: 1200000,
        annualRate: configManager.getConfig('mortgage.rates.providentFund.firstHome'),
        years: 30
      });
      
      expect(firstHomeCommercial.success).toBe(true);
      expect(firstHomeProvident.success).toBe(true);
      
      // 公积金贷款利率更低，月供应该更少
      expect(firstHomeProvident.result).toBeLessThan(firstHomeCommercial.result);
      
      // 验证总利息差异
      expect(firstHomeProvident.breakdown.totalInterest).toBeLessThan(
        firstHomeCommercial.breakdown.totalInterest
      );
    });
  });

  describe('性能和稳定性集成测试', () => {
    
    test('大量配置数据的性能测试', async () => {
      // 创建大量配置数据
      const largeConfig = {};
      for (let i = 0; i < 1000; i++) {
        largeConfig[`item${i}`] = {
          value: Math.random(),
          enabled: true,
          metadata: {
            created: Date.now(),
            version: '1.0.0'
          }
        };
      }
      
      const startTime = Date.now();
      configManager.setConfig('large', largeConfig);
      
      // 执行多次计算
      for (let i = 0; i < 100; i++) {
        const value = configManager.getConfig(`large.item${i}.value`);
        calculator.calculate(`1000 * ${value}`);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // 性能要求：应该在合理时间内完成
      expect(duration).toBeLessThan(1000);
    });

    test('配置和计算的并发安全性', async () => {
      // 模拟并发场景
      const promises = [];
      
      for (let i = 0; i < 50; i++) {
        promises.push(
          new Promise((resolve) => {
            setTimeout(() => {
              const config = { value: Math.random() };
              configManager.setConfig(`concurrent${i}`, config);
              
              const result = calculator.calculate('value * 100', {
                value: configManager.getConfig(`concurrent${i}.value`)
              });
              
              resolve(result);
            }, Math.random() * 100);
          })
        );
      }
      
      const results = await Promise.all(promises);
      
      // 所有计算都应该成功
      results.forEach(result => {
        expect(result.success).toBe(true);
        expect(result.result).toBeGreaterThanOrEqual(0);
        expect(result.result).toBeLessThan(100);
      });
    });
  });
});