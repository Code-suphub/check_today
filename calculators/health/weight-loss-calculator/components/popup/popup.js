// 通用弹窗组件
Component({
  // 组件属性
  properties: {
    isOpen: {
      type: Boolean,
      value: false
    },
    title: {
      type: String,
      value: ''
    },
    closable: {
      type: Boolean,
      value: true
    }
  },

  // 组件数据
  data: {},

  // 组件方法
  methods: {
    // 关闭弹窗
    onClose() {
      this.triggerEvent('close');
    },

    // 点击遮罩层
    onOverlayTap() {
      if (this.properties.closable) {
        this.onClose();
      }
    },

    // 阻止事件冒泡
    stopPropagation() {
      // 空方法，用于阻止事件冒泡
    }
  }
});