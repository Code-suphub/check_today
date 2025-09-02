// 测试新的实时计算系统
const mockStorage = {};
global.wx = {
  setStorageSync: function(key, data) { mockStorage[key] = data; },
  getStorageSync: function(key) { return mockStorage[key] || (key.includes('records') || key.includes('index') ? {} : []); },
  removeStorageSync: function(key) { delete mockStorage[key]; }
};

const PeriodDataService = require('./services/period-data-service');
const RealtimeCalculator = require('./services/realtime-calculator');

async function testRealtimeSystem() {
  try {
    console.log('🧪 测试新的实时计算系统...\n');
    
    const dataService = new PeriodDataService();
    await dataService.initialize();
    
    // 清除现有数据
    dataService.periodRecords.clear();
    dataService.dateIndex.index.clear();
    
    // 创建实际经期记录：2025-08-13 到 2025-08-18
    console.log('📅 创建实际经期记录: 2025-08-13 到 2025-08-18');
    await dataService.startPeriod('2025-08-13');
    await dataService.endPeriod('2025-08-18');
    
    console.log('\n🔍 测试不同类型日期...');
    
    const testDates = [
      '2025-08-10', // 经期前
      '2025-08-15', // 经期中
      '2025-08-20', // 经期后预测阶段
      '2025-09-01', // 今天（假设）
      '2025-09-15', // 预测经期
      '2025-09-25', // 预测其他阶段
      '2025-10-15', // 远期预测
    ];
    
    for (const date of testDates) {
      const info = await dataService.getDateCycleInfo(date);
      if (info) {
        const status = info.isPredicted ? '预测' : '实际';
        const line = info.isDashed ? '虚线' : '实线';
        console.log(`${date}: ${status}${info.phase} (${line})`);
      } else {
        console.log(`${date}: 无数据`);
      }
    }
    
    console.log('\n📊 测试月份预测数据生成...');
    
    const months = ['2025-08', '2025-09', '2025-10'];
    for (const yearMonth of months) {
      const predictionData = await dataService.getMonthPredictionData(yearMonth);
      const realDates = Array.from(predictionData.phaseData.keys()).filter(date => {
        const info = predictionData.phaseData.get(date);
        return !info.isPredicted; // 实际数据
      });
      const predictedDates = Array.from(predictionData.phaseData.keys()).filter(date => {
        const info = predictionData.phaseData.get(date);
        return info.isPredicted; // 预测数据
      });
      
      console.log(`${yearMonth}: 实际${realDates.length}天, 预测${predictedDates.length}天`);
    }
    
    console.log('\n🚀 测试经期创建规则...');
    
    // 测试在不同阶段创建经期
    const createTestDates = [
      '2025-08-12', // 经期前，应该可以
      '2025-08-15', // 经期中，应该失败
      '2025-08-20', // 预测安全期，应该可以
      '2025-09-15', // 预测经期，应该可以
    ];
    
    for (const date of createTestDates) {
      try {
        // 只测试，不实际创建
        const actualRecords = Array.from(dataService.periodRecords.values());
        let canCreate = true;
        let reason = '可以创建';
        
        // 检查是否在实际经期内
        for (const record of actualRecords) {
          if (record.isManualInput && record.startDate && record.endDate) {
            const startDate = new Date(record.startDate);
            const endDate = new Date(record.endDate);
            const targetDate = new Date(date);
            
            if (targetDate >= startDate && targetDate <= endDate) {
              canCreate = false;
              reason = '在实际经期内，不能创建';
              break;
            }
          }
        }
        
        console.log(`${date}: ${reason}`);
      } catch (error) {
        console.log(`${date}: ${error.message}`);
      }
    }
    
    return true;
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
    return false;
  }
}

// 运行测试
if (typeof module !== 'undefined' && require.main === module) {
  testRealtimeSystem().then(success => {
    if (success) {
      console.log('\n✅ 实时计算系统测试完成！');
    } else {
      console.log('\n❌ 实时计算系统测试失败！');
    }
  });
}

module.exports = { testRealtimeSystem };