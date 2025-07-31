/**
 * 配置文件集成测试
 * 测试实际配置文件的加载和验证
 */

const ConfigManager = require('../../services/config-manager');
const path = require('path');

// Mock微信小程序API
const { mockWxAPI } = require('../utils/wx-mock');
const mockWx = mockWxAPI();
global.wx = mockWx;

describe('配置文件集成测试', () => {
  let configManager;
  
  beforeEach(() => {
    configManager = new ConfigManager();
    configManager.clearCache();
    mockWx.clearStorageSync();
  });

  describe('税务配置文件测试', () => {
    test('应该能够加载个人所得税配置', async () => {
      const configPath = path.join(__dirname, '../../config/tax/personal_income_tax.json');
      
      const result = await configManager.loadConfig('personal-income-tax', configPath);
      
      expect(result).toBeDefined();
      expect(result.id).toBe('personal-income-tax-2024');
      expect(result.data.taxBrackets).toHaveLength(2);
      expect(result.data.basicDeduction).toBe(60000);
      expect(result.data.additionalDeductions.childEducation.amount).toBe(12000);
      
      // 验证税率表结构
      const firstBracket = result.data.taxBrackets[0];
      expect(firstBracket.rate).toBe(0.03);
      expect(firstBracket.max).toBe(36000);
    });
  });

  describe('保险配置文件测试', () => {
    test('应该能够加载北京社保配置', async () => {
      const configPath = path.join(__dirname, '../../config/insurance/beijing_social_insurance.json');
      
      const result = await configManager.loadConfig('beijing-social-insurance', configPath);
      
      expect(result).toBeDefined();
      expect(result.id).toBe('beijing-social-insurance-2024');
      expect(result.data.region).toBe('beijing');
      expect(result.data.averageWage).toBe(11518);
      
      // 验证养老保险配置
      expect(result.data.pension.personalRate).toBe(0.08);
      expect(result.data.pension.companyRate).toBe(0.16);
      
      // 验证医疗保险配置
      expect(result.data.medical.personalRate).toBe(0.02);
      expect(result.data.medical.companyRate).toBe(0.10);
      
      // 验证总费率
      expect(result.data.totalRates.personal).toBe(0.102);
      expect(result.data.totalRates.company).toBe(0.412);
    });
  });

  describe('金融配置文件测试', () => {
    test('应该能够加载房贷利率配置', async () => {
      const configPath = path.join(__dirname, '../../config/finance/mortgage_rates.json');
      
      const result = await configManager.loadConfig('mortgage-rates', configPath);
      
      expect(result).toBeDefined();
      expect(result.id).toBe('mortgage-rates-2024');
      
      // 验证LPR利率
      expect(result.data.lpr.oneYear).toBe(0.0345);
      expect(result.data.lpr.fiveYear).toBe(0.042);
      
      // 验证商业贷款配置
      expect(result.data.commercialLoan.firstHome.minDownPayment).toBe(0.20);
      
      // 验证公积金贷款配置
      expect(result.data.housingFundLoan.fiveYearAbove.rate).toBe(0.036);
      expect(result.data.housingFundLoan.fiveYearAbove.maxAmount).toBe(1200000);
      
      // 验证还款方式
      expect(result.data.repaymentMethods.equalInstallment.name).toBe('等额本息');
      expect(result.data.repaymentMethods.equalPrincipal.name).toBe('等额本金');
    });
  });

  describe('公用事业配置文件测试', () => {
    test('应该能够加载电费配置', async () => {
      const configPath = path.join(__dirname, '../../config/utilities/electricity_rates.json');
      
      const result = await configManager.loadConfig('electricity-rates', configPath);
      
      expect(result).toBeDefined();
      expect(result.id).toBe('electricity-rates-2024');
      
      // 验证北京电费配置
      const beijingConfig = result.data.beijing;
      expect(beijingConfig.regionName).toBe('北京市');
      expect(beijingConfig.residentialTiered.tier1.price).toBe(0.4883);
      expect(beijingConfig.residentialTiered.tier2.price).toBe(0.5383);
      expect(beijingConfig.residentialTiered.tier3.price).toBe(0.7883);
      
      // 验证峰谷电价
      expect(beijingConfig.peakValley.peak.price).toBe(0.5583);
      expect(beijingConfig.peakValley.valley.price).toBe(0.3583);
      
      // 验证上海电费配置
      const shanghaiConfig = result.data.shanghai;
      expect(shanghaiConfig.regionName).toBe('上海市');
      expect(shanghaiConfig.residentialTiered.tier1.price).toBe(0.617);
    });
  });

  describe('健康配置文件测试', () => {
    test('应该能够加载BMI标准配置', async () => {
      const configPath = path.join(__dirname, '../../config/health/bmi_standards.json');
      
      const result = await configManager.loadConfig('bmi-standards', configPath);
      
      expect(result).toBeDefined();
      expect(result.id).toBe('bmi-standards-2024');
      
      // 验证BMI分类
      const categories = result.data.bmiCategories;
      expect(categories.underweight.max).toBe(18.5);
      expect(categories.normal.min).toBe(18.5);
      expect(categories.normal.max).toBe(23.9);
      expect(categories.overweight.min).toBe(24.0);
      expect(categories.obese.min).toBe(28.0);
      
      // 验证计算公式
      expect(result.data.calculationFormula.bmi).toBe('体重(kg) ÷ 身高²(m²)');
      expect(result.data.calculationFormula.idealWeight).toBe('身高²(m²) × 22');
      
      // 验证基础代谢率公式
      expect(result.data.metabolismFormulas.bmr.male).toContain('88.362');
      expect(result.data.metabolismFormulas.bmr.female).toContain('447.593');
      
      // 验证体脂率估算
      expect(result.data.bodyFatEstimation.male.formula).toContain('1.20 × BMI');
      expect(result.data.bodyFatEstimation.female.formula).toContain('1.20 × BMI');
    });
  });

  describe('配置文件批量加载测试', () => {
    test('应该能够同时加载多个配置文件', async () => {
      const configs = [
        {
          id: 'personal-income-tax',
          path: path.join(__dirname, '../../config/tax/personal_income_tax.json')
        },
        {
          id: 'beijing-social-insurance',
          path: path.join(__dirname, '../../config/insurance/beijing_social_insurance.json')
        },
        {
          id: 'mortgage-rates',
          path: path.join(__dirname, '../../config/finance/mortgage_rates.json')
        },
        {
          id: 'electricity-rates',
          path: path.join(__dirname, '../../config/utilities/electricity_rates.json')
        },
        {
          id: 'bmi-standards',
          path: path.join(__dirname, '../../config/health/bmi_standards.json')
        }
      ];
      
      // 并发加载所有配置
      const loadPromises = configs.map(config =>
        configManager.loadConfig(config.id, config.path)
      );
      
      const results = await Promise.all(loadPromises);
      
      // 验证所有配置都已加载
      expect(results).toHaveLength(5);
      expect(configManager.getCacheStats().totalConfigs).toBe(5);
      
      // 验证每个配置的基本信息
      results.forEach((result, index) => {
        expect(result).toBeDefined();
        expect(result.id).toBeDefined();
        expect(result.version).toBeDefined();
        expect(result.data).toBeDefined();
        expect(configManager.isInCache(configs[index].id)).toBe(true);
      });
    });

    test('应该能够处理配置文件的版本信息', async () => {
      const configPath = path.join(__dirname, '../../config/tax/personal_income_tax.json');
      
      const result = await configManager.loadConfig('personal-income-tax', configPath);
      
      // 验证版本信息
      const versionInfo = configManager.getVersionInfo('personal-income-tax');
      expect(versionInfo).toBeDefined();
      expect(versionInfo.version).toBe('2024.1.0');
      expect(versionInfo.updateTime).toBe(1704067200000);
      expect(versionInfo.loadTime).toBeDefined();
      
      // 验证版本比较
      const needsUpdate = configManager.needsUpdate('personal-income-tax', '2024.2.0', Date.now());
      expect(needsUpdate).toBe(true);
      
      const sameVersion = configManager.needsUpdate('personal-income-tax', '2024.1.0', 1704067200000);
      expect(sameVersion).toBe(false);
    });
  });

  describe('配置文件验证测试', () => {
    test('所有配置文件都应该通过验证规则', async () => {
      const configs = [
        {
          id: 'personal-income-tax',
          path: path.join(__dirname, '../../config/tax/personal_income_tax.json')
        },
        {
          id: 'beijing-social-insurance',
          path: path.join(__dirname, '../../config/insurance/beijing_social_insurance.json')
        },
        {
          id: 'mortgage-rates',
          path: path.join(__dirname, '../../config/finance/mortgage_rates.json')
        },
        {
          id: 'electricity-rates',
          path: path.join(__dirname, '../../config/utilities/electricity_rates.json')
        },
        {
          id: 'bmi-standards',
          path: path.join(__dirname, '../../config/health/bmi_standards.json')
        }
      ];
      
      // 加载并验证每个配置文件
      for (const config of configs) {
        const result = await configManager.loadConfig(config.id, config.path);
        
        // 验证基本结构
        expect(result.id).toBeDefined();
        expect(result.version).toBeDefined();
        expect(result.data).toBeDefined();
        expect(typeof result.data).toBe('object');
        
        // 验证验证规则（如果存在）
        if (result.validation) {
          expect(result.validation).toHaveProperty('required');
          expect(Array.isArray(result.validation.required)).toBe(true);
          
          // 检查必需字段是否存在
          for (const requiredField of result.validation.required) {
            expect(result.data).toHaveProperty(requiredField);
          }
          
          // 检查字段类型（如果定义了）
          if (result.validation.types) {
            for (const [field, expectedType] of Object.entries(result.validation.types)) {
              if (result.data[field] !== undefined) {
                const actualType = Array.isArray(result.data[field]) ? 'array' : typeof result.data[field];
                expect(actualType).toBe(expectedType);
              }
            }
          }
        }
      }
    });
  });
});