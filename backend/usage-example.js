/**
 * Backend配置系统使用示例
 * 展示如何在页面中使用统一的API配置
 */

// 引入后端配置管理
const { authApi, userApi, passwordApi, testApi, config } = require('./api.js');

// 使用示例页面
Page({
  data: {
    userInfo: null
  },

  onLoad() {
    // 打印当前配置信息
    config.logCurrentConfig();
    
    // 测试连接
    this.testConnection();
  },

  /**
   * 测试连接
   */
  testConnection() {
    testApi.ping({
      success: (res) => {
        console.log('✅ 服务器连接正常', res.data);
      },
      fail: (err) => {
        console.log('❌ 服务器连接失败', err);
      }
    });
  },

  /**
   * 用户名密码登录示例
   */
  loginWithPassword() {
    authApi.passwordLogin({
      username: 'just_for_test',
      password: 'Just_for_test01.'
    }, {
      success: (res) => {
        if (res.data.code === 200) {
          console.log('✅ 登录成功', res.data);
          this.getUserInfo();
        } else {
          console.log('❌ 登录失败', res.data.message);
        }
      },
      fail: (err) => {
        console.log('❌ 登录请求失败', err);
      }
    });
  },

  /**
   * 微信登录示例
   */
  loginWithWechat() {
    // 先获取微信授权
    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: (profileRes) => {
        // 获取微信登录凭证
        wx.login({
          success: (loginRes) => {
            // 调用后端微信登录
            authApi.wechatLogin({
              code: loginRes.code,
              userInfo: profileRes.userInfo
            }, {
              success: (res) => {
                if (res.data.code === 200) {
                  console.log('✅ 微信登录成功', res.data);
                  this.getUserInfo();
                } else {
                  console.log('❌ 微信登录失败', res.data.message);
                }
              }
            });
          }
        });
      }
    });
  },

  /**
   * 获取用户信息示例
   */
  getUserInfo() {
    userApi.getInfo({
      success: (res) => {
        if (res.data.code === 200) {
          console.log('✅ 获取用户信息成功', res.data);
          this.setData({
            userInfo: res.data.data
          });
        } else {
          console.log('❌ 获取用户信息失败', res.data.message);
        }
      },
      fail: (err) => {
        console.log('❌ 获取用户信息请求失败', err);
      }
    });
  },

  /**
   * 用户注册示例
   */
  registerUser() {
    userApi.register({
      username: 'new_user',
      password: 'NewPassword123.',
      confirmPassword: 'NewPassword123.',
      email: 'newuser@example.com',
      phone: '13800138000',
      nickname: '新用户'
    }, {
      success: (res) => {
        if (res.data.code === 200) {
          console.log('✅ 注册成功', res.data);
        } else {
          console.log('❌ 注册失败', res.data.message);
        }
      }
    });
  },

  /**
   * 更新用户资料示例
   */
  updateProfile() {
    userApi.updateProfile({
      nickname: '更新的昵称',
      email: 'updated@example.com',
      phone: '13900139000',
      gender: 1,
      birthday: '1990-01-01'
    }, {
      success: (res) => {
        if (res.data.code === 200) {
          console.log('✅ 更新资料成功', res.data);
        } else {
          console.log('❌ 更新资料失败', res.data.message);
        }
      }
    });
  },

  /**
   * 修改密码示例
   */
  changePassword() {
    userApi.changePassword({
      oldPassword: 'OldPassword123.',
      newPassword: 'NewPassword123.',
      confirmPassword: 'NewPassword123.'
    }, {
      success: (res) => {
        if (res.data.code === 200) {
          console.log('✅ 修改密码成功', res.data);
        } else {
          console.log('❌ 修改密码失败', res.data.message);
        }
      }
    });
  },

  /**
   * 发送验证码示例
   */
  sendVerificationCode() {
    passwordApi.sendCode({
      email: 'user@example.com'
    }, {
      success: (res) => {
        if (res.data.code === 200) {
          console.log('✅ 验证码发送成功', res.data);
        } else {
          console.log('❌ 验证码发送失败', res.data.message);
        }
      }
    });
  },

  /**
   * 重置密码示例
   */
  resetPassword() {
    passwordApi.reset({
      email: 'user@example.com',
      newPassword: 'NewPassword123.',
      confirmPassword: 'NewPassword123.',
      verificationCode: '123456'
    }, {
      success: (res) => {
        if (res.data.code === 200) {
          console.log('✅ 密码重置成功', res.data);
        } else {
          console.log('❌ 密码重置失败', res.data.message);
        }
      }
    });
  },

  /**
   * 退出登录示例
   */
  logout() {
    authApi.logout({
      success: (res) => {
        console.log('✅ 退出登录成功', res.data);
        // 清除本地状态
        this.setData({
          userInfo: null
        });
      },
      fail: (err) => {
        console.log('❌ 退出登录失败', err);
      }
    });
  },

  /**
   * 获取当前环境配置
   */
  getCurrentConfig() {
    const currentConfig = config.getCurrentConfig();
    console.log('当前环境配置:', currentConfig);
    
    wx.showModal({
      title: '当前配置',
      content: `环境: ${currentConfig.env}\n域名: ${currentConfig.baseUrl}`,
      showCancel: false
    });
  }
});