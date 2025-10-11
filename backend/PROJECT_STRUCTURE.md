# Backend 项目结构说明

这个 backend 目录包含了两种后端实现：

## 1. Node.js 配置文件（原有）

用于微信小程序的 API 配置和请求封装。

```
backend/
├── api.js          # API 统一请求封装
├── config.js       # 后端域名和接口配置
└── auth.json       # 认证配置
```

### 特点
- 轻量级配置
- 直接在小程序中使用
- 支持多环境配置（开发/测试/生产）
- 已配置认证、用户、密码重置等 API

### 使用方式

```javascript
// 在小程序页面中引入
const { authApi, userApi } = require('../../backend/api.js');

// 调用 API
authApi.passwordLogin({
  username: 'user',
  password: 'pass'
}, {
  success: (res) => {
    console.log('登录成功', res);
  }
});
```

## 2. Kratos 微服务（新增）

基于 Go 的高性能微服务框架，适合构建完整的后端系统。

```
backend/calculator-service/
├── api/                    # API 定义（Protocol Buffers）
├── cmd/                    # 应用程序入口
├── configs/               # 配置文件
├── internal/              # 内部代码
│   ├── biz/              # 业务逻辑层
│   ├── data/             # 数据访问层
│   ├── server/           # 服务器配置
│   └── service/          # 服务实现层
├── start.sh              # 快速启动脚本
└── README_CN.md          # 中文文档
```

### 特点
- 高性能、可扩展
- 支持 HTTP 和 gRPC
- 完整的分层架构
- 依赖注入、配置管理
- 适合复杂业务场景

### 快速启动

```bash
cd backend/calculator-service
./start.sh
```

服务将在以下地址启动：
- HTTP: http://localhost:8000
- gRPC: localhost:9000

## 两种方案的使用场景

### 使用 Node.js 配置（api.js + config.js）
适合：
- ✅ 快速开发原型
- ✅ 对接现有后端服务
- ✅ 轻量级需求
- ✅ 纯前端团队

### 使用 Kratos 服务
适合：
- ✅ 需要自建后端服务
- ✅ 复杂业务逻辑
- ✅ 高性能要求
- ✅ 微服务架构
- ✅ 需要数据库操作
- ✅ 需要缓存支持

## 混合使用方案

可以同时使用两种方案：

1. **开发阶段**：使用 Node.js 配置快速对接 Mock API
2. **生产阶段**：使用 Kratos 服务提供真实后端

只需在 `config.js` 中修改 API 地址：

```javascript
const DOMAINS = {
  [ENV.DEVELOPMENT]: {
    BASE_URL: 'http://localhost:8000',  // 指向 Kratos 服务
  }
};
```

## 下一步建议

### 对于小程序前端开发
1. 继续使用现有的 `api.js` 和 `config.js`
2. 根据需要调整 API 地址配置

### 对于后端服务开发
1. 进入 `calculator-service` 目录
2. 阅读 `README_CN.md` 了解详细说明
3. 根据业务需求添加 API
4. 实现数据库模型和业务逻辑

### 推荐的开发流程

```
1. 定义 API (Protocol Buffers)
   └─> api/calculator/v1/calculator.proto

2. 生成代码
   └─> make api

3. 实现业务逻辑
   ├─> internal/biz/        # 业务逻辑
   ├─> internal/data/       # 数据访问
   └─> internal/service/    # 服务实现

4. 更新小程序配置
   └─> backend/config.js    # 指向新 API

5. 联调测试
   └─> 小程序 <-> Kratos 服务
```

## 技术栈对比

| 特性 | Node.js 配置 | Kratos 服务 |
|------|-------------|-------------|
| 语言 | JavaScript | Go |
| 性能 | 中等 | 高 |
| 学习曲线 | 简单 | 中等 |
| 适用场景 | 配置管理 | 完整后端 |
| 数据库 | ❌ | ✅ |
| 缓存 | ❌ | ✅ |
| 微服务 | ❌ | ✅ |
| gRPC | ❌ | ✅ |

## 参考文档

- [Kratos 中文文档](README_CN.md)
- [原有配置说明](api.js)
- [Kratos 官方文档](https://go-kratos.dev/)