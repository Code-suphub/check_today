# 统一配置系统使用指南

## 🎯 **概述**

统一配置系统解决了原有配置分散的问题，将计算器的所有配置信息整合到一个文件中，大大简化了配置管理。

## 📋 **原有问题**

### **配置分散**
- `pages/index/index.js` - 路径配置
- `services/plugin-manager.js` - 启用/禁用状态
- `services/config-manager.js` - 分类和描述信息
- `app.json` - 页面注册

### **维护困难**
- 新增计算器需要修改4个文件
- 容易遗漏配置
- 配置不一致的风险

## ✅ **统一配置系统优势**

### **配置集中**
- 所有配置信息都在 `services/unified-config-manager.js` 中
- 一个文件管理所有计算器
- 配置信息完整且一致

### **易于维护**
- 新增计算器只需要在一个地方配置
- 自动生成路径和页面注册信息
- 支持动态启用/禁用

### **功能完整**
- 支持计算器分类管理
- 支持启用/禁用状态
- 支持搜索和收藏
- 支持导入/导出配置

## 🚀 **使用方法**

### **1. 新增计算器**

只需要在 `services/unified-config-manager.js` 中添加配置：

```javascript
{
  id: 'new-calculator',
  name: '新计算器',
  description: '计算器描述',
  icon: '🔧',
  tags: ['标签1', '标签2'],
  popular: false,
  enabled: true,
  path: '/calculators/category/new-calculator/index',
  appJsonPath: 'new-calculator/index'
}
```

### **2. 使用统一配置管理器**

```javascript
const UnifiedConfigManager = require('../../services/unified-config-manager');

// 初始化
const configManager = new UnifiedConfigManager();

// 获取所有启用的计算器
const enabledCalculators = configManager.getEnabledCalculators();

// 获取计算器路径
const path = configManager.getCalculatorPath('calculator-id');

// 切换启用状态
configManager.toggleCalculator('calculator-id', true);

// 获取分类信息
const categories = configManager.getCalculatorCategories();
```

### **3. 生成app.json配置**

```javascript
// 生成子包配置
const subPackages = configManager.generateAppJsonConfig();
console.log(JSON.stringify(subPackages, null, 2));
```

## 📁 **文件结构**

```
services/
├── unified-config-manager.js    # 统一配置管理器
├── config-manager.js            # 原有配置管理器（可废弃）
└── plugin-manager.js            # 原有插件管理器（可废弃）

pages/
├── index/
│   ├── index.js                 # 原有主页
│   └── index-unified.js         # 使用统一配置的主页
└── plugin-manager/
    ├── plugin-manager.js        # 原有插件管理页面
    └── plugin-manager-unified.js # 使用统一配置的插件管理页面
```

## 🔧 **配置格式**

### **计算器配置**
```javascript
{
  id: 'calculator-id',           // 唯一标识
  name: '计算器名称',            // 显示名称
  description: '计算器描述',     // 详细描述
  icon: '🔧',                   // 图标
  tags: ['标签1', '标签2'],     // 搜索标签
  popular: true,                // 是否热门
  enabled: true,                // 是否启用
  path: '/calculators/category/calculator/index',  // 页面路径
  appJsonPath: 'calculator/index'                  // app.json中的路径
}
```

### **分类配置**
```javascript
{
  id: 'category-id',            // 分类ID
  name: '分类名称',             // 分类名称
  icon: '🏠',                  // 分类图标
  description: '分类描述',      // 分类描述
  calculators: [...]            // 计算器列表
}
```

## 📝 **迁移指南**

### **从原有系统迁移**

1. **备份原有配置**
   ```bash
   cp services/config-manager.js services/config-manager-backup.js
   cp services/plugin-manager.js services/plugin-manager-backup.js
   ```

2. **使用统一配置管理器**
   - 将 `pages/index/index.js` 替换为 `pages/index/index-unified.js`
   - 将 `pages/plugin-manager/plugin-manager.js` 替换为 `pages/plugin-manager/plugin-manager-unified.js`

3. **更新app.json**
   ```javascript
   // 使用统一配置管理器生成配置
   const configManager = new UnifiedConfigManager();
   const subPackages = configManager.generateAppJsonConfig();
   ```

### **渐进式迁移**

可以同时使用两套系统：
- 新计算器使用统一配置系统
- 旧计算器保持原有配置
- 逐步迁移到统一配置系统

## 🎉 **新增功能**

### **配置导入/导出**
- 支持导出完整配置到剪贴板
- 支持从JSON导入配置
- 便于配置备份和分享

### **动态管理**
- 运行时添加/删除计算器
- 动态切换启用状态
- 实时更新界面

### **配置验证**
- 自动验证配置格式
- 检查必要字段
- 防止配置错误

## 🔍 **注意事项**

### **app.json限制**
- 微信小程序的app.json主要用于页面注册
- 不支持运行时动态修改
- 需要手动更新app.json中的页面配置

### **性能考虑**
- 配置数据存储在本地存储中
- 大量计算器可能影响加载性能
- 建议定期清理无用配置

### **兼容性**
- 保持与原有系统的兼容性
- 支持渐进式迁移
- 不影响现有功能

## 📚 **示例代码**

### **添加新计算器**
```javascript
const configManager = new UnifiedConfigManager();

const newCalculator = {
  id: 'my-calculator',
  name: '我的计算器',
  description: '这是一个自定义计算器',
  icon: '🧮',
  tags: ['自定义', '计算'],
  popular: false,
  enabled: true,
  path: '/calculators/tools/my-calculator/index',
  appJsonPath: 'my-calculator/index'
};

configManager.addCalculator('tools', newCalculator);
```

### **批量操作**
```javascript
// 禁用所有工具类计算器
const toolsCalculators = configManager.getEnabledCalculators()
  .filter(calc => calc.categoryId === 'tools');

toolsCalculators.forEach(calc => {
  configManager.toggleCalculator(calc.id, false);
});
```

## 🎯 **总结**

统一配置系统大大简化了计算器的配置管理，提高了开发效率，降低了维护成本。建议在新项目中直接使用统一配置系统，在现有项目中可以逐步迁移。 