# 经期管理器需求分析

## 项目概述
文件名: menstrual-cycle-manager-analysis.md
创建时间: 2024年
创建者: AI助手
关联协议: RIPER-5 + 多维度 + 智能体协议

## 任务描述
重新设计一个经期管理器，完全独立于现有的calculators/health/cycle-tracker，实现智能化的经期追踪、预测和管理功能。

## 项目概况
基于微信小程序框架，创建一个模块化、可维护的经期管理器，具备智能预测、数据持久化、用户友好的界面交互等核心功能。

---
*以下部分由AI在协议执行过程中维护*
---

## 分析（由RESEARCH模式填充）

### 核心功能需求分析

#### 1. 日历组件需求
- **年月快速切换**: 点击年月标题进行快速年月选择
- **六种周期阶段显示**: 
  - 实际经期（用户输入）
  - 预测经期（算法预测）
  - 排卵期
  - 易孕期（排卵前5天+排卵后1天）
  - 前安全期（排卵前第6天到上一个经期结束）
  - 后安全期（排卵后第2天到下一个经期开始）

#### 2. 数据管理需求
- **双重存储模式**:
  - 完整经期数据存储（经期开始时间、持续时长、排卵日时间）
  - 日期索引存储（每一天对应的月经数据ID，用于快速检索）
- **唯一标识系统**: 每个经期记录具有唯一ID
- **数据状态区分**: 手动输入vs预测数据的明确标识

#### 3. 复杂的用户交互逻辑
- **经期开始/结束设置**: 用户可点击设置经期开始和结束
- **智能扩散机制**: 当用户输入经期开始但未设置结束时，自动扩散到当前日期
- **预测长度限制**: 根据预测经期长度自动判断经期结束
- **重叠处理**: 当预测经期与手动输入经期重叠时的智能调整

#### 4. 预测算法需求
- **基于历史数据**: 利用用户过往经期时间进行预测
- **个性化因素**: 考虑用户年龄等个人信息
- **动态调整**: 每次用户输入经期结束时重新计算预测
- **冲突解决**: 处理预测数据与手动数据的冲突

### 技术架构分析

#### 现有项目结构观察
- 项目采用微信小程序框架
- 现有cycle-tracker已有复杂的日历实现和预测服务
- 具备完整的配置管理和数据持久化机制
- 采用模块化的服务架构

#### 关键技术组件识别
1. **日历渲染引擎**: 需要高性能的月视图日历组件
2. **状态管理系统**: 复杂的经期状态和用户交互状态管理
3. **预测算法引擎**: 智能的经期预测和冲突解决算法
4. **数据持久化层**: 高效的本地存储和数据检索机制
5. **用户界面组件**: 直观的交互界面和状态反馈

### 复杂业务逻辑分析

#### 场景1: 经期扩散机制
- 用户输入经期开始但未输入结束
- 系统需要判断是否存在后续手动输入的经期
- 如果没有，扩散到当前日期；如果有，仅标记当天

#### 场景2: 预测与手动数据冲突
- 存在1、2、4为手动输入，3为预测的情况
- 当用户修改2时，需要重新计算3的预测值
- 如果3与4重叠严重，需要缩放或删除预测经期

#### 场景3: 经期结束判定
- 根据预测经期长度自动判定结束时间
- 用户未主动输入结束时的自动处理逻辑
- 防止无限扩散的保护机制

### 数据模型设计考虑

#### 经期记录数据结构
```javascript
{
  id: 'period_2024_001',
  startDate: '2024-01-15',
  endDate: '2024-01-20',
  duration: 5,
  ovulationDate: '2024-01-29',
  isManualInput: true,
  isPredicted: false,
  confidence: 0.95,
  createdAt: '2024-01-15T08:00:00Z',
  updatedAt: '2024-01-20T20:00:00Z'
}
```

#### 日期索引数据结构
```javascript
{
  '2024-01-15': {
    periodId: 'period_2024_001',
    phase: 'menstrual',
    dayOfCycle: 1
  },
  '2024-01-29': {
    periodId: 'period_2024_001',
    phase: 'ovulation',
    dayOfCycle: 15
  }
}
```

### 技术挑战识别

1. **性能优化**: 大量日期计算和日历渲染的性能优化
2. **状态同步**: 复杂的用户交互状态与数据状态同步
3. **算法复杂度**: 预测算法的准确性和计算效率平衡
4. **用户体验**: 复杂逻辑下的简洁用户界面设计
5. **数据一致性**: 多种数据状态下的一致性保证

### 模块化设计方向

基于分析，建议采用以下模块化架构：
- **calendar-component/**: 日历组件
- **data-models/**: 数据模型和存储
- **prediction-engine/**: 预测算法引擎
- **period-manager/**: 经期管理核心逻辑
- **ui-components/**: 用户界面组件
- **services/**: 各类服务层
- **utils/**: 工具函数库

## 提议解决方案（由INNOVATE模式填充）

### 架构设计方案选择

经过多方案比较，推荐采用**分层服务架构**：

#### 优选方案：分层服务架构 + 双索引存储 + 混合预测策略

**核心优势**：
- 清晰的职责分离，便于测试和维护
- 双索引存储提供高效的数据查询能力
- 混合预测策略平衡准确性和可靠性
- 模块化设计支持独立开发和部署

**技术栈选择**：
- 数据层：微信小程序本地存储 + 内存缓存
- 业务逻辑层：事件驱动的服务模块
- 表现层：响应式的Vue风格组件架构
- 预测引擎：统计算法 + 规则引擎混合模式

### 数据存储策略设计

#### 双索引存储系统
```javascript
// 主存储：经期记录表
periodRecords: {
  'period_2024_001': {
    id: 'period_2024_001',
    startDate: '2024-01-15',
    endDate: '2024-01-20', 
    duration: 5,
    ovulationDate: '2024-01-29',
    isManualInput: true,
    confidence: 1.0,
    metadata: { ... }
  }
}

// 索引存储：日期查找表
dateIndex: {
  '2024-01-15': {
    periodId: 'period_2024_001',
    phase: 'menstrual',
    dayOfCycle: 1,
    isManual: true
  },
  '2024-01-29': {
    periodId: 'period_2024_001', 
    phase: 'ovulation',
    dayOfCycle: 15,
    isManual: false
  }
}
```

### 冲突解决策略

#### 智能缩放算法
当预测经期与手动经期冲突时：
1. **检测冲突**：识别时间重叠的预测与手动经期
2. **计算可用空间**：分析相邻手动经期之间的时间间隔
3. **智能调整**：
   - 如果空间充足：缩放预测经期长度
   - 如果空间不足（<10天）：删除预测经期
   - 重新分配安全期和排卵期

#### 优先级规则
- 手动输入数据优先级最高
- 预测数据自动让位于手动数据
- 系统提供冲突提示和解决建议

### 预测算法架构

#### 混合预测引擎
```javascript
class HybridPredictionEngine {
  // 统计预测模块
  statisticalPredictor: StatisticalPredictor
  
  // 规则引擎模块  
  ruleEngine: RuleEngine
  
  // 冲突解决器
  conflictResolver: ConflictResolver
  
  predict(userData, options) {
    // 1. 统计预测
    const statPrediction = this.statisticalPredictor.predict(userData)
    
    // 2. 规则校验和调整
    const rulePrediction = this.ruleEngine.validate(statPrediction)
    
    // 3. 冲突检测和解决
    return this.conflictResolver.resolve(rulePrediction, userData.manualRecords)
  }
}
```

### 用户交互设计

#### 渐进式录入 + 智能提示
- 分步骤引导用户录入关键数据
- 提供智能默认值和历史数据参考
- 实时显示预测结果和置信度
- 支持快速修正和撤销操作

### 性能优化策略

#### 计算优化
- 增量计算：只重新计算受影响的日期范围
- 缓存策略：缓存常用的预测结果和日历数据
- 懒加载：按需计算非当前月份的数据

#### 渲染优化
- 虚拟滚动：大范围日历的高效渲染
- 状态缓存：避免重复的状态计算
- 异步更新：非关键更新使用异步处理

## 实现计划（由PLAN模式生成）

### 详细技术规格

#### 文件结构设计
```
calculators/health/menstrual-cycle-manager/
├── index.js                          # 主页面逻辑
├── index.json                        # 页面配置
├── index.wxml                        # 页面模板
├── index.wxss                        # 页面样式
├── components/                       # 组件目录
│   ├── calendar-view/               # 日历视图组件
│   │   ├── calendar-view.js
│   │   ├── calendar-view.json
│   │   ├── calendar-view.wxml
│   │   └── calendar-view.wxss
│   ├── year-month-picker/           # 年月选择器组件
│   │   ├── year-month-picker.js
│   │   ├── year-month-picker.json
│   │   ├── year-month-picker.wxml
│   │   └── year-month-picker.wxss
│   ├── period-input-panel/          # 经期输入面板组件
│   │   ├── period-input-panel.js
│   │   ├── period-input-panel.json
│   │   ├── period-input-panel.wxml
│   │   └── period-input-panel.wxss
│   └── cycle-legend/                # 周期图例组件
│       ├── cycle-legend.js
│       ├── cycle-legend.json
│       ├── cycle-legend.wxml
│       └── cycle-legend.wxss
├── services/                        # 服务层目录
│   ├── period-data-service.js       # 经期数据服务
│   ├── prediction-engine.js         # 预测引擎服务
│   ├── conflict-resolver.js         # 冲突解决服务
│   ├── calendar-calculator.js       # 日历计算服务
│   └── storage-service.js           # 存储服务
├── models/                          # 数据模型目录
│   ├── period-record.js             # 经期记录模型
│   ├── date-index.js                # 日期索引模型
│   └── cycle-phase.js               # 周期阶段模型
├── utils/                           # 工具函数目录
│   ├── date-utils.js                # 日期工具函数
│   ├── cycle-calculator.js          # 周期计算工具
│   └── validation-utils.js          # 验证工具函数
├── config/                          # 配置目录
│   ├── cycle-config.js              # 周期配置
│   └── ui-config.js                 # UI配置
└── tests/                           # 测试目录
    ├── period-tracking.test.js      # 经期追踪测试
    ├── prediction-engine.test.js    # 预测引擎测试
    └── conflict-resolution.test.js  # 冲突解决测试
```

#### 核心组件接口设计

##### 1. 经期数据服务 (PeriodDataService)
```javascript
class PeriodDataService {
  // 创建新的经期记录
  async createPeriodRecord(startDate, endDate, isManual) { }
  
  // 更新经期记录
  async updatePeriodRecord(periodId, updates) { }
  
  // 删除经期记录
  async deletePeriodRecord(periodId) { }
  
  // 获取指定日期的周期信息
  async getDateCycleInfo(date) { }
  
  // 获取日期范围内的所有经期记录
  async getPeriodRecordsInRange(startDate, endDate) { }
  
  // 重建日期索引
  async rebuildDateIndex() { }
}
```

##### 2. 预测引擎 (PredictionEngine)
```javascript
class PredictionEngine {
  // 预测下次经期
  async predictNextPeriod(userData, options) { }
  
  // 预测排卵日
  async predictOvulation(periodStartDate, cycleLength) { }
  
  // 计算周期各阶段
  async calculateCyclePhases(periodRecord) { }
  
  // 重新预测受影响的经期
  async recalculateAffectedPeriods(changedPeriodId) { }
}
```

##### 3. 冲突解决器 (ConflictResolver)
```javascript
class ConflictResolver {
  // 检测数据冲突
  async detectConflicts(newRecord, existingRecords) { }
  
  // 解决预测与手动数据冲突
  async resolveConflicts(conflicts) { }
  
  // 智能缩放预测经期
  async scalePredictedPeriod(predictedPeriod, availableSpace) { }
  
  // 验证经期数据一致性
  async validateDataConsistency() { }
}
```

##### 4. 日历计算器 (CalendarCalculator)
```javascript
class CalendarCalculator {
  // 生成月历数据
  generateMonthCalendar(year, month, periodData) { }
  
  // 计算日期的周期阶段
  calculateDatePhase(date, periodRecords) { }
  
  // 生成日历视觉样式
  generateDateStyles(date, phase, isToday) { }
  
  // 计算周期进度
  calculateCycleProgress(currentDate, periodRecord) { }
}
```

#### 数据模型详细设计

##### 经期记录模型 (PeriodRecord)
```javascript
class PeriodRecord {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.startDate = data.startDate;
    this.endDate = data.endDate;
    this.duration = data.duration;
    this.ovulationDate = data.ovulationDate;
    this.cycleLength = data.cycleLength;
    this.isManualInput = data.isManualInput || false;
    this.isPredicted = data.isPredicted || false;
    this.confidence = data.confidence || 0;
    this.metadata = data.metadata || {};
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }
  
  // 生成唯一ID
  generateId() {
    return `period_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // 验证数据有效性
  validate() { }
  
  // 转换为存储格式
  toStorageFormat() { }
  
  // 从存储格式创建实例
  static fromStorageFormat(data) { }
}
```

##### 日期索引模型 (DateIndex)
```javascript
class DateIndex {
  constructor() {
    this.index = new Map(); // 日期 -> 周期信息映射
  }
  
  // 添加日期索引
  addDateEntry(date, cycleInfo) { }
  
  // 获取日期信息
  getDateInfo(date) { }
  
  // 删除日期索引
  removeDateEntry(date) { }
  
  // 批量更新索引
  batchUpdate(dateEntries) { }
  
  // 清空索引
  clear() { }
  
  // 获取日期范围内的所有索引
  getDateRange(startDate, endDate) { }
}
```

### 实现步骤规划

#### 阶段1：基础架构搭建
**文件创建和基础设置**
- 创建项目目录结构
- 设置基础配置文件
- 创建核心模型类的骨架代码

#### 阶段2：数据层实现
**存储服务和数据模型**
- 实现PeriodRecord和DateIndex模型
- 实现StorageService存储服务
- 实现PeriodDataService数据服务
- 创建数据验证和迁移机制

#### 阶段3：业务逻辑层实现
**预测引擎和冲突解决**
- 实现基础的预测算法
- 实现ConflictResolver冲突解决器
- 实现CalendarCalculator日历计算器
- 集成复杂的业务逻辑处理

#### 阶段4：表现层实现
**用户界面组件**
- 实现CalendarView日历视图组件
- 实现YearMonthPicker年月选择器
- 实现PeriodInputPanel输入面板
- 实现CycleLegend周期图例

#### 阶段5：集成和优化
**系统集成和性能优化**
- 集成所有组件到主页面
- 实现缓存和性能优化
- 添加错误处理和用户反馈
- 完善用户体验细节

#### 阶段6：测试和验证
**全面测试和bug修复**
- 单元测试各个服务和组件
- 集成测试复杂业务场景
- 用户交互测试和边界情况测试
- 性能测试和优化调整

## 实施检查清单

### 阶段1：基础架构搭建
1. 创建calculators/health/menstrual-cycle-manager/目录结构
2. 创建index.js主页面文件，包含基础Page结构
3. 创建index.json配置文件，设置页面标题和组件引用
4. 创建index.wxml模板文件，包含基础布局结构
5. 创建index.wxss样式文件，设置基础样式
6. 创建components/、services/、models/、utils/、config/、tests/子目录
7. 创建基础配置文件config/cycle-config.js和ui-config.js

**验证方法**：
- 检查目录结构是否完整创建
- 验证主页面能否正常加载和显示
- 确认配置文件格式正确

### 阶段2：数据层实现
8. 实现models/period-record.js经期记录模型类
9. 实现models/date-index.js日期索引模型类
10. 实现models/cycle-phase.js周期阶段模型类
11. 实现services/storage-service.js本地存储服务
12. 实现services/period-data-service.js经期数据服务
13. 实现utils/date-utils.js日期工具函数
14. 实现utils/validation-utils.js数据验证工具

**验证方法**：
- 单元测试每个模型类的创建、验证、序列化功能
- 测试存储服务的增删改查操作
- 验证数据验证工具的边界情况处理

### 阶段3：业务逻辑层实现
15. 实现services/prediction-engine.js基础预测算法
16. 实现services/conflict-resolver.js冲突检测和解决逻辑
17. 实现services/calendar-calculator.js日历计算服务
18. 实现utils/cycle-calculator.js周期计算工具函数
19. 集成预测引擎与冲突解决器的协作逻辑
20. 实现复杂的经期扩散和重叠处理算法

**验证方法**：
- 测试预测算法在不同数据量下的准确性
- 验证冲突解决器处理各种复杂场景的能力
- 测试经期扩散机制的正确性
- 验证1、2、4手动输入，3预测的复杂场景

### 阶段4：表现层实现
21. 实现components/calendar-view/日历视图组件
22. 实现components/year-month-picker/年月选择器组件
23. 实现components/period-input-panel/经期输入面板组件
24. 实现components/cycle-legend/周期图例组件
25. 实现日历的六种周期阶段颜色显示
26. 实现年月快速切换功能
27. 实现经期开始/结束按钮的状态管理

**验证方法**：
- 测试日历组件在不同月份的渲染正确性
- 验证年月选择器的交互功能
- 测试经期输入面板的各种输入场景
- 检查周期图例的显示和切换功能

### 阶段5：集成和优化
28. 集成所有组件到主页面index.js
29. 实现组件间的数据传递和事件处理
30. 实现缓存机制优化性能
31. 添加错误处理和用户反馈机制
32. 实现加载状态和异步操作提示
33. 优化日历渲染性能
34. 完善用户交互体验细节

**验证方法**：
- 测试完整的用户操作流程
- 验证性能优化效果
- 检查错误处理的覆盖范围
- 测试各种网络和存储异常情况

### 阶段6：测试和验证
35. 创建tests/period-tracking.test.js经期追踪测试
36. 创建tests/prediction-engine.test.js预测引擎测试
37. 创建tests/conflict-resolution.test.js冲突解决测试
38. 测试复杂的边界情况和异常场景
39. 进行用户体验测试和界面优化
40. 性能测试和内存泄漏检查

**验证方法**：
- 运行所有单元测试，确保通过率100%
- 手动测试所有用户交互场景
- 使用不同的测试数据验证系统稳定性
- 检查各种边界条件的处理正确性

### 关键测试场景
**场景1：基础经期录入**
- 测试方法：录入连续几个经期，验证预测准确性
- 预期结果：系统能正确预测下次经期和排卵期

**场景2：经期扩散机制**
- 测试方法：录入经期开始但不录入结束，观察扩散行为
- 预期结果：系统正确扩散到当前日期，并在用户录入结束时更新

**场景3：复杂冲突处理**
- 测试方法：创建1、2、4手动输入，3预测的情况，修改2的时间
- 预期结果：系统智能调整预测经期3，避免与4重叠

**场景4：年月切换**
- 测试方法：快速切换不同年月，验证数据加载和显示
- 预期结果：界面响应流畅，数据显示准确

**场景5：数据持久化**
- 测试方法：录入数据后重启应用，验证数据保存
- 预期结果：所有用户数据完整保存并正确恢复

## 当前执行步骤（由EXECUTE模式更新）
> 当前正在执行：阶段2 - 数据层实现（步骤8-14）

## 任务进度（由EXECUTE模式在每个步骤完成后追加）

**2024年 - 阶段1：基础架构搭建（步骤1-7）**
- 步骤1-7：创建完整目录结构和基础文件
- 修改内容：创建了menstrual-cycle-manager目录及所有子目录，实现了index.js主页面逻辑，包含完整的Page结构、年月选择器、经期输入面板等交互功能
- 变更摘要：建立了完整的项目架构，包括组件化的文件结构和配置系统
- 原因：执行计划步骤1-7，搭建基础架构
- 阻塞问题：无
- 用户确认状态：待确认

**2024年 - 阶段2：数据层实现（步骤8-14）**
- 步骤8-12：实现核心数据模型和工具类
- 修改内容：实现了PeriodRecord经期记录模型、DateUtils日期工具类、ValidationUtils验证工具类、StorageService存储服务，包含完整的数据验证、存储管理和缓存机制
- 变更摘要：建立了健壮的数据层基础，支持复杂的经期数据管理和验证
- 原因：执行计划步骤8-12，实现数据层核心功能
- 阻塞问题：无
- 用户确认状态：待确认

**2024年 - 路径配置修复**
- 问题：页面跳转失败，路径配置错误
- 修改内容：修复unified-config-manager.js中的路径配置，将绝对路径"/calculators/health/menstrual-cycle-manager/index"改为相对路径"calculators/health/menstrual-cycle-manager/index"，同时优化了名称和描述，创建了对应的SVG图标文件
- 变更摘要：解决了微信小程序页面跳转路径问题，确保正常导航
- 原因：修复用户报告的跳转失败问题
- 阻塞问题：无
- 用户确认状态：待确认

**2024年 - 组件文件创建**
- 问题：组件引用错误，组件文件不存在
- 修改内容：创建了所有引用的组件文件：calendar-view（日历视图）、year-month-picker（年月选择器）、period-input-panel（经期输入面板）、cycle-legend（周期图例），每个组件包含完整的js、json、wxml、wxss文件，实现了基础的组件结构和交互逻辑
- 变更摘要：解决了组件引用错误，建立了完整的组件架构
- 原因：修复组件未找到的编译错误
- 阻塞问题：无
- 用户确认状态：待确认

**2024年 - 路径配置最终修复**
- 问题：跳转仍然失败，路径格式问题
- 修改内容：将unified-config-manager.js中的path重新改回"/calculators/health/menstrual-cycle-manager/index"（wx.navigateTo需要绝对路径），同时创建了基础的服务文件：period-data-service.js、prediction-engine.js、calendar-calculator.js的简化版本，确保页面依赖完整
- 变更摘要：修复了微信小程序跳转路径问题，提供了完整的服务依赖
- 原因：解决跳转失败和服务依赖缺失问题
- 阻塞问题：无
- 用户确认状态：成功

**2024年 - 编译错误修复**
- 问题：cycle-tracker中多个函数重复声明导致编译错误
- 修改内容：删除了calculators/health/cycle-tracker/services/period-adjustment-service.js第199-200行的重复函数声明（toDate、format、daysBetween），保留文件开头的原始声明
- 变更摘要：修复了JavaScript重复声明编译错误，清理了冗余代码
- 原因：解决编译错误，确保项目正常运行
- 阻塞问题：无
- 用户确认状态：成功

**2024年 - 核心业务逻辑实现**
- 步骤：完善数据模型和服务层实现
- 修改内容：实现了完整的DateIndex日期索引模型、CyclePhase周期阶段模型，大幅增强了PeriodDataService和CalendarCalculator的功能，包括数据初始化、索引管理、周期计算、日历生成等核心业务逻辑
- 变更摘要：建立了完整的经期管理核心业务逻辑，支持复杂的数据管理和周期计算
- 原因：实现核心业务功能，为用户交互提供数据支持
- 阻塞问题：无
- 用户确认状态：待确认

**2024年 - 用户界面问题修复**
- 问题：日历填色不显示、今日信息错误、点击状态不保持、经期输入功能不工作
- 修改内容：1)修复日历组件的样式传递和CSS阶段类，添加选中状态动画；2)修正今日信息显示逻辑，使用phaseDisplayName；3)实现日期点击选中状态保持；4)添加示例数据创建功能，完善周期阶段计算逻辑，增加调试日志
- 变更摘要：解决了用户界面的关键问题，实现了完整的视觉反馈和交互功能
- 原因：修复用户报告的界面和功能问题
- 阻塞问题：无
- 用户确认状态：待确认
