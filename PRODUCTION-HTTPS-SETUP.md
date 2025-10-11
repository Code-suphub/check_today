# 微信小程序生产环境HTTPS配置指南

## 🚨 当前问题
- `mac.camellia.ac.cn:8080` SSL证书配置有问题
- 微信小程序要求HTTPS协议
- 需要配置有效的SSL证书

## 🎯 生产环境解决方案

### 方案1：修复当前域名SSL配置（推荐）

#### 步骤1：检查SSL证书状态
```bash
# 检查证书有效性
openssl s_client -connect mac.camellia.ac.cn:443 -servername mac.camellia.ac.cn

# 检查端口8080的SSL配置
openssl s_client -connect mac.camellia.ac.cn:8080 -servername mac.camellia.ac.cn
```

#### 步骤2：配置Nginx反向代理
创建Nginx配置文件 `/etc/nginx/sites-available/wechat-app`：

```nginx
server {
    listen 80;
    server_name mac.camellia.ac.cn;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name mac.camellia.ac.cn;
    
    # SSL证书配置
    ssl_certificate /path/to/your/fullchain.pem;
    ssl_certificate_key /path/to/your/privkey.pem;
    
    # SSL安全配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_prefer_server_ciphers off;
    
    # API代理配置
    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS配置（微信小程序需要）
        add_header Access-Control-Allow-Origin * always;
        add_header Access-Control-Allow-Methods 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header Access-Control-Allow-Headers 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range,Authorization' always;
        
        # 处理预检请求
        if ($request_method = 'OPTIONS') {
            return 204;
        }
    }
}
```

#### 步骤3：启用Nginx配置
```bash
# 启用配置
sudo ln -s /etc/nginx/sites-available/wechat-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 步骤4：申请SSL证书（如果没有）
```bash
# 使用Let's Encrypt免费证书
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d mac.camellia.ac.cn
```

### 方案2：使用内网穿透（快速方案）

#### 使用ngrok
```bash
# 安装ngrok
brew install ngrok  # macOS
# 或 sudo apt install ngrok  # Ubuntu

# 启动隧道
ngrok http 8080

# 会得到类似 https://abc123.ngrok.io 的HTTPS地址
```

#### 更新配置使用ngrok域名
```javascript
// backend/config.js
[ENV.PRODUCTION]: {
  BASE_URL: 'https://abc123.ngrok.io',  // 使用ngrok提供的HTTPS地址
  WS_URL: 'wss://abc123.ngrok.io',
  DESCRIPTION: '生产环境 - ngrok隧道'
}
```

### 方案3：使用Cloudflare Tunnel

#### 安装cloudflared
```bash
# 下载并安装
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64.tgz | tar -xzC /usr/local/bin/
chmod +x /usr/local/bin/cloudflared
```

#### 创建隧道
```bash
# 登录Cloudflare
cloudflared tunnel login

# 创建隧道
cloudflared tunnel create wechat-app

# 配置隧道
echo "url: http://localhost:8080
tunnel: wechat-app
credentials-file: ~/.cloudflared/your-tunnel-id.json" > ~/.cloudflared/config.yml

# 运行隧道
cloudflared tunnel run wechat-app
```

## 🔧 配置更新

### 更新后端配置
```javascript
// backend/config.js - 根据选择的方案更新
const DOMAINS = {
  [ENV.PRODUCTION]: {
    // 方案1：修复后的原域名
    BASE_URL: 'https://mac.camellia.ac.cn',
    WS_URL: 'wss://mac.camellia.ac.cn',
    
    // 方案2：ngrok隧道
    // BASE_URL: 'https://abc123.ngrok.io',
    // WS_URL: 'wss://abc123.ngrok.io',
    
    // 方案3：Cloudflare Tunnel
    // BASE_URL: 'https://wechat-app.your-domain.com',
    // WS_URL: 'wss://wechat-app.your-domain.com',
    
    DESCRIPTION: '生产环境'
  }
};
```

### 更新小程序配置
在 `backend/config.js` 中设置正确的环境：
```javascript
const getCurrentEnv = () => {
  // 强制使用生产环境
  return ENV.PRODUCTION;
  
  // 或者根据实际环境自动判断
  try {
    const accountInfo = wx.getAccountInfoSync();
    const envVersion = accountInfo.miniProgram.envVersion;
    return envVersion === 'release' ? ENV.PRODUCTION : ENV.DEVELOPMENT;
  } catch (error) {
    return ENV.PRODUCTION;
  }
};
```

## 📱 微信公众平台配置

### 配置合法域名
1. 登录 [微信公众平台](https://mp.weixin.qq.com)
2. 进入"开发" > "开发管理" > "开发设置"
3. 在"服务器域名"配置中添加：

```
request合法域名:
- mac.camellia.ac.cn
或
- abc123.ngrok.io (如果使用ngrok)
或  
- wechat-app.your-domain.com (如果使用Cloudflare)

socket合法域名:
- 同上 (WebSocket连接)
```

## 🚀 部署步骤

### 1. 选择方案并配置HTTPS
### 2. 更新配置文件
### 3. 在微信公众平台配置域名
### 4. 测试HTTPS连接
### 5. 发布小程序

## 🔍 测试验证

### 测试HTTPS连接
```bash
# 测试API接口
curl -X POST -H "Content-Type: application/json" \
  -d '{"code":"test","userInfo":{"nickName":"测试"}}' \
  https://your-domain.com/oauth/wx-app

# 应该返回JSON响应，不应该有SSL错误
```

### 小程序测试
1. 确保不勾选"不校验合法域名"
2. 使用真机预览测试
3. 验证微信登录流程

## 💡 推荐部署方案

**快速上线**：使用ngrok（方案2）
- ✅ 5分钟内完成配置
- ✅ 提供有效的HTTPS证书
- ⚠️ 域名会变化（重启后）

**长期部署**：修复SSL配置（方案1）
- ✅ 使用固定域名
- ✅ 完全控制SSL配置
- ⚠️ 需要服务器管理权限

选择哪个方案？我可以帮你详细配置！