# 🚀 计算器后端服务 - 部署指南

## 📋 目录

- [环境要求](#环境要求)
- [本地开发部署](#本地开发部署)
- [Docker 部署](#docker-部署)
- [生产环境部署](#生产环境部署)
- [配置说明](#配置说明)
- [健康检查](#健康检查)
- [故障排查](#故障排查)

---

## 环境要求

### 基础环境

- **Go**: 1.21+
- **PostgreSQL**: 15+
- **Redis**: 7+
- **Docker**: 20+ (可选)
- **Docker Compose**: 2.0+ (可选)

### 端口占用

| 服务 | 端口 | 说明 |
|------|------|------|
| HTTP Server | 8000 | REST API |
| gRPC Server | 9000 | gRPC API |
| PostgreSQL | 5432 | 数据库 |
| Redis | 6379 | 缓存 |

---

## 本地开发部署

### 1. 安装依赖

```bash
cd backend/calculator-service
go mod download
```

### 2. 配置环境变量

创建 `.env` 文件：

```bash
# 数据库配置
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.wsrminozveefwekedung.supabase.co:5432/postgres

# Redis配置
REDIS_ADDR=127.0.0.1:6379
REDIS_PASSWORD=

# JWT配置
JWT_SECRET=calculator-backend-secret-key-2025-change-in-production
JWT_EXPIRE_HOURS=168

# 微信小程序配置
WECHAT_APP_ID=wx5e4f4b52fb310b35
WECHAT_APP_SECRET=53fd87e661b6400cfe765bb1b69036d5
```

### 3. 初始化数据库

```bash
# 方式1: 使用脚本（推荐）
go run scripts/create_tables.go

# 方式2: 手动执行 SQL
psql -h db.wsrminozveefwekedung.supabase.co -U postgres -d postgres -f scripts/schema.sql
psql -h db.wsrminozveefwekedung.supabase.co -U postgres -d postgres -f scripts/init_data.sql
```

### 4. 运行服务

```bash
# 开发模式（自动重载）
./start.sh

# 或手动运行
go run cmd/calculator-service/main.go -conf configs/config.yaml
```

### 5. 验证服务

```bash
# 健康检查
curl http://localhost:8000/health

# 获取文章列表
curl http://localhost:8000/api/v1/articles

# Dashboard数据
curl http://localhost:8000/api/v1/admin/dashboard
```

---

## Docker 部署

### 方式1: Docker Compose（推荐）

**一键启动所有服务**（PostgreSQL + Redis + 应用）：

```bash
# 1. 配置环境变量（可选）
cp .env.example .env
nano .env

# 2. 启动服务
docker-compose up -d

# 3. 查看日志
docker-compose logs -f calculator-service

# 4. 停止服务
docker-compose down

# 5. 停止并删除数据
docker-compose down -v
```

### 方式2: 单独构建 Docker 镜像

```bash
# 1. 构建镜像
docker build -t calculator-service:latest .

# 2. 运行容器
docker run -d \
  --name calculator-service \
  -p 8000:8000 \
  -p 9000:9000 \
  -e DATABASE_URL="postgresql://..." \
  -e REDIS_ADDR="redis:6379" \
  calculator-service:latest

# 3. 查看日志
docker logs -f calculator-service

# 4. 停止容器
docker stop calculator-service
docker rm calculator-service
```

### Docker 镜像优化

当前 Dockerfile 采用多阶段构建，镜像大小约 **20MB**：

- ✅ 使用 Alpine Linux 基础镜像
- ✅ 多阶段构建，只保留二进制文件
- ✅ 静态编译（`CGO_ENABLED=0`）
- ✅ 压缩二进制文件（`-ldflags="-s -w"`）
- ✅ 非 root 用户运行
- ✅ 健康检查支持

---

## 生产环境部署

### 使用 Supabase PostgreSQL（当前配置）

```yaml
# configs/config.yaml
data:
  database:
    driver: postgres
    source: postgresql://postgres:YOUR_PASSWORD@db.wsrminozveefwekedung.supabase.co:5432/postgres
    max_idle_conns: 10
    max_open_conns: 100
    conn_max_lifetime: 3600s
```

**注意事项**：
1. ✅ 密码中的 `#` 需要编码为 `%23`
2. ✅ 使用连接池配置
3. ✅ 定期备份数据库

### 使用自建 PostgreSQL

```bash
# 1. 安装 PostgreSQL
sudo apt-get install postgresql-15

# 2. 创建数据库和用户
sudo -u postgres psql
CREATE DATABASE calculator;
CREATE USER calculator_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE calculator TO calculator_user;

# 3. 初始化表结构
psql -U calculator_user -d calculator -f scripts/schema.sql
psql -U calculator_user -d calculator -f scripts/init_data.sql

# 4. 更新配置
DATABASE_URL=postgresql://calculator_user:your_password@localhost:5432/calculator
```

### 使用 Systemd 管理服务

创建 `/etc/systemd/system/calculator-service.service`：

```ini
[Unit]
Description=Calculator Backend Service
After=network.target postgresql.service redis.service

[Service]
Type=simple
User=appuser
Group=appgroup
WorkingDirectory=/opt/calculator-service
ExecStart=/opt/calculator-service/bin/calculator-service -conf /opt/calculator-service/configs/config.yaml
Restart=on-failure
RestartSec=5s

# 环境变量
Environment="DATABASE_URL=postgresql://..."
Environment="REDIS_ADDR=127.0.0.1:6379"
Environment="JWT_SECRET=your-production-secret"

# 日志
StandardOutput=journal
StandardError=journal
SyslogIdentifier=calculator-service

[Install]
WantedBy=multi-user.target
```

**管理命令**：

```bash
# 启动服务
sudo systemctl start calculator-service

# 开机自启
sudo systemctl enable calculator-service

# 查看状态
sudo systemctl status calculator-service

# 查看日志
sudo journalctl -u calculator-service -f

# 重启服务
sudo systemctl restart calculator-service
```

---

## 配置说明

### 核心配置项

```yaml
server:
  http:
    addr: 0.0.0.0:8000      # HTTP 监听地址
    timeout: 30s            # 请求超时时间
  grpc:
    addr: 0.0.0.0:9000      # gRPC 监听地址
    timeout: 30s

data:
  database:
    driver: postgres
    source: postgresql://... # 数据库连接字符串
    max_idle_conns: 10       # 最大空闲连接数
    max_open_conns: 100      # 最大打开连接数
    conn_max_lifetime: 3600s # 连接最大存活时间
  
  redis:
    network: tcp
    addr: 127.0.0.1:6379    # Redis 地址
    password: ""            # Redis 密码
    db: 0                   # 数据库编号
    pool_size: 10           # 连接池大小
  
  jwt:
    secret: your-secret-key  # JWT 密钥（生产环境必须修改）
    expire_hours: 168        # Token 有效期（小时）
  
  wechat:
    app_id: wx...           # 微信 AppID
    app_secret: ...         # 微信 AppSecret
```

### 环境变量覆盖

环境变量优先级 > 配置文件：

```bash
export DATABASE_URL="postgresql://..."
export REDIS_ADDR="127.0.0.1:6379"
export JWT_SECRET="production-secret"
```

---

## 健康检查

### HTTP 健康检查

```bash
# 基础健康检查
curl http://localhost:8000/health

# 响应示例
{
  "status": "ok",
  "timestamp": "2025-10-11T10:30:00Z"
}
```

### Docker 健康检查

Docker Compose 自动配置了健康检查：

```yaml
healthcheck:
  test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:8000/health"]
  interval: 30s
  timeout: 10s
  retries: 3
```

### 监控指标

建议集成以下监控工具：

- **Prometheus**: 采集服务指标
- **Grafana**: 可视化监控面板
- **Loki**: 日志聚合
- **Alertmanager**: 告警通知

---

## 故障排查

### 1. 数据库连接失败

**错误**：`failed to connect to database`

**解决方案**：

```bash
# 检查数据库是否可访问
psql -h db.wsrminozveefwekedung.supabase.co -U postgres -d postgres

# 检查密码编码
# 密码中的特殊字符需要 URL 编码
# 例如: # → %23, @ → %40

# 检查防火墙
telnet db.wsrminozveefwekedung.supabase.co 5432
```

### 2. Redis 连接失败

**错误**：`failed to connect redis`

**解决方案**：

```bash
# 检查 Redis 是否运行
redis-cli ping

# 检查密码
redis-cli -a your_password ping

# 检查端口
netstat -an | grep 6379
```

### 3. 端口被占用

**错误**：`bind: address already in use`

**解决方案**：

```bash
# 查看占用端口的进程
lsof -i :8000
lsof -i :9000

# 杀死进程
kill -9 <PID>

# 或修改配置使用其他端口
```

### 4. Proto 生成失败

**错误**：`protoc-gen-go: command not found`

**解决方案**：

```bash
# 安装 protoc 工具
go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest
go install github.com/go-kratos/kratos/cmd/protoc-gen-go-http/v2@latest

# 确保 $GOPATH/bin 在 PATH 中
export PATH=$PATH:$(go env GOPATH)/bin
```

### 5. 查看日志

```bash
# Docker Compose
docker-compose logs -f calculator-service

# Systemd
sudo journalctl -u calculator-service -f

# 直接运行
./bin/calculator-service -conf configs/config.yaml
```

---

## 性能优化

### 1. 数据库优化

```yaml
# 增加连接池大小
max_idle_conns: 20
max_open_conns: 200
conn_max_lifetime: 7200s
```

### 2. Redis 优化

```yaml
# 增加连接池
pool_size: 20

# 设置合理的超时时间
read_timeout: 0.5s
write_timeout: 0.5s
dial_timeout: 1s
```

### 3. 应用优化

- ✅ 启用 Redis 缓存
- ✅ 使用连接池
- ✅ 限流中间件
- ✅ 数据库查询优化
- ✅ 索引优化

---

## 安全建议

### 1. 生产环境必做

- ✅ 修改默认的 JWT Secret
- ✅ 使用强密码
- ✅ 启用 HTTPS
- ✅ 配置防火墙
- ✅ 定期更新依赖
- ✅ 定期备份数据库

### 2. 网络安全

```bash
# 只允许特定 IP 访问数据库
# PostgreSQL: pg_hba.conf
host    all    all    your_ip/32    md5

# 使用 SSL 连接
DATABASE_URL=postgresql://...?sslmode=require
```

### 3. API 安全

- ✅ JWT 认证
- ✅ 速率限制
- ✅ API 日志记录
- ✅ 输入验证
- ✅ SQL 注入防护（GORM 自动处理）

---

## 备份与恢复

### 数据库备份

```bash
# 备份
pg_dump -h localhost -U postgres calculator > backup_$(date +%Y%m%d).sql

# 恢复
psql -h localhost -U postgres calculator < backup_20251011.sql
```

### Docker 数据卷备份

```bash
# 备份 PostgreSQL 数据
docker run --rm \
  --volumes-from calculator-postgres \
  -v $(pwd):/backup \
  alpine tar czf /backup/postgres_backup.tar.gz /var/lib/postgresql/data

# 恢复
docker run --rm \
  --volumes-from calculator-postgres \
  -v $(pwd):/backup \
  alpine tar xzf /backup/postgres_backup.tar.gz -C /
```

---

## 扩展阅读

- [Kratos 官方文档](https://go-kratos.dev/)
- [PostgreSQL 性能调优](https://www.postgresql.org/docs/current/performance-tips.html)
- [Redis 最佳实践](https://redis.io/docs/manual/patterns/)
- [Docker 最佳实践](https://docs.docker.com/develop/dev-best-practices/)

---

**问题反馈**: 如有问题，请提交 Issue 或联系技术支持。