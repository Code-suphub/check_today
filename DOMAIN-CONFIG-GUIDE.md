# 微信小程序域名配置指南

## 🚨 当前问题
```
http://mac.camellia.ac.cn:8080 不在以下 request 合法域名列表中
```

## 🔧 解决方案

### 方案1：开发者工具跳过域名校验（推荐用于开发调试）

**步骤**：
1. 打开微信开发者工具
2. 点击右上角的"详情"按钮
3. 选择"本地设置"标签页
4. ✅ **勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"**
5. 保存设置并重新编译项目

**优点**：
- ✅ 快速解决，立即生效
- ✅ 适用于开发和调试阶段
- ✅ 无需额外配置

**缺点**：
- ❌ 只在开发者工具中有效
- ❌ 真机预览仍然会有域名限制

---

### 方案2：配置微信小程序合法域名（用于生产环境）

**步骤**：
1. 登录 [微信公众平台](https://mp.weixin.qq.com)
2. 进入"开发" > "开发管理" > "开发设置"
3. 找到"服务器域名"配置
4. 在"request合法域名"中添加：`mac.camellia.ac.cn`

**注意事项**：
- ⚠️ **必须使用HTTPS协议**，微信不允许HTTP域名
- ⚠️ 需要有效的SSL证书
- ⚠️ 每月只能修改5次域名配置

**当前问题**：
- ❌ `mac.camellia.ac.cn:8080` 没有SSL证书
- ❌ 无法使用HTTPS协议

---

### 方案3：配置SSL证书（推荐用于正式部署）

**步骤**：
1. 为 `mac.camellia.ac.cn` 申请SSL证书
2. 在服务器上配置HTTPS
3. 修改配置使用HTTPS协议
4. 在微信公众平台添加合法域名

**SSL证书获取**：
- [Let's Encrypt](https://letsencrypt.org/) - 免费证书
- [阿里云SSL](https://www.aliyun.com/product/cas) - 商业证书
- [腾讯云SSL](https://cloud.tencent.com/product/ssl) - 商业证书

---

### 方案4：使用内网穿透（临时解决方案）

**工具推荐**：
- [ngrok](https://ngrok.com/) - 提供HTTPS隧道
- [natapp](https://natapp.cn/) - 国内工具
- [花生壳](https://www.oray.com/) - 国内工具

**使用示例**（ngrok）：
```bash
# 安装ngrok
brew install ngrok

# 启动隧道（指向本地8080端口）
ngrok http 8080

# 会得到类似 https://abc123.ngrok.io 的HTTPS地址
```

---

## 📋 当前配置状态

**后端服务器**：
- 地址：`http://mac.camellia.ac.cn:8080`
- 协议：HTTP（无SSL证书）
- 状态：运行正常

**微信小程序**：
- 环境：开发环境
- 域名校验：启用中（导致错误）
- 建议：跳过域名校验进行开发

## 🎯 推荐解决步骤

### 立即解决（开发阶段）
1. **在微信开发者工具中跳过域名校验**
2. 继续开发和调试功能

### 长期解决（生产部署）
1. **申请SSL证书**
2. **配置HTTPS服务**
3. **在微信公众平台添加合法域名**
4. **完整测试HTTPS连接**

## ⚡ 快速命令

**检查HTTP连接**：
```bash
curl -I http://mac.camellia.ac.cn:8080
```

**检查HTTPS连接**：
```bash
curl -k -I https://mac.camellia.ac.cn:8080
```

**测试API接口**：
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"code":"test","userInfo":{"nickName":"测试"}}' \
  http://mac.camellia.ac.cn:8080/oauth/wx-app
```