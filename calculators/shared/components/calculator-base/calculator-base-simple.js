/**
 * 简化版计算器基础组件
 */

Component({
  properties: {
    config: {
      type: Object,
      value: null
    },
    type: {
      type: String,
      value: 'form'
    }
  },

  data: {
    formData: {},
    result: null,
    loading: false,
    showResult: false
  },

  methods: {
    /**
     * 表单输入变化
     */
    onInputChange(e) {
      const { field } = e.currentTarget.dataset;
      let value = e.detail.value;

      // 处理选择器的值
      if (e.type === 'change' && e.currentTarget.dataset.options) {
        const options = e.currentTarget.dataset.options;
        value = options[value].value;
      }

      this.setData({
        [`formData.${field}`]: value
      });
    },

    /**
     * 计算按钮点击
     */
    onCalculateClick() {
      const { config, formData } = this.data;
      
      if (!config) {
        wx.showToast({
          title: '配置未加载',
          icon: 'none'
        });
        return;
      }

      // 简单验证
      const requiredFields = config.fields.filter(field => field.required);
      for (const field of requiredFields) {
        if (!formData[field.name]) {
          wx.showToast({
            title: `请输入${field.label}`,
            icon: 'none'
          });
          return;
        }
      }

      this.setData({ loading: true });

      // 触发计算事件
      this.triggerEvent('calculate', {
        formData,
        resolve: (result) => {
          this.setData({
            result,
            showResult: true,
            loading: false
          });
        },
        reject: (error) => {
          wx.showToast({
            title: error.message || '计算失败',
            icon: 'none'
          });
          this.setData({ loading: false });
        }
      });
    }
  }
});
