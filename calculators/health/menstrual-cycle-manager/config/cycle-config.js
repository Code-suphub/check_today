// calculators/health/menstrual-cycle-manager/config/cycle-config.js
// 经期周期配置

module.exports = {
  // 实际经期（用户输入）
  menstrual: {
    name: '实际经期',
    color: '#ff4757',
    backgroundColor: '#ff4757',
    textColor: '#ffffff',
    borderColor: '#ff4757',
    opacity: 1.0,
    legendDot: {
      color: '#ff4757'
    },
    priority: 10 // 最高优先级
  },

  // 预测经期
  'predicted-period': {
    name: '预测经期',
    color: '#ff9ff3',
    backgroundColor: '#fff0fe',
    textColor: '#d63384',
    borderColor: '#ff9ff3',
    borderStyle: 'dashed', // 使用虚线边框区分预测经期
    opacity: 0.8,
    legendDot: {
      color: '#ff9ff3',
      style: 'dashed' // 图例也使用虚线样式
    },
    priority: 5,
    isPredicted: true // 标记为预测类型
  },

  // 排卵期
  ovulation: {
    name: '排卵期',
    color: '#2ed573',
    backgroundColor: '#2ed573',
    textColor: '#ffffff',
    borderColor: '#2ed573',
    opacity: 1.0,
    legendDot: {
      color: '#2ed573'
    },
    priority: 8
  },

  // 易孕期（排卵前5天+排卵后1天）
  fertile: {
    name: '易孕期',
    color: '#ffa502',
    backgroundColor: '#fff5e6',
    textColor: '#ff6348',
    borderColor: '#ffa502',
    opacity: 0.8,
    legendDot: {
      color: '#ffa502'
    },
    priority: 7
  },

  // 前安全期
  'safe-before': {
    name: '前安全期',
    color: '#70a1ff',
    backgroundColor: '#e6f2ff',
    textColor: '#5352ed',
    borderColor: '#70a1ff',
    opacity: 0.6,
    legendDot: {
      color: '#70a1ff'
    },
    priority: 3
  },

  // 后安全期
  'safe-after': {
    name: '后安全期',
    color: '#7bed9f',
    backgroundColor: '#e6fff2',
    textColor: '#2ed573',
    borderColor: '#7bed9f',
    opacity: 0.6,
    legendDot: {
      color: '#7bed9f'
    },
    priority: 4
  },

  // 未知阶段
  unknown: {
    name: '未知',
    color: '#ddd',
    backgroundColor: '#f5f5f5',
    textColor: '#999',
    borderColor: '#ddd',
    opacity: 0.5,
    legendDot: {
      color: '#ddd'
    },
    priority: 1
  },

  // 周期参数配置
  parameters: {
    // 正常月经周期范围
    normalCycleRange: {
      min: 21,
      max: 35,
      average: 28    // 默认周期长度，可修改此值
    },

    // 月经持续时间
    menstrualDuration: {
      min: 1,        // 最短2天
      max: 10,       // 最长10天（可根据需要调整）
      average: 5,    // 平均5天，可修改此值
      default: 5     // 默认5天，可修改此值
    },

    // 排卵日（从下次月经倒推）
    ovulationDay: {
      default: 14,
      range: {
        min: 12,
        max: 16
      }
    },

    // 易孕期配置
    fertileWindow: {
      beforeOvulation: 3,    // 排卵前3天
      afterOvulation: 3,     // 排卵后3天（更新为3天以匹配实际预测）
      fixedDuration: 7,      // 固定7天总长度
      total: 7               // 兼容性保留
    },

    // 预测置信度阈值
    confidenceThreshold: {
      high: 0.8,
      medium: 0.6,
      low: 0.4
    },

    // 扩散机制参数
    expansionRules: {
      maxDays: 10,        // 最大扩散天数
      defaultDuration: 5,  // 默认经期持续天数
      minGapDays: 10      // 两个经期之间的最小间隔
    },

    // 排卵日功能配置
    ovulationFeatures: {
      enabled: true,                // 是否启用排卵日功能
      allowManualInput: false,       // 是否允许手动输入排卵日
      allowEdit: false,              // 是否允许编辑排卵日
      showInLegend: true,           // 是否在图例中显示排卵期
      showSetButton: false           // 是否显示"设为排卵日"按钮
    },

    // 自适应阶段分配配置
    adaptivePhaseAllocation: {
      // 安全期分配策略
      safePhaseAllocation: {
        method: 'proportional',  // 'proportional' | 'fixed_before' | 'fixed_after'
        
        // 比例分配（前安全期占剩余安全期时间的比例）
        safeBeforeRatio: 0.4,   // 前安全期占40%
        // 后安全期自动 = 1 - safeBeforeRatio = 60%
        
        // 取整规则
        roundingRules: {
          method: 'round',                    // 'round' | 'floor' | 'ceil'
          extraDayPreference: 'safe_after',   // 多1天给谁：'safe_before' | 'safe_after'
          missingDayFrom: 'safe_before',      // 少1天从谁减：'safe_before' | 'safe_after'
          
          // 智能分配：基于小数部分大小
          useSmartAllocation: true,           // 是否启用智能分配
          // 如果true，忽略上面的preference，按小数部分大小分配多余天数
        }
      }
    }
  },

  // 颜色主题
  themes: {
    default: {
      primary: '#ff6b9d',
      secondary: '#70a1ff',
      success: '#2ed573',
      warning: '#ffa502',
      danger: '#ff4757',
      info: '#7bed9f'
    },
    
    // 暗黑模式
    dark: {
      primary: '#ff8fab',
      secondary: '#8bb4ff',
      success: '#5de88a',
      warning: '#ffb733',
      danger: '#ff6b7a',
      info: '#9df5b8'
    }
  },

  // 图标配置
  icons: {
    menstrual: '🩸',
    ovulation: '🌸',
    fertile: '💕',
    safe: '💚',
    unknown: '❓'
  },

  // 避孕措施配置
  contraception: {
    // 避孕措施选项
    options: [
      { id: 0, name: '无措施', icon: '🚫', color: '#ef4444' },
      { id: 1, name: '避孕套', icon: '🛡️', color: '#3b82f6' },
      { id: 2, name: '短效避孕药', icon: '💊', color: '#8b5cf6' },
      { id: 3, name: '长效避孕药', icon: '💉', color: '#06b6d4' },
      { id: 4, name: '节育环', icon: '⭕', color: '#10b981' },
      { id: 5, name: '体外射精', icon: '🔄', color: '#f59e0b' },
      { id: 6, name: '安全期', icon: '📅', color: '#84cc16' },
      { id: 7, name: '其他', icon: '❓', color: '#6b7280' }
    ],

    // 在日历上的展示配置
    display: {
      // 图标在日期单元格中的位置顺序：上左下右的顺序
      positionOrder: ['top', 'left', 'bottom', 'right'],
      
      // 每个位置的图标大小
      iconSize: {
        top: 10,
        left: 10,
        bottom: 10,
        right: 10
      },
      
      // 图标的偏移位置（相对于单元格边缘的距离）
      iconOffset: {
        top: 2,
        left: 2,
        bottom: 2,
        right: 2
      },
      
      // 是否启用避孕措施展示
      enabled: true,
      
      // 最多显示的避孕措施图标数量
      maxIcons: 4
    }
  }
};