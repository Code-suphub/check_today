// calculators/health/menstrual-cycle-manager/tests/sample-test.js
// 示例测试，验证测试框架和基础结构

const TestFramework = require('./test-framework');
const { PredictionResult, ConflictType, ExpansionStatus } = require('../models/interfaces');

/**
 * 运行基础结构测试
 */
async function runBasicStructureTests() {
  const testFramework = new TestFramework();

  // 测试1: 验证接口定义
  testFramework.addTest('接口定义测试', () => {
    const prediction = new PredictionResult();
    TestFramework.assert(prediction.confidence === 0, '预测结果初始置信度应为0');
    TestFramework.assert(prediction.nextPeriodDate === null, '预测结果初始日期应为null');
    
    TestFramework.assert(ConflictType.OVERLAP === 'overlap', '冲突类型定义错误');
    TestFramework.assert(ExpansionStatus.ACTIVE === 'active', '扩散状态定义错误');
    
    return true;
  });

  // 测试2: 验证目录结构
  testFramework.addTest('目录结构测试', () => {
    const fs = require('fs');
    const path = require('path');
    
    const requiredDirs = [
      'services/advanced-prediction',
      'services/expansion', 
      'services/conflict-resolution',
      'components/prediction-panel',
      'tests/unit'
    ];
    
    for (const dir of requiredDirs) {
      const fullPath = path.join(__dirname, '..', dir);
      TestFramework.assert(fs.existsSync(fullPath), `目录不存在: ${dir}`);
    }
    
    return true;
  });

  // 测试3: 验证测试框架本身
  testFramework.addTest('测试框架验证', async () => {
    // 测试断言功能
    TestFramework.assertEqual(1, 1, '基础相等断言');
    TestFramework.assertArrayEqual([1, 2], [1, 2], '数组相等断言');
    TestFramework.assertContains([1, 2, 3], 2, '包含断言');
    
    // 测试性能断言
    await TestFramework.assertPerformance(
      async () => { await new Promise(resolve => setTimeout(resolve, 10)); },
      50,
      '性能测试'
    );
    
    return true;
  });

  // 测试4: 基础日期工具测试
  testFramework.addTest('日期工具测试', () => {
    const DateUtils = require('../utils/date-utils');
    
    const today = DateUtils.today();
    TestFramework.assert(typeof today === 'string', '今日日期应为字符串');
    TestFramework.assert(/^\d{4}-\d{2}-\d{2}$/.test(today), '日期格式应为YYYY-MM-DD');
    
    const tomorrow = DateUtils.addDays(today, 1);
    TestFramework.assert(tomorrow > today, '明天应该大于今天');
    
    return true;
  });

  return await testFramework.runAll();
}

// 如果直接运行此文件
if (require.main === module) {
  runBasicStructureTests().then(results => {
    console.log('\n🎯 基础结构测试完成!');
    process.exit(results.failed > 0 ? 1 : 0);
  }).catch(error => {
    console.error('❌ 测试运行失败:', error);
    process.exit(1);
  });
}

module.exports = { runBasicStructureTests };
 