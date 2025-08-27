/**
 * 迁移回滚脚本
 * 如果统一配置系统有问题，可以回滚到旧系统
 */

const fs = require('fs');
const path = require('path');

console.log('🔄 开始回滚迁移...\n');

const backupDir = path.join(__dirname, '../backup/old-config-system');

// 检查备份是否存在
if (!fs.existsSync(backupDir)) {
  console.log('❌ 备份目录不存在，无法回滚');
  process.exit(1);
}

// 需要恢复的文件
const filesToRestore = [
  {
    backup: path.join(backupDir, 'plugin-manager.js'),
    target: path.join(__dirname, '../services/plugin-manager.js')
  },
  {
    backup: path.join(backupDir, 'config-manager.js'),
    target: path.join(__dirname, '../services/config-manager.js')
  },
  {
    backup: path.join(backupDir, 'index.js'),
    target: path.join(__dirname, '../pages/index/index.js')
  },
  {
    backup: path.join(backupDir, 'plugin-manager.js'),
    target: path.join(__dirname, '../pages/plugin-manager/plugin-manager.js')
  }
];

console.log('📋 恢复文件:');
filesToRestore.forEach(({ backup, target }) => {
  if (fs.existsSync(backup)) {
    try {
      // 确保目标目录存在
      const targetDir = path.dirname(target);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      
      fs.copyFileSync(backup, target);
      console.log(`✅ 恢复: ${path.basename(backup)} → ${path.relative(__dirname + '/..', target)}`);
    } catch (error) {
      console.log(`❌ 恢复失败: ${path.basename(backup)} - ${error.message}`);
    }
  } else {
    console.log(`⚠️  备份文件不存在: ${path.basename(backup)}`);
  }
});

console.log('\n🎯 回滚完成！');
console.log(`
📝 后续步骤:
1. 在微信开发者工具中重新编译项目
2. 测试主页功能是否正常
3. 测试插件管理功能是否正常
4. 如果一切正常，可以删除统一配置相关文件

📁 可以删除的文件:
- services/unified-config-manager.js
- docs/unified-config-guide.md
- scripts/test-unified-config.js
- scripts/migrate-to-unified-config.js
- scripts/clear-wechat-cache.js
- scripts/rollback-migration.js (本文件)
`);

console.log('\n✅ 回滚完成！'); 