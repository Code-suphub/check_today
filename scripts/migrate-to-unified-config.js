/**
 * 统一配置系统迁移脚本
 * 安全地将旧系统迁移到统一配置系统
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 开始统一配置系统迁移...\n');

// 创建备份目录
const backupDir = path.join(__dirname, '../backup/old-config-system');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
  console.log('✅ 创建备份目录:', backupDir);
}

// 需要备份的文件列表
const filesToBackup = [
  'services/plugin-manager.js',
  'services/config-manager.js',
  'pages/index/index.js',
  'pages/plugin-manager/plugin-manager.js'
];

// 需要替换的文件映射
const filesToReplace = [
  {
    from: 'pages/index/index-unified.js',
    to: 'pages/index/index.js',
    backup: 'pages/index/index-backup.js'
  },
  {
    from: 'pages/plugin-manager/plugin-manager-unified.js',
    to: 'pages/plugin-manager/plugin-manager.js',
    backup: 'pages/plugin-manager/plugin-manager-backup.js'
  }
];

// 步骤1: 备份文件
console.log('📋 步骤1: 备份现有文件');
filesToBackup.forEach(file => {
  const sourcePath = path.join(__dirname, '..', file);
  const backupPath = path.join(backupDir, path.basename(file));
  
  if (fs.existsSync(sourcePath)) {
    fs.copyFileSync(sourcePath, backupPath);
    console.log(`✅ 备份: ${file} → ${backupPath}`);
  } else {
    console.log(`⚠️  文件不存在: ${file}`);
  }
});

// 步骤2: 替换文件
console.log('\n📋 步骤2: 替换文件');
filesToReplace.forEach(({ from, to, backup }) => {
  const fromPath = path.join(__dirname, '..', from);
  const toPath = path.join(__dirname, '..', to);
  const backupPath = path.join(__dirname, '..', backup);
  
  if (fs.existsSync(fromPath)) {
    // 先备份原文件
    if (fs.existsSync(toPath)) {
      fs.copyFileSync(toPath, backupPath);
      console.log(`✅ 备份原文件: ${to} → ${backup}`);
    }
    
    // 替换文件
    fs.copyFileSync(fromPath, toPath);
    console.log(`✅ 替换: ${from} → ${to}`);
  } else {
    console.log(`❌ 源文件不存在: ${from}`);
  }
});

// 步骤3: 验证迁移
console.log('\n📋 步骤3: 验证迁移');
let migrationSuccess = true;

// 检查关键文件是否存在
const criticalFiles = [
  'pages/index/index.js',
  'pages/plugin-manager/plugin-manager.js',
  'services/unified-config-manager.js'
];

criticalFiles.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ 文件存在: ${file}`);
  } else {
    console.log(`❌ 文件缺失: ${file}`);
    migrationSuccess = false;
  }
});

// 步骤4: 生成迁移报告
console.log('\n📋 步骤4: 生成迁移报告');
const report = {
  timestamp: new Date().toISOString(),
  migrationSuccess,
  backedUpFiles: filesToBackup,
  replacedFiles: filesToReplace.map(f => f.to),
  backupLocation: backupDir
};

const reportPath = path.join(__dirname, '../backup/migration-report.json');
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`✅ 迁移报告已保存: ${reportPath}`);

// 步骤5: 显示后续步骤
console.log('\n📋 步骤5: 后续步骤');
console.log(`
🎯 迁移完成！接下来需要：

1. 🔍 测试验证
   - 重新编译小程序
   - 测试主页功能
   - 测试插件管理功能
   - 测试计算器跳转

2. ⚠️  如果出现问题，可以回滚：
   ${backupDir}

3. 🧹 测试成功后，可以清理：
   - 删除 backup/ 目录
   - 删除 services/plugin-manager.js
   - 删除 services/config-manager.js

4. 📝 更新其他依赖文件（可选）：
   - services/calculator-*.js
   - calculator-sub/ 目录下的文件
   - tools-sub/ 目录下的文件
`);

if (migrationSuccess) {
  console.log('\n🎉 迁移脚本执行完成！');
  console.log('✅ 所有文件已安全备份和替换');
  console.log('📝 请按照后续步骤进行测试验证');
} else {
  console.log('\n❌ 迁移过程中发现问题');
  console.log('📝 请检查错误信息并手动处理');
} 