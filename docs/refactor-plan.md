# 计算器拆分重构需求文档

## 项目概述

本项目是一个微信小程序计算器应用，当前包含6个主要类别，共38个计算器。为了提高代码的可维护性和扩展性，需要对现有的计算器进行模块化拆分重构。

## 现状分析

### 当前项目结构问题
1. 所有计算器逻辑集中在单一页面中
2. 配置文件混乱，难以维护
3. 代码复用性差
4. 新增计算器困难
5. 测试和调试复杂

### 现有计算器分类统计

#### 1. 税务计算 (3个)
- personal-income-tax: 个人所得税计算器
- enterprise-income-tax: 企业所得税计算器
- vat-calculator: 增值税计算器

#### 2. 社保医保 (3个)
- social-insurance: 五险一金计算器
- medical-reimbursement: 医保报销计算器
- pension-calculator: 退休金计算器

#### 3. 金融理财 (3个)
- mortgage-calculator: 房贷计算器
- investment-return-calculator: 投资收益计算器
- loan-calculator: 贷款计算器

#### 4. 生活实用 (14个)
- electricity-calculator: 电费计算器
- air-conditioner-calculator: 空调用电计算器
- fuel-consumption-calculator: 油耗计算器
- renovation-calculator: 装修计算器
- health-calculator: 健康计算器
- weight-loss-calculator: 减肥计算器
- house-area-calculator: 房屋面积计算器
- education-cost-calculator: 教育费用计算器
- wedding-cost-calculator: 婚庆费用计算器
- retirement-planning-calculator: 养老规划计算器
- childcare-cost-calculator: 育儿费用计算器
- pet-cost-calculator: 宠物费用计算器
- travel-cost-calculator: 旅行费用计算器
- carbon-footprint-calculator: 环保节能计算器

#### 5. 数学工具 (8个)
- scientific-calculator: 科学计算器
- unit-converter: 单位换算器
- geometry-calculator: 几何计算器
- statistics-calculator: 统计计算器
- probability-calculator: 概率计算器
- equation-solver: 方程求解器
- sequence-calculator: 数列计算器
- function-plotter: 函数图像计算器

#### 6. 医疗健康 (7个)
- drug-dosage-calculator: 药物剂量计算器
- bmi-calculator: BMI计算器
- blood-pressure-evaluator: 血压评估器
- pregnancy-calculator: 孕期计算器
- nutrition-calculator: 营养需求计算器
- exercise-calculator: 运动消耗计算器
- sleep-quality-evaluator: 睡眠质量评估器

## 重构目标

### 主要目标
1. **模块化设计**：每个计算器独立成页面组件
2. **分类管理**：按6大类别组织文件结构
3. **代码复用**：提取公共组件和服务
4. **配置分离**：每个计算器的配置独立管理
5. **状态追踪**：记录每个计算器的拆分和更改状态

### 技术目标
1. 提高代码可维护性
2. 增强模块复用性
3. 简化测试流程
4. 优化性能表现
5. 便于功能扩展

## 新的目录结构设计

```
calculators/
├── tax/                    # 税务计算类别
│   ├── personal-income-tax/
│   │   ├── index.js
│   │   ├── index.wxml
│   │   ├── index.wxss
│   │   ├── index.json
│   │   └── config.json
│   ├── enterprise-income-tax/
│   └── vat-calculator/
├── insurance/              # 社保医保类别
│   ├── social-insurance/
│   ├── medical-reimbursement/
│   └── pension-calculator/
├── finance/                # 金融理财类别
│   ├── mortgage-calculator/
│   ├── investment-return-calculator/
│   └── loan-calculator/
├── lifestyle/              # 生活实用类别
│   ├── electricity-calculator/
│   ├── air-conditioner-calculator/
│   ├── fuel-consumption-calculator/
│   ├── renovation-calculator/
│   ├── health-calculator/
│   ├── weight-loss-calculator/
│   ├── house-area-calculator/
│   ├── education-cost-calculator/
│   ├── wedding-cost-calculator/
│   ├── retirement-planning-calculator/
│   ├── childcare-cost-calculator/
│   ├── pet-cost-calculator/
│   ├── travel-cost-calculator/
│   └── carbon-footprint-calculator/
├── mathematics/            # 数学工具类别
│   ├── scientific-calculator/
│   ├── unit-converter/
│   ├── geometry-calculator/
│   ├── statistics-calculator/
│   ├── probability-calculator/
│   ├── equation-solver/
│   ├── sequence-calculator/
│   └── function-plotter/
├── medical/                # 医疗健康类别
│   ├── drug-dosage-calculator/
│   ├── bmi-calculator/
│   ├── blood-pressure-evaluator/
│   ├── pregnancy-calculator/
│   ├── nutrition-calculator/
│   ├── exercise-calculator/
│   └── sleep-quality-evaluator/
└── shared/                 # 共享组件和服务
    ├── components/
    ├── services/
    └── utils/
```

## 拆分实施步骤

### 第一阶段：基础架构搭建
1. 创建新的目录结构
2. 设计公共组件和服务
3. 建立配置管理系统
4. 创建状态追踪机制

### 第二阶段：计算器逐步迁移
1. 按类别依次迁移计算器
2. 每个计算器独立测试
3. 更新路由配置
4. 记录迁移状态

### 第三阶段：优化和完善
1. 代码审查和优化
2. 性能测试和调优
3. 文档完善
4. 用户测试

## 状态追踪表

| 类别 | 计算器ID | 计算器名称 | 拆分状态 | 测试状态 | 备注 |
|------|----------|------------|----------|----------|------|
| tax | personal-income-tax | 个人所得税计算器 | 待开始 | 未测试 | |
| tax | enterprise-income-tax | 企业所得税计算器 | 待开始 | 未测试 | |
| tax | vat-calculator | 增值税计算器 | 待开始 | 未测试 | |
| insurance | social-insurance | 五险一金计算器 | 待开始 | 未测试 | |
| insurance | medical-reimbursement | 医保报销计算器 | 待开始 | 未测试 | |
| insurance | pension-calculator | 退休金计算器 | 待开始 | 未测试 | |
| finance | mortgage-calculator | 房贷计算器 | 待开始 | 未测试 | |
| finance | investment-return-calculator | 投资收益计算器 | 待开始 | 未测试 | |
| finance | loan-calculator | 贷款计算器 | 待开始 | 未测试 | |
| lifestyle | electricity-calculator | 电费计算器 | 待开始 | 未测试 | |
| lifestyle | air-conditioner-calculator | 空调用电计算器 | 待开始 | 未测试 | |
| lifestyle | fuel-consumption-calculator | 油耗计算器 | 待开始 | 未测试 | |
| lifestyle | renovation-calculator | 装修计算器 | 待开始 | 未测试 | |
| lifestyle | health-calculator | 健康计算器 | 待开始 | 未测试 | |
| lifestyle | weight-loss-calculator | 减肥计算器 | 待开始 | 未测试 | |
| lifestyle | house-area-calculator | 房屋面积计算器 | 待开始 | 未测试 | |
| lifestyle | education-cost-calculator | 教育费用计算器 | 待开始 | 未测试 | |
| lifestyle | wedding-cost-calculator | 婚庆费用计算器 | 待开始 | 未测试 | |
| lifestyle | retirement-planning-calculator | 养老规划计算器 | 待开始 | 未测试 | |
| lifestyle | childcare-cost-calculator | 育儿费用计算器 | 待开始 | 未测试 | |
| lifestyle | pet-cost-calculator | 宠物费用计算器 | 待开始 | 未测试 | |
| lifestyle | travel-cost-calculator | 旅行费用计算器 | 待开始 | 未测试 | |
| lifestyle | carbon-footprint-calculator | 环保节能计算器 | 待开始 | 未测试 | |
| mathematics | scientific-calculator | 科学计算器 | 待开始 | 未测试 | |
| mathematics | unit-converter | 单位换算器 | 待开始 | 未测试 | |
| mathematics | geometry-calculator | 几何计算器 | 待开始 | 未测试 | |
| mathematics | statistics-calculator | 统计计算器 | 待开始 | 未测试 | |
| mathematics | probability-calculator | 概率计算器 | 待开始 | 未测试 | |
| mathematics | equation-solver | 方程求解器 | 待开始 | 未测试 | |
| mathematics | sequence-calculator | 数列计算器 | 待开始 | 未测试 | |
| mathematics | function-plotter | 函数图像计算器 | 待开始 | 未测试 | |
| medical | drug-dosage-calculator | 药物剂量计算器 | 待开始 | 未测试 | |
| medical | bmi-calculator | BMI计算器 | 待开始 | 未测试 | |
| medical | blood-pressure-evaluator | 血压评估器 | 待开始 | 未测试 | |
| medical | pregnancy-calculator | 孕期计算器 | 待开始 | 未测试 | |
| medical | nutrition-calculator | 营养需求计算器 | 待开始 | 未测试 | |
| medical | exercise-calculator | 运动消耗计算器 | 待开始 | 未测试 | |
| medical | sleep-quality-evaluator | 睡眠质量评估器 | 待开始 | 未测试 | |

## 下一步行动

1. 确认重构方案
2. 开始基础架构搭建
3. 逐步实施计算器拆分
4. 持续跟踪进度和状态
