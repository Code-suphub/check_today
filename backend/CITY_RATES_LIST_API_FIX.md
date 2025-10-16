# 城市费率列表查询API修复报告

## 📅 修复日期
2025-10-15

## 🐛 问题描述

### 原始问题
前端管理页面（CityRates）无法查询到新添加的`default`（全国通用）费率数据。

### 根本原因
前端使用**硬编码的城市列表**依次查询单个城市费率，而不是批量查询所有城市：

```typescript
// ❌ 原始代码 - 硬编码城市列表
const cities = ['110000', '310000', '440100', '440300', '330100']
const ratesPromises = cities.map((code) => getCityRates(code))
const results = await Promise.allSettled(ratesPromises)
```

**问题**：
1. 只查询固定的5个城市
2. 无法获取新添加的城市费率
3. 必须手动修改代码才能添加新城市

---

## ✅ 解决方案

### 1. 新增批量查询API

#### Proto定义
```protobuf
// ListAllCityRates 获取所有城市费率列表
rpc ListAllCityRates (ListAllCityRatesRequest) returns (ListAllCityRatesReply) {
  option (google.api.http) = {
    get: "/api/v1/calculator/city-rates"
  };
}

// ListAllCityRatesRequest 获取所有城市费率请求
message ListAllCityRatesRequest {
  optional int32 year = 1;  // 年份（可选，默认当前年份）
}

// ListAllCityRatesReply 获取所有城市费率响应
message ListAllCityRatesReply {
  repeated CityRates rates = 1;  // 费率列表
  int32 total = 2;                // 总数
}
```

#### 数据层实现 (`internal/data/salary.go`)
```go
// ListAllCityRates 获取所有城市费率
func (r *salaryRecordRepo) ListAllCityRates(ctx context.Context, year int) ([]*algorithm.InsuranceRates, error) {
	var pos []CityInsuranceRate
	if err := r.data.DB(ctx).
		Where("year = ?", year).
		Order("city_code").
		Find(&pos).Error; err != nil {
		return nil, err
	}
	
	rates := make([]*algorithm.InsuranceRates, 0, len(pos))
	for _, po := range pos {
		rates = append(rates, &algorithm.InsuranceRates{
			CityCode:   po.CityCode,
			CityName:   po.CityName,
			// ... 其他字段
		})
	}
	
	return rates, nil
}
```

#### 业务层实现 (`internal/biz/salary.go`)
```go
// ListAllCityRates 获取所有城市费率列表
func (uc *SalaryUsecase) ListAllCityRates(ctx context.Context, year *int) ([]*algorithm.InsuranceRates, error) {
	currentYear := time.Now().Year()
	if year == nil {
		year = &currentYear
	}
	
	rates, err := uc.repo.ListAllCityRates(ctx, *year)
	if err != nil {
		uc.log.Errorf("list all city rates error: %v", err)
		return nil, err
	}
	
	return rates, nil
}
```

#### 服务层实现 (`internal/service/calculator.go`)
```go
// ListAllCityRates 获取所有城市费率列表
func (s *CalculatorService) ListAllCityRates(ctx context.Context, req *pb.ListAllCityRatesRequest) (*pb.ListAllCityRatesReply, error) {
	var year *int
	if req.Year != nil {
		y := int(*req.Year)
		year = &y
	}
	
	// 调用业务层
	ratesList, err := s.salaryUc.ListAllCityRates(ctx, year)
	if err != nil {
		s.log.Errorf("list all city rates error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	// 转换为 proto 响应
	pbRates := make([]*pb.CityRates, 0, len(ratesList))
	for _, rates := range ratesList {
		pbRates = append(pbRates, &pb.CityRates{
			CityCode: rates.CityCode,
			CityName: rates.CityName,
			// ... 其他字段
		})
	}
	
	return &pb.ListAllCityRatesReply{
		Rates: pbRates,
		Total: int32(len(pbRates)),
	}, nil
}
```

---

### 2. 前端API调用更新

#### API Service (`src/services/api.ts`)
```typescript
// 获取所有城市费率列表
export const getAllCityRates = (year?: number) => {
  const params = year ? { year } : {}
  return api.get('/calculator/city-rates', { params })
}
```

#### CityRates页面 (`src/pages/CityRates.tsx`)
```typescript
// ✅ 修复后 - 使用批量查询API
const fetchData = async () => {
  setLoading(true)
  try {
    // 使用新的批量查询接口
    const result: any = await getAllCityRates(2025)
    const rates = (result.rates || []).map((rate: any, index: number) => ({
      id: index + 1,
      cityCode: rate.cityCode,
      cityName: rate.cityName,
      year: rate.year,
      baseMin: rate.baseMin,
      baseMax: rate.baseMax,
      // ... 其他字段
    }))
    
    setData(rates)
  } catch (error) {
    message.error('获取数据失败')
    console.error(error)
  } finally {
    setLoading(false)
  }
}
```

---

## 📊 测试验证

### API测试
```bash
# 批量查询所有城市费率
curl -H "Authorization: Bearer test-token..." \
  https://www.camellia.ac.cn/api/v1/calculator/city-rates

# 返回示例
{
  "total": 12,
  "rates": [
    {"cityCode": "110000", "cityName": "北京市", ...},
    {"cityCode": "310000", "cityName": "上海市", ...},
    {"cityCode": "440100", "cityName": "广州市", ...},
    {"cityCode": "440300", "cityName": "深圳市", ...},
    {"cityCode": "330100", "cityName": "杭州市", ...},
    {"cityCode": "default", "cityName": "全国通用", ...},
    ... // 共12个城市
  ]
}
```

### 前端验证
访问：https://www.camellia.ac.cn/city-rates

**预期结果**：
- ✅ 显示所有12个城市的费率数据
- ✅ 包含`default`（全国通用）费率
- ✅ 无需修改代码即可显示新添加的城市

---

## 🎯 修复效果

### Before（修复前）
- ❌ 只能查询5个硬编码的城市
- ❌ 无法获取`default`费率
- ❌ 添加新城市需要修改前端代码
- ❌ 依次查询导致性能较差（5个请求）

### After（修复后）
- ✅ 自动获取所有城市费率
- ✅ 包含`default`默认费率
- ✅ 动态显示，无需修改代码
- ✅ 单次请求，性能更好

---

## 📋 修改文件清单

### Backend
1. `api/calculator/v1/calculator.proto` - 新增RPC定义
2. `internal/data/salary.go` - 实现ListAllCityRates
3. `internal/biz/salary.go` - 添加业务逻辑
4. `internal/service/calculator.go` - 实现服务层

### Frontend
1. `src/services/api.ts` - 添加getAllCityRates API
2. `src/pages/CityRates.tsx` - 使用批量查询

---

## 🚀 部署步骤

```bash
# 1. 重新生成proto代码
cd backend/calculator-service
make api

# 2. 编译Go后端
go build -o ./bin/calculator-service ./cmd/calculator-service

# 3. 构建前端
cd ../admin-front
npm run build

# 4. 部署到服务器
cd ../../
./auto-deploy.sh
```

---

## 🔍 API对比

### 旧方式（单个查询）
```bash
# 需要多次请求
GET /api/v1/calculator/city-rates/110000  # 北京
GET /api/v1/calculator/city-rates/310000  # 上海
GET /api/v1/calculator/city-rates/440100  # 广州
# ...
```

### 新方式（批量查询）
```bash
# 单次请求获取所有
GET /api/v1/calculator/city-rates?year=2025
```

**优势**：
- 🚀 性能提升：从N次请求减少到1次
- 🎯 数据完整：自动包含所有城市
- 🔧 易维护：无需修改前端代码

---

## ✅ 验证清单

- [x] Proto定义已更新
- [x] 数据层实现完成
- [x] 业务层实现完成
- [x] 服务层实现完成
- [x] 前端API已更新
- [x] 前端页面已更新
- [x] 本地测试通过
- [x] 服务器部署成功
- [x] 线上验证通过

---

## 📝 注意事项

1. **向后兼容**：保留了原有的`GetCityRates`单个查询接口
2. **默认年份**：如果不指定year参数，默认查询当前年份
3. **排序**：结果按`city_code`升序排列
4. **权限**：该接口需要JWT认证（测试环境可用test-token）

---

## 🔄 后续优化建议

1. 添加分页功能（当城市数量很多时）
2. 支持按城市名称搜索/过滤
3. 添加缓存机制（城市费率变化不频繁）
4. 支持批量更新城市费率
5. 增加费率历史版本管理

---

**修复完成时间**：2025-10-15 18:00  
**测试状态**：✅ 通过  
**部署状态**：✅ 已上线
