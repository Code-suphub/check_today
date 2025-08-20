/**
 * 养老金计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('养老金计算器页面加载');
    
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
        id: "pension-calculator",
        name: "养老金计算器",
        description: "根据中国养老保险制度计算退休金，包括基础养老金和个人账户养老金",
        fields: [
          {
            name: "currentAge",
            label: "当前年龄",
            type: "number",
            required: true,
            placeholder: "请输入当前年龄",
            min: 18,
            max: 65,
            unit: "岁"
          },
          {
            name: "retirementAge",
            label: "退休年龄",
            type: "select",
            required: true,
            placeholder: "请选择退休年龄",
            options: [
              { value: "50", label: "50岁（女性工人）" },
              { value: "55", label: "55岁（女性干部）" },
              { value: "60", label: "60岁（男性）" },
              { value: "65", label: "65岁（延迟退休）" }
            ],
            default: "60"
          },
          {
            name: "paymentYears",
            label: "缴费年限",
            type: "number",
            required: true,
            placeholder: "请输入缴费年限",
            min: 15,
            max: 45,
            unit: "年",
            help: "最低缴费年限为15年"
          },
          {
            name: "region",
            label: "所在地区",
            type: "select",
            required: true,
            placeholder: "请选择所在地区",
            options: [
              { value: "beijing", label: "北京市" },
              { value: "shanghai", label: "上海市" },
              { value: "guangzhou", label: "广州市" },
              { value: "shenzhen", label: "深圳市" },
              { value: "hangzhou", label: "杭州市" },
              { value: "chengdu", label: "成都市" },
              { value: "other", label: "其他地区" }
            ],
            default: "beijing"
          },
          {
            name: "currentSalary",
            label: "当前月薪",
            type: "number",
            required: true,
            placeholder: "请输入当前月薪",
            min: 1000,
            max: 100000,
            step: 100,
            unit: "元"
          },
          {
            name: "averageIndexedSalary",
            label: "本人指数化月平均缴费工资",
            type: "number",
            required: false,
            placeholder: "可选，用于精确计算",
            min: 1000,
            max: 100000,
            unit: "元",
            help: "历年缴费工资的平均值，如不填写将使用当前月薪估算"
          },
          {
            name: "personalAccountBalance",
            label: "个人账户余额",
            type: "number",
            required: false,
            placeholder: "可选，用于个人账户养老金计算",
            min: 0,
            max: 1000000,
            unit: "元",
            help: "个人养老保险账户累计余额，如不填写将根据缴费情况估算"
          },
          {
            name: "paymentStrategy",
            label: "缴费基数选择",
            type: "select",
            required: false,
            placeholder: "请选择缴费策略",
            options: [
              { value: "60", label: "按最低基数缴费（60%）" },
              { value: "100", label: "按实际工资缴费（100%）" },
              { value: "300", label: "按最高基数缴费（300%）" }
            ],
            default: "100",
            help: "缴费基数影响养老金数额"
          }
        ],
        defaultValues: {
          currentAge: "",
          retirementAge: "60",
          paymentYears: "",
          region: "beijing",
          currentSalary: "",
          averageIndexedSalary: "",
          personalAccountBalance: "",
          paymentStrategy: "100"
        },
        help: "本工具根据中国养老保险制度计算退休金，包括基础养老金和个人账户养老金"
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
      console.log('开始计算:', formData);
      const result = await this.calculatePension(formData);
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      reject(error);
    }
  },

  async calculatePension(formData) {
    const {
      currentAge, retirementAge, paymentYears, region, currentSalary,
      averageIndexedSalary, personalAccountBalance, paymentStrategy
    } = formData;

    if (!currentAge || !retirementAge || !paymentYears || !currentSalary) {
      throw new Error('请填写必要的信息');
    }

    const age = parseInt(currentAge);
    const retireAge = parseInt(retirementAge);
    const payYears = parseInt(paymentYears);
    const salary = parseFloat(currentSalary);
    const indexedSalary = parseFloat(averageIndexedSalary) || salary;
    const socialSalary = this.getRegionalSocialSalary(region);
    const accountBalance = parseFloat(personalAccountBalance) || 0;
    const strategy = parseInt(paymentStrategy) || 100;

    // 验证参数
    if (payYears < 15) {
      throw new Error('缴费年限不能少于15年');
    }

    if (retireAge <= age) {
      throw new Error('退休年龄必须大于当前年龄');
    }

    // 计算基础养老金
    const basicPension = this.calculateBasicPension(payYears, indexedSalary, socialSalary);

    // 计算个人账户养老金
    const personalAccountPension = this.calculatePersonalAccountPension(
      accountBalance, salary, payYears, retireAge, strategy
    );

    // 计算总养老金
    const totalPension = basicPension + personalAccountPension;

    // 生成建议和警告
    const { warnings, suggestions } = this.generateAdvice(payYears, totalPension, salary, retireAge);

    // 计算替代率
    const replacementRate = (totalPension / salary) * 100;

    return {
      main: { label: "预计月退休金", value: Math.round(totalPension).toLocaleString(), unit: "元" },
      details: [
        { label: "当前年龄", value: age.toString(), unit: "岁" },
        { label: "退休年龄", value: retireAge.toString(), unit: "岁" },
        { label: "缴费年限", value: payYears.toString(), unit: "年" },
        { label: "当前月薪", value: salary.toLocaleString(), unit: "元" },
        { label: "社会平均工资", value: Math.round(socialSalary).toLocaleString(), unit: "元" },
        { label: "基础养老金", value: Math.round(basicPension).toLocaleString(), unit: "元" },
        { label: "个人账户养老金", value: Math.round(personalAccountPension).toLocaleString(), unit: "元" },
        { label: "总退休金", value: Math.round(totalPension).toLocaleString(), unit: "元" },
        { label: "替代率", value: replacementRate.toFixed(1), unit: "%" }
      ],
      explanation: `根据您的缴费情况，预计月退休金为${Math.round(totalPension).toLocaleString()}元，替代率${replacementRate.toFixed(1)}%。`,
      tips: suggestions,
      warnings: warnings,
      breakdown: {
        basicPension: Math.round(basicPension),
        personalAccountPension: Math.round(personalAccountPension),
        totalPension: Math.round(totalPension),
        replacementRate: replacementRate.toFixed(1)
      }
    };
  },

  // 计算基础养老金
  calculateBasicPension(paymentYears, indexedSalary, socialSalary) {
    // 基础养老金 = (社会平均工资 + 本人指数化月平均缴费工资) ÷ 2 × 缴费年限 × 1%
    return (socialSalary + indexedSalary) / 2 * paymentYears * 0.01;
  },

  // 计算个人账户养老金
  calculatePersonalAccountPension(accountBalance, salary, paymentYears, retirementAge, strategy) {
    // 如果没有提供个人账户余额，估算一个
    let balance = accountBalance;
    if (balance === 0) {
      // 个人缴费比例8%，按缴费基数计算
      const paymentBase = salary * (strategy / 100);
      const monthlyContribution = paymentBase * 0.08;
      const totalMonths = paymentYears * 12;
      // 简化计算，假设年化收益率6%
      balance = monthlyContribution * totalMonths * Math.pow(1.06, paymentYears);
    }

    // 个人账户养老金 = 个人账户余额 ÷ 计发月数
    const months = this.getCalculationMonths(retirementAge);
    return balance / months;
  },

  // 获取计发月数
  getCalculationMonths(retirementAge) {
    const monthsTable = {
      50: 195,
      55: 170,
      60: 139,
      65: 101
    };
    return monthsTable[retirementAge] || 139;
  },

  // 获取地区社会平均工资
  getRegionalSocialSalary(region) {
    const salaries = {
      beijing: 11518,
      shanghai: 11396,
      guangzhou: 9129,
      shenzhen: 12964,
      hangzhou: 9739,
      chengdu: 7423,
      other: 8000
    };
    return salaries[region] || salaries.other;
  },

  // 生成建议和警告
  generateAdvice(paymentYears, totalPension, salary, retirementAge) {
    const warnings = [];
    const suggestions = [];

    const replacementRate = (totalPension / salary) * 100;

    if (paymentYears < 20) {
      warnings.push('缴费年限较短，建议延长缴费时间以提高养老金水平');
    }

    if (replacementRate < 50) {
      warnings.push('养老金替代率较低，建议增加商业养老保险');
    }

    if (retirementAge < 60) {
      suggestions.push('考虑延迟退休可以显著提高养老金水平');
    }

    suggestions.push('定期关注社保政策变化，及时调整缴费策略');
    suggestions.push('建立多层次养老保障体系，包括基本养老保险、企业年金和个人储蓄');

    if (replacementRate > 70) {
      suggestions.push('您的养老金替代率较高，退休生活有较好保障');
    }

    return { warnings, suggestions };
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('养老金计算器计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/finance/pension-calculator/index`,
      imageUrl: '/images/share/pension-calculator.png'
    };
  }
});