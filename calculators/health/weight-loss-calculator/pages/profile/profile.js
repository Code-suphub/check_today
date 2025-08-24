/**
 * 用户档案页面
 * 基于src/pages/Profile/ProfilePage.tsx的微信小程序实现
 */

const { calculateHealthMetrics, getHealthAdvice } = require('../../services/health-calculator.js');

Page({
  data: {
    step: 'form', // 'form' | 'metrics'
    
    // 用户基础信息
    profile: {
      height: 170,
      weight: 60,
      age: 25,
      gender: 'male',
      activityLevel: 'moderate'
    },
    
    // 计算结果
    metrics: null,
    
    // 健康建议
    advice: [],
    expandedAdvice: false,
    
    // 选择器数据
    genderOptions: ['男', '女'],
    genderValues: ['male', 'female'],
    genderIndex: 0,
    
    activityLevelOptions: ['轻度活动', '中度活动', '重度活动', '极重度活动'],
    activityLevelValues: ['light', 'moderate', 'heavy', 'extreme'],
    activityLevelIndex: 1,
    
    // 图片上传
    avatarUrl: '',
    
    // 加载状态
    loading: false,
    calculating: false
  },

  onLoad() {
    console.log('👤 用户档案页面加载');
    this.loadProfile();
  },

  onShow() {
    console.log('👤 用户档案页面显示');
  },

  // 加载用户档案
  loadProfile() {
    try {
      const savedProfile = wx.getStorageSync('userProfile');
      if (savedProfile && savedProfile.height && savedProfile.weight && savedProfile.age) {
        console.log('📦 加载已保存的用户档案:', savedProfile);
        
        // 设置选择器索引
        const genderIndex = this.data.genderValues.indexOf(savedProfile.gender || 'male');
        const activityIndex = this.data.activityLevelValues.indexOf(savedProfile.activityLevel || 'moderate');
        
        this.setData({
          profile: savedProfile,
          genderIndex: Math.max(0, genderIndex),
          activityLevelIndex: Math.max(0, activityIndex),
          step: 'metrics'
        });
        
        this.calculateAndShowMetrics();
      }
    } catch (error) {
      console.error('❌ 加载用户档案失败:', error);
    }
  },

  // 输入框变化处理
  onHeightInput(e) {
    const height = parseFloat(e.detail.value) || 0;
    this.setData({
      'profile.height': height
    });
  },

  onWeightInput(e) {
    const weight = parseFloat(e.detail.value) || 0;
    this.setData({
      'profile.weight': weight
    });
  },

  onAgeInput(e) {
    const age = parseInt(e.detail.value) || 0;
    this.setData({
      'profile.age': age
    });
  },

  // 性别选择
  onGenderChange(e) {
    const index = parseInt(e.detail.value);
    const gender = this.data.genderValues[index];
    
    this.setData({
      genderIndex: index,
      'profile.gender': gender
    });
  },

  // 活动水平选择
  onActivityLevelChange(e) {
    const index = parseInt(e.detail.value);
    const activityLevel = this.data.activityLevelValues[index];
    
    this.setData({
      activityLevelIndex: index,
      'profile.activityLevel': activityLevel
    });
  },

  // 头像上传
  onChooseAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        this.setData({
          avatarUrl: tempFilePath
        });
        
        // 这里可以上传到服务器
        console.log('📷 选择头像:', tempFilePath);
      }
    });
  },

  // 保存用户档案
  onSave() {
    const { profile } = this.data;
    
    // 验证必填字段
    if (!profile.height || profile.height <= 0) {
      wx.showToast({
        title: '请输入正确的身高',
        icon: 'none'
      });
      return;
    }
    
    if (!profile.weight || profile.weight <= 0) {
      wx.showToast({
        title: '请输入正确的体重',
        icon: 'none'
      });
      return;
    }
    
    if (!profile.age || profile.age <= 0 || profile.age > 150) {
      wx.showToast({
        title: '请输入正确的年龄',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ calculating: true });
    
    try {
      // 计算健康指标
      const metrics = calculateHealthMetrics(profile);
      const advice = getHealthAdvice(metrics, profile);
      
      this.setData({
        metrics,
        advice,
        step: 'metrics',
        calculating: false
      });
      
      // 保存到本地存储
      wx.setStorageSync('userProfile', profile);
      wx.setStorageSync('healthMetrics', metrics);
      
      wx.showToast({
        title: '保存成功',
        icon: 'success'
      });
      
      console.log('✅ 用户档案保存成功:', profile);
      console.log('📊 健康指标计算完成:', metrics);
      
    } catch (error) {
      console.error('❌ 保存用户档案失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
      this.setData({ calculating: false });
    }
  },

  // 计算并显示健康指标
  calculateAndShowMetrics() {
    try {
      const metrics = calculateHealthMetrics(this.data.profile);
      const advice = getHealthAdvice(metrics, this.data.profile);
      
      this.setData({
        metrics,
        advice
      });
      
      console.log('📊 健康指标重新计算:', metrics);
    } catch (error) {
      console.error('❌ 计算健康指标失败:', error);
    }
  },

  // 编辑档案
  onEdit() {
    this.setData({
      step: 'form'
    });
  },

  // 切换建议展开状态
  toggleAdviceExpanded() {
    this.setData({
      expandedAdvice: !this.data.expandedAdvice
    });
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '智能健康档案管理',
      path: '/calculators/health/weight-loss-calculator/pages/profile/profile',
      imageUrl: ''
    };
  }
});