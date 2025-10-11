# SSL配置诊断与修复指南

## 🔍 问题诊断

### 当前问题分析
- `https://mac.camellia.ac.cn:8080` SSL连接失败
- 错误：`tlsv1 alert protocol version`
- 说明8080端口SSL配置有问题

### 诊断步骤

#### 1. 检查端口和SSL状态
```bash
# 检查端口开放状态
nmap -p 443,8080 mac.camellia.ac.cn

# 检查443端口SSL（通常工作正常）
curl -I https://mac.camellia.ac.cn

# 检查8080端口SSL（当前有问题）
curl -k -I https://mac.camellia.ac.cn:8080

# 查看SSL证书详情
openssl s_client -connect mac.camellia.ac.cn:443 -servername mac.camellia.ac.cn
```

#### 2. 检查服务器配置
```bash
# 检查Nginx配置
sudo nginx -t
sudo systemctl status nginx

# 检查是否有8080端口的配置
sudo grep -r "8080" /etc/nginx/

# 检查防火墙设置
sudo ufw status
sudo iptables -L | grep 8080
```

## 🔧 修复方案

### 方案1：Nginx反向代理配置（推荐）

#### 创建Nginx配置文件
```bash
sudo nano /etc/nginx/sites-available/wechat-miniprogram
```

#### 配置内容
```nginx
server {
    listen 80;
    server_name mac.camellia.ac.cn;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name mac.camellia.ac.cn;
    
    # SSL证书配置（使用现有证书）
    ssl_certificate /etc/letsencrypt/live/mac.camellia.ac.cn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mac.camellia.ac.cn/privkey.pem;
    
    # SSL安全配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-SHA384:ECDHE-RSA-AES128-SHA256;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 5m;
    
    # 微信小程序API代理
    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # CORS配置（微信小程序需要）
        add_header Access-Control-Allow-Origin * always;
        add_header Access-Control-Allow-Methods 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header Access-Control-Allow-Headers 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range,Authorization' always;
        
        # 处理预检请求
        if ($request_method = 'OPTIONS') {
            add_header Access-Control-Allow-Origin * always;
            add_header Access-Control-Allow-Methods 'GET, POST, PUT, DELETE, OPTIONS' always;
            add_header Access-Control-Allow-Headers 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range,Authorization' always;
            add_header Content-Length 0;
            add_header Content-Type text/plain;
            return 204;
        }
    }
}
```

#### 启用配置
```bash
# 启用网站配置
sudo ln -s /etc/nginx/sites-available/wechat-miniprogram /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重新加载Nginx
sudo systemctl reload nginx
```

### 方案2：Node.js直接配置SSL

#### 修改server-example.js支持HTTPS
```javascript
const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// ... 现有的路由配置 ...

// HTTPS配置
const options = {
  key: fs.readFileSync('/etc/letsencrypt/live/mac.camellia.ac.cn/privkey.pem'),
  cert: fs.readFileSync('/etc/letsencrypt/live/mac.camellia.ac.cn/fullchain.pem')
};

// 启动HTTPS服务器
const PORT = process.env.PORT || 8080;
https.createServer(options, app).listen(PORT, () => {
  console.log(`🚀 HTTPS服务器启动成功，端口: ${PORT}`);
  console.log(`💡 访问地址: https://mac.camellia.ac.cn:${PORT}`);
});
```

### 方案3：使用端口443（标准HTTPS端口）

#### 更新配置使用443端口
```javascript
// backend/config.js
[ENV.PRODUCTION]: {
  BASE_URL: 'https://mac.camellia.ac.cn',  // 移除端口号，使用默认443
  WS_URL: 'wss://mac.camellia.ac.cn',
  DESCRIPTION: '生产环境'
}
```

## 🔍 诊断命令

### 检查SSL证书位置
```bash
# 查找SSL证书文件
sudo find /etc -name "*.pem" | grep mac.camellia.ac.cn

# 检查Let's Encrypt证书
sudo ls -la /etc/letsencrypt/live/mac.camellia.ac.cn/

# 验证证书有效期
sudo openssl x509 -in /etc/letsencrypt/live/mac.camellia.ac.cn/fullchain.pem -text -noout | grep -A 2 "Validity"
```

### 检查端口使用情况
```bash
# 查看8080端口使用情况
sudo netstat -tlnp | grep :8080
sudo ss -tlnp | grep :8080

# 查看443端口使用情况
sudo netstat -tlnp | grep :443
```

## 🚀 推荐修复步骤

### 步骤1：诊断当前状态
```bash
# 运行诊断命令
curl -I https://mac.camellia.ac.cn
nmap -p 443,8080 mac.camellia.ac.cn
sudo nginx -t
```

### 步骤2：选择修复方案
- **推荐**：方案1（Nginx反向代理）
- 优势：利用现有SSL证书，配置简单，安全性好

### 步骤3：配置并测试
```bash
# 配置完成后测试
curl -X POST -H "Content-Type: application/json" \
  -d '{"code":"test","userInfo":{"nickName":"测试"}}' \
  https://mac.camellia.ac.cn/oauth/wx-app
```

### 步骤4：更新小程序配置
```javascript
// 如果使用443端口，更新配置
[ENV.PRODUCTION]: {
  BASE_URL: 'https://mac.camellia.ac.cn',  // 不需要端口号
  WS_URL: 'wss://mac.camellia.ac.cn',
  DESCRIPTION: '生产环境'
}
```

## 💡 注意事项

1. **端口冲突**：如果443端口已被使用，考虑使用其他端口
2. **防火墙**：确保所需端口已开放
3. **证书权限**：确保Node.js进程能读取证书文件
4. **域名解析**：确认DNS解析正确指向你的服务器

## 🔧 调试工具

```bash
# 实时查看Nginx日志
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# 测试SSL配置
openssl s_client -connect mac.camellia.ac.cn:443 -servername mac.camellia.ac.cn

# 检查证书链
curl -vvI https://mac.camellia.ac.cn
```

需要我帮你执行哪个方案？我可以协助你逐步配置！