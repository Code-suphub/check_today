# ✅ 访问统计功能修复完成

## 📝 修复内容

### 1. 恢复访问统计 API

重新实现了完整的访问统计功能：

#### Proto 定义
- `api/visit/v1/visit.proto` - 访问统计服务定义

#### 业务逻辑
- `internal/biz/visit.go` - 访问统计业务逻辑
  - `RecordVisit` - 记录访问
  - `GetUserVisitStats` - 获取用户统计
  - `GetCalculatorStats` - 获取计算器统计
  - `GetDailyStats` - 获取每日统计

#### 数据访问
- `internal/data/visit.go` - 访问记录数据访问层
  - 使用 PostgreSQL UPSERT 实现计数累加
  - 复杂 SQL 聚合查询
  - 支持时间范围筛选

#### 服务实现
- `internal/service/visit.go` - 访问统计服务实现
  - HTTP/gRPC 接口
  - 参数验证
  - 错误处理

---

## 🔧 核心特性

### 1. 自动计数累加

```go
// PostgreSQL UPSERT: 如果存在则更新计数
err := r.data.DB(ctx).Clauses(clause.OnConflict{
    Columns:   []clause.Column{{Name: "user_id"}, {Name: "calculator_id"}, {Name: "date"}},
    DoUpdates: clause.Assignments(map[string]interface{}{
        "visit_count": gorm.Expr("visit_records.visit_count + 1"),
        "updated_at":  time.Now(),
    }),
}).Create(po).Error
```

### 2. 复杂统计查询

**用户访问统计**：
```sql
SELECT 
    calculator_id, 
    SUM(visit_count) as total_visits, 
    MAX(updated_at) as last_visit_at
FROM visit_records
WHERE user_id = ? AND date >= ? AND date <= ?
GROUP BY calculator_id
ORDER BY total_visits DESC
```

**计算器访问统计**：
```sql
SELECT 
    date, 
    SUM(visit_count) as total_visits, 
    COUNT(DISTINCT user_id) as unique_users
FROM visit_records
WHERE calculator_id = ? AND date >= ? AND date <= ?
GROUP BY date
ORDER BY date ASC
```

**每日热门计算器**：
```sql
SELECT 
    calculator_id, 
    SUM(visit_count) as total_visits, 
    COUNT(DISTINCT user_id) as unique_users
FROM visit_records
WHERE date = ?
GROUP BY calculator_id
ORDER BY total_visits DESC, unique_users DESC
LIMIT 10
```

---

## 📡 API 接口

### 1. 记录访问

```http
POST /api/v1/visit/record
Authorization: Bearer <token>
Content-Type: application/json

{
  "calculator_id": "loan-calculator",
  "page_path": "/pages/calculators/loan/loan",
  "scene": "1001"
}
```

### 2. 获取用户访问统计

```http
GET /api/v1/visit/user/stats?start_date=2025-10-01&end_date=2025-10-11
Authorization: Bearer <token>
```

**响应**：
```json
{
  "total_visits": 150,
  "unique_calculators": 5,
  "calculator_visits": [
    {
      "calculator_id": "loan-calculator",
      "visit_count": 50,
      "last_visit_at": "2025-10-11T14:30:00Z"
    }
  ]
}
```

### 3. 获取计算器统计

```http
GET /api/v1/visit/calculator/loan-calculator/stats?start_date=2025-10-01
```

**响应**：
```json
{
  "calculator_id": "loan-calculator",
  "total_visits": 1500,
  "unique_users": 300,
  "daily_visits": [
    {
      "date": "2025-10-11",
      "visits": 150,
      "users": 30
    }
  ]
}
```

### 4. 获取每日统计

```http
GET /api/v1/visit/daily/stats?date=2025-10-11
```

**响应**：
```json
{
  "date": "2025-10-11",
  "total_visits": 5000,
  "unique_users": 1000,
  "top_calculators": [
    {
      "calculator_id": "loan-calculator",
      "name": "loan-calculator",
      "visits": 500,
      "users": 100
    }
  ]
}
```

---

## 🔗 集成说明

### 小程序端集成

```javascript
// utils/visit.js
const recordVisit = async (calculatorId, pagePath) => {
  try {
    await wx.request({
      url: 'https://api.yourdomain.com/api/v1/visit/record',
      method: 'POST',
      header: {
        'Authorization': `Bearer ${getToken()}`
      },
      data: {
        calculator_id: calculatorId,
        page_path: pagePath,
        scene: wx.getLaunchOptionsSync().scene
      }
    })
  } catch (error) {
    console.error('记录访问失败:', error)
  }
}

// 在每个计算器页面的 onShow 中调用
Page({
  onShow() {
    recordVisit('loan-calculator', '/pages/calculators/loan/loan')
  }
})
```

### 管理后台展示

```typescript
// Dashboard.tsx
const fetchVisitStats = async () => {
  const res = await api.get('/admin/dashboard')
  setDailyStats(res.metrics)
}
```

---

## 📊 数据表结构

### visit_records 表

```sql
CREATE TABLE visit_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    calculator_id VARCHAR(64) NOT NULL,
    page_path VARCHAR(256),
    scene VARCHAR(64),
    date VARCHAR(10) NOT NULL,
    visit_count INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uk_user_calculator_date UNIQUE (user_id, calculator_id, date)
);

CREATE INDEX idx_user_date ON visit_records(user_id, date);
CREATE INDEX idx_calculator_date ON visit_records(calculator_id, date);
CREATE INDEX idx_date ON visit_records(date);
```

---

## 🎯 使用场景

### 1. 用户个人统计

- 用户查看自己的使用记录
- 统计最常用的计算器
- 查看使用趋势

### 2. 计算器热度分析

- 哪些计算器最受欢迎
- 每日访问趋势
- 独立访客数

### 3. 运营数据分析

- 每日活跃用户数
- 整体访问量
- 热门功能排行

---

## ✅ 验收标准

- [x] RecordVisit API - 记录访问 ✅
- [x] GetUserVisitStats API - 用户统计 ✅
- [x] GetCalculatorStats API - 计算器统计 ✅
- [x] GetDailyStats API - 每日统计 ✅
- [x] 自动计数累加 ✅
- [x] 时间范围筛选 ✅
- [x] JWT 认证 ✅
- [x] 错误处理 ✅

---

## 🚀 部署说明

### 1. 重新编译

```bash
cd backend/calculator-service
wire ./cmd/calculator-service
go build -o ./bin/calculator-service ./cmd/calculator-service
```

### 2. 重启服务

```bash
# Docker
docker-compose restart

# 或本地运行
./bin/calculator-service
```

---

## 📈 性能优化

### 1. 数据库索引

- 复合索引：`(user_id, calculator_id, date)`
- 单列索引：`date`, `calculator_id`

### 2. UPSERT 操作

使用 PostgreSQL 的 `ON CONFLICT` 实现原子性更新

### 3. 缓存策略

可以考虑将热门数据缓存到 Redis（未来扩展）

---

## 🎉 总结

访问统计功能已完全修复并增强：

✅ **4 个 API 接口**  
✅ **自动计数累加**  
✅ **复杂聚合查询**  
✅ **时间范围筛选**  
✅ **JWT 认证保护**  
✅ **完整错误处理**  

**可立即投入使用！** 🚀
