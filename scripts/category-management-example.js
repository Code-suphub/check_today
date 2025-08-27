/**
 * 类别管理功能使用示例
 * 展示如何使用新的类别级别启用/禁用功能
 */

const UnifiedConfigManager = require('../services/unified-config-manager.js');

console.log('📚 类别管理功能使用示例\n');

const configManager = new UnifiedConfigManager();

// 示例1: 查看所有类别状态
console.log('📊 示例1: 查看所有类别状态');
const allCategories = configManager.getAllCategories();
allCategories.forEach(category => {
  console.log(`  - ${category.name}: ${category.enabled ? '✅ 启用' : '❌ 禁用'} (${category.enabledCalculatorCount}/${category.calculatorCount} 个计算器)`);
});

// 示例2: 禁用整个"实用工具"类别
console.log('\n🚫 示例2: 禁用整个"实用工具"类别');
console.log('执行: configManager.toggleCategory("tools", false)');
// configManager.toggleCategory("tools", false);

// 示例3: 批量禁用"数学工具"类别下的所有计算器
console.log('\n🔄 示例3: 批量禁用"数学工具"类别下的所有计算器');
console.log('执行: configManager.toggleCategoryCalculators("mathematics", false)');
// configManager.toggleCategoryCalculators("mathematics", false);

// 示例4: 获取类别统计信息
console.log('\n📈 示例4: 获取类别统计信息');
const categoryStats = configManager.getCategoryStats();
categoryStats.forEach(stat => {
  const status = stat.enabled ? '✅' : '❌';
  console.log(`  ${status} ${stat.name}: 总计算器=${stat.totalCalculators}, 启用=${stat.enabledCalculators}, 禁用=${stat.disabledCalculators}`);
});

// 示例5: 查看启用的计算器分类
console.log('\n✅ 示例5: 查看启用的计算器分类');
const enabledCategories = configManager.getCalculatorCategories();
console.log(`当前启用的类别数: ${enabledCategories.length}`);
enabledCategories.forEach(category => {
  console.log(`  - ${category.name}: ${category.calculators.length} 个计算器`);
});

console.log('\n🎯 使用场景示例:');
console.log('1. 一次性关闭所有金融类计算器:');
console.log('   configManager.toggleCategory("finance", false)');
console.log('');
console.log('2. 批量禁用健康医疗类下的所有计算器:');
console.log('   configManager.toggleCategoryCalculators("health", false)');
console.log('');
console.log('3. 查看某个类别的详细信息:');
console.log('   const category = configManager.getCategoryById("lifestyle")');
console.log('');
console.log('4. 获取所有类别的统计信息:');
console.log('   const stats = configManager.getCategoryStats()');
console.log('');
console.log('5. 恢复某个类别的启用状态:');
console.log('   configManager.toggleCategory("tools", true)');

console.log('\n💡 功能特点:');
console.log('✅ 类别级别的启用/禁用控制');
console.log('✅ 批量操作类别下的所有计算器');
console.log('✅ 自动过滤禁用的类别和计算器');
console.log('✅ 提供详细的统计信息');
console.log('✅ 支持配置持久化保存');
console.log('✅ 与现有功能完全兼容'); 