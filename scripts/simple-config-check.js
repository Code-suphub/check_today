/**
 * 简单的配置文件语法检查
 */

console.log('🔍 检查配置文件语法...');

try {
  // 只验证语法，不执行复杂逻辑
  require('../services/config-manager.js');
  console.log('✅ services/config-manager.js 语法正确');
  
  // 检查其他关键文件
  const files = [
    '../calculators/shared/services/refactor-tracker.js',
    '../calculators/shared/components/calculator-base/calculator-base-simple.js'
  ];
  
  files.forEach(file => {
    try {
      require(file);
      console.log(`✅ ${file.replace('../', '')} 语法正确`);
    } catch (error) {
      console.log(`❌ ${file.replace('../', '')} 语法错误:`, error.message);
    }
  });
  
  console.log('\n🎉 所有关键文件语法检查完成！');
  
} catch (error) {
  console.log('❌ config-manager.js 语法错误:', error.message);
  process.exit(1);
}
