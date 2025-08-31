// 机器学习预测器单元测试

const TestFramework = require('../test-framework');
const MLPredictor = require('../../services/advanced-prediction/ml-predictor');

const testFramework = new TestFramework();
const predictor = new MLPredictor();

// 测试数据生成器
function generateRegularData() {
  const records = [];
  const baseDate = new Date('2024-01-01');
  
  // 生成规律的28天周期
  for (let i = 0; i < 12; i++) {
    const startDate = new Date(baseDate);
    startDate.setDate(baseDate.getDate() + i * 28);
    
    records.push({
      id: `regular_${i}`,
      startDate: startDate.toISOString().split('T')[0],
      endDate: new Date(startDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: 5,
      isManualInput: true,
      isPredicted: false
    });
  }
  
  return records;
}

function generateTrendingData() {
  const records = [];
  const baseDate = new Date('2024-01-01');
  let currentDate = new Date(baseDate);
  
  // 生成逐渐变长的周期 (26, 27, 28, 29, 30, 31, 32)
  for (let i = 0; i < 8; i++) {
    const cycleLength = 26 + i;
    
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
  
  return records;
}

function generateSeasonalData() {
  const records = [];
  const baseDate = new Date('2023-01-01');
  
  // 生成18个月的数据，春夏短，秋冬长
  for (let i = 0; i < 18; i++) {
    const startDate = new Date(baseDate);
    startDate.setMonth(baseDate.getMonth() + i);
    
    const month = startDate.getMonth() + 1;
    const cycleLength = (month >= 3 && month <= 8) ? 26 : 30;
    
    if (i > 0) {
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
  const pattern = [28, 30, 26, 29]; // 重复模式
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

function createMockPatterns() {
  return [
    {
      type: 'cyclic_repetition',
      confidence: 0.8,
      details: {
        pattern: [28, 30, 26, 29],
        patternLength: 4
      }
    },
    {
      type: 'seasonal',
      confidence: 0.7,
      details: {
        monthlyAverages: {
          1: 30, 2: 29, 3: 27, 4: 26, 5: 26, 6: 27,
          7: 28, 8: 28, 9: 29, 10: 30, 11: 31, 12: 30
        }
      }
    },
    {
      type: 'long_term_cycle_trend',
      confidence: 0.6,
      details: {
        slope: 0.2,
        direction: '增长'
      }
    }
  ];
}

// =============== 测试用例 ===============

testFramework.addTest('ML预测器初始化', () => {
  const predictor = new MLPredictor();
  TestFramework.assert(predictor !== null, '预测器应该成功初始化');
  TestFramework.assert(typeof predictor.predict === 'function', '应该有predict方法');
  TestFramework.assert(predictor.config.predictionHorizon === 6, '默认预测6个周期');
});

testFramework.addTest('数据不足处理', () => {
  const records = generateRegularData().slice(0, 2); // 只有2条记录
  const result = predictor.predict(records, [], {});
  
  TestFramework.assert(result.success === false, '数据不足时应该返回失败');
  TestFramework.assert(result.predictions.length === 0, '应该返回空预测');
  TestFramework.assert(result.message.includes('数据不足'), '应该有数据不足的消息');
});

testFramework.addTest('数据预处理', () => {
  const records = generateRegularData();
  const processedData = predictor.preprocessData(records);
  
  TestFramework.assert(Array.isArray(processedData.cycleLengths), '应该有周期长度数组');
  TestFramework.assert(Array.isArray(processedData.timeWeights), '应该有时间权重数组');
  TestFramework.assert(processedData.cycleLengths.length === records.length - 1, '周期数应该比记录数少1');
  TestFramework.assert(processedData.timeWeights.length === processedData.cycleLengths.length, '权重数应该等于周期数');
  
  // 检查时间权重递增
  for (let i = 1; i < processedData.timeWeights.length; i++) {
    TestFramework.assert(processedData.timeWeights[i] >= processedData.timeWeights[i-1], '时间权重应该递增');
  }
});

testFramework.addTest('线性回归预测', () => {
  const records = generateTrendingData();
  const processedData = predictor.preprocessData(records);
  const result = predictor.linearRegressionPredict(processedData);
  
  TestFramework.assert(Array.isArray(result.predictions), '应该返回预测数组');
  TestFramework.assert(result.predictions.length === 6, '应该预测6个周期');
  TestFramework.assert(result.confidence >= 0 && result.confidence <= 1, '置信度应该在0-1之间');
  TestFramework.assert(typeof result.slope === 'number', '应该有斜率值');
  TestFramework.assert(typeof result.rSquared === 'number', '应该有R²值');
  
  // 对于增长趋势，预测值应该逐渐增大
  for (let i = 1; i < result.predictions.length; i++) {
    TestFramework.assert(result.predictions[i] >= result.predictions[i-1] - 2, '趋势预测应该体现增长');
  }
  
  console.log('  📈 线性回归预测:', result.predictions.slice(0, 3));
});

testFramework.addTest('加权移动平均预测', () => {
  const records = generateRegularData();
  const processedData = predictor.preprocessData(records);
  const result = predictor.weightedAveragePredict(processedData);
  
  TestFramework.assert(Array.isArray(result.predictions), '应该返回预测数组');
  TestFramework.assert(result.predictions.length === 6, '应该预测6个周期');
  TestFramework.assert(result.confidence >= 0 && result.confidence <= 1, '置信度应该在0-1之间');
  TestFramework.assert(typeof result.weightedAverage === 'number', '应该有加权平均值');
  
  // 规律数据的预测应该接近28天
  const avgPrediction = result.predictions.reduce((sum, val) => sum + val, 0) / result.predictions.length;
  TestFramework.assert(Math.abs(avgPrediction - 28) <= 2, '预测平均值应该接近28天');
  
  console.log('  📊 加权平均预测:', result.predictions.slice(0, 3));
});

testFramework.addTest('季节性调整预测', () => {
  const records = generateSeasonalData();
  const patterns = createMockPatterns();
  const processedData = predictor.preprocessData(records);
  const result = predictor.seasonalAdjustmentPredict(processedData, patterns);
  
  TestFramework.assert(Array.isArray(result.predictions), '应该返回预测数组');
  TestFramework.assert(result.predictions.length === 6, '应该预测6个周期');
  TestFramework.assert(result.hasSeasonality === true, '应该检测到季节性');
  TestFramework.assert(typeof result.baseAverage === 'number', '应该有基础平均值');
  
  console.log('  🌱 季节性预测:', result.predictions.slice(0, 3));
});

testFramework.addTest('基于模式的预测', () => {
  const records = generateRepeatingPatternData();
  const patterns = createMockPatterns();
  const processedData = predictor.preprocessData(records);
  const result = predictor.patternBasedPredict(processedData, patterns);
  
  TestFramework.assert(Array.isArray(result.predictions), '应该返回预测数组');
  TestFramework.assert(result.predictions.length === 6, '应该预测6个周期');
  
  if (result.isRepeating) {
    TestFramework.assert(Array.isArray(result.pattern), '重复模式应该有模式数组');
    TestFramework.assert(typeof result.currentPosition === 'number', '应该有当前位置');
    console.log('  🔄 重复模式预测:', result.predictions.slice(0, 3));
  } else if (result.isStable) {
    TestFramework.assert(typeof result.stableValue === 'number', '稳定模式应该有稳定值');
    console.log('  ⚖️ 稳定期预测:', result.predictions.slice(0, 3));
  } else if (result.hasTrend) {
    TestFramework.assert(typeof result.slope === 'number', '趋势模式应该有斜率');
    console.log('  📈 趋势模式预测:', result.predictions.slice(0, 3));
  }
});

testFramework.addTest('集成预测', () => {
  const records = generateRegularData();
  const patterns = createMockPatterns();
  const result = predictor.predict(records, patterns, { dataQuality: 0.8 });
  
  TestFramework.assert(result.success === true, '预测应该成功');
  TestFramework.assert(Array.isArray(result.predictions), '应该返回预测数组');
  TestFramework.assert(result.predictions.length === 6, '应该预测6个周期');
  
  // 检查预测结果结构
  result.predictions.forEach((prediction, index) => {
    TestFramework.assert(typeof prediction.id === 'string', '预测应该有ID');
    TestFramework.assert(typeof prediction.startDate === 'string', '预测应该有开始日期');
    TestFramework.assert(typeof prediction.endDate === 'string', '预测应该有结束日期');
    TestFramework.assert(typeof prediction.cycleLength === 'number', '预测应该有周期长度');
    TestFramework.assert(prediction.confidence >= 0 && prediction.confidence <= 1, '置信度应该在0-1之间');
    TestFramework.assert(prediction.isPredicted === true, '应该标记为预测');
    TestFramework.assert(prediction.algorithm === 'ensemble_ml', '应该标记为集成ML算法');
  });
  
  // 检查元数据
  TestFramework.assert(result.metadata, '应该有元数据');
  TestFramework.assert(result.metadata.algorithmWeights, '应该有算法权重');
  TestFramework.assert(typeof result.metadata.dataQuality === 'number', '应该有数据质量评分');
  TestFramework.assert(Array.isArray(result.metadata.predictiveFactors), '应该有预测因子');
  
  console.log('  🎯 集成预测结果:', result.predictions.slice(0, 3).map(p => ({
    cycle: p.cycleLength,
    confidence: p.confidence.toFixed(2),
    date: p.startDate
  })));
});

testFramework.addTest('置信度计算', () => {
  const mockPredictions = {
    linearRegression: { predictions: [28, 29, 28], confidence: 0.8 },
    weightedAverage: { predictions: [28, 28, 29], confidence: 0.9 },
    seasonalAdjustment: { predictions: [27, 29, 28], confidence: 0.7 },
    patternBased: { predictions: [28, 29, 27], confidence: 0.6 }
  };
  
  const ensemblePredictions = [28, 29, 28];
  const historicalAnalysis = { dataQuality: 0.8 };
  
  const confidenceScores = predictor.calculateConfidence(
    mockPredictions, 
    ensemblePredictions, 
    historicalAnalysis
  );
  
  TestFramework.assert(Array.isArray(confidenceScores), '应该返回置信度数组');
  TestFramework.assert(confidenceScores.length === ensemblePredictions.length, '置信度数量应该等于预测数量');
  
  confidenceScores.forEach((score, index) => {
    TestFramework.assert(score >= 0 && score <= 1, `置信度[${index}]应该在0-1之间`);
    if (index > 0) {
      TestFramework.assert(score <= confidenceScores[index - 1], '时间越远置信度应该越低');
    }
  });
  
  console.log('  📊 置信度分布:', confidenceScores.map(s => s.toFixed(2)));
});

testFramework.addTest('数据质量评估', () => {
  const goodData = predictor.preprocessData(generateRegularData());
  const poorData = predictor.preprocessData(generateRegularData().slice(0, 3));
  
  const goodQuality = predictor.assessDataQuality(goodData);
  const poorQuality = predictor.assessDataQuality(poorData);
  
  TestFramework.assert(goodQuality >= 0 && goodQuality <= 1, '数据质量应该在0-1之间');
  TestFramework.assert(poorQuality >= 0 && poorQuality <= 1, '数据质量应该在0-1之间');
  TestFramework.assert(goodQuality > poorQuality, '更多数据应该有更高质量评分');
  
  console.log('  📈 数据质量: 好数据', goodQuality.toFixed(2), '差数据', poorQuality.toFixed(2));
});

testFramework.addTest('趋势计算', () => {
  const increasingValues = [25, 27, 29, 31];
  const decreasingValues = [31, 29, 27, 25];
  const stableValues = [28, 28, 28, 28];
  
  const increasingTrend = predictor.calculateRecentTrend(increasingValues);
  const decreasingTrend = predictor.calculateRecentTrend(decreasingValues);
  const stableTrend = predictor.calculateRecentTrend(stableValues);
  
  TestFramework.assert(increasingTrend > 0, '递增序列应该有正趋势');
  TestFramework.assert(decreasingTrend < 0, '递减序列应该有负趋势');
  TestFramework.assert(Math.abs(stableTrend) < 0.1, '稳定序列应该无明显趋势');
  
  console.log('  📈 趋势计算: 增长', increasingTrend.toFixed(2), 
              '下降', decreasingTrend.toFixed(2), 
              '稳定', stableTrend.toFixed(2));
});

testFramework.addTest('一致性计算', () => {
  const consistentValues = [28, 28, 28, 28];
  const inconsistentValues = [20, 35, 22, 40];
  const moderateValues = [26, 28, 30, 27];
  
  const highConsistency = predictor.calculateConsistency(consistentValues);
  const lowConsistency = predictor.calculateConsistency(inconsistentValues);
  const moderateConsistency = predictor.calculateConsistency(moderateValues);
  
  TestFramework.assert(highConsistency >= 0 && highConsistency <= 1, '一致性应该在0-1之间');
  TestFramework.assert(lowConsistency >= 0 && lowConsistency <= 1, '一致性应该在0-1之间');
  TestFramework.assert(moderateConsistency >= 0 && moderateConsistency <= 1, '一致性应该在0-1之间');
  
  TestFramework.assert(highConsistency > moderateConsistency, '高一致性应该大于中等一致性');
  TestFramework.assert(moderateConsistency > lowConsistency, '中等一致性应该大于低一致性');
  
  console.log('  📊 一致性评分: 高', highConsistency.toFixed(2), 
              '中', moderateConsistency.toFixed(2), 
              '低', lowConsistency.toFixed(2));
});

testFramework.addTest('性能测试', () => {
  // 生成大量数据测试性能
  const records = [];
  const baseDate = new Date('2020-01-01');
  let currentDate = new Date(baseDate);
  
  for (let i = 0; i < 50; i++) {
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
  
  const patterns = createMockPatterns();
  const historicalAnalysis = { dataQuality: 0.8 };
  
  const startTime = Date.now();
  const result = predictor.predict(records, patterns, historicalAnalysis);
  const endTime = Date.now();
  
  const duration = endTime - startTime;
  TestFramework.assert(duration < 500, '50条记录的处理时间应该少于500ms');
  TestFramework.assert(result.success === true, '大数据集预测应该成功');
  TestFramework.assert(result.predictions.length === 6, '应该返回6个预测');
  
  console.log(`  ⚡ 性能测试: 处理50条记录用时 ${duration}ms`);
});

testFramework.addTest('边界条件处理', () => {
  // 空数据
  let result = predictor.predict([], [], {});
  TestFramework.assert(result.success === false, '空数据应该失败');
  
  // 异常周期长度
  const abnormalRecords = [
    {
      id: 'test1',
      startDate: '2024-01-01',
      endDate: '2024-01-06',
      duration: 5
    },
    {
      id: 'test2',
      startDate: '2024-01-10', // 9天周期，太短
      endDate: '2024-01-15',
      duration: 5
    },
    {
      id: 'test3',
      startDate: '2024-03-20', // 70天周期，太长
      endDate: '2024-03-25',
      duration: 5
    }
  ];
  
  result = predictor.predict(abnormalRecords, [], {});
  TestFramework.assert(result.success === false, '异常数据应该失败');
  
  // 最小有效数据 (4条记录产生3个周期长度)
  const minimalRecords = generateRegularData().slice(0, 4);
  result = predictor.predict(minimalRecords, [], {});
  TestFramework.assert(result.success === true, '最小有效数据应该成功');
  TestFramework.assert(result.predictions.length === 6, '应该返回预测结果');
});

// 运行测试
testFramework.runAll();