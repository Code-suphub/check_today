# Calculator Service - Kratos 后端服务

这是一个使用 Kratos 框架开发的后端微服务，为计算器小程序提供 API 支持。

## 技术栈

- **框架**: [Kratos v2.8.0](https://go-kratos.dev/) - B站开源的微服务框架
- **Go 版本**: Go 1.22
- **协议**: 
  - HTTP/REST API (端口: 8000)
  - gRPC (端口: 9000)
- **依赖注入**: Google Wire
- **配置管理**: YAML 配置文件

## 项目结构

```
calculator-service/
├── api/                    # API 定义（Protocol Buffers）
│   └── helloworld/v1/     # 示例 API
├── cmd/                    # 应用程序入口
│   └── calculator-service/
│       ├── main.go        # 主程序
│       └── wire.go        # 依赖注入配置
├── configs/               # 配置文件
│   └── config.yaml       # 主配置
├── internal/              # 内部代码（不对外暴露）
│   ├── biz/              # 业务逻辑层
│   ├── conf/             # 配置结构定义
│   ├── data/             # 数据访问层
│   ├── server/           # 服务器配置（HTTP/gRPC）
│   └── service/          # 服务实现层
├── third_party/          # 第三方 proto 文件
├── Dockerfile            # Docker 构建文件
├── Makefile             # 构建脚本
└── go.mod               # Go 模块依赖
```

## Kratos 分层架构

Kratos 采用经典的三层架构：

```
┌─────────────────────────────────────┐
│   API Layer (api/)                  │  ← Protocol Buffers 定义
│   定义对外接口                       │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Service Layer (internal/service/) │  ← 实现 API 接口
│   组装业务逻辑，处理请求             │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Business Layer (internal/biz/)    │  ← 核心业务逻辑
│   领域模型和业务规则                 │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Data Layer (internal/data/)       │  ← 数据访问
│   数据库/缓存/外部API                │
└─────────────────────────────────────┘
```

## 快速开始

### 1. 安装依赖

```bash
cd backend/calculator-service
GOPROXY=https://goproxy.cn,direct go mod tidy
```

> **注意**: 由于 B站内部 GOPROXY 对某些包版本有限制，建议使用公共代理 `https://goproxy.cn`

### 2. 编译项目

```bash
GOPROXY=https://goproxy.cn,direct go build -o ./bin/ ./...
```

或使用 Makefile：

```bash
make build
```

### 3. 运行服务

```bash
./bin/calculator-service -conf ./configs
```

服务将启动在：
- HTTP: http://localhost:8000
- gRPC: localhost:9000

### 4. 测试接口

```bash
# 测试 HTTP 接口
curl http://localhost:8000/helloworld/liubei

# 预期响应
{
  "message": "Hello liubei"
}
```

## 配置说明

配置文件位于 `configs/config.yaml`：

```yaml
server:
  http:
    addr: 0.0.0.0:8000      # HTTP 服务地址
    timeout: 1s              # 请求超时
  grpc:
    addr: 0.0.0.0:9000      # gRPC 服务地址
    timeout: 1s              # 请求超时

data:
  database:
    driver: mysql
    source: root:root@tcp(127.0.0.1:3306)/calculator?parseTime=True&loc=Local
  redis:
    addr: 127.0.0.1:6379
    read_timeout: 0.2s
    write_timeout: 0.2s
```

## 开发指南

### 添加新的 API

1. **定义 Proto 文件**

```bash
kratos proto add api/calculator/v1/calculator.proto
```

2. **生成代码**

```bash
kratos proto client api/calculator/v1/calculator.proto
```

3. **实现服务**

```bash
kratos proto server api/calculator/v1/calculator.proto -t internal/service
```

### 目录规范

- `api/`: 使用 Protocol Buffers 定义 API
- `internal/service/`: 实现 API 接口，调用 biz 层
- `internal/biz/`: 编写业务逻辑
- `internal/data/`: 实现数据访问（数据库、缓存、外部 API）

### 依赖注入 (Wire)

项目使用 Wire 进行依赖注入。修改代码后需要重新生成：

```bash
cd cmd/calculator-service
go generate
```

或使用：

```bash
make generate
```

## 与小程序集成

### API 地址配置

小程序的后端配置文件 `backend/config.js` 需要指向此服务：

```javascript
const DOMAINS = {
  [ENV.DEVELOPMENT]: {
    BASE_URL: 'http://localhost:8000',  // 开发环境
  },
  [ENV.PRODUCTION]: {
    BASE_URL: 'https://mac.camellia.ac.cn',  // 生产环境
  }
};
```

### 跨域配置

如果需要支持浏览器访问，需要在 HTTP 服务器配置 CORS。

### 部署建议

1. **使用 Docker**

```bash
docker build -t calculator-service:latest .
docker run -p 8000:8000 -p 9000:9000 -v $(pwd)/configs:/data/conf calculator-service:latest
```

2. **使用 Systemd**

```bash
# 复制二进制文件
cp bin/calculator-service /usr/local/bin/

# 创建配置目录
mkdir -p /etc/calculator-service
cp -r configs/* /etc/calculator-service/

# 创建 systemd 服务
cat > /etc/systemd/system/calculator-service.service << EOF
[Unit]
Description=Calculator Service
After=network.target

[Service]
Type=simple
User=www
ExecStart=/usr/local/bin/calculator-service -conf /etc/calculator-service
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF

# 启动服务
systemctl enable calculator-service
systemctl start calculator-service
```

## 常用命令

```bash
# 编译项目
make build

# 运行项目
make run

# 生成所有代码（proto + wire）
make generate

# 运行测试
make test

# 构建 Docker 镜像
make docker

# 清理编译文件
make clean
```

## 下一步计划

根据计算器小程序的需求，建议实现以下功能：

### 1. 用户认证模块
- [ ] 微信小程序登录（wx.login）
- [ ] JWT Token 认证
- [ ] 用户信息管理

### 2. 计算器服务
- [ ] 税务计算 API
- [ ] 金融计算 API
- [ ] 健康指标计算 API
- [ ] 保险费用计算 API

### 3. 数据存储
- [ ] 用户历史记录
- [ ] 收藏功能
- [ ] 用户配置同步

### 4. 第三方集成
- [ ] 实时汇率 API
- [ ] 节假日 API
- [ ] 天气数据 API

## 参考资料

- [Kratos 官方文档](https://go-kratos.dev/)
- [Protocol Buffers 指南](https://protobuf.dev/)
- [Wire 依赖注入](https://github.com/google/wire)
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)

## 技术支持

如有问题，请查看：
- Kratos 官方文档: https://go-kratos.dev/
- Kratos 社区: https://github.com/go-kratos/kratos/discussions
- 项目 Issue: 提交到项目仓库

## 开发环境

- Go 版本: 1.22.12
- Kratos 版本: v2.8.0
- 编译时间: 2025-09-30