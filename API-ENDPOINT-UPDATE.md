# 🔄 API接口更新修复

## ❌ 问题描述
```
发送验证码响应: {
  code: 400, 
  message: "此接口已废弃，请使用 POST /password/send-code 发送验证码", 
  data: null, 
  timestamp: 1757074082651
}
```

## ✅ 修复内容

### 1. **发送验证码接口更新**
- **旧接口**: `/user/send-reset-code` ❌
- **新接口**: `/password/send-code` ✅

### 2. **重置密码接口更新**
- **旧接口**: `/user/reset-pwd` ❌ 
- **新接口**: `/password/reset-pwd` ✅

## 🔧 修复的代码

### 发送验证码
```javascript
// 修复前
wx.request({
  url: `${this.data.apiBaseUrl}/user/send-reset-code`,
  // ...
});

// 修复后  
wx.request({
  url: `${this.data.apiBaseUrl}/password/send-code`,
  // ...
});
```

### 重置密码
```javascript
// 修复前
wx.request({
  url: `${this.data.apiBaseUrl}/user/reset-pwd`,
  // ...
});

// 修复后
wx.request({
  url: `${this.data.apiBaseUrl}/password/reset-pwd`, 
  // ...
});
```

## 📋 更新后的完整API列表

| 功能 | 接口路径 | 方法 | 状态 |
|-----|----------|------|------|
| 用户名密码登录 | `/oauth/password` | POST | ✅ |
| 微信小程序登录 | `/oauth/wx-app` | POST | ✅ |
| 获取用户信息 | `/user/info` | GET | ✅ |
| 退出登录 | `/oauth/revoke` | DELETE | ✅ |
| 刷新令牌 | `/oauth/refresh` | POST | ✅ |
| 用户注册 | `/user/register` | POST | ✅ |
| 修改密码 | `/user/password` | PUT | ✅ |
| **发送验证码** | **`/password/send-code`** | **POST** | **✅ 已修复** |
| **重置密码** | **`/password/reset-pwd`** | **POST** | **✅ 已修复** |

## 🧪 测试建议

### 重置密码流程测试
1. **进入重置密码页面**：点击"忘记密码？"
2. **输入邮箱**：`a54983334@163.com`
3. **发送验证码**：点击"发送验证码"按钮
4. **查看响应**：应该看到"验证码已发送"的成功提示
5. **输入验证码和新密码**：完成重置流程

### 预期结果
- ✅ 发送验证码成功，返回code: 200
- ✅ 重置密码功能正常工作
- ✅ 无接口废弃错误提示

## 📝 注意事项

- **接口路径已修正**：符合后端最新API规范
- **功能逻辑不变**：用户体验保持一致  
- **向后兼容**：不影响其他已有功能
- **错误处理**：保留完整的错误提示机制

现在重置密码功能应该可以正常工作了！