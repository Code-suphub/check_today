# Cloudflare SSL配置修复指南

## 🔍 问题诊断结果

### 当前状态
- ✅ 域名已配置HTTPS（通过Cloudflare）
- ❌ 521错误：Cloudflare无法连接到源服务器
- 🔄 需要配置Cloudflare的Origin Server设置

## 🔧 修复步骤

### 第1步：检查源服务器状态

#### 确保你的服务器运行正常
```bash
# 在你的服务器上检查8080端口
netstat -tlnp | grep :8080
# 或
ss -tlnp | grep :8080

# 启动Node.js服务器（如果没有运行）
node server-example.js

# 测试本地连接
curl http://localhost:8080/oauth/wx-app -X POST -H "Content-Type: application/json" -d '{"code":"test"}'
```

### 第2步：配置Cloudflare设置

#### 在Cloudflare控制台进行以下配置：

1. **登录Cloudflare Dashboard**
   - 进入 `mac.camellia.ac.cn` 域名管理

2. **SSL/TLS配置**
   ```
   SSL/TLS > Overview
   选择加密模式：
   - 🔄 Full (strict) - 推荐（需要有效的SSL证书）
   - 🔄 Full - 如果源服务器证书自签名
   ```

3. **DNS配置**
   ```
   DNS > Records
   确保有以下记录：
   Type: A
   Name: @ 或 mac.camellia.ac.cn
   Content: 你的服务器IP地址
   Proxy status: 🧡 Proxied（启用代理）
   ```

4. **Origin Rules配置**
   ```
   Rules > Origin Rules > Create Rule
   - When: Hostname equals mac.camellia.ac.cn
   - Then: 
     - Destination Port: 8080
     - Host Header: 保持原始或设置为mac.camellia.ac.cn
   ```

### 第3步：更新服务器配置

#### 选项A：使用HTTP（源服务器到Cloudflare）
```javascript
// server-example.js 保持HTTP
const PORT = process.env.PORT || 8080;
app.listen(PORT, '0.0.0.0', () => {  // 监听所有网络接口
  console.log(`🚀 服务器启动成功，端口: ${PORT}`);
});
```

#### 选项B：配置服务器SSL证书
```javascript
const https = require('https');
const fs = require('fs');

// SSL配置
const options = {
  key: fs.readFileSync('/path/to/your/private.key'),
  cert: fs.readFileSync('/path/to/your/certificate.crt')
};

https.createServer(options, app).listen(8080, '0.0.0.0', () => {
  console.log('🚀 HTTPS服务器启动成功，端口: 8080');
});
```

### 第4步：防火墙配置

#### 确保8080端口开放
```bash
# Ubuntu/Debian
sudo ufw allow 8080

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload

# 检查端口状态
sudo netstat -tlnp | grep :8080
```

### 第5步：测试连接

#### 从服务器内部测试
```bash
# 测试本地服务
curl http://localhost:8080/oauth/wx-app -X POST -H "Content-Type: application/json" -d '{"code":"test"}'

# 测试外部访问
curl http://your-server-ip:8080/oauth/wx-app -X POST -H "Content-Type: application/json" -d '{"code":"test"}'
```

#### 从外部测试
```bash
# 测试Cloudflare代理
curl https://mac.camellia.ac.cn/oauth/wx-app -X POST -H "Content-Type: application/json" -d '{"code":"test"}'
```

## 🎯 推荐配置

### Cloudflare设置
```
SSL/TLS Mode: Full
Origin Rules: 
- Destination Port: 8080
- Host Header: mac.camellia.ac.cn
```

### 服务器配置
```javascript
// 简单HTTP配置（推荐）
app.listen(8080, '0.0.0.0', () => {
  console.log('🚀 服务器运行在 http://0.0.0.0:8080');
});
```

### 小程序配置
```javascript
// backend/config.js
[ENV.PRODUCTION]: {
  BASE_URL: 'https://mac.camellia.ac.cn',  // 使用标准443端口
  WS_URL: 'wss://mac.camellia.ac.cn',
  DESCRIPTION: '生产环境 - Cloudflare代理'
}
```

## 🔄 替代方案

### 如果8080端口有问题，使用标准端口

#### 方案1：使用80端口
```javascript
const PORT = process.env.PORT || 80;  // 需要root权限
```

#### 方案2：使用443端口（HTTPS）
```javascript
const PORT = process.env.PORT || 443;  // 需要SSL证书和root权限
```

#### 方案3：使用其他端口
```javascript
const PORT = process.env.PORT || 3000;  // 然后在Cloudflare配置Origin Rules
```

## 🚀 快速修复步骤

1. **检查服务器**
   ```bash
   node server-example.js  # 确保服务器运行
   ```

2. **配置Cloudflare**
   - SSL模式：Full
   - Origin Rules：指向8080端口

3. **测试连接**
   ```bash
   curl https://mac.camellia.ac.cn/oauth/wx-app -X POST -H "Content-Type: application/json" -d '{"code":"test"}'
   ```

4. **更新小程序配置**
   ```javascript
   BASE_URL: 'https://mac.camellia.ac.cn'  // 移除端口号
   ```

## 🔧 调试命令

```bash
# 检查服务器日志
tail -f /var/log/nginx/error.log
journalctl -u your-app-service -f

# 检查网络连接
ping mac.camellia.ac.cn
telnet mac.camellia.ac.cn 8080

# 检查DNS解析
dig mac.camellia.ac.cn
nslookup mac.camellia.ac.cn
```

你的服务器当前运行在哪里？我可以帮你进行具体的配置！