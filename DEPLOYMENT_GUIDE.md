# 🚀 部署指南

## 📋 部署方式对比

### Docker 部署（推荐）✅

**优势：**
- ✅ 环境一致性好（Mac → Ubuntu 无缝）
- ✅ 一键部署，操作简单
- ✅ 易于管理和回滚
- ✅ 依赖隔离，不污染服务器

**劣势：**
- 需要安装 Docker（脚本会自动安装）

### 直接部署

**优势：**
- 不需要额外工具

**劣势：**
- ❌ 需要手动配置环境
- ❌ Mac 和 Ubuntu 可能有兼容性问题
- ❌ 依赖管理复杂
- ❌ 难以回滚

---

## 🐳 Docker 一键部署（推荐）

### 前置要求

1. **本地（Mac）：**
   - Docker Desktop
   - Node.js 18+
   - SSH 访问服务器权限

2. **服务器（Ubuntu）：**
   - Ubuntu 18.04+ 
   - Root 权限
   - Docker & docker-compose（脚本会自动安装）

### 快速部署

#### 方式1: 使用一键部署脚本

```bash
# 1. 赋予执行权限
chmod +x deploy.sh

# 2. 执行部署
./deploy.sh
```

#### 方式2: 手动部署

```bash
# 1. 构建前端
cd backend/admin-front
npm run build
cd ../..

# 2. 打包项目
tar -czf deploy.tar.gz \
    docker-compose.yml \
    backend/calculator-service \
    backend/admin-front

# 3. 上传到服务器
scp deploy.tar.gz root@47.97.77.163:/opt/calculator-service/

# 4. SSH 到服务器
ssh root@47.97.77.163

# 5. 解压并部署
cd /opt/calculator-service
tar -xzf deploy.tar.gz
docker-compose up -d --build
```

### 服务管理

```bash
# 查看服务状态
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose ps'

# 查看日志
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose logs -f'

# 重启服务
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose restart'

# 停止服务
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose down'

# 更新服务
./deploy.sh
```

---

## 📡 访问地址

部署完成后：

- **管理后台：** http://47.97.77.163:3000
- **API 服务：** http://47.97.77.163:10001
- **测试 Token：** `test-token-for-development-only-do-not-use-in-production`

---

## 🔧 配置说明

### 端口配置

| 服务 | 端口 | 说明 |
|------|------|------|
| 管理后台 | 3000 | Nginx 提供的前端服务 |
| Go 后端 | 10001 | HTTP API |
| Go gRPC | 9000 | gRPC 服务 |

### 环境变量

在 `docker-compose.yml` 中可配置：

```yaml
environment:
  - TZ=Asia/Shanghai           # 时区
  - LOG_LEVEL=info            # 日志级别
```

### 数据库配置

当前使用已有的远程数据库：
- **PostgreSQL:** 47.97.77.163:5432
- **Redis:** 47.97.77.163:6379

如需本地化数据库，取消 `docker-compose.yml` 中的注释。

---

## 🛠️ 故障排查

### 1. 容器无法启动

```bash
# 查看详细日志
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose logs'

# 检查端口占用
ssh root@47.97.77.163 'lsof -i :3000'
ssh root@47.97.77.163 'lsof -i :10001'
```

### 2. 前端无法访问后端

检查 nginx 配置中的代理设置：
```nginx
location /api/ {
    proxy_pass http://calculator-service:10001/api/;
}
```

### 3. 数据库连接失败

检查 Go 服务配置：
```bash
ssh root@47.97.77.163 'cat /opt/calculator-service/backend/calculator-service/configs/config.yaml'
```

### 4. Docker 磁盘空间不足

```bash
# 清理无用镜像
ssh root@47.97.77.163 'docker system prune -a'
```

---

## 📦 项目结构

```
.
├── docker-compose.yml                    # Docker编排文件
├── deploy.sh                            # 一键部署脚本
├── backend/
│   ├── calculator-service/
│   │   ├── Dockerfile                   # Go服务Docker配置
│   │   ├── configs/config.yaml          # Go服务配置
│   │   └── cmd/calculator-service/      # Go源码
│   └── admin-front/
│       ├── Dockerfile                   # 前端Docker配置
│       ├── nginx.conf                   # Nginx配置
│       └── dist/                        # 构建产物
└── DEPLOYMENT_GUIDE.md                  # 本文档
```

---

## ✅ 部署检查清单

- [ ] 本地安装 Docker Desktop
- [ ] 服务器可通过 SSH 访问
- [ ] 前端构建成功 (`npm run build`)
- [ ] Go 服务可编译
- [ ] 数据库连接正常
- [ ] 端口未被占用（3000, 10001, 9000）
- [ ] 防火墙规则配置正确

---

## 🔒 安全建议

1. **生产环境**必须：
   - 替换测试 Token
   - 启用 HTTPS（使用 Let's Encrypt）
   - 配置防火墙规则
   - 限制 SSH 访问
   - 定期备份数据库

2. **Docker 安全**：
   - 不使用 root 用户运行容器
   - 限制容器资源使用
   - 定期更新镜像

---

## 📞 技术支持

遇到问题？

1. 查看日志：`docker-compose logs -f`
2. 检查服务状态：`docker-compose ps`
3. 重启服务：`docker-compose restart`
4. 完全重置：`docker-compose down && docker-compose up -d --build`

---

*最后更新：2025-10-15*
