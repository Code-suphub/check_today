/**
 * 统计计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('统计计算器页面加载');
    
    try {
      await this.loadConfig();
      refactorTracker.updateCalculatorStatus('statistics-calculator', {
        refactorStatus: 'in-progress',
        notes: '统计计算器页面已创建'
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
        id: "statistics-calculator",
        name: "统计计算器",
        description: "统计学计算工具，包括描述性统计、概率分布、假设检验等",
        fields: [
          {
            name: "calculationType",
            label: "计算类型",
            type: "select",
            required: true,
            placeholder: "请选择计算类型",
            options: [
              { value: "descriptive", label: "描述性统计" },
              { value: "probability", label: "概率计算" },
              { value: "distribution", label: "概率分布" },
              { value: "hypothesis", label: "假设检验" },
              { value: "regression", label: "回归分析" },
              { value: "correlation", label: "相关分析" }
            ]
          },
          {
            name: "dataInput",
            label: "数据输入",
            type: "textarea",
            required: true,
            placeholder: "请输入数据，用逗号或空格分隔\n例如：1,2,3,4,5 或 1 2 3 4 5",
            help: "输入数值数据，支持逗号、空格、换行分隔"
          },
          {
            name: "dataInput2",
            label: "第二组数据",
            type: "textarea",
            required: false,
            placeholder: "请输入第二组数据（用于相关分析等）",
            help: "某些分析需要两组数据"
          },
          {
            name: "confidenceLevel",
            label: "置信水平",
            type: "select",
            required: false,
            placeholder: "请选择置信水平",
            options: [
              { value: "0.90", label: "90%" },
              { value: "0.95", label: "95%" },
              { value: "0.99", label: "99%" }
            ],
            default: "0.95"
          },
          {
            name: "distributionType",
            label: "分布类型",
            type: "select",
            required: false,
            placeholder: "请选择分布类型",
            options: [
              { value: "normal", label: "正态分布" },
              { value: "binomial", label: "二项分布" },
              { value: "poisson", label: "泊松分布" },
              { value: "exponential", label: "指数分布" },
              { value: "uniform", label: "均匀分布" },
              { value: "chi_square", label: "卡方分布" },
              { value: "t_distribution", label: "t分布" }
            ],
            default: "normal"
          },
          {
            name: "mean",
            label: "均值(μ)",
            type: "number",
            required: false,
            placeholder: "请输入均值",
            step: 0.01,
            help: "正态分布的均值参数"
          },
          {
            name: "standardDeviation",
            label: "标准差(σ)",
            type: "number",
            required: false,
            placeholder: "请输入标准差",
            min: 0,
            step: 0.01,
            help: "正态分布的标准差参数"
          },
          {
            name: "probability",
            label: "概率(p)",
            type: "number",
            required: false,
            placeholder: "请输入概率",
            min: 0,
            max: 1,
            step: 0.01,
            help: "二项分布的成功概率"
          },
          {
            name: "trials",
            label: "试验次数(n)",
            type: "number",
            required: false,
            placeholder: "请输入试验次数",
            min: 1,
            help: "二项分布的试验次数"
          },
          {
            name: "lambda",
            label: "λ参数",
            type: "number",
            required: false,
            placeholder: "请输入λ值",
            min: 0,
            step: 0.01,
            help: "泊松分布或指数分布的参数"
          },
          {
            name: "xValue",
            label: "X值",
            type: "number",
            required: false,
            placeholder: "请输入X值",
            step: 0.01,
            help: "计算概率时的X值"
          },
          {
            name: "nullHypothesis",
            label: "原假设值",
            type: "number",
            required: false,
            placeholder: "请输入原假设的参数值",
            step: 0.01,
            help: "假设检验中的原假设参数值"
          },
          {
            name: "alternativeType",
            label: "备择假设",
            type: "select",
            required: false,
            placeholder: "请选择备择假设类型",
            options: [
              { value: "two_tailed", label: "双侧检验 (≠)" },
              { value: "left_tailed", label: "左侧检验 (<)" },
              { value: "right_tailed", label: "右侧检验 (>)" }
            ],
            default: "two_tailed"
          }
        ],
        defaultValues: {
          calculationType: "descriptive",
          dataInput: "",
          dataInput2: "",
          confidenceLevel: "0.95",
          distributionType: "normal",
          mean: "",
          standardDeviation: "",
          probability: "",
          trials: "",
          lambda: "",
          xValue: "",
          nullHypothesis: "",
          alternativeType: "two_tailed"
        },
        help: "本工具提供各种统计学计算功能，适用于数据分析和统计推断"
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
      console.log('开始统计计算:', formData);
      const result = await this.performStatisticalCalculation(formData);
      refactorTracker.updateCalculatorStatus('statistics-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '统计计算功能已完成'
      });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('statistics-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async performStatisticalCalculation(formData) {
    const { calculationType } = formData;

    switch (calculationType) {
      case 'descriptive':
        return this.calculateDescriptiveStatistics(formData);
      case 'probability':
        return this.calculateProbability(formData);
      case 'distribution':
        return this.calculateDistribution(formData);
      case 'hypothesis':
        return this.performHypothesisTest(formData);
      case 'regression':
        return this.performRegressionAnalysis(formData);
      case 'correlation':
        return this.calculateCorrelation(formData);
      default:
        throw new Error('不支持的计算类型');
    }
  },

  calculateDescriptiveStatistics(formData) {
    const { dataInput } = formData;
    
    if (!dataInput) {
      throw new Error('请输入数据');
    }

    const data = this.parseData(dataInput);
    
    if (data.length === 0) {
      throw new Error('数据格式错误或为空');
    }

    const stats = this.computeDescriptiveStats(data);
    const quartiles = this.calculateQuartiles(data);
    const outliers = this.detectOutliers(data, quartiles);

    return {
      main: { label: "样本均值", value: stats.mean.toFixed(4), unit: "" },
      details: [
        { label: "样本数量", value: stats.count.toString(), unit: "个" },
        { label: "样本均值", value: stats.mean.toFixed(4) },
        { label: "样本中位数", value: stats.median.toFixed(4) },
        { label: "样本众数", value: stats.mode.join(', ') },
        { label: "样本方差", value: stats.variance.toFixed(4) },
        { label: "样本标准差", value: stats.standardDeviation.toFixed(4) },
        { label: "最小值", value: stats.min.toFixed(4) },
        { label: "最大值", value: stats.max.toFixed(4) },
        { label: "极差", value: stats.range.toFixed(4) },
        { label: "第一四分位数", value: quartiles.q1.toFixed(4) },
        { label: "第三四分位数", value: quartiles.q3.toFixed(4) },
        { label: "四分位距", value: quartiles.iqr.toFixed(4) },
        { label: "偏度", value: stats.skewness.toFixed(4) },
        { label: "峰度", value: stats.kurtosis.toFixed(4) },
        { label: "异常值数量", value: outliers.length.toString(), unit: "个" }
      ],
      explanation: `数据集包含${stats.count}个观测值，均值为${stats.mean.toFixed(4)}，标准差为${stats.standardDeviation.toFixed(4)}。`,
      tips: [
        "均值反映数据的中心趋势",
        "标准差反映数据的离散程度",
        "偏度反映数据分布的对称性",
        "峰度反映数据分布的尖锐程度"
      ]
    };
  },

  calculateProbability(formData) {
    const { distributionType, mean, standardDeviation, probability, trials, lambda, xValue } = formData;
    
    if (!xValue && xValue !== 0) {
      throw new Error('请输入X值');
    }

    const x = parseFloat(xValue);
    let result;

    switch (distributionType) {
      case 'normal':
        if (!mean && mean !== 0 || !standardDeviation) {
          throw new Error('请输入均值和标准差');
        }
        result = this.normalProbability(x, parseFloat(mean), parseFloat(standardDeviation));
        break;
      case 'binomial':
        if (!probability || !trials) {
          throw new Error('请输入概率和试验次数');
        }
        result = this.binomialProbability(Math.round(x), parseInt(trials), parseFloat(probability));
        break;
      case 'poisson':
        if (!lambda) {
          throw new Error('请输入λ参数');
        }
        result = this.poissonProbability(Math.round(x), parseFloat(lambda));
        break;
      default:
        throw new Error('暂不支持该分布类型');
    }

    return {
      main: { label: "概率密度", value: result.pdf.toFixed(6), unit: "" },
      details: [
        { label: "分布类型", value: this.getDistributionName(distributionType) },
        { label: "X值", value: x.toString() },
        { label: "概率密度", value: result.pdf.toFixed(6) },
        { label: "累积概率", value: result.cdf.toFixed(6) },
        { label: "P(X ≤ x)", value: result.cdf.toFixed(6) },
        { label: "P(X > x)", value: (1 - result.cdf).toFixed(6) }
      ],
      explanation: `在${this.getDistributionName(distributionType)}下，P(X = ${x}) = ${result.pdf.toFixed(6)}，P(X ≤ ${x}) = ${result.cdf.toFixed(6)}。`,
      tips: [
        "概率密度函数(PDF)给出特定值的概率",
        "累积分布函数(CDF)给出小于等于某值的概率",
        "连续分布中单点概率为0",
        "离散分布中PDF即为概率质量函数"
      ]
    };
  },

  calculateDistribution(formData) {
    const { distributionType, mean, standardDeviation, probability, trials, lambda, confidenceLevel } = formData;
    
    const confidence = parseFloat(confidenceLevel);
    let result;

    switch (distributionType) {
      case 'normal':
        if (!mean && mean !== 0 || !standardDeviation) {
          throw new Error('请输入均值和标准差');
        }
        result = this.normalDistributionInfo(parseFloat(mean), parseFloat(standardDeviation), confidence);
        break;
      case 'binomial':
        if (!probability || !trials) {
          throw new Error('请输入概率和试验次数');
        }
        result = this.binomialDistributionInfo(parseInt(trials), parseFloat(probability), confidence);
        break;
      default:
        throw new Error('暂不支持该分布类型的分布信息计算');
    }

    return {
      main: { label: "期望值", value: result.expectation.toFixed(4), unit: "" },
      details: [
        { label: "分布类型", value: this.getDistributionName(distributionType) },
        { label: "期望值", value: result.expectation.toFixed(4) },
        { label: "方差", value: result.variance.toFixed(4) },
        { label: "标准差", value: result.standardDeviation.toFixed(4) },
        { label: `${(confidence * 100)}%置信区间`, value: `[${result.confidenceInterval.lower.toFixed(4)}, ${result.confidenceInterval.upper.toFixed(4)}]` },
        { label: "分布参数", value: result.parameters }
      ],
      explanation: `${this.getDistributionName(distributionType)}的期望值为${result.expectation.toFixed(4)}，标准差为${result.standardDeviation.toFixed(4)}。`,
      tips: [
        "期望值是随机变量的平均值",
        "方差衡量随机变量的离散程度",
        "置信区间给出参数的可能范围",
        "不同分布有不同的参数和性质"
      ]
    };
  },

  performHypothesisTest(formData) {
    const { dataInput, nullHypothesis, alternativeType, confidenceLevel } = formData;
    
    if (!dataInput) {
      throw new Error('请输入样本数据');
    }

    if (!nullHypothesis && nullHypothesis !== 0) {
      throw new Error('请输入原假设值');
    }

    const data = this.parseData(dataInput);
    const mu0 = parseFloat(nullHypothesis);
    const alpha = 1 - parseFloat(confidenceLevel);

    const testResult = this.performOneSampleTTest(data, mu0, alternativeType, alpha);

    return {
      main: { label: "检验统计量", value: testResult.tStatistic.toFixed(4), unit: "" },
      details: [
        { label: "原假设", value: `μ = ${mu0}` },
        { label: "备择假设", value: testResult.alternativeHypothesis },
        { label: "样本均值", value: testResult.sampleMean.toFixed(4) },
        { label: "样本标准差", value: testResult.sampleStd.toFixed(4) },
        { label: "样本数量", value: testResult.sampleSize.toString() },
        { label: "检验统计量", value: testResult.tStatistic.toFixed(4) },
        { label: "自由度", value: testResult.degreesOfFreedom.toString() },
        { label: "p值", value: testResult.pValue.toFixed(6) },
        { label: "临界值", value: testResult.criticalValue.toFixed(4) },
        { label: "检验结论", value: testResult.conclusion }
      ],
      explanation: `在显著性水平α=${alpha}下，${testResult.conclusion}。`,
      tips: [
        "p值小于α时拒绝原假设",
        "t统计量衡量样本均值与假设值的差异",
        "自由度影响t分布的形状",
        "检验结论基于统计显著性"
      ]
    };
  },

  performRegressionAnalysis(formData) {
    const { dataInput, dataInput2 } = formData;
    
    if (!dataInput || !dataInput2) {
      throw new Error('请输入两组数据进行回归分析');
    }

    const xData = this.parseData(dataInput);
    const yData = this.parseData(dataInput2);

    if (xData.length !== yData.length) {
      throw new Error('两组数据的长度必须相同');
    }

    if (xData.length < 3) {
      throw new Error('至少需要3个数据点进行回归分析');
    }

    const regression = this.calculateLinearRegression(xData, yData);

    return {
      main: { label: "回归方程", value: `y = ${regression.slope.toFixed(4)}x + ${regression.intercept.toFixed(4)}`, unit: "" },
      details: [
        { label: "回归方程", value: `y = ${regression.slope.toFixed(4)}x + ${regression.intercept.toFixed(4)}` },
        { label: "斜率", value: regression.slope.toFixed(4) },
        { label: "截距", value: regression.intercept.toFixed(4) },
        { label: "相关系数", value: regression.correlation.toFixed(4) },
        { label: "决定系数", value: regression.rSquared.toFixed(4) },
        { label: "标准误差", value: regression.standardError.toFixed(4) },
        { label: "样本数量", value: regression.sampleSize.toString() }
      ],
      explanation: `线性回归方程为 y = ${regression.slope.toFixed(4)}x + ${regression.intercept.toFixed(4)}，决定系数R² = ${regression.rSquared.toFixed(4)}。`,
      tips: [
        "斜率表示x每增加1单位，y的平均变化",
        "截距是x=0时y的预测值",
        "R²越接近1，拟合效果越好",
        "相关系数衡量线性关系强度"
      ]
    };
  },

  calculateCorrelation(formData) {
    const { dataInput, dataInput2 } = formData;
    
    if (!dataInput || !dataInput2) {
      throw new Error('请输入两组数据进行相关分析');
    }

    const xData = this.parseData(dataInput);
    const yData = this.parseData(dataInput2);

    if (xData.length !== yData.length) {
      throw new Error('两组数据的长度必须相同');
    }

    if (xData.length < 3) {
      throw new Error('至少需要3个数据点进行相关分析');
    }

    const correlation = this.calculateCorrelationCoefficient(xData, yData);
    const significance = this.testCorrelationSignificance(correlation.pearson, xData.length);

    return {
      main: { label: "皮尔逊相关系数", value: correlation.pearson.toFixed(4), unit: "" },
      details: [
        { label: "皮尔逊相关系数", value: correlation.pearson.toFixed(4) },
        { label: "斯皮尔曼相关系数", value: correlation.spearman.toFixed(4) },
        { label: "相关强度", value: this.interpretCorrelation(Math.abs(correlation.pearson)) },
        { label: "相关方向", value: correlation.pearson >= 0 ? "正相关" : "负相关" },
        { label: "样本数量", value: xData.length.toString() },
        { label: "t统计量", value: significance.tStatistic.toFixed(4) },
        { label: "p值", value: significance.pValue.toFixed(6) },
        { label: "显著性", value: significance.isSignificant ? "显著" : "不显著" }
      ],
      explanation: `两变量间的皮尔逊相关系数为${correlation.pearson.toFixed(4)}，表现为${this.interpretCorrelation(Math.abs(correlation.pearson))}的${correlation.pearson >= 0 ? "正" : "负"}相关关系。`,
      tips: [
        "相关系数范围为-1到1",
        "绝对值越大，线性关系越强",
        "皮尔逊相关适用于线性关系",
        "斯皮尔曼相关适用于单调关系"
      ]
    };
  },

  // 辅助计算方法
  parseData(input) {
    if (!input) return [];
    
    return input.trim()
      .split(/[,\s\n]+/)
      .filter(item => item.trim() !== '')
      .map(item => {
        const num = parseFloat(item.trim());
        if (isNaN(num)) {
          throw new Error(`无效的数值: ${item}`);
        }
        return num;
      });
  },

  computeDescriptiveStats(data) {
    const sorted = [...data].sort((a, b) => a - b);
    const n = data.length;
    
    const mean = data.reduce((sum, x) => sum + x, 0) / n;
    const median = n % 2 === 0 ? 
      (sorted[n/2 - 1] + sorted[n/2]) / 2 : 
      sorted[Math.floor(n/2)];
    
    const mode = this.calculateMode(data);
    const variance = data.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / (n - 1);
    const standardDeviation = Math.sqrt(variance);
    
    const skewness = this.calculateSkewness(data, mean, standardDeviation);
    const kurtosis = this.calculateKurtosis(data, mean, standardDeviation);

    return {
      count: n,
      mean,
      median,
      mode,
      variance,
      standardDeviation,
      min: Math.min(...data),
      max: Math.max(...data),
      range: Math.max(...data) - Math.min(...data),
      skewness,
      kurtosis
    };
  },

  calculateMode(data) {
    const frequency = {};
    data.forEach(x => frequency[x] = (frequency[x] || 0) + 1);
    
    const maxFreq = Math.max(...Object.values(frequency));
    return Object.keys(frequency)
      .filter(x => frequency[x] === maxFreq)
      .map(x => parseFloat(x));
  },

  calculateQuartiles(data) {
    const sorted = [...data].sort((a, b) => a - b);
    const n = sorted.length;
    
    const q1Index = Math.floor(n * 0.25);
    const q3Index = Math.floor(n * 0.75);
    
    const q1 = sorted[q1Index];
    const q3 = sorted[q3Index];
    
    return { q1, q3, iqr: q3 - q1 };
  },

  detectOutliers(data, quartiles) {
    const lowerBound = quartiles.q1 - 1.5 * quartiles.iqr;
    const upperBound = quartiles.q3 + 1.5 * quartiles.iqr;
    
    return data.filter(x => x < lowerBound || x > upperBound);
  },

  calculateSkewness(data, mean, std) {
    const n = data.length;
    const sum = data.reduce((acc, x) => acc + Math.pow((x - mean) / std, 3), 0);
    return (n / ((n - 1) * (n - 2))) * sum;
  },

  calculateKurtosis(data, mean, std) {
    const n = data.length;
    const sum = data.reduce((acc, x) => acc + Math.pow((x - mean) / std, 4), 0);
    return ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * sum - 
           (3 * Math.pow(n - 1, 2)) / ((n - 2) * (n - 3));
  },

  normalProbability(x, mean, std) {
    const z = (x - mean) / std;
    const pdf = (1 / (std * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
    const cdf = this.normalCDF(z);
    return { pdf, cdf };
  },

  normalCDF(z) {
    // 使用近似公式计算标准正态分布的CDF
    const a1 =  0.254829592;
    const a2 = -0.284496736;
    const a3 =  1.421413741;
    const a4 = -1.453152027;
    const a5 =  1.061405429;
    const p  =  0.3275911;

    const sign = z < 0 ? -1 : 1;
    z = Math.abs(z) / Math.sqrt(2.0);

    const t = 1.0 / (1.0 + p * z);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-z * z);

    return 0.5 * (1.0 + sign * y);
  },

  binomialProbability(k, n, p) {
    const pdf = this.binomialCoefficient(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
    let cdf = 0;
    for (let i = 0; i <= k; i++) {
      cdf += this.binomialCoefficient(n, i) * Math.pow(p, i) * Math.pow(1 - p, n - i);
    }
    return { pdf, cdf };
  },

  binomialCoefficient(n, k) {
    if (k > n) return 0;
    if (k === 0 || k === n) return 1;
    
    let result = 1;
    for (let i = 1; i <= k; i++) {
      result = result * (n - i + 1) / i;
    }
    return result;
  },

  poissonProbability(k, lambda) {
    const pdf = (Math.pow(lambda, k) * Math.exp(-lambda)) / this.factorial(k);
    let cdf = 0;
    for (let i = 0; i <= k; i++) {
      cdf += (Math.pow(lambda, i) * Math.exp(-lambda)) / this.factorial(i);
    }
    return { pdf, cdf };
  },

  factorial(n) {
    if (n <= 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  },

  normalDistributionInfo(mean, std, confidence) {
    const z = this.getZScore(confidence);
    const margin = z * std;
    
    return {
      expectation: mean,
      variance: std * std,
      standardDeviation: std,
      confidenceInterval: {
        lower: mean - margin,
        upper: mean + margin
      },
      parameters: `μ = ${mean}, σ = ${std}`
    };
  },

  binomialDistributionInfo(n, p, confidence) {
    const expectation = n * p;
    const variance = n * p * (1 - p);
    const std = Math.sqrt(variance);
    
    // 使用正态近似
    const z = this.getZScore(confidence);
    const margin = z * std;
    
    return {
      expectation,
      variance,
      standardDeviation: std,
      confidenceInterval: {
        lower: Math.max(0, expectation - margin),
        upper: Math.min(n, expectation + margin)
      },
      parameters: `n = ${n}, p = ${p}`
    };
  },

  getZScore(confidence) {
    // 常用置信水平对应的z值
    const zScores = {
      0.90: 1.645,
      0.95: 1.96,
      0.99: 2.576
    };
    return zScores[confidence] || 1.96;
  },

  performOneSampleTTest(data, mu0, alternativeType, alpha) {
    const n = data.length;
    const sampleMean = data.reduce((sum, x) => sum + x, 0) / n;
    const sampleVar = data.reduce((sum, x) => sum + Math.pow(x - sampleMean, 2), 0) / (n - 1);
    const sampleStd = Math.sqrt(sampleVar);
    const standardError = sampleStd / Math.sqrt(n);
    
    const tStatistic = (sampleMean - mu0) / standardError;
    const degreesOfFreedom = n - 1;
    
    // 计算p值和临界值（简化实现）
    const pValue = this.calculateTTestPValue(tStatistic, degreesOfFreedom, alternativeType);
    const criticalValue = this.getTCriticalValue(alpha, degreesOfFreedom, alternativeType);
    
    const isSignificant = pValue < alpha;
    const conclusion = isSignificant ? "拒绝原假设" : "不能拒绝原假设";
    
    const alternativeHypotheses = {
      two_tailed: `μ ≠ ${mu0}`,
      left_tailed: `μ < ${mu0}`,
      right_tailed: `μ > ${mu0}`
    };

    return {
      sampleMean,
      sampleStd,
      sampleSize: n,
      tStatistic,
      degreesOfFreedom,
      pValue,
      criticalValue,
      conclusion,
      alternativeHypothesis: alternativeHypotheses[alternativeType]
    };
  },

  calculateTTestPValue(t, df, type) {
    // 简化的p值计算
    const absT = Math.abs(t);
    let p;
    
    if (absT < 1) p = 0.3;
    else if (absT < 2) p = 0.1;
    else if (absT < 3) p = 0.01;
    else p = 0.001;
    
    return type === 'two_tailed' ? p : p / 2;
  },

  getTCriticalValue(alpha, df, type) {
    // 简化的临界值
    const criticalValues = {
      0.05: type === 'two_tailed' ? 2.0 : 1.7,
      0.01: type === 'two_tailed' ? 2.7 : 2.4
    };
    return criticalValues[alpha] || 2.0;
  },

  calculateLinearRegression(xData, yData) {
    const n = xData.length;
    const sumX = xData.reduce((sum, x) => sum + x, 0);
    const sumY = yData.reduce((sum, y) => sum + y, 0);
    const sumXY = xData.reduce((sum, x, i) => sum + x * yData[i], 0);
    const sumXX = xData.reduce((sum, x) => sum + x * x, 0);
    const sumYY = yData.reduce((sum, y) => sum + y * y, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    const correlation = (n * sumXY - sumX * sumY) / 
      Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
    
    const rSquared = correlation * correlation;
    
    // 计算标准误差
    const yPredicted = xData.map(x => slope * x + intercept);
    const residuals = yData.map((y, i) => y - yPredicted[i]);
    const sumSquaredResiduals = residuals.reduce((sum, r) => sum + r * r, 0);
    const standardError = Math.sqrt(sumSquaredResiduals / (n - 2));

    return {
      slope,
      intercept,
      correlation,
      rSquared,
      standardError,
      sampleSize: n
    };
  },

  calculateCorrelationCoefficient(xData, yData) {
    const n = xData.length;
    
    // 皮尔逊相关系数
    const meanX = xData.reduce((sum, x) => sum + x, 0) / n;
    const meanY = yData.reduce((sum, y) => sum + y, 0) / n;
    
    const numerator = xData.reduce((sum, x, i) => sum + (x - meanX) * (yData[i] - meanY), 0);
    const denomX = Math.sqrt(xData.reduce((sum, x) => sum + Math.pow(x - meanX, 2), 0));
    const denomY = Math.sqrt(yData.reduce((sum, y) => sum + Math.pow(y - meanY, 2), 0));
    
    const pearson = numerator / (denomX * denomY);
    
    // 斯皮尔曼相关系数（简化实现）
    const xRanks = this.getRanks(xData);
    const yRanks = this.getRanks(yData);
    const spearman = this.calculateCorrelationCoefficient(xRanks, yRanks).pearson;

    return { pearson, spearman };
  },

  getRanks(data) {
    const sorted = data.map((value, index) => ({ value, index }))
      .sort((a, b) => a.value - b.value);
    
    const ranks = new Array(data.length);
    sorted.forEach((item, rank) => {
      ranks[item.index] = rank + 1;
    });
    
    return ranks;
  },

  testCorrelationSignificance(r, n) {
    const tStatistic = r * Math.sqrt((n - 2) / (1 - r * r));
    const pValue = this.calculateTTestPValue(tStatistic, n - 2, 'two_tailed');
    const isSignificant = pValue < 0.05;
    
    return { tStatistic, pValue, isSignificant };
  },

  getDistributionName(type) {
    const names = {
      normal: '正态分布',
      binomial: '二项分布',
      poisson: '泊松分布',
      exponential: '指数分布',
      uniform: '均匀分布',
      chi_square: '卡方分布',
      t_distribution: 't分布'
    };
    return names[type] || type;
  },

  interpretCorrelation(absR) {
    if (absR >= 0.8) return '很强';
    if (absR >= 0.6) return '强';
    if (absR >= 0.4) return '中等';
    if (absR >= 0.2) return '弱';
    return '很弱';
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('统计计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/math/statistics-calculator/index`,
      imageUrl: '/images/share/statistics-calculator.png'
    };
  }
});
