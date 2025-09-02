// 测试进行中经期的显示问题
const mockStorage = {};
global.wx = {
  setStorageSync: function(key, data) { mockStorage[key] = data; },
  getStorageSync: function(key) { return mockStorage[key] || (key.includes('records') || key.includes('index') ? {} : []); },
  removeStorageSync: function(key) { delete mockStorage[key]; }
};

const PeriodDataService = require('./services/period-data-service');

async function testOngoingPeriod() {
  try {
    console.log('🧪 测试进行中经期的显示问题...\n');
    
    const dataService = new PeriodDataService();
    await dataService.initialize();
    
    // 清除现有数据
    dataService.periodRecords.clear();
    dataService.dateIndex.index.clear();
    
    // 创建第一个完整经期 8-13 到 8-18
    console.log('📅 步骤1: 创建完整经期: 2025-08-13 到 2025-08-18');
    await dataService.startPeriod('2025-08-13');
    await dataService.endPeriod('2025-08-18');
    
    // 创建第二个进行中的经期 8-31
    console.log('\n📅 步骤2: 创建进行中经期: 2025-08-31');
    const ongoingRecord = await dataService.startPeriod('2025-08-31');
    
    console.log('进行中经期记录:', ongoingRecord.toString());
    
    // 检查8-31的日期信息
    console.log('\n🔍 检查 2025-08-31 的日期信息:');
    
    // 直接从日期索引查询
    const indexInfo = dataService.dateIndex.getDateInfo('2025-08-31');
    console.log('日期索引信息:', indexInfo);
    
    // 通过 getDateCycleInfo 查询
    const cycleInfo = await dataService.getDateCycleInfo('2025-08-31');
    console.log('周期信息:', cycleInfo);
    
    // 检查实时计算器的结果
    const actualRecords = Array.from(dataService.periodRecords.values());
    const realtimeInfo = dataService.realtimeCalculator.calculateDateInfo('2025-08-31', actualRecords);
    console.log('实时计算器信息:', realtimeInfo);
    
    // 检查经期记录
    console.log('\n📋 所有经期记录:');
    actualRecords.forEach(record => {
      console.log(`- ${record.toString()}`);
    });
    
    // 验证期望结果
    console.log('\n✅ 验证结果:');
    const expectedPhase = 'menstrual';
    const actualPhase = cycleInfo ? cycleInfo.phase : 'unknown';
    const isCorrect = actualPhase === expectedPhase;
    
    console.log(`期望阶段: ${expectedPhase}`);
    console.log(`实际阶段: ${actualPhase}`);
    console.log(`结果: ${isCorrect ? '✅ 正确' : '❌ 错误'}`);
    
    if (!isCorrect) {
      console.log('\n🔍 问题诊断:');
      if (!indexInfo) {
        console.log('- 日期索引中没有8-31的信息');
      }
      if (realtimeInfo && realtimeInfo.isPredicted) {
        console.log('- 实时计算器返回的是预测数据而不是实际数据');
      }
    }
    
    return isCorrect;
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
    return false;
  }
}

// 运行测试
if (typeof module !== 'undefined' && require.main === module) {
  testOngoingPeriod().then(success => {
    if (success) {
      console.log('\n✅ 进行中经期显示测试通过！');
    } else {
      console.log('\n❌ 进行中经期显示测试失败！');
    }
  });
}

module.exports = { testOngoingPeriod };