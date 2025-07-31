/**
 * 测试运行器验证
 * 验证自动化测试运行器功能
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

describe('测试运行器验证', () => {
  test('package.json包含所有必要的测试脚本', () => {
    const packageJson = require('../../package.json');
    
    expect(packageJson.scripts).toBeDefined();
    expect(packageJson.scripts.test).toBe('jest');
    expect(packageJson.scripts['test:watch']).toBe('jest --watch');
    expect(packageJson.scripts['test:coverage']).toBe('jest --coverage');
    expect(packageJson.scripts['test:ci']).toBe('jest --ci --coverage --watchAll=false');
    expect(packageJson.scripts['test:unit']).toBe('jest --testPathPattern=__tests__/unit --passWithNoTests');
    expect(packageJson.scripts['test:integration']).toBe('jest --testPathPattern=__tests__/integration --passWithNoTests');
    expect(packageJson.scripts['test:e2e']).toBe('jest --testPathPattern=__tests__/e2e --passWithNoTests');
  });

  test('package.json包含所有必要的依赖', () => {
    const packageJson = require('../../package.json');
    
    expect(packageJson.devDependencies).toBeDefined();
    expect(packageJson.devDependencies.jest).toBeDefined();
    expect(packageJson.devDependencies['jest-environment-jsdom']).toBeDefined();
    expect(packageJson.devDependencies['@jest/globals']).toBeDefined();
    expect(packageJson.devDependencies['jest-html-reporters']).toBeDefined();
    expect(packageJson.devDependencies.nyc).toBeDefined();
  });

  test('Jest配置文件存在且格式正确', () => {
    const configPath = path.join(process.cwd(), 'jest.config.js');
    expect(fs.existsSync(configPath)).toBe(true);
    
    // 验证配置文件可以正确加载
    const config = require('../../jest.config.js');
    expect(config).toBeDefined();
    expect(typeof config).toBe('object');
  });

  test('测试设置文件存在且可以正确加载', () => {
    const setupPath = path.join(process.cwd(), '__tests__/setup.js');
    expect(fs.existsSync(setupPath)).toBe(true);
    
    // 验证设置文件可以正确加载
    expect(() => {
      require('../setup.js');
    }).not.toThrow();
  });

  test('测试工具文件存在且可以正确导入', () => {
    const wxMockPath = path.join(process.cwd(), '__tests__/utils/wx-mock.js');
    const storageMockPath = path.join(process.cwd(), '__tests__/utils/storage-mock.js');
    const networkMockPath = path.join(process.cwd(), '__tests__/utils/network-mock.js');
    const helpersPath = path.join(process.cwd(), '__tests__/utils/test-helpers.js');
    
    expect(fs.existsSync(wxMockPath)).toBe(true);
    expect(fs.existsSync(storageMockPath)).toBe(true);
    expect(fs.existsSync(networkMockPath)).toBe(true);
    expect(fs.existsSync(helpersPath)).toBe(true);
    
    // 验证可以正确导入
    expect(() => {
      require('../utils/wx-mock.js');
      require('../utils/storage-mock.js');
      require('../utils/network-mock.js');
      require('../utils/test-helpers.js');
    }).not.toThrow();
  });

  test('测试文件匹配模式正确', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.testMatch).toContain('**/__tests__/**/*.test.js');
    expect(jestConfig.testMatch).toContain('**/?(*.)+(spec|test).js');
  });

  test('测试环境配置正确', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.testEnvironment).toBe('jsdom');
    expect(jestConfig.setupFilesAfterEnv).toContain('<rootDir>/__tests__/setup.js');
  });

  test('测试超时配置合理', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.testTimeout).toBe(10000);
    expect(jestConfig.testTimeout).toBeGreaterThan(5000);
    expect(jestConfig.testTimeout).toBeLessThan(30000);
  });

  test('Mock配置正确', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.clearMocks).toBe(true);
    expect(jestConfig.restoreMocks).toBe(true);
  });

  test('转换配置正确', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.transform).toBeDefined();
    expect(jestConfig.transform['^.+\\.js$']).toBe('babel-jest');
    
    expect(jestConfig.transformIgnorePatterns).toContain('node_modules/(?!(mathjs)/)');
  });
});