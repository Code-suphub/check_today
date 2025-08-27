/**
 * 测试所有修复效果
 * 验证分类数量显示和计算器配置完整性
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

console.log('🧪 测试所有修复效果...\n');

// 创建统一配置管理器
const configManager = new UnifiedConfigManager();

// 获取分类列表
const categories = configManager.getCalculatorCategories();
console.log('📊 分类统计:');
categories.forEach(category => {
  console.log(`  ${category.name}: ${category.calculators.length} 个计算器`);
});

// 测试特殊分类数量计算
console.log('\n📋 特殊分类数量测试:');
const mockData = {
  recentUsed: ['calculator1', 'calculator2', 'calculator3'],
  favorites: ['calculator1', 'calculator4'],
  hotCalculators: ['calculator1', 'calculator2', 'calculator3', 'calculator4', 'calculator5']
};

function initCategoryList(calculatorCategories, recentUsed, favorites, hotCalculators) {
  // 基础分类列表（特殊分类）
  const baseCategoryList = [
    { 
      id: 'recent', 
      name: '最近使用', 
      icon: '🕒', 
      special: true,
      calculatorCount: recentUsed ? recentUsed.length : 0
    },
    { 
      id: 'favorites', 
      name: '我的收藏', 
      icon: '⭐', 
      special: true,
      calculatorCount: favorites ? favorites.length : 0
    },
    { 
      id: 'hot', 
      name: '热门推荐', 
      icon: '🔥', 
      special: true,
      calculatorCount: hotCalculators ? hotCalculators.length : 0
    }
  ];
  
  // 添加计算器分类到分类列表
  const allCategories = [
    ...baseCategoryList,
    ...calculatorCategories.map(category => ({
      id: category.id,
      name: category.name,
      icon: category.icon,
      special: false,
      calculatorCount: category.calculators.length
    }))
  ];
  
  return allCategories;
}

const categoryList = initCategoryList(categories, mockData.recentUsed, mockData.favorites, mockData.hotCalculators);

console.log('特殊分类数量:');
categoryList.slice(0, 3).forEach(cat => {
  console.log(`  ${cat.name}: ${cat.calculatorCount} 个`);
});

// 测试计算器图标配置
console.log('\n🎨 计算器图标配置测试:');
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

// 测试新增的分类
console.log('\n🆕 新增分类测试:');
const newCategories = ['insurance', 'tax'];
newCategories.forEach(categoryId => {
  const category = categories.find(cat => cat.id === categoryId);
  if (category) {
    console.log(`✅ ${category.name}: ${category.calculators.length} 个计算器`);
    category.calculators.forEach(calc => {
      console.log(`  - ${calc.name} (${calc.svg ? '✅ 有svg' : '❌ 无svg'})`);
    });
  } else {
    console.log(`❌ 未找到分类: ${categoryId}`);
  }
});

// 统计总结
console.log('\n📊 总体统计:');
console.log(`总分类数: ${categories.length}`);
console.log(`总计算器数: ${allCalculators.length}`);
console.log(`有svg图标的计算器: ${withSvg.length}`);
console.log(`无svg图标的计算器: ${withoutSvg.length}`);
console.log(`配置完整性: ${((withSvg.length / allCalculators.length) * 100).toFixed(1)}%`);

console.log('\n🎉 测试完成！'); 