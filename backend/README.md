# 🔧 Backend配置管理

统一管理小程序后端API接口配置和域名设置。

## 📁 文件结构

```
backend/
├── config.js          # 核心配置文件
├── api.js             # API封装调用
├── auth.json          # OpenAPI文档
└── README.md          # 说明文档
```

## 📝 配置文件说明

### config.js - 核心配置

- **环境管理**: 自动识别开发/测试/生产环境
- **域名配置**: 不同环境使用不同的API地址
- **接口路径**: 统一管理所有API端点
- **便捷方法**: 提供简化的URL获取方法

### api.js - API封装

- **统一请求**: 封装wx.request，统一处理
- **自动认证**: 自动添加Authorization头
- **错误处理**: 统一的错误处理和重试机制
- **分类方法**: 按功能分类的API调用方法

## 🚀 使用方法

### 1. 基础配置

```javascript
// 在页面中引入
const { authApi, userApi, passwordApi, config } = require('../../backend/api.js');

// 查看当前配置
config.logCurrentConfig();
```

### 2. API调用示例

#### 登录
```javascript
// 用户名密码登录
authApi.passwordLogin({
  username: 'test_user',
  password: 'password123'
}, {
  success: (res) => {
    console.log('登录成功', res.data);
  },
  fail: (err) => {
    console.log('登录失败', err);
  }
});

// 微信登录
authApi.wechatLogin({
  code: 'wx_code',
  userInfo: userInfo
}, {
  success: (res) => {
    console.log('微信登录成功', res.data);
  }
});
```

#### 用户管理
```javascript
// 获取用户信息
userApi.getInfo({
  success: (res) => {
    console.log('用户信息', res.data);
  }
});

// 更新用户资料
userApi.updateProfile({
  nickname: '新昵称',
  email: 'new@email.com'
}, {
  success: (res) => {
    console.log('更新成功', res.data);
  }
});
```

#### 密码管理
```javascript
// 发送验证码
passwordApi.sendCode({
  email: 'user@example.com'
}, {
  success: (res) => {
    console.log('验证码已发送', res.data);
  }
});

// 重置密码
passwordApi.reset({
  email: 'user@example.com',
  newPassword: 'newPassword123',
  verificationCode: '123456'
}, {
  success: (res) => {
    console.log('密码重置成功', res.data);
  }
});
```

### 3. 环境配置

#### 开发环境
- **域名**: `http://172.26.23.227:8080`
- **特点**: 使用IP地址，需要在开发工具中跳过域名校验
- **用途**: 本地开发测试

#### 测试环境
- **域名**: `https://test-api.your-domain.com`
- **特点**: 可以使用内网穿透或测试域名
- **用途**: 功能测试和集成测试

#### 生产环境
- **域名**: `https://api.your-domain.com`
- **特点**: 正式的HTTPS域名
- **用途**: 线上正式环境

## 🔄 配置修改

### 修改域名
在 `config.js` 中修改 `DOMAINS` 配置：

```javascript
const DOMAINS = {
  [ENV.DEVELOPMENT]: {
    BASE_URL: 'http://your-new-ip:8080',  // 修改开发环境域名
    // ...
  }
};
```

### 添加新接口
在 `config.js` 中的 `API_PATHS` 添加新路径：

```javascript
const API_PATHS = {
  USER: {
    // 现有接口...
    NEW_ENDPOINT: '/user/new-endpoint'  // 添加新接口
  }
};
```

在 `api.js` 中添加对应的调用方法：

```javascript
const userApi = {
  // 现有方法...
  newMethod: (data, options = {}) => {
    return request('USER', 'NEW_ENDPOINT', {
      method: 'POST',
      data: data,
      needAuth: true,
      ...options
    });
  }
};
```

## 📋 完整API列表

| 分类 | 方法 | 端点 | 说明 |
|-----|------|------|------|
| **认证** | passwordLogin | /oauth/password | 用户名密码登录 |
| | wechatLogin | /oauth/wx-app | 微信小程序登录 |
| | refreshToken | /oauth/refresh | 刷新令牌 |
| | logout | /oauth/revoke | 退出登录 |
| **用户** | getInfo | /user/info | 获取用户信息 |
| | register | /user/register | 用户注册 |
| | updateProfile | /user/profile | 更新用户资料 |
| | changePassword | /user/password | 修改密码 |
| **密码** | sendCode | /password/send-code | 发送验证码 |
| | reset | /password/reset-pwd | 重置密码 |
| **测试** | ping | /test/ping | 测试连接 |

## ✨ 优势特性

1. **集中管理**: 所有配置集中在一个地方
2. **环境自适应**: 根据小程序环境自动切换配置
3. **类型安全**: 明确的API分类和方法
4. **错误处理**: 统一的错误处理机制
5. **易于维护**: 新增接口只需在配置文件中添加
6. **调试友好**: 详细的日志输出
7. **向后兼容**: 不影响现有代码结构

使用这套配置系统，可以让您的小程序API管理更加规范和便捷！