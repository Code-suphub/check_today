/**
 * 个人所得税计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('个人所得税计算器页面加载');
    
    try {
      // 加载计算器配置
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('personal-income-tax', {
        refactorStatus: 'in-progress',
        notes: '页面已创建，正在开发中'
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
      // 在实际环境中，这里应该从配置文件加载
      // 暂时使用硬编码配置
      const config = {
        id: "personal-income-tax",
        name: "个人所得税计算器",
        description: "计算工资薪金、劳务报酬、稿酬、特许权使用费等个人所得税",
        fields: [
          {
            name: "incomeType",
            label: "收入类型",
            type: "select",
            required: true,
            placeholder: "请选择收入类型",
            options: [
              { value: "salary", label: "工资薪金所得" },
              { value: "laborRemuneration", label: "劳务报酬所得" },
              { value: "royalty", label: "稿酬所得" },
              { value: "licenseFee", label: "特许权使用费所得" }
            ]
          },
          {
            name: "monthlyIncome",
            label: "月收入金额",
            type: "number",
            required: true,
            placeholder: "请输入月收入金额",
            min: 0,
            help: "税前收入金额，单位：元"
          },
          {
            name: "basicDeduction",
            label: "基本减除费用",
            type: "number",
            required: false,
            placeholder: "5000",
            default: 5000,
            help: "个人所得税基本减除费用标准，目前为5000元/月"
          },
          {
            name: "socialInsurance",
            label: "社保公积金",
            type: "number",
            required: false,
            placeholder: "0",
            default: 0,
            help: "个人缴纳的社会保险费和住房公积金"
          },
          {
            name: "childEducation",
            label: "子女教育",
            type: "number",
            required: false,
            placeholder: "0",
            default: 0,
            help: "子女教育专项附加扣除，1000元/月/子女"
          }
        ],
        defaultValues: {
          incomeType: "salary",
          monthlyIncome: "",
          basicDeduction: 5000,
          socialInsurance: 0,
          childEducation: 0
        },
        help: "本计算器支持工资薪金、劳务报酬、稿酬、特许权使用费等个人所得税计算"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算个人所得税
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算个人所得税:', formData);
      
      const result = await this.calculatePersonalIncomeTax(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('personal-income-tax', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '计算功能已完成，正在测试'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      
      // 记录问题
      refactorTracker.addIssue('personal-income-tax', `计算失败: ${error.message}`);
      
      reject(error);
    }
  },

  /**
   * 个人所得税计算逻辑
   */
  async calculatePersonalIncomeTax(formData) {
    const {
      incomeType,
      monthlyIncome,
      basicDeduction = 5000,
      socialInsurance = 0,
      childEducation = 0
    } = formData;

    // 输入验证
    if (!monthlyIncome || monthlyIncome <= 0) {
      throw new Error('请输入有效的月收入金额');
    }

    const income = parseFloat(monthlyIncome);
    const basic = parseFloat(basicDeduction);
    const social = parseFloat(socialInsurance);
    const child = parseFloat(childEducation);

    let result = {};

    switch (incomeType) {
      case 'salary':
        result = this.calculateSalaryTax(income, basic, social, child);
        break;
      case 'laborRemuneration':
        result = this.calculateLaborRemunerationTax(income);
        break;
      case 'royalty':
        result = this.calculateRoyaltyTax(income);
        break;
      case 'licenseFee':
        result = this.calculateLicenseFeeTax(income);
        break;
      default:
        throw new Error('不支持的收入类型');
    }

    return result;
  },

  /**
   * 工资薪金所得税计算
   */
  calculateSalaryTax(income, basicDeduction, socialInsurance, additionalDeductions) {
    // 应纳税所得额 = 收入 - 基本减除费用 - 社保公积金 - 专项附加扣除
    const taxableIncome = Math.max(0, income - basicDeduction - socialInsurance - additionalDeductions);
    
    // 年度应纳税所得额
    const annualTaxableIncome = taxableIncome * 12;
    
    // 计算年度应纳税额
    let annualTax = 0;
    const brackets = [
      { min: 0, max: 36000, rate: 0.03, deduction: 0 },
      { min: 36000, max: 144000, rate: 0.10, deduction: 2520 },
      { min: 144000, max: 300000, rate: 0.20, deduction: 16920 },
      { min: 300000, max: 420000, rate: 0.25, deduction: 31920 },
      { min: 420000, max: 660000, rate: 0.30, deduction: 52920 },
      { min: 660000, max: 960000, rate: 0.35, deduction: 85920 },
      { min: 960000, max: Infinity, rate: 0.45, deduction: 181920 }
    ];

    for (const bracket of brackets) {
      if (annualTaxableIncome > bracket.min) {
        annualTax = annualTaxableIncome * bracket.rate - bracket.deduction;
      }
    }

    const monthlyTax = annualTax / 12;
    const afterTaxIncome = income - monthlyTax - socialInsurance;
    const effectiveRate = income > 0 ? (monthlyTax / income) * 100 : 0;

    return {
      main: {
        label: "月应纳税额",
        value: monthlyTax.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "税前收入", value: income.toFixed(2), unit: "元" },
        { label: "应纳税所得额", value: taxableIncome.toFixed(2), unit: "元" },
        { label: "年度应纳税额", value: annualTax.toFixed(2), unit: "元" },
        { label: "税后收入", value: afterTaxIncome.toFixed(2), unit: "元" },
        { label: "实际税率", value: effectiveRate.toFixed(2), unit: "%" }
      ],
      explanation: "工资薪金所得采用累进税率，税率为3%-45%。计算公式：应纳税额 = (收入 - 5000 - 社保公积金 - 专项附加扣除) × 税率 - 速算扣除数",
      tips: [
        "合理利用专项附加扣除可以有效降低税负",
        "年终奖可以选择单独计税或并入综合所得计税",
        "建议保留相关扣除凭证以备税务检查"
      ]
    };
  },

  /**
   * 劳务报酬所得税计算
   */
  calculateLaborRemunerationTax(income) {
    // 劳务报酬预扣预缴
    let taxableIncome = income;
    if (income <= 4000) {
      taxableIncome = Math.max(0, income - 800);
    } else {
      taxableIncome = income * 0.8;
    }

    let tax = 0;
    let rate = 0.20;
    
    if (taxableIncome <= 20000) {
      tax = taxableIncome * 0.20;
      rate = 20;
    } else if (taxableIncome <= 50000) {
      tax = taxableIncome * 0.30 - 2000;
      rate = 30;
    } else {
      tax = taxableIncome * 0.40 - 7000;
      rate = 40;
    }

    const afterTaxIncome = income - tax;
    const effectiveRate = income > 0 ? (tax / income) * 100 : 0;

    return {
      main: {
        label: "应预扣税额",
        value: tax.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "收入金额", value: income.toFixed(2), unit: "元" },
        { label: "应纳税所得额", value: taxableIncome.toFixed(2), unit: "元" },
        { label: "适用税率", value: rate.toFixed(0), unit: "%" },
        { label: "税后收入", value: afterTaxIncome.toFixed(2), unit: "元" },
        { label: "实际税率", value: effectiveRate.toFixed(2), unit: "%" }
      ],
      explanation: "劳务报酬所得预扣率为20%-40%。收入不超过4000元的，减除费用800元；超过4000元的，减除20%的费用。",
      tips: [
        "劳务报酬需要预扣预缴个人所得税",
        "年度汇算清缴时可能需要补税或退税",
        "建议保留劳务合同和发票等相关凭证"
      ]
    };
  },

  /**
   * 稿酬所得税计算
   */
  calculateRoyaltyTax(income) {
    // 稿酬所得减按70%计税
    let taxableIncome = income;
    if (income <= 4000) {
      taxableIncome = Math.max(0, income - 800);
    } else {
      taxableIncome = income * 0.8;
    }

    // 减按70%计税
    taxableIncome = taxableIncome * 0.7;
    
    const tax = taxableIncome * 0.20;
    const afterTaxIncome = income - tax;
    const effectiveRate = income > 0 ? (tax / income) * 100 : 0;

    return {
      main: {
        label: "应预扣税额",
        value: tax.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "收入金额", value: income.toFixed(2), unit: "元" },
        { label: "应纳税所得额", value: taxableIncome.toFixed(2), unit: "元" },
        { label: "适用税率", value: "20", unit: "%" },
        { label: "税后收入", value: afterTaxIncome.toFixed(2), unit: "元" },
        { label: "实际税率", value: effectiveRate.toFixed(2), unit: "%" }
      ],
      explanation: "稿酬所得减按70%计税，税率为20%。收入不超过4000元的，减除费用800元；超过4000元的，减除20%的费用。",
      tips: [
        "稿酬所得享受减按70%计税的优惠",
        "包括图书、报刊、杂志等出版物的稿酬",
        "年度汇算清缴时与其他综合所得合并计税"
      ]
    };
  },

  /**
   * 特许权使用费所得税计算
   */
  calculateLicenseFeeTax(income) {
    let taxableIncome = income;
    if (income <= 4000) {
      taxableIncome = Math.max(0, income - 800);
    } else {
      taxableIncome = income * 0.8;
    }

    const tax = taxableIncome * 0.20;
    const afterTaxIncome = income - tax;
    const effectiveRate = income > 0 ? (tax / income) * 100 : 0;

    return {
      main: {
        label: "应预扣税额",
        value: tax.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "收入金额", value: income.toFixed(2), unit: "元" },
        { label: "应纳税所得额", value: taxableIncome.toFixed(2), unit: "元" },
        { label: "适用税率", value: "20", unit: "%" },
        { label: "税后收入", value: afterTaxIncome.toFixed(2), unit: "元" },
        { label: "实际税率", value: effectiveRate.toFixed(2), unit: "%" }
      ],
      explanation: "特许权使用费所得税率为20%。收入不超过4000元的，减除费用800元；超过4000元的，减除20%的费用。",
      tips: [
        "包括专利权、商标权、著作权等使用费",
        "转让特许权的所有权不属于此类所得",
        "年度汇算清缴时与其他综合所得合并计税"
      ]
    };
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('计算完成:', result);
    
    // 可以在这里添加额外的处理逻辑
    // 比如统计使用次数、推荐相关计算器等
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 计算结果`,
      path: `/calculators/tax/personal-income-tax/index`,
      imageUrl: '/images/share/personal-income-tax.png'
    };
  }
});
