// 调试日期计算问题
function debugDate() {
  console.log('🔍 调试日期计算...\n');
  
  const yearMonth = '2025-09';
  const [year, month] = yearMonth.split('-');
  
  console.log('字符串分割结果:');
  console.log('year:', year, '(类型:', typeof year, ')');
  console.log('month:', month, '(类型:', typeof month, ')');
  console.log('parseInt(year):', parseInt(year));
  console.log('parseInt(month):', parseInt(month));
  console.log('parseInt(month) - 1:', parseInt(month) - 1);
  
  console.log('\n各种构造方式测试:');
  
  // 方式1: 字符串直接用作数字
  const d1_start = new Date(year, month - 1, 1);
  const d1_end = new Date(year, month, 0);
  console.log('方式1 (字符串直接用):');
  console.log('  开始:', d1_start.toISOString().split('T')[0]);
  console.log('  结束:', d1_end.toISOString().split('T')[0]);
  
  // 方式2: parseInt转换
  const d2_start = new Date(parseInt(year), parseInt(month) - 1, 1);
  const d2_end = new Date(parseInt(year), parseInt(month), 0);
  console.log('方式2 (parseInt):');
  console.log('  开始:', d2_start.toISOString().split('T')[0]);
  console.log('  结束:', d2_end.toISOString().split('T')[0]);
  
  // 方式3: 明确的数字
  const d3_start = new Date(2025, 8, 1); // 月份从0开始，9月是8
  const d3_end = new Date(2025, 9, 0);   // 10月的第0天 = 9月的最后一天
  console.log('方式3 (明确数字):');
  console.log('  开始:', d3_start.toISOString().split('T')[0]);
  console.log('  结束:', d3_end.toISOString().split('T')[0]);
  
  // 正确的方式
  const correctStart = new Date(2025, 8, 1);  // 2025年9月1日
  const correctEnd = new Date(2025, 8, 30);   // 2025年9月30日
  console.log('正确的9月范围:');
  console.log('  开始:', correctStart.toISOString().split('T')[0]);
  console.log('  结束:', correctEnd.toISOString().split('T')[0]);
}

debugDate();