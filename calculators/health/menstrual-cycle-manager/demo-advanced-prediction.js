// calculators/health/menstrual-cycle-manager/demo-advanced-prediction.js
// 高级预测系统演示

const AdvancedPredictionEngine = require('./services/advanced-prediction/advanced-prediction-engine');

async function runAdvancedPredictionDemo() {
  console.log('🌟 ===== 高级预测系统演示 =====\n');
  
  // 创建高级预测引擎
  const engine = new AdvancedPredictionEngine({
    analysisDepth: 'comprehensive',
    enableCache: true,
    adaptiveWeighting: true
  });
  
  // 生成演示数据：一年的经期记录，包含不同模式
  console.log('📊 生成演示数据...');
  const records = generateDemoData();
  console.log(`✅ 生成了 ${records.length} 条经期记录\n`);
  
  // 执行全面预测分析
  console.log('🔮 执行全面预测分析...\n');
  const result = await engine.predict(records);
  
  if (!result.success) {
    console.error('❌ 预测失败:', result.error);
    return;
  }
  
  // 显示分析结果
  displayAnalysisResults(result);
  
  // 显示预测结果
  displayPredictionResults(result);
  
  // 显示洞察和建议
  displayInsightsAndRecommendations(result);
  
  // 显示质量指标
  displayQualityMetrics(result);
  
  console.log('\n🎯 ===== 演示完成 =====');
}

function generateDemoData() {
  const records = [];
  const baseDate = new Date('2024-01-01');
  
  // 生成16个月的数据，包含多种特征
  const patterns = [
    { season: 'winter', baseCycle: 29, variation: 2 },
    { season: 'spring', baseCycle: 27, variation: 1 },
    { season: 'summer', baseCycle: 26, variation: 2 },
    { season: 'autumn', baseCycle: 30, variation: 1 }
  ];
  
  let currentDate = new Date(baseDate);
  
  for (let i = 0; i < 16; i++) {
    const month = currentDate.getMonth();
    const seasonIndex = Math.floor(month / 3) % 4;
    const pattern = patterns[seasonIndex];
    
    // 基础周期长度 + 随机变化
    const cycleLength = pattern.baseCycle + Math.floor(Math.random() * pattern.variation * 2) - pattern.variation;
    
    // 经期持续时间
    const duration = 4 + Math.floor(Math.random() * 3); // 4-6天
    
    records.push({
      id: `demo_${i + 1}`,
      startDate: currentDate.toISOString().split('T')[0],
      endDate: new Date(currentDate.getTime() + duration * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      duration: duration,
      // 每3个周期添加排卵日数据
      ovulationDate: i % 3 === 0 ? 
        new Date(currentDate.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : 
        null,
      // 偶尔添加症状数据
      symptoms: i % 4 === 0 ? ['mild_cramps', 'mood_change'] : [],
      flow: ['light', 'medium', 'heavy'][Math.floor(Math.random() * 3)],
      isManualInput: true,
      isPredicted: false
    });
    
    // 移动到下一个周期
    currentDate = new Date(currentDate.getTime() + cycleLength * 24 * 60 * 60 * 1000);
  }
  
  return records;
}

function displayAnalysisResults(result) {
  console.log('📊 === 分析结果 ===');
  console.log(`⏱️  处理时间: ${result.metadata.processingTime}ms`);
  console.log(`📈 数据质量评分: ${(result.metadata.dataQuality * 100).toFixed(1)}%`);
  console.log(`🔍 分析记录数: ${result.metadata.recordsAnalyzed}`);
  console.log(`🎯 检测模式数: ${result.metadata.patternsDetected}`);
  console.log(`🧠 使用方法: ${result.metadata.methodsUsed.join(', ')}`);
  
  if (result.metadata.usedFallback) {
    console.log('⚠️  使用了备用预测策略');
  }
  
  console.log('');
}

function displayPredictionResults(result) {
  console.log('🔮 === 预测结果 ===');
  console.log(`📈 整体置信度: ${(result.confidence.overall * 100).toFixed(1)}%`);
  console.log('');
  
  console.log('📅 未来6个周期预测:');
  result.predictions.slice(0, 6).forEach((prediction, index) => {
    const confidenceLevel = getConfidenceLevel(prediction.confidence);
    const riskLevel = prediction.riskAssessment?.delayRisk || 'unknown';
    
    console.log(`  ${index + 1}. ${prediction.startDate} | ` +
               `周期: ${prediction.cycleLength}天 | ` +
               `置信度: ${(prediction.confidence * 100).toFixed(0)}% (${confidenceLevel}) | ` +
               `延迟风险: ${riskLevel}`);
  });
  
  console.log('');
}

function displayInsightsAndRecommendations(result) {
  console.log('💡 === 洞察分析 ===');
  
  // 历史洞察
  const historical = result.insights.historical;
  if (historical.averageCycle) {
    console.log(`📊 平均周期长度: ${historical.averageCycle.toFixed(1)}天`);
  }
  if (historical.variance) {
    console.log(`📈 周期变异性: ${historical.variance.toFixed(2)} (${getVariabilityLevel(historical.variance)})`);
  }
  if (historical.trend && historical.trend !== 'stable') {
    console.log(`📉 周期趋势: ${historical.trend}`);
  }
  
  // 模式洞察
  const patterns = result.insights.patterns;
  console.log(`🎯 检测到 ${patterns.totalPatterns} 个模式，其中 ${patterns.highQualityPatterns} 个高质量`);
  if (patterns.dominantTypes.length > 0) {
    console.log(`🔍 主导模式: ${patterns.dominantTypes.join(', ')}`);
  }
  
  console.log('');
  
  // 建议
  if (result.recommendations.length > 0) {
    console.log('💭 === 个性化建议 ===');
    result.recommendations.forEach((rec, index) => {
      const priority = getPriorityIcon(rec.priority);
      console.log(`  ${priority} ${rec.message}`);
    });
    console.log('');
  }
}

function displayQualityMetrics(result) {
  console.log('⭐ === 质量指标 ===');
  
  const metrics = result.qualityMetrics;
  console.log(`📊 数据完整性: ${(metrics.dataCompleteness * 100).toFixed(1)}%`);
  console.log(`🎯 预测可靠性: ${(metrics.predictionReliability * 100).toFixed(1)}%`);
  console.log(`⚖️  一致性分数: ${(metrics.consistencyScore * 100).toFixed(1)}%`);
  console.log(`🏆 总体质量分数: ${(metrics.overallScore * 100).toFixed(1)}%`);
  
  if (result.improvementSuggestions.length > 0) {
    console.log('');
    console.log('🔧 改进建议:');
    result.improvementSuggestions.forEach(suggestion => {
      console.log(`  • ${suggestion}`);
    });
  }
  
  console.log('');
  
  // 准确性评估
  if (result.accuracyAssessment) {
    const assessment = result.accuracyAssessment;
    console.log('🎯 预测精度评估:');
    console.log(`  理论准确率: ${(assessment.theoreticalAccuracy * 100).toFixed(1)}%`);
    console.log(`  预期范围: ${(assessment.expectedRange[0] * 100).toFixed(1)}% - ${(assessment.expectedRange[1] * 100).toFixed(1)}%`);
    console.log(`  备注: ${assessment.note}`);
  }
}

// 辅助函数
function getConfidenceLevel(confidence) {
  if (confidence >= 0.8) return '很高';
  if (confidence >= 0.6) return '高';
  if (confidence >= 0.4) return '中等';
  if (confidence >= 0.2) return '低';
  return '很低';
}

function getVariabilityLevel(variance) {
  if (variance <= 2) return '低变异';
  if (variance <= 5) return '中等变异';
  return '高变异';
}

function getPriorityIcon(priority) {
  switch(priority) {
    case 'high': return '🔴';
    case 'medium': return '🟡';
    case 'low': return '🟢';
    default: return '⚪';
  }
}

// 运行演示
if (require.main === module) {
  runAdvancedPredictionDemo().catch(console.error);
}

module.exports = { runAdvancedPredictionDemo };