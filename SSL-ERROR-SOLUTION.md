# SSL协议错误解决方案

## 🚨 错误信息
```
POST https://mac.camellia.ac.cn:8080/oauth/wx-app net::ERR_SSL_PROTOCOL_ERROR
```

## 🔍 问题原因
- 配置使用了HTTPS协议
- 但服务器 `mac.camellia.ac.cn:8080` 没有SSL证书
- 导致SSL握手失败

## ✅ 解决方案

### 方案1：使用HTTP协议（已实施）

**修改配置文件** `backend/config.js`：
```javascript
[ENV.DEVELOPMENT]: {
  BASE_URL: 'http://mac.camellia.ac.cn:8080',  // 改为HTTP
  WS_URL: 'ws://mac.camellia.ac.cn:8080',      // 改为WS
  DESCRIPTION: '开发环境 - HTTP协议'
}
```

**微信开发者工具设置**：
1. 点击右上角"详情"
2. 选择"本地设置"
3. ✅ 勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
4. 重新编译项目

### 方案2：配置SSL证书（长期方案）

**步骤1：申请SSL证书**
```bash
# 使用Let's Encrypt免费证书
sudo apt-get install certbot
sudo certbot certonly --standalone -d mac.camellia.ac.cn
```

**步骤2：配置Nginx反向代理**
```nginx
server {
    listen 443 ssl;
    server_name mac.camellia.ac.cn;
    
    ssl_certificate /etc/letsencrypt/live/mac.camellia.ac.cn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mac.camellia.ac.cn/privkey.pem;
    
    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

**步骤3：更新配置使用HTTPS**
```javascript
BASE_URL: 'https://mac.camellia.ac.cn:8080'
```

### 方案3：使用内网穿透（临时方案）

**使用ngrok获得HTTPS域名**：
```bash
# 安装ngrok
brew install ngrok

# 启动隧道
ngrok http 8080

# 会得到类似 https://abc123.ngrok.io 的HTTPS地址
# 然后在config.js中使用这个地址
```

## 🔧 当前状态

✅ **已修复**：
- 配置改回HTTP协议
- 后端服务器重新启动
- 避免SSL协议错误

⚠️ **注意**：
- 开发环境使用HTTP
- 需要在微信开发者工具中跳过域名校验
- 生产环境建议配置真实的SSL证书

## 🚀 验证步骤

1. **检查配置**：确认使用HTTP协议
2. **重启服务器**：`node server-example.js`
3. **测试API**：
   ```bash
   curl -X POST -H "Content-Type: application/json" \
     -d '{"code":"test","userInfo":{"nickName":"测试"}}' \
     http://mac.camellia.ac.cn:8080/oauth/wx-app
   ```
4. **微信开发者工具**：跳过域名校验
5. **测试登录**：在小程序中测试微信登录

## 📋 后续建议

**开发阶段**：
- 使用HTTP + 跳过域名校验
- 专注功能开发和调试

**生产部署**：
- 配置真实SSL证书
- 在微信公众平台添加合法域名
- 使用HTTPS协议保证安全性