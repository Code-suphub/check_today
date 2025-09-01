// 测试月份边界计算
function testMonthBoundary() {
  console.log('🧪 测试月份边界计算...\n');
  
  const months = ['2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02'];
  
  months.forEach(yearMonth => {
    const [year, month] = yearMonth.split('-');
    const monthStart = new Date(parseInt(year), parseInt(month) - 1, 1);
    const monthEnd = new Date(parseInt(year), parseInt(month), 0);
    
    console.log(`${yearMonth}:`);
    console.log(`  开始: ${monthStart.toISOString().split('T')[0]} (${monthStart.getDate()}日)`);
    console.log(`  结束: ${monthEnd.toISOString().split('T')[0]} (${monthEnd.getDate()}日)`);
    console.log(`  天数: ${monthEnd.getDate()}天\n`);
  });
  
  // 测试预测阶段范围
  console.log('🔍 测试预测阶段是否包含月末日期...\n');
  
  // 模拟预测阶段：9-26到10-7
  const phaseStart = new Date('2025-09-26');
  const phaseEnd = new Date('2025-10-07');
  
  const testDates = ['2025-09-30', '2025-10-07', '2025-10-31'];
  
  testDates.forEach(dateStr => {
    const testDate = new Date(dateStr);
    const isInRange = testDate >= phaseStart && testDate <= phaseEnd;
    console.log(`${dateStr}: ${isInRange ? '✅ 在范围内' : '❌ 不在范围内'} (${phaseStart.toISOString().split('T')[0]} 到 ${phaseEnd.toISOString().split('T')[0]})`);
  });
  
  console.log('\n🔍 测试月份重叠检查...\n');
  
  // 测试9月份 (2025-09-01 到 2025-09-30)
  const sept_start = new Date('2025-09-01');
  const sept_end = new Date('2025-09-30');
  
  console.log(`9月范围: ${sept_start.toISOString().split('T')[0]} 到 ${sept_end.toISOString().split('T')[0]}`);
  console.log(`阶段范围: ${phaseStart.toISOString().split('T')[0]} 到 ${phaseEnd.toISOString().split('T')[0]}`);
  console.log(`重叠检查: ${phaseStart <= sept_end && phaseEnd >= sept_start ? '✅ 有重叠' : '❌ 无重叠'}`);
}

testMonthBoundary();