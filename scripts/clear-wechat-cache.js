/**
 * 清除微信开发者工具缓存脚本
 * 解决模块加载问题
 */

const fs = require('fs');
const path = require('path');

console.log('🧹 清除微信开发者工具缓存...\n');

// 微信开发者工具缓存目录
const cacheDirs = [
  path.join(__dirname, '../node_modules/.cache'),
  path.join(__dirname, '../.wx_cache'),
  path.join(__dirname, '../dist'),
  path.join(__dirname, '../build')
];

// 删除缓存目录
cacheDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
      console.log(`✅ 删除缓存目录: ${dir}`);
    } catch (error) {
      console.log(`⚠️  删除失败: ${dir} - ${error.message}`);
    }
  } else {
    console.log(`ℹ️  缓存目录不存在: ${dir}`);
  }
});

// 检查关键文件
const criticalFiles = [
  'services/unified-config-manager.js',
  'pages/index/index.js',
  'pages/plugin-manager/plugin-manager.js'
];

console.log('\n📋 检查关键文件:');
criticalFiles.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    console.log(`✅ ${file} - ${stats.size} bytes`);
  } else {
    console.log(`❌ ${file} - 文件不存在`);
  }
});

console.log('\n🎯 解决步骤:');
console.log(`
1. 🔄 在微信开发者工具中:
   - 点击 "工具" → "构建 npm"
   - 点击 "清缓存" → "清除全部缓存"
   - 重新编译项目

2. 🔄 如果问题仍然存在:
   - 关闭微信开发者工具
   - 删除项目目录下的 .wx_cache 文件夹（如果存在）
   - 重新打开微信开发者工具
   - 重新导入项目

3. 🔄 最后的方案:
   - 在微信开发者工具中点击 "详情"
   - 勾选 "不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
   - 重新编译

4. 📝 验证修复:
   - 检查控制台是否还有模块加载错误
   - 测试主页功能是否正常
   - 测试插件管理功能是否正常
`);

console.log('\n✅ 缓存清理完成！'); 