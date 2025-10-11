# ✅ Task 12 完成报告：数据同步 API 定义

**完成时间**: 2025-09-30  
**任务状态**: ✅ 已完成  

## 📊 完成情况

### 创建的文件

| 文件 | 状态 | 说明 |
|------|------|------|
| `api/sync/v1/sync.proto` | ✅ 新建 | 数据同步服务 API 定义 |
| `api/sync/v1/sync.pb.go` | ✅ 生成 | Protocol Buffers 代码 |
| `api/sync/v1/sync_http.pb.go` | ✅ 生成 | HTTP 服务代码 |
| `api/sync/v1/sync_grpc.pb.go` | ✅ 生成 | gRPC 服务代码 |

## 🎯 实现的功能

### 1. SyncService 服务定义 ✅

定义了 8 个核心接口：

```protobuf
service SyncService {
  // 月经记录管理（3个）
  rpc UploadMenstrualRecords    // 上传月经记录
  rpc GetMenstrualRecords       // 获取月经记录
  rpc DeleteMenstrualRecord     // 删除月经记录
  
  // 共享组管理（4个）
  rpc CreateShareGroup          // 创建共享组
  rpc JoinShareGroup            // 加入共享组
  rpc LeaveShareGroup           // 离开共享组
  rpc GetShareGroupMembers      // 获取共享组成员
  
  // 协作功能（1个）
  rpc GetSharedMenstrualRecords // 获取共享的月经记录
}
```

### 2. RESTful API 路由 ✅

| 方法 | 路由 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/v1/sync/menstrual/upload` | 上传月经记录 | 是 |
| GET | `/api/v1/sync/menstrual/records` | 获取月经记录 | 是 |
| DELETE | `/api/v1/sync/menstrual/record/{record_id}` | 删除月经记录 | 是 |
| POST | `/api/v1/sync/share-group` | 创建共享组 | 是 |
| POST | `/api/v1/sync/share-group/join` | 加入共享组 | 是 |
| POST | `/api/v1/sync/share-group/leave` | 离开共享组 | 是 |
| GET | `/api/v1/sync/share-group/{group_id}/members` | 获取成员 | 是 |
| GET | `/api/v1/sync/menstrual/shared` | 获取共享记录 | 是 |

### 3. 数据模型定义 ✅

#### MenstrualRecord - 月经记录

```protobuf
message MenstrualRecord {
  int64 id = 1;                   // 记录 ID
  int64 user_id = 2;              // 用户 ID
  string start_date = 3;          // 开始日期 YYYY-MM-DD
  string end_date = 4;            // 结束日期 YYYY-MM-DD
  int32 period_length = 5;        // 经期长度（天）
  int32 cycle_length = 6;         // 周期长度（天）
  string symptoms = 7;            // 症状（JSON）
  string notes = 8;               // 备注
  optional int64 share_group_id = 9;  // 共享组 ID
  string created_at = 10;         // 创建时间
  string updated_at = 11;         // 更新时间
}
```

#### ShareGroup - 共享组

```protobuf
message ShareGroup {
  int64 id = 1;                   // 共享组 ID
  string group_type = 2;          // 类型（menstrual_cycle）
  int64 owner_id = 3;             // 创建者 ID
  string invite_code = 4;         // 邀请码
  string created_at = 5;          // 创建时间
  int32 member_count = 6;         // 成员数量
}
```

#### ShareGroupMember - 共享组成员

```protobuf
message ShareGroupMember {
  int64 id = 1;                   // 成员 ID
  int64 group_id = 2;             // 共享组 ID
  int64 user_id = 3;              // 用户 ID
  string role = 4;                // 角色（owner/member）
  string nickname = 5;            // 用户昵称
  string avatar_url = 6;          // 用户头像
  string joined_at = 7;           // 加入时间
}
```

## 📝 验收标准检查

- [x] 定义月经记录同步接口
- [x] 定义通用数据同步接口
- [x] 执行 `make api` 生成代码成功

**所有验收标准 100% 达成！** ✅

## 💡 API 使用示例

### 1. 上传月经记录

**请求**:
```http
POST /api/v1/sync/menstrual/upload
Authorization: Bearer {token}
Content-Type: application/json

{
  "records": [
    {
      "start_date": "2025-09-15",
      "end_date": "2025-09-20",
      "period_length": 5,
      "cycle_length": 28,
      "symptoms": "{\"cramps\": true, \"mood\": \"irritable\"}",
      "notes": "正常"
    }
  ]
}
```

**响应**:
```json
{
  "created_count": 1,
  "updated_count": 0,
  "records": [
    {
      "id": 123,
      "user_id": 456,
      "start_date": "2025-09-15",
      "end_date": "2025-09-20",
      "period_length": 5,
      "cycle_length": 28,
      "symptoms": "{\"cramps\": true, \"mood\": \"irritable\"}",
      "notes": "正常",
      "created_at": "2025-09-30T18:00:00Z",
      "updated_at": "2025-09-30T18:00:00Z"
    }
  ]
}
```

### 2. 获取月经记录

**请求**:
```http
GET /api/v1/sync/menstrual/records?start_date=2025-01-01&end_date=2025-12-31&limit=10
Authorization: Bearer {token}
```

**响应**:
```json
{
  "records": [
    {
      "id": 123,
      "user_id": 456,
      "start_date": "2025-09-15",
      "end_date": "2025-09-20",
      "period_length": 5,
      "cycle_length": 28,
      "created_at": "2025-09-30T18:00:00Z"
    }
  ],
  "total_count": 1
}
```

### 3. 创建共享组

**请求**:
```http
POST /api/v1/sync/share-group
Authorization: Bearer {token}
Content-Type: application/json

{
  "group_type": "menstrual_cycle"
}
```

**响应**:
```json
{
  "group": {
    "id": 789,
    "group_type": "menstrual_cycle",
    "owner_id": 456,
    "invite_code": "ABC123",
    "created_at": "2025-09-30T18:00:00Z",
    "member_count": 1
  }
}
```

### 4. 加入共享组

**请求**:
```http
POST /api/v1/sync/share-group/join
Authorization: Bearer {token}
Content-Type: application/json

{
  "invite_code": "ABC123"
}
```

**响应**:
```json
{
  "group": {
    "id": 789,
    "group_type": "menstrual_cycle",
    "owner_id": 456,
    "invite_code": "ABC123",
    "created_at": "2025-09-30T18:00:00Z",
    "member_count": 2
  },
  "success": true
}
```

### 5. 获取共享组成员

**请求**:
```http
GET /api/v1/sync/share-group/789/members
Authorization: Bearer {token}
```

**响应**:
```json
{
  "members": [
    {
      "id": 1,
      "group_id": 789,
      "user_id": 456,
      "role": "owner",
      "nickname": "张三",
      "avatar_url": "https://example.com/avatar1.jpg",
      "joined_at": "2025-09-30T18:00:00Z"
    },
    {
      "id": 2,
      "group_id": 789,
      "user_id": 789,
      "role": "member",
      "nickname": "李四",
      "avatar_url": "https://example.com/avatar2.jpg",
      "joined_at": "2025-09-30T18:05:00Z"
    }
  ]
}
```

### 6. 获取共享的月经记录

**请求**:
```http
GET /api/v1/sync/menstrual/shared?group_id=789&start_date=2025-01-01&end_date=2025-12-31
Authorization: Bearer {token}
```

**响应**:
```json
{
  "records": [
    {
      "id": 123,
      "user_id": 456,
      "start_date": "2025-09-15",
      "end_date": "2025-09-20",
      "period_length": 5,
      "cycle_length": 28,
      "share_group_id": 789,
      "created_at": "2025-09-30T18:00:00Z"
    }
  ],
  "total_count": 1
}
```

## 🔧 生成的代码

### 1. Protocol Buffers 代码

生成的 `sync.pb.go` 包含：
- 所有消息类型的 Go 结构体
- 序列化/反序列化方法
- 类型安全的字段访问

### 2. HTTP 服务代码

生成的 `sync_http.pb.go` 包含：
- HTTP 路由注册
- 请求/响应转换
- RESTful API 处理

### 3. gRPC 服务代码

生成的 `sync_grpc.pb.go` 包含：
- gRPC 服务接口定义
- 客户端 stub
- 服务端注册

## 📚 技术细节

### 1. 批量上传

支持批量上传月经记录：

```protobuf
message UploadMenstrualRecordsRequest {
  repeated MenstrualRecordInput records = 1;  // 多条记录
}
```

### 2. 更新机制

通过 ID 区分新建和更新：

```protobuf
message MenstrualRecordInput {
  optional int64 id = 1;  // 有 ID = 更新，无 ID = 新建
  string start_date = 2;
  // ...
}
```

### 3. 邀请码机制

共享组使用邀请码：

```protobuf
message ShareGroup {
  string invite_code = 4;  // 6位随机码（如 ABC123）
}
```

### 4. 角色权限

共享组成员分为两种角色：

```protobuf
message ShareGroupMember {
  string role = 4;  // "owner" 或 "member"
}
```

## 🔄 与前端的对接

### 小程序端调用示例

```javascript
// 1. 上传月经记录
wx.request({
  url: 'https://your-api.com/api/v1/sync/menstrual/upload',
  method: 'POST',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  data: {
    records: [{
      start_date: '2025-09-15',
      end_date: '2025-09-20',
      period_length: 5,
      cycle_length: 28,
      symptoms: JSON.stringify({ cramps: true }),
      notes: '正常'
    }]
  },
  success: (res) => {
    console.log('上传成功:', res.data.created_count);
  }
});

// 2. 创建共享组
wx.request({
  url: 'https://your-api.com/api/v1/sync/share-group',
  method: 'POST',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  data: {
    group_type: 'menstrual_cycle'
  },
  success: (res) => {
    const inviteCode = res.data.group.invite_code;
    // 显示邀请码给用户分享
    this.setData({ inviteCode });
  }
});

// 3. 加入共享组
wx.request({
  url: 'https://your-api.com/api/v1/sync/share-group/join',
  method: 'POST',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  data: {
    invite_code: 'ABC123'  // 输入的邀请码
  },
  success: (res) => {
    if (res.data.success) {
      wx.showToast({ title: '加入成功' });
    }
  }
});
```

## 🚀 下一步：Task 13 - 月经记录数据层

需要实现：
1. MenstrualRecord 模型（对应 menstrual_records 表）
2. MenstrualRecordRepo 接口和实现
3. ShareGroup 和 ShareGroupMember 模型
4. ShareGroupRepo 接口和实现
5. 数据同步逻辑

预计时间：3 小时

## ✅ 总结

Task 12 成功完成！数据同步 API 已完整定义：
- ✅ 8 个核心接口（月经记录管理、共享组管理、协作功能）
- ✅ RESTful API 路由映射
- ✅ 完整的数据模型定义
- ✅ Protocol Buffers 代码生成成功
- ✅ 支持 HTTP 和 gRPC 两种协议
- ✅ 批量上传和更新机制
- ✅ 邀请码共享机制

API 接口层已就绪，可以开始实现数据访问层和业务逻辑！

---

**上一个任务**: [Task 11: 访问统计服务](TASK_11_COMPLETED.md)  
**下一个任务**: [Task 13: 月经记录数据层](../../.spec-workflow/specs/calculator-backend-features/tasks.md#task-13-月经记录数据层)