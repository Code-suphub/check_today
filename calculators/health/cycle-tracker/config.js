/**
 * 生理周期视觉配置
 * 统一管理日历颜色、图案和样式
 */

const CycleVisualConfig = {
  // 周期类型配置
  cycleTypes: {
    // 月经期
    period: {
      name: '月经期',
      color: '#E53935', // 大红色
      backgroundColor: '#E53935',
      textColor: '#FFFFFF',
      pattern: 'solid', // 纯色填充
      icon: null,
      legendDot: {
        color: '#E53935',
        style: 'solid'
      }
    },
    
    // 预测月经期
    'predicted-period': {
      name: '预测经期',
      color: '#F06292', // 粉色
      backgroundColor: 'transparent',
      textColor: '#666666',
      pattern: 'cross', // 叉号图案
      icon: {
        type: 'cross',
        size: 12,
        color: '#F06292',
        density: 'dense' // 密集
      },
      legendDot: {
        color: '#F06292',
        style: 'solid'
      }
    },
    
    // 易孕期
    fertile: {
      name: '易孕期',
      color: '#FCE4EC', // 粉色
      backgroundColor: '#FCE4EC', // 浅粉色背景
      textColor: '#666666',
      pattern: 'solid',
      icon: null,
      legendDot: {
        color: '#FCE4EC',
        style: 'solid'
      }
    },
    
    // 前安全期
    'safe-before': {
      name: '前安全期',
      color: '#66BB6A', // 绿色
      backgroundColor: '#66BB6A', // 绿色背景
      textColor: '#FFFFFF',
      pattern: 'dots',
      icon: {
        type: 'dot',
        size: 6,
        color: '#FFFFFF',
        count: 4 // 4个点
      },
      legendDot: {
        color: '#66BB6A',
        style: 'solid'
      }
    },
    
    // 后安全期
    'safe-after': {
      name: '后安全期',
      color: '#42A5F5', // 蓝色
      backgroundColor: '#42A5F5', // 蓝色背景
      textColor: '#FFFFFF',
      pattern: 'cross',
      icon: {
        type: 'cross',
        size: 10,
        color: '#FFFFFF',
        density: 'sparse' // 稀疏
      },
      legendDot: {
        color: '#42A5F5',
        style: 'solid'
      }
    },
    
    // 排卵日（只用花朵图标，不用颜色）
    ovulation: {
      name: '排卵日',
      color: 'transparent',
      backgroundColor: 'transparent',
      textColor: '#666666',
      pattern: 'solid',
      legendDot: null
    }
  },
  
  // 特殊图标配置
  specialIcons: {
    // 月经开始图标
    periodStart: {
      symbol: '▶', // 向右箭头
      size: 10,
      color: '#FFFFFF',
      position: 'top-right'
    },
    
    // 月经结束图标
    periodEnd: {
      symbol: '⏸', // 双竖线（暂停符号）
      size: 10,
      color: '#FFFFFF',
      position: 'top-right'
    }
  },
  
  // 图案渲染函数
  renderPattern: {
    // 叉号图案
    cross: (ctx, x, y, size, color, density = 'normal') => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      
      const spacing = density === 'dense' ? size / 3 : size / 2;
      const crossSize = density === 'dense' ? 3 : 4;
      
      for (let i = 0; i < size; i += spacing) {
        for (let j = 0; j < size; j += spacing) {
          // 绘制叉号
          ctx.beginPath();
          ctx.moveTo(x + i - crossSize/2, y + j - crossSize/2);
          ctx.lineTo(x + i + crossSize/2, y + j + crossSize/2);
          ctx.moveTo(x + i + crossSize/2, y + j - crossSize/2);
          ctx.lineTo(x + i - crossSize/2, y + j + crossSize/2);
          ctx.stroke();
        }
      }
    },
    
    // 点图案
    dots: (ctx, x, y, size, color, count = 4) => {
      ctx.fillStyle = color;
      
      const spacing = size / Math.sqrt(count);
      const dotSize = 2;
      
      for (let i = 0; i < Math.sqrt(count); i++) {
        for (let j = 0; j < Math.sqrt(count); j++) {
          ctx.beginPath();
          ctx.arc(
            x + (i + 0.5) * spacing, 
            y + (j + 0.5) * spacing, 
            dotSize, 
            0, 
            2 * Math.PI
          );
          ctx.fill();
        }
      }
    }
  }
};

module.exports = CycleVisualConfig;