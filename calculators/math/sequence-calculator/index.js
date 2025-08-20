/**
 * 序列计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('序列计算器页面加载');
    
    try {
      await this.loadConfig();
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
        id: "sequence-calculator",
        name: "序列计算器",
        description: "计算等差数列、等比数列、斐波那契数列等各种数列",
        fields: [
          {
            name: "sequenceType",
            label: "序列类型",
            type: "select",
            required: true,
            placeholder: "请选择序列类型",
            options: [
              { value: "arithmetic", label: "等差数列" },
              { value: "geometric", label: "等比数列" },
              { value: "fibonacci", label: "斐波那契数列" },
              { value: "factorial", label: "阶乘序列" },
              { value: "prime", label: "质数序列" },
              { value: "square", label: "平方数序列" },
              { value: "triangular", label: "三角数序列" },
              { value: "custom", label: "自定义序列" }
            ]
          },
          {
            name: "firstTerm",
            label: "首项",
            type: "number",
            required: false,
            placeholder: "请输入首项",
            help: "序列的第一项"
          },
          {
            name: "commonDifference",
            label: "公差",
            type: "number",
            required: false,
            placeholder: "请输入公差",
            help: "等差数列的公差"
          },
          {
            name: "commonRatio",
            label: "公比",
            type: "number",
            required: false,
            placeholder: "请输入公比",
            help: "等比数列的公比"
          },
          {
            name: "termCount",
            label: "项数",
            type: "number",
            required: true,
            placeholder: "请输入要计算的项数",
            min: 1,
            max: 100,
            default: 10,
            help: "要计算的序列项数"
          },
          {
            name: "nthTerm",
            label: "第n项",
            type: "number",
            required: false,
            placeholder: "请输入要查找的项数",
            min: 1,
            max: 1000,
            help: "查找序列的第n项"
          },
          {
            name: "customFormula",
            label: "自定义公式",
            type: "text",
            required: false,
            placeholder: "如：n^2 + 2*n + 1",
            help: "使用n表示项数，支持基本数学运算"
          },
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: false,
            placeholder: "请选择计算类型",
            options: [
              { value: "terms", label: "生成序列项" },
              { value: "sum", label: "计算前n项和" },
              { value: "nth", label: "查找第n项" },
              { value: "analysis", label: "序列分析" }
            ],
            default: "terms"
          }
        ],
        defaultValues: {
          sequenceType: "arithmetic",
          firstTerm: "",
          commonDifference: "",
          commonRatio: "",
          termCount: "10",
          nthTerm: "",
          customFormula: "",
          calculationType: "terms"
        },
        help: "本工具支持多种数列的计算，包括项数生成、求和、第n项查找等"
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
      console.log('开始序列计算:', formData);
      const result = await this.calculateSequence(formData);
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      reject(error);
    }
  },

  async calculateSequence(formData) {
    const { sequenceType, calculationType } = formData;

    switch (calculationType) {
      case 'terms':
        return this.generateSequenceTerms(formData);
      case 'sum':
        return this.calculateSequenceSum(formData);
      case 'nth':
        return this.findNthTerm(formData);
      case 'analysis':
        return this.analyzeSequence(formData);
      default:
        return this.generateSequenceTerms(formData);
    }
  },

  generateSequenceTerms(formData) {
    const { sequenceType, termCount } = formData;
    const count = parseInt(termCount);
    
    if (count <= 0 || count > 100) {
      throw new Error('项数必须在1-100之间');
    }

    let terms = [];
    let formula = '';
    let properties = {};

    switch (sequenceType) {
      case 'arithmetic':
        ({ terms, formula, properties } = this.generateArithmeticSequence(formData, count));
        break;
      case 'geometric':
        ({ terms, formula, properties } = this.generateGeometricSequence(formData, count));
        break;
      case 'fibonacci':
        ({ terms, formula, properties } = this.generateFibonacciSequence(count));
        break;
      case 'factorial':
        ({ terms, formula, properties } = this.generateFactorialSequence(count));
        break;
      case 'prime':
        ({ terms, formula, properties } = this.generatePrimeSequence(count));
        break;
      case 'square':
        ({ terms, formula, properties } = this.generateSquareSequence(count));
        break;
      case 'triangular':
        ({ terms, formula, properties } = this.generateTriangularSequence(count));
        break;
      case 'custom':
        ({ terms, formula, properties } = this.generateCustomSequence(formData, count));
        break;
      default:
        throw new Error('不支持的序列类型');
    }

    return {
      main: { label: "序列项数", value: count.toString(), unit: "项" },
      details: [
        { label: "序列类型", value: this.getSequenceTypeName(sequenceType) },
        { label: "项数", value: count.toString(), unit: "项" },
        { label: "首项", value: terms[0]?.toString() || "0" },
        { label: "末项", value: terms[terms.length - 1]?.toString() || "0" },
        { label: "通项公式", value: formula },
        ...Object.entries(properties).map(([key, value]) => ({
          label: key,
          value: value.toString()
        }))
      ],
      explanation: `生成了${count}项${this.getSequenceTypeName(sequenceType)}。`,
      tips: [
        "序列的规律性有助于数学分析",
        "可以通过通项公式快速计算任意项",
        "观察序列的增长趋势",
        "不同序列有不同的应用场景"
      ],
      terms: terms,
      formula: formula,
      properties: properties
    };
  },

  generateArithmeticSequence(formData, count) {
    const { firstTerm, commonDifference } = formData;
    const a1 = parseFloat(firstTerm) || 0;
    const d = parseFloat(commonDifference) || 1;
    
    const terms = [];
    for (let n = 1; n <= count; n++) {
      terms.push(a1 + (n - 1) * d);
    }
    
    const formula = `a_n = ${a1} + (n-1) × ${d}`;
    const sum = count * (2 * a1 + (count - 1) * d) / 2;
    
    return {
      terms,
      formula,
      properties: {
        '公差': d,
        '前n项和': sum.toFixed(2)
      }
    };
  },

  generateGeometricSequence(formData, count) {
    const { firstTerm, commonRatio } = formData;
    const a1 = parseFloat(firstTerm) || 1;
    const r = parseFloat(commonRatio) || 2;
    
    const terms = [];
    for (let n = 1; n <= count; n++) {
      terms.push(a1 * Math.pow(r, n - 1));
    }
    
    const formula = `a_n = ${a1} × ${r}^(n-1)`;
    const sum = r === 1 ? a1 * count : a1 * (1 - Math.pow(r, count)) / (1 - r);
    
    return {
      terms,
      formula,
      properties: {
        '公比': r,
        '前n项和': sum.toFixed(2)
      }
    };
  },

  generateFibonacciSequence(count) {
    const terms = [1, 1];
    for (let i = 2; i < count; i++) {
      terms.push(terms[i - 1] + terms[i - 2]);
    }
    
    const formula = 'F_n = F_(n-1) + F_(n-2)';
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    
    return {
      terms: terms.slice(0, count),
      formula,
      properties: {
        '黄金比例': goldenRatio.toFixed(6),
        '递推关系': 'F(n) = F(n-1) + F(n-2)'
      }
    };
  },

  generateFactorialSequence(count) {
    const terms = [];
    for (let n = 1; n <= count; n++) {
      terms.push(this.factorial(n));
    }
    
    return {
      terms,
      formula: 'a_n = n!',
      properties: {
        '增长类型': '超指数增长',
        '应用': '排列组合计算'
      }
    };
  },

  generatePrimeSequence(count) {
    const terms = [];
    let num = 2;
    
    while (terms.length < count) {
      if (this.isPrime(num)) {
        terms.push(num);
      }
      num++;
    }
    
    return {
      terms,
      formula: '质数序列（无通项公式）',
      properties: {
        '分布': '不规则',
        '密度': '随数值增大而减小'
      }
    };
  },

  generateSquareSequence(count) {
    const terms = [];
    for (let n = 1; n <= count; n++) {
      terms.push(n * n);
    }
    
    return {
      terms,
      formula: 'a_n = n²',
      properties: {
        '增长类型': '二次增长',
        '前n项和': (count * (count + 1) * (2 * count + 1) / 6).toFixed(0)
      }
    };
  },

  generateTriangularSequence(count) {
    const terms = [];
    for (let n = 1; n <= count; n++) {
      terms.push(n * (n + 1) / 2);
    }
    
    return {
      terms,
      formula: 'a_n = n(n+1)/2',
      properties: {
        '几何意义': '三角形数',
        '递推关系': 'T_n = T_(n-1) + n'
      }
    };
  },

  generateCustomSequence(formData, count) {
    const { customFormula } = formData;
    
    if (!customFormula) {
      throw new Error('请输入自定义公式');
    }
    
    const terms = [];
    try {
      for (let n = 1; n <= count; n++) {
        const value = this.evaluateFormula(customFormula, n);
        terms.push(value);
      }
    } catch (error) {
      throw new Error('公式格式错误');
    }
    
    return {
      terms,
      formula: customFormula,
      properties: {
        '类型': '自定义序列'
      }
    };
  },

  calculateSequenceSum(formData) {
    const { terms } = this.generateSequenceTerms(formData);
    const sum = terms.reduce((acc, term) => acc + term, 0);
    
    return {
      main: { label: "前n项和", value: sum.toFixed(2), unit: "" },
      details: [
        { label: "项数", value: terms.length.toString() },
        { label: "前n项和", value: sum.toFixed(2) },
        { label: "平均值", value: (sum / terms.length).toFixed(2) }
      ],
      explanation: `前${terms.length}项的和为${sum.toFixed(2)}。`,
      tips: ["求和公式可以快速计算大量项的和"]
    };
  },

  // 辅助方法
  factorial(n) {
    if (n <= 1) return 1;
    return n * this.factorial(n - 1);
  },

  isPrime(num) {
    if (num < 2) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) {
      if (num % i === 0) return false;
    }
    return true;
  },

  evaluateFormula(formula, n) {
    // 简单的公式计算器，支持基本运算
    const expression = formula.replace(/n/g, n.toString());
    // 这里应该使用安全的表达式求值器
    // 为了简化，使用eval（实际项目中不推荐）
    return eval(expression);
  },

  getSequenceTypeName(type) {
    const names = {
      arithmetic: '等差数列',
      geometric: '等比数列',
      fibonacci: '斐波那契数列',
      factorial: '阶乘序列',
      prime: '质数序列',
      square: '平方数序列',
      triangular: '三角数序列',
      custom: '自定义序列'
    };
    return names[type] || type;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('序列计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/math/sequence-calculator/index`,
      imageUrl: '/images/share/sequence-calculator.png'
    };
  }
});
