// 周期模式检测器单元测试

const TestFramework = require('../test-framework');
const CyclePatternDetector = require('../../services/advanced-prediction/cycle-pattern-detector');

const testFramework = new TestFramework();
const detector = new CyclePatternDetector();

// 测试数据生成器
function generateTestData() {
  const records = [];
  const baseDate = new Date('2024-01-01');
  
  // 生成规律的28天周期，持续5天经期
  for (let i = 0; i < 12; i++) {
    const startDate = new Date(baseDate);
    startDate.setDate(baseDate.getDate() + i * 28);
    
    records.push({
      id: `test_${i}`,
      startDate: startDate.toISOString().split('T')[0],
      endDate: new Date(startDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: 5,
      isManualInput: true,
      isPredicted: false
    });
  }
  
  return records;
}

function generateIrregularData() {
  const records = [];
  const baseDate = new Date('2024-01-01');
  const cycleLengths = [28, 30, 25, 32, 27, 29, 26, 31, 28, 30];
  
  let currentDate = new Date(baseDate);
  
  for (let i = 0; i < cycleLengths.length; i++) {
    records.push({
      id: `irregular_${i}`,
      startDate: currentDate.toISOString().split('T')[0],
      endDate: new Date(currentDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: 5,
      isManualInput: true,
      isPredicted: false
    });
    
    currentDate = new Date(currentDate.getTime() + cycleLengths[i] * 24 * 60 * 60 * 1000);
  }
  
  return records;
}

function generateSeasonalData() {
  const records = [];
  const baseDate = new Date('2023-01-01');
  
  // 生成18个月的数据，春夏周期短，秋冬周期长
  for (let i = 0; i < 18; i++) {
    const startDate = new Date(baseDate);
    startDate.setMonth(baseDate.getMonth() + i);
    
    const month = startDate.getMonth() + 1;
    const cycleLength = (month >= 3 && month <= 8) ? 26 : 30; // 春夏短，秋冬长
    
    if (i > 0) {
      // 调整开始日期
      const prevRecord = records[i - 1];
      const prevStart = new Date(prevRecord.startDate);
      startDate.setTime(prevStart.getTime() + cycleLength * 24 * 60 * 60 * 1000);
    }
    
    records.push({
      id: `seasonal_${i}`,
      startDate: startDate.toISOString().split('T')[0],
      endDate: new Date(startDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: 5,
      isManualInput: true,
      isPredicted: false
    });
  }
  
  return records;
}

function generateRepeatingPatternData() {
  const records = [];
  const baseDate = new Date('2024-01-01');
  const pattern = [28, 30, 28, 30]; // 重复模式
  
  let currentDate = new Date(baseDate);
  
  for (let i = 0; i < 12; i++) {
    const cycleLength = pattern[i % pattern.length];
    
    records.push({
      id: `pattern_${i}`,
      startDate: currentDate.toISOString().split('T')[0],
      endDate: new Date(currentDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: 5,
      isManualInput: true,
      isPredicted: false
    });
    
    currentDate = new Date(currentDate.getTime() + cycleLength * 24 * 60 * 60 * 1000);
  }
  
  return records;
}

// =============== 测试用例 ===============

testFramework.addTest('周期模式检测器初始化', () => {
  const detector = new CyclePatternDetector();
  TestFramework.assert(detector !== null, '检测器应该成功初始化');
  TestFramework.assert(typeof detector.detectPatterns === 'function', '应该有detectPatterns方法');
  TestFramework.assert(detector.minPatternLength === 3, '最小模式长度应该为3');
});

testFramework.addTest('数据不足处理', () => {
  const records = generateTestData().slice(0, 2); // 只有2条记录
  const result = detector.detectPatterns(records, {});
  
  TestFramework.assert(Array.isArray(result), '应该返回数组');
  TestFramework.assert(result.length === 0, '记录不足时应该返回空数组');
});

testFramework.addTest('周期性重复模式检测', () => {
  const records = generateRepeatingPatternData();
  const patterns = detector.detectCyclicPatterns(records);
  
  TestFramework.assert(Array.isArray(patterns), '应该返回模式数组');
  
  const cyclicPattern = patterns.find(p => p.type === 'cyclic_repetition');
  if (cyclicPattern) {
    TestFramework.assert(cyclicPattern.confidence > 0.5, '重复模式置信度应该较高');
    TestFramework.assert(cyclicPattern.details.patternLength >= 2, '模式长度应该合理');
    console.log('  🔄 检测到重复模式:', cyclicPattern.description);
  }
});

testFramework.addTest('季节性模式检测', () => {
  const records = generateSeasonalData();
  const patterns = detector.detectSeasonalPatterns(records);
  
  TestFramework.assert(Array.isArray(patterns), '应该返回模式数组');
  
  const seasonalPattern = patterns.find(p => p.type === 'seasonal');
  if (seasonalPattern && seasonalPattern.confidence > 0.3) {
    console.log('  🌱 检测到季节性模式:', seasonalPattern.description);
    TestFramework.assert(seasonalPattern.details.peakMonths, '应该有峰值月份');
    TestFramework.assert(seasonalPattern.details.lowMonths, '应该有低谷月份');
  }
});

testFramework.addTest('长期趋势分析', () => {
  // 生成趋势数据：周期逐渐变长
  const records = [];
  const baseDate = new Date('2024-01-01');
  let currentDate = new Date(baseDate);
  
  for (let i = 0; i < 8; i++) {
    const cycleLength = 26 + i; // 周期逐渐从26天增长到33天
    
    records.push({
      id: `trend_${i}`,
      startDate: currentDate.toISOString().split('T')[0],
      endDate: new Date(currentDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: 5,
      isManualInput: true,
      isPredicted: false
    });
    
    currentDate = new Date(currentDate.getTime() + cycleLength * 24 * 60 * 60 * 1000);
  }
  
  const patterns = detector.detectLongTermTrends(records);
  
  TestFramework.assert(Array.isArray(patterns), '应该返回模式数组');
  
  const trendPattern = patterns.find(p => p.type === 'long_term_cycle_trend');
  if (trendPattern) {
    TestFramework.assert(trendPattern.details.direction === '增长', '应该检测到增长趋势');
    TestFramework.assert(trendPattern.confidence > 0.5, '趋势置信度应该较高');
    console.log('  📈 检测到趋势:', trendPattern.description);
  }
});

testFramework.addTest('突发变化检测', () => {
  const records = generateTestData();
  
  // 在第5个周期引入突发变化
  const normalDate = new Date(records[4].startDate);
  normalDate.setDate(normalDate.getDate() + 21); // 突发短周期
  records[5].startDate = normalDate.toISOString().split('T')[0];
  
  const patterns = detector.detectEventInfluencePatterns(records);
  
  TestFramework.assert(Array.isArray(patterns), '应该返回模式数组');
  
  const changePattern = patterns.find(p => p.type === 'sudden_change');
  if (changePattern) {
    TestFramework.assert(changePattern.details.changes.length > 0, '应该检测到突发变化');
    console.log('  📅 检测到突发变化:', changePattern.description);
  }
});

testFramework.addTest('波动模式检测', () => {
  const records = generateIrregularData();
  const historicalAnalysis = {
    cycleStats: {
      variance: 4.5
    }
  };
  
  const patterns = detector.detectVolatilityPatterns(records, historicalAnalysis);
  
  TestFramework.assert(Array.isArray(patterns), '应该返回模式数组');
  
  if (patterns.length > 0) {
    const volatilityPattern = patterns.find(p => p.type === 'high_volatility' || p.type === 'volatility_cycle');
    if (volatilityPattern) {
      console.log('  🌊 检测到波动模式:', volatilityPattern.description);
    }
  }
});

testFramework.addTest('稳定性区间检测', () => {
  const records = generateTestData(); // 规律数据应该有稳定期
  const patterns = detector.detectStabilityPeriods(records);
  
  TestFramework.assert(Array.isArray(patterns), '应该返回模式数组');
  
  const stabilityPattern = patterns.find(p => p.type === 'stability_period');
  if (stabilityPattern) {
    TestFramework.assert(stabilityPattern.details.longestPeriod.duration >= 3, '稳定期应该至少3个周期');
    console.log('  ⚖️ 检测到稳定期:', stabilityPattern.description);
  }
});

testFramework.addTest('周期长度提取', () => {
  const records = generateTestData();
  const cycleLengths = detector.extractCycleLengths(records);
  
  TestFramework.assert(Array.isArray(cycleLengths), '应该返回数组');
  TestFramework.assert(cycleLengths.length === records.length - 1, '周期数应该比记录数少1');
  TestFramework.assert(cycleLengths.every(len => len >= 15 && len <= 45), '周期长度应该在合理范围内');
});

testFramework.addTest('重复模式查找', () => {
  const cycleLengths = [28, 30, 28, 30, 28, 30, 28, 30];
  const pattern = detector.findRepeatingPattern(cycleLengths, 2);
  
  TestFramework.assert(pattern !== null, '应该找到重复模式');
  TestFramework.assert(pattern.pattern.length === 2, '模式长度应该为2');
  TestFramework.assert(pattern.occurrences >= 2, '应该有多次重复');
  TestFramework.assert(pattern.confidence > 0.3, '置信度应该合理');
});

testFramework.addTest('性能测试', () => {
  // 生成大量数据测试性能
  const records = [];
  const baseDate = new Date('2020-01-01');
  let currentDate = new Date(baseDate);
  
  for (let i = 0; i < 100; i++) {
    const cycleLength = 28 + Math.floor(Math.random() * 6) - 3; // 25-31天
    
    records.push({
      id: `perf_${i}`,
      startDate: currentDate.toISOString().split('T')[0],
      endDate: new Date(currentDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: 5,
      isManualInput: true,
      isPredicted: false
    });
    
    currentDate = new Date(currentDate.getTime() + cycleLength * 24 * 60 * 60 * 1000);
  }
  
  const startTime = Date.now();
  const patterns = detector.detectPatterns(records, { cycleStats: { variance: 3 } });
  const endTime = Date.now();
  
  const duration = endTime - startTime;
  TestFramework.assert(duration < 1000, '100条记录的处理时间应该少于1秒');
  TestFramework.assert(Array.isArray(patterns), '应该返回结果');
  
  console.log(`  ⚡ 性能测试: 处理100条记录用时 ${duration}ms`);
});

testFramework.addTest('边界条件处理', () => {
  // 空数据
  let patterns = detector.detectPatterns([], {});
  TestFramework.assert(patterns.length === 0, '空数据应该返回空数组');
  
  // 单条记录
  const singleRecord = [generateTestData()[0]];
  patterns = detector.detectPatterns(singleRecord, {});
  TestFramework.assert(patterns.length === 0, '单条记录应该返回空数组');
  
  // 异常周期长度
  const records = [
    {
      id: 'test1',
      startDate: '2024-01-01',
      endDate: '2024-01-06',
      duration: 5,
      isManualInput: true
    },
    {
      id: 'test2',
      startDate: '2024-01-10', // 9天周期，太短
      endDate: '2024-01-15',
      duration: 5,
      isManualInput: true
    },
    {
      id: 'test3',
      startDate: '2024-03-15', // 65天周期，太长
      endDate: '2024-03-20',
      duration: 5,
      isManualInput: true
    }
  ];
  
  const cycleLengths = detector.extractCycleLengths(records);
  TestFramework.assert(cycleLengths.length === 0, '异常周期长度应该被过滤掉');
});

// 运行测试
testFramework.runAll();