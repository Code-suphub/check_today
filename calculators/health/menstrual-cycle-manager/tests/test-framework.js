// calculators/health/menstrual-cycle-manager/tests/test-framework.js
// 高级功能测试框架

/**
 * 简单的测试框架，用于验证高级功能
 */
class TestFramework {
  constructor() {
    this.tests = [];
    this.results = {
      total: 0,
      passed: 0,
      failed: 0,
      errors: []
    };
  }

  /**
   * 添加测试用例
   * @param {string} name 测试名称
   * @param {Function} testFunction 测试函数
   */
  addTest(name, testFunction) {
    this.tests.push({ name, testFunction });
  }

  /**
   * 运行所有测试
   */
  async runAll() {
    console.log('🧪 开始运行高级功能测试...\n');
    
    for (const test of this.tests) {
      await this.runSingleTest(test);
    }
    
    this.printSummary();
    return this.results;
  }

  /**
   * 运行单个测试
   * @param {Object} test 测试对象
   */
  async runSingleTest(test) {
    this.results.total++;
    
    try {
      console.log(`🔍 测试: ${test.name}`);
      const result = await test.testFunction();
      
      if (result === true || result === undefined) {
        this.results.passed++;
        console.log(`  ✅ 通过\n`);
      } else {
        this.results.failed++;
        this.results.errors.push({
          test: test.name,
          error: `测试返回: ${result}`
        });
        console.log(`  ❌ 失败: ${result}\n`);
      }
    } catch (error) {
      this.results.failed++;
      this.results.errors.push({
        test: test.name,
        error: error.message
      });
      console.log(`  ❌ 错误: ${error.message}\n`);
    }
  }

  /**
   * 打印测试总结
   */
  printSummary() {
    console.log('📊 测试总结:');
    console.log(`  总计: ${this.results.total}`);
    console.log(`  通过: ${this.results.passed}`);
    console.log(`  失败: ${this.results.failed}`);
    console.log(`  成功率: ${((this.results.passed / this.results.total) * 100).toFixed(1)}%`);
    
    if (this.results.errors.length > 0) {
      console.log('\n❌ 失败详情:');
      this.results.errors.forEach(error => {
        console.log(`  - ${error.test}: ${error.error}`);
      });
    }
  }

  /**
   * 断言函数
   */
  static assert(condition, message = '断言失败') {
    if (!condition) {
      throw new Error(message);
    }
  }

  /**
   * 断言相等
   */
  static assertEqual(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(message || `期望 ${expected}，实际 ${actual}`);
    }
  }

  /**
   * 断言数组相等
   */
  static assertArrayEqual(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(message || `数组不相等: 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`);
    }
  }

  /**
   * 断言包含
   */
  static assertContains(container, item, message) {
    if (!container.includes(item)) {
      throw new Error(message || `${container} 不包含 ${item}`);
    }
  }

  /**
   * 断言性能
   */
  static async assertPerformance(asyncFunction, maxTime, message) {
    const startTime = Date.now();
    await asyncFunction();
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    if (duration > maxTime) {
      throw new Error(message || `性能测试失败: 期望 ≤${maxTime}ms，实际 ${duration}ms`);
    }
  }
}

module.exports = TestFramework;
 