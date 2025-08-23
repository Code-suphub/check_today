// Mock数据测试脚本
// 用于验证Mock数据是否正确加载

console.log('🧪 开始测试Mock数据...');

try {
  // 导入Mock数据
  const MOCK_DATA = require('./mock-data-loader.js');
  
  console.log('✅ Mock数据模块加载成功');
  console.log('📊 enableMockData:', MOCK_DATA.enableMockData);
  console.log('👤 用户档案:', MOCK_DATA.mockData.userProfile);
  console.log('📈 历史数据数量:', MOCK_DATA.mockData.historyData.length);
  
  if (MOCK_DATA.mockData.historyData.length > 0) {
    console.log('📅 第一条数据:', MOCK_DATA.mockData.historyData[0]);
    console.log('📅 最后一条数据:', MOCK_DATA.mockData.mockData.historyData[MOCK_DATA.mockData.historyData.length - 1]);
  }
  
  // 验证数据结构
  const sampleRecord = MOCK_DATA.mockData.historyData[0];
  if (sampleRecord) {
    console.log('🔍 数据结构验证:');
    console.log('  - date:', sampleRecord.date);
    console.log('  - actualWeight:', sampleRecord.actualWeight);
    console.log('  - totalCalories:', sampleRecord.totalCalories);
    console.log('  - calorieDeficit:', sampleRecord.calorieDeficit);
    console.log('  - exerciseCalories:', sampleRecord.exerciseCalories);
    console.log('  - foods:', sampleRecord.foods ? sampleRecord.foods.length : 0);
    console.log('  - exercises:', sampleRecord.exercises ? sampleRecord.exercises.length : 0);
  }
  
  console.log('✅ Mock数据测试完成');
  
} catch (error) {
  console.error('❌ Mock数据测试失败:', error);
} 