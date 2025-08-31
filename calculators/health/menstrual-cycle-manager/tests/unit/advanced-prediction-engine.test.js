// 高级预测引擎单元测试

const TestFramework = require('../test-framework');
const AdvancedPredictionEngine = require('../../services/advanced-prediction/advanced-prediction-engine');

const testFramework = new TestFramework();
const engine = new AdvancedPredictionEngine();

// 测试数据生成器
function generateComprehensiveTestData() {
  const records = [];
  const baseDate = new Date('2023-01-01');
  
  // 生成18个月的数据，包含多种模式
  for (let i = 0; i < 18; i++) {
    const startDate = new Date(baseDate);
    startDate.setMonth(baseDate.getMonth() + i);
    
    // 添加一些变化：春夏短周期，秋冬长周期，加上一些随机性
    const month = startDate.getMonth() + 1;
    const baseCycle = (month >= 3 && month <= 8) ? 27 : 29;
    const randomVariation = Math.floor(Math.random() * 4) - 2; // -2 to +2
    const cycleLength = baseCycle + randomVariation;
    
    if (i > 0) {
      const prevRecord = records[i - 1];
      const prevStart = new Date(prevRecord.startDate);
      startDate.setTime(prevStart.getTime() + cycleLength * 24 * 60 * 60 * 1000);
    }
    
    const duration = 4 + Math.floor(Math.random() * 3); // 4-6天
    
    records.push({
      id: `comprehensive_${i}`,
      startDate: startDate.toISOString().split('T')[0],
      endDate: new Date(startDate.getTime() + duration * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: duration,
      isManualInput: true,
      isPredicted: false,
      // 添加一些可选字段
      ovulationDate: i % 3 === 0 ? new Date(startDate.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : null,
      symptoms: i % 4 === 0 ? ['cramps', 'mood_change'] : []
    });
  }
  
  return records;
}

function generateMinimalTestData() {
  const records = [];
  const baseDate = new Date('2024-01-01');
  
  // 生成最少的有效数据
  for (let i = 0; i < 4; i++) {
    const startDate = new Date(baseDate);
    startDate.setDate(baseDate.getDate() + i * 28);
    
    records.push({
      id: `minimal_${i}`,
      startDate: startDate.toISOString().split('T')[0],
      duration: 5
    });
  }
  
  return records;
}

function generateHighQualityData() {
  const records = [];
  const baseDate = new Date('2023-01-01');
  
  // 生成高质量数据：规律的28天周期，完整信息
  for (let i = 0; i < 15; i++) {
    const startDate = new Date(baseDate);
    startDate.setDate(baseDate.getDate() + i * 28);
    
    const duration = 5;
    const ovulationDate = new Date(startDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    
    records.push({
      id: `quality_${i}`,
      startDate: startDate.toISOString().split('T')[0],
      endDate: new Date(startDate.getTime() + duration * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: duration,
      ovulationDate: ovulationDate.toISOString().split('T')[0],
      symptoms: ['mild_cramps'],
      flow: 'medium',
      mood: 'normal',
      temperature: 36.5,
      isManualInput: true,
      isPredicted: false
    });
  }
  
  return records;
}

// =============== 测试用例 ===============

testFramework.addTest('高级预测引擎初始化', () => {
  const engine = new AdvancedPredictionEngine();
  TestFramework.assert(engine !== null, '引擎应该成功初始化');
  TestFramework.assert(typeof engine.predict === 'function', '应该有predict方法');
  TestFramework.assert(engine.historicalAnalyzer !== null, '应该初始化历史分析器');
  TestFramework.assert(engine.patternDetector !== null, '应该初始化模式检测器');
  TestFramework.assert(engine.mlPredictor !== null, '应该初始化ML预测器');
});

testFramework.addTest('输入验证', async () => {
  // 空数组
  let result = await engine.predict([]);
  TestFramework.assert(result.success === false, '空数组应该失败');
  TestFramework.assert(result.error.includes('至少需要2条'), '应该有最少记录要求');
  
  // 单条记录
  const singleRecord = [{ startDate: '2024-01-01', duration: 5 }];
  result = await engine.predict(singleRecord);
  TestFramework.assert(result.success === false, '单条记录应该失败');
  
  // 无效记录格式
  const invalidRecords = [
    { startDate: '2024-01-01' }, // 缺少duration
    { duration: 5 } // 缺少startDate
  ];
  result = await engine.predict(invalidRecords);
  TestFramework.assert(result.success === false, '无效格式应该失败');
});

testFramework.addTest('综合预测分析', async () => {
  const records = generateComprehensiveTestData();
  const result = await engine.predict(records);
  
  TestFramework.assert(result.success === true, '综合预测应该成功');
  TestFramework.assert(Array.isArray(result.predictions), '应该返回预测数组');
  TestFramework.assert(result.predictions.length > 0, '应该有预测结果');
  
  // 检查预测结构
  result.predictions.forEach((prediction, index) => {
    TestFramework.assert(typeof prediction.id === 'string', '预测应该有ID');
    TestFramework.assert(typeof prediction.startDate === 'string', '预测应该有开始日期');
    TestFramework.assert(typeof prediction.endDate === 'string', '预测应该有结束日期');
    TestFramework.assert(typeof prediction.cycleLength === 'number', '预测应该有周期长度');
    TestFramework.assert(prediction.confidence >= 0 && prediction.confidence <= 1, '置信度应该在0-1之间');
    TestFramework.assert(prediction.isPredicted === true, '应该标记为预测');
    
    // 检查增强字段
    TestFramework.assert(prediction.historicalContext, '应该有历史上下文');
    TestFramework.assert(prediction.patternContext, '应该有模式上下文');
    TestFramework.assert(prediction.riskAssessment, '应该有风险评估');
    TestFramework.assert(typeof prediction.explanation === 'string', '应该有解释');
  });
  
  console.log('  🎯 综合预测结果:');
  console.log('    - 预测数量:', result.predictions.length);
  console.log('    - 整体置信度:', result.confidence.overall.toFixed(2));
  console.log('    - 处理时间:', result.metadata.processingTime, 'ms');
});

testFramework.addTest('置信度计算', async () => {
  const records = generateHighQualityData();
  const result = await engine.predict(records);
  
  TestFramework.assert(result.success === true, '高质量数据预测应该成功');
  TestFramework.assert(result.confidence, '应该有置信度信息');
  TestFramework.assert(typeof result.confidence.overall === 'number', '应该有整体置信度');
  TestFramework.assert(result.confidence.overall >= 0 && result.confidence.overall <= 1, '整体置信度应该在0-1之间');
  
  // 检查分方法置信度
  TestFramework.assert(result.confidence.byMethod, '应该有分方法置信度');
  TestFramework.assert(typeof result.confidence.byMethod.historical === 'number', '应该有历史方法置信度');
  TestFramework.assert(typeof result.confidence.byMethod.pattern === 'number', '应该有模式方法置信度');
  TestFramework.assert(typeof result.confidence.byMethod.ml === 'number', '应该有ML方法置信度');
  
  // 检查置信度因子
  TestFramework.assert(Array.isArray(result.confidence.factors), '应该有置信度因子');
  result.confidence.factors.forEach(factor => {
    TestFramework.assert(typeof factor.name === 'string', '因子应该有名称');
    TestFramework.assert(typeof factor.value === 'number', '因子应该有值');
    TestFramework.assert(typeof factor.weight === 'number', '因子应该有权重');
  });
  
  console.log('  📊 置信度分析:');
  console.log('    - 整体:', result.confidence.overall.toFixed(2));
  console.log('    - 历史:', result.confidence.byMethod.historical.toFixed(2));
  console.log('    - 模式:', result.confidence.byMethod.pattern.toFixed(2));
  console.log('    - ML:', result.confidence.byMethod.ml.toFixed(2));
});

testFramework.addTest('洞察分析', async () => {
  const records = generateComprehensiveTestData();
  const result = await engine.predict(records);
  
  TestFramework.assert(result.success === true, '预测应该成功');
  TestFramework.assert(result.insights, '应该有洞察信息');
  
  // 检查历史洞察
  TestFramework.assert(result.insights.historical, '应该有历史洞察');
  TestFramework.assert(typeof result.insights.historical.averageCycle === 'number', '应该有平均周期');
  TestFramework.assert(typeof result.insights.historical.dataQuality === 'number', '应该有数据质量');
  
  // 检查模式洞察
  TestFramework.assert(result.insights.patterns, '应该有模式洞察');
  TestFramework.assert(typeof result.insights.patterns.totalPatterns === 'number', '应该有模式总数');
  TestFramework.assert(Array.isArray(result.insights.patterns.dominantTypes), '应该有主导模式类型');
  
  // 检查预测洞察
  TestFramework.assert(result.insights.predictions, '应该有预测洞察');
  TestFramework.assert(typeof result.insights.predictions.status === 'string', '应该有预测状态');
  
  console.log('  🔍 洞察分析:');
  console.log('    - 平均周期:', result.insights.historical.averageCycle, '天');
  console.log('    - 检测模式:', result.insights.patterns.totalPatterns, '个');
  console.log('    - 主导类型:', result.insights.patterns.dominantTypes);
});

testFramework.addTest('建议生成', async () => {
  const records = generateMinimalTestData();
  const result = await engine.predict(records);
  
  TestFramework.assert(result.success === true, '最小数据预测应该成功');
  TestFramework.assert(Array.isArray(result.recommendations), '应该有建议数组');
  
  result.recommendations.forEach(recommendation => {
    TestFramework.assert(typeof recommendation.type === 'string', '建议应该有类型');
    TestFramework.assert(typeof recommendation.priority === 'string', '建议应该有优先级');
    TestFramework.assert(typeof recommendation.message === 'string', '建议应该有消息');
    TestFramework.assert(typeof recommendation.actionable === 'boolean', '建议应该标明是否可操作');
  });
  
  // 最小数据应该有数据改进建议
  const hasDataImprovement = result.recommendations.some(r => r.type === 'data_improvement');
  TestFramework.assert(hasDataImprovement, '最小数据应该有数据改进建议');
  
  console.log('  💡 建议数量:', result.recommendations.length);
  console.log('  💡 建议类型:', result.recommendations.map(r => r.type));
});

testFramework.addTest('质量指标评估', async () => {
  const records = generateHighQualityData();
  const result = await engine.predict(records);
  
  TestFramework.assert(result.success === true, '预测应该成功');
  TestFramework.assert(result.qualityMetrics, '应该有质量指标');
  
  // 检查质量指标结构
  const metrics = result.qualityMetrics;
  TestFramework.assert(typeof metrics.dataCompleteness === 'number', '应该有数据完整性');
  TestFramework.assert(typeof metrics.predictionReliability === 'number', '应该有预测可靠性');
  TestFramework.assert(typeof metrics.consistencyScore === 'number', '应该有一致性分数');
  TestFramework.assert(typeof metrics.overallScore === 'number', '应该有总体分数');
  
  // 所有指标应该在0-1之间
  Object.values(metrics).forEach(value => {
    TestFramework.assert(value >= 0 && value <= 1, '质量指标应该在0-1之间');
  });
  
  // 高质量数据应该有较高的评分
  TestFramework.assert(metrics.dataCompleteness > 0.8, '高质量数据应该有高完整性');
  TestFramework.assert(metrics.overallScore > 0.6, '高质量数据应该有高总体分数');
  
  console.log('  📈 质量指标:');
  console.log('    - 数据完整性:', metrics.dataCompleteness.toFixed(2));
  console.log('    - 预测可靠性:', metrics.predictionReliability.toFixed(2));
  console.log('    - 一致性分数:', metrics.consistencyScore.toFixed(2));
  console.log('    - 总体分数:', metrics.overallScore.toFixed(2));
});

testFramework.addTest('缓存机制', async () => {
  // 创建新的引擎实例以避免之前的缓存
  const freshEngine = new AdvancedPredictionEngine();
  const records = generateComprehensiveTestData();
  
  // 首次预测
  const startTime1 = Date.now();
  const result1 = await freshEngine.predict(records);
  const duration1 = Date.now() - startTime1;
  
  TestFramework.assert(result1.success === true, '首次预测应该成功');
  
  // 第二次预测（应该使用缓存）
  const startTime2 = Date.now();
  const result2 = await freshEngine.predict(records);
  const duration2 = Date.now() - startTime2;
  
  TestFramework.assert(result2.success === true, '缓存预测应该成功');
  
  // 缓存应该提高性能（允许一定误差，因为时间测量可能不精确）
  TestFramework.assert(duration2 <= duration1, '缓存应该提高性能或至少不变差');
  
  // 结果应该一致
  TestFramework.assert(result1.predictions.length === result2.predictions.length, '缓存结果应该一致');
  TestFramework.assert(
    Math.abs(result1.confidence.overall - result2.confidence.overall) < 0.001,
    '缓存置信度应该一致'
  );
  
  console.log('  🚀 缓存性能:');
  console.log('    - 首次用时:', duration1, 'ms');
  console.log('    - 缓存用时:', duration2, 'ms');
  console.log('    - 性能提升:', duration1 > 0 ? ((duration1 - duration2) / duration1 * 100).toFixed(1) : '测量不精确', '%');
});

testFramework.addTest('备用预测策略', async () => {
  // 创建一个自定义引擎，强制ML预测失败
  const customEngine = new AdvancedPredictionEngine();
  
  // 模拟ML预测器失败
  const originalPredict = customEngine.mlPredictor.predict;
  customEngine.mlPredictor.predict = () => ({
    success: false,
    message: '模拟ML预测失败',
    predictions: []
  });
  
  const records = generateMinimalTestData();
  const result = await customEngine.predict(records);
  
  TestFramework.assert(result.success === true, '备用策略应该成功');
  TestFramework.assert(Array.isArray(result.predictions), '应该返回预测数组');
  TestFramework.assert(result.predictions.length > 0, '应该有备用预测');
  TestFramework.assert(result.metadata.usedFallback === true, '应该标记使用了备用策略');
  
  // 备用预测的置信度应该较低
  TestFramework.assert(result.confidence.overall < 0.5, '备用预测置信度应该较低');
  
  console.log('  🔄 备用策略:');
  console.log('    - 预测数量:', result.predictions.length);
  console.log('    - 置信度:', result.confidence.overall.toFixed(2));
});

testFramework.addTest('性能测试', async () => {
  // 测试大数据集性能
  const largeDataset = [];
  const baseDate = new Date('2020-01-01');
  let currentDate = new Date(baseDate);
  
  // 生成3年的数据
  for (let i = 0; i < 36; i++) {
    const cycleLength = 28 + Math.floor(Math.random() * 6) - 3; // 25-31天
    
    largeDataset.push({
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
  const result = await engine.predict(largeDataset);
  const duration = Date.now() - startTime;
  
  TestFramework.assert(result.success === true, '大数据集预测应该成功');
  TestFramework.assert(duration < 1000, '大数据集处理时间应该少于1秒');
  TestFramework.assert(result.predictions.length > 0, '应该有预测结果');
  
  console.log(`  ⚡ 性能测试: 处理${largeDataset.length}条记录用时 ${duration}ms`);
});

testFramework.addTest('边界条件处理', async () => {
  // 测试非常少的数据
  const minimalRecords = [
    { id: '1', startDate: '2024-01-01', duration: 5 },
    { id: '2', startDate: '2024-01-29', duration: 5 }
  ];
  
  const result = await engine.predict(minimalRecords);
  TestFramework.assert(result.success === true, '最少数据应该成功');
  
  // 测试异常数据
  const abnormalRecords = [
    { id: '1', startDate: '2024-01-01', duration: 5 },
    { id: '2', startDate: '2024-01-05', duration: 5 }, // 4天周期，异常
    { id: '3', startDate: '2024-03-01', duration: 5 }  // 56天周期，异常
  ];
  
  const abnormalResult = await engine.predict(abnormalRecords);
  TestFramework.assert(abnormalResult.success === true, '异常数据应该有备用处理');
  
  // 测试空值处理
  const incompleteRecords = [
    { id: '1', startDate: '2024-01-01', duration: 5 },
    { id: '2', startDate: '2024-01-29', duration: null },
    { id: '3', startDate: '2024-02-26', duration: 5 }
  ];
  
  const incompleteResult = await engine.predict(incompleteRecords);
  TestFramework.assert(incompleteResult.success === false, '不完整数据应该失败');
});

// 运行测试
testFramework.runAll();