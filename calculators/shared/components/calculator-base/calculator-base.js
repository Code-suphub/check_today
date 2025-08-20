/**
 * 计算器基础组件
 * 提供通用的计算器功能和界面
 */

Component({
  properties: {
    // 计算器配置
    config: {
      type: Object,
      value: {}
    },
    // 计算器类型
    type: {
      type: String,
      value: 'form' // form, scientific, basic
    },
    // 是否显示历史记录
    showHistory: {
      type: Boolean,
      value: true
    }
  },

  data: {
    // 表单数据
    formData: {},
    // 计算结果
    result: null,
    // 是否显示结果
    showResult: false,
    // 验证错误
    errors: {},
    // 加载状态
    loading: false,
    // 历史记录
    history: [],
    // 是否显示帮助
    showHelp: false
  },

  lifetimes: {
    attached() {
      this.initializeCalculator();
      this.loadHistory();
    }
  },

  methods: {
    /**
     * 初始化计算器
     */
    initializeCalculator() {
      const { config } = this.properties;
      if (config.defaultValues) {
        this.setData({
          formData: { ...config.defaultValues }
        });
      }
    },

    /**
     * 加载历史记录
     */
    loadHistory() {
      try {
        const { config } = this.properties;
        const historyKey = `calculator_history_${config.id}`;
        const history = wx.getStorageSync(historyKey) || [];
        this.setData({ history });
      } catch (error) {
        console.error('加载历史记录失败:', error);
      }
    },

    /**
     * 保存到历史记录
     */
    saveToHistory(result) {
      try {
        const { config } = this.properties;
        const { history } = this.data;
        const historyKey = `calculator_history_${config.id}`;
        
        const historyItem = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          formData: { ...this.data.formData },
          result: { ...result }
        };

        const newHistory = [historyItem, ...history.slice(0, 19)]; // 保留最近20条
        
        wx.setStorageSync(historyKey, newHistory);
        this.setData({ history: newHistory });
      } catch (error) {
        console.error('保存历史记录失败:', error);
      }
    },

    /**
     * 输入值变化处理
     */
    onInputChange(e) {
      const { field } = e.currentTarget.dataset;
      const { value } = e.detail;
      
      this.setData({
        [`formData.${field}`]: value,
        [`errors.${field}`]: null // 清除该字段的错误
      });
    },

    /**
     * 表单验证
     */
    validateForm() {
      const { config, formData } = this.data;
      const errors = {};
      let isValid = true;

      if (config.fields) {
        config.fields.forEach(field => {
          const value = formData[field.name];
          
          // 必填验证
          if (field.required && (!value || value === '')) {
            errors[field.name] = `${field.label}不能为空`;
            isValid = false;
          }
          
          // 数值验证
          if (field.type === 'number' && value !== '' && value !== null) {
            const numValue = parseFloat(value);
            if (isNaN(numValue)) {
              errors[field.name] = `${field.label}必须是数字`;
              isValid = false;
            } else {
              if (field.min !== undefined && numValue < field.min) {
                errors[field.name] = `${field.label}不能小于${field.min}`;
                isValid = false;
              }
              if (field.max !== undefined && numValue > field.max) {
                errors[field.name] = `${field.label}不能大于${field.max}`;
                isValid = false;
              }
            }
          }
        });
      }

      this.setData({ errors });
      return isValid;
    },

    /**
     * 执行计算
     */
    async calculate() {
      if (!this.validateForm()) {
        wx.showToast({
          title: '请检查输入',
          icon: 'none'
        });
        return;
      }

      this.setData({ loading: true });

      try {
        // 触发计算事件，由父组件处理具体计算逻辑
        const result = await new Promise((resolve, reject) => {
          this.triggerEvent('calculate', {
            formData: this.data.formData,
            resolve,
            reject
          });
        });

        this.setData({
          result,
          showResult: true
        });

        // 保存到历史记录
        this.saveToHistory(result);

        // 触发计算完成事件
        this.triggerEvent('calculated', { result });

      } catch (error) {
        console.error('计算失败:', error);
        wx.showToast({
          title: error.message || '计算失败',
          icon: 'none'
        });
      } finally {
        this.setData({ loading: false });
      }
    },

    /**
     * 重置表单
     */
    reset() {
      const { config } = this.properties;
      this.setData({
        formData: config.defaultValues || {},
        result: null,
        showResult: false,
        errors: {}
      });
    },

    /**
     * 显示帮助
     */
    showHelp() {
      this.setData({ showHelp: true });
    },

    /**
     * 隐藏帮助
     */
    hideHelp() {
      this.setData({ showHelp: false });
    },

    /**
     * 使用历史记录
     */
    useHistory(e) {
      const { index } = e.currentTarget.dataset;
      const { history } = this.data;
      const historyItem = history[index];
      
      if (historyItem) {
        this.setData({
          formData: { ...historyItem.formData },
          result: { ...historyItem.result },
          showResult: true
        });
      }
    },

    /**
     * 删除历史记录
     */
    deleteHistory(e) {
      const { index } = e.currentTarget.dataset;
      const { history } = this.data;
      const { config } = this.properties;
      
      const newHistory = history.filter((_, i) => i !== index);
      const historyKey = `calculator_history_${config.id}`;
      
      try {
        wx.setStorageSync(historyKey, newHistory);
        this.setData({ history: newHistory });
      } catch (error) {
        console.error('删除历史记录失败:', error);
      }
    },

    /**
     * 分享结果
     */
    shareResult() {
      const { result, formData } = this.data;
      const { config } = this.properties;
      
      if (!result) return;

      // 触发分享事件
      this.triggerEvent('share', {
        config,
        formData,
        result
      });
    }
  }
});
