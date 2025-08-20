/**
 * 配置文件验证脚本
 */

async function validateConfig() {
  console.log('🔍 开始验证配置文件...');

  try {
    // 验证语法
    const ConfigManager = require('../services/config-manager.js');
    console.log('✅ config-manager.js 语法正确');

    // 创建配置管理器实例
    const configManager = new ConfigManager();

    // 获取计算器配置
    const categories = await configManager.getConfig('calculator_categories');
    console.log('✅ 配置数据加载成功');
  
  // 统计计算器数量
  let totalCalculators = 0;
  const allIds = [];
  const duplicateIds = [];
  
  categories.forEach(category => {
    console.log(`📂 ${category.name}: ${category.calculators.length}个计算器`);
    
    category.calculators.forEach(calc => {
      totalCalculators++;
      
      // 检查重复ID
      if (allIds.includes(calc.id)) {
        duplicateIds.push(calc.id);
      } else {
        allIds.push(calc.id);
      }
      
      console.log(`   - ${calc.name} (${calc.id})`);
    });
  });
  
  console.log(`\n📊 总计: ${totalCalculators}个计算器`);
  
  // 检查重复ID
  if (duplicateIds.length > 0) {
    console.log('⚠️  发现重复ID:', duplicateIds);
  } else {
    console.log('✅ 无重复ID');
  }
  
  // 检查已实现的计算器
  const implementedCalculators = [
    'personal-income-tax',
    'enterprise-income-tax', 
    'vat-calculator',
    'social-insurance',
    'medical-reimbursement',
    'pension-calculator',
    'electricity-calculator'
  ];
  
  console.log('\n🚀 已实现的计算器:');
  implementedCalculators.forEach(id => {
    const found = allIds.includes(id);
    console.log(`   ${found ? '✅' : '❌'} ${id}`);
  });
  
    console.log('\n🎉 配置文件验证完成！');

  } catch (error) {
    console.log('❌ 配置文件错误:', error.message);
    console.log('详细错误:', error);
    process.exit(1);
  }
}

// 运行验证
validateConfig();
