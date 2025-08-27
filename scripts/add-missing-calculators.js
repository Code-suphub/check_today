/**
 * 添加缺失的计算器到统一配置文件
 * 补充时间日期类、社保医保类等计算器
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 开始添加缺失的计算器...\n');

// 读取统一配置管理器文件
const configPath = path.join(__dirname, '../services/unified-config-manager.js');
let content = fs.readFileSync(configPath, 'utf8');

// 缺失的计算器配置
const missingCalculators = {
  // 时间日期类工具
  'age-calculator': {
    name: '年龄计算器',
    description: '计算年龄和生日',
    icon: '🎂',
    svg: '/images/icons/age-calculator.svg',
    tags: ['年龄', '生日', '计算'],
    popular: true,
    enabled: true,
    path: '/calculators/tools/age-calculator/index',
    appJsonPath: 'age-calculator/index'
  },
  'countdown-calculator': {
    name: '倒计时计算器',
    description: '计算倒计时天数',
    icon: '⏳',
    svg: '/images/icons/countdown-calculator.svg',
    tags: ['倒计时', '时间', '天数'],
    popular: true,
    enabled: true,
    path: '/calculators/tools/countdown-calculator/index',
    appJsonPath: 'countdown-calculator/index'
  },
  'holiday-calculator': {
    name: '节假日计算器',
    description: '计算节假日和调休',
    icon: '🎉',
    svg: '/images/icons/holiday-calculator.svg',
    tags: ['节假日', '调休', '工作日'],
    popular: false,
    enabled: true,
    path: '/calculators/tools/holiday-calculator/index',
    appJsonPath: 'holiday-calculator/index'
  },
  'meeting-time-calculator': {
    name: '会议时间计算器',
    description: '计算会议时长和费用',
    icon: '📅',
    svg: '/images/icons/meeting-time-calculator.svg',
    tags: ['会议', '时间', '费用'],
    popular: false,
    enabled: true,
    path: '/calculators/tools/meeting-time-calculator/index',
    appJsonPath: 'meeting-time-calculator/index'
  },
  'solar-term-calculator': {
    name: '节气计算器',
    description: '计算二十四节气',
    icon: '🌿',
    svg: '/images/icons/solar-term-calculator.svg',
    tags: ['节气', '农历', '传统'],
    popular: false,
    enabled: true,
    path: '/calculators/tools/solar-term-calculator/index',
    appJsonPath: 'solar-term-calculator/index'
  },
  'timezone-calculator': {
    name: '时区转换器',
    description: '时区转换工具',
    icon: '🌍',
    svg: '/images/icons/timezone-calculator.svg',
    tags: ['时区', '转换', '时间'],
    popular: true,
    enabled: true,
    path: '/calculators/tools/timezone-calculator/index',
    appJsonPath: 'timezone-calculator/index'
  },
  'workday-calculator': {
    name: '工作日计算器',
    description: '计算工作日天数',
    icon: '💼',
    svg: '/images/icons/workday-calculator.svg',
    tags: ['工作日', '天数', '计算'],
    popular: true,
    enabled: true,
    path: '/calculators/tools/workday-calculator/index',
    appJsonPath: 'workday-calculator/index'
  },

  // 社保医保类
  'social-insurance': {
    name: '社保计算器',
    description: '计算社保缴费和待遇',
    icon: '🏛️',
    svg: '/images/icons/social-insurance.svg',
    tags: ['社保', '缴费', '待遇'],
    popular: true,
    enabled: true,
    path: '/calculators/insurance/social-insurance/index',
    appJsonPath: 'social-insurance/index'
  },
  'medical-reimbursement': {
    name: '医保报销计算器',
    description: '计算医保报销比例',
    icon: '🏥',
    svg: '/images/icons/medical-reimbursement.svg',
    tags: ['医保', '报销', '比例'],
    popular: true,
    enabled: true,
    path: '/calculators/insurance/medical-reimbursement/index',
    appJsonPath: 'medical-reimbursement/index'
  },
  'pension-calculator-insurance': {
    name: '养老金计算器',
    description: '计算养老金待遇',
    icon: '💰',
    svg: '/images/icons/pension-calculator-insurance.svg',
    tags: ['养老金', '待遇', '计算'],
    popular: true,
    enabled: true,
    path: '/calculators/insurance/pension-calculator/index',
    appJsonPath: 'pension-calculator/index'
  },

  // 税务类
  'enterprise-income-tax': {
    name: '企业所得税计算器',
    description: '计算企业所得税',
    icon: '🏢',
    svg: '/images/icons/enterprise-income-tax.svg',
    tags: ['企业所得税', '税务', '计算'],
    popular: false,
    enabled: true,
    path: '/calculators/tax/enterprise-income-tax/index',
    appJsonPath: 'enterprise-income-tax/index'
  },
  'personal-income-tax': {
    name: '个人所得税计算器',
    description: '计算个人所得税',
    icon: '👤',
    svg: '/images/icons/personal-income-tax.svg',
    tags: ['个人所得税', '税务', '计算'],
    popular: true,
    enabled: true,
    path: '/calculators/tax/personal-income-tax/index',
    appJsonPath: 'personal-income-tax/index'
  },
  'vat-calculator': {
    name: '增值税计算器',
    description: '计算增值税',
    icon: '📊',
    svg: '/images/icons/vat-calculator.svg',
    tags: ['增值税', '税务', '计算'],
    popular: false,
    enabled: true,
    path: '/calculators/tax/vat-calculator/index',
    appJsonPath: 'vat-calculator/index'
  },

  // 健康医疗类（补充）
  'menstrual-cycle-calculator': {
    name: '月经周期计算器',
    description: '计算月经周期和排卵期',
    icon: '🌸',
    svg: '/images/icons/menstrual-cycle-calculator.svg',
    tags: ['月经', '周期', '排卵'],
    popular: false,
    enabled: true,
    path: '/calculators/health/menstrual-cycle-calculator/index',
    appJsonPath: 'menstrual-cycle-calculator/index'
  },
  'pregnancy-calculator': {
    name: '孕期计算器',
    description: '计算预产期和孕期',
    icon: '🤱',
    svg: '/images/icons/pregnancy-calculator.svg',
    tags: ['孕期', '预产期', '计算'],
    popular: false,
    enabled: true,
    path: '/calculators/health/pregnancy-calculator/index',
    appJsonPath: 'pregnancy-calculator/index'
  },
  'biorhythm-calculator': {
    name: '生物节律计算器',
    description: '计算生物节律周期',
    icon: '📈',
    svg: '/images/icons/biorhythm-calculator.svg',
    tags: ['生物节律', '周期', '计算'],
    popular: false,
    enabled: true,
    path: '/calculators/health/biorhythm-calculator/index',
    appJsonPath: 'biorhythm-calculator/index'
  },
  'health-calculator': {
    name: '健康计算器',
    description: '综合健康指标计算',
    icon: '💊',
    svg: '/images/icons/health-calculator.svg',
    tags: ['健康', '指标', '计算'],
    popular: true,
    enabled: true,
    path: '/calculators/health/health-calculator/index',
    appJsonPath: 'health-calculator/index'
  }
};

// 按分类组织缺失的计算器
const calculatorsByCategory = {
  tools: [
    'age-calculator',
    'countdown-calculator', 
    'holiday-calculator',
    'meeting-time-calculator',
    'solar-term-calculator',
    'timezone-calculator',
    'workday-calculator'
  ],
  insurance: [
    'social-insurance',
    'medical-reimbursement',
    'pension-calculator-insurance'
  ],
  tax: [
    'enterprise-income-tax',
    'personal-income-tax',
    'vat-calculator'
  ],
  health: [
    'menstrual-cycle-calculator',
    'pregnancy-calculator',
    'biorhythm-calculator',
    'health-calculator'
  ]
};

// 为每个分类添加缺失的计算器
let addedCount = 0;
Object.keys(calculatorsByCategory).forEach(categoryId => {
  const calculatorIds = calculatorsByCategory[categoryId];
  
  calculatorIds.forEach(calculatorId => {
    const calculator = missingCalculators[calculatorId];
    if (!calculator) return;

    // 构建计算器配置字符串
    const calculatorConfig = `
            {
              id: '${calculatorId}',
              name: '${calculator.name}',
              description: '${calculator.description}',
              icon: '${calculator.icon}',
              svg: '${calculator.svg}',
              tags: [${calculator.tags.map(tag => `'${tag}'`).join(', ')}],
              popular: ${calculator.popular},
              enabled: ${calculator.enabled},
              path: '${calculator.path}',
              appJsonPath: '${calculator.appJsonPath}'
            }`;

    // 查找分类位置并添加计算器
    const categoryPattern = new RegExp(`(id: '${categoryId}',[\\s\\S]*?calculators: \\[)([\\s\\S]*?)(\\s*\\]\\s*\\})`, 'g');
    
    if (content.match(categoryPattern)) {
      content = content.replace(categoryPattern, (match, prefix, calculators, suffix) => {
        // 检查是否已经存在
        if (calculators.includes(`id: '${calculatorId}'`)) {
          console.log(`⚠️  已存在: ${calculatorId}`);
          return match;
        }
        
        // 添加计算器
        const newCalculators = calculators.trim() + (calculators.trim() ? ',' : '') + calculatorConfig;
        addedCount++;
        console.log(`✅ 添加: ${calculatorId} -> ${categoryId}`);
        return prefix + newCalculators + suffix;
      });
    } else {
      console.log(`❌ 未找到分类: ${categoryId}`);
    }
  });
});

// 写入文件
fs.writeFileSync(configPath, content, 'utf8');

console.log(`\n🎉 完成！共添加了 ${addedCount} 个计算器`);
console.log('\n📝 添加的计算器:');
Object.keys(calculatorsByCategory).forEach(categoryId => {
  const calculatorIds = calculatorsByCategory[categoryId];
  console.log(`\n${categoryId}:`);
  calculatorIds.forEach(calculatorId => {
    const calculator = missingCalculators[calculatorId];
    if (calculator) {
      console.log(`  - ${calculator.name} (${calculatorId})`);
    }
  });
});

console.log('\n📋 下一步:');
console.log('1. 检查app.json是否需要添加页面注册');
console.log('2. 确保对应的svg图标文件存在');
console.log('3. 测试新添加的计算器功能'); 