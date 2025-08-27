/**
 * 批量添加svg图标字段脚本
 * 为统一配置管理器中的所有计算器添加svg字段
 */

const fs = require('fs');
const path = require('path');

console.log('🎨 开始批量添加svg图标字段...\n');

// 读取统一配置管理器文件
const configPath = path.join(__dirname, '../services/unified-config-manager.js');
let content = fs.readFileSync(configPath, 'utf8');

// 定义计算器ID到svg路径的映射
const svgMapping = {
  // 生活实用
  'electricity-calculator': 'electricity-calculator.svg',
  'air-conditioner-calculator': 'air-conditioner-calculator.svg',
  'fuel-consumption-calculator': 'fuel-consumption-calculator.svg',
  'decoration-calculator': 'decoration-calculator.svg',
  'currency-converter': 'currency-converter.svg',
  'unit-converter': 'unit-converter.svg',
  'advanced-unit-converter': 'advanced-unit-converter.svg',
  'date-calculator': 'date-calculator.svg',
  'time-calculator': 'time-calculator.svg',
  'carbon-footprint-calculator': 'carbon-footprint-calculator.svg',
  'childcare-cost-calculator': 'childcare-cost-calculator.svg',
  'pet-cost-calculator': 'pet-cost-calculator.svg',
  'travel-cost-calculator': 'travel-cost-calculator.svg',
  'wedding-cost-calculator': 'wedding-cost-calculator.svg',
  'education-cost-calculator': 'education-cost-calculator.svg',
  'house-area-calculator': 'house-area-calculator.svg',
  'renovation-calculator': 'renovation-calculator.svg',
  'parking-calculator': 'parking-calculator.svg',
  'area-calculator': 'area-calculator.svg',
  'power-consumption-calculator': 'power-consumption-calculator.svg',

  // 金融理财
  'income-tax-calculator': 'income-tax-calculator.svg',
  'investment-calculator': 'investment-calculator.svg',
  'investment-return-calculator': 'investment-return-calculator.svg',
  'loan-calculator': 'loan-calculator.svg',
  'mortgage-calculator': 'mortgage-calculator.svg',
  'pension-calculator': 'pension-calculator.svg',
  'retirement-planning-calculator': 'retirement-planning-calculator.svg',
  'advanced-investment-calculator': 'advanced-investment-calculator.svg',

  // 健康医疗
  'bmi-calculator': 'bmi-calculator.svg',
  'calorie-calculator': 'calorie-calculator.svg',
  'weight-loss-calculator': 'weight-loss-calculator.svg',
  'health-calculator': 'health-calculator.svg',
  'medical-insurance-calculator': 'medical-insurance-calculator.svg',
  'menstrual-cycle-calculator': 'menstrual-cycle-calculator.svg',
  'pregnancy-calculator': 'pregnancy-calculator.svg',
  'biorhythm-calculator': 'biorhythm-calculator.svg',
  'health-metrics-calculator': 'health-metrics-calculator.svg',
  'drug-dosage-calculator': 'drug-dosage-calculator.svg',

  // 数学工具
  'scientific-calculator': 'scientific-calculator.svg',
  'percentage-calculator': 'percentage-calculator.svg',
  'geometry-calculator': 'geometry-calculator.svg',
  'statistics-calculator': 'statistics-calculator.svg',
  'sequence-calculator': 'sequence-calculator.svg',
  'base-converter': 'base-converter.svg',
  'equation-solver': 'equation-solver.svg',
  'function-calculator': 'function-calculator.svg',

  // 实用工具
  'random-generator': 'random-generator.svg',
  'color-converter': 'color-converter.svg',
  'text-tools': 'text-tools.svg',
  'network-tools': 'network-tools.svg',
  'password-strength': 'password-strength.svg',
  'qr-generator': 'qr-generator.svg',

  // 税务
  'enterprise-income-tax': 'enterprise-income-tax.svg',
  'personal-income-tax': 'personal-income-tax.svg',
  'vat-calculator': 'vat-calculator.svg',

  // 保险
  'medical-reimbursement': 'medical-reimbursement.svg',
  'pension-calculator-insurance': 'pension-calculator-insurance.svg',
  'social-insurance': 'social-insurance.svg',

  // 工具
  'age-calculator': 'age-calculator.svg',
  'countdown-calculator': 'countdown-calculator.svg',
  'holiday-calculator': 'holiday-calculator.svg',
  'meeting-time-calculator': 'meeting-time-calculator.svg',
  'solar-term-calculator': 'solar-term-calculator.svg',
  'timezone-calculator': 'timezone-calculator.svg',
  'workday-calculator': 'workday-calculator.svg'
};

// 为每个计算器添加svg字段
let addedCount = 0;
Object.keys(svgMapping).forEach(calculatorId => {
  const svgPath = `/images/icons/${svgMapping[calculatorId]}`;
  const pattern = new RegExp(`(\\s+id:\\s*'${calculatorId}',\\s*\\n\\s*name:\\s*'[^']*',\\s*\\n\\s*description:\\s*'[^']*',\\s*\\n\\s*icon:\\s*'[^']*',)`, 'g');
  
  if (content.match(pattern)) {
    content = content.replace(pattern, `$1\n              svg: '${svgPath}',`);
    addedCount++;
    console.log(`✅ 添加: ${calculatorId} -> ${svgPath}`);
  } else {
    console.log(`⚠️  未找到: ${calculatorId}`);
  }
});

// 写入文件
fs.writeFileSync(configPath, content, 'utf8');

console.log(`\n🎉 完成！共为 ${addedCount} 个计算器添加了svg字段`);
console.log('\n📝 注意：');
console.log('1. 请确保 /images/icons/ 目录下有对应的svg文件');
console.log('2. 如果某些svg文件不存在，会显示默认图标');
console.log('3. 可以在WXML中使用 item.svg 来显示图标'); 