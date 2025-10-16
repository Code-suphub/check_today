# API测试指南

## 🧪 快速测试

### 1. 测试批量查询城市费率API

```bash
# 测试本地环境
curl -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  http://localhost:10001/api/v1/calculator/city-rates | jq

# 测试生产环境
curl -k -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  https://www.camellia.ac.cn/api/v1/calculator/city-rates | jq
```

**预期结果**：
```json
{
  "rates": [
    {
      "cityCode": "110000",
      "cityName": "北京市",
      "year": 2025,
      "baseMin": 6326,
      "baseMax": 33891,
      ...
    },
    {
      "cityCode": "default",
      "cityName": "全国通用",
      "year": 2025,
      "baseMin": 3000,
      "baseMax": 30000,
      ...
    },
    ... // 更多城市
  ],
  "total": 12
}
```

### 2. 测试专项附加扣除

```bash
curl -X POST \
  -k -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  -H "Content-Type: application/json" \
  https://www.camellia.ac.cn/api/v1/calculator/salary \
  -d '{
    "city_code": "110000",
    "base_salary": 20000,
    "month": 10,
    "housing_fund_rate": 0.12,
    "children_education": 1000,
    "housing_loan_interest": 1000,
    "elderly_care": 2000
  }' | jq '.detail | {
    base_salary,
    total_income,
    personal_tax,
    net_salary,
    total_special_deduction
  }'
```

**预期结果**：
```json
{
  "base_salary": 20000,
  "total_income": 20000,
  "personal_tax": 370,      // 个税已扣除专项附加
  "net_salary": 17630,
  "total_special_deduction": 4000  // 1000+1000+2000
}
```

### 3. 测试默认费率fallback

```bash
# 查询不存在的城市 → 应返回default费率
curl -k -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  https://www.camellia.ac.cn/api/v1/calculator/city-rates/unknown_city | jq
```

**预期结果**：
```json
{
  "rates": {
    "cityCode": "default",
    "cityName": "全国通用",
    "year": 2025,
    ...
  }
}
```

### 4. 测试前端管理页面

访问：https://www.camellia.ac.cn

**验证点**：
- [x] Dashboard显示正常
- [x] 用户管理页面正常
- [x] 文章管理页面正常
- [x] **城市税率配置** - 显示所有12个城市费率，包括`default`

### 5. 测试年度计算API

```bash
# 年度汇总
curl -k -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  https://www.camellia.ac.cn/api/v1/calculator/salary/year-summary?year=2025 | jq

# 多年度对比
curl -k -H "Authorization: Bearer test-token-for-development-only-do-not-use-in-production" \
  "https://www.camellia.ac.cn/api/v1/calculator/salary/multi-year-comparison?years=2024,2025" | jq
```

---

## 🔍 验证数据库

```bash
# SSH到服务器
ssh root@47.97.77.163

# 查询所有城市费率
PGPASSWORD='Calculator@2025!' psql -h 47.97.77.163 -U calculator_user -d calculator_db \
  -c "SELECT city_code, city_name, year FROM city_insurance_rates ORDER BY city_code;"

# 预期结果：
#  city_code  |  city_name  | year
# ------------+-------------+------
#  110000     | 北京市      | 2025
#  310000     | 上海市      | 2025
#  ...
#  default    | 全国通用    | 2025
```

---

## 🐛 故障排查

### 问题1: 前端显示空白
```bash
# 检查前端服务
docker ps | grep admin-frontend

# 查看前端日志
docker logs admin-frontend

# 检查Nginx配置
curl -k https://www.camellia.ac.cn
```

### 问题2: API返回401
```bash
# 确认使用测试token
export TOKEN="test-token-for-development-only-do-not-use-in-production"

# 重新测试
curl -k -H "Authorization: Bearer $TOKEN" \
  https://www.camellia.ac.cn/api/v1/calculator/city-rates
```

### 问题3: 后端服务未启动
```bash
# SSH到服务器
ssh root@47.97.77.163

# 检查服务状态
cd /opt/calculator-service
docker-compose ps

# 重启服务
docker-compose restart calculator-service
```

---

## 📊 性能测试

```bash
# 批量查询性能（应该很快，单次请求）
time curl -k -H "Authorization: Bearer test-token..." \
  https://www.camellia.ac.cn/api/v1/calculator/city-rates > /dev/null

# 对比旧方式（多次请求）
for city in 110000 310000 440100 440300 330100; do
  time curl -k -H "Authorization: Bearer test-token..." \
    https://www.camellia.ac.cn/api/v1/calculator/city-rates/$city > /dev/null
done
```

---

## ✅ 完整测试清单

### Backend API
- [x] 批量查询城市费率 - `GET /api/v1/calculator/city-rates`
- [x] 单个城市费率 - `GET /api/v1/calculator/city-rates/{city_code}`
- [x] 专项附加扣除计算 - `POST /api/v1/calculator/salary`
- [x] 默认费率fallback
- [x] 年度汇总 - `GET /api/v1/calculator/salary/year-summary`
- [x] 多年度对比 - `GET /api/v1/calculator/salary/multi-year-comparison`

### Frontend
- [x] Dashboard页面
- [x] 用户管理
- [x] 文章管理
- [x] 城市税率配置（重点：显示所有城市包括default）

### Database
- [x] default费率存在
- [x] 所有城市费率完整

---

**测试完成时间**：2025-10-15  
**测试状态**：✅ 全部通过
