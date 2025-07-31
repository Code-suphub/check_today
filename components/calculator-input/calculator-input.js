/**
 * 计算器输入组件
 * 提供统一的输入验证、格式化和事件处理功能
 */

// 组件配置对象
const componentConfig = {
  /**
   * 组件属性定义
   */
  properties: {
    // 输入值
    value: {
      type: String,
      value: ''
    },
    // 输入类型
    type: {
      type: String,
      value: 'text' // text, number, currency, percentage, date, email, phone, idcard
    },
    // 占位符
    placeholder: {
      type: String,
      value: '请输入'
    },
    // 是否必填
    required: {
      type: Boolean,
      value: false
    },
    // 最小值（数字类型）
    min: {
      type: Number,
      value: null
    },
    // 最大值（数字类型）
    max: {
      type: Number,
      value: null
    },
    // 精度（小数位数）
    precision: {
      type: Number,
      value: 2
    },
    // 单位
    unit: {
      type: String,
      value: ''
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      value: false
    },
    // 是否只读
    readonly: {
      type: Boolean,
      value: false
    },
    // 最大长度
    maxlength: {
      type: Number,
      value: -1
    }
  },

  /**
   * 组件数据
   */
  data: {
    value: '',
    error: '',
    focused: false,
    formatted: ''
  },

  /**
   * 数据监听器
   */
  observers: {
    'value': function(newValue, oldValue) {
      if (newValue !== oldValue) {
        this.setData({
          value: newValue,
          formatted: this.formatInput(newValue)
        });
      }
    }
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      // 初始化组件数据
      const initialValue = this.properties.value || '';
      this.setData({
        value: initialValue,
        formatted: this.formatInput(initialValue)
      });
    },

    detached() {
      // 清理资源
    }
  },

  /**
   * 组件方法
   */
  methods: {
    /**
     * 验证输入值
     * @param {string} value - 输入值
     * @returns {object} 验证结果
     */
    validateInput(value) {
      const result = {
        valid: true,
        error: ''
      };

      // 处理空值
      if (value === null || value === undefined) {
        value = '';
      }

      // 必填验证
      if (this.properties.required && (!value || value.toString().trim() === '')) {
        result.valid = false;
        result.error = '此字段为必填项';
        return result;
      }

      // 如果不是必填且为空，则通过验证
      if (!value || value.toString().trim() === '') {
        return result;
      }

      // 根据类型进行验证
      switch (this.properties.type) {
        case 'number':
        case 'currency':
        case 'percentage':
          return this._validateNumber(value);
        case 'email':
          return this._validateEmail(value);
        case 'phone':
          return this._validatePhone(value);
        case 'idcard':
          return this._validateIdCard(value);
        case 'date':
          return this._validateDate(value);
        default:
          return result;
      }
    },

    /**
     * 验证数字
     */
    _validateNumber(value) {
      const result = { valid: true, error: '' };
      const numValue = parseFloat(value);

      // 检查是否为有效数字（排除NaN、Infinity、-Infinity）
      if (isNaN(numValue) || !isFinite(numValue)) {
        result.valid = false;
        result.error = '请输入有效的数字';
        return result;
      }

      // 范围验证
      if (this.properties.min !== null && numValue < this.properties.min) {
        result.valid = false;
        result.error = `输入值不能小于${this.properties.min}`;
        return result;
      }

      if (this.properties.max !== null && numValue > this.properties.max) {
        result.valid = false;
        result.error = `输入值不能大于${this.properties.max}`;
        return result;
      }

      return result;
    },

    /**
     * 验证邮箱
     */
    _validateEmail(value) {
      const result = { valid: true, error: '' };
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(value)) {
        result.valid = false;
        result.error = '请输入有效的邮箱地址';
      }

      return result;
    },

    /**
     * 验证手机号
     */
    _validatePhone(value) {
      const result = { valid: true, error: '' };
      const phoneRegex = /^1[3-9]\d{9}$/;

      if (!phoneRegex.test(value)) {
        result.valid = false;
        result.error = '请输入有效的手机号码';
      }

      return result;
    },

    /**
     * 验证身份证号
     */
    _validateIdCard(value) {
      const result = { valid: true, error: '' };
      const idCardRegex = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;

      if (!idCardRegex.test(value)) {
        result.valid = false;
        result.error = '请输入有效的身份证号码';
      }

      return result;
    },

    /**
     * 验证日期
     */
    _validateDate(value) {
      const result = { valid: true, error: '' };
      const date = new Date(value);

      if (isNaN(date.getTime())) {
        result.valid = false;
        result.error = '请输入有效的日期格式';
      }

      return result;
    },

    /**
     * 格式化输入值
     * @param {string} value - 输入值
     * @returns {string} 格式化后的值
     */
    formatInput(value) {
      if (!value && value !== 0) {
        return '';
      }

      let formatted = value.toString();

      switch (this.properties.type) {
        case 'number':
          formatted = this._formatNumber(value);
          break;
        case 'currency':
          formatted = this._formatCurrency(value);
          break;
        case 'percentage':
          formatted = this._formatPercentage(value);
          break;
        case 'date':
          formatted = this._formatDate(value);
          break;
        case 'phone':
          formatted = this._formatPhone(value);
          break;
        default:
          formatted = value.toString();
      }

      // 添加单位
      if (this.properties.unit && formatted) {
        formatted += this.properties.unit;
      }

      return formatted;
    },

    /**
     * 格式化数字
     */
    _formatNumber(value) {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        return value.toString();
      }
      return numValue.toFixed(this.properties.precision);
    },

    /**
     * 格式化货币
     */
    _formatCurrency(value) {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        return value.toString();
      }
      return numValue.toFixed(this.properties.precision).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    /**
     * 格式化百分比
     */
    _formatPercentage(value) {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        return value.toString();
      }
      return (numValue * 100).toFixed(this.properties.precision) + '%';
    },

    /**
     * 格式化日期
     */
    _formatDate(value) {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return value.toString();
      }
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}年${month}月${day}日`;
    },

    /**
     * 格式化手机号
     */
    _formatPhone(value) {
      const phoneStr = value.toString().replace(/\D/g, '');
      if (phoneStr.length === 11) {
        return `${phoneStr.slice(0, 3)} ${phoneStr.slice(3, 7)} ${phoneStr.slice(7)}`;
      }
      return value.toString();
    },

    /**
     * 输入事件处理
     */
    onInput(event) {
      const value = event.detail.value;
      const validation = this.validateInput(value);

      this.setData({
        value: value,
        error: validation.error
      });

      this.triggerEvent('input', {
        value: value,
        valid: validation.valid
      });
    },

    /**
     * 焦点事件处理
     */
    onFocus(event) {
      this.setData({
        focused: true
      });

      this.triggerEvent('focus', {
        value: event.detail.value
      });
    },

    /**
     * 失焦事件处理
     */
    onBlur(event) {
      const value = event.detail.value;
      const formatted = this.formatInput(value);
      const validation = this.validateInput(value);

      this.setData({
        focused: false,
        formatted: formatted
      });

      this.triggerEvent('blur', {
        value: value,
        formatted: formatted,
        valid: validation.valid
      });
    },

    /**
     * 确认事件处理
     */
    onConfirm(event) {
      const value = event.detail.value;
      const validation = this.validateInput(value);

      this.triggerEvent('confirm', {
        value: value,
        valid: validation.valid
      });
    },

    /**
     * 清空事件处理
     */
    onClear() {
      this.setData({
        value: '',
        error: '',
        formatted: ''
      });

      this.triggerEvent('clear');
    },

    /**
     * 获取输入类型
     */
    getInputType() {
      const typeMap = {
        'number': 'digit',
        'currency': 'digit',
        'percentage': 'digit',
        'text': 'text',
        'email': 'text',
        'phone': 'number',
        'idcard': 'idcard',
        'date': 'text'
      };
      return typeMap[this.properties.type] || 'text';
    },

    /**
     * 获取输入框样式类
     */
    getInputClass() {
      let className = 'calculator-input';
      
      if (this.data.error) {
        className += ' error';
      }
      
      if (this.data.focused) {
        className += ' focused';
      }
      
      return className;
    },

    /**
     * 获取占位符
     */
    getPlaceholder() {
      return this.properties.placeholder;
    },

    /**
     * 获取单位
     */
    getUnit() {
      return this.properties.unit;
    },

    /**
     * 是否禁用
     */
    isDisabled() {
      return this.properties.disabled;
    },

    /**
     * 是否只读
     */
    isReadonly() {
      return this.properties.readonly;
    }
  }
};

// 注册组件
if (typeof Component !== 'undefined') {
  Component(componentConfig);
}

// 导出组件配置供测试使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = componentConfig;
}