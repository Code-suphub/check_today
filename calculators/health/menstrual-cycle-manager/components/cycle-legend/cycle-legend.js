// calculators/health/menstrual-cycle-manager/components/cycle-legend/cycle-legend.js
// 周期图例组件

Component({
  properties: {
    // 图例显示控制
    legendVisibility: {
      type: Object,
      value: {}
    },
    
    // 周期配置
    cycleConfig: {
      type: Object,
      value: {}
    }
  },

  data: {
    // 图例项配置
    legendItems: [
      { key: 'menstrual', order: 1 },
      { key: 'predicted-period', order: 2 },
      { key: 'ovulation', order: 3 },
      { key: 'fertile', order: 4 },
      { key: 'safe-before', order: 5 },
      { key: 'safe-after', order: 6 }
    ]
  },

  methods: {
    /**
     * 图例项点击事件
     */
    onLegendItemTap(event) {
      const { type } = event.currentTarget.dataset;
      
      this.triggerEvent('legendtap', {
        type: type,
        visible: !this.data.legendVisibility[type]
      });
    },

    /**
     * 获取图例项样式
     */
    getLegendItemStyle(key) {
      const config = this.data.cycleConfig[key];
      const isVisible = this.data.legendVisibility[key];
      
      if (!config) return {};
      
      return {
        opacity: isVisible ? 1 : 0.3,
        backgroundColor: isVisible ? config.legendDot.color : '#f0f0f0'
      };
    },

    /**
     * 获取图例项文本样式
     */
    getLegendTextStyle(key) {
      const isVisible = this.data.legendVisibility[key];
      
      return {
        color: isVisible ? '#333' : '#999',
        fontWeight: isVisible ? '500' : '400'
      };
    }
  }
});