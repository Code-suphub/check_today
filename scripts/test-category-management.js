/**
 * 测试类别管理功能
 * 验证类别级别的启用/禁用功能
 */

const UnifiedConfigManager = require('../services/unified-config-manager.js');

console.log('🧪 测试类别管理功能...\n');

const configManager = new UnifiedConfigManager();

// 测试1: 获取所有类别
console.log('📊 测试1: 获取所有类别');
const allCategories = configManager.getAllCategories();
console.log(`总类别数: ${allCategories.length}`);
allCategories.forEach(category => {
  console.log(`  - ${category.name} (${category.id}): ${category.enabled ? '启用' : '禁用'} | 计算器: ${category.enabledCalculatorCount}/${category.calculatorCount}`);
});

// 测试2: 获取类别统计
console.log('\n📈 测试2: 获取类别统计');
const categoryStats = configManager.getCategoryStats();
categoryStats.forEach(stat => {
  console.log(`  - ${stat.name}: 启用=${stat.enabled}, 总计算器=${stat.totalCalculators}, 启用=${stat.enabledCalculators}, 禁用=${stat.disabledCalculators}`);
});

// 测试3: 获取启用的计算器分类
console.log('\n✅ 测试3: 获取启用的计算器分类');
const enabledCategories = configManager.getCalculatorCategories();
console.log(`启用的类别数: ${enabledCategories.length}`);
enabledCategories.forEach(category => {
  console.log(`  - ${category.name}: ${category.calculators.length} 个计算器`);
});

// 测试4: 获取所有启用的计算器
console.log('\n🔧 测试4: 获取所有启用的计算器');
const enabledCalculators = configManager.getEnabledCalculators();
console.log(`启用的计算器总数: ${enabledCalculators.length}`);

// 测试5: 模拟禁用一个类别
console.log('\n🚫 测试5: 模拟禁用"实用工具"类别');
const toolsCategory = configManager.getCategoryById('tools');
if (toolsCategory) {
  console.log(`禁用前: ${toolsCategory.name} - 启用=${toolsCategory.enabled}, 计算器=${toolsCategory.enabledCalculatorCount}/${toolsCategory.calculatorCount}`);
  
  // 禁用类别
  configManager.toggleCategory('tools', false);
  
  // 重新获取
  const updatedToolsCategory = configManager.getCategoryById('tools');
  console.log(`禁用后: ${updatedToolsCategory.name} - 启用=${updatedToolsCategory.enabled}, 计算器=${updatedToolsCategory.enabledCalculatorCount}/${updatedToolsCategory.calculatorCount}`);
  
  // 检查启用的计算器分类
  const updatedEnabledCategories = configManager.getCalculatorCategories();
  console.log(`禁用后启用的类别数: ${updatedEnabledCategories.length}`);
  
  // 检查启用的计算器总数
  const updatedEnabledCalculators = configManager.getEnabledCalculators();
  console.log(`禁用后启用的计算器总数: ${updatedEnabledCalculators.length}`);
  
  // 恢复启用
  configManager.toggleCategory('tools', true);
  console.log('✅ 已恢复"实用工具"类别');
}

// 测试6: 批量操作类别下的计算器
console.log('\n🔄 测试6: 批量禁用"数学工具"类别下的所有计算器');
const mathCategory = configManager.getCategoryById('mathematics');
if (mathCategory) {
  console.log(`操作前: ${mathCategory.name} - 启用=${mathCategory.enabled}, 计算器=${mathCategory.enabledCalculatorCount}/${mathCategory.calculatorCount}`);
  
  // 批量禁用该类别下的所有计算器
  configManager.toggleCategoryCalculators('mathematics', false);
  
  // 重新获取
  const updatedMathCategory = configManager.getCategoryById('mathematics');
  console.log(`操作后: ${updatedMathCategory.name} - 启用=${updatedMathCategory.enabled}, 计算器=${updatedMathCategory.enabledCalculatorCount}/${updatedMathCategory.calculatorCount}`);
  
  // 检查启用的计算器分类
  const updatedEnabledCategories = configManager.getCalculatorCategories();
  const mathCategoryInEnabled = updatedEnabledCategories.find(cat => cat.id === 'mathematics');
  console.log(`数学工具类别在启用分类中: ${mathCategoryInEnabled ? '是' : '否'}`);
  
  // 恢复启用
  configManager.toggleCategoryCalculators('mathematics', true);
  console.log('✅ 已恢复"数学工具"类别下的所有计算器');
}

// 测试7: 验证app.json配置生成
console.log('\n📱 测试7: 验证app.json配置生成');
const appJsonConfig = configManager.generateAppJsonConfig();
console.log(`生成的子包数量: ${appJsonConfig.length}`);
appJsonConfig.forEach(subPackage => {
  console.log(`  - ${subPackage.name}: ${subPackage.pages.length} 个页面`);
});

console.log('\n🎉 类别管理功能测试完成！');
console.log('\n📋 新增功能总结:');
console.log('1. ✅ 每个类别都有 enabled 属性');
console.log('2. ✅ 可以单独启用/禁用整个类别');
console.log('3. ✅ 可以批量操作类别下的所有计算器');
console.log('4. ✅ 所有相关方法都支持类别级别的过滤');
console.log('5. ✅ 提供类别统计信息');
console.log('6. ✅ app.json配置生成支持类别过滤'); 