/**
 * 计算器结果展示组件
 * 提供结果渲染、格式化、计算过程展示和导出功能
 */

// 组件配置对象
const componentConfig = {
  /**
   * 组件属性定义
   */
  properties: {
    // 计算结果对象
    result: {
      type: Object,
      value: null
    },
    // 是否显示计算步骤
    showSteps: {
      type: Boolean,
      value: true
    },
    // 是否显示结果分解
    showBreakdown: {
      type: Boolean,
      value: true
    },
    // 是否允许导出
    allowExport: {
      type: Boolean,
      value: true
    },
    // 主题样式
    theme: {
      type: String,
      value: 'default' // default, dark, light
    },
    // 数值精度
    precision: {
      type: Number,
      value: 2
    }
  },

  /**
   * 组件数据
   */
  data: {
    result: null,
    showSteps: false,
    showBreakdown: false,
    exportFormat: 'text', // text, json, csv
    loading: false
  },

  /**
   * 数据监听器
   */
  observers: {
    'result': function(newResult, oldResult) {
      if (newResult !== oldResult) {
        this.setData({
          result: newResult,
          loading: false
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
      this.setData({
        result: this.properties.result,
        showSteps: this.properties.showSteps,
        showBreakdown: this.properties.showBreakdown,
        loading: false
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
     * 渲染计算结果
     */
    renderResult() {
      this.setData({
        result: this.properties.result,
        loading: false
      });
    },

    /**
     * 设置加载状态
     * @param {boolean} loading - 是否加载中
     */
    setLoading(loading) {
      this.setData({
        loading: loading
      });
    },

    /**
     * 格式化数值
     * @param {number|string} value - 数值
     * @param {string} type - 格式类型
     * @param {number} precision - 精度
     * @returns {string} 格式化后的字符串
     */
    formatValue(value, type, precision) {
      // 处理无效值
      if (value === null || value === undefined) {
        return '';
      }

      // 处理非数字值
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        return value.toString();
      }

      // 处理特殊数值
      if (!isFinite(numValue)) {
        return numValue.toString();
      }

      switch (type) {
        case 'currency':
          return this._formatCurrency(numValue, precision);
        case 'percentage':
          return this._formatPercentage(numValue, precision);
        case 'scientific':
          return this._formatScientific(numValue, precision);
        case 'number':
        default:
          return this._formatNumber(numValue, precision);
      }
    },

    /**
     * 格式化货币
     * @param {number} value - 数值
     * @param {number} precision - 精度
     * @returns {string} 格式化后的货币字符串
     */
    _formatCurrency(value, precision) {
      const fixed = Math.abs(value).toFixed(precision);
      const parts = fixed.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      const formatted = parts.join('.');
      return value < 0 ? `-¥${formatted}` : `¥${formatted}`;
    },

    /**
     * 格式化百分比
     * @param {number} value - 数值
     * @param {number} precision - 精度
     * @returns {string} 格式化后的百分比字符串
     */
    _formatPercentage(value, precision) {
      return (value * 100).toFixed(precision) + '%';
    },

    /**
     * 格式化科学计数法
     * @param {number} value - 数值
     * @param {number} precision - 精度
     * @returns {string} 格式化后的科学计数法字符串
     */
    _formatScientific(value, precision) {
      return value.toExponential(precision);
    },

    /**
     * 格式化数字
     * @param {number} value - 数值
     * @param {number} precision - 精度
     * @returns {string} 格式化后的数字字符串
     */
    _formatNumber(value, precision) {
      const fixed = value.toFixed(precision);
      const parts = fixed.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return parts.join('.');
    },

    /**
     * 切换计算步骤显示
     */
    toggleSteps() {
      this.setData({
        showSteps: !this.data.showSteps
      });
    },

    /**
     * 切换结果分解显示
     */
    toggleBreakdown() {
      this.setData({
        showBreakdown: !this.data.showBreakdown
      });
    },

    /**
     * 格式化计算步骤
     * @param {Array} steps - 步骤数组
     * @returns {Array} 格式化后的步骤数组
     */
    formatSteps(steps) {
      if (!steps || !Array.isArray(steps)) {
        return [];
      }

      return steps.map((step, index) => ({
        step: index + 1,
        description: step
      }));
    },

    /**
     * 导出计算结果
     * @param {string} format - 导出格式
     * @returns {string} 导出的数据
     */
    exportResult(format) {
      if (!this.data.result) {
        return '';
      }

      switch (format) {
        case 'text':
          return this._exportAsText();
        case 'json':
          return this._exportAsJson();
        case 'csv':
          return this._exportAsCsv();
        default:
          return '';
      }
    },

    /**
     * 导出为文本格式
     * @returns {string} 文本格式的结果
     */
    _exportAsText() {
      const result = this.data.result;
      let text = '';

      if (result.success) {
        text += `计算结果: ${result.formatted || result.result}\n`;
        text += `计算公式: ${result.formula || 'N/A'}\n`;

        if (result.variables && Object.keys(result.variables).length > 0) {
          text += `参数:\n`;
          Object.entries(result.variables).forEach(([key, value]) => {
            text += `  ${key}: ${value}\n`;
          });
        }

        if (result.steps && result.steps.length > 0) {
          text += `计算步骤:\n`;
          result.steps.forEach((step, index) => {
            text += `  ${index + 1}. ${step}\n`;
          });
        }

        if (result.breakdown && Object.keys(result.breakdown).length > 0) {
          text += `结果分解:\n`;
          Object.entries(result.breakdown).forEach(([key, value]) => {
            text += `  ${key}: ${value}\n`;
          });
        }
      } else {
        text += `计算失败\n`;
        text += `错误信息: ${result.error || 'Unknown error'}\n`;
        text += `计算公式: ${result.formula || 'N/A'}\n`;

        if (result.errors && Array.isArray(result.errors)) {
          text += `详细错误:\n`;
          result.errors.forEach((error, index) => {
            text += `  ${index + 1}. ${error}\n`;
          });
        }
      }

      return text;
    },

    /**
     * 导出为JSON格式
     * @returns {string} JSON格式的结果
     */
    _exportAsJson() {
      try {
        return JSON.stringify(this.data.result, null, 2);
      } catch (error) {
        return JSON.stringify({ error: 'Failed to serialize result' });
      }
    },

    /**
     * 导出为CSV格式
     * @returns {string} CSV格式的结果
     */
    _exportAsCsv() {
      const result = this.data.result;
      let csv = '字段,值\n';

      if (result.success) {
        csv += `计算结果,${result.result}\n`;
        csv += `格式化结果,${result.formatted || result.result}\n`;
        csv += `计算公式,${result.formula || 'N/A'}\n`;

        if (result.variables && Object.keys(result.variables).length > 0) {
          Object.entries(result.variables).forEach(([key, value]) => {
            csv += `${key},${value}\n`;
          });
        }

        if (result.breakdown && Object.keys(result.breakdown).length > 0) {
          Object.entries(result.breakdown).forEach(([key, value]) => {
            csv += `${key},${value}\n`;
          });
        }
      } else {
        csv += `计算状态,失败\n`;
        csv += `错误信息,${result.error || 'Unknown error'}\n`;
        csv += `计算公式,${result.formula || 'N/A'}\n`;
      }

      return csv;
    },

    /**
     * 复制结果事件处理
     */
    onCopyResult() {
      const result = this.data.result;
      if (!result) {
        return;
      }

      const value = result.formatted || result.result || '';
      this.triggerEvent('copy', {
        value: value,
        success: result.success
      });
    },

    /**
     * 分享结果事件处理
     */
    onShareResult() {
      const result = this.data.result;
      if (!result) {
        return;
      }

      let shareText = '';
      if (result.success) {
        shareText = `计算结果: ${result.formatted || result.result}`;
        if (result.formula) {
          shareText += `\n计算公式: ${result.formula}`;
        }
      } else {
        shareText = `计算失败: ${result.error || 'Unknown error'}`;
      }

      this.triggerEvent('share', {
        result: result,
        text: shareText
      });
    },

    /**
     * 导出按钮点击事件处理
     */
    onExport() {
      const format = this.data.exportFormat;
      const data = this.exportResult(format);

      this.triggerEvent('export', {
        format: format,
        data: data
      });
    },

    /**
     * 导出格式切换事件处理
     */
    onExportFormatChange(event) {
      this.setData({
        exportFormat: event.detail.value
      });
    },

    /**
     * 重新计算事件处理
     */
    onRecalculate() {
      this.triggerEvent('recalculate');
    },

    /**
     * 结果点击事件处理
     */
    onResultClick() {
      this.triggerEvent('resultClick', {
        result: this.data.result
      });
    },

    /**
     * 获取结果样式类
     * @returns {string} 样式类名
     */
    getResultClass() {
      let className = 'calculator-result';

      // 添加主题样式
      if (this.properties.theme) {
        className += ` ${this.properties.theme}`;
      }

      // 添加状态样式
      if (this.data.loading) {
        className += ' loading';
      } else if (this.data.result) {
        if (this.data.result.success) {
          className += ' success';
        } else {
          className += ' error';
        }
      }

      return className;
    },

    /**
     * 是否显示导出按钮
     * @returns {boolean} 是否显示
     */
    shouldShowExport() {
      if (!this.properties.allowExport) {
        return false;
      }
      if (!this.data.result) {
        return false;
      }
      return this.data.result.success === true;
    },

    /**
     * 是否显示步骤按钮
     * @returns {boolean} 是否显示
     */
    shouldShowStepsButton() {
      if (!this.properties.showSteps) {
        return false;
      }
      if (!this.data.result || !this.data.result.success) {
        return false;
      }
      if (!this.data.result.steps || !Array.isArray(this.data.result.steps)) {
        return false;
      }
      return this.data.result.steps.length > 0;
    },

    /**
     * 是否显示分解按钮
     * @returns {boolean} 是否显示
     */
    shouldShowBreakdownButton() {
      if (!this.properties.showBreakdown) {
        return false;
      }
      if (!this.data.result || !this.data.result.success) {
        return false;
      }
      if (!this.data.result.breakdown || typeof this.data.result.breakdown !== 'object') {
        return false;
      }
      return Object.keys(this.data.result.breakdown).length > 0;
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