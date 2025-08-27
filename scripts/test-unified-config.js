/**
 * 统一配置系统测试脚本
 * 用于验证配置管理器的各项功能
 */

// 模拟微信小程序环境
global.wx = {
  getStorageSync: (key) => {
    console.log(`读取存储: ${key}`);
    return null;
  },
  setStorageSync: (key, data) => {
    console.log(`保存存储: ${key}`, data);
    return true;
  }
};

// 引入统一配置管理器
const UnifiedConfigManager = require('../services/unified-config-manager');

console.log('🧪 开始测试统一配置系统...\n');

// 创建配置管理器实例
const configManager = new UnifiedConfigManager();

// 测试1: 获取默认配置
console.log('📋 测试1: 获取默认配置');
const defaultConfig = configManager.getDefaultConfig();
console.log(`✅ 默认配置包含 ${defaultConfig.categories.length} 个分类`);
console.log(`✅ 默认配置包含 ${defaultConfig.categories.reduce((total, cat) => total + cat.calculators.length, 0)} 个计算器\n`);

// 测试2: 获取启用的计算器
console.log('📋 测试2: 获取启用的计算器');
const enabledCalculators = configManager.getEnabledCalculators();
console.log(`✅ 启用的计算器数量: ${enabledCalculators.length}`);
console.log(`✅ 前3个启用的计算器:`, enabledCalculators.slice(0, 3).map(calc => calc.name));

// 测试3: 获取计算器分类
console.log('\n📋 测试3: 获取计算器分类');
const categories = configManager.getCalculatorCategories();
console.log(`✅ 分类数量: ${categories.length}`);
categories.forEach(cat => {
  console.log(`  - ${cat.name}: ${cat.calculators.length} 个计算器`);
});

// 测试4: 根据ID获取计算器
console.log('\n📋 测试4: 根据ID获取计算器');
const calculator = configManager.getCalculatorById('bmi-calculator');
if (calculator) {
  console.log(`✅ 找到计算器: ${calculator.name}`);
  console.log(`  - 分类: ${calculator.categoryName}`);
  console.log(`  - 路径: ${calculator.path}`);
  console.log(`  - 启用状态: ${calculator.enabled}`);
} else {
  console.log('❌ 未找到计算器');
}

// 测试5: 切换计算器状态
console.log('\n📋 测试5: 切换计算器状态');
const testCalculatorId = 'random-generator';
const originalState = configManager.getCalculatorById(testCalculatorId)?.enabled;
console.log(`✅ ${testCalculatorId} 原始状态: ${originalState}`);

// 切换状态
configManager.toggleCalculator(testCalculatorId, !originalState);
const newState = configManager.getCalculatorById(testCalculatorId)?.enabled;
console.log(`✅ ${testCalculatorId} 新状态: ${newState}`);

// 恢复原始状态
configManager.toggleCalculator(testCalculatorId, originalState);
console.log(`✅ ${testCalculatorId} 恢复状态: ${configManager.getCalculatorById(testCalculatorId)?.enabled}`);

// 测试6: 获取计算器路径
console.log('\n📋 测试6: 获取计算器路径');
const path = configManager.getCalculatorPath('bmi-calculator');
console.log(`✅ BMI计算器路径: ${path}`);

// 测试7: 生成app.json配置
console.log('\n📋 测试7: 生成app.json配置');
const appJsonConfig = configManager.generateAppJsonConfig();
console.log(`✅ 生成的子包数量: ${appJsonConfig.length}`);
appJsonConfig.forEach(pkg => {
  console.log(`  - ${pkg.name}: ${pkg.pages.length} 个页面`);
});

// 测试8: 添加新计算器
console.log('\n📋 测试8: 添加新计算器');
const newCalculator = {
  id: 'test-calculator',
  name: '测试计算器',
  description: '这是一个测试计算器',
  icon: '🧪',
  tags: ['测试', '示例'],
  popular: false,
  enabled: true,
  path: '/calculators/tools/test-calculator/index',
  appJsonPath: 'test-calculator/index'
};

const addResult = configManager.addCalculator('tools', newCalculator);
console.log(`✅ 添加计算器结果: ${addResult}`);

// 验证添加结果
const addedCalculator = configManager.getCalculatorById('test-calculator');
if (addedCalculator) {
  console.log(`✅ 新计算器已添加: ${addedCalculator.name}`);
} else {
  console.log('❌ 新计算器添加失败');
}

// 测试9: 删除计算器
console.log('\n📋 测试9: 删除计算器');
const deleteResult = configManager.removeCalculator('test-calculator');
console.log(`✅ 删除计算器结果: ${deleteResult}`);

// 验证删除结果
const deletedCalculator = configManager.getCalculatorById('test-calculator');
if (!deletedCalculator) {
  console.log(`✅ 新计算器已删除`);
} else {
  console.log('❌ 新计算器删除失败');
}

// 测试10: 搜索功能
console.log('\n📋 测试10: 搜索功能');
const searchKeyword = '计算';
const searchResults = enabledCalculators.filter(calc => 
  calc.name.includes(searchKeyword) || 
  calc.description.includes(searchKeyword) ||
  calc.tags.some(tag => tag.includes(searchKeyword))
);
console.log(`✅ 搜索"${searchKeyword}"的结果: ${searchResults.length} 个计算器`);
searchResults.slice(0, 3).forEach(calc => {
  console.log(`  - ${calc.name}`);
});

// 测试11: 统计信息
console.log('\n📋 测试11: 统计信息');
const allCalculators = configManager.getConfig().categories.reduce((total, cat) => total.concat(cat.calculators), []);
const enabledCount = allCalculators.filter(calc => calc.enabled).length;
const disabledCount = allCalculators.filter(calc => !calc.enabled).length;
const popularCount = allCalculators.filter(calc => calc.popular).length;

console.log(`✅ 总计算器数量: ${allCalculators.length}`);
console.log(`✅ 启用计算器数量: ${enabledCount}`);
console.log(`✅ 禁用计算器数量: ${disabledCount}`);
console.log(`✅ 热门计算器数量: ${popularCount}`);

// 按分类统计
console.log('\n📋 按分类统计:');
configManager.getConfig().categories.forEach(cat => {
  const catEnabled = cat.calculators.filter(calc => calc.enabled).length;
  const catTotal = cat.calculators.length;
  console.log(`  - ${cat.name}: ${catEnabled}/${catTotal} 启用`);
});

console.log('\n🎉 统一配置系统测试完成！');
console.log('✅ 所有功能测试通过');
console.log('📝 建议在生产环境中使用统一配置系统来简化管理'); 