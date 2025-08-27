/**
 * 测试分类列表修复
 * 验证是否还有重复的key问题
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

console.log('🧪 测试分类列表修复...\n');

// 创建统一配置管理器
const configManager = new UnifiedConfigManager();

// 获取分类列表
const categories = configManager.getCalculatorCategories();
console.log('📊 分类数量:', categories.length);

// 检查分类ID是否唯一
const categoryIds = categories.map(cat => cat.id);
const uniqueIds = [...new Set(categoryIds)];

console.log('📋 分类ID列表:');
categoryIds.forEach((id, index) => {
  console.log(`  ${index + 1}. ${id}`);
});

if (categoryIds.length === uniqueIds.length) {
  console.log('✅ 分类ID唯一性检查通过');
} else {
  console.log('❌ 发现重复的分类ID');
  const duplicates = categoryIds.filter((id, index) => categoryIds.indexOf(id) !== index);
  console.log('重复的ID:', duplicates);
}

// 模拟initCategoryList方法
function initCategoryList(calculatorCategories) {
  // 基础分类列表（特殊分类）
  const baseCategoryList = [
    { id: 'recent', name: '最近使用', icon: '🕒', special: true },
    { id: 'favorites', name: '我的收藏', icon: '⭐', special: true },
    { id: 'hot', name: '热门推荐', icon: '🔥', special: true }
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

// 测试分类列表生成
const categoryList = initCategoryList(categories);
console.log('\n📋 生成的分类列表:');
categoryList.forEach((cat, index) => {
  console.log(`  ${index + 1}. ${cat.id} - ${cat.name} ${cat.special ? '(特殊)' : ''}`);
});

// 检查最终列表的ID唯一性
const finalIds = categoryList.map(cat => cat.id);
const finalUniqueIds = [...new Set(finalIds)];

if (finalIds.length === finalUniqueIds.length) {
  console.log('\n✅ 最终分类列表ID唯一性检查通过');
} else {
  console.log('\n❌ 最终分类列表中发现重复的ID');
  const duplicates = finalIds.filter((id, index) => finalIds.indexOf(id) !== index);
  console.log('重复的ID:', duplicates);
}

console.log('\n🎉 分类列表测试完成！'); 