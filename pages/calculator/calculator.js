/**
 * 计算器页面 - 基础计算器
 * 其他专业计算器已拆分到独立页面
 */

Page({
  data: {
    calculatorType: 'basic',
    display: '0',
    currentInput: '',
    operator: '',
    previousInput: '',
    waitingForOperand: false,
    history: []
  },

  onLoad(options) {
    const { calculatorId } = options;
    
    if (calculatorId && calculatorId !== 'basic') {
      // 所有专业计算器都已拆分到独立页面
      this.redirectToCalculatorList();
      return;
    }
    
    // 默认显示基础计算器
    this.setData({
      calculatorType: 'basic',
      display: '0'
    });
  },

  // 重定向到计算器列表
  redirectToCalculatorList() {
    wx.showModal({
      title: '计算器已升级',
      content: '该计算器已迁移到专门的页面，功能更强大！是否前往查看？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  },

  // 基础计算器功能
  onNumber(e) {
    const { number } = e.currentTarget.dataset;
    const { display, waitingForOperand } = this.data;
    
    if (waitingForOperand) {
      this.setData({
        display: number,
        waitingForOperand: false
      });
    } else {
      this.setData({
        display: display === '0' ? number : display + number
      });
    }
  },

  onOperator(e) {
    const { operator } = e.currentTarget.dataset;
    const { display, currentInput, operator: currentOperator } = this.data;
    
    if (currentInput && currentOperator && !this.data.waitingForOperand) {
      this.calculate();
    }
    
    this.setData({
      currentInput: display,
      operator: operator,
      waitingForOperand: true
    });
  },

  onEquals() {
    this.calculate();
  },

  onDecimal() {
    const { display, waitingForOperand } = this.data;
    
    if (waitingForOperand) {
      this.setData({
        display: '0.',
        waitingForOperand: false
      });
    } else if (display.indexOf('.') === -1) {
      this.setData({
        display: display + '.'
      });
    }
  },

  onClear() {
    this.setData({
      display: '0',
      currentInput: '',
      operator: '',
      previousInput: '',
      waitingForOperand: false
    });
  },

  onClearEntry() {
    this.setData({
      display: '0'
    });
  },

  onBackspace() {
    const { display } = this.data;
    
    if (display.length > 1) {
      this.setData({
        display: display.slice(0, -1)
      });
    } else {
      this.setData({
        display: '0'
      });
    }
  },

  calculate() {
    const { currentInput, operator, display } = this.data;
    
    if (!currentInput || !operator) return;
    
    const prev = parseFloat(currentInput);
    const current = parseFloat(display);
    let result = 0;
    
    switch (operator) {
      case '+':
        result = prev + current;
        break;
      case '-':
        result = prev - current;
        break;
      case '×':
        result = prev * current;
        break;
      case '÷':
        if (current === 0) {
          wx.showToast({
            title: '不能除以零',
            icon: 'none'
          });
          return;
        }
        result = prev / current;
        break;
      default:
        return;
    }
    
    this.setData({
      display: result.toString(),
      currentInput: '',
      operator: '',
      waitingForOperand: true
    });
  },

  // 跳转到计算器列表
  goToCalculatorList() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    return {
      title: '实用计算器工具',
      path: '/pages/index/index'
    };
  }
});