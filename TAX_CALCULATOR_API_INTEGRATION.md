# 税率计算器API对接文档

## 概述

本文档描述了小程序税率计算器与后端calculator-service的对接情况。

## 对接完成情况

### ✅ 已完成的工作

1. **后端API路径配置** (`backend/config.js`)
   - 添加了CALCULATOR分类的API路径
   - 包括薪资计算、保存记录、获取记录、城市费率等8个API端点
   - 添加了便捷方法`getCalculatorUrl()`

2. **API服务层** (`services/tax-calculator-api.js`)
   - 创建了完整的API封装服务
   - 提供了以下功能：
     - `calculateSalary()` - 计算月度薪资
     - `getCityRates()` - 获取城市费率配置
     - `saveSalaryRecord()` - 保存薪资计算记录
     - `getSalaryRecords()` - 获取历史记录
     - `getYearSummary()` - 获取年度汇总
     - `convertCityCode()` - 城市代码转换
     - `convertApiResponseToMiniapp()` - 响应格式转换

3. **小程序页面集成** (`calculators/tax/personal-income-tax/index.js`)
   - 添加了`useBackendApi`开关状态
   - 实现了`calculateMonthlyWithApi()`方法，调用后端API
   - 添加了`toggleBackendApi()`切换方法
   - 实现了API调用失败时的降级处理（自动切回本地计算）

4. **UI界面** (`calculators/tax/personal-income-tax/index.wxml`)
   - 在月度计算表单中添加了"使用后端API计算"开关
   - 开关位于月薪输入框下方，操作按钮上方
   - 提供了友好的提示文本

5. **样式美化** (`calculators/tax/personal-income-tax/index.wxss`)
   - 为开关组添加了专门的样式`.switch-group`
   - 使用渐变背景和边框突出显示
   - 响应式布局，适配不同设备

## 功能特点

### 🎯 智能切换
- 支持在本地计算和后端API之间无缝切换
- 实时响应开关状态变化
- 提供明确的状态提示

### 🛡️ 容错处理
- API调用失败时自动降级到本地计算
- 显示详细的错误信息
- 不影响用户正常使用

### 🔄 数据转换
- 自动转换小程序和后端API的数据格式
- 城市代码映射（支持default、shanghai、beijing、guangzhou、shenzhen）
- 响应数据结构转换，保持UI显示一致

### ⚡ 用户体验
- 计算时显示加载提示
- API计算完成后显示"计算完成（API）"标识
- 本地计算和API计算结果格式完全一致

## 使用方法

### 前置条件

1. **后端服务运行**
   ```bash
   cd backend/calculator-service
   ./bin/calculator-service -conf ./configs
   ```
   服务将在以下端口启动：
   - HTTP: http://localhost:8000
   - gRPC: localhost:9000

2. **配置检查**
   - 确认`backend/config.js`中的BASE_URL指向正确的后端地址
   - 生产环境：https://mac.camellia.ac.cn
   - 开发环境：https://mac.camellia.ac.cn:8080

### 在小程序中使用

1. 打开税率计算器：`calculators/tax/personal-income-tax/index`
2. 在"月度计算"标签页，找到"使用后端API计算"开关
3. 打开开关启用后端API计算
4. 输入月薪金额
5. 点击"计算月度个税"按钮
6. 系统将调用后端API进行计算，显示结果

### API请求示例

```javascript
// 调用薪资计算API
const params = {
  cityCode: 'shanghai',          // 城市代码
  baseSalary: 10000,             // 基本工资
  month: 10,                     // 月份
  housingFundRate: 0.07,         // 公积金比例7%
  hasSupplementaryFund: false    // 无补充公积金
};

const result = await taxCalculatorApi.calculateSalary(params);
```

### API响应格式

```json
{
  "detail": {
    "base_salary": 10000,
    "bonus": 0,
    "total_income": 10000,
    "personal_insurance": {
      "pension": 800,
      "medical": 200,
      "unemployment": 30,
      "housing_fund": 700,
      "total": 1730
    },
    "company_insurance": {
      "pension": 1600,
      "medical": 900,
      "unemployment": 70,
      "injury": 50,
      "maternity": 80,
      "housing_fund": 700,
      "total": 3400
    },
    "taxable_income": 3270,
    "personal_tax": 98,
    "accumulated_tax": 98,
    "net_salary": 8172,
    "insurance_base": 10000
  }
}
```

## 测试指南

### 本地测试

1. **启动后端服务**
   ```bash
   cd backend/calculator-service
   make run
   ```

2. **测试API连通性**
   ```bash
   curl -X POST http://localhost:8000/api/v1/calculator/salary \
     -H "Content-Type: application/json" \
     -d '{
       "city_code": "default",
       "base_salary": 10000,
       "month": 10,
       "housing_fund_rate": 0.07
     }'
   ```

3. **在小程序中测试**
   - 打开微信开发者工具
   - 加载项目
   - 在开发工具中"跳过域名校验"（本地测试需要）
   - 打开税率计算器
   - 切换"使用后端API计算"开关
   - 输入测试数据并计算

### 对比测试

建议进行本地计算和API计算的对比测试：

1. **测试用例1：基本工资计算**
   - 月薪：10000元
   - 城市：默认
   - 期望：两种方式结果应该一致

2. **测试用例2：高收入计算**
   - 月薪：50000元
   - 城市：上海
   - 期望：税率和五险一金计算准确

3. **测试用例3：补充公积金**
   - 月薪：20000元
   - 城市：北京
   - 补充公积金：是（5%）
   - 期望：正确计算补充公积金

4. **测试用例4：异常处理**
   - 关闭后端服务
   - 尝试使用API计算
   - 期望：显示错误提示，自动降级到本地计算

## 技术架构

### 请求流程

```
小程序UI
  ↓
index.js (calculateMonthlyWithApi)
  ↓
tax-calculator-api.js (calculateSalary)
  ↓
backend/config.js (获取API地址)
  ↓
wx.request (HTTP请求)
  ↓
backend/calculator-service (Go服务)
  ↓
响应处理和格式转换
  ↓
显示结果
```

### 数据流向

```
用户输入
  ↓
小程序数据格式
  ↓
API请求格式 (snake_case)
  ↓
后端处理
  ↓
API响应格式 (snake_case)
  ↓
小程序数据格式 (camelCase)
  ↓
UI展示
```

## 已知限制

1. **专项附加扣除**
   - 当前API版本暂不支持专项附加扣除参数
   - 使用API计算时，专项附加扣除会被忽略
   - 建议：需要专项附加扣除时使用本地计算

2. **年终奖计算**
   - API支持年终奖单独计税和合并计税
   - 但当前小程序页面的月度计算不包含年终奖输入
   - 年终奖计算仍使用本地方式

3. **城市支持**
   - 目前支持5个城市：default、shanghai、beijing、guangzhou、shenzhen
   - 其他城市会自动映射到default

## 后续优化建议

1. **功能增强**
   - [ ] 支持专项附加扣除的API传递
   - [ ] 在年度计算中也集成API调用
   - [ ] 支持更多城市的费率配置

2. **性能优化**
   - [ ] 添加API响应缓存
   - [ ] 实现请求去重
   - [ ] 添加请求超时控制

3. **用户体验**
   - [ ] 添加计算历史记录同步
   - [ ] 实现离线缓存
   - [ ] 提供详细的计算步骤说明

4. **监控和日志**
   - [ ] 添加API调用成功率统计
   - [ ] 记录错误日志
   - [ ] 实现性能监控

## 联系方式

如有问题或建议，请联系开发团队。

---

**文档版本**: 1.0  
**最后更新**: 2025-10-15  
**维护者**: AI Assistant
