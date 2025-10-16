# ⚡ 快速部署（3步完成）

## 🎯 推荐：Docker 部署

**为什么选择 Docker？**
- ✅ Mac → Ubuntu 无缝迁移
- ✅ 3个命令完成部署
- ✅ 自动处理所有依赖
- ✅ 出问题一键回滚

---

## 📦 部署步骤

### 第1步：准备本地环境

```bash
# 检查 Docker 是否安装
docker --version
docker-compose --version

# 如果未安装，请先安装 Docker Desktop for Mac
# https://www.docker.com/products/docker-desktop/
```

### 第2步：一键部署

```bash
# 进入项目目录
cd /Users/bilibili/Documents/personalDir/Tools/check_today

# 执行部署脚本
./deploy.sh
```

**脚本会自动：**
1. 检查本地环境 ✓
2. 构建前端项目 ✓
3. 打包所有文件 ✓
4. 上传到服务器 ✓
5. 在服务器上安装 Docker（如果需要）✓
6. 启动所有服务 ✓

### 第3步：验证部署

```bash
# 访问管理后台
open http://47.97.77.163:3000

# 或者用 curl 测试
curl http://47.97.77.163:10001/api/v1/admin/dashboard
```

---

## 🎮 服务管理

### 查看服务状态
```bash
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose ps'
```

### 查看实时日志
```bash
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose logs -f'
```

### 重启服务
```bash
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose restart'
```

### 停止服务
```bash
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose down'
```

### 更新服务
```bash
# 修改代码后，重新执行部署脚本即可
./deploy.sh
```

---

## 🌐 访问地址

| 服务 | 地址 | 说明 |
|------|------|------|
| **管理后台** | http://47.97.77.163:3000 | Web 界面 |
| **API服务** | http://47.97.77.163:10001 | 后端接口 |
| **测试Token** | `test-token-for-development-only-do-not-use-in-production` | 开发用 |

---

## ❓ 常见问题

### Q1: 提示 "Permission denied"？
```bash
# 确保有执行权限
chmod +x deploy.sh
```

### Q2: SSH 连接失败？
```bash
# 测试 SSH 连接
ssh root@47.97.77.163 echo "连接成功"

# 如果失败，检查：
# 1. 服务器是否开启
# 2. SSH 端口是否正确（默认22）
# 3. 是否有访问权限
```

### Q3: 端口被占用？
```bash
# 查看端口占用
ssh root@47.97.77.163 'lsof -i :3000'
ssh root@47.97.77.163 'lsof -i :10001'

# 停止占用的进程
ssh root@47.97.77.163 'kill -9 <PID>'
```

### Q4: Docker 构建失败？
```bash
# 清理 Docker 缓存
ssh root@47.97.77.163 'docker system prune -a'

# 重新部署
./deploy.sh
```

### Q5: 前端页面空白？
```bash
# 检查 nginx 日志
ssh root@47.97.77.163 'docker-compose logs admin-frontend'

# 检查前端是否构建成功
ls -la backend/admin-front/dist/

# 重新构建前端
cd backend/admin-front && npm run build
```

---

## 🔄 回滚方案

如果新版本有问题，快速回滚：

```bash
# SSH 到服务器
ssh root@47.97.77.163

# 进入部署目录
cd /opt/calculator-service

# 停止当前服务
docker-compose down

# 使用之前的镜像
docker-compose up -d

# 或者重新部署旧版本代码
```

---

## 🛡️ 安全提醒

**⚠️ 生产环境必须修改：**

1. 替换测试 Token 为真实的 JWT
2. 配置 HTTPS（推荐使用 Let's Encrypt）
3. 设置防火墙规则
4. 启用 Docker 日志轮转
5. 定期备份数据库

---

## 📞 需要帮助？

1. **查看详细文档：** [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
2. **查看日志：** `docker-compose logs -f`
3. **检查服务：** `docker-compose ps`

---

**🎉 就是这么简单！3步完成部署！**

*最后更新：2025-10-15*
