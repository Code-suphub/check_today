/**
 * 测试覆盖率报告功能验证
 * 验证测试覆盖率报告生成功能
 */

describe('测试覆盖率功能验证', () => {
  test('Jest覆盖率配置正确', () => {
    // 验证Jest配置是否正确加载
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.collectCoverage).toBe(true);
    expect(jestConfig.coverageDirectory).toBe('coverage');
    expect(jestConfig.coverageReporters).toContain('html');
    expect(jestConfig.coverageReporters).toContain('lcov');
    expect(jestConfig.coverageReporters).toContain('text');
  });

  test('覆盖率阈值配置正确', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.coverageThreshold).toBeDefined();
    expect(jestConfig.coverageThreshold.global).toBeDefined();
    expect(jestConfig.coverageThreshold.global.branches).toBe(100);
    expect(jestConfig.coverageThreshold.global.functions).toBe(100);
    expect(jestConfig.coverageThreshold.global.lines).toBe(100);
    expect(jestConfig.coverageThreshold.global.statements).toBe(100);
  });

  test('覆盖率收集文件配置正确', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.collectCoverageFrom).toContain('app.js');
    expect(jestConfig.collectCoverageFrom).toContain('components/**/*.js');
    expect(jestConfig.collectCoverageFrom).toContain('pages/**/*.js');
    expect(jestConfig.collectCoverageFrom).toContain('services/**/*.js');
    expect(jestConfig.collectCoverageFrom).toContain('utils/**/*.js');
    expect(jestConfig.collectCoverageFrom).toContain('models/**/*.js');
    
    // 验证排除配置
    expect(jestConfig.collectCoverageFrom).toContain('!**/node_modules/**');
    expect(jestConfig.collectCoverageFrom).toContain('!**/__tests__/**');
    expect(jestConfig.collectCoverageFrom).toContain('!**/coverage/**');
  });

  test('测试报告配置正确', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.reporters).toContain('default');
    
    const htmlReporter = jestConfig.reporters.find(
      reporter => Array.isArray(reporter) && reporter[0] === 'jest-html-reporters'
    );
    
    expect(htmlReporter).toBeDefined();
    expect(htmlReporter[1].publicPath).toBe('./test-reports');
    expect(htmlReporter[1].filename).toBe('test-report.html');
  });

  test('模块路径映射配置正确', () => {
    const jestConfig = require('../../jest.config.js');
    
    expect(jestConfig.moduleNameMapper).toBeDefined();
    expect(jestConfig.moduleNameMapper['^@/(.*)$']).toBe('<rootDir>/$1');
    expect(jestConfig.moduleNameMapper['^@components/(.*)$']).toBe('<rootDir>/components/$1');
    expect(jestConfig.moduleNameMapper['^@pages/(.*)$']).toBe('<rootDir>/pages/$1');
    expect(jestConfig.moduleNameMapper['^@services/(.*)$']).toBe('<rootDir>/services/$1');
    expect(jestConfig.moduleNameMapper['^@utils/(.*)$']).toBe('<rootDir>/utils/$1');
    expect(jestConfig.moduleNameMapper['^@models/(.*)$']).toBe('<rootDir>/models/$1');
  });
});