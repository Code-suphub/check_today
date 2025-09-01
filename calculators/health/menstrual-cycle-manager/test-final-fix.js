// 测试最终修复后的预测系统
const mockStorage = {};
global.wx = {
  setStorageSync: function(key, data) { mockStorage[key] = data; },
  getStorageSync: function(key) { return mockStorage[key] || (key.includes('records') || key.includes('index') ? {} : []); },
  removeStorageSync: function(key) { delete mockStorage[key]; }
};

const PeriodDataService = require('./services/period-data-service');

async function testFinalFix() {
  try {
    console.log('🧪 测试最终修复后的预测系统...\n');
    
    const dataService = new PeriodDataService();
    await dataService.initialize();
    
    // 清除现有数据
    dataService.periodRecords.clear();
    dataService.dateIndex.index.clear();
    
    // 创建实际经期记录：2025-08-13 到 2025-08-18
    console.log('📅 创建实际经期记录: 2025-08-13 到 2025-08-18');
    await dataService.startPeriod('2025-08-13');
    await dataService.endPeriod('2025-08-18');
    
    console.log('\n🔍 测试边界日期...');
    
    const testDates = [
      '2025-09-30', // 9月最后一天
      '2025-10-07', // 跨月安全期
      '2025-10-31', // 10月最后一天
      '2025-11-30', // 11月最后一天
      '2025-12-31', // 12月最后一天
      '2026-01-31', // 1月最后一天
      '2026-02-28'  // 2月最后一天
    ];
    
    for (const date of testDates) {
      const info = await dataService.getDateCycleInfo(date);
      console.log(`${date}: ${info ? `${info.phase} (预测: ${info.isPredicted})` : '❌ 空白'}`);
    }
    
    console.log('\n📊 检查各月份预测覆盖...');
    
    const months = ['2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02'];
    
    for (const yearMonth of months) {
      const predictionData = await dataService.getMonthPredictionData(yearMonth);
      console.log(`${yearMonth}: ${predictionData.predictions.length}个周期, ${predictionData.phaseData.size}个日期`);
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
    return false;
  }
}

// 运行测试
if (typeof module !== 'undefined' && require.main === module) {
  testFinalFix().then(success => {
    if (success) {
      console.log('\n✅ 最终修复测试完成！');
    } else {
      console.log('\n❌ 最终修复测试失败！');
    }
  });
}

module.exports = { testFinalFix };