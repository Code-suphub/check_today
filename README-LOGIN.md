# 微信小程序登录实现指南

## 🎯 正确的微信小程序登录流程

### 1. 整体架构

```
小程序端                    服务端                     微信服务器
   |                          |                           |
   |-- wx.login() ----------->|                           |
   |<-- code ------------------|                           |
   |                          |                           |
   |-- 发送 code ------------->|                           |
   |                          |-- jscode2session ------->|
   |                          |<-- openid, session_key ---|
   |                          |                           |
   |<-- 返回 token ------------|                           |
   |                          |                           |
   |-- 后续请求 (带token) ---->|                           |
```

### 2. 详细流程步骤

#### 步骤1: 小程序端获取登录凭证
```javascript
// 小程序端代码
wx.login({
  success: (res) => {
    if (res.code) {
      // 获取到临时登录凭证 code
      this.sendCodeToServer(res.code);
    }
  }
});
```

#### 步骤2: 发送到服务端
```javascript
// 小程序端发送到服务端
wx.request({
  url: 'https://your-server.com/api/wechat/login',
  method: 'POST',
  data: { 
    code: code,
    userInfo: userInfo // 可选，用户授权信息
  },
  success: (res) => {
    // 保存服务端返回的 token
    wx.setStorageSync('token', res.data.token);
  }
});
```

#### 步骤3: 服务端处理
```javascript
// 服务端代码（Node.js）
app.post('/api/wechat/login', async (req, res) => {
  const { code } = req.body;
  
  // 调用微信 jscode2session 接口
  const wxResult = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
    params: {
      appid: 'YOUR_APPID',
      secret: 'YOUR_SECRET', 
      js_code: code,
      grant_type: 'authorization_code'
    }
  });
  
  const { openid, session_key } = wxResult.data;
  
  // 根据 openid 查找或创建用户
  let user = await findUserByOpenid(openid);
  if (!user) {
    user = await createUser({ openid, ...otherInfo });
  }
  
  // 生成自己的 token
  const token = generateJWT(user);
  
  res.json({
    success: true,
    token: token,
    userInfo: user
  });
});
```

## 🚀 快速开始

### 1. 配置微信小程序

1. 登录 [微信公众平台](https://mp.weixin.qq.com)
2. 获取 `AppID` 和 `AppSecret`
3. 配置服务器域名（添加你的服务器域名到请求合法域名）

### 2. 启动服务端

```bash
# 安装依赖
npm install express axios

# 修改配置
# 在 server-example.js 中配置你的 AppID 和 Secret

# 启动服务器
node server-example.js
```

### 3. 修改小程序端代码

```javascript
// 在 sendCodeToServer 方法中修改 URL
sendCodeToServer: function(code, userInfo) {
  wx.request({
    url: 'https://your-domain.com/api/wechat/login', // 改为你的服务器地址
    method: 'POST',
    data: {
      code: code,
      userInfo: userInfo
    },
    success: (res) => {
      if (res.data.success) {
        wx.setStorageSync('token', res.data.data.token);
        wx.setStorageSync('userInfo', res.data.data.userInfo);
        this.handleLoginSuccess(res.data.data.userInfo);
      } else {
        this.handleLoginError(res.data.message);
      }
    },
    fail: (err) => {
      this.handleLoginError('网络请求失败');
    }
  });
}
```

## 📝 重要配置

### 1. 微信小程序配置

在 `project.config.json` 中：
```json
{
  "appid": "你的小程序AppID"
}
```

### 2. 服务端配置

```javascript
const WECHAT_CONFIG = {
  appid: 'wx5e4f4b52fb310b35',  // 你的小程序AppID
  secret: 'YOUR_APP_SECRET'     // 你的小程序Secret
};
```

### 3. 域名配置

在微信公众平台 → 开发 → 开发设置 → 服务器域名中配置：
- `https://your-domain.com` （你的服务器域名）

## 🔒 安全注意事项

1. **Secret 安全**: 
   - AppSecret 只能在服务端使用
   - 不能暴露在小程序端代码中
   
2. **HTTPS**: 
   - 生产环境必须使用 HTTPS
   - 微信小程序只允许 HTTPS 请求

3. **Token 管理**:
   - 设置合理的过期时间
   - 支持 token 刷新机制

4. **数据验证**:
   - 验证所有输入参数
   - 对敏感数据进行加密存储

## 🐛 常见问题

### 1. code 已被使用
- code 只能使用一次
- 每次登录都需要重新调用 wx.login() 获取新的 code

### 2. 40013 invalid appid
- 检查 AppID 是否正确
- 确认 AppID 和 AppSecret 匹配

### 3. 40014 invalid appSecret  
- 检查 AppSecret 是否正确
- AppSecret 可能已重置，需要重新获取

### 4. 域名不合法
- 在微信公众平台配置服务器域名
- 确保域名已备案且使用 HTTPS

## 📚 API 接口文档

### POST /api/wechat/login
微信登录接口

**请求参数:**
```json
{
  "code": "登录凭证",
  "userInfo": {
    "nickName": "用户昵称",
    "avatarUrl": "头像URL",
    "gender": 1,
    "country": "中国",
    "province": "广东",
    "city": "深圳"
  }
}
```

**返回数据:**
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "token": "jwt_token_here",
    "userInfo": {
      "id": "user_123",
      "username": "用户名",
      "avatar": "头像URL",
      "loginTime": 1635123456789
    }
  }
}
```

## 🎉 完成

现在你已经有了一个完整的微信小程序登录系统！

- ✅ 符合微信官方登录流程规范
- ✅ 安全的 token 机制
- ✅ 完整的用户管理
- ✅ 错误处理和日志记录

记得根据你的实际需求调整配置和业务逻辑。