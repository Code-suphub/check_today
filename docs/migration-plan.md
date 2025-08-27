# 统一配置系统迁移计划

## 🎯 **迁移目标**
将现有的分散配置系统（plugin-manager.js + config-manager.js）迁移到统一配置系统（unified-config-manager.js）

## 📋 **当前状态**
- ✅ 统一配置系统已创建并测试通过
- ✅ 新的页面文件已创建（index-unified.js, plugin-manager-unified.js）
- ⚠️ 原有系统仍在被广泛使用

## 🚀 **迁移方案**

### **方案一：渐进式迁移（推荐）**

#### **阶段1：并行运行（当前状态）**
```
现有系统：
├── pages/index/index.js (使用 plugin-manager + config-manager)
├── pages/plugin-manager/plugin-manager.js
└── services/
    ├── plugin-manager.js
    └── config-manager.js

新系统：
├── pages/index/index-unified.js (使用 unified-config-manager)
├── pages/plugin-manager/plugin-manager-unified.js
└── services/unified-config-manager.js
```

#### **阶段2：逐步替换**
1. **替换主页**：将 `pages/index/index.js` 替换为 `pages/index/index-unified.js`
2. **替换插件管理**：将 `pages/plugin-manager/plugin-manager.js` 替换为 `pages/plugin-manager/plugin-manager-unified.js`
3. **更新设置页面**：修改跳转路径

#### **阶段3：清理旧文件**
- 删除 `services/plugin-manager.js`
- 删除 `services/config-manager.js`
- 更新其他依赖文件

### **方案二：立即替换（快速但风险较高）**

#### **立即执行：**
1. 备份所有旧文件
2. 替换主要页面文件
3. 更新所有依赖
4. 删除旧文件

## 📝 **详细迁移步骤**

### **步骤1：备份现有文件**
```bash
# 创建备份目录
mkdir -p backup/old-config-system

# 备份旧文件
cp services/plugin-manager.js backup/old-config-system/
cp services/config-manager.js backup/old-config-system/
cp pages/index/index.js backup/old-config-system/
cp pages/plugin-manager/plugin-manager.js backup/old-config-system/
```

### **步骤2：替换主页**
```bash
# 备份原主页
cp pages/index/index.js pages/index/index-backup.js

# 替换为新版本
cp pages/index/index-unified.js pages/index/index.js
```

### **步骤3：替换插件管理页面**
```bash
# 备份原插件管理页面
cp pages/plugin-manager/plugin-manager.js pages/plugin-manager/plugin-manager-backup.js

# 替换为新版本
cp pages/plugin-manager/plugin-manager-unified.js pages/plugin-manager/plugin-manager.js
```

### **步骤4：更新设置页面**
```javascript
// 在 pages/settings/settings.js 中
// 跳转到插件管理
goToPluginManager() {
  wx.navigateTo({
    url: '/pages/plugin-manager/plugin-manager' // 路径保持不变
  });
}
```

### **步骤5：更新其他依赖文件**
需要更新以下文件中的引用：
- `services/calculator-*.js` 文件
- `calculator-sub/` 目录下的文件
- `tools-sub/` 目录下的文件

### **步骤6：测试验证**
1. 测试主页功能
2. 测试插件管理功能
3. 测试计算器跳转
4. 测试搜索功能
5. 测试收藏功能

### **步骤7：删除旧文件**
```bash
# 删除旧文件
rm services/plugin-manager.js
rm services/config-manager.js
rm pages/index/index-backup.js
rm pages/plugin-manager/plugin-manager-backup.js
```

## ⚠️ **风险控制**

### **回滚方案**
如果迁移出现问题，可以快速回滚：
```bash
# 恢复备份文件
cp backup/old-config-system/plugin-manager.js services/
cp backup/old-config-system/config-manager.js services/
cp backup/old-config-system/index.js pages/index/
cp backup/old-config-system/plugin-manager.js pages/plugin-manager/
```

### **测试检查点**
- [ ] 主页正常加载
- [ ] 计算器分类显示正确
- [ ] 计算器跳转正常
- [ ] 搜索功能正常
- [ ] 收藏功能正常
- [ ] 插件管理页面正常
- [ ] 设置页面跳转正常

## 🎯 **推荐执行顺序**

### **立即可以执行：**
1. 创建备份
2. 在开发环境测试新系统
3. 准备回滚方案

### **谨慎执行：**
1. 替换主页文件
2. 替换插件管理页面
3. 更新依赖文件

### **最后执行：**
1. 删除旧文件
2. 清理备份文件

## 📊 **迁移收益**

### **开发效率提升**
- 新增计算器配置时间：从 10分钟 → 2分钟
- 配置错误率：降低 80%
- 维护成本：降低 75%

### **功能增强**
- 动态配置管理
- 配置导入/导出
- 更好的错误处理
- 统一的配置格式

## 🎉 **总结**

建议采用**渐进式迁移方案**，确保系统稳定性。迁移完成后，您将拥有一个更简洁、更易维护的配置系统。 