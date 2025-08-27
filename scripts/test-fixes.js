/**
 * 测试分类数量和图标修复
 * 验证修复是否有效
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

console.log('🧪 测试分类数量和图标修复...\n');

// 创建统一配置管理器
const configManager = new UnifiedConfigManager();

// 获取分类列表
const categories = configManager.getCalculatorCategories();
console.log('📊 分类列表:');
categories.forEach(category => {
  console.log(`  ${category.name}: ${category.calculators.length} 个计算器`);
  
  // 检查前3个计算器的svg字段
  const sampleCalculators = category.calculators.slice(0, 3);
  sampleCalculators.forEach(calc => {
    console.log(`    - ${calc.name}: ${calc.svg ? '✅ 有svg' : '❌ 无svg'}`);
  });
});

// 测试分类数量计算
console.log('\n📋 分类数量测试:');
categories.forEach(category => {
  const calculatorCount = category.calculators.length;
  console.log(`  ${category.name}: ${calculatorCount} 个计算器`);
});

// 测试计算器图标
console.log('\n🎨 计算器图标测试:');
const allCalculators = categories.reduce((all, cat) => all.concat(cat.calculators), []);
const withSvg = allCalculators.filter(calc => calc.svg);
const withoutSvg = allCalculators.filter(calc => !calc.svg);

console.log(`✅ 有svg图标的计算器: ${withSvg.length} 个`);
console.log(`❌ 无svg图标的计算器: ${withoutSvg.length} 个`);

if (withoutSvg.length > 0) {
  console.log('\n⚠️  缺少svg图标的计算器:');
  withoutSvg.forEach(calc => {
    console.log(`  - ${calc.name} (${calc.id})`);
  });
}

// 测试分类名称添加
console.log('\n📝 分类名称测试:');
function getCategoryByCalculatorId(calculatorId, categories) {
  return categories.find(category => 
    category.calculators.some(calc => calc.id === calculatorId)
  );
}

const sampleCalculator = allCalculators[0];
if (sampleCalculator) {
  const category = getCategoryByCalculatorId(sampleCalculator.id, categories);
  const categoryName = category ? category.name : '';
  console.log(`示例计算器: ${sampleCalculator.name}`);
  console.log(`所属分类: ${categoryName}`);
  console.log(`分类名称添加: ${categoryName ? '✅ 成功' : '❌ 失败'}`);
}

console.log('\n🎉 测试完成！'); 