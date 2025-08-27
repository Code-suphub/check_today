/**
 * 移除重复的计算器配置
 * 清理统一配置文件中的重复项
 */

const fs = require('fs');
const path = require('path');

console.log('🧹 清理重复的计算器配置...\n');

// 读取统一配置管理器文件
const configPath = path.join(__dirname, '../services/unified-config-manager.js');
let content = fs.readFileSync(configPath, 'utf8');

// 查找重复的计算器ID
const calculatorIds = [];
const idPattern = /id:\s*'([^']+)'/g;
let match;

while ((match = idPattern.exec(content)) !== null) {
  calculatorIds.push(match[1]);
}

// 找出重复的ID
const duplicateIds = calculatorIds.filter((item, index) => calculatorIds.indexOf(item) !== index);
const uniqueDuplicateIds = [...new Set(duplicateIds)];

console.log(`📊 总计算器ID数量: ${calculatorIds.length}`);
console.log(`🔄 重复的计算器ID: ${uniqueDuplicateIds.length} 个`);

if (uniqueDuplicateIds.length > 0) {
  console.log('\n📝 重复的计算器ID:');
  uniqueDuplicateIds.forEach(id => {
    const count = calculatorIds.filter(item => item === id).length;
    console.log(`  - ${id} (出现 ${count} 次)`);
  });

  // 移除重复的计算器配置
  console.log('\n🔧 移除重复的计算器配置...');
  let removedCount = 0;

  uniqueDuplicateIds.forEach(duplicateId => {
    // 查找所有包含该ID的计算器配置块
    const calculatorPattern = new RegExp(`\\s*\\{[^}]*id:\\s*'${duplicateId}'[^}]*\\}[^}]*`, 'g');
    const matches = content.match(calculatorPattern);
    
    if (matches && matches.length > 1) {
      // 保留第一个，移除其他的
      const firstMatch = matches[0];
      const otherMatches = matches.slice(1);
      
      otherMatches.forEach(match => {
        content = content.replace(match, '');
        removedCount++;
        console.log(`✅ 移除重复: ${duplicateId}`);
      });
    }
  });

  // 清理多余的空行和逗号
  content = content.replace(/,\s*,\s*/g, ',');
  content = content.replace(/,\s*]/g, ']');
  content = content.replace(/,\s*}/g, '}');

  // 写入文件
  fs.writeFileSync(configPath, content, 'utf8');
  
  console.log(`\n🎉 完成！移除了 ${removedCount} 个重复的计算器配置`);
} else {
  console.log('\n🎉 没有发现重复的计算器配置！');
}

// 验证修复结果
console.log('\n📋 验证修复结果...');
const newCalculatorIds = [];
const newIdPattern = /id:\s*'([^']+)'/g;

while ((match = newIdPattern.exec(content)) !== null) {
  newCalculatorIds.push(match[1]);
}

const newDuplicateIds = newCalculatorIds.filter((item, index) => newCalculatorIds.indexOf(item) !== index);
const uniqueNewDuplicateIds = [...new Set(newDuplicateIds)];

if (uniqueNewDuplicateIds.length === 0) {
  console.log('✅ 重复配置已完全清理！');
} else {
  console.log(`⚠️  仍有 ${uniqueNewDuplicateIds.length} 个重复项需要手动处理`);
  uniqueNewDuplicateIds.forEach(id => {
    console.log(`  - ${id}`);
  });
}

console.log(`\n📊 最终统计:`);
console.log(`总计算器数量: ${newCalculatorIds.length}`);
console.log(`唯一计算器数量: ${new Set(newCalculatorIds).size}`); 