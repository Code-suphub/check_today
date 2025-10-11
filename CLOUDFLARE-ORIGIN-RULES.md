# Cloudflare Origin Rules 配置指南

## 🎯 当前状态
- ✅ SSL证书配置正常
- ✅ 本地服务器运行正常 (localhost:8080)
- ❌ Cloudflare无法连接到源服务器 (521错误)

## 🔧 Cloudflare配置步骤

### 步骤1：创建Origin Rules

1. **登录 [Cloudflare Dashboard](https://dash.cloudflare.com)**

2. **选择域名 `mac.camellia.ac.cn`**

3. **导航到 Rules → Origin Rules**

4. **点击 "Create rule"**

5. **配置规则**：
   ```
   规则名称: wechat-miniprogram-api
   
   When (条件):
   - Field: Hostname
   - Operator: equals  
   - Value: mac.camellia.ac.cn
   
   Then (动作):
   - Destination Port: 8080
   - Host Header: preserve incoming
   ```

6. **保存并部署规则**

### 步骤2：检查SSL/TLS设置

1. **进入 SSL/TLS → Overview**

2. **选择加密模式**：
   ```
   推荐: Full (strict) 
   - 如果你的源服务器有有效SSL证书
   
   备选: Full
   - 如果源服务器使用自签名证书或HTTP
   ```

### 步骤3：验证DNS设置

1. **进入 DNS → Records**

2. **确认A记录**：
   ```
   Type: A
   Name: @ 或 mac.camellia.ac.cn
   Content: 你的服务器IP地址
   Proxy status: 🧡 Proxied (已代理)
   ```

## 🚀 替代配置方案

### 方案A：使用Page Rules（如果Origin Rules不可用）

1. **进入 Rules → Page Rules**
2. **创建规则**：
   ```
   URL: mac.camellia.ac.cn/*
   Settings:
   - Resolve Override: your-server-ip:8080
   ```

### 方案B：在服务器配置Nginx反向代理

```nginx
server {
    listen 80;
    server_name mac.camellia.ac.cn;
    
    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 🔍 测试验证

### 配置完成后测试

```bash
# 等待2-3分钟让Cloudflare配置生效，然后测试
curl https://mac.camellia.ac.cn/oauth/wx-app \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"code":"test","userInfo":{"nickName":"测试用户"}}'

# 期望响应（正常）：
# {"success":false,"message":"微信API错误: invalid code, rid: xxx (40029)"}
```

### 如果仍然有521错误

1. **检查服务器防火墙**：
   ```bash
   # 确保8080端口开放
   sudo ufw allow 8080
   
   # 或者
   sudo iptables -A INPUT -p tcp --dport 8080 -j ACCEPT
   ```

2. **检查服务器监听地址**：
   ```javascript
   // server-example.js 确保监听所有接口
   app.listen(8080, '0.0.0.0', () => {
     console.log('服务器监听 0.0.0.0:8080');
   });
   ```

3. **检查源服务器IP**：
   - 确认Cloudflare DNS记录指向正确的服务器IP

## 📱 小程序配置

配置完成后，小程序将使用：
```javascript
BASE_URL: 'https://mac.camellia.ac.cn'  // 标准443端口，通过Cloudflare代理到8080
```

## 🎯 微信公众平台配置

在 [微信公众平台](https://mp.weixin.qq.com) 添加合法域名：
```
开发 → 开发管理 → 开发设置 → 服务器域名

request合法域名:
mac.camellia.ac.cn
```

## 🔧 故障排查

### 常见问题

1. **521错误持续**
   - 检查Origin Rules配置
   - 确认服务器IP地址正确
   - 验证8080端口可访问

2. **525 SSL错误**  
   - 更改SSL模式为 "Full" 而不是 "Full (strict)"

3. **522连接超时**
   - 检查防火墙设置
   - 确认服务器运行状态

### 调试命令

```bash
# 检查服务器状态
netstat -tlnp | grep :8080
curl http://localhost:8080/oauth/wx-app -X POST -d '{"code":"test"}'

# 检查外部连接
curl http://your-server-ip:8080/oauth/wx-app -X POST -d '{"code":"test"}'
```

完成Cloudflare配置后，等待2-3分钟让配置生效，然后测试连接！