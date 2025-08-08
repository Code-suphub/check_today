// 退休金计算器调试脚本
const CalculatorPension = require('./services/calculator-pension');
const configManager = require('./services/config-manager');

// 创建实例
const calculatorPension = new CalculatorPension();

// 测试配置加载
async function testConfigLoading() {
  console.log('=== 测试配置加载 ===');
  
  try {
    const regionHelp = await configManager.getConfig('insurance/pension_calculation/region_help.json');
    console.log('地区帮助配置:', regionHelp);
    
    const salaryHelp = await configManager.getConfig('insurance/pension_calculation/salary_impact_help.json');
    console.log('工资帮助配置:', salaryHelp);
    
    const investmentHelp = await configManager.getConfig('insurance/pension_calculation/investment_return_help.json');
    console.log('投资帮助配置:', investmentHelp);
    
    const predictionHelp = await configManager.getConfig('insurance/pension_calculation/prediction_results_help.json');
    console.log('预测帮助配置:', predictionHelp);
    
  } catch (error) {
    console.error('配置加载失败:', error);
  }
}

// 测试退休金计算
async function testPensionCalculation() {
  console.log('=== 测试退休金计算 ===');
  
  try {
    const result = await calculatorPension.calculatePension({
      currentSalary: 8000,
      currentAge: 30,
      retirementAge: 60,
      accountBalance: 50000,
      contributionYears: 30,
      region: 'beijing',
      investmentReturn: 0.03,
      inflationRate: 0.03,
      salaryGrowthRate: 0.05
    });
    
    console.log('计算结果:', result);
    console.log('月退休金:', result.monthlyPension);
    console.log('实际购买力:', result.realPurchasingPower);
    
  } catch (error) {
    console.error('计算失败:', error);
  }
}

// 运行测试
async function runTests() {
  await testConfigLoading();
  await testPensionCalculation();
}

// 导出测试函数
module.exports = {
  testConfigLoading,
  testPensionCalculation,
  runTests
};

// 如果直接运行此文件
if (require.main === module) {
  runTests();
}