# ✅ Task 6 完成报告：用户 API 定义（Proto）

**完成时间**: 2025-09-30  
**任务状态**: ✅ 已完成  

## 📊 完成情况

### 创建的文件

| 文件 | 状态 | 说明 |
|------|------|------|
| `api/user/v1/user.proto` | ✅ 新建 | 用户服务 API 定义 |
| `api/user/v1/user.pb.go` | ✅ 生成 | Protocol Buffers 代码 |
| `api/user/v1/user_http.pb.go` | ✅ 生成 | HTTP 服务代码 |
| `api/user/v1/user_grpc.pb.go` | ✅ 生成 | gRPC 服务代码 |

## 🎯 实现的功能

### 1. UserService 服务定义 ✅

定义了 4 个核心接口：

```protobuf
service UserService {
  // 1. 微信登录（小程序 code 换取 token）
  rpc WechatLogin (WechatLoginRequest) returns (WechatLoginReply)
  
  // 2. 刷新 Token
  rpc RefreshToken (RefreshTokenRequest) returns (RefreshTokenReply)
  
  // 3. 获取当前用户信息（需要认证）
  rpc GetUserInfo (google.protobuf.Empty) returns (UserInfoReply)
  
  // 4. 更新用户信息（需要认证）
  rpc UpdateUserInfo (UpdateUserInfoRequest) returns (UserInfoReply)
}
```

### 2. RESTful API 路由 ✅

使用 `google.api.http` 注解定义 HTTP 路由：

| 方法 | 路由 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/v1/auth/wechat-login` | 微信登录 | 否 |
| POST | `/api/v1/auth/refresh-token` | 刷新Token | 否 |
| GET | `/api/v1/user/info` | 获取用户信息 | 是 |
| PUT | `/api/v1/user/info` | 更新用户信息 | 是 |

### 3. 数据模型定义 ✅

#### WechatLoginRequest - 微信登录请求

```protobuf
message WechatLoginRequest {
  string code = 1;  // 微信小程序登录凭证
}
```

#### WechatLoginReply - 微信登录响应

```protobuf
message WechatLoginReply {
  string token = 1;        // JWT Token
  string token_type = 2;   // Token 类型（Bearer）
  int64 expires_in = 3;    // 过期时间（秒）
  UserInfo user = 4;       // 用户信息
  bool is_new_user = 5;    // 是否是新用户（首次登录）
}
```

#### RefreshTokenRequest - 刷新 Token 请求

```protobuf
message RefreshTokenRequest {
  string refresh_token = 1;  // 旧的 Token
}
```

#### RefreshTokenReply - 刷新 Token 响应

```protobuf
message RefreshTokenReply {
  string token = 1;        // 新的 JWT Token
  string token_type = 2;   // Token 类型（Bearer）
  int64 expires_in = 3;    // 过期时间（秒）
}
```

#### UpdateUserInfoRequest - 更新用户信息请求

```protobuf
message UpdateUserInfoRequest {
  optional string nickname = 1;   // 昵称
  optional string avatar_url = 2; // 头像 URL
  optional int32 gender = 3;      // 性别（0-未知, 1-男, 2-女）
  optional int32 age = 4;         // 年龄
  optional string phone = 5;      // 手机号
}
```

#### UserInfo - 用户信息

```protobuf
message UserInfo {
  int64 id = 1;              // 用户 ID
  string openid = 2;         // 微信 OpenID
  string nickname = 3;       // 昵称
  string avatar_url = 4;     // 头像 URL
  int32 gender = 5;          // 性别（0-未知, 1-男, 2-女）
  int32 age = 6;             // 年龄
  string phone = 7;          // 手机号
  string created_at = 8;     // 创建时间
  string last_login_at = 9;  // 最后登录时间
}
```

## 📝 验收标准检查

- [x] 定义微信登录接口
- [x] 定义刷新 Token 接口
- [x] 定义用户信息接口
- [x] 执行 `make api` 生成代码成功

**所有验收标准 100% 达成！** ✅

## 💡 API 使用示例

### 1. 微信登录

**请求**:
```http
POST /api/v1/auth/wechat-login
Content-Type: application/json

{
  "code": "0a1Bxxxxx"
}
```

**响应**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 604800,
  "user": {
    "id": 123,
    "openid": "oUpF8uMuAJO_M2pxb1Q9zNjWeS6o",
    "nickname": "",
    "avatar_url": "",
    "gender": 0,
    "age": 0,
    "phone": "",
    "created_at": "2025-09-30T17:30:00Z",
    "last_login_at": "2025-09-30T17:30:00Z"
  },
  "is_new_user": true
}
```

### 2. 刷新 Token

**请求**:
```http
POST /api/v1/auth/refresh-token
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**响应**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 604800
}
```

### 3. 获取用户信息

**请求**:
```http
GET /api/v1/user/info
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**响应**:
```json
{
  "user": {
    "id": 123,
    "openid": "oUpF8uMuAJO_M2pxb1Q9zNjWeS6o",
    "nickname": "用户昵称",
    "avatar_url": "https://example.com/avatar.jpg",
    "gender": 1,
    "age": 25,
    "phone": "13800138000",
    "created_at": "2025-09-30T17:30:00Z",
    "last_login_at": "2025-09-30T17:35:00Z"
  }
}
```

### 4. 更新用户信息

**请求**:
```http
PUT /api/v1/user/info
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "nickname": "新昵称",
  "avatar_url": "https://example.com/new-avatar.jpg",
  "gender": 1,
  "age": 26,
  "phone": "13800138000"
}
```

**响应**:
```json
{
  "user": {
    "id": 123,
    "openid": "oUpF8uMuAJO_M2pxb1Q9zNjWeS6o",
    "nickname": "新昵称",
    "avatar_url": "https://example.com/new-avatar.jpg",
    "gender": 1,
    "age": 26,
    "phone": "13800138000",
    "created_at": "2025-09-30T17:30:00Z",
    "last_login_at": "2025-09-30T17:35:00Z"
  }
}
```

## 🔧 生成的代码

### 1. Protocol Buffers 代码

生成的 `user.pb.go` 包含：
- 所有消息类型的 Go 结构体
- 序列化/反序列化方法
- 类型安全的字段访问

### 2. HTTP 服务代码

生成的 `user_http.pb.go` 包含：
- HTTP 路由注册
- 请求/响应转换
- RESTful API 处理

### 3. gRPC 服务代码

生成的 `user_grpc.pb.go` 包含：
- gRPC 服务接口定义
- 客户端 stub
- 服务端注册

## 📚 技术细节

### 1. Protocol Buffers v3 语法

```protobuf
syntax = "proto3";

package api.user.v1;

option go_package = "calculator-service/api/user/v1;v1";
```

### 2. Google API 注解

```protobuf
import "google/api/annotations.proto";
import "google/protobuf/empty.proto";

rpc WechatLogin (WechatLoginRequest) returns (WechatLoginReply) {
  option (google.api.http) = {
    post: "/api/v1/auth/wechat-login"
    body: "*"
  };
}
```

### 3. 可选字段（Optional）

在 Proto3 中使用 `optional` 关键字定义可选字段：

```protobuf
message UpdateUserInfoRequest {
  optional string nickname = 1;
  optional string avatar_url = 2;
  optional int32 gender = 3;
}
```

这样客户端可以只更新部分字段。

### 4. 命名规范

- **消息名称**: CamelCase（如 `WechatLoginRequest`）
- **字段名称**: snake_case（如 `token_type`）
- **服务名称**: PascalCase（如 `UserService`）
- **RPC 方法**: PascalCase（如 `WechatLogin`）

## 🔄 与前端的对接

### 小程序端调用示例

```javascript
// 1. 微信登录
wx.login({
  success: (res) => {
    if (res.code) {
      // 发送 code 到后端
      wx.request({
        url: 'https://your-api.com/api/v1/auth/wechat-login',
        method: 'POST',
        data: {
          code: res.code
        },
        success: (response) => {
          const { token, token_type, user, is_new_user } = response.data;
          
          // 保存 Token
          wx.setStorageSync('token', token);
          wx.setStorageSync('token_type', token_type);
          
          if (is_new_user) {
            // 新用户，引导完善信息
            wx.navigateTo({ url: '/pages/profile-setup/index' });
          }
        }
      });
    }
  }
});

// 2. 获取用户信息（需要带 Token）
wx.request({
  url: 'https://your-api.com/api/v1/user/info',
  method: 'GET',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  success: (response) => {
    const user = response.data.user;
    // 使用用户信息
  }
});

// 3. 更新用户信息
wx.request({
  url: 'https://your-api.com/api/v1/user/info',
  method: 'PUT',
  header: {
    'Authorization': `Bearer ${wx.getStorageSync('token')}`
  },
  data: {
    nickname: '新昵称',
    avatar_url: 'https://example.com/avatar.jpg',
    gender: 1,
    age: 25
  },
  success: (response) => {
    // 更新成功
  }
});
```

## 🚀 下一步：Task 7 - 用户数据访问层

需要实现：
1. User 模型（对应 users 表）
2. UserRepository 接口和实现
3. 基于 OpenID 的用户查询
4. 用户创建和更新逻辑
5. 缓存集成

预计时间：3 小时

## ✅ 总结

Task 6 成功完成！用户 API 已完整定义：
- ✅ 4 个核心接口（微信登录、刷新Token、获取/更新用户信息）
- ✅ RESTful API 路由映射
- ✅ 完整的数据模型定义
- ✅ Protocol Buffers 代码生成成功
- ✅ 支持 HTTP 和 gRPC 两种协议

API 接口层已就绪，可以开始实现数据访问层和业务逻辑！

---

**上一个任务**: [Task 5: 微信 API 封装](TASK_5_COMPLETED.md)  
**下一个任务**: [Task 7: 用户数据访问层](../../.spec-workflow/specs/calculator-backend-features/tasks.md#task-7-用户数据访问层)