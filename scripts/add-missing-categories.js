/**
 * 添加缺失的分类到统一配置文件
 * 添加insurance和tax分类
 */

const fs = require('fs');
const path = require('path');

console.log('📂 开始添加缺失的分类...\n');

// 读取统一配置管理器文件
const configPath = path.join(__dirname, '../services/unified-config-manager.js');
let content = fs.readFileSync(configPath, 'utf8');

// 缺失的分类配置
const missingCategories = {
  insurance: {
    name: '保险社保',
    icon: '🛡️',
    description: '保险和社保相关的计算工具',
    calculators: [
      {
        id: 'social-insurance',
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
      {
        id: 'medical-reimbursement',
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
      {
        id: 'pension-calculator-insurance',
        name: '养老金计算器',
        description: '计算养老金待遇',
        icon: '💰',
        svg: '/images/icons/pension-calculator-insurance.svg',
        tags: ['养老金', '待遇', '计算'],
        popular: true,
        enabled: true,
        path: '/calculators/insurance/pension-calculator/index',
        appJsonPath: 'pension-calculator/index'
      }
    ]
  },
  tax: {
    name: '税务计算',
    icon: '💰',
    description: '税务相关的计算工具',
    calculators: [
      {
        id: 'enterprise-income-tax',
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
      {
        id: 'personal-income-tax',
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
      {
        id: 'vat-calculator',
        name: '增值税计算器',
        description: '计算增值税',
        icon: '📊',
        svg: '/images/icons/vat-calculator.svg',
        tags: ['增值税', '税务', '计算'],
        popular: false,
        enabled: true,
        path: '/calculators/tax/vat-calculator/index',
        appJsonPath: 'vat-calculator/index'
      }
    ]
  }
};

// 添加缺失的分类
let addedCount = 0;
Object.keys(missingCategories).forEach(categoryId => {
  const category = missingCategories[categoryId];
  
  // 构建分类配置字符串
  const categoryConfig = `
        {
          id: '${categoryId}',
          name: '${category.name}',
          icon: '${category.icon}',
          description: '${category.description}',
          calculators: [${category.calculators.map(calc => `
            {
              id: '${calc.id}',
              name: '${calc.name}',
              description: '${calc.description}',
              icon: '${calc.icon}',
              svg: '${calc.svg}',
              tags: [${calc.tags.map(tag => `'${tag}'`).join(', ')}],
              popular: ${calc.popular},
              enabled: ${calc.enabled},
              path: '${calc.path}',
              appJsonPath: '${calc.appJsonPath}'
            }`).join(',')}
          ]
        }`;

  // 查找categories数组的位置并添加分类
  const categoriesPattern = /(categories:\s*\[)([\s\S]*?)(\s*\]\s*})/;
  
  if (content.match(categoriesPattern)) {
    content = content.replace(categoriesPattern, (match, prefix, categories, suffix) => {
      // 检查是否已经存在
      if (categories.includes(`id: '${categoryId}'`)) {
        console.log(`⚠️  分类已存在: ${categoryId}`);
        return match;
      }
      
      // 添加分类
      const newCategories = categories.trim() + (categories.trim() ? ',' : '') + categoryConfig;
      addedCount++;
      console.log(`✅ 添加分类: ${categoryId} (${category.name})`);
      console.log(`  包含 ${category.calculators.length} 个计算器`);
      return prefix + newCategories + suffix;
    });
  } else {
    console.log(`❌ 未找到categories数组`);
  }
});

// 写入文件
fs.writeFileSync(configPath, content, 'utf8');

console.log(`\n🎉 完成！共添加了 ${addedCount} 个分类`);
console.log('\n📝 添加的分类:');
Object.keys(missingCategories).forEach(categoryId => {
  const category = missingCategories[categoryId];
  console.log(`\n${categoryId}:`);
  console.log(`  - 名称: ${category.name}`);
  console.log(`  - 图标: ${category.icon}`);
  console.log(`  - 计算器数量: ${category.calculators.length}`);
  category.calculators.forEach(calc => {
    console.log(`    * ${calc.name} (${calc.id})`);
  });
});

console.log('\n📋 下一步:');
console.log('1. 检查app.json是否需要添加页面注册');
console.log('2. 确保对应的svg图标文件存在');
console.log('3. 测试新添加的分类和计算器功能'); 