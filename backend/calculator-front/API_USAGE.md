# 计算器前端 API 使用指南

## 🎉 新增API

### 1. 年度薪资计算
```typescript
import { calculateAnnualSalary } from '../services/api'

// 调用
const response = await calculateAnnualSalary({
  city_code: '110000',
  monthly_salary: 20000,
  year_end_bonus: 50000,
  housing_fund_rate: 0.12,
  children_education: 1000,
  elderly_care: 2000
})

// 响应
{
  monthly_details: [
    {
      base_salary: 20000,
      total_income: 20000,
      personal_insurance: {...},
      company_insurance: {...},
      personal_tax: 590,
      net_salary: 16210,
      month: 1
    },
    // ... 12个月
  ],
  annual_summary: {
    total_income: 290000,
    total_personal_tax: 12500,
    total_net_salary: 234000,
    total_personal_insurance: {...},
    total_company_insurance: {...},
    average_monthly_net: 19500
  }
}
```

### 2. 月度计算（支持自定义税率）
```typescript
import { calculateSalary } from '../services/api'

// 基础调用
const response = await calculateSalary({
  city_code: '110000',
  base_salary: 20000,
  month: 10,
  housing_fund_rate: 0.12
})

// 自定义税率
const response = await calculateSalary({
  city_code: '110000',
  base_salary: 20000,
  month: 10,
  housing_fund_rate: 0.12,
  // 自定义税率
  custom_pension_personal_rate: 0.09,
  custom_pension_company_rate: 0.17,
  custom_medical_personal_rate: 0.025,
  custom_medical_company_rate: 0.10
})
```

## 📝 需要添加到 services/api.ts

```typescript
// 年度薪资计算
export const calculateAnnualSalary = (data: any) => {
  return api.post('/calculator/salary/annual', data)
}
```

## 🎨 前端实现示例

### 年度计算Tab组件
```typescript
const AnnualCalculatorTab = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleCalculate = async (values: any) => {
    setLoading(true)
    try {
      const res = await calculateAnnualSalary({
        city_code: values.cityCode,
        monthly_salary: values.monthlySalary,
        year_end_bonus: values.yearEndBonus,
        housing_fund_rate: values.housingFundRate || 0.12,
        children_education: values.childrenEducation || 0,
        elderly_care: values.elderlyCare || 0,
      })
      setResult(res.data)
      message.success('计算成功')
    } catch (error: any) {
      message.error('计算失败')
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { title: '月份', dataIndex: 'month', key: 'month' },
    { title: '收入', dataIndex: 'totalIncome', key: 'totalIncome', render: (val: number) => `¥${val?.toFixed(2)}` },
    { title: '个税', dataIndex: 'personalTax', key: 'personalTax', render: (val: number) => `¥${val?.toFixed(2)}` },
    { title: '实发', dataIndex: 'netSalary', key: 'netSalary', render: (val: number) => `¥${val?.toFixed(2)}` },
  ]

  return (
    <>
      <Form form={form} onFinish={handleCalculate}>
        <Form.Item label="城市" name="cityCode" rules={[{ required: true }]}>
          <Select>{/* 城市列表 */}</Select>
        </Form.Item>
        
        <Form.Item label="月薪" name="monthlySalary" rules={[{ required: true }]}>
          <InputNumber min={0} prefix="¥" style={{ width: '100%' }} />
        </Form.Item>
        
        <Form.Item label="年终奖" name="yearEndBonus">
          <InputNumber min={0} prefix="¥" style={{ width: '100%' }} />
        </Form.Item>
        
        <Button type="primary" htmlType="submit" loading={loading}>
          计算年度薪资
        </Button>
      </Form>

      {result && (
        <>
          <Card title="年度汇总" style={{ marginTop: 24 }}>
            <Row gutter={16}>
              <Col span={6}>
                <Statistic title="年度总收入" value={result.annualSummary.totalIncome} prefix="¥" />
              </Col>
              <Col span={6}>
                <Statistic title="年度总个税" value={result.annualSummary.totalPersonalTax} prefix="¥" />
              </Col>
              <Col span={6}>
                <Statistic title="年度实发" value={result.annualSummary.totalNetSalary} prefix="¥" />
              </Col>
              <Col span={6}>
                <Statistic title="月均实发" value={result.annualSummary.averageMonthlyNet} prefix="¥" />
              </Col>
            </Row>
          </Card>

          <Card title="月度明细" style={{ marginTop: 24 }}>
            <Table 
              columns={columns} 
              dataSource={result.monthlyDetails} 
              rowKey="month"
              pagination={false}
            />
          </Card>
        </>
      )}
    </>
  )
}
```

### 自定义税率表单
```typescript
const CustomRatesForm = () => {
  const [form] = Form.useForm()
  const [cities, setCities] = useState([])
  
  // 城市选择后自动填充默认税率
  const handleCityChange = async (cityCode: string) => {
    const res = await getAllCityRates(2025)
    const cityRates = res.data.rates.find((r: any) => r.cityCode === cityCode)
    
    if (cityRates) {
      form.setFieldsValue({
        pensionPersonalRate: cityRates.pensionPersonalRate,
        pensionCompanyRate: cityRates.pensionCompanyRate,
        medicalPersonalRate: cityRates.medicalPersonalRate,
        medicalCompanyRate: cityRates.medicalCompanyRate,
        unemploymentPersonalRate: cityRates.unemploymentPersonalRate,
        unemploymentCompanyRate: cityRates.unemploymentCompanyRate,
        injuryCompanyRate: cityRates.injuryCompanyRate,
      })
    }
  }

  return (
    <Form form={form}>
      <Form.Item label="城市" name="cityCode">
        <Select onChange={handleCityChange}>
          {cities.map((city: any) => (
            <Option key={city.cityCode} value={city.cityCode}>
              {city.cityName}
            </Option>
          ))}
        </Select>
      </Form.Item>

      <Divider>社保比例（可编辑）</Divider>
      
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item label="养老保险(个人)" name="pensionPersonalRate">
            <InputNumber min={0} max={1} step={0.01} style={{ width: '100%' }} 
              formatter={value => `${(Number(value) * 100).toFixed(1)}%`}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="养老保险(公司)" name="pensionCompanyRate">
            <InputNumber min={0} max={1} step={0.01} style={{ width: '100%' }} 
              formatter={value => `${(Number(value) * 100).toFixed(1)}%`}
            />
          </Form.Item>
        </Col>
      </Row>

      {/* 其他税率字段... */}
    </Form>
  )
}
```

## 🔗 API端点

### 开发环境
- 月度计算: `POST http://localhost:10001/api/v1/calculator/salary`
- 年度计算: `POST http://localhost:10001/api/v1/calculator/salary/annual`
- 获取城市税率: `GET http://localhost:10001/api/v1/calculator/city-rates?year=2025`

### 生产环境
- 月度计算: `POST https://www.camellia.ac.cn/api/v1/calculator/salary`
- 年度计算: `POST https://www.camellia.ac.cn/api/v1/calculator/salary/annual`
- 获取城市税率: `GET https://www.camellia.ac.cn/api/v1/calculator/city-rates?year=2025`

## ✅ 测试Token
开发环境使用：
```
Authorization: Bearer test-token-for-development-only-do-not-use-in-production
```
