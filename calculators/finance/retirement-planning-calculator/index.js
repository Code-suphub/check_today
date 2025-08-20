/**
 * 退休规划计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

// const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('退休规划计算器页面加载');
    
    try {
      await this.loadConfig();
      //       // refactorTracker.updateCalculatorStatus('retirement-planning-calculator', {
      // refactorStatus: 'in-progress',
      // notes: '退休规划计算器页面已创建，从主计算器文件拆分'
      // });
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
        id: "retirement-planning-calculator",
        name: "退休规划计算器",
        description: "计算退休所需资金，制定合理的退休储蓄计划",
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
              { value: "60", label: "60岁（男性/延迟退休）" },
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
            help: "历年缴费工资的平均值"
          },
          {
            name: "socialAverageSalary",
            label: "社会平均工资",
            type: "number",
            required: false,
            placeholder: "可选，系统会自动获取",
            min: 3000,
            max: 20000,
            unit: "元",
            help: "当地上年度在岗职工月平均工资"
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
            help: "个人养老保险账户累计余额"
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
          },
          {
            step: 100,
            unit: "元",
            help: "退休后希望维持的月收入水平"
          },
          {
            name: "currentSavings",
            label: "当前储蓄",
            type: "number",
            required: false,
            placeholder: "请输入当前储蓄金额",
            min: 0,
            step: 1000,
            unit: "元",
            help: "已有的退休储蓄金额"
          },
          {
            name: "monthlyContribution",
            label: "月储蓄金额",
            type: "number",
            required: false,
            placeholder: "请输入每月储蓄金额",
            min: 0,
            step: 100,
            unit: "元",
            help: "每月用于退休储蓄的金额"
          },
          {
            name: "salaryGrowthRate",
            label: "薪资增长率",
            type: "number",
            required: false,
            placeholder: "请输入年薪资增长率",
            min: 0,
            max: 20,
            step: 0.1,
            unit: "%",
            default: 5,
            help: "预期的年薪资增长率"
          },
          {
            name: "investmentReturn",
            label: "投资回报率",
            type: "number",
            required: false,
            placeholder: "请输入年投资回报率",
            min: 0,
            max: 20,
            step: 0.1,
            unit: "%",
            default: 6,
            help: "退休储蓄的预期年投资回报率"
          },
          {
            name: "inflationRate",
            label: "通胀率",
            type: "number",
            required: false,
            placeholder: "请输入年通胀率",
            min: 0,
            max: 10,
            step: 0.1,
            unit: "%",
            default: 3,
            help: "预期的年通胀率"
          },
          {
            name: "retirementYears",
            label: "退休后年数",
            type: "number",
            required: false,
            placeholder: "请输入退休后生活年数",
            min: 10,
            max: 40,
            unit: "年",
            default: 25,
            help: "预期的退休后生活年数"
          },
          {
            name: "includeInflation",
            label: "考虑通胀影响",
            type: "switch",
            required: false,
            default: true,
            help: "是否在计算中考虑通胀对购买力的影响"
          },
          {
            name: "includeSocialSecurity",
            label: "包含社保收入",
            type: "switch",
            required: false,
            default: true,
            help: "是否将社保退休金计入退休收入"
          }
        ],
        defaultValues: {
          currentAge: "",
          retirementAge: "60",
          currentSalary: "",
          expectedRetirementIncome: "",
          currentSavings: "",
          monthlyContribution: "",
          salaryGrowthRate: "5",
          investmentReturn: "6",
          inflationRate: "3",
          retirementYears: "25",
          includeInflation: true,
          includeSocialSecurity: true
        },
        help: "本工具可以帮助您规划退休储蓄，计算所需的退休资金"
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
      console.log('开始计算退休规划:', formData);
      const result = await this.calculateRetirementPlanning(formData);
      //       // refactorTracker.updateCalculatorStatus('retirement-planning-calculator', {
      // refactorStatus: 'completed',
      // testStatus: 'testing',
      // notes: '退休规划计算功能已完成，从主计算器文件拆分'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('retirement-planning-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateRetirementPlanning(formData) {
    const {
      currentAge,
      retirementAge,
      currentSalary,
      expectedRetirementIncome,
      currentSavings,
      monthlyContribution,
      salaryGrowthRate,
      investmentReturn,
      inflationRate,
      retirementYears,
      includeInflation,
      includeSocialSecurity
    } = formData;

    // 参数验证
    if (!currentAge || !retirementAge || !currentSalary || !expectedRetirementIncome) {
      throw new Error('请填写必要的基本信息');
    }

    const currentAgeNum = parseInt(currentAge);
    const retirementAgeNum = parseInt(retirementAge);
    const currentSalaryNum = parseFloat(currentSalary);
    const expectedIncomeNum = parseFloat(expectedRetirementIncome);
    const currentSavingsNum = parseFloat(currentSavings) || 0;
    const monthlyContributionNum = parseFloat(monthlyContribution) || 0;
    const salaryGrowthRateNum = parseFloat(salaryGrowthRate) / 100;
    const investmentReturnNum = parseFloat(investmentReturn) / 100;
    const inflationRateNum = parseFloat(inflationRate) / 100;
    const retirementYearsNum = parseInt(retirementYears);

    if (retirementAgeNum <= currentAgeNum) {
      throw new Error('退休年龄必须大于当前年龄');
    }

    // 计算工作年数
    const workingYears = retirementAgeNum - currentAgeNum;

    // 计算社保退休金估算
    const estimatedSocialSecurity = includeSocialSecurity ? 
      this.estimateSocialSecurityPension(currentSalaryNum, workingYears) : 0;

    // 计算需要的额外退休收入
    const additionalIncomeNeeded = Math.max(0, expectedIncomeNum - estimatedSocialSecurity);

    // 计算退休时需要的总资金
    const totalRetirementFund = this.calculateRequiredRetirementFund(
      additionalIncomeNeeded,
      retirementYearsNum,
      investmentReturnNum,
      inflationRateNum,
      includeInflation
    );

    // 计算当前储蓄在退休时的价值
    const futureValueOfCurrentSavings = this.calculateFutureValue(
      currentSavingsNum,
      investmentReturnNum,
      workingYears
    );

    // 计算月储蓄在退休时的价值
    const futureValueOfMonthlySavings = this.calculateAnnuityFutureValue(
      monthlyContributionNum,
      investmentReturnNum / 12,
      workingYears * 12
    );

    // 计算总的未来储蓄价值
    const totalFutureSavings = futureValueOfCurrentSavings + futureValueOfMonthlySavings;

    // 计算资金缺口
    const fundingGap = Math.max(0, totalRetirementFund - totalFutureSavings);

    // 计算需要的月储蓄金额
    const requiredMonthlySavings = fundingGap > 0 ? 
      this.calculateRequiredMonthlySavings(fundingGap, investmentReturnNum, workingYears) : 0;

    // 计算储蓄率建议
    const currentMonthlySalary = currentSalaryNum;
    const recommendedSavingsRate = (requiredMonthlySavings / currentMonthlySalary) * 100;

    // 生成分析和建议
    const analysis = this.generateRetirementAnalysis({
      totalRetirementFund,
      totalFutureSavings,
      fundingGap,
      requiredMonthlySavings,
      recommendedSavingsRate,
      workingYears,
      estimatedSocialSecurity,
      additionalIncomeNeeded
    });

    return {
      main: { 
        label: "需要退休资金", 
        value: Math.round(totalRetirementFund).toLocaleString(), 
        unit: "元" 
      },
      details: [
        { label: "工作年数", value: workingYears.toString(), unit: "年" },
        { label: "需要退休资金", value: Math.round(totalRetirementFund).toLocaleString(), unit: "元" },
        { label: "当前储蓄价值", value: Math.round(futureValueOfCurrentSavings).toLocaleString(), unit: "元" },
        { label: "月储蓄价值", value: Math.round(futureValueOfMonthlySavings).toLocaleString(), unit: "元" },
        { label: "总储蓄价值", value: Math.round(totalFutureSavings).toLocaleString(), unit: "元" },
        { label: "资金缺口", value: Math.round(fundingGap).toLocaleString(), unit: "元" },
        { label: "建议月储蓄", value: Math.round(requiredMonthlySavings).toLocaleString(), unit: "元" },
        { label: "建议储蓄率", value: recommendedSavingsRate.toFixed(1), unit: "%" },
        { label: "社保退休金", value: Math.round(estimatedSocialSecurity).toLocaleString(), unit: "元/月" }
      ],
      explanation: `为了在${retirementAgeNum}岁退休后获得${expectedIncomeNum.toLocaleString()}元/月的收入，您需要准备${Math.round(totalRetirementFund).toLocaleString()}元退休资金。`,
      tips: analysis.tips,
      analysis: analysis,
      scenarios: this.generateScenarioAnalysis(formData)
    };
  },

  // 估算社保退休金
  estimateSocialSecurityPension(currentSalary, workingYears) {
    // 简化的社保退休金估算
    // 基础养老金 + 个人账户养老金
    const averageSalary = 8000; // 假设社会平均工资
    const contributionRate = 0.08; // 个人缴费比例
    
    // 基础养老金 = (个人平均缴费工资 + 社会平均工资) / 2 × 缴费年限 × 1%
    const basicPension = (currentSalary + averageSalary) / 2 * workingYears * 0.01;
    
    // 个人账户养老金 = 个人账户余额 / 计发月数
    const personalAccountBalance = currentSalary * contributionRate * 12 * workingYears;
    const monthsOfPayment = 139; // 60岁退休的计发月数
    const personalAccountPension = personalAccountBalance / monthsOfPayment;
    
    return basicPension + personalAccountPension;
  },

  // 计算所需退休资金
  calculateRequiredRetirementFund(monthlyIncome, years, returnRate, inflationRate, includeInflation) {
    if (!includeInflation) {
      // 不考虑通胀，简单计算
      return this.calculatePresentValue(monthlyIncome, returnRate / 12, years * 12);
    }
    
    // 考虑通胀的实际回报率
    const realReturnRate = (1 + returnRate) / (1 + inflationRate) - 1;
    return this.calculatePresentValue(monthlyIncome, realReturnRate / 12, years * 12);
  },

  // 计算现值
  calculatePresentValue(payment, rate, periods) {
    if (rate === 0) return payment * periods;
    return payment * (1 - Math.pow(1 + rate, -periods)) / rate;
  },

  // 计算未来值
  calculateFutureValue(presentValue, rate, years) {
    return presentValue * Math.pow(1 + rate, years);
  },

  // 计算年金未来值
  calculateAnnuityFutureValue(payment, rate, periods) {
    if (rate === 0) return payment * periods;
    return payment * (Math.pow(1 + rate, periods) - 1) / rate;
  },

  // 计算所需月储蓄
  calculateRequiredMonthlySavings(futureValue, rate, years) {
    const monthlyRate = rate / 12;
    const periods = years * 12;
    
    if (monthlyRate === 0) return futureValue / periods;
    return futureValue * monthlyRate / (Math.pow(1 + monthlyRate, periods) - 1);
  },

  // 生成退休分析
  generateRetirementAnalysis(data) {
    const {
      totalRetirementFund,
      totalFutureSavings,
      fundingGap,
      requiredMonthlySavings,
      recommendedSavingsRate,
      workingYears,
      estimatedSocialSecurity,
      additionalIncomeNeeded
    } = data;

    const tips = [];
    const analysis = {
      fundingStatus: '',
      savingsAdvice: '',
      riskAssessment: ''
    };

    // 资金状况分析
    if (fundingGap <= 0) {
      analysis.fundingStatus = '恭喜！按照当前储蓄计划，您可以实现退休目标。';
      tips.push('当前储蓄计划已足够，建议保持');
    } else {
      const gapPercentage = (fundingGap / totalRetirementFund) * 100;
      if (gapPercentage < 20) {
        analysis.fundingStatus = '资金缺口较小，稍作调整即可达成目标。';
      } else if (gapPercentage < 50) {
        analysis.fundingStatus = '存在一定资金缺口，需要增加储蓄。';
      } else {
        analysis.fundingStatus = '资金缺口较大，需要大幅调整储蓄计划。';
      }
    }

    // 储蓄建议
    if (recommendedSavingsRate < 10) {
      analysis.savingsAdvice = '建议储蓄率较低，容易实现。';
      tips.push('储蓄压力较小，可以考虑提高生活质量');
    } else if (recommendedSavingsRate < 20) {
      analysis.savingsAdvice = '建议储蓄率适中，需要合理规划。';
      tips.push('建议制定详细的储蓄计划');
    } else if (recommendedSavingsRate < 30) {
      analysis.savingsAdvice = '建议储蓄率较高，需要严格执行。';
      tips.push('可能需要调整生活方式以增加储蓄');
    } else {
      analysis.savingsAdvice = '建议储蓄率很高，可能需要调整退休目标。';
      tips.push('考虑延迟退休或降低退休收入期望');
    }

    // 风险评估
    if (workingYears > 30) {
      analysis.riskAssessment = '工作年限较长，有充足时间积累资金。';
      tips.push('时间优势明显，可以承受一定投资风险');
    } else if (workingYears > 15) {
      analysis.riskAssessment = '工作年限适中，需要平衡风险和收益。';
      tips.push('建议采用稳健的投资策略');
    } else {
      analysis.riskAssessment = '工作年限较短，需要更积极的储蓄和投资。';
      tips.push('时间紧迫，建议增加储蓄并寻求专业建议');
    }

    // 通用建议
    tips.push('定期审查和调整退休计划');
    tips.push('考虑多元化投资降低风险');
    tips.push('关注通胀对购买力的影响');

    return { tips, ...analysis };
  },

  // 生成情景分析
  generateScenarioAnalysis(formData) {
    const scenarios = [];
    
    // 乐观情景：投资回报率+2%
    const optimisticData = { ...formData, investmentReturn: (parseFloat(formData.investmentReturn) + 2).toString() };
    
    // 悲观情景：投资回报率-2%
    const pessimisticData = { ...formData, investmentReturn: Math.max(0, parseFloat(formData.investmentReturn) - 2).toString() };
    
    scenarios.push({
      name: '乐观情景',
      description: '投资回报率提高2%',
      data: optimisticData
    });
    
    scenarios.push({
      name: '悲观情景', 
      description: '投资回报率降低2%',
      data: pessimisticData
    });

    return scenarios;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('退休规划计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/finance/retirement-planning-calculator/index`,
      imageUrl: '/images/share/retirement-planning-calculator.png'
    };
  }
});
