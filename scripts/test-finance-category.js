/**
 * 测试金融理财类别统计
 * 验证启用/禁用状态是否正确影响数量统计
 */

// 模拟微信小程序环境
global.wx = {
  getStorageSync: (key) => {
    if (key === 'unified_calculator_config') {
      return null; // 返回null，使用默认配置
    }
    return null;
  },
  setStorageSync: (key, value) => {
    console.log(`存储: ${key}`, value);
  }
};

const UnifiedConfigManager = require('../services/unified-config-manager');

console.log('🧪 测试金融理财类别统计...\n');

// 创建统一配置管理器
const configManager = new UnifiedConfigManager();

// 获取所有分类（包括禁用的）
const allCategories = configManager.getAllCategories();
const financeCategory = allCategories.find(cat => cat.id === 'finance');

console.log('📊 金融理财类别详细信息:');
console.log(`类别名称: ${financeCategory.name}`);
console.log(`类别启用状态: ${financeCategory.enabled ? '启用' : '禁用'}`);
console.log(`总计算器数量: ${financeCategory.calculatorCount}`);
console.log(`启用计算器数量: ${financeCategory.enabledCalculatorCount}`);

// 获取启用的计算器分类
const enabledCategories = configManager.getCalculatorCategories();
const enabledFinanceCategory = enabledCategories.find(cat => cat.id === 'finance');

console.log('\n📋 启用状态统计:');
if (enabledFinanceCategory) {
  console.log(`✅ 金融理财类别在启用列表中`);
  console.log(`启用计算器数量: ${enabledFinanceCategory.calculators.length}`);
  console.log('启用的计算器:');
  enabledFinanceCategory.calculators.forEach(calc => {
    console.log(`  - ${calc.name} (${calc.enabled ? '启用' : '禁用'})`);
  });
} else {
  console.log(`❌ 金融理财类别不在启用列表中（可能所有计算器都被禁用）`);
}

// 检查原始配置中的计算器状态
console.log('\n🔍 原始配置中的计算器状态:');
const config = configManager.getConfig();
const originalFinanceCategory = config.categories.find(cat => cat.id === 'finance');

originalFinanceCategory.calculators.forEach(calc => {
  console.log(`  ${calc.name}: ${calc.enabled ? '✅ 启用' : '❌ 禁用'}`);
});

// 测试统计方法
console.log('\n📈 统计方法测试:');
const stats = configManager.getCategoryStats();
const financeStats = stats.find(stat => stat.id === 'finance');
if (financeStats) {
  console.log(`金融理财统计: 总数量=${financeStats.calculatorCount}, 启用数量=${financeStats.enabledCalculatorCount}`);
}

console.log('\n🎯 结论:');
if (enabledFinanceCategory && enabledFinanceCategory.calculators.length === 1) {
  console.log('✅ 统计正确：金融理财类别只显示1个启用的计算器（高级投资计算器）');
} else {
  console.log('❌ 统计有问题：需要检查getCalculatorCategories方法的过滤逻辑');
} 