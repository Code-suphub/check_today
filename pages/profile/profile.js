// pages/profile/profile.js

// 引入统一的后端配置管理
const { authApi, userApi, passwordApi, config } = require('../../backend/api.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    isLoggedIn: false,
    userInfo: null,
    loginType: 'wechat', // wechat | account
    showProfileEdit: false, // 显示资料编辑弹窗
    showRegister: false, // 显示注册弹窗
    showChangePassword: false, // 显示修改密码弹窗
    showResetPassword: false, // 显示重置密码弹窗
    // 密码显示状态控制
    passwordVisible: {
      login: false,
      register: false,
      registerConfirm: false,
      changeOld: false,
      changeNew: false,
      changeConfirm: false,
      resetNew: false,
      resetConfirm: false
    },
    editForm: {
      username: '',
      nickname: '',
      avatar: '',
      email: '',
      phone: '',
      gender: 0,
      birthday: '',
      useWechatInfo: true // 是否使用微信信息
    },
    form: {
      username: '',
      password: ''
    },
    registerForm: {
      username: '',
      password: '',
      confirmPassword: '',
      email: '',
      phone: '',
      nickname: ''
    },
    changePasswordForm: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    },
    resetPasswordForm: {
      email: '',
      newPassword: '',
      confirmPassword: '',
      verificationCode: ''
    },
    // 微信授权相关
    showWeChatAuthModal: false,
    showNicknameModal: false,
    tempAvatarUrl: '',
    tempNickname: '',
    // 后端API配置 - 已迁移到backend/config.js统一管理
    // apiBaseUrl: 'http://172.26.23.227:8080'
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.checkLoginStatus();
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.checkLoginStatus();
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  },

  /**
   * 检查登录状态
   */
  checkLoginStatus: function() {
    const userInfo = wx.getStorageSync('userInfo');
    const token = wx.getStorageSync('access_token');
    
    if (userInfo && token) {
      // 格式化登录时间
      if (userInfo.loginTime) {
        userInfo.loginTimeText = new Date(userInfo.loginTime).toLocaleString();
      }
      
      this.setData({
        isLoggedIn: true,
        userInfo: userInfo
      });
      
      console.log('当前登录状态:', {
        isLoggedIn: true,
        loginType: userInfo.loginType,
        username: userInfo.username,
        hasToken: !!token
      });
      
      // 可选：验证token是否仍然有效
      // this.validateToken();
      
    } else {
      // 没有用户信息或token，清除登录状态
      this.clearLoginStatus();
    }
  },

  /**
   * 验证token有效性（可选）
   */
  validateToken: function() {
    userApi.getInfo({
      success: (res) => {
        if (res.data.code !== 200) {
          console.log('⚠️ Token无效，清除登录状态');
          this.clearLoginStatus();
          wx.showToast({
            title: '登录已过期，请重新登录',
            icon: 'none'
          });
        } else {
          console.log('✅ Token验证成功');
        }
      },
      fail: (err) => {
        console.log('❌ Token验证失败:', err);
        // 网络错误时不清除登录状态
      }
    });
  },

  /**
   * 清除登录状态
   */
  clearLoginStatus: function() {
    // 清除所有登录相关的存储
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('access_token');
    wx.removeStorageSync('refresh_token');
    wx.removeStorageSync('token_type');
    wx.removeStorageSync('uid');
    wx.removeStorageSync('isWeChatLogin');
    
    this.setData({
      isLoggedIn: false,
      userInfo: null
    });
  },

  /**
   * 处理用户名输入
   */
  onUsernameInput: function(e) {
    this.setData({
      'form.username': e.detail.value
    });
  },

  /**
   * 处理密码输入
   */
  onPasswordInput: function(e) {
    this.setData({
      'form.password': e.detail.value
    });
  },

  /**
   * 用户名密码登录
   */
  onLogin: function() {
    const { username, password } = this.data.form;
    
    if (!username.trim()) {
      wx.showToast({
        title: '请输入用户名',
        icon: 'none'
      });
      return;
    }
    
    if (!password.trim()) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '登录中...',
    });

    console.log('🔐 开始用户名密码登录');
    console.log('用户名:', username);
    
    // 调用后端登录API
    authApi.passwordLogin({
      username: username,
      password: password
    }, {
      success: (res) => {
        wx.hideLoading();
        console.log('✅ 登录响应:', res.data);
        
        if (res.data.code === 200) {
          // 登录成功，保存token和获取用户信息
          const tokenData = res.data.data;
          
          wx.setStorageSync('access_token', tokenData.access_token);
          wx.setStorageSync('refresh_token', tokenData.refresh_token);
          wx.setStorageSync('token_type', tokenData.token_type);
          wx.setStorageSync('uid', tokenData.uid);
          
          console.log('💾 Token存储成功，即将获取用户信息...');
          
          // 获取用户详细信息
          this.fetchUserInfo();
          
        } else {
          // 登录失败
          this.handleLoginError(res.data.message || '登录失败');
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('❌ 登录请求失败:', err);
        this.handleLoginError('网络请求失败，请检查网络连接');
      }
    });
  },

  /**
   * 获取用户信息
   */
  fetchUserInfo: function() {
    userApi.getInfo({
      success: (res) => {
        console.log('✅ 用户信息响应:', res.data);
        
        if (res.data.code === 200) {
          const userInfo = res.data.data;
          const processedUserInfo = {
            id: userInfo.uid,
            username: userInfo.username,
            nickname: userInfo.nickname,
            avatar: userInfo.avatar || '/images/default-avatar.png',
            email: userInfo.email,
            phone: userInfo.phone,
            gender: userInfo.gender,
            birthday: userInfo.birthday,
            userLevel: userInfo.userLevel,
            loginTime: new Date().getTime(),
            loginTimeText: new Date().toLocaleString(),
            loginType: 'account',
            lastLoginTime: userInfo.lastLoginTime,
            createTime: userInfo.createTime
          };
          
          wx.setStorageSync('userInfo', processedUserInfo);
          
          this.setData({
            isLoggedIn: true,
            userInfo: processedUserInfo,
            form: {
              username: '',
              password: ''
            }
          });

          wx.showToast({
            title: '登录成功',
            icon: 'success'
          });
          
        } else if (res.data.code === 401) {
          // Token过期，尝试刷新
          this.refreshTokenAndRetry(() => this.fetchUserInfo());
        } else {
          this.handleLoginError('获取用户信息失败');
        }
      },
      fail: (err) => {
        console.log('❌ 获取用户信息失败:', err);
        
        // 检查是否为401/403错误（token过期）
        if (err.statusCode === 401 || err.statusCode === 403) {
          console.log('🔄 Token可能过期，尝试刷新token...');
          this.refreshTokenAndRetry(() => this.fetchUserInfo());
        } else {
          this.handleLoginError('获取用户信息失败');
        }
      }
    });
  },

  /**
   * 显示个人资料编辑对话框
   */
  showProfileEditDialog: function() {
    const userInfo = this.data.userInfo;
    if (userInfo && userInfo.loginType === 'wechat') {
      wx.showModal({
        title: '完善个人资料',
        content: '您想使用微信信息作为个人资料，还是自定义设置？',
        confirmText: '自定义',
        cancelText: '使用微信信息',
        success: (res) => {
          if (res.confirm) {
            // 用户选择自定义
            this.showProfileEdit();
          } else if (res.cancel) {
            // 用户选择使用微信信息
            wx.showToast({
              title: '已使用微信信息',
              icon: 'success'
            });
          }
        }
      });
    }
  },

  /**
   * 显示资料编辑页面
   */
  showProfileEdit: function() {
    const userInfo = this.data.userInfo;
    this.setData({
      showProfileEdit: true,
      'editForm.username': userInfo.username || '',
      'editForm.nickname': userInfo.nickname || '',
      'editForm.avatar': userInfo.avatar || '',
      'editForm.email': userInfo.email || '',
      'editForm.phone': userInfo.phone || '',
      'editForm.gender': userInfo.gender || 0,
      'editForm.birthday': userInfo.birthday || '',
      'editForm.useWechatInfo': userInfo.loginType === 'wechat'
    });
  },

  /**
   * 关闭资料编辑
   */
  closeProfileEdit: function() {
    this.setData({
      showProfileEdit: false
    });
  },

  /**
   * 处理编辑表单输入
   */
  onEditUsernameInput: function(e) {
    this.setData({
      'editForm.username': e.detail.value
    });
  },

  onEditNicknameInput: function(e) {
    this.setData({
      'editForm.nickname': e.detail.value
    });
  },

  onEditEmailInput: function(e) {
    this.setData({
      'editForm.email': e.detail.value
    });
  },

  onEditPhoneInput: function(e) {
    this.setData({
      'editForm.phone': e.detail.value
    });
  },

  onGenderChange: function(e) {
    this.setData({
      'editForm.gender': parseInt(e.detail.value)
    });
  },

  onBirthdayChange: function(e) {
    this.setData({
      'editForm.birthday': e.detail.value
    });
  },

  /**
   * 切换是否使用微信信息
   */
  onToggleWechatInfo: function(e) {
    const useWechatInfo = e.detail.value;
    const userInfo = this.data.userInfo;
    
    this.setData({
      'editForm.useWechatInfo': useWechatInfo,
      'editForm.username': useWechatInfo ? userInfo.username : this.data.editForm.username,
      'editForm.avatar': useWechatInfo ? userInfo.avatar : this.data.editForm.avatar
    });
  },

  /**
   * 选择头像
   */
  chooseAvatar: function() {
    if (this.data.editForm.useWechatInfo) {
      wx.showToast({
        title: '使用微信信息时无法修改头像',
        icon: 'none'
      });
      return;
    }

    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        this.setData({
          'editForm.avatar': tempFilePath
        });
      },
      fail: (err) => {
        console.log('选择头像失败:', err);
        wx.showToast({
          title: '选择头像失败',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 保存个人资料
   */
  saveProfile: function() {
    const editForm = this.data.editForm;
    const userInfo = this.data.userInfo;

    // 表单验证
    if (!editForm.nickname.trim()) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none'
      });
      return;
    }

    if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      wx.showToast({
        title: '邮箱格式不正确',
        icon: 'none'
      });
      return;
    }

    if (editForm.phone && !/^1[3-9]\d{9}$/.test(editForm.phone)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '保存中...'
    });

    // 准备要更新的用户信息
    const updateData = {
      nickname: editForm.useWechatInfo ? userInfo.nickname : editForm.nickname,
      email: editForm.email || null,
      phone: editForm.phone || null,
      gender: editForm.gender,
      birthday: editForm.birthday || null
    };

    console.log('💾 开始保存用户资料:', updateData);

    // 使用封装的API调用
    userApi.updateProfile(updateData, {
      success: (res) => {
        wx.hideLoading();
        console.log('✅ 保存用户资料响应:', res.data);

        if (res.data.code === 200) {
          // 更新本地用户信息
          const updatedUserInfo = {
            ...userInfo,
            nickname: updateData.nickname,
            email: updateData.email,
            phone: updateData.phone,
            gender: updateData.gender,
            birthday: updateData.birthday,
            avatar: editForm.useWechatInfo ? userInfo.avatar : editForm.avatar,
            isCustomProfile: !editForm.useWechatInfo
          };

          // 保存到本地存储
          wx.setStorageSync('userInfo', updatedUserInfo);

          // 更新页面数据
          this.setData({
            userInfo: updatedUserInfo,
            showProfileEdit: false
          });

          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });

        } else if (res.data.code === 401) {
          // Token过期，尝试刷新并重试
          this.refreshTokenAndRetry(() => this.saveProfile());
        } else {
          wx.showToast({
            title: res.data.message || '保存失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('❌ 保存用户资料失败:', err);
        
        // 网络错误时，先更新本地信息
        const updatedUserInfo = {
          ...userInfo,
          nickname: updateData.nickname,
          email: updateData.email,
          phone: updateData.phone,
          gender: updateData.gender,
          birthday: updateData.birthday,
          avatar: editForm.useWechatInfo ? userInfo.avatar : editForm.avatar,
          isCustomProfile: !editForm.useWechatInfo
        };

        wx.setStorageSync('userInfo', updatedUserInfo);
        
        this.setData({
          userInfo: updatedUserInfo,
          showProfileEdit: false
        });

        wx.showToast({
          title: '已保存到本地，网络恢复后将同步',
          icon: 'none',
          duration: 3000
        });
      }
    });
  },

  /**
   * 编辑个人资料（从菜单进入）
   */
  onEditProfile: function() {
    this.showProfileEdit();
  },

  /**
   * 显示注册界面
   */
  showRegister: function() {
    this.setData({
      showRegister: true,
      registerForm: {
        username: '',
        password: '',
        confirmPassword: '',
        email: '',
        phone: '',
        nickname: ''
      }
    });
  },

  /**
   * 关闭注册界面
   */
  closeRegister: function() {
    this.setData({
      showRegister: false
    });
  },

  /**
   * 处理注册表单输入
   */
  onRegisterUsernameInput: function(e) {
    this.setData({
      'registerForm.username': e.detail.value
    });
  },

  onRegisterPasswordInput: function(e) {
    this.setData({
      'registerForm.password': e.detail.value
    });
  },

  onRegisterConfirmPasswordInput: function(e) {
    this.setData({
      'registerForm.confirmPassword': e.detail.value
    });
  },

  onRegisterEmailInput: function(e) {
    this.setData({
      'registerForm.email': e.detail.value
    });
  },

  onRegisterPhoneInput: function(e) {
    this.setData({
      'registerForm.phone': e.detail.value
    });
  },

  onRegisterNicknameInput: function(e) {
    this.setData({
      'registerForm.nickname': e.detail.value
    });
  },

  /**
   * 用户注册
   */
  onRegister: function() {
    const { username, password, confirmPassword, email, phone, nickname } = this.data.registerForm;

    // 表单验证
    if (!username.trim()) {
      wx.showToast({
        title: '请输入用户名',
        icon: 'none'
      });
      return;
    }

    if (username.length < 3 || username.length > 20) {
      wx.showToast({
        title: '用户名长度为3-20个字符',
        icon: 'none'
      });
      return;
    }

    if (!password.trim()) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none'
      });
      return;
    }

    if (password !== confirmPassword) {
      wx.showToast({
        title: '两次密码输入不一致',
        icon: 'none'
      });
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      wx.showToast({
        title: '邮箱格式不正确',
        icon: 'none'
      });
      return;
    }

    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({
        title: '手机号格式不正确',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '注册中...'
    });

    console.log('📝 开始用户注册');
    console.log('注册信息:', { username, email, phone, nickname });

    // 使用封装的API调用
    userApi.register({
      username: username,
      password: password,
      confirmPassword: confirmPassword,
      email: email || undefined,
      phone: phone || undefined,
      nickname: nickname || undefined
    }, {
      success: (res) => {
        wx.hideLoading();
        console.log('✅ 注册响应:', res.data);

        if (res.data.code === 200) {
          // 注册成功
          wx.showModal({
            title: '注册成功',
            content: '恭喜您注册成功！请使用用户名和密码登录。',
            showCancel: false,
            confirmText: '去登录',
            success: () => {
              this.setData({
                showRegister: false,
                loginType: 'account',
                'form.username': username
              });
            }
          });
        } else {
          // 注册失败
          wx.showToast({
            title: res.data.message || '注册失败',
            icon: 'none',
            duration: 3000
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('❌ 注册请求失败:', err);
        wx.showToast({
          title: '网络请求失败，请检查网络连接',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 退出登录
   */
  onLogout: function() {
    const userInfo = this.data.userInfo;
    const logoutMessage = userInfo && userInfo.loginType === 'wechat' 
      ? '确定要退出微信登录吗？' 
      : '确定要退出登录吗？';
      
    wx.showModal({
      title: '确认退出',
      content: logoutMessage,
      success: (res) => {
        if (res.confirm) {
          // 调用后端退出登录接口
          this.performLogout();
        }
      }
    });
  },

  /**
   * 执行退出登录
   */
  performLogout: function() {
    const token = wx.getStorageSync('access_token');
    const tokenType = wx.getStorageSync('token_type') || 'Bearer';
    
    if (!token) {
      // 没有token，直接清除本地状态
      this.clearLoginStatus();
      return;
    }

    wx.showLoading({
      title: '退出中...'
    });

    authApi.logout({
      success: (res) => {
        wx.hideLoading();
        console.log('✅ 退出登录响应:', res.data);
        
        // 无论服务端返回什么，都清除本地登录状态
        this.clearLoginStatus();
        
        wx.showToast({
          title: '已退出登录',
          icon: 'success'
        });
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('❌ 退出登录请求失败:', err);
        
        // 即使请求失败也要清除本地状态
        this.clearLoginStatus();
        
        wx.showToast({
          title: '已退出登录',
          icon: 'success'
        });
      }
    });
  },

  /**
   * 切换登录方式
   */
  onSwitchLoginType: function(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      loginType: type
    });
  },

  /**
   * 显示微信授权弹窗
   */
  showWeChatAuthModal: function() {
    this.setData({
      showWeChatAuthModal: true,
      tempAvatarUrl: '',
      tempNickname: ''
    });
  },

  /**
   * 隐藏微信授权弹窗
   */
  hideWeChatAuthModal: function() {
    this.setData({
      showWeChatAuthModal: false,
      tempAvatarUrl: '',
      tempNickname: ''
    });
  },

  /**
   * 选择头像
   */
  onChooseAvatar: function(e) {
    console.log('选择头像:', e.detail.avatarUrl);
    this.setData({
      tempAvatarUrl: e.detail.avatarUrl
    });
    
    wx.showToast({
      title: '头像已选择',
      icon: 'success',
      duration: 1000
    });
  },

  /**
   * 显示昵称选择弹窗
   */
  showNicknameModal: function() {
    this.setData({
      showNicknameModal: true
    });
  },

  /**
   * 隐藏昵称选择弹窗
   */
  hideNicknameModal: function() {
    this.setData({
      showNicknameModal: false
    });
  },

  /**
   * 确认昵称设置
   */
  confirmNickname: function() {
    if (this.data.tempNickname) {
      this.setData({
        showNicknameModal: false
      });
    }
  },

  /**
   * 使用微信昵称
   */
  useWechatNickname: function() {
    // 这里可以获取微信昵称，暂时设置一个默认值
    this.setData({
      tempNickname: '微信用户'
    });
    wx.showToast({
      title: '已设置微信昵称',
      icon: 'success',
      duration: 1000
    });
  },

  /**
   * 输入昵称
   */
  onNicknameInput: function(e) {
    this.setData({
      tempNickname: e.detail.value.trim()
    });
  },

  /**
   * 微信授权登录 - 新版实现（兼容微信最新政策）
   */
  onWeChatLogin: function() {
    const { tempNickname, tempAvatarUrl } = this.data;
    
    if (!tempNickname) {
      wx.showToast({
        title: '请先设置昵称',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '登录中...',
    });

    console.log('=== 开始新版微信小程序登录流程 ===');
    
    // 直接获取登录凭证 code（无需用户授权弹窗）
    wx.login({
      success: (loginRes) => {
        console.log('✅ 获取登录凭证成功');
        console.log('临时登录凭证 code:', loginRes.code);
        
        if (loginRes.code) {
          // 构造用户信息（基于用户手动输入的信息）
          const userInfo = {
            nickName: tempNickname,
            avatarUrl: tempAvatarUrl || '/images/default-avatar.png'
          };
          
          console.log('📋 用户信息:', userInfo);
          
          // 发送到服务端进行登录
          this.sendCodeToServer(loginRes.code, userInfo);
          
          // 关闭授权弹窗
          this.hideWeChatAuthModal();
        } else {
          wx.hideLoading();
          console.log('❌ 获取 code 失败:', loginRes.errMsg);
          wx.showToast({
            title: '获取登录凭证失败',
            icon: 'none'
          });
        }
      },
      fail: (loginErr) => {
        wx.hideLoading();
        console.log('❌ wx.login 失败:', loginErr);
        wx.showToast({
          title: '网络连接失败，请重试',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 将登录凭证发送到服务端进行微信登录
   */
  sendCodeToServer: function(code, userInfo) {
    console.log('✅ 步骤3: 发送微信登录请求到服务端');
    console.log('登录凭证 code:', code);
    console.log('用户信息:', userInfo);

    authApi.wechatLogin({
      code: code,
      userInfo: userInfo ? {
        nickName: userInfo.nickName,
        avatarUrl: userInfo.avatarUrl,
        gender: userInfo.gender,
        country: userInfo.country,
        province: userInfo.province,
        city: userInfo.city,
        language: userInfo.language
      } : null
    }, {
      success: (res) => {
        console.log('✅ 微信登录响应:', res.data);
        
        if (res.data && (res.data.code === 200 || res.data.success === true)) {
          // 微信登录成功，保存token
          const tokenData = res.data.data;
          wx.setStorageSync('access_token', tokenData.access_token);
          wx.setStorageSync('refresh_token', tokenData.refresh_token);
          wx.setStorageSync('token_type', tokenData.token_type);
          wx.setStorageSync('uid', tokenData.uid);
          wx.setStorageSync('isWeChatLogin', true);
          
          // 获取用户详细信息
          this.fetchUserInfo();
          
        } else {
          // 微信登录失败
          this.handleLoginError(res.data.message || '微信登录失败');
        }
      },
      fail: (err) => {
        console.log('❌ 微信登录请求失败:', err);
        
        if (err.errMsg && err.errMsg.includes('timeout')) {
          wx.showModal({
            title: '网络超时',
            content: '服务器响应超时，请检查网络连接后重试',
            showCancel: true,
            confirmText: '重试',
            cancelText: '取消',
            success: (res) => {
              if (res.confirm) {
                this.onWeChatLogin();
              }
            }
          });
        } else {
          this.handleLoginError('网络请求失败，请检查网络连接');
        }
      }
    });
  },

  /**
   * 刷新令牌并重试操作
   */
  refreshTokenAndRetry: function(retryCallback) {
    const refreshToken = wx.getStorageSync('refresh_token');
    
    if (!refreshToken) {
      console.log('⚠️ 没有refresh_token，需要重新登录');
      this.clearLoginStatus();
      wx.showToast({
        title: '登录已过期，请重新登录',
        icon: 'none'
      });
      return;
    }

    console.log('🔄 Token过期，尝试自动刷新');

    authApi.refreshToken({
      success: (res) => {
        if (res.data.code === 200) {
          // 刷新成功，更新token并重试
          const tokenData = res.data.data;
          wx.setStorageSync('access_token', tokenData.access_token);
          wx.setStorageSync('refresh_token', tokenData.refresh_token);
          wx.setStorageSync('token_type', tokenData.token_type);
          
          console.log('✅ Token自动刷新成功，重试操作');
          if (retryCallback) {
            retryCallback();
          }
        } else {
          // 刷新失败，需要重新登录
          this.clearLoginStatus();
          wx.showToast({
            title: '登录已过期，请重新登录',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.log('❌ 自动刷新令牌失败:', err);
        this.clearLoginStatus();
        wx.showToast({
          title: '登录已过期，请重新登录',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 处理登录错误
   */
  handleLoginError: function(errorMessage) {
    wx.hideLoading();
    console.log('❌ 登录失败:', errorMessage);
    
    wx.showModal({
      title: '登录失败',
      content: errorMessage || '登录过程中发生错误，请重试',
      showCancel: false,
      confirmText: '确定'
    });
  },

  /**
   * 刷新令牌
   */
  refreshToken: function() {
    const refreshToken = wx.getStorageSync('refresh_token');
    const tokenType = wx.getStorageSync('token_type') || 'Bearer';
    
    if (!refreshToken) {
      console.log('⚠️ 没有refresh_token，无法刷新');
      return;
    }

    console.log('🔄 开始刷新令牌');

    authApi.refreshToken({
      success: (res) => {
        console.log('✅ 刷新令牌响应:', res.data);
        
        if (res.data.code === 200) {
          // 刷新成功，更新token
          const tokenData = res.data.data;
          wx.setStorageSync('access_token', tokenData.access_token);
          wx.setStorageSync('refresh_token', tokenData.refresh_token);
          wx.setStorageSync('token_type', tokenData.token_type);
          
          console.log('✅ 令牌刷新成功');
        } else {
          // 刷新失败，可能需要重新登录
          console.log('❌ 令牌刷新失败:', res.data.message);
          this.clearLoginStatus();
          wx.showToast({
            title: '登录已过期，请重新登录',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.log('❌ 刷新令牌请求失败:', err);
      }
    });
  },

  /**
   * 显示修改密码界面
   */
  showChangePassword: function() {
    this.setData({
      showChangePassword: true,
      changePasswordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      }
    });
  },

  /**
   * 关闭修改密码界面
   */
  closeChangePassword: function() {
    this.setData({
      showChangePassword: false
    });
  },

  /**
   * 处理修改密码表单输入
   */
  onOldPasswordInput: function(e) {
    this.setData({
      'changePasswordForm.oldPassword': e.detail.value
    });
  },

  onNewPasswordInput: function(e) {
    this.setData({
      'changePasswordForm.newPassword': e.detail.value
    });
  },

  onConfirmNewPasswordInput: function(e) {
    this.setData({
      'changePasswordForm.confirmPassword': e.detail.value
    });
  },

  /**
   * 修改密码
   */
  onChangePassword: function() {
    const { oldPassword, newPassword, confirmPassword } = this.data.changePasswordForm;

    // 表单验证
    if (!oldPassword.trim()) {
      wx.showToast({
        title: '请输入当前密码',
        icon: 'none'
      });
      return;
    }

    if (!newPassword.trim()) {
      wx.showToast({
        title: '请输入新密码',
        icon: 'none'
      });
      return;
    }

    if (newPassword.length < 6) {
      wx.showToast({
        title: '新密码长度至少6位',
        icon: 'none'
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      wx.showToast({
        title: '两次新密码输入不一致',
        icon: 'none'
      });
      return;
    }

    if (oldPassword === newPassword) {
      wx.showToast({
        title: '新密码不能与当前密码相同',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '修改中...'
    });

    console.log('🔐 开始修改密码');

    userApi.changePassword({
      oldPassword: oldPassword,
      newPassword: newPassword,
      confirmPassword: confirmPassword
    }, {
      success: (res) => {
        wx.hideLoading();
        console.log('✅ 修改密码响应:', res.data);

        if (res.data.code === 200) {
          // 修改成功
          wx.showModal({
            title: '修改成功',
            content: '密码修改成功！为了安全起见，请重新登录。',
            showCancel: false,
            confirmText: '重新登录',
            success: () => {
              this.setData({
                showChangePassword: false
              });
              // 清除登录状态，要求重新登录
              this.performLogout();
            }
          });
        } else {
          // 修改失败
          wx.showToast({
            title: res.data.message || '修改密码失败',
            icon: 'none',
            duration: 3000
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('❌ 修改密码请求失败:', err);
        wx.showToast({
          title: '网络请求失败，请检查网络连接',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 显示重置密码界面
   */
  showResetPassword: function() {
    this.setData({
      showResetPassword: true,
      resetPasswordForm: {
        email: '',
        newPassword: '',
        confirmPassword: '',
        verificationCode: ''
      }
    });
  },

  /**
   * 关闭重置密码界面
   */
  closeResetPassword: function() {
    this.setData({
      showResetPassword: false
    });
  },

  /**
   * 处理重置密码表单输入
   */
  onResetEmailInput: function(e) {
    this.setData({
      'resetPasswordForm.email': e.detail.value
    });
  },

  onResetNewPasswordInput: function(e) {
    this.setData({
      'resetPasswordForm.newPassword': e.detail.value
    });
  },

  onResetConfirmPasswordInput: function(e) {
    this.setData({
      'resetPasswordForm.confirmPassword': e.detail.value
    });
  },

  onVerificationCodeInput: function(e) {
    this.setData({
      'resetPasswordForm.verificationCode': e.detail.value
    });
  },

  /**
   * 发送验证码
   */
  sendVerificationCode: function() {
    const email = this.data.resetPasswordForm.email;
    
    if (!email.trim()) {
      wx.showToast({
        title: '请输入邮箱',
        icon: 'none'
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      wx.showToast({
        title: '邮箱格式不正确',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '发送中...'
    });

    console.log('📧 发送重置密码验证码到:', email);

    // 调用后端发送验证码接口
    passwordApi.sendCode({
      email: email
    }, {
      success: (res) => {
        wx.hideLoading();
        console.log('✅ 发送验证码响应:', res.data);

        if (res.data.code === 200) {
          wx.showToast({
            title: '验证码已发送',
            icon: 'success'
          });
        } else {
          wx.showToast({
            title: res.data.message || '发送失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('❌ 发送验证码失败:', err);
        wx.showToast({
          title: '发送失败，请检查网络',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 重置密码
   */
  /**
   * 切换密码显示状态
   */
  togglePasswordVisible: function(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      [`passwordVisible.${type}`]: !this.data.passwordVisible[type]
    });
  },

  onResetPassword: function() {
    const { email, newPassword, confirmPassword, verificationCode } = this.data.resetPasswordForm;

    // 表单验证
    if (!email.trim()) {
      wx.showToast({
        title: '请输入邮箱',
        icon: 'none'
      });
      return;
    }

    if (!verificationCode.trim()) {
      wx.showToast({
        title: '请输入验证码',
        icon: 'none'
      });
      return;
    }

    if (!newPassword.trim()) {
      wx.showToast({
        title: '请输入新密码',
        icon: 'none'
      });
      return;
    }

    if (newPassword.length < 6) {
      wx.showToast({
        title: '新密码长度至少6位',
        icon: 'none'
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      wx.showToast({
        title: '两次密码输入不一致',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '重置中...'
    });

    console.log('🔄 开始重置密码');

    // 调用后端重置密码接口
    passwordApi.reset({
      email: email,
      newPassword: newPassword,
      confirmPassword: confirmPassword,
      verificationCode: verificationCode
    }, {
      success: (res) => {
        wx.hideLoading();
        console.log('✅ 重置密码响应:', res.data);

        if (res.data.code === 200) {
          // 重置成功
          wx.showModal({
            title: '重置成功',
            content: '密码重置成功！请使用新密码登录。',
            showCancel: false,
            confirmText: '去登录',
            success: () => {
              this.setData({
                showResetPassword: false,
                loginType: 'account'
              });
            }
          });
        } else {
          // 重置失败
          wx.showToast({
            title: res.data.message || '重置失败',
            icon: 'none',
            duration: 3000
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('❌ 重置密码请求失败:', err);
        wx.showToast({
          title: '网络请求失败，请检查网络连接',
          icon: 'none'
        });
      }
    });
  }

})
