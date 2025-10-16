# API 快速使用指南

## 🚀 新功能速览

### 1. 专项附加扣除计算

```bash
# 计算薪资（含专项附加扣除）
curl -X POST https://www.camellia.ac.cn/api/v1/calculator/salary \
  -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  -H "Content-Type: application/json" \
  -d '{
    "city_code": "110000",
    "base_salary": 15000,
    "month": 10,
    "housing_fund_rate": 0.12,
    "children_education": 1000,      # 子女教育
    "continuing_education": 400,     # 继续教育
    "housing_loan_interest": 1000,   # 房贷利息
    "elderly_care": 2000             # 赡养老人
  }'

# 返回示例
{
  "detail": {
    "base_salary": 15000,
    "total_income": 15000,
    "personal_insurance": {...},
    "taxable_income": 5200,           # 已扣除专项附加扣除
    "personal_tax": 156,              # 个税降低
    "net_salary": 13344,
    "total_special_deduction": 4400  # 专项附加扣除总额
  }
}
```

### 2. 年度计算API

```bash
# 获取年度汇总
curl https://www.camellia.ac.cn/api/v1/calculator/salary/year-summary?year=2025 \
  -H "Authorization: Bearer test-token..."

# 多年度对比
curl "https://www.camellia.ac.cn/api/v1/calculator/salary/multi-year-comparison?years=2023,2024,2025" \
  -H "Authorization: Bearer test-token..."

# 五险一金明细
curl "https://www.camellia.ac.cn/api/v1/calculator/salary/insurance-breakdown?year=2025&month=10" \
  -H "Authorization: Bearer test-token..."

# 导出Excel
curl "https://www.camellia.ac.cn/api/v1/calculator/salary/export/2025?format=excel" \
  -H "Authorization: Bearer test-token..."
```

### 3. 默认费率（容错）

```bash
# 查询不存在的城市 → 自动返回默认费率
curl https://www.camellia.ac.cn/api/v1/calculator/city-rates/unknown?year=2025 \
  -H "Authorization: Bearer test-token..."

# 直接获取默认费率
curl https://www.camellia.ac.cn/api/v1/calculator/city-rates/default?year=2025 \
  -H "Authorization: Bearer test-token..."
```

## 📋 专项附加扣除标准

| 项目 | 标准 | 说明 |
|------|------|------|
| 子女教育 | 1000元/月/人 | 学前教育到博士 |
| 继续教育 | 400元/月 或 3600元/年 | 学历/职业资格 |
| 大病医疗 | 最高80000元/年 | 年度汇算清缴 |
| 住房贷款利息 | 1000元/月 | 首套住房 |
| 住房租金 | 800-1500元/月 | 根据城市级别 |
| 赡养老人 | 2000-3000元/月 | 独生/非独生子女 |

## ⚠️ 注意事项

1. **测试Token**：生产环境请使用真实JWT token
2. **HTTPS**：所有API都通过HTTPS访问
3. **互斥规则**：住房贷款利息和住房租金不能同时扣除
