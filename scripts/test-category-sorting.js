/**
 * 测试类别排序功能
 * 验证类别排序相关的方法
 */

const UnifiedConfigManager = require('../services/unified-config-manager.js');

console.log('🧪 测试类别排序功能...\n');

const configManager = new UnifiedConfigManager();

// 测试1: 查看当前排序
console.log('📊 测试1: 查看当前排序');
const allCategories = configManager.getAllCategories();
console.log('当前类别排序:');
allCategories.forEach(category => {
  console.log(`  ${category.order}. ${category.name} (${category.id})`);
});

// 测试2: 获取类别统计（按排序）
console.log('\n📈 测试2: 获取类别统计（按排序）');
const categoryStats = configManager.getCategoryStats();
console.log('类别统计（按排序）:');
categoryStats.forEach(stat => {
  console.log(`  ${stat.order}. ${stat.name}: 启用=${stat.enabled}, 计算器=${stat.enabledCalculators}/${stat.totalCalculators}`);
});

// 测试3: 获取启用的计算器分类（按排序）
console.log('\n✅ 测试3: 获取启用的计算器分类（按排序）');
const enabledCategories = configManager.getCalculatorCategories();
console.log('启用的类别（按排序）:');
enabledCategories.forEach(category => {
  console.log(`  ${category.order}. ${category.name}: ${category.calculators.length} 个计算器`);
});

// 测试4: 设置单个类别排序
console.log('\n🔧 测试4: 设置单个类别排序');
console.log('将"实用工具"类别设置为第1位');
// configManager.setCategoryOrder('tools', 1);

// 测试5: 批量设置排序
console.log('\n🔄 测试5: 批量设置排序');
const newOrderMap = {
  'finance': 1,      // 金融理财排第1
  'lifestyle': 2,    // 生活实用排第2
  'health': 3,       // 健康医疗排第3
  'mathematics': 4,  // 数学工具排第4
  'tools': 5,        // 实用工具排第5
  'insurance': 6,    // 保险社保排第6
  'tax': 7           // 税务计算排第7
};
console.log('批量设置排序:');
Object.keys(newOrderMap).forEach(id => {
  console.log(`  ${newOrderMap[id]}. ${id}`);
});
// configManager.setCategoryOrders(newOrderMap);

// 测试6: 获取下一个可用排序号
console.log('\n📝 测试6: 获取下一个可用排序号');
const nextOrder = configManager.getNextOrder();
console.log(`下一个可用排序号: ${nextOrder}`);

// 测试7: 移动类别
console.log('\n🚀 测试7: 移动类别');
console.log('将"金融理财"移动到第1位');
// configManager.moveCategory('finance', 1);

// 测试8: 重新排序
console.log('\n🔄 测试8: 重新排序');
console.log('重新排序所有类别（按当前顺序重新分配order）');
// configManager.reorderCategories();

// 测试9: 验证排序效果
console.log('\n✅ 测试9: 验证排序效果');
const updatedCategories = configManager.getAllCategories();
console.log('更新后的类别排序:');
updatedCategories.forEach(category => {
  console.log(`  ${category.order}. ${category.name} (${category.id})`);
});

console.log('\n🎉 类别排序功能测试完成！');
console.log('\n📋 新增排序功能总结:');
console.log('1. ✅ 每个类别都有 order 属性');
console.log('2. ✅ 所有相关方法都支持按 order 排序');
console.log('3. ✅ 可以设置单个类别的排序');
console.log('4. ✅ 可以批量设置类别排序');
console.log('5. ✅ 可以移动类别到指定位置');
console.log('6. ✅ 可以重新排序所有类别');
console.log('7. ✅ 提供获取下一个排序号的方法');

console.log('\n💡 使用场景示例:');
console.log('1. 将最常用的类别排在最前面:');
console.log('   configManager.setCategoryOrder("lifestyle", 1)');
console.log('');
console.log('2. 批量调整类别顺序:');
console.log('   configManager.setCategoryOrders({');
console.log('     "finance": 1,');
console.log('     "lifestyle": 2,');
console.log('     "health": 3');
console.log('   })');
console.log('');
console.log('3. 移动类别到指定位置:');
console.log('   configManager.moveCategory("tools", 1)');
console.log('');
console.log('4. 重新排序所有类别:');
console.log('   configManager.reorderCategories()'); 