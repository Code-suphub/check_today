/**
 * 修复缺失的图标文件
 * 为缺失的svg图标创建默认图标或使用现有图标
 */

const fs = require('fs');
const path = require('path');

console.log('🎨 修复缺失的图标文件...\n');

// 读取统一配置管理器文件
const configPath = path.join(__dirname, '../services/unified-config-manager.js');
let content = fs.readFileSync(configPath, 'utf8');

// 获取所有计算器的svg路径
const svgPaths = [];
const svgPattern = /svg:\s*'([^']+)'/g;
let match;

while ((match = svgPattern.exec(content)) !== null) {
  svgPaths.push(match[1]);
}

console.log(`📊 配置中引用的svg文件数量: ${svgPaths.length}`);

// 检查哪些文件存在，哪些缺失
const iconsDir = path.join(__dirname, '../images/icons');
const existingFiles = fs.readdirSync(iconsDir).filter(file => file.endsWith('.svg'));

const missingIcons = [];
const existingIcons = [];

svgPaths.forEach(svgPath => {
  const fileName = path.basename(svgPath);
  if (existingFiles.includes(fileName)) {
    existingIcons.push(fileName);
  } else {
    missingIcons.push(fileName);
  }
});

console.log(`✅ 存在的图标文件: ${existingIcons.length} 个`);
console.log(`❌ 缺失的图标文件: ${missingIcons.length} 个`);

if (missingIcons.length > 0) {
  console.log('\n📝 缺失的图标文件:');
  missingIcons.forEach(icon => {
    console.log(`  - ${icon}`);
  });

  // 创建默认图标模板
  const defaultIconTemplate = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
  <line x1="9" y1="9" x2="9.01" y2="9"/>
  <line x1="15" y1="9" x2="15.01" y2="9"/>
</svg>`;

  // 为缺失的图标创建默认文件
  console.log('\n🔧 为缺失的图标创建默认文件...');
  let createdCount = 0;
  
  missingIcons.forEach(icon => {
    const iconPath = path.join(iconsDir, icon);
    try {
      fs.writeFileSync(iconPath, defaultIconTemplate, 'utf8');
      console.log(`✅ 创建: ${icon}`);
      createdCount++;
    } catch (error) {
      console.log(`❌ 创建失败: ${icon} - ${error.message}`);
    }
  });

  console.log(`\n🎉 完成！创建了 ${createdCount} 个默认图标文件`);
} else {
  console.log('\n🎉 所有图标文件都存在！');
}

// 检查是否有重复的图标引用
const duplicateIcons = svgPaths.filter((item, index) => svgPaths.indexOf(item) !== index);
if (duplicateIcons.length > 0) {
  console.log('\n⚠️  发现重复的图标引用:');
  duplicateIcons.forEach(icon => {
    console.log(`  - ${icon}`);
  });
}

console.log('\n📋 建议:');
console.log('1. 检查创建的默认图标是否符合预期');
console.log('2. 可以根据需要替换为更合适的图标');
console.log('3. 确保所有图标文件都能正常加载'); 