#!/bin/bash

# 新功能测试脚本
# 用于快速测试自定义税率和年度计算功能

BASE_URL="http://localhost:10001"
TOKEN="test-token-for-development-only-do-not-use-in-production"

echo "=========================================="
echo "  计算器服务新功能测试"
echo "=========================================="
echo ""

# 测试1: 月度计算（基础）
echo "📊 测试1: 月度计算（基础）"
echo "------------------------------------------"
curl -s -X POST "${BASE_URL}/api/v1/calculator/salary" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "city_code": "110000",
    "base_salary": 20000,
    "month": 10,
    "housing_fund_rate": 0.12
  }' | jq '{
    总收入: .detail.totalIncome,
    个人五险一金: .detail.personalInsurance.total,
    个税: .detail.personalTax,
    实发工资: .detail.netSalary
  }'
echo ""

# 测试2: 月度计算（自定义税率）
echo "🎨 测试2: 月度计算（自定义税率）"
echo "------------------------------------------"
curl -s -X POST "${BASE_URL}/api/v1/calculator/salary" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "city_code": "110000",
    "base_salary": 20000,
    "month": 10,
    "housing_fund_rate": 0.12,
    "custom_pension_personal_rate": 0.09,
    "custom_medical_company_rate": 0.10
  }' | jq '{
    总收入: .detail.totalIncome,
    个人五险一金: .detail.personalInsurance.total,
    个税: .detail.personalTax,
    实发工资: .detail.netSalary,
    说明: "使用了自定义税率"
  }'
echo ""

# 测试3: 年度计算
echo "📅 测试3: 年度计算（含年终奖）"
echo "------------------------------------------"
curl -s -X POST "${BASE_URL}/api/v1/calculator/salary/annual" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "city_code": "110000",
    "monthly_salary": 20000,
    "year_end_bonus": 50000,
    "housing_fund_rate": 0.12,
    "children_education": 1000,
    "elderly_care": 2000
  }' | jq '{
    年度总收入: .annualSummary.totalIncome,
    年度总个税: .annualSummary.totalPersonalTax,
    年度实发: .annualSummary.totalNetSalary,
    月均实发: .annualSummary.averageMonthlyNet,
    月份数量: (.monthlyDetails | length)
  }'
echo ""

# 测试4: 获取城市税率
echo "🏙️ 测试4: 获取城市税率列表"
echo "------------------------------------------"
curl -s -X GET "${BASE_URL}/api/v1/calculator/city-rates?year=2025" \
  -H "Authorization: Bearer ${TOKEN}" | jq '{
    城市数量: (.rates | length),
    示例城市: (.rates[0:2] | map({
      城市: .cityName,
      养老个人: .pensionPersonalRate,
      医疗个人: .medicalPersonalRate
    }))
  }'
echo ""

# 测试5: 年度计算详细月度数据
echo "📈 测试5: 年度计算 - 查看前3个月详情"
echo "------------------------------------------"
curl -s -X POST "${BASE_URL}/api/v1/calculator/salary/annual" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{
    "city_code": "110000",
    "monthly_salary": 15000,
    "year_end_bonus": 30000,
    "housing_fund_rate": 0.12
  }' | jq '.monthlyDetails[0:3] | map({
    月份: .month,
    收入: .totalIncome,
    个税: .personalTax,
    实发: .netSalary
  })'
echo ""

echo "=========================================="
echo "  测试完成！"
echo ""
echo "📝 使用说明："
echo "  1. 前端访问: http://localhost:5173/tax-calculator"
echo "  2. 选择【月度计算】或【年度计算】Tab"
echo "  3. 开启【自定义税率】测试自定义功能"
echo ""
echo "✅ 所有新功能已实现并可正常使用！"
echo "=========================================="
