// 测试相邻周期重新计算功能
const mockStorage = {};
global.wx = {
  setStorageSync: function(key, data) { mockStorage[key] = data; },
  getStorageSync: function(key) { return mockStorage[key] || (key.includes('records') || key.includes('index') ? {} : []); },
  removeStorageSync: function(key) { delete mockStorage[key]; }
};

const PeriodDataService = require('./services/period-data-service');

async function testAdjacentRecalculation() {
  try {
    console.log('🧪 测试相邻周期重新计算功能...\n');
    
    const dataService = new PeriodDataService();
    await dataService.initialize();
    
    // 清除现有数据
    dataService.periodRecords.clear();
    dataService.dateIndex.index.clear();
    
    // 第一步：创建第一个经期 8-13 到 8-18
    console.log('📅 步骤1: 创建第一个经期: 2025-08-13 到 2025-08-18');
    await dataService.startPeriod('2025-08-13');
    await dataService.endPeriod('2025-08-18');
    
    // 检查第一个经期创建后的阶段分配
    console.log('\n🔍 第一个经期完成后的阶段分配:');
    const testDates1 = ['2025-08-19', '2025-08-25', '2025-08-28', '2025-09-02', '2025-09-10'];
    for (const date of testDates1) {
      const info = dataService.dateIndex.getDateInfo(date);
      if (info) {
        console.log(`${date}: ${info.phase}`);
      } else {
        console.log(`${date}: 无数据`);
      }
    }
    
    // 第二步：创建第二个经期 8-31，这应该触发第一个经期阶段的重新计算
    console.log('\n📅 步骤2: 创建第二个经期: 2025-08-31');
    await dataService.startPeriod('2025-08-31');
    
    // 检查第二个经期创建后，第一个经期的阶段是否重新计算
    console.log('\n🔍 第二个经期创建后，第一个经期的阶段重新分配:');
    const testDates2 = ['2025-08-19', '2025-08-25', '2025-08-28', '2025-08-30'];
    for (const date of testDates2) {
      const info = dataService.dateIndex.getDateInfo(date);
      if (info) {
        console.log(`${date}: ${info.phase} (期望: 根据8-18到8-31重新分配)`);
      } else {
        console.log(`${date}: 无数据`);
      }
    }
    
    // 验证：检查8-18到8-30之间是否正确分配了前安全期、易孕期、后安全期
    console.log('\n✅ 验证阶段分配是否正确:');
    
    // 计算期望的分配
    // 8-18 (经期结束) 到 8-31 (下次经期开始) = 13天
    // 易孕期固定6天，剩余7天分配给安全期
    // 按40%:60%分配 = 前安全期3天(40% * 7 = 2.8 ≈ 3), 后安全期4天
    // 所以期望：
    // 8-19, 8-20, 8-21 = 前安全期 (3天)
    // 8-22, 8-23, 8-24, 8-25, 8-26, 8-27 = 易孕期 (6天)
    // 8-28, 8-29, 8-30 = 后安全期 (3天)
    
    const expectedPhases = {
      '2025-08-19': 'safe-before',
      '2025-08-20': 'safe-before',
      '2025-08-21': 'safe-before',
      '2025-08-22': 'fertile',
      '2025-08-23': 'fertile',
      '2025-08-24': 'fertile',
      '2025-08-25': 'fertile', // 排卵日应该在这附近
      '2025-08-26': 'fertile',
      '2025-08-27': 'fertile',
      '2025-08-28': 'safe-after',
      '2025-08-29': 'safe-after',
      '2025-08-30': 'safe-after'
    };
    
    let correctCount = 0;
    let totalCount = 0;
    
    for (const [date, expectedPhase] of Object.entries(expectedPhases)) {
      const info = dataService.dateIndex.getDateInfo(date);
      const actualPhase = info ? info.phase : 'unknown';
      const isCorrect = actualPhase === expectedPhase || 
                       (expectedPhase === 'fertile' && actualPhase === 'ovulation'); // 排卵日也是正确的
      
      console.log(`${date}: 期望=${expectedPhase}, 实际=${actualPhase} ${isCorrect ? '✅' : '❌'}`);
      
      if (isCorrect) correctCount++;
      totalCount++;
    }
    
    console.log(`\n📊 阶段分配准确率: ${correctCount}/${totalCount} (${Math.round(correctCount/totalCount*100)}%)`);
    
    if (correctCount === totalCount) {
      console.log('🎉 相邻周期重新计算功能工作正常！');
      return true;
    } else {
      console.log('⚠️ 相邻周期重新计算需要进一步调整');
      return false;
    }
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
    return false;
  }
}

// 运行测试
if (typeof module !== 'undefined' && require.main === module) {
  testAdjacentRecalculation().then(success => {
    if (success) {
      console.log('\n✅ 相邻周期重新计算测试完成！');
    } else {
      console.log('\n❌ 相邻周期重新计算测试失败！');
    }
  });
}

module.exports = { testAdjacentRecalculation };