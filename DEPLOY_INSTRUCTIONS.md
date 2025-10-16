# 📦 手动部署指南

## 当前状态
✅ 前端已构建完成  
✅ 部署包已生成：`deploy-package.tar.gz` (22MB)  
❌ SSH 密码认证失败

---

## 🚀 方式1：使用 FileZilla 上传（推荐-最简单）

### 步骤：

1. **下载 FileZilla**（如果没有）：https://filezilla-project.org/

2. **连接服务器**：
   - Host: `47.97.77.163`
   - Username: `root`
   - Password: `你的root密码`
   - Port: `22`

3. **上传部署包**：
   - 本地路径：`/Users/bilibili/Documents/personalDir/Tools/check_today/deploy-package.tar.gz`
   - 服务器路径：`/opt/calculator-service/`

4. **SSH 到服务器执行部署**：
   ```bash
   ssh root@47.97.77.163
   # 输入密码后
   cd /opt/calculator-service
   tar -xzf deploy-package.tar.gz
   
   # 安装 Docker（如果还没安装）
   curl -fsSL https://get.docker.com | sh
   systemctl start docker
   systemctl enable docker
   
   # 安装 docker-compose
   curl -L "https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   chmod +x /usr/local/bin/docker-compose
   
   # 停止旧服务
   docker-compose down 2>/dev/null || true
   
   # 启动服务
   docker-compose up -d --build
   
   # 查看状态
   docker-compose ps
   ```

---

## 🔑 方式2：配置 SSH 密钥（推荐-长期使用）

### 在本地 Mac 上：

```bash
# 1. 生成 SSH 密钥（如果还没有）
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"
# 一路回车即可

# 2. 复制公钥到服务器
ssh-copy-id root@47.97.77.163
# 输入一次密码

# 3. 测试连接（不需要密码了）
ssh root@47.97.77.163

# 4. 重新运行部署脚本
cd /Users/bilibili/Documents/personalDir/Tools/check_today
./deploy.sh
```

---

## 🖥️ 方式3：直接在服务器上构建（不推荐）

```bash
# SSH 到服务器
ssh root@47.97.77.163

# 克隆代码（如果有 git 仓库）
cd /opt
git clone <你的仓库地址> calculator-service
cd calculator-service

# 手动构建前端
cd backend/admin-front
npm install
npm run build
cd ../..

# 启动服务
docker-compose up -d --build
```

---

## ✅ 部署后验证

### 1. 检查服务状态
```bash
ssh root@47.97.77.163
cd /opt/calculator-service
docker-compose ps
```

### 2. 查看日志
```bash
docker-compose logs -f
```

### 3. 访问服务

**配置域名解析后：**
- **管理后台：** http://www.camellia.ac.cn
- **API服务：** http://www.camellia.ac.cn:10001

**IP直接访问：**
- **管理后台：** http://47.97.77.163
- **API服务：** http://47.97.77.163:10001

---

## 🌐 配置域名（重要）

### 在域名DNS管理添加A记录：
```
www.camellia.ac.cn  →  47.97.77.163
```

### 等待DNS生效后（通常5-30分钟）：
```bash
# 测试域名解析
ping www.camellia.ac.cn

# 应该返回 47.97.77.163
```

---

## 🔧 常见问题

### Q1: 域名访问404？
**A:** 检查 nginx 配置中的 server_name 是否正确：
```bash
ssh root@47.97.77.163
docker exec -it admin-frontend cat /etc/nginx/conf.d/default.conf | grep server_name
# 应该显示：server_name www.camellia.ac.cn;
```

### Q2: 端口被占用？
**A:** 检查并停止占用端口的进程：
```bash
# 在服务器上
lsof -i :80
lsof -i :10001
kill -9 <PID>
```

### Q3: Docker 构建失败？
**A:** 清理并重建：
```bash
cd /opt/calculator-service
docker-compose down
docker system prune -a
docker-compose up -d --build
```

---

## 📝 快速命令参考

### 服务管理
```bash
# 启动
docker-compose up -d

# 停止
docker-compose down

# 重启
docker-compose restart

# 查看状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 单独查看某个服务日志
docker-compose logs -f admin-frontend
docker-compose logs -f calculator-service
```

### 测试接口
```bash
# 测试管理后台
curl http://www.camellia.ac.cn

# 测试API
curl http://www.camellia.ac.cn:10001/api/v1/admin/dashboard
```

---

## 🎯 推荐操作顺序

1. **立即操作：** 使用 FileZilla 上传文件（方式1）
2. **SSH 到服务器部署**
3. **配置 SSH 密钥**（方便以后部署）
4. **配置域名 DNS**
5. **测试访问**

---

*需要帮助？查看详细日志：*
```bash
ssh root@47.97.77.163 'cd /opt/calculator-service && docker-compose logs'
```
