/**
 * 退休金计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('退休金计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('pension-calculator', {
        refactorStatus: 'in-progress',
        notes: '退休金计算器页面已创建'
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
        id: "pension-calculator",
        name: "退休金计算器",
        description: "计算基础养老金和个人账户养老金，支持退休规划和预测",
        fields: [
          {
            name: "currentAge",
            label: "当前年龄",
            type: "number",
            required: true,
            placeholder: "请输入当前年龄",
            min: 18,
            max: 70,
            help: "您的当前年龄，用于计算缴费年限"
          },
          {
            name: "retirementAge",
            label: "退休年龄",
            type: "select",
            required: true,
            placeholder: "请选择退休年龄",
            options: [
              { value: "50", label: "50岁（女工人）" },
              { value: "55", label: "55岁（女干部）" },
              { value: "60", label: "60岁（男性/延迟退休女性）" },
              { value: "65", label: "65岁（延迟退休）" }
            ]
          },
          {
            name: "region",
            label: "参保地区",
            type: "select",
            required: true,
            placeholder: "请选择参保地区",
            options: [
              { value: "beijing", label: "北京" },
              { value: "shanghai", label: "上海" },
              { value: "guangzhou", label: "广州" },
              { value: "shenzhen", label: "深圳" },
              { value: "default", label: "其他地区" }
            ]
          },
          {
            name: "currentSalary",
            label: "当前月薪",
            type: "number",
            required: true,
            placeholder: "请输入当前月薪",
            min: 0,
            help: "税前月工资收入，用于计算缴费基数，单位：元"
          },
          {
            name: "existingPaymentYears",
            label: "已缴费年限",
            type: "number",
            required: false,
            placeholder: "请输入已缴费年限",
            min: 0,
            help: "已经缴纳社保的年限，单位：年"
          },
          {
            name: "salaryGrowthRate",
            label: "工资增长率",
            type: "select",
            required: false,
            placeholder: "请选择工资增长率",
            options: [
              { value: "0.03", label: "3%（保守）" },
              { value: "0.05", label: "5%（一般）" },
              { value: "0.07", label: "7%（乐观）" },
              { value: "0.10", label: "10%（高增长）" }
            ],
            default: "0.05"
          }
        ],
        defaultValues: {
          currentAge: "",
          retirementAge: "60",
          region: "beijing",
          currentSalary: "",
          existingPaymentYears: "",
          salaryGrowthRate: "0.05"
        },
        help: "本计算器支持退休金计算，包括基础养老金和个人账户养老金"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算退休金
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算退休金:', formData);
      
      const result = await this.calculatePension(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('pension-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '退休金计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('pension-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 退休金计算逻辑
   */
  async calculatePension(formData) {
    const {
      currentAge,
      retirementAge,
      region = 'beijing',
      currentSalary,
      existingPaymentYears = 0,
      salaryGrowthRate = '0.05'
    } = formData;

    // 输入验证
    if (!currentAge || !retirementAge || !currentSalary) {
      throw new Error('请填写完整的基本信息');
    }

    const age = parseInt(currentAge);
    const retireAge = parseInt(retirementAge);
    const salary = parseFloat(currentSalary);
    const existingYears = parseFloat(existingPaymentYears);
    const growthRate = parseFloat(salaryGrowthRate);

    if (age >= retireAge) {
      throw new Error('当前年龄不能大于等于退休年龄');
    }

    // 获取地区数据
    const regionalData = this.getRegionalData(region);
    
    // 计算缴费年限
    const futurePaymentYears = retireAge - age;
    const totalPaymentYears = existingYears + futurePaymentYears;

    // 检查最低缴费年限
    if (totalPaymentYears < 15) {
      return {
        main: {
          label: "月退休金",
          value: "0.00",
          unit: "元"
        },
        details: [
          { label: "缴费年限不足", value: totalPaymentYears.toFixed(1), unit: "年" },
          { label: "最低要求", value: "15", unit: "年" },
          { label: "还需缴费", value: (15 - totalPaymentYears).toFixed(1), unit: "年" }
        ],
        explanation: "缴费年限不足15年，无法享受基础养老金。建议继续缴费至满15年。",
        tips: [
          "缴费年限至少15年才能享受基础养老金",
          "可以选择延迟退休或一次性补缴",
          "个人账户余额可以一次性领取",
          "建议咨询当地社保部门了解补缴政策"
        ]
      };
    }

    // 计算平均缴费基数（考虑工资增长）
    const averagePaymentBase = this.calculateAveragePaymentBase(salary, futurePaymentYears, growthRate);
    
    // 计算个人账户余额
    const personalAccountBalance = this.calculatePersonalAccountBalance({
      currentSalary: salary,
      paymentYears: futurePaymentYears,
      growthRate,
      interestRate: 0.06
    });

    // 计算基础养老金
    const basicPension = this.calculateBasicPension({
      socialAverageSalary: regionalData.socialAverageSalary,
      averageIndexedSalary: averagePaymentBase,
      paymentYears: totalPaymentYears
    });

    // 计算个人账户养老金
    const personalAccountPension = this.calculatePersonalAccountPension({
      personalAccountBalance,
      retirementAge: retireAge
    });

    const totalMonthlyPension = basicPension + personalAccountPension;
    const replacementRate = salary > 0 ? totalMonthlyPension / salary : 0;

    return {
      main: {
        label: "月退休金",
        value: totalMonthlyPension.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "当前年龄", value: age.toString(), unit: "岁" },
        { label: "退休年龄", value: retireAge.toString(), unit: "岁" },
        { label: "缴费年限", value: totalPaymentYears.toFixed(1), unit: "年" },
        { label: "基础养老金", value: basicPension.toFixed(2), unit: "元" },
        { label: "个人账户养老金", value: personalAccountPension.toFixed(2), unit: "元" },
        { label: "个人账户余额", value: personalAccountBalance.toFixed(2), unit: "元" },
        { label: "养老金替代率", value: (replacementRate * 100).toFixed(1), unit: "%" },
        { label: "社会平均工资", value: regionalData.socialAverageSalary.toFixed(2), unit: "元" }
      ],
      explanation: `基于${this.getRegionName(region)}地区标准计算，缴费${totalPaymentYears.toFixed(1)}年。基础养老金${basicPension.toFixed(2)}元，个人账户养老金${personalAccountPension.toFixed(2)}元。`,
      tips: [
        totalPaymentYears >= 15 ? "缴费年限满足基本要求" : "缴费年限不足，建议延长缴费",
        replacementRate >= 0.6 ? "养老金替代率较高，退休生活有保障" : "养老金替代率偏低，建议增加商业养老保险",
        "缴费年限越长，退休金越高",
        "个人账户余额会产生利息收益",
        "建议定期关注社保政策变化"
      ]
    };
  },

  /**
   * 获取地区数据
   */
  getRegionalData(region) {
    const data = {
      beijing: { socialAverageSalary: 11518 },
      shanghai: { socialAverageSalary: 11396 },
      guangzhou: { socialAverageSalary: 9129 },
      shenzhen: { socialAverageSalary: 11620 },
      default: { socialAverageSalary: 8000 }
    };
    return data[region] || data.default;
  },

  /**
   * 计算平均缴费基数
   */
  calculateAveragePaymentBase(currentSalary, years, growthRate) {
    let totalBase = 0;
    for (let i = 0; i < years; i++) {
      const yearlyBase = currentSalary * Math.pow(1 + growthRate, i);
      totalBase += yearlyBase;
    }
    return totalBase / years;
  },

  /**
   * 计算个人账户余额
   */
  calculatePersonalAccountBalance(params) {
    const { currentSalary, paymentYears, growthRate, interestRate } = params;
    const contributionRate = 0.08; // 个人缴费比例8%
    
    let totalBalance = 0;
    for (let i = 0; i < paymentYears; i++) {
      const yearlyBase = currentSalary * Math.pow(1 + growthRate, i);
      const yearlyContribution = yearlyBase * contributionRate * 12;
      const yearsToRetirement = paymentYears - i;
      const futureValue = yearlyContribution * Math.pow(1 + interestRate, yearsToRetirement);
      totalBalance += futureValue;
    }
    
    return totalBalance;
  },

  /**
   * 计算基础养老金
   */
  calculateBasicPension(params) {
    const { socialAverageSalary, averageIndexedSalary, paymentYears } = params;
    return (socialAverageSalary + averageIndexedSalary) / 2 * paymentYears * 0.01;
  },

  /**
   * 计算个人账户养老金
   */
  calculatePersonalAccountPension(params) {
    const { personalAccountBalance, retirementAge } = params;
    const calculationMonths = this.getCalculationMonths(retirementAge);
    return personalAccountBalance / calculationMonths;
  },

  /**
   * 获取计发月数
   */
  getCalculationMonths(retirementAge) {
    const months = {
      50: 195,
      55: 170,
      60: 139,
      65: 101
    };
    return months[retirementAge] || 139;
  },

  /**
   * 获取地区名称
   */
  getRegionName(region) {
    const names = {
      beijing: '北京',
      shanghai: '上海',
      guangzhou: '广州',
      shenzhen: '深圳',
      default: '默认'
    };
    return names[region] || '默认';
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('退休金计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 月退休金${result.main.value}元`,
      path: `/calculators/insurance/pension-calculator/index`,
      imageUrl: '/images/share/pension-calculator.png'
    };
  }
});
