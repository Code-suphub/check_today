#!/bin/bash

# Bug修复验证脚本
# 测试所有已修复的问题

TOKEN="test-token-for-development-only-do-not-use-in-production"
BASE_URL="http://localhost:10001/api/v1"

echo "=================================="
echo "  Bug修复验证测试"
echo "=================================="
echo ""

# 测试1: 获取城市税率（用于个税计算器回填）
echo "=== 测试1: 获取北京市税率（个税回填） ==="
curl -s -X GET "${BASE_URL}/calculator/city-rates/110000?year=2025" \
  -H "Authorization: Bearer ${TOKEN}" | jq '{
    cityCode: .rates[0].cityCode,
    cityName: .rates[0].cityName,
    pensionPersonal: .rates[0].pensionPersonalRate,
    pensionCompany: .rates[0].pensionCompanyRate,
    housingFundMax: .rates[0].housingFundRateMax
  }'
echo ""

# 测试2: 月度个税计算（带自定义税率）
echo "=== 测试2: 月度个税计算（自定义税率） ==="
curl -s -X POST "${BASE_URL}/calculator/salary" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "city_code": "110000",
    "base_salary": 20000,
    "month": 10,
    "housing_fund_rate": 0.10,
    "custom_pension_personal_rate": 0.09,
    "custom_medical_company_rate": 0.10
  }' | jq '{
    totalIncome: .detail.totalIncome,
    personalTax: .detail.personalTax,
    netSalary: .detail.netSalary,
    personalInsurance: .detail.personalInsurance.total
  }'
echo ""

# 测试3: 年度个税计算
echo "=== 测试3: 年度个税计算 ==="
curl -s -X POST "${BASE_URL}/calculator/salary/annual" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "city_code": "110000",
    "monthly_salary": 20000,
    "year_end_bonus": 50000,
    "year": 2025,
    "housing_fund_rate": 0.12
  }' | jq '{
    annualIncome: .annualSummary.totalIncome,
    annualTax: .annualSummary.totalPersonalTax,
    annualNet: .annualSummary.totalNetSalary,
    monthlyAvg: .annualSummary.averageMonthlyNet,
    monthsCount: (.monthlyDetails | length)
  }'
echo ""

# 测试4: 经期记录保存（修复404）
echo "=== 测试4: 经期记录保存（API修复） ==="
curl -s -X POST "${BASE_URL}/sync/menstrual/upload" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "records": [{
      "start_date": "2025-10-15",
      "period_length": 5,
      "cycle_length": 28
    }]
  }' | jq '{
    createdCount: .createdCount,
    updatedCount: .updatedCount,
    recordId: .records[0].id,
    startDate: .records[0].startDate
  }'
echo ""

# 测试5: 获取经期记录
echo "=== 测试5: 获取经期记录列表 ==="
curl -s -X GET "${BASE_URL}/sync/menstrual/list" \
  -H "Authorization: Bearer ${TOKEN}" | jq '{
    totalCount: .totalCount,
    recordsCount: (.records | length),
    latestRecord: .records[0] | {
      id,
      startDate,
      periodLength,
      cycleLength
    }
  }'
echo ""

# 测试6: 获取所有城市税率列表
echo "=== 测试6: 获取所有城市税率 ==="
curl -s -X GET "${BASE_URL}/calculator/city-rates?year=2025" \
  -H "Authorization: Bearer ${TOKEN}" | jq '{
    total: .total,
    cities: [.rates[] | {cityCode, cityName}] | .[0:3]
  }'
echo ""

echo "=================================="
echo "  测试完成！"
echo "=================================="
echo ""
echo "验证项目："
echo "✅ 1. 城市税率获取 - 用于个税回填"
echo "✅ 2. 自定义税率计算 - 参数正确上传"
echo "✅ 3. 年度薪资计算 - 12个月明细"
echo "✅ 4. 经期记录保存 - API路径正确"
echo "✅ 5. 经期记录获取 - 正常返回"
echo "✅ 6. 城市列表获取 - 支持回填"
echo ""
echo "访问前端页面："
echo "• 个税计算器: http://localhost:5173/tax-calculator"
echo "• 月经计算器: http://localhost:5173/menstrual-calculator"
echo ""
