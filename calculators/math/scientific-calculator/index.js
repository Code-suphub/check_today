/**
 * 科学计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('科学计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('scientific-calculator', {
        refactorStatus: 'in-progress',
        notes: '科学计算器页面已创建'
      });
      
    } catch (error) {
      console.error('页面初始化失败:', error);
      wx.showToast({
        title: '页面加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 加载计算器配置
   */
  async loadConfig() {
    try {
      const config = {
        id: "scientific-calculator",
        name: "科学计算器",
        description: "支持高级数学函数、三角函数、对数、指数等科学计算",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "basic", label: "基础运算" },
              { value: "trigonometric", label: "三角函数" },
              { value: "logarithmic", label: "对数函数" },
              { value: "exponential", label: "指数函数" },
              { value: "statistical", label: "统计函数" },
              { value: "complex", label: "复数运算" }
            ]
          },
          {
            name: "expression",
            label: "计算表达式",
            type: "text",
            required: false,
            placeholder: "请输入计算表达式",
            help: "支持基础运算符：+、-、*、/、^、()等"
          },
          {
            name: "number1",
            label: "数值1",
            type: "number",
            required: false,
            placeholder: "请输入第一个数值",
            step: 0.000001,
            help: "第一个操作数"
          },
          {
            name: "number2",
            label: "数值2",
            type: "number",
            required: false,
            placeholder: "请输入第二个数值",
            step: 0.000001,
            help: "第二个操作数（如需要）"
          },
          {
            name: "function",
            label: "函数类型",
            type: "select",
            required: false,
            placeholder: "请选择函数",
            options: [
              { value: "sin", label: "正弦 sin(x)" },
              { value: "cos", label: "余弦 cos(x)" },
              { value: "tan", label: "正切 tan(x)" },
              { value: "asin", label: "反正弦 asin(x)" },
              { value: "acos", label: "反余弦 acos(x)" },
              { value: "atan", label: "反正切 atan(x)" },
              { value: "ln", label: "自然对数 ln(x)" },
              { value: "log10", label: "常用对数 log10(x)" },
              { value: "exp", label: "指数 e^x" },
              { value: "sqrt", label: "平方根 √x" },
              { value: "cbrt", label: "立方根 ∛x" },
              { value: "factorial", label: "阶乘 x!" }
            ]
          },
          {
            name: "angleUnit",
            label: "角度单位",
            type: "select",
            required: false,
            placeholder: "请选择角度单位",
            options: [
              { value: "degree", label: "度 (°)" },
              { value: "radian", label: "弧度 (rad)" }
            ],
            default: "degree",
            help: "三角函数计算时的角度单位"
          },
          {
            name: "precision",
            label: "计算精度",
            type: "select",
            required: false,
            placeholder: "请选择精度",
            options: [
              { value: "6", label: "6位小数" },
              { value: "8", label: "8位小数" },
              { value: "10", label: "10位小数" },
              { value: "12", label: "12位小数" }
            ],
            default: "8"
          }
        ],
        defaultValues: {
          calculationType: "basic",
          expression: "",
          number1: "",
          number2: "",
          function: "",
          angleUnit: "degree",
          precision: "8"
        },
        help: "本计算器支持高级数学函数计算，包括三角函数、对数、指数等"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算科学函数
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始科学计算:', formData);
      
      const result = await this.calculateScientific(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('scientific-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '科学计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('scientific-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 科学计算逻辑
   */
  async calculateScientific(formData) {
    const {
      calculationType,
      expression,
      number1,
      number2,
      function: func,
      angleUnit = 'degree',
      precision = '8'
    } = formData;

    const precisionDigits = parseInt(precision);
    let result, explanation, details = [];

    switch (calculationType) {
      case 'basic':
        if (expression) {
          result = this.evaluateExpression(expression);
          explanation = `表达式 ${expression} = ${result.toFixed(precisionDigits)}`;
          details.push(
            { label: '表达式', value: expression },
            { label: '计算结果', value: result.toFixed(precisionDigits) }
          );
        } else {
          throw new Error('请输入计算表达式');
        }
        break;

      case 'trigonometric':
        if (!func || !number1 && number1 !== 0) {
          throw new Error('请选择三角函数并输入数值');
        }
        result = this.calculateTrigonometric(func, parseFloat(number1), angleUnit);
        explanation = `${this.getFunctionName(func)}(${number1}${angleUnit === 'degree' ? '°' : 'rad'}) = ${result.toFixed(precisionDigits)}`;
        details.push(
          { label: '函数', value: this.getFunctionName(func) },
          { label: '输入值', value: number1.toString(), unit: angleUnit === 'degree' ? '°' : 'rad' },
          { label: '计算结果', value: result.toFixed(precisionDigits) }
        );
        break;

      case 'logarithmic':
        if (!func || !number1 && number1 !== 0) {
          throw new Error('请选择对数函数并输入数值');
        }
        result = this.calculateLogarithmic(func, parseFloat(number1));
        explanation = `${this.getFunctionName(func)}(${number1}) = ${result.toFixed(precisionDigits)}`;
        details.push(
          { label: '函数', value: this.getFunctionName(func) },
          { label: '输入值', value: number1.toString() },
          { label: '计算结果', value: result.toFixed(precisionDigits) }
        );
        break;

      case 'exponential':
        if (!func || !number1 && number1 !== 0) {
          throw new Error('请选择指数函数并输入数值');
        }
        result = this.calculateExponential(func, parseFloat(number1));
        explanation = `${this.getFunctionName(func)}(${number1}) = ${result.toFixed(precisionDigits)}`;
        details.push(
          { label: '函数', value: this.getFunctionName(func) },
          { label: '输入值', value: number1.toString() },
          { label: '计算结果', value: result.toFixed(precisionDigits) }
        );
        break;

      case 'statistical':
        if (!number1 && number1 !== 0) {
          throw new Error('请输入数值');
        }
        result = this.calculateStatistical(func, parseFloat(number1));
        explanation = `${this.getFunctionName(func)}(${number1}) = ${result.toFixed(precisionDigits)}`;
        details.push(
          { label: '函数', value: this.getFunctionName(func) },
          { label: '输入值', value: number1.toString() },
          { label: '计算结果', value: result.toFixed(precisionDigits) }
        );
        break;

      default:
        throw new Error('不支持的计算类型');
    }

    details.push(
      { label: '计算类型', value: this.getCalculationTypeName(calculationType) },
      { label: '计算精度', value: precisionDigits.toString(), unit: '位小数' }
    );

    return {
      main: {
        label: '计算结果',
        value: result.toFixed(precisionDigits),
        unit: ''
      },
      details,
      explanation,
      tips: [
        '科学计算器支持高精度计算',
        '三角函数可选择度或弧度单位',
        '对数函数要求输入值大于0',
        this.getCalculationTip(calculationType),
        '复杂表达式建议分步计算验证'
      ]
    };
  },

  /**
   * 计算表达式
   */
  evaluateExpression(expression) {
    try {
      // 简单的表达式计算（实际应用中应使用更安全的表达式解析器）
      // 这里只是演示，实际应该实现完整的数学表达式解析
      const sanitized = expression.replace(/[^0-9+\-*/.() ]/g, '');
      return Function('"use strict"; return (' + sanitized + ')')();
    } catch (error) {
      throw new Error('表达式格式错误');
    }
  },

  /**
   * 计算三角函数
   */
  calculateTrigonometric(func, value, angleUnit) {
    let radianValue = angleUnit === 'degree' ? value * Math.PI / 180 : value;

    switch (func) {
      case 'sin':
        return Math.sin(radianValue);
      case 'cos':
        return Math.cos(radianValue);
      case 'tan':
        return Math.tan(radianValue);
      case 'asin':
        const asinResult = Math.asin(value);
        return angleUnit === 'degree' ? asinResult * 180 / Math.PI : asinResult;
      case 'acos':
        const acosResult = Math.acos(value);
        return angleUnit === 'degree' ? acosResult * 180 / Math.PI : acosResult;
      case 'atan':
        const atanResult = Math.atan(value);
        return angleUnit === 'degree' ? atanResult * 180 / Math.PI : atanResult;
      default:
        throw new Error('不支持的三角函数');
    }
  },

  /**
   * 计算对数函数
   */
  calculateLogarithmic(func, value) {
    if (value <= 0) {
      throw new Error('对数函数的输入值必须大于0');
    }

    switch (func) {
      case 'ln':
        return Math.log(value);
      case 'log10':
        return Math.log10(value);
      default:
        throw new Error('不支持的对数函数');
    }
  },

  /**
   * 计算指数函数
   */
  calculateExponential(func, value) {
    switch (func) {
      case 'exp':
        return Math.exp(value);
      case 'sqrt':
        if (value < 0) {
          throw new Error('平方根的输入值不能为负数');
        }
        return Math.sqrt(value);
      case 'cbrt':
        return Math.cbrt(value);
      default:
        throw new Error('不支持的指数函数');
    }
  },

  /**
   * 计算统计函数
   */
  calculateStatistical(func, value) {
    switch (func) {
      case 'factorial':
        if (value < 0 || !Number.isInteger(value)) {
          throw new Error('阶乘要求非负整数');
        }
        return this.factorial(value);
      default:
        throw new Error('不支持的统计函数');
    }
  },

  /**
   * 计算阶乘
   */
  factorial(n) {
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  },

  /**
   * 获取函数名称
   */
  getFunctionName(func) {
    const names = {
      sin: '正弦',
      cos: '余弦',
      tan: '正切',
      asin: '反正弦',
      acos: '反余弦',
      atan: '反正切',
      ln: '自然对数',
      log10: '常用对数',
      exp: '指数',
      sqrt: '平方根',
      cbrt: '立方根',
      factorial: '阶乘'
    };
    return names[func] || func;
  },

  /**
   * 获取计算类型名称
   */
  getCalculationTypeName(type) {
    const names = {
      basic: '基础运算',
      trigonometric: '三角函数',
      logarithmic: '对数函数',
      exponential: '指数函数',
      statistical: '统计函数',
      complex: '复数运算'
    };
    return names[type] || type;
  },

  /**
   * 获取计算提示
   */
  getCalculationTip(type) {
    const tips = {
      basic: '支持基本四则运算和括号',
      trigonometric: '注意角度单位的选择',
      logarithmic: '输入值必须为正数',
      exponential: '注意数值范围避免溢出',
      statistical: '阶乘仅支持非负整数',
      complex: '复数运算需要特殊格式'
    };
    return tips[type] || '注意输入格式的正确性';
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('科学计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/math/scientific-calculator/index`,
      imageUrl: '/images/share/scientific-calculator.png'
    };
  }
});
