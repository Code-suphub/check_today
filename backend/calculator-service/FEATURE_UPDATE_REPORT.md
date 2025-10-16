# 计算器服务功能更新报告

## 📅 更新日期
2025-10-15

## ✨ 功能更新概览

本次更新为计算器服务添加了三个重要功能，提升了薪资计算的准确性和灵活性。

---

## 🎯 更新内容

### 1. ✅ 添加专项附加扣除支持

#### 更新说明
在薪资计算API中增加了个人所得税专项附加扣除功能，支持以下六大扣除项：

- **子女教育**：每月1000元/人
- **继续教育**：每月400元或3600元/年
- **大病医疗**：年度汇算，最高80000元
- **住房贷款利息**：每月1000元
- **住房租金**：每月800-1500元（根据城市）
- **赡养老人**：每月2000元或3000元（独生子女/非独生子女）

#### 技术实现
1. **Proto定义更新** (`api/calculator/v1/calculator.proto`)
   - `CalculateSalaryRequest` 新增6个专项附加扣除字段
   - `SalaryDetail` 新增 `total_special_deduction` 字段显示扣除总额

2. **算法层更新** (`internal/pkg/algorithm/salary_calculator.go`)
   - `CalculateInput` 增加专项附加扣除字段
   - `CalculateOutput` 增加 `TotalSpecialDeduction` 字段
   - 计算逻辑：应纳税所得额 = 月收入 - 五险一金 - 5000元 - 专项附加扣除

3. **服务层更新** (`internal/service/calculator.go`)
   - 请求参数转换：将proto请求中的专项附加扣除转换为算法输入
   - 响应转换：将计算结果中的专项附加扣除总额转换为proto响应

#### API使用示例
```http
POST /api/v1/calculator/salary
Content-Type: application/json
Authorization: Bearer {token}

{
  "city_code": "110000",
  "base_salary": 15000,
  "month": 10,
  "housing_fund_rate": 0.12,
  "children_education": 1000,     // 子女教育
  "housing_loan_interest": 1000,  // 房贷利息
  "elderly_care": 2000            // 赡养老人
}
```

---

### 2. ✅ 年度计算API集成

#### 更新说明
已完整实现年度计算相关的所有API接口（此前已实现，本次确认集成完毕）：

#### 已实现接口
1. **GetYearSummary** - 获取年度薪资汇总
   - 路径：`GET /api/v1/calculator/salary/year-summary?year={year}`
   - 功能：汇总年度收入、五险一金、个税、实发工资
   - 返回：年度总计 + 月度明细

2. **GetMultiYearComparison** - 多年度对比
   - 路径：`GET /api/v1/calculator/salary/multi-year-comparison?years=2023,2024,2025`
   - 功能：对比多个年度的收入、税额、净收入等
   - 返回：各年度对比数据 + 平均月收入

3. **GetInsuranceBreakdown** - 五险一金明细统计
   - 路径：`GET /api/v1/calculator/salary/insurance-breakdown?year={year}&month={month}`
   - 功能：统计五险一金各项明细
   - 返回：个人和企业各项五险一金的详细数据

4. **ExportYearData** - 导出年度数据（Excel）
   - 路径：`GET /api/v1/calculator/salary/export/{year}?format=excel`
   - 功能：导出年度薪资数据为Excel文件
   - 返回：下载链接和文件信息

#### API使用示例
```bash
# 获取2025年度汇总
curl -H "Authorization: Bearer {token}" \
  https://www.camellia.ac.cn/api/v1/calculator/salary/year-summary?year=2025

# 对比多个年度
curl -H "Authorization: Bearer {token}" \
  "https://www.camellia.ac.cn/api/v1/calculator/salary/multi-year-comparison?years=2023,2024,2025"
```

---

### 3. ✅ 添加默认城市费率支持

#### 更新说明
为提升系统容错性和用户体验，当查询的城市费率不存在时，自动返回全国通用的默认费率。

#### 技术实现
1. **数据层更新** (`internal/data/salary.go`)
   - `GetCityRates` 方法增加fallback逻辑
   - 当 `city_code` 找不到时，自动查询 `city_code='default'` 的费率
   - 确保所有城市都能获得合理的费率参考值

2. **默认费率数据** (`scripts/insert_default_rates.sql`)
   - 城市代码：`default`
   - 城市名称：`全国通用`
   - 缴费基数：3000-30000元
   - 费率标准：
     - 养老：个人8% + 企业16%
     - 医疗：个人2% + 企业8%
     - 失业：个人0.5% + 企业0.5%
     - 工伤：企业0.5%
     - 公积金：5%-12%

#### 使用场景
```http
# 查询不存在的城市，将自动返回默认费率
GET /api/v1/calculator/city-rates/999999?year=2025
→ 返回 city_code='default' 的费率

# 也可以直接查询默认费率
GET /api/v1/calculator/city-rates/default?year=2025
```

---

## 🚀 部署说明

### 本地开发
```bash
cd backend/calculator-service

# 重新生成proto代码
make api

# 编译
go build -o ./bin/calculator-service ./cmd/calculator-service

# 运行
./bin/calculator-service -conf ./configs
```

### 生产部署
```bash
# 1. 插入默认费率（首次部署）
PGPASSWORD='Calculator@2025!' psql -h 47.97.77.163 -U calculator_user -d calculator_db \
  < backend/calculator-service/scripts/insert_default_rates.sql

# 2. 重新构建并部署
cd /opt/calculator-service
./server-deploy.sh
```

---

## 📊 数据库变更

### 新增数据
```sql
-- city_insurance_rates 表新增一条默认费率记录
INSERT INTO city_insurance_rates VALUES (
    'default', '全国通用', 2025, 3000.00, 30000.00,
    0.0800, 0.1600, 0.0200, 0.0800, 0.0050, 0.0050, 0.0050,
    0.0500, 0.1200
);
```

无需修改表结构。

---

## ✅ 测试验证

### 测试专项附加扣除
```bash
curl -X POST https://www.camellia.ac.cn/api/v1/calculator/salary \
  -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  -H "Content-Type: application/json" \
  -d '{
    "city_code": "110000",
    "base_salary": 20000,
    "month": 10,
    "housing_fund_rate": 0.12,
    "children_education": 2000,
    "housing_rent": 1500,
    "elderly_care": 2000
  }'
```

### 测试默认费率
```bash
# 测试不存在的城市
curl -H "Authorization: Bearer test-token..." \
  https://www.camellia.ac.cn/api/v1/calculator/city-rates/unknown_city?year=2025
# 应返回默认费率

# 直接获取默认费率
curl -H "Authorization: Bearer test-token..." \
  https://www.camellia.ac.cn/api/v1/calculator/city-rates/default?year=2025
```

### 测试年度汇总
```bash
curl -H "Authorization: Bearer test-token..." \
  https://www.camellia.ac.cn/api/v1/calculator/salary/year-summary?year=2025
```

---

## 📝 注意事项

1. **专项附加扣除限额**
   - 子女教育：每个子女1000元/月
   - 大病医疗：年度汇算，扣除限额80000元
   - 住房贷款利息与住房租金不能同时扣除

2. **默认费率使用**
   - 默认费率为全国通用参考值
   - 实际使用时建议配置具体城市的实际费率
   - 默认费率可通过管理后台修改

3. **年度计算**
   - 所有年度计算API需要认证
   - 导出功能生成的文件有效期为24小时
   - 多年度对比最多支持5个年份

---

## 🔄 下一步计划

1. 管理后台增加专项附加扣除配置界面
2. 支持专项附加扣除的历史记录管理
3. 优化年度汇总报表的展示效果
4. 增加更多城市的费率数据

---

## 👥 开发团队
- 算法实现：薪资计算算法优化
- API开发：proto定义和服务实现
- 数据库：默认费率数据设计

---

## 📞 技术支持
如有问题，请联系开发团队或提交Issue。

**更新时间**：2025-10-15 17:45
