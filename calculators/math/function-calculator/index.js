/**
 * 数学函数计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('数学函数计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('function-calculator', {
        refactorStatus: 'in-progress',
        notes: '数学函数计算器页面已创建'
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

  async loadConfig() {
    try {
      const config = {
        id: "function-calculator",
        name: "数学函数计算器",
        description: "计算各种数学函数值，包括三角函数、对数函数、指数函数等",
        fields: [
          {
            name: "functionType",
            label: "函数类型",
            type: "select",
            required: true,
            placeholder: "请选择函数类型",
            options: [
              { value: "trigonometric", label: "三角函数" },
              { value: "logarithmic", label: "对数函数" },
              { value: "exponential", label: "指数函数" },
              { value: "hyperbolic", label: "双曲函数" },
              { value: "polynomial", label: "多项式函数" },
              { value: "special", label: "特殊函数" }
            ]
          },
          {
            name: "specificFunction",
            label: "具体函数",
            type: "select",
            required: true,
            placeholder: "请选择具体函数",
            options: [
              { value: "sin", label: "正弦函数 sin(x)" },
              { value: "cos", label: "余弦函数 cos(x)" },
              { value: "tan", label: "正切函数 tan(x)" },
              { value: "asin", label: "反正弦函数 arcsin(x)" },
              { value: "acos", label: "反余弦函数 arccos(x)" },
              { value: "atan", label: "反正切函数 arctan(x)" },
              { value: "ln", label: "自然对数 ln(x)" },
              { value: "log10", label: "常用对数 log₁₀(x)" },
              { value: "log2", label: "二进制对数 log₂(x)" },
              { value: "exp", label: "指数函数 eˣ" },
              { value: "pow", label: "幂函数 xⁿ" },
              { value: "sqrt", label: "平方根 √x" },
              { value: "cbrt", label: "立方根 ∛x" },
              { value: "sinh", label: "双曲正弦 sinh(x)" },
              { value: "cosh", label: "双曲余弦 cosh(x)" },
              { value: "tanh", label: "双曲正切 tanh(x)" },
              { value: "factorial", label: "阶乘 x!" },
              { value: "gamma", label: "伽马函数 Γ(x)" },
              { value: "abs", label: "绝对值 |x|" },
              { value: "floor", label: "向下取整 ⌊x⌋" },
              { value: "ceil", label: "向上取整 ⌈x⌉" },
              { value: "round", label: "四舍五入 round(x)" }
            ]
          },
          {
            name: "inputValue",
            label: "输入值 (x)",
            type: "number",
            required: true,
            placeholder: "请输入x值",
            step: 0.000001,
            help: "函数的输入参数"
          },
          {
            name: "powerValue",
            label: "指数值 (n)",
            type: "number",
            required: false,
            placeholder: "请输入指数值",
            step: 0.000001,
            help: "用于幂函数 xⁿ"
          },
          {
            name: "angleUnit",
            label: "角度单位",
            type: "select",
            required: false,
            placeholder: "请选择角度单位",
            options: [
              { value: "radian", label: "弧度 (rad)" },
              { value: "degree", label: "角度 (°)" },
              { value: "gradian", label: "梯度 (grad)" }
            ],
            default: "radian",
            help: "三角函数的角度单位"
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
          },
          {
            name: "showSteps",
            label: "显示计算步骤",
            type: "switch",
            required: false,
            default: false,
            help: "显示详细的计算过程"
          }
        ],
        defaultValues: {
          functionType: "trigonometric",
          specificFunction: "sin",
          inputValue: "",
          powerValue: "",
          angleUnit: "radian",
          precision: "8",
          showSteps: false
        },
        help: "本工具可以计算各种数学函数的值，支持高精度计算"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算数学函数:', formData);
      const result = await this.calculateFunction(formData);
      refactorTracker.updateCalculatorStatus('function-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '数学函数计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('function-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateFunction(formData) {
    const { specificFunction, inputValue, powerValue, angleUnit, precision, showSteps } = formData;
    
    if (inputValue === '' || inputValue === null || inputValue === undefined) {
      throw new Error('请输入x值');
    }

    const x = parseFloat(inputValue);
    const n = powerValue ? parseFloat(powerValue) : 2;
    const precisionDigits = parseInt(precision);

    // 验证输入值的有效性
    this.validateInput(specificFunction, x, n);

    // 转换角度单位（如果需要）
    const convertedX = this.convertAngle(x, angleUnit, specificFunction);

    // 计算函数值
    const result = this.computeFunction(specificFunction, convertedX, n);
    
    // 生成计算步骤
    const steps = showSteps ? this.generateCalculationSteps(specificFunction, x, convertedX, n, result, angleUnit) : [];

    // 获取函数信息
    const functionInfo = this.getFunctionInfo(specificFunction);

    return {
      main: { label: "函数值", value: result.toFixed(precisionDigits), unit: "" },
      details: [
        { label: "函数", value: functionInfo.expression },
        { label: "输入值", value: x.toString() },
        { label: "函数值", value: result.toFixed(precisionDigits) },
        { label: "函数类型", value: functionInfo.type },
        { label: "定义域", value: functionInfo.domain },
        { label: "值域", value: functionInfo.range },
        { label: "计算精度", value: precisionDigits.toString(), unit: "位小数" }
      ],
      explanation: `${functionInfo.expression} = ${result.toFixed(precisionDigits)}`,
      tips: [
        functionInfo.description,
        "注意函数的定义域限制",
        "三角函数默认使用弧度制",
        "高精度计算可能存在舍入误差"
      ],
      steps: steps,
      functionInfo: functionInfo
    };
  },

  validateInput(func, x, n) {
    switch (func) {
      case 'asin':
      case 'acos':
        if (x < -1 || x > 1) {
          throw new Error('反三角函数的输入值必须在[-1, 1]范围内');
        }
        break;
      case 'ln':
      case 'log10':
      case 'log2':
        if (x <= 0) {
          throw new Error('对数函数的输入值必须大于0');
        }
        break;
      case 'sqrt':
        if (x < 0) {
          throw new Error('平方根函数的输入值不能为负数');
        }
        break;
      case 'factorial':
        if (x < 0 || !Number.isInteger(x)) {
          throw new Error('阶乘函数的输入值必须是非负整数');
        }
        if (x > 170) {
          throw new Error('阶乘函数的输入值过大，可能导致溢出');
        }
        break;
      case 'tan':
        const piHalf = Math.PI / 2;
        if (Math.abs(x % Math.PI - piHalf) < 1e-10) {
          throw new Error('正切函数在π/2 + nπ处未定义');
        }
        break;
    }
  },

  convertAngle(x, unit, func) {
    const trigFunctions = ['sin', 'cos', 'tan', 'sinh', 'cosh', 'tanh'];
    
    if (!trigFunctions.includes(func)) {
      return x;
    }

    switch (unit) {
      case 'degree':
        return x * Math.PI / 180;
      case 'gradian':
        return x * Math.PI / 200;
      default:
        return x;
    }
  },

  computeFunction(func, x, n) {
    switch (func) {
      case 'sin':
        return Math.sin(x);
      case 'cos':
        return Math.cos(x);
      case 'tan':
        return Math.tan(x);
      case 'asin':
        return Math.asin(x);
      case 'acos':
        return Math.acos(x);
      case 'atan':
        return Math.atan(x);
      case 'ln':
        return Math.log(x);
      case 'log10':
        return Math.log10(x);
      case 'log2':
        return Math.log2(x);
      case 'exp':
        return Math.exp(x);
      case 'pow':
        return Math.pow(x, n);
      case 'sqrt':
        return Math.sqrt(x);
      case 'cbrt':
        return Math.cbrt(x);
      case 'sinh':
        return Math.sinh(x);
      case 'cosh':
        return Math.cosh(x);
      case 'tanh':
        return Math.tanh(x);
      case 'factorial':
        return this.factorial(x);
      case 'gamma':
        return this.gamma(x);
      case 'abs':
        return Math.abs(x);
      case 'floor':
        return Math.floor(x);
      case 'ceil':
        return Math.ceil(x);
      case 'round':
        return Math.round(x);
      default:
        throw new Error('不支持的函数类型');
    }
  },

  factorial(n) {
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  },

  gamma(x) {
    // 使用Lanczos近似计算伽马函数
    if (x < 0.5) {
      return Math.PI / (Math.sin(Math.PI * x) * this.gamma(1 - x));
    }
    
    x -= 1;
    const p = [
      0.99999999999980993,
      676.5203681218851,
      -1259.1392167224028,
      771.32342877765313,
      -176.61502916214059,
      12.507343278686905,
      -0.13857109526572012,
      9.9843695780195716e-6,
      1.5056327351493116e-7
    ];
    
    let a = p[0];
    for (let i = 1; i < p.length; i++) {
      a += p[i] / (x + i);
    }
    
    const t = x + p.length - 1.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  },

  generateCalculationSteps(func, originalX, convertedX, n, result, angleUnit) {
    const steps = [];
    
    // 添加角度转换步骤
    if (originalX !== convertedX) {
      const unitName = angleUnit === 'degree' ? '度' : '梯度';
      steps.push(`步骤1: 将${originalX}${unitName}转换为弧度: ${convertedX.toFixed(6)}`);
    }
    
    // 添加函数计算步骤
    const functionInfo = this.getFunctionInfo(func);
    steps.push(`步骤${steps.length + 1}: 计算${functionInfo.expression}`);
    
    // 根据函数类型添加具体步骤
    switch (func) {
      case 'pow':
        steps.push(`步骤${steps.length + 1}: ${originalX}^${n} = ${result.toFixed(6)}`);
        break;
      case 'factorial':
        if (originalX <= 10) {
          let factorialSteps = [];
          for (let i = 1; i <= originalX; i++) {
            factorialSteps.push(i.toString());
          }
          steps.push(`步骤${steps.length + 1}: ${originalX}! = ${factorialSteps.join(' × ')} = ${result}`);
        } else {
          steps.push(`步骤${steps.length + 1}: ${originalX}! = ${result.toExponential(6)}`);
        }
        break;
      default:
        steps.push(`步骤${steps.length + 1}: 结果 = ${result.toFixed(6)}`);
    }
    
    return steps;
  },

  getFunctionInfo(func) {
    const functionInfoMap = {
      sin: {
        expression: 'sin(x)',
        type: '三角函数',
        domain: '(-∞, +∞)',
        range: '[-1, 1]',
        description: '正弦函数，周期为2π'
      },
      cos: {
        expression: 'cos(x)',
        type: '三角函数',
        domain: '(-∞, +∞)',
        range: '[-1, 1]',
        description: '余弦函数，周期为2π'
      },
      tan: {
        expression: 'tan(x)',
        type: '三角函数',
        domain: 'x ≠ π/2 + nπ',
        range: '(-∞, +∞)',
        description: '正切函数，周期为π'
      },
      asin: {
        expression: 'arcsin(x)',
        type: '反三角函数',
        domain: '[-1, 1]',
        range: '[-π/2, π/2]',
        description: '反正弦函数'
      },
      acos: {
        expression: 'arccos(x)',
        type: '反三角函数',
        domain: '[-1, 1]',
        range: '[0, π]',
        description: '反余弦函数'
      },
      atan: {
        expression: 'arctan(x)',
        type: '反三角函数',
        domain: '(-∞, +∞)',
        range: '(-π/2, π/2)',
        description: '反正切函数'
      },
      ln: {
        expression: 'ln(x)',
        type: '对数函数',
        domain: '(0, +∞)',
        range: '(-∞, +∞)',
        description: '自然对数函数，底数为e'
      },
      log10: {
        expression: 'log₁₀(x)',
        type: '对数函数',
        domain: '(0, +∞)',
        range: '(-∞, +∞)',
        description: '常用对数函数，底数为10'
      },
      log2: {
        expression: 'log₂(x)',
        type: '对数函数',
        domain: '(0, +∞)',
        range: '(-∞, +∞)',
        description: '二进制对数函数，底数为2'
      },
      exp: {
        expression: 'eˣ',
        type: '指数函数',
        domain: '(-∞, +∞)',
        range: '(0, +∞)',
        description: '自然指数函数，底数为e'
      },
      pow: {
        expression: 'xⁿ',
        type: '幂函数',
        domain: '取决于指数n',
        range: '取决于指数n',
        description: '幂函数，x的n次方'
      },
      sqrt: {
        expression: '√x',
        type: '根式函数',
        domain: '[0, +∞)',
        range: '[0, +∞)',
        description: '平方根函数'
      },
      cbrt: {
        expression: '∛x',
        type: '根式函数',
        domain: '(-∞, +∞)',
        range: '(-∞, +∞)',
        description: '立方根函数'
      },
      sinh: {
        expression: 'sinh(x)',
        type: '双曲函数',
        domain: '(-∞, +∞)',
        range: '(-∞, +∞)',
        description: '双曲正弦函数'
      },
      cosh: {
        expression: 'cosh(x)',
        type: '双曲函数',
        domain: '(-∞, +∞)',
        range: '[1, +∞)',
        description: '双曲余弦函数'
      },
      tanh: {
        expression: 'tanh(x)',
        type: '双曲函数',
        domain: '(-∞, +∞)',
        range: '(-1, 1)',
        description: '双曲正切函数'
      },
      factorial: {
        expression: 'x!',
        type: '特殊函数',
        domain: '非负整数',
        range: '正整数',
        description: '阶乘函数'
      },
      gamma: {
        expression: 'Γ(x)',
        type: '特殊函数',
        domain: 'x > 0',
        range: '(0, +∞)',
        description: '伽马函数，阶乘的推广'
      },
      abs: {
        expression: '|x|',
        type: '基本函数',
        domain: '(-∞, +∞)',
        range: '[0, +∞)',
        description: '绝对值函数'
      },
      floor: {
        expression: '⌊x⌋',
        type: '取整函数',
        domain: '(-∞, +∞)',
        range: '整数',
        description: '向下取整函数'
      },
      ceil: {
        expression: '⌈x⌉',
        type: '取整函数',
        domain: '(-∞, +∞)',
        range: '整数',
        description: '向上取整函数'
      },
      round: {
        expression: 'round(x)',
        type: '取整函数',
        domain: '(-∞, +∞)',
        range: '整数',
        description: '四舍五入函数'
      }
    };

    return functionInfoMap[func] || {
      expression: func + '(x)',
      type: '未知函数',
      domain: '未知',
      range: '未知',
      description: '函数信息未定义'
    };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('数学函数计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/math/function-calculator/index`,
      imageUrl: '/images/share/function-calculator.png'
    };
  }
});
