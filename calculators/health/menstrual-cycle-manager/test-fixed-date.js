// 测试修复后的日期计算
function testFixedDate() {
  console.log('🧪 测试修复后的日期计算...\n');
  
  const months = ['2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02'];
  
  months.forEach(yearMonth => {
    const [year, month] = yearMonth.split('-');
    
    // 修复后的方式
    const monthStart = new Date(`${year}-${month.padStart(2, '0')}-01`);
    const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
    const monthEnd = new Date(`${year}-${month.padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`);
    
    console.log(`${yearMonth}:`);
    console.log(`  开始: ${monthStart.toISOString().split('T')[0]} (${monthStart.getDate()}日)`);
    console.log(`  结束: ${monthEnd.toISOString().split('T')[0]} (${monthEnd.getDate()}日)`);
    console.log(`  天数: ${daysInMonth}天\n`);
  });
}

testFixedDate();