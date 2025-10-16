# 计算器服务增强计划

## 📋 总体需求

### 1. 个税计算增强
- ✅ 支持自定义税率（公积金、养老、医疗等）
- ✅ 添加补充公积金和企业年金
- ✅ 年度计算（输入月薪+年终奖，计算全年12个月明细）
- ✅ 精细化显示（每月每项税款明细、区分公司/个人、显示累积值）

### 2. 月经计算器增强
- ⏳ 改为日历模式，颜色标记不同阶段
- ⏳ 单次记录即可预测
- ⏳ 添加体重等个人参数影响预测

## ✅ 已完成工作

### Proto文件修改
1. **自定义税率字段** (已添加到 `CalculateSalaryRequest`)
   - `custom_pension_personal_rate` - 养老保险个人比例
   - `custom_pension_company_rate` - 养老保险公司比例
   - `custom_medical_personal_rate` - 医疗保险个人比例
   - `custom_medical_company_rate` - 医疗保险公司比例
   - `custom_unemployment_personal_rate` - 失业保险个人比例
   - `custom_unemployment_company_rate` - 失业保险公司比例
   - `custom_injury_company_rate` - 工伤保险公司比例
   - `custom_maternity_company_rate` - 生育保险公司比例

2. **补充公积金和企业年金** (已存在)
   - `has_supplementary_fund` + `supplementary_fund_rate`
   - `has_annuity` + `annuity_rate`

3. **累积值字段** (已添加到 `SalaryDetail`)
   - `accumulated_personal_insurance` - 累计个人五险一金
   - `accumulated_company_insurance` - 累计公司五险一金
   - `accumulated_income` - 累计收入
   - `month` - 当前月份

4. **年度计算API** (已添加)
   - `CalculateAnnualSalary` RPC
   - `CalculateAnnualSalaryRequest` 消息
   - `CalculateAnnualSalaryReply` 消息
   - `AnnualSummary` 消息

5. **Proto代码已重新生成**

## 🔨 需要实现的后端逻辑

### 1. 修改 `CalculateSalary` 服务
位置: `internal/service/calculator.go`

```go
func (s *CalculatorService) CalculateSalary(ctx context.Context, req *pb.CalculateSalaryRequest) (*pb.CalculateSalaryReply, error) {
    // 1. 获取城市默认税率
    defaultRates, err := s.salaryUc.GetCityRates(ctx, req.CityCode, time.Now().Year())
    
    // 2. 使用自定义税率覆盖默认值（如果提供了）
    rates := applyCustomRates(defaultRates, req)
    
    // 3. 构建计算输入（包含自定义税率）
    input := buildCalculateInput(req, rates)
    
    // 4. 执行计算
    output := s.calculator.Calculate(input)
    
    // 5. 计算累积值（如果提供了月份信息）
    if req.Month > 1 {
        accumulated := calculateAccumulated(ctx, userID, req.Month)
        output.Accumulated = accumulated
    }
    
    // 6. 转换为Proto响应
    return outputToProto(output), nil
}
```

### 2. 实现 `CalculateAnnualSalary` 服务
位置: `internal/service/calculator.go`

```go
func (s *CalculatorService) CalculateAnnualSalary(ctx context.Context, req *pb.CalculateAnnualSalaryRequest) (*pb.CalculateAnnualSalaryReply, error) {
    var monthlyDetails []*pb.SalaryDetail
    var totalIncome, totalTax, totalNet float64
    
    // 1. 循环计算12个月
    for month := 1; month <= 12; month++ {
        // 构建月度计算请求
        monthReq := buildMonthRequest(req, month)
        
        // 计算当月
        detail := calculateMonth(monthReq)
        monthlyDetails = append(monthlyDetails, detail)
        
        // 累加统计
        totalIncome += detail.TotalIncome
        totalTax += detail.PersonalTax
        totalNet += detail.NetSalary
    }
    
    // 2. 如果有年终奖，在12月发放
    if req.YearEndBonus != nil && *req.YearEndBonus > 0 {
        bonusTax := calculateBonusTax(*req.YearEndBonus)
        monthlyDetails[11].YearEndBonusTax = &bonusTax
        // ... 更新12月数据
    }
    
    // 3. 构建年度汇总
    summary := &pb.AnnualSummary{
        TotalIncome: totalIncome,
        TotalPersonalTax: totalTax,
        TotalNetSalary: totalNet,
        AverageMonthlyNet: totalNet / 12,
        // ...
    }
    
    return &pb.CalculateAnnualSalaryReply{
        MonthlyDetails: monthlyDetails,
        AnnualSummary: summary,
    }, nil
}
```

### 3. 修改算法层支持自定义税率
位置: `internal/pkg/algorithm/salary_calculator.go`

```go
type CalculateInput struct {
    // ... 现有字段 ...
    
    // 自定义税率（如果为nil则使用默认值）
    CustomRates *InsuranceRates
}

func (c *SalaryCalculator) Calculate(input *CalculateInput) *CalculateOutput {
    // 使用自定义税率或默认税率
    rates := input.CustomRates
    if rates == nil {
        rates = c.defaultRates
    }
    
    // 计算五险一金（使用自定义税率）
    // ...
}
```

## 🎨 前端实现

### 1. 个税计算器页面改进

#### 功能点:
1. **城市选择后自动填充税率**
   ```typescript
   const handleCityChange = async (cityCode: string) => {
     const rates = await getCityRates(cityCode)
     form.setFieldsValue({
       pensionPersonalRate: rates.pensionPersonalRate,
       pensionCompanyRate: rates.pensionCompanyRate,
       // ... 其他税率
     })
   }
   ```

2. **税率可编辑**
   - 所有税率字段设为可编辑的InputNumber
   - 设置合理的min/max范围
   - 显示百分比格式

3. **补充公积金和企业年金**
   - 添加开关控制是否启用
   - 启用后显示比例输入框

4. **年度计算模式**
   - 新增"年度计算"Tab
   - 输入：月薪、年终奖
   - 输出：12个月的详细数据表格
   - 每行显示：月份、收入、个人五险一金、公司五险一金、个税、实发
   - 表格底部显示年度汇总

5. **精细化显示**
   - 展开/折叠详情按钮
   - 详情表格显示每项险种的具体金额
   - 区分个人部分和公司部分
   - 显示累积值（1月到当前月）

### 2. 月经计算器日历模式

#### 技术选型:
- 使用 `react-calendar` 或 `antd Calendar` 组件
- 自定义日期单元格渲染

#### 颜色方案:
```typescript
const statusColors = {
  menstruation: '#ff4d4f',      // 月经期 - 红色
  ovulation: '#52c41a',          // 排卵日 - 绿色
  fertile: '#faad14',            // 易孕期 - 橙色
  safeBefore: '#1890ff',         // 前安全期 - 蓝色
  safeAfter: '#1890ff',          // 后安全期 - 蓝色
}
```

#### 预测逻辑:
1. **单次记录**
   - 使用输入的周期长度和经期长度
   - 按固定周期预测未来3个月

2. **2次及以上记录**
   - 计算平均周期长度
   - 计算周期标准差
   - 使用统计方法提高预测准确度

3. **体重等参数影响**
   - BMI计算
   - 根据BMI调整预测周期（偏瘦/偏胖会影响周期规律性）

## 📝 实施步骤

### 阶段1: 后端API实现 (预计2-3小时)
1. 实现自定义税率逻辑
2. 实现年度计算API
3. 添加累积值计算
4. 测试所有API

### 阶段2: 前端个税计算器 (预计2-3小时)
1. 修改表单，添加所有税率字段
2. 实现城市选择自动填充
3. 实现年度计算Tab
4. 实现详细展示

### 阶段3: 月经计算器日历模式 (预计3-4小时)
1. 集成日历组件
2. 实现颜色标记逻辑
3. 实现预测算法
4. 添加个人参数表单

## 📊 当前状态

- ✅ Proto定义完成
- ✅ Proto代码生成完成
- ⏳ 后端服务实现（需要2-3小时）
- ⏳ 前端页面改造（需要4-6小时）
- ⏳ 测试和优化（需要1-2小时）

**总预计时间: 7-11小时**

## 🚀 快速开始实施

如果要继续实施，建议按以下优先级：
1. **高优先级**: 个税计算自定义税率 + 年度计算
2. **中优先级**: 精细化显示
3. **低优先级**: 月经计算器日历模式（较复杂，可独立项目）

是否继续实施？请告知需要优先完成哪个功能。
