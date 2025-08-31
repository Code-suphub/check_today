// calculators/health/menstrual-cycle-manager/config/ui-config.js
// UI界面配置

module.exports = {
  // 日历配置
  calendar: {
    // 显示周数
    showWeekNumbers: false,
    
    // 周开始日（0=周日，1=周一）
    weekStartsOn: 1,
    
    // 日期格式
    dateFormat: 'YYYY-MM-DD',
    
    // 月份显示格式
    monthFormat: 'YYYY年MM月',
    
    // 动画配置
    animation: {
      duration: 300,
      easing: 'ease-in-out'
    },
    
    // 日期单元格大小
    cellSize: {
      width: '100rpx',
      height: '100rpx',
      fontSize: '28rpx'
    },
    
    // 今日标记
    todayMarker: {
      enabled: true,
      style: 'circle', // circle, square, underline
      color: '#ff6b9d'
    }
  },

  // 年月选择器配置
  yearMonthPicker: {
    // 年份范围
    yearRange: {
      past: 5,    // 过去5年
      future: 5   // 未来5年
    },
    
    // 动画配置
    animation: {
      show: 'slide-up',
      hide: 'slide-down',
      duration: 300
    },
    
    // 样式配置
    style: {
      backgroundColor: '#ffffff',
      borderRadius: '20rpx',
      padding: '40rpx'
    }
  },

  // 经期输入面板配置
  periodInputPanel: {
    // 支持的操作类型
    supportedActions: [
      'period-start',   // 经期开始
      'period-end',     // 经期结束
      'ovulation',      // 排卵日
      'symptoms'        // 症状记录
    ],
    
    // 按钮配置
    buttons: {
      'period-start': {
        text: '经期开始',
        color: '#ff4757',
        icon: '🩸'
      },
      'period-end': {
        text: '经期结束',
        color: '#ff6b9d',
        icon: '✅'
      },
      'ovulation': {
        text: '排卵日',
        color: '#2ed573',
        icon: '🌸'
      }
    },
    
    // 面板样式
    style: {
      backgroundColor: '#ffffff',
      borderRadius: '30rpx 30rpx 0 0',
      maxHeight: '60vh'
    }
  },

  // 图例配置
  legend: {
    // 布局方式
    layout: 'grid', // grid, horizontal, vertical
    
    // 网格配置
    grid: {
      columns: 3,
      gap: '20rpx'
    },
    
    // 图例项样式
    item: {
      padding: '16rpx 20rpx',
      borderRadius: '20rpx',
      fontSize: '24rpx'
    },
    
    // 点样式
    dot: {
      size: '16rpx',
      borderRadius: '50%',
      marginRight: '12rpx'
    }
  },

  // 加载状态配置
  loading: {
    // 加载文本
    text: '加载中...',
    
    // 加载动画
    spinner: {
      type: 'circular', // circular, dots, bars
      color: '#ff6b9d',
      size: '60rpx'
    },
    
    // 遮罩样式
    overlay: {
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
      backdropFilter: 'blur(4rpx)'
    }
  },

  // 提示信息配置
  toast: {
    // 成功提示
    success: {
      icon: '✅',
      duration: 2000
    },
    
    // 错误提示
    error: {
      icon: '❌',
      duration: 3000
    },
    
    // 警告提示
    warning: {
      icon: '⚠️',
      duration: 2500
    }
  },

  // 响应式断点
  breakpoints: {
    xs: 320,   // 小屏手机
    sm: 375,   // 标准手机
    md: 414,   // 大屏手机
    lg: 768,   // 平板
    xl: 1024   // 大平板
  },

  // 无障碍配置
  accessibility: {
    // 语音提示
    announcements: {
      enabled: true,
      language: 'zh-CN'
    },
    
    // 高对比度模式
    highContrast: {
      enabled: false,
      threshold: 4.5 // WCAG AA标准
    },
    
    // 字体缩放
    fontScaling: {
      enabled: true,
      min: 0.8,
      max: 1.5
    }
  },

  // 性能配置
  performance: {
    // 虚拟滚动
    virtualScroll: {
      enabled: false, // 当前不需要，日历数据量不大
      threshold: 100
    },
    
    // 图片懒加载
    lazyLoad: {
      enabled: true,
      threshold: '200rpx'
    },
    
    // 防抖延迟
    debounce: {
      search: 300,
      input: 200,
      scroll: 16
    }
  },

  // 主题配置
  theme: {
    // 当前主题
    current: 'default', // default, dark, colorful
    
    // 自动切换
    auto: {
      enabled: true,
      followSystem: true
    },
    
    // 自定义主题
    custom: {
      enabled: false,
      colors: {}
    }
  }
};