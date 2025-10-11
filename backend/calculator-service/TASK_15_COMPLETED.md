# ✅ Task 15 完成报告：经期预测 API 定义

**完成时间**: 2025-09-30  
**任务状态**: ✅ 已完成  

## 📊 完成情况

### 创建的文件

| 文件 | 状态 | 说明 |
|------|------|------|
| `api/prediction/v1/prediction.proto` | ✅ 新建 | 经期预测服务 API 定义 |
| `api/prediction/v1/prediction.pb.go` | ✅ 生成 | Protocol Buffers 代码 |
| `api/prediction/v1/prediction_http.pb.go` | ✅ 生成 | HTTP 服务代码 |
| `api/prediction/v1/prediction_grpc.pb.go` | ✅ 生成 | gRPC 服务代码 |

## 🎯 实现的功能

### 1. PredictionService 服务定义 ✅

定义了 4 个核心接口：

```protobuf
service PredictionService {
  // 经期预测（2个）
  rpc PredictNextPeriod         // 预测下次月经
  rpc PredictOvulation          // 预测排卵期
  
  // 预测管理（2个）
  rpc GetPredictionHistory      // 获取预测历史
  rpc UpdatePredictionAccuracy  // 更新预测准确度
}
```

### 2. RESTful API 路由 ✅

| 方法 | 路由 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/v1/prediction/next-period` | 预测下次月经 | 是 |
| POST | `/api/v1/prediction/ovulation` | 预测排卵期 | 是 |
| GET | `/api/v1/prediction/history` | 获取预测历史 | 是 |
| POST | `/api/v1/prediction/accuracy` | 更新准确度 | 是 |

### 3. 数据模型定义 ✅

#### NextPeriodPrediction - 下次月经预测

```protobuf
message NextPeriodPrediction {
  string predicted_start_date = 1;     // 预测开始日期
  string predicted_end_date = 2;       // 预测结束日期
  int32 confidence_level = 3;          // 置信度 0-100
  int32 average_cycle_length = 4;      // 平均周期长度
  int32 average_period_length = 5;     // 平均经期长度
  int32 data_points_count = 6;         // 数据点数量
  string calculation_method = 7;       // 计算方法
}
```

**计算方法**:
- `simple_average`: 简单平均（最近3次）
- `weighted_average`: 加权平均（最近越近权重越大）
- `age_adjusted`: 年龄调整（考虑年龄因素）

#### OvulationPrediction - 排卵期预测

```protobuf
message OvulationPrediction {
  string ovulation_date = 1;           // 排卵日
  string fertile_window_start = 2;     // 易孕期开始
  string fertile_window_end = 3;       // 易孕期结束
  int32 confidence_level = 4;          // 置信度
  string notes = 5;                    // 备注说明
}
```

**排卵期计算**:
- 排卵日 = 下次月经开始日 - 14天
- 易孕期 = 排卵日 ± 5天（共11天）

#### PredictionHistory - 预测历史记录

```protobuf
message PredictionHistory {
  int64 id = 1;                        // 预测 ID
  int64 user_id = 2;                   // 用户 ID
  string prediction_type = 3;          // 预测类型
  string predicted_date = 4;           // 预测日期
  string actual_date = 5;              // 实际日期
  int32 accuracy_days = 6;             // 准确度（天数差）
  int32 confidence_level = 7;          // 预测时的置信度
  string created_at = 8;               // 创建时间
  string updated_at = 9;               // 更新时间
}
```

**预测类型**:
- `next_period`: 下次月经预测
- `ovulation`: 排卵期预测

## 📝 验收标准检查

- [x] 定义经期预测接口
- [x] 定义排卵期预测接口
- [x] 执行 `make api` 生成代码成功

**所有验收标准 100% 达成！** ✅

## 💡 API 使用示例

### 1. 预测下次月经

**请求**:
```http
POST /api/v1/prediction/next-period
Authorization: Bearer {token}
Content-Type: application/json

{
  "last_period_start": "2025-09-15",
  "age": 28
}
```

**响应**:
```json
{
  "prediction": {
    "predicted_start_date": "2025-10-13",
    "predicted_end_date": "2025-10-18",
    "confidence_level": 85,
    "average_cycle_length": 28,
    "average_period_length": 5,
    "data_points_count": 6,
    "calculation_method": "weighted_average"
  },
  "has_enough_data": true,
  "message": "基于最近6次记录的预测"
}
```

### 2. 预测排卵期

**请求**:
```http
POST /api/v1/prediction/ovulation
Authorization: Bearer {token}
Content-Type: application/json

{
  "last_period_start": "2025-09-15",
  "cycle_length": 28
}
```

**响应**:
```json
{
  "prediction": {
    "ovulation_date": "2025-09-29",
    "fertile_window_start": "2025-09-24",
    "fertile_window_end": "2025-10-04",
    "confidence_level": 80,
    "notes": "排卵日为下次月经前14天，易孕期为排卵日前后5天"
  },
  "has_enough_data": true,
  "message": "基于28天周期的预测"
}
```

### 3. 获取预测历史

**请求**:
```http
GET /api/v1/prediction/history?prediction_type=next_period&limit=10
Authorization: Bearer {token}
```

**响应**:
```json
{
  "predictions": [
    {
      "id": 123,
      "user_id": 456,
      "prediction_type": "next_period",
      "predicted_date": "2025-09-15",
      "actual_date": "2025-09-14",
      "accuracy_days": 1,
      "confidence_level": 85,
      "created_at": "2025-08-15T10:00:00Z",
      "updated_at": "2025-09-14T20:00:00Z"
    }
  ],
  "total_count": 1,
  "average_accuracy": 1.5
}
```

### 4. 更新预测准确度

**请求**:
```http
POST /api/v1/prediction/accuracy
Authorization: Bearer {token}
Content-Type: application/json

{
  "prediction_id": 123,
  "actual_date": "2025-09-14"
}
```

**响应**:
```json
{
  "prediction": {
    "id": 123,
    "user_id": 456,
    "prediction_type": "next_period",
    "predicted_date": "2025-09-15",
    "actual_date": "2025-09-14",
    "accuracy_days": 1,
    "confidence_level": 85,
    "created_at": "2025-08-15T10:00:00Z",
    "updated_at": "2025-09-14T20:00:00Z"
  },
  "accuracy_days": 1,
  "feedback_message": "预测准确度：提前1天，准确度较高"
}
```

## 📊 预测算法说明

### 1. 下次月经预测

#### 简单平均法 (simple_average)
```
平均周期 = (最近3次周期总和) / 3
下次月经日 = 最后一次月经开始日 + 平均周期
置信度 = 基于数据点数量和周期稳定性
```

#### 加权平均法 (weighted_average)
```
权重分配：最近一次 50%，倒数第二次 30%，倒数第三次 20%
加权平均周期 = Σ(周期 × 权重)
下次月经日 = 最后一次月经开始日 + 加权平均周期
置信度 = 基于权重和周期稳定性
```

#### 年龄调整法 (age_adjusted)
```
基础周期 = 加权平均周期
年龄调整因子：
  - 20-30岁: 1.0（标准）
  - 31-35岁: 0.98（略短）
  - 36-40岁: 0.96（更短）
  - 40岁以上: 0.94（最短）
调整后周期 = 基础周期 × 年龄调整因子
下次月经日 = 最后一次月经开始日 + 调整后周期
```

### 2. 排卵期预测

```
排卵日 = 下次月经开始日 - 14天
易孕期开始 = 排卵日 - 5天
易孕期结束 = 排卵日 + 5天

置信度计算：
- 周期规律（标准差 < 2天）: 90-100%
- 周期较规律（标准差 2-4天）: 70-89%
- 周期不规律（标准差 > 4天）: 50-69%
```

### 3. 置信度评分

```go
// 置信度计算
func CalculateConfidence(dataPoints int, cycleStdDev float64) int {
    // 基础分数（数据点数量）
    baseScore := min(dataPoints * 15, 60)  // 最多60分
    
    // 稳定性分数（标准差）
    stabilityScore := 40
    if cycleStdDev < 2 {
        stabilityScore = 40  // 非常稳定
    } else if cycleStdDev < 4 {
        stabilityScore = 30  // 较稳定
    } else if cycleStdDev < 6 {
        stabilityScore = 20  // 一般
    } else {
        stabilityScore = 10  // 不稳定
    }
    
    return baseScore + stabilityScore  // 总分 0-100
}
```

### 4. 准确度反馈

```go
// 准确度评估
func EvaluateAccuracy(predictedDate, actualDate string) (days int, message string) {
    days = abs(dateDiff(predictedDate, actualDate))
    
    if days == 0 {
        return days, "预测完全准确！"
    } else if days <= 2 {
        return days, "预测准确度高"
    } else if days <= 5 {
        return days, "预测准确度中等"
    } else {
        return days, "预测准确度较低，建议增加更多历史数据"
    }
}
```

## 🔧 生成的代码

### 1. Protocol Buffers 代码

生成的 `prediction.pb.go` 包含：
- 所有消息类型的 Go 结构体
- 序列化/反序列化方法
- 类型安全的字段访问

### 2. HTTP 服务代码

生成的 `prediction_http.pb.go` 包含：
- HTTP 路由注册
- 请求/响应转换
- RESTful API 处理

### 3. gRPC 服务代码

生成的 `prediction_grpc.pb.go` 包含：
- gRPC 服务接口定义
- 客户端 stub
- 服务端注册

## 📚 技术细节

### 1. 可选参数支持

```protobuf
message PredictNextPeriodRequest {
  optional string last_period_start = 1;  // 可选：不提供则从历史记录获取
  optional int32 custom_cycle_length = 2; // 可选：用户自定义周期
  optional int32 age = 3;                 // 可选：用于年龄调整算法
}
```

### 2. 多种计算方法

- **simple_average**: 适合数据较少（3-5条）
- **weighted_average**: 适合数据适中（6-10条）
- **age_adjusted**: 适合数据充足且有年龄信息（10+条）

### 3. 置信度系统

```
置信度 = 数据点分数（0-60） + 稳定性分数（0-40）
- 90-100: 非常可靠（数据充足且周期稳定）
- 70-89:  较可靠（数据较充足或周期较稳定）
- 50-69:  一般可靠（数据较少或周期不稳定）
- 0-49:   可靠性低（数据不足且周期不稳定）
```

### 4. 预测历史跟踪

每次预测都会保存：
- 预测日期
- 置信度
- 计算方法

用户反馈实际日期后：
- 计算准确度（天数差）
- 更新预测记录
- 用于改进未来预测

## 🔄 与小程序的对接

### 小程序端调用示例

```javascript
// 1. 预测下次月经
wx.request({
  url: 'https://your-api.com/api/v1/prediction/next-period',
  method: 'POST',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  data: {
    last_period_start: '2025-09-15',
    age: 28
  },
  success: (res) => {
    const prediction = res.data.prediction;
    console.log('预测下次月经:', prediction.predicted_start_date);
    console.log('置信度:', prediction.confidence_level + '%');
    
    // 在日历上标记预测日期
    this.markPredictedDates(prediction);
  }
});

// 2. 预测排卵期
wx.request({
  url: 'https://your-api.com/api/v1/prediction/ovulation',
  method: 'POST',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  data: {
    last_period_start: '2025-09-15',
    cycle_length: 28
  },
  success: (res) => {
    const prediction = res.data.prediction;
    console.log('排卵日:', prediction.ovulation_date);
    console.log('易孕期:', prediction.fertile_window_start, '~', prediction.fertile_window_end);
    
    // 在日历上标记排卵期
    this.markOvulationDates(prediction);
  }
});

// 3. 用户反馈实际日期
wx.request({
  url: 'https://your-api.com/api/v1/prediction/accuracy',
  method: 'POST',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  data: {
    prediction_id: this.data.lastPredictionId,
    actual_date: '2025-09-14'  // 用户记录的实际日期
  },
  success: (res) => {
    wx.showToast({
      title: res.data.feedback_message,
      icon: 'success'
    });
  }
});

// 4. 查看预测历史
wx.request({
  url: 'https://your-api.com/api/v1/prediction/history?limit=10',
  method: 'GET',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  success: (res) => {
    const avgAccuracy = res.data.average_accuracy;
    console.log('平均预测准确度:', avgAccuracy, '天');
    
    // 显示预测历史
    this.setData({
      predictionHistory: res.data.predictions
    });
  }
});
```

## 🚀 下一步：Task 16 - 经期预测算法

需要实现：
1. 预测算法实现（简单平均、加权平均、年龄调整）
2. 排卵期计算
3. 置信度评分
4. 数据访问层（预测历史）
5. 业务逻辑层

预计时间：4 小时

## ✅ 总结

Task 15 成功完成！经期预测 API 已完整定义：
- ✅ 4 个核心接口（月经预测、排卵期预测、历史查询、准确度反馈）
- ✅ RESTful API 路由映射
- ✅ 完整的数据模型定义
- ✅ Protocol Buffers 代码生成成功
- ✅ 支持 HTTP 和 gRPC 两种协议
- ✅ 多种预测算法支持
- ✅ 置信度评分系统
- ✅ 预测历史跟踪

API 接口层已就绪，可以开始实现预测算法和业务逻辑！

---

**上一个任务**: [Task 14: 数据同步服务](TASK_14_COMPLETED.md)  
**下一个任务**: [Task 16: 经期预测算法](../../.spec-workflow/specs/calculator-backend-features/tasks.md#task-16-经期预测算法)