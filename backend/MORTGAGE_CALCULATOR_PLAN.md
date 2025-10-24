# 房贷计算器实现方案

## 📋 需求概述

### 核心功能
1. **房贷计算**：支持公积金贷款和商业贷款组合计算
2. **城市配置**：不同城市有不同的公积金额度和利率配置
3. **还款计划**：计算每月还款额、总利息、本金分配
4. **配置管理**：管理员可以在 admin-front 管理城市配置

### 用户输入
- 房价总额
- 首付金额
- 公积金贷款金额
- 商业贷款金额
- 公积金贷款利率（可调整）
- 商业贷款利率（可调整）
- 贷款年限
- 还款方式（等额本息/等额本金）

### 计算输出
- 每月还款额
- 总还款额
- 总利息
- 总本金
- 每月还款明细（第N月还多少本金、多少利息）

---

## 🏗️ 技术架构

### 数据库设计

#### config 表（已存在，复用）
```sql
-- 房贷配置存储在 config 表中
-- category = 'mortgage_calculation'
-- calculator = 'mortgage_config'
-- config_data 结构：
{
  "city_name": "北京",
  "city_code": "beijing",
  "provident_fund": {
    "max_loan_amount": 1200000,  // 公积金最高额度
    "max_loan_ratio": 0.8,       // 最高贷款比例
    "interest_rate": 0.0310,      // 公积金利率 3.1%
    "description": "首套房最高120万"
  },
  "commercial": {
    "max_loan_ratio": 0.7,        // 商业贷款最高比例
    "interest_rate": 0.0420,       // 商业贷款利率 4.2%
    "description": "首套房最高70%"
  }
}
```

---

## 📐 房贷计算算法

### 等额本息（每月还款额相等）

**公式：**
```
月还款额 = 贷款本金 × [月利率 × (1 + 月利率)^还款月数] / [(1 + 月利率)^还款月数 - 1]

其中：
- 月利率 = 年利率 / 12
- 还款月数 = 贷款年限 × 12
```

**每月本金和利息：**
```
第N月利息 = 剩余本金 × 月利率
第N月本金 = 月还款额 - 第N月利息
剩余本金 = 剩余本金 - 第N月本金
```

**示例：**
```
贷款 100万，年利率 4.2%，贷款 30年
月利率 = 0.042 / 12 = 0.0035
还款月数 = 30 × 12 = 360月
月还款额 = 1000000 × [0.0035 × (1.0035)^360] / [(1.0035)^360 - 1]
         ≈ 4,887元/月
```

### 等额本金（每月本金相等）

**公式：**
```
每月本金 = 贷款本金 / 还款月数
第N月利息 = 剩余本金 × 月利率
第N月还款额 = 每月本金 + 第N月利息
```

**示例：**
```
贷款 100万，年利率 4.2%，贷款 30年
每月本金 = 1000000 / 360 ≈ 2,778元
第1月利息 = 1000000 × 0.0035 = 3,500元
第1月还款 = 2,778 + 3,500 = 6,278元
第2月利息 = (1000000 - 2778) × 0.0035 ≈ 3,490元
第2月还款 = 2,778 + 3,490 = 6,268元
...逐月递减
```

### 组合贷款计算

**公积金 + 商业贷款：**
```
公积金月还款额 = 按公积金利率计算
商业贷款月还款额 = 按商业利率计算
总月还款额 = 公积金月还款额 + 商业贷款月还款额
```

---

## 🎯 实现步骤

### 步骤 1: Proto 定义

```protobuf
// 计算房贷请求
message CalculateMortgageRequest {
  string city_code = 1;                // 城市代码
  double house_price = 2;              // 房价
  double down_payment = 3;             // 首付
  double provident_fund_amount = 4;    // 公积金贷款金额
  double commercial_amount = 5;        // 商业贷款金额
  double provident_fund_rate = 6;      // 公积金利率（用户可调整）
  double commercial_rate = 7;          // 商业利率（用户可调整）
  int32 loan_years = 8;                // 贷款年限
  string repayment_method = 9;         // 还款方式: equal_principal, equal_installment
}

// 计算房贷响应
message CalculateMortgageReply {
  MortgageResult provident_fund = 1;   // 公积金贷款结果
  MortgageResult commercial = 2;       // 商业贷款结果
  MortgageResult total = 3;            // 总计
  repeated MonthlyPayment monthly_details = 4;  // 每月还款明细
}

// 贷款结果
message MortgageResult {
  double loan_amount = 1;              // 贷款金额
  double monthly_payment = 2;          // 月还款额
  double total_payment = 3;            // 总还款额
  double total_interest = 4;           // 总利息
  double total_principal = 5;          // 总本金
}

// 每月还款明细
message MonthlyPayment {
  int32 month = 1;                     // 第几月
  double payment = 2;                  // 还款额
  double principal = 3;                // 本金
  double interest = 4;                 // 利息
  double remaining = 5;                // 剩余本金
}

// 获取房贷配置请求
message GetMortgageConfigRequest {
  string city_code = 1;
}

// 房贷配置响应
message GetMortgageConfigReply {
  int64 id = 1;
  string city_name = 2;
  string city_code = 3;
  ProvidentFundConfig provident_fund = 4;
  CommercialLoanConfig commercial = 5;
}

message ProvidentFundConfig {
  double max_loan_amount = 1;
  double max_loan_ratio = 2;
  double interest_rate = 3;
  string description = 4;
}

message CommercialLoanConfig {
  double max_loan_ratio = 1;
  double interest_rate = 2;
  string description = 3;
}
```

### 步骤 2: Service 层实现

```go
// internal/service/calculator.go

func (s *CalculatorService) CalculateMortgage(ctx context.Context, req *pb.CalculateMortgageRequest) (*pb.CalculateMortgageReply, error) {
    // 调用 biz 层计算
    result, err := s.uc.CalculateMortgage(ctx, &biz.MortgageParams{
        CityCode:            req.CityCode,
        HousePrice:          req.HousePrice,
        DownPayment:         req.DownPayment,
        ProvidentFundAmount: req.ProvidentFundAmount,
        CommercialAmount:    req.CommercialAmount,
        ProvidentFundRate:   req.ProvidentFundRate,
        CommercialRate:      req.CommercialRate,
        LoanYears:           req.LoanYears,
        RepaymentMethod:     req.RepaymentMethod,
    })
    
    if err != nil {
        return nil, errors.InternalServer("MORTGAGE_CALCULATION_FAILED", err.Error())
    }
    
    return result, nil
}
```

### 步骤 3: Biz 层实现（计算逻辑）

```go
// internal/biz/mortgage.go

// CalculateMortgage 计算房贷
func (uc *CalculatorUsecase) CalculateMortgage(ctx context.Context, params *MortgageParams) (*MortgageResult, error) {
    // 1. 计算公积金贷款
    pfResult := calculateLoan(params.ProvidentFundAmount, params.ProvidentFundRate, params.LoanYears, params.RepaymentMethod)
    
    // 2. 计算商业贷款
    cmResult := calculateLoan(params.CommercialAmount, params.CommercialRate, params.LoanYears, params.RepaymentMethod)
    
    // 3. 合并结果
    totalResult := mergeLoanResults(pfResult, cmResult)
    
    // 4. 生成每月还款明细
    monthlyDetails := generateMonthlyDetails(pfResult, cmResult, params.LoanYears)
    
    return &MortgageResult{
        ProvidentFund:   pfResult,
        Commercial:      cmResult,
        Total:           totalResult,
        MonthlyDetails:  monthlyDetails,
    }, nil
}

// 等额本息计算
func calculateEqualInstallment(principal, annualRate float64, years int) LoanResult {
    months := years * 12
    monthlyRate := annualRate / 12
    
    // 月还款额 = 本金 × [月利率 × (1+月利率)^月数] / [(1+月利率)^月数 - 1]
    monthlyPayment := principal * (monthlyRate * math.Pow(1+monthlyRate, float64(months))) /  
                     (math.Pow(1+monthlyRate, float64(months)) - 1)
    
    totalPayment := monthlyPayment * float64(months)
    totalInterest := totalPayment - principal
    
    return LoanResult{
        MonthlyPayment: monthlyPayment,
        TotalPayment:   totalPayment,
        TotalInterest:  totalInterest,
        TotalPrincipal: principal,
    }
}

// 等额本金计算
func calculateEqualPrincipal(principal, annualRate float64, years int) LoanResult {
    months := years * 12
    monthlyRate := annualRate / 12
    monthlyPrincipal := principal / float64(months)
    
    totalPayment := 0.0
    remainingPrincipal := principal
    
    for i := 0; i < months; i++ {
        monthlyInterest := remainingPrincipal * monthlyRate
        monthlyPayment := monthlyPrincipal + monthlyInterest
        totalPayment += monthlyPayment
        remainingPrincipal -= monthlyPrincipal
    }
    
    totalInterest := totalPayment - principal
    
    return LoanResult{
        MonthlyPayment: monthlyPrincipal + (principal * monthlyRate), // 第一月还款额
        TotalPayment:   totalPayment,
        TotalInterest:  totalInterest,
        TotalPrincipal: principal,
    }
}
```

### 步骤 4: Data 层实现（配置管理）

```go
// internal/data/config.go

func (r *configRepo) GetMortgageConfig(ctx context.Context, cityCode string) (*biz.MortgageConfig, error) {
    configKey := fmt.Sprintf("mortgage_config_%s", cityCode)
    
    var config Config
    err := r.data.DB(ctx).
        Where("category = ? AND calculator = ?", "mortgage_calculation", configKey).
        Where("delete_at IS NULL").
        First(&config).Error
    
    if err != nil {
        return nil, err
    }
    
    // 解析 JSON 数据
    var mortgageConfig biz.MortgageConfig
    err = json.Unmarshal([]byte(config.ConfigData), &mortgageConfig)
    if err != nil {
        return nil, err
    }
    
    return &mortgageConfig, nil
}
```

### 步骤 5: 前端计算器页面

```tsx
// calculator-front/src/pages/MortgageCalculator.tsx

const MortgageCalculator = () => {
  const [cityCode, setCityCode] = useState('')
  const [housePrice, setHousePrice] = useState(5000000)
  const [downPayment, setDownPayment] = useState(1500000)
  const [pfAmount, setPfAmount] = useState(1200000)
  const [cmAmount, setCmAmount] = useState(2300000)
  const [pfRate, setPfRate] = useState(0.031)
  const [cmRate, setCmRate] = useState(0.042)
  const [loanYears, setLoanYears] = useState(30)
  const [method, setMethod] = useState('equal_installment')
  const [result, setResult] = useState(null)
  
  const calculate = async () => {
    const res = await api.post('/calculator/mortgage', {
      city_code: cityCode,
      house_price: housePrice,
      down_payment: downPayment,
      provident_fund_amount: pfAmount,
      commercial_amount: cmAmount,
      provident_fund_rate: pfRate,
      commercial_rate: cmRate,
      loan_years: loanYears,
      repayment_method: method
    })
    setResult(res.data)
  }
  
  return (
    <Card title="房贷计算器">
      <Space direction="vertical" style={{width: '100%'}}>
        <Select 
          placeholder="选择城市" 
          onChange={loadCityConfig}
        />
        <InputNumber 
          addonBefore="房价" 
          addonAfter="元"
          value={housePrice}
          onChange={setHousePrice}
        />
        <InputNumber 
          addonBefore="首付" 
          addonAfter="元"
          value={downPayment}
          onChange={setDownPayment}
        />
        <InputNumber 
          addonBefore="公积金贷款" 
          addonAfter="元"
          value={pfAmount}
          onChange={setPfAmount}
        />
        <InputNumber 
          addonBefore="商业贷款" 
          addonAfter="元"
          value={cmAmount}
          onChange={setCmAmount}
        />
        <Button type="primary" onClick={calculate}>计算</Button>
        
        {result && (
          <Card title="计算结果">
            <Statistic title="每月还款" value={result.total.monthly_payment} />
            <Statistic title="总还款" value={result.total.total_payment} />
            <Statistic title="总利息" value={result.total.total_interest} />
          </Card>
        )}
      </Space>
    </Card>
  )
}
```

### 步骤 6: Admin 配置管理页面

```tsx
// admin-front/src/pages/MortgageConfig.tsx

const MortgageConfig = () => {
  const [configs, setConfigs] = useState([])
  const [editingConfig, setEditingConfig] = useState(null)
  
  const columns = [
    { title: '城市', dataIndex: 'city_name' },
    { title: '公积金最高额度', dataIndex: ['provident_fund', 'max_loan_amount'] },
    { title: '公积金利率', dataIndex: ['provident_fund', 'interest_rate'] },
    { title: '商业贷款利率', dataIndex: ['commercial', 'interest_rate'] },
    { title: '操作', render: (record) => (
      <Space>
        <Button onClick={() => handleEdit(record)}>编辑</Button>
        <Button danger onClick={() => handleDelete(record.id)}>删除</Button>
      </Space>
    )}
  ]
  
  return (
    <Card title="房贷配置管理">
      <Button type="primary" onClick={() => setEditingConfig({})}>添加城市</Button>
      <Table columns={columns} dataSource={configs} />
      
      <Modal visible={!!editingConfig} onOk={handleSave}>
        <Form>
          <Form.Item label="城市名称">
            <Input />
          </Form.Item>
          <Form.Item label="公积金最高额度">
            <InputNumber />
          </Form.Item>
          <Form.Item label="公积金利率">
            <InputNumber step={0.001} />
          </Form.Item>
          <Form.Item label="商业贷款利率">
            <InputNumber step={0.001} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
```

---

## 📊 示例计算

### 案例：北京首套房

**输入：**
- 房价：500万
- 首付：150万（30%）
- 公积金贷款：120万（最高额度）
- 商业贷款：230万
- 公积金利率：3.1%
- 商业利率：4.2%
- 贷款年限：30年
- 还款方式：等额本息

**输出：**

| 项目 | 公积金贷款 | 商业贷款 | 合计 |
|-----|-----------|---------|------|
| 贷款金额 | 120万 | 230万 | 350万 |
| 月还款额 | 5,128元 | 11,241元 | 16,369元 |
| 总还款额 | 184.6万 | 404.7万 | 589.3万 |
| 总利息 | 64.6万 | 174.7万 | 239.3万 |

---

## ✅ 实现检查清单

- [ ] 1. 在 calculator.proto 添加房贷接口
- [ ] 2. 生成 proto 代码 (`make api`)
- [ ] 3. 实现 Service 层
- [ ] 4. 实现 Biz 层（计算算法）
- [ ] 5. 实现 Data 层（配置管理）
- [ ] 6. 插入初始城市配置数据
- [ ] 7. 创建前端计算器页面
- [ ] 8. 创建 Admin 配置页面
- [ ] 9. 测试计算准确性
- [ ] 10. 编写文档

---

**文档版本**: v1.0  
**创建时间**: 2025-10-17  
**状态**: 规划完成，待实施
