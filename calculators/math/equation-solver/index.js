/**
 * 方程求解器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('方程求解器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('equation-solver', {
        refactorStatus: 'in-progress',
        notes: '方程求解器页面已创建'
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
        id: "equation-solver",
        name: "方程求解器",
        description: "求解各种数学方程，包括一元方程、二元方程组、二次方程等",
        fields: [
          {
            name: "equationType",
            label: "方程类型",
            type: "select",
            required: true,
            placeholder: "请选择方程类型",
            options: [
              { value: "linear_one", label: "一元一次方程" },
              { value: "quadratic", label: "一元二次方程" },
              { value: "cubic", label: "一元三次方程" },
              { value: "linear_system", label: "二元一次方程组" },
              { value: "exponential", label: "指数方程" },
              { value: "logarithmic", label: "对数方程" },
              { value: "trigonometric", label: "三角方程" }
            ]
          },
          {
            name: "coefficientA",
            label: "系数 a",
            type: "number",
            required: false,
            placeholder: "请输入系数a",
            step: 0.001,
            help: "方程的最高次项系数"
          },
          {
            name: "coefficientB",
            label: "系数 b",
            type: "number",
            required: false,
            placeholder: "请输入系数b",
            step: 0.001,
            help: "方程的一次项系数"
          },
          {
            name: "coefficientC",
            label: "系数 c",
            type: "number",
            required: false,
            placeholder: "请输入系数c",
            step: 0.001,
            help: "方程的常数项"
          },
          {
            name: "coefficientD",
            label: "系数 d",
            type: "number",
            required: false,
            placeholder: "请输入系数d",
            step: 0.001,
            help: "三次方程的三次项系数"
          },
          {
            name: "equation1A",
            label: "方程1系数a",
            type: "number",
            required: false,
            placeholder: "请输入第一个方程的x系数",
            step: 0.001,
            help: "第一个方程中x的系数"
          },
          {
            name: "equation1B",
            label: "方程1系数b",
            type: "number",
            required: false,
            placeholder: "请输入第一个方程的y系数",
            step: 0.001,
            help: "第一个方程中y的系数"
          },
          {
            name: "equation1C",
            label: "方程1常数",
            type: "number",
            required: false,
            placeholder: "请输入第一个方程的常数",
            step: 0.001,
            help: "第一个方程的常数项"
          },
          {
            name: "equation2A",
            label: "方程2系数a",
            type: "number",
            required: false,
            placeholder: "请输入第二个方程的x系数",
            step: 0.001,
            help: "第二个方程中x的系数"
          },
          {
            name: "equation2B",
            label: "方程2系数b",
            type: "number",
            required: false,
            placeholder: "请输入第二个方程的y系数",
            step: 0.001,
            help: "第二个方程中y的系数"
          },
          {
            name: "equation2C",
            label: "方程2常数",
            type: "number",
            required: false,
            placeholder: "请输入第二个方程的常数",
            step: 0.001,
            help: "第二个方程的常数项"
          },
          {
            name: "customEquation",
            label: "自定义方程",
            type: "text",
            required: false,
            placeholder: "请输入方程，如：2x+3=7",
            help: "支持简单的方程表达式"
          },
          {
            name: "precision",
            label: "计算精度",
            type: "select",
            required: false,
            placeholder: "请选择精度",
            options: [
              { value: "4", label: "4位小数" },
              { value: "6", label: "6位小数" },
              { value: "8", label: "8位小数" },
              { value: "10", label: "10位小数" }
            ],
            default: "6"
          },
          {
            name: "showSteps",
            label: "显示求解步骤",
            type: "switch",
            required: false,
            default: true,
            help: "显示详细的求解过程"
          },
          {
            name: "checkSolution",
            label: "验证解",
            type: "switch",
            required: false,
            default: true,
            help: "自动验证求解结果"
          }
        ],
        defaultValues: {
          equationType: "linear_one",
          coefficientA: "",
          coefficientB: "",
          coefficientC: "",
          coefficientD: "",
          equation1A: "",
          equation1B: "",
          equation1C: "",
          equation2A: "",
          equation2B: "",
          equation2C: "",
          customEquation: "",
          precision: "6",
          showSteps: true,
          checkSolution: true
        },
        help: "本工具可以求解各种类型的数学方程，支持显示求解步骤"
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
      console.log('开始求解方程:', formData);
      const result = await this.solveEquation(formData);
      refactorTracker.updateCalculatorStatus('equation-solver', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '方程求解功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('求解失败:', error);
      refactorTracker.addIssue('equation-solver', `求解失败: ${error.message}`);
      reject(error);
    }
  },

  async solveEquation(formData) {
    const { equationType } = formData;

    switch (equationType) {
      case 'linear_one':
        return this.solveLinearOne(formData);
      case 'quadratic':
        return this.solveQuadratic(formData);
      case 'cubic':
        return this.solveCubic(formData);
      case 'linear_system':
        return this.solveLinearSystem(formData);
      case 'exponential':
        return this.solveExponential(formData);
      case 'logarithmic':
        return this.solveLogarithmic(formData);
      case 'trigonometric':
        return this.solveTrigonometric(formData);
      default:
        throw new Error('不支持的方程类型');
    }
  },

  solveLinearOne(formData) {
    const { coefficientA, coefficientB, precision, showSteps, checkSolution } = formData;
    
    if (!coefficientA && coefficientA !== 0) {
      throw new Error('请输入系数a（x的系数）');
    }
    if (!coefficientB && coefficientB !== 0) {
      throw new Error('请输入系数b（常数项）');
    }

    const a = parseFloat(coefficientA);
    const b = parseFloat(coefficientB);
    const precisionDigits = parseInt(precision);

    if (a === 0) {
      if (b === 0) {
        return this.createResult('无穷多解', '0 = 0', '恒等式，任意实数都是解', [], precisionDigits);
      } else {
        return this.createResult('无解', `0 = ${b}`, '矛盾方程，无解', [], precisionDigits);
      }
    }

    const solution = -b / a;
    const equation = `${a}x + ${b} = 0`;
    
    let steps = [];
    if (showSteps) {
      steps = [
        `原方程: ${equation}`,
        `移项: ${a}x = ${-b}`,
        `两边除以${a}: x = ${-b}/${a}`,
        `解得: x = ${solution.toFixed(precisionDigits)}`
      ];
    }

    let verification = '';
    if (checkSolution) {
      const check = a * solution + b;
      verification = `验证: ${a} × ${solution.toFixed(precisionDigits)} + ${b} = ${check.toFixed(precisionDigits)}`;
    }

    return {
      main: { label: "方程的解", value: solution.toFixed(precisionDigits), unit: "" },
      details: [
        { label: "方程", value: equation },
        { label: "方程类型", value: "一元一次方程" },
        { label: "解", value: `x = ${solution.toFixed(precisionDigits)}` },
        { label: "解的性质", value: "唯一解" },
        { label: "验证结果", value: verification }
      ],
      explanation: `一元一次方程 ${equation} 的解为 x = ${solution.toFixed(precisionDigits)}。`,
      tips: [
        "一元一次方程最多有一个解",
        "当系数a=0时需要特别讨论",
        "解的存在性取决于系数",
        "可以通过代入验证解的正确性"
      ],
      steps: steps
    };
  },

  solveQuadratic(formData) {
    const { coefficientA, coefficientB, coefficientC, precision, showSteps, checkSolution } = formData;
    
    if (!coefficientA && coefficientA !== 0) {
      throw new Error('请输入系数a（二次项系数）');
    }
    if (!coefficientB && coefficientB !== 0) {
      throw new Error('请输入系数b（一次项系数）');
    }
    if (!coefficientC && coefficientC !== 0) {
      throw new Error('请输入系数c（常数项）');
    }

    const a = parseFloat(coefficientA);
    const b = parseFloat(coefficientB);
    const c = parseFloat(coefficientC);
    const precisionDigits = parseInt(precision);

    if (a === 0) {
      throw new Error('二次项系数不能为0，这不是二次方程');
    }

    const equation = `${a}x² + ${b}x + ${c} = 0`;
    const discriminant = b * b - 4 * a * c;
    
    let steps = [];
    if (showSteps) {
      steps = [
        `原方程: ${equation}`,
        `判别式: Δ = b² - 4ac = ${b}² - 4×${a}×${c} = ${discriminant.toFixed(precisionDigits)}`
      ];
    }

    let solutions = [];
    let solutionType = '';
    let explanation = '';

    if (discriminant > 0) {
      const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
      const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
      solutions = [x1, x2];
      solutionType = '两个不相等的实根';
      explanation = `方程有两个不相等的实根: x₁ = ${x1.toFixed(precisionDigits)}, x₂ = ${x2.toFixed(precisionDigits)}`;
      
      if (showSteps) {
        steps.push(`Δ > 0，方程有两个不相等的实根`);
        steps.push(`x = (-b ± √Δ) / (2a) = (${-b} ± √${discriminant.toFixed(precisionDigits)}) / ${2 * a}`);
        steps.push(`x₁ = ${x1.toFixed(precisionDigits)}, x₂ = ${x2.toFixed(precisionDigits)}`);
      }
    } else if (discriminant === 0) {
      const x = -b / (2 * a);
      solutions = [x];
      solutionType = '一个重根';
      explanation = `方程有一个重根: x = ${x.toFixed(precisionDigits)}`;
      
      if (showSteps) {
        steps.push(`Δ = 0，方程有一个重根`);
        steps.push(`x = -b / (2a) = ${-b} / ${2 * a} = ${x.toFixed(precisionDigits)}`);
      }
    } else {
      const realPart = -b / (2 * a);
      const imaginaryPart = Math.sqrt(-discriminant) / (2 * a);
      solutionType = '两个共轭复根';
      explanation = `方程有两个共轭复根: x₁ = ${realPart.toFixed(precisionDigits)} + ${imaginaryPart.toFixed(precisionDigits)}i, x₂ = ${realPart.toFixed(precisionDigits)} - ${imaginaryPart.toFixed(precisionDigits)}i`;
      
      if (showSteps) {
        steps.push(`Δ < 0，方程有两个共轭复根`);
        steps.push(`x = (-b ± i√|Δ|) / (2a)`);
        steps.push(`x₁ = ${realPart.toFixed(precisionDigits)} + ${imaginaryPart.toFixed(precisionDigits)}i`);
        steps.push(`x₂ = ${realPart.toFixed(precisionDigits)} - ${imaginaryPart.toFixed(precisionDigits)}i`);
      }
    }

    let verification = '';
    if (checkSolution && solutions.length > 0 && discriminant >= 0) {
      const x = solutions[0];
      const check = a * x * x + b * x + c;
      verification = `验证x₁: ${a} × ${x.toFixed(precisionDigits)}² + ${b} × ${x.toFixed(precisionDigits)} + ${c} = ${check.toFixed(precisionDigits)}`;
    }

    const mainValue = solutions.length > 0 && discriminant >= 0 ? 
      solutions.map(x => x.toFixed(precisionDigits)).join(', ') : 
      '复数解';

    return {
      main: { label: "方程的解", value: mainValue, unit: "" },
      details: [
        { label: "方程", value: equation },
        { label: "方程类型", value: "一元二次方程" },
        { label: "判别式", value: discriminant.toFixed(precisionDigits) },
        { label: "解的类型", value: solutionType },
        { label: "解", value: explanation },
        { label: "验证结果", value: verification }
      ],
      explanation: explanation,
      tips: [
        "判别式决定解的性质",
        "Δ>0: 两个不等实根",
        "Δ=0: 一个重根",
        "Δ<0: 两个共轭复根"
      ],
      steps: steps
    };
  },

  solveCubic(formData) {
    const { coefficientA, coefficientB, coefficientC, coefficientD, precision } = formData;
    
    if (!coefficientA && coefficientA !== 0) {
      throw new Error('请输入系数a（三次项系数）');
    }

    const a = parseFloat(coefficientA);
    const b = parseFloat(coefficientB) || 0;
    const c = parseFloat(coefficientC) || 0;
    const d = parseFloat(coefficientD) || 0;
    const precisionDigits = parseInt(precision);

    if (a === 0) {
      throw new Error('三次项系数不能为0');
    }

    const equation = `${a}x³ + ${b}x² + ${c}x + ${d} = 0`;
    
    // 简化的三次方程求解（使用数值方法）
    const solutions = this.solveCubicNumerical(a, b, c, d, precisionDigits);

    return {
      main: { label: "方程的解", value: solutions.length > 0 ? solutions[0].toFixed(precisionDigits) : "无实数解", unit: "" },
      details: [
        { label: "方程", value: equation },
        { label: "方程类型", value: "一元三次方程" },
        { label: "实数解个数", value: solutions.length.toString() },
        { label: "解", value: solutions.map(x => `x = ${x.toFixed(precisionDigits)}`).join(', ') || '无实数解' }
      ],
      explanation: `三次方程 ${equation} 有 ${solutions.length} 个实数解。`,
      tips: [
        "三次方程至少有一个实根",
        "可能有1个或3个实根",
        "复杂情况建议使用专业软件",
        "数值解可能存在误差"
      ]
    };
  },

  solveLinearSystem(formData) {
    const { equation1A, equation1B, equation1C, equation2A, equation2B, equation2C, precision, showSteps } = formData;
    
    const a1 = parseFloat(equation1A) || 0;
    const b1 = parseFloat(equation1B) || 0;
    const c1 = parseFloat(equation1C) || 0;
    const a2 = parseFloat(equation2A) || 0;
    const b2 = parseFloat(equation2B) || 0;
    const c2 = parseFloat(equation2C) || 0;
    const precisionDigits = parseInt(precision);

    const equation1 = `${a1}x + ${b1}y = ${c1}`;
    const equation2 = `${a2}x + ${b2}y = ${c2}`;

    // 使用克拉默法则求解
    const determinant = a1 * b2 - a2 * b1;
    
    let steps = [];
    if (showSteps) {
      steps = [
        `方程组:`,
        `${equation1}`,
        `${equation2}`,
        `系数行列式: D = ${a1} × ${b2} - ${a2} × ${b1} = ${determinant}`
      ];
    }

    if (Math.abs(determinant) < 1e-10) {
      // 系数行列式为0
      if (Math.abs(a1 * c2 - a2 * c1) < 1e-10 && Math.abs(b1 * c2 - b2 * c1) < 1e-10) {
        return {
          main: { label: "方程组的解", value: "无穷多解", unit: "" },
          details: [
            { label: "方程1", value: equation1 },
            { label: "方程2", value: equation2 },
            { label: "解的类型", value: "无穷多解" },
            { label: "说明", value: "两个方程等价" }
          ],
          explanation: "方程组有无穷多解，两个方程实际上是同一个方程。",
          tips: ["两个方程线性相关", "解集是一条直线"],
          steps: steps
        };
      } else {
        return {
          main: { label: "方程组的解", value: "无解", unit: "" },
          details: [
            { label: "方程1", value: equation1 },
            { label: "方程2", value: equation2 },
            { label: "解的类型", value: "无解" },
            { label: "说明", value: "两个方程矛盾" }
          ],
          explanation: "方程组无解，两个方程表示平行线。",
          tips: ["两个方程矛盾", "直线平行不相交"],
          steps: steps
        };
      }
    }

    // 有唯一解
    const x = (c1 * b2 - c2 * b1) / determinant;
    const y = (a1 * c2 - a2 * c1) / determinant;

    if (showSteps) {
      steps.push(`Dx = ${c1} × ${b2} - ${c2} × ${b1} = ${c1 * b2 - c2 * b1}`);
      steps.push(`Dy = ${a1} × ${c2} - ${a2} × ${c1} = ${a1 * c2 - a2 * c1}`);
      steps.push(`x = Dx/D = ${(c1 * b2 - c2 * b1).toFixed(precisionDigits)}/${determinant.toFixed(precisionDigits)} = ${x.toFixed(precisionDigits)}`);
      steps.push(`y = Dy/D = ${(a1 * c2 - a2 * c1).toFixed(precisionDigits)}/${determinant.toFixed(precisionDigits)} = ${y.toFixed(precisionDigits)}`);
    }

    return {
      main: { label: "方程组的解", value: `(${x.toFixed(precisionDigits)}, ${y.toFixed(precisionDigits)})`, unit: "" },
      details: [
        { label: "方程1", value: equation1 },
        { label: "方程2", value: equation2 },
        { label: "解的类型", value: "唯一解" },
        { label: "x的值", value: x.toFixed(precisionDigits) },
        { label: "y的值", value: y.toFixed(precisionDigits) },
        { label: "系数行列式", value: determinant.toFixed(precisionDigits) }
      ],
      explanation: `方程组的解为 x = ${x.toFixed(precisionDigits)}, y = ${y.toFixed(precisionDigits)}。`,
      tips: [
        "使用克拉默法则求解",
        "系数行列式不为0时有唯一解",
        "可以通过代入验证",
        "几何意义是两直线的交点"
      ],
      steps: steps
    };
  },

  solveExponential(formData) {
    // 简化的指数方程求解示例
    return {
      main: { label: "方程的解", value: "功能开发中", unit: "" },
      details: [
        { label: "方程类型", value: "指数方程" },
        { label: "状态", value: "功能开发中" }
      ],
      explanation: "指数方程求解功能正在开发中。",
      tips: ["指数方程通常需要对数化", "某些情况可以换元求解"]
    };
  },

  solveLogarithmic(formData) {
    // 简化的对数方程求解示例
    return {
      main: { label: "方程的解", value: "功能开发中", unit: "" },
      details: [
        { label: "方程类型", value: "对数方程" },
        { label: "状态", value: "功能开发中" }
      ],
      explanation: "对数方程求解功能正在开发中。",
      tips: ["对数方程需要注意定义域", "可以通过指数化求解"]
    };
  },

  solveTrigonometric(formData) {
    // 简化的三角方程求解示例
    return {
      main: { label: "方程的解", value: "功能开发中", unit: "" },
      details: [
        { label: "方程类型", value: "三角方程" },
        { label: "状态", value: "功能开发中" }
      ],
      explanation: "三角方程求解功能正在开发中。",
      tips: ["三角方程通常有周期性解", "需要考虑定义域限制"]
    };
  },

  // 辅助方法
  solveCubicNumerical(a, b, c, d, precision) {
    // 使用牛顿法求解三次方程的数值解
    const f = (x) => a * x * x * x + b * x * x + c * x + d;
    const df = (x) => 3 * a * x * x + 2 * b * x + c;
    
    const solutions = [];
    const tolerance = Math.pow(10, -precision);
    
    // 尝试不同的初始值
    const initialValues = [-10, -1, 0, 1, 10];
    
    for (let x0 of initialValues) {
      let x = x0;
      let iterations = 0;
      const maxIterations = 100;
      
      while (iterations < maxIterations) {
        const fx = f(x);
        const dfx = df(x);
        
        if (Math.abs(fx) < tolerance) {
          // 检查是否已经找到这个解
          const isDuplicate = solutions.some(sol => Math.abs(sol - x) < tolerance);
          if (!isDuplicate) {
            solutions.push(x);
          }
          break;
        }
        
        if (Math.abs(dfx) < tolerance) {
          break; // 导数太小，可能无法收敛
        }
        
        const newX = x - fx / dfx;
        if (Math.abs(newX - x) < tolerance) {
          break;
        }
        
        x = newX;
        iterations++;
      }
    }
    
    return solutions.sort((a, b) => a - b);
  },

  createResult(solution, equation, explanation, steps, precision) {
    return {
      main: { label: "方程的解", value: solution, unit: "" },
      details: [
        { label: "方程", value: equation },
        { label: "解", value: solution }
      ],
      explanation: explanation,
      tips: ["检查解的合理性", "验证解的正确性"],
      steps: steps
    };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('方程求解完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/math/equation-solver/index`,
      imageUrl: '/images/share/equation-solver.png'
    };
  }
});
