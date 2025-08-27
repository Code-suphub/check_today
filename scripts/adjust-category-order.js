/**
 * 调整类别顺序示例
 * 展示如何实际调整类别在页面上的显示顺序
 */

const UnifiedConfigManager = require('../services/unified-config-manager.js');

console.log('🎯 调整类别顺序示例\n');

const configManager = new UnifiedConfigManager();

// 显示当前排序
console.log('📊 当前类别排序:');
const currentCategories = configManager.getAllCategories();
currentCategories.forEach(category => {
  console.log(`  ${category.order}. ${category.name} (${category.id})`);
});

console.log('\n🔄 调整类别顺序...\n');

// 示例1: 将最常用的类别排在最前面
console.log('📝 示例1: 将最常用的类别排在最前面');
console.log('将"生活实用"类别设置为第1位');
// configManager.setCategoryOrder('lifestyle', 1);

// 示例2: 将金融类排在前面
console.log('\n💰 示例2: 将金融类排在前面');
console.log('将"金融理财"类别设置为第2位');
// configManager.setCategoryOrder('finance', 2);

// 示例3: 批量调整顺序
console.log('\n🔄 示例3: 批量调整顺序');
const newOrder = {
  'lifestyle': 1,     // 生活实用排第1
  'finance': 2,       // 金融理财排第2
  'health': 3,        // 健康医疗排第3
  'tools': 4,         // 实用工具排第4
  'mathematics': 5,   // 数学工具排第5
  'insurance': 6,     // 保险社保排第6
  'tax': 7            // 税务计算排第7
};
console.log('批量设置新的排序:');
Object.keys(newOrder).forEach(id => {
  const category = currentCategories.find(cat => cat.id === id);
  console.log(`  ${newOrder[id]}. ${category ? category.name : id} (${id})`);
});
// configManager.setCategoryOrders(newOrder);

// 示例4: 移动特定类别
console.log('\n🚀 示例4: 移动特定类别');
console.log('将"实用工具"移动到第1位');
// configManager.moveCategory('tools', 1);

// 示例5: 重新排序（按字母顺序）
console.log('\n🔤 示例5: 重新排序（按字母顺序）');
console.log('按类别ID字母顺序重新排序');
// configManager.reorderCategories();

// 显示调整后的排序
console.log('\n✅ 调整后的类别排序:');
const updatedCategories = configManager.getAllCategories();
updatedCategories.forEach(category => {
  console.log(`  ${category.order}. ${category.name} (${category.id})`);
});

console.log('\n💡 实际使用建议:');
console.log('1. 将用户最常用的类别（如生活实用、金融理财）排在前面');
console.log('2. 将专业类别（如数学工具、税务计算）排在后面');
console.log('3. 可以根据用户反馈动态调整顺序');
console.log('4. 可以设置默认顺序，让用户自定义调整');

console.log('\n🎯 推荐排序方案:');
console.log('1. 生活实用 (最常用)');
console.log('2. 金融理财 (重要)');
console.log('3. 健康医疗 (重要)');
console.log('4. 实用工具 (常用)');
console.log('5. 数学工具 (专业)');
console.log('6. 保险社保 (专业)');
console.log('7. 税务计算 (专业)');

console.log('\n📋 排序功能特点:');
console.log('✅ 支持单个类别排序调整');
console.log('✅ 支持批量排序调整');
console.log('✅ 支持移动类别到指定位置');
console.log('✅ 支持重新排序所有类别');
console.log('✅ 自动保存排序配置');
console.log('✅ 与现有功能完全兼容'); 