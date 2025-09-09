# 微信登录配置说明

## 🔧 问题解决指南

### 1. 域名校验问题解决

**错误信息**：
```
具未校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书
```

**解决方案A - 开发者工具配置（推荐）**：
1. 打开微信开发者工具
2. 点击右上角的"详情"按钮
3. 在"本地设置"标签页中
4. **勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"**
5. 保存设置并重新编译

**解决方案B - 配置合法域名**：
1. 登录微信公众平台（mp.weixin.qq.com）
2. 进入"开发" > "开发管理" > "开发设置"
3. 在"服务器域名"中添加：
   - request合法域名：`https://your-domain.com`
   - 如果使用HTTPS，需要有效的SSL证书

### 2. 后端服务器配置

**当前配置**：
- 端口：8080
- API路径：`/oauth/wx-app`
- 支持CORS跨域请求

**启动服务器**：
```bash
node server-example.js
```

**服务器状态检查**：
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"code":"test","userInfo":{"nickName":"测试"}}' \
  http://172.26.23.227:8080/oauth/wx-app
```

### 3. 微信小程序配置

**需要配置的信息**：
- AppID：`wx5e4f4b52fb310b35`
- AppSecret：在 `server-example.js` 中配置

**获取微信小程序配置**：
1. 登录微信公众平台
2. 进入"开发" > "开发设置"
3. 获取 AppID 和 AppSecret

### 4. 常见问题

**Q: 502 Bad Gateway 错误**
- A: 后端服务器未启动，运行 `node server-example.js`

**Q: invalid code 错误**  
- A: 正常现象，需要真实的微信登录code才能成功

**Q: 网络超时**
- A: 检查服务器IP地址和端口是否正确

**Q: 授权弹窗不显示**
- A: 已修复，现在使用模态弹窗方式

## 🚀 测试流程

1. **启动后端服务器**
   ```bash
   node server-example.js
   ```

2. **配置开发者工具**
   - 勾选"不校验合法域名"选项

3. **测试登录流程**
   - 点击"微信登录"
   - 在弹窗中选择头像和输入昵称
   - 点击"确认登录"

## 📱 生产环境部署

1. **域名配置**
   - 购买域名和SSL证书
   - 在微信公众平台配置合法域名

2. **服务器部署**
   - 使用PM2或Docker部署
   - 配置HTTPS和反向代理

3. **安全配置**
   - 不要在客户端暴露AppSecret
   - 使用环境变量管理敏感信息