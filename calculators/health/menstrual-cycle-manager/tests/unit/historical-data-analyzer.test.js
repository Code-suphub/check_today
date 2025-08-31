// calculators/health/menstrual-cycle-manager/tests/unit/historical-data-analyzer.test.js
// 历史数据分析器单元测试

const TestFramework = require('../test-framework');
const HistoricalDataAnalyzer = require('../../services/advanced-prediction/historical-data-analyzer');
const PeriodRecord = require('../../models/period-record');
const DateUtils = require('../../utils/date-utils');

/**
 * 运行历史数据分析器测试
 */
async function runHistoricalDataAnalyzerTests() {
  const testFramework = new TestFramework();

  // 测试1: 基础功能测试
  testFramework.addTest('历史数据分析器初始化', () => {
    const analyzer = new HistoricalDataAnalyzer();
    TestFramework.assert(analyzer instanceof HistoricalDataAnalyzer, '分析器应正确初始化');
    TestFramework.assert(analyzer.minRecordsForAnalysis === 3, '最小记录数应为3');
    TestFramework.assert(typeof analyzer.analyze === 'function', '应有analyze方法');
    return true;
  });

  // 测试2: 数据不足处理
  testFramework.addTest('数据不足处理', () => {
    const analyzer = new HistoricalDataAnalyzer();
    const records = [
      createMockRecord('2025-06-01', 5),
      createMockRecord('2025-07-01', 5)
    ];
    
    const analysis = analyzer.analyze(records);
    TestFramework.assert(analysis.dataQuality <= 0.2, '数据不足时质量评分应很低');
    return true;
  });

  // 测试3: 周期统计分析
  testFramework.addTest('周期统计分析', () => {
    const analyzer = new HistoricalDataAnalyzer();
    const records = createStableRecords(); // 稳定的28天周期
    
    const analysis = analyzer.analyze(records);
    
    TestFramework.assert(Math.abs(analysis.cycleStats.average - 28) < 1, `周期平均值应接近28天，实际: ${analysis.cycleStats.average}`);
    TestFramework.assert(analysis.cycleStats.variance < 5, `方差应较小，实际: ${analysis.cycleStats.variance}`);
    TestFramework.assert(analysis.cycleStats.trend === 'stable', `趋势应为稳定，实际: ${analysis.cycleStats.trend}`);
    
    return true;
  });

  // 测试4: 经期持续时间分析
  testFramework.addTest('经期持续时间分析', () => {
    const analyzer = new HistoricalDataAnalyzer();
    const records = createMockRecordsWithDuration();
    
    const analysis = analyzer.analyze(records);
    
    TestFramework.assert(analysis.periodStats.average > 0, '经期平均持续时间应大于0');
    TestFramework.assert(analysis.periodStats.variance >= 0, '方差应非负');
    
    return true;
  });

  // 测试5: 异常值检测
  testFramework.addTest('异常值检测', () => {
    const analyzer = new HistoricalDataAnalyzer();
    const records = createRecordsWithAnomalies();
    
    const analysis = analyzer.analyze(records);
    
    TestFramework.assert(analysis.anomalies.length > 0, '应检测到异常值');
    TestFramework.assert(analysis.anomalies[0].type, '异常值应有类型');
    TestFramework.assert(analysis.anomalies[0].severity, '异常值应有严重程度');
    
    return true;
  });

  // 测试6: 模式识别
  testFramework.addTest('模式识别', () => {
    const analyzer = new HistoricalDataAnalyzer();
    const records = createStableRecords();
    
    const analysis = analyzer.analyze(records);
    
    // 稳定的记录应该识别出稳定性模式
    const stabilityPattern = analysis.patterns.find(p => p.type === 'stability');
    TestFramework.assert(stabilityPattern, '应识别出稳定性模式');
    TestFramework.assert(stabilityPattern.confidence > 0.5, '稳定性模式置信度应较高');
    
    return true;
  });

  // 测试7: 数据质量评分
  testFramework.addTest('数据质量评分', () => {
    const analyzer = new HistoricalDataAnalyzer();
    
    // 高质量数据
    const highQualityRecords = createHighQualityRecords();
    const highQualityAnalysis = analyzer.analyze(highQualityRecords);
    
    // 低质量数据
    const lowQualityRecords = createLowQualityRecords();
    const lowQualityAnalysis = analyzer.analyze(lowQualityRecords);
    
    TestFramework.assert(
      highQualityAnalysis.dataQuality > lowQualityAnalysis.dataQuality,
      `高质量数据评分(${highQualityAnalysis.dataQuality.toFixed(2)})应高于低质量数据(${lowQualityAnalysis.dataQuality.toFixed(2)})`
    );
    
    return true;
  });

  // 测试8: 性能测试
  testFramework.addTest('性能测试', async () => {
    const analyzer = new HistoricalDataAnalyzer();
    const largeDataset = createLargeDataset(50); // 50条记录
    
    await TestFramework.assertPerformance(
      () => analyzer.analyze(largeDataset),
      100, // 100ms内完成
      '大数据集分析性能测试'
    );
    
    return true;
  });

  // 测试9: 趋势检测
  testFramework.addTest('趋势检测', () => {
    const analyzer = new HistoricalDataAnalyzer();
    
    // 递增趋势数据
    const increasingRecords = createTrendRecords('increasing');
    const increasingAnalysis = analyzer.analyze(increasingRecords);
    
    TestFramework.assert(
      increasingAnalysis.cycleStats.trend === 'increasing',
      `应检测到递增趋势，实际: ${increasingAnalysis.cycleStats.trend}`
    );
    
    return true;
  });

  // 测试10: 边界条件
  testFramework.addTest('边界条件处理', () => {
    const analyzer = new HistoricalDataAnalyzer();
    
    // 空数组
    const emptyAnalysis = analyzer.analyze([]);
    TestFramework.assert(emptyAnalysis.dataQuality <= 0.2, '空数据应返回低质量评分');
    
    // 无效记录
    const invalidRecords = [
      { id: '1', startDate: null },
      { id: '2', startDate: '2025-06-01', isManualInput: false }
    ];
    const invalidAnalysis = analyzer.analyze(invalidRecords);
    TestFramework.assert(invalidAnalysis.dataQuality <= 0.2, '无效记录应返回低质量评分');
    
    return true;
  });

  return await testFramework.runAll();
}

// ================ 测试数据生成函数 ================

/**
 * 创建模拟记录
 */
function createMockRecord(startDate, duration, isManualInput = true) {
  const record = new PeriodRecord();
  record.id = `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  record.startDate = startDate;
  record.duration = duration;
  record.endDate = DateUtils.addDays(startDate, duration - 1);
  record.isManualInput = isManualInput;
  record.confidence = 1.0;
  return record;
}

/**
 * 创建稳定的28天周期记录
 */
function createStableRecords() {
  const records = [];
  let currentDate = '2025-01-01';
  
  for (let i = 0; i < 8; i++) {
    records.push(createMockRecord(currentDate, 5));
    currentDate = DateUtils.addDays(currentDate, 28); // 固定28天周期
  }
  
  return records;
}

/**
 * 创建包含持续时间的记录
 */
function createMockRecordsWithDuration() {
  const durations = [4, 5, 5, 6, 5, 4, 5, 6]; // 变化的持续时间
  const records = [];
  let currentDate = '2025-01-01';
  
  durations.forEach(duration => {
    records.push(createMockRecord(currentDate, duration));
    currentDate = DateUtils.addDays(currentDate, 28);
  });
  
  return records;
}

/**
 * 创建包含异常值的记录
 */
function createRecordsWithAnomalies() {
  const records = createStableRecords();
  
  // 添加异常长的周期
  const anomalyDate = DateUtils.addDays(records[records.length - 1].startDate, 45); // 45天周期（异常）
  records.push(createMockRecord(anomalyDate, 5));
  
  // 添加异常长的经期
  const longPeriodDate = DateUtils.addDays(anomalyDate, 28);
  records.push(createMockRecord(longPeriodDate, 12)); // 12天经期（异常）
  
  return records;
}

/**
 * 创建高质量数据
 */
function createHighQualityRecords() {
  const records = [];
  let currentDate = '2024-10-01'; // 较长的历史数据
  
  for (let i = 0; i < 10; i++) {
    const record = createMockRecord(currentDate, 5);
    record.metadata = { symptoms: [], notes: 'complete record' };
    records.push(record);
    currentDate = DateUtils.addDays(currentDate, 28 + (Math.random() - 0.5) * 2); // 轻微变化
  }
  
  return records;
}

/**
 * 创建低质量数据
 */
function createLowQualityRecords() {
  return [
    createMockRecord('2025-07-01', null), // 缺少持续时间
    createMockRecord('2025-08-01', 5),    // 数据稀少
  ];
}

/**
 * 创建大数据集
 */
function createLargeDataset(count) {
  const records = [];
  let currentDate = '2024-01-01';
  
  for (let i = 0; i < count; i++) {
    records.push(createMockRecord(currentDate, 4 + Math.floor(Math.random() * 4))); // 4-7天
    currentDate = DateUtils.addDays(currentDate, 25 + Math.floor(Math.random() * 8)); // 25-32天周期
  }
  
  return records;
}

/**
 * 创建趋势数据
 */
function createTrendRecords(trendType) {
  const records = [];
  let currentDate = '2025-01-01';
  let cycleLength = 26; // 起始周期长度
  
  for (let i = 0; i < 8; i++) {
    records.push(createMockRecord(currentDate, 5));
    currentDate = DateUtils.addDays(currentDate, cycleLength);
    
    // 根据趋势类型调整周期长度
    if (trendType === 'increasing') {
      cycleLength += 1; // 逐渐增长
    } else if (trendType === 'decreasing') {
      cycleLength -= 1; // 逐渐缩短
    }
  }
  
  return records;
}

// 如果直接运行此文件
if (require.main === module) {
  runHistoricalDataAnalyzerTests().then(results => {
    console.log('\n🎯 历史数据分析器测试完成!');
    process.exit(results.failed > 0 ? 1 : 0);
  }).catch(error => {
    console.error('❌ 测试运行失败:', error);
    process.exit(1);
  });
}

module.exports = { runHistoricalDataAnalyzerTests };
 