/**
 * 为计算器生成定制化图标
 * 根据计算器类型和功能生成不同的SVG图标
 */

const fs = require('fs');
const path = require('path');

console.log('🎨 生成定制化图标...\n');

// 图标模板库
const iconTemplates = {
  // 金融类图标
  finance: {
    investment: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 3v18h18"/>
      <path d="M7 12l3 3 7-7"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>`,
    loan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
      <path d="M8 14h.01"/>
      <path d="M12 14h.01"/>
      <path d="M16 14h.01"/>
      <path d="M8 18h.01"/>
      <path d="M12 18h.01"/>
      <path d="M16 18h.01"/>
    </svg>`,
    tax: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M9 14l6-6"/>
      <path d="M9.5 8.5h5"/>
      <path d="M9.5 11.5h5"/>
      <path d="M9.5 14.5h5"/>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
    </svg>`
  },
  
  // 生活类图标
  lifestyle: {
    electricity: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>`,
    fuel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>`,
    currency: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M14.8 9A2 2 0 0 0 13 8h-2a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-2a2 2 0 0 1-1.8-1"/>
      <path d="M12 6v2m0 8v2"/>
    </svg>`,
    unit: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 6h18"/>
      <path d="M7 12h10"/>
      <path d="M10 18h4"/>
      <path d="M12 6v12"/>
    </svg>`
  },
  
  // 健康类图标
  health: {
    bmi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>`,
    calorie: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
      <line x1="6" y1="1" x2="6" y2="4"/>
      <line x1="10" y1="1" x2="10" y2="4"/>
      <line x1="14" y1="1" x2="14" y2="4"/>
    </svg>`,
    medical: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
    </svg>`
  },
  
  // 数学类图标
  math: {
    calculator: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="4" y="2" width="16" height="20" rx="2"/>
      <line x1="8" y1="6" x2="16" y2="6"/>
      <line x1="8" y1="10" x2="10" y2="10"/>
      <line x1="14" y1="10" x2="16" y2="10"/>
      <line x1="8" y1="14" x2="10" y2="14"/>
      <line x1="14" y1="14" x2="16" y2="14"/>
      <line x1="8" y1="18" x2="16" y2="18"/>
    </svg>`,
    geometry: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5"/>
    </svg>`,
    percentage: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <line x1="19" y1="5" x2="5" y2="19"/>
      <circle cx="6.5" cy="6.5" r="2.5"/>
      <circle cx="17.5" cy="17.5" r="2.5"/>
    </svg>`
  },
  
  // 工具类图标
  tools: {
    color: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="13.5" cy="6.5" r="2.5"/>
      <circle cx="17.5" cy="10.5" r="2.5"/>
      <circle cx="8.5" cy="7.5" r="2.5"/>
      <circle cx="6.5" cy="12.5" r="2.5"/>
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
    </svg>`,
    text: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M17 6H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"/>
      <path d="M9 10h6"/>
      <path d="M9 14h6"/>
    </svg>`,
    network: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1v6m0 6v6"/>
      <path d="M21 12h-6m-6 0H3"/>
    </svg>`,
    password: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <circle cx="12" cy="16" r="1"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>`,
    qr: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="7" height="7"/>
      <rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/>
      <path d="M10 10h4v4h-4z"/>
    </svg>`
  },
  
  // 默认图标
  default: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="12" cy="12" r="10"/>
    <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
    <line x1="9" y1="9" x2="9.01" y2="9"/>
    <line x1="15" y1="9" x2="15.01" y2="9"/>
  </svg>`
};

// 计算器类型映射
const calculatorTypeMap = {
  // 金融类
  'advanced-investment-calculator': 'finance.investment',
  'mortgage-calculator': 'finance.loan',
  'loan-calculator': 'finance.loan',
  'investment-calculator': 'finance.investment',
  'investment-return-calculator': 'finance.investment',
  'retirement-planning-calculator': 'finance.investment',
  'enterprise-income-tax': 'finance.tax',
  'personal-income-tax': 'finance.tax',
  'vat-calculator': 'finance.tax',
  
  // 生活类
  'electricity-calculator': 'lifestyle.electricity',
  'air-conditioner-calculator': 'lifestyle.electricity',
  'fuel-consumption-calculator': 'lifestyle.fuel',
  'currency-converter': 'lifestyle.currency',
  'unit-converter': 'lifestyle.unit',
  'advanced-unit-converter': 'lifestyle.unit',
  
  // 健康类
  'bmi-calculator': 'health.bmi',
  'calorie-calculator': 'health.calorie',
  'medical-insurance-calculator': 'health.medical',
  'health-calculator': 'health.medical',
  'health-metrics-calculator': 'health.medical',
  'drug-dosage-calculator': 'health.medical',
  
  // 数学类
  'scientific-calculator': 'math.calculator',
  'geometry-calculator': 'math.geometry',
  'percentage-calculator': 'math.percentage',
  'equation-solver': 'math.calculator',
  'function-calculator': 'math.calculator',
  
  // 工具类
  'color-converter': 'tools.color',
  'text-tools': 'tools.text',
  'network-tools': 'tools.network',
  'password-strength': 'tools.password',
  'qr-generator': 'tools.qr'
};

// 生成定制化图标
function generateCustomIcon(calculatorId) {
  const typePath = calculatorTypeMap[calculatorId];
  if (!typePath) {
    return iconTemplates.default;
  }
  
  const [category, type] = typePath.split('.');
  if (iconTemplates[category] && iconTemplates[category][type]) {
    return iconTemplates[category][type];
  }
  
  return iconTemplates.default;
}

// 读取统一配置管理器文件
const configPath = path.join(__dirname, '../services/unified-config-manager.js');
let content = fs.readFileSync(configPath, 'utf8');

// 获取所有计算器ID
const calculatorIds = [];
const idPattern = /id:\s*'([^']+)'/g;
let match;

while ((match = idPattern.exec(content)) !== null) {
  calculatorIds.push(match[1]);
}

console.log(`📊 找到 ${calculatorIds.length} 个计算器`);

// 为每个计算器生成定制化图标
const iconsDir = path.join(__dirname, '../images/icons');
let generatedCount = 0;

calculatorIds.forEach(calculatorId => {
  const iconFileName = `${calculatorId}.svg`;
  const iconPath = path.join(iconsDir, iconFileName);
  
  // 检查文件是否存在
  if (fs.existsSync(iconPath)) {
    const customIcon = generateCustomIcon(calculatorId);
    fs.writeFileSync(iconPath, customIcon, 'utf8');
    console.log(`✅ 更新: ${iconFileName} (${calculatorTypeMap[calculatorId] || 'default'})`);
    generatedCount++;
  }
});

console.log(`\n🎉 完成！更新了 ${generatedCount} 个定制化图标`);
console.log('\n📋 图标类型统计:');
Object.keys(calculatorTypeMap).forEach(id => {
  const typePath = calculatorTypeMap[id];
  console.log(`  - ${id}: ${typePath || 'default'}`);
}); 