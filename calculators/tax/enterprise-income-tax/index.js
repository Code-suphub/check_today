/**
 * 企业所得税计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('企业所得税计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('enterprise-income-tax', {
        refactorStatus: 'in-progress',
        notes: '企业所得税计算器页面已创建'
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
        id: "enterprise-income-tax",
        name: "企业所得税计算器",
        description: "计算企业所得税，支持小微企业优惠政策、研发费用加计扣除等",
        fields: [
          {
            name: "annualRevenue",
            label: "年度营业收入",
            type: "number",
            required: true,
            placeholder: "请输入年度营业收入",
            min: 0,
            help: "企业年度营业收入总额，单位：元"
          },
          {
            name: "totalProfit",
            label: "利润总额",
            type: "number",
            required: true,
            placeholder: "请输入利润总额",
            min: 0,
            help: "企业年度利润总额，单位：元"
          },
          {
            name: "taxableIncome",
            label: "应纳税所得额",
            type: "number",
            required: true,
            placeholder: "请输入应纳税所得额",
            min: 0,
            help: "经过税务调整后的应纳税所得额，单位：元"
          },
          {
            name: "isSmallMicroEnterprise",
            label: "是否为小微企业",
            type: "switch",
            required: false,
            default: false,
            help: "符合小微企业标准的企业可享受优惠税率"
          },
          {
            name: "employeeCount",
            label: "从业人数",
            type: "number",
            required: false,
            placeholder: "请输入从业人数",
            min: 0,
            help: "企业从业人数，用于判断是否符合小微企业标准"
          },
          {
            name: "totalAssets",
            label: "资产总额",
            type: "number",
            required: false,
            placeholder: "请输入资产总额",
            min: 0,
            help: "企业资产总额，用于判断是否符合小微企业标准，单位：元"
          },
          {
            name: "hasRDDeduction",
            label: "是否有研发费用",
            type: "switch",
            required: false,
            default: false,
            help: "研发费用可享受75%加计扣除优惠"
          },
          {
            name: "rdExpenses",
            label: "研发费用",
            type: "number",
            required: false,
            placeholder: "请输入研发费用",
            min: 0,
            help: "年度研发费用总额，可享受75%加计扣除，单位：元"
          }
        ],
        defaultValues: {
          annualRevenue: "",
          totalProfit: "",
          taxableIncome: "",
          isSmallMicroEnterprise: false,
          employeeCount: "",
          totalAssets: "",
          hasRDDeduction: false,
          rdExpenses: ""
        },
        help: "本计算器支持企业所得税计算，包括小微企业优惠政策和研发费用加计扣除"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算企业所得税
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算企业所得税:', formData);
      
      const result = await this.calculateEnterpriseTax(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('enterprise-income-tax', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '企业所得税计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('enterprise-income-tax', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 企业所得税计算逻辑
   */
  async calculateEnterpriseTax(formData) {
    const {
      annualRevenue,
      totalProfit,
      taxableIncome,
      isSmallMicroEnterprise = false,
      employeeCount,
      totalAssets,
      hasRDDeduction = false,
      rdExpenses = 0
    } = formData;

    // 输入验证
    if (!taxableIncome || taxableIncome < 0) {
      throw new Error('请输入有效的应纳税所得额');
    }

    const income = parseFloat(taxableIncome);
    const revenue = parseFloat(annualRevenue) || 0;
    const profit = parseFloat(totalProfit) || 0;
    const rdCost = parseFloat(rdExpenses) || 0;

    // 验证小微企业标准
    const isQualifiedSmallMicro = this.validateSmallMicroEnterprise({
      revenue,
      income,
      employeeCount: parseFloat(employeeCount) || 0,
      totalAssets: parseFloat(totalAssets) || 0,
      isSmallMicroEnterprise
    });

    let tax = 0;
    let effectiveRate = 0;
    let applicableRate = 0.25; // 标准税率25%
    let preferentialPolicy = '';
    let taxBreakdown = [];

    // 计算企业所得税
    if (isQualifiedSmallMicro) {
      const smallMicroResult = this.calculateSmallMicroTax(income);
      tax = smallMicroResult.tax;
      effectiveRate = smallMicroResult.effectiveRate;
      preferentialPolicy = smallMicroResult.policy;
      taxBreakdown = smallMicroResult.breakdown;
    } else {
      // 一般企业按25%税率
      tax = income * 0.25;
      effectiveRate = 0.25;
      applicableRate = 0.25;
      preferentialPolicy = '一般企业标准税率25%';
      taxBreakdown = [{
        range: `全部应纳税所得额`,
        amount: income,
        rate: 0.25,
        tax: tax
      }];
    }

    // 研发费用加计扣除
    let rdDeduction = 0;
    let rdTaxSavings = 0;
    if (hasRDDeduction && rdCost > 0) {
      rdDeduction = rdCost * 0.75; // 75%加计扣除
      rdTaxSavings = rdDeduction * (isQualifiedSmallMicro ? 0.20 : 0.25);
      tax = Math.max(0, tax - rdTaxSavings);
      effectiveRate = income > 0 ? tax / income : 0;
    }

    const afterTaxProfit = profit - tax;

    return {
      main: {
        label: "应缴企业所得税",
        value: tax.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "年度营业收入", value: revenue.toFixed(2), unit: "元" },
        { label: "利润总额", value: profit.toFixed(2), unit: "元" },
        { label: "应纳税所得额", value: income.toFixed(2), unit: "元" },
        { label: "适用税率", value: (applicableRate * 100).toFixed(1), unit: "%" },
        { label: "实际税率", value: (effectiveRate * 100).toFixed(2), unit: "%" },
        { label: "税后利润", value: afterTaxProfit.toFixed(2), unit: "元" },
        ...(rdDeduction > 0 ? [
          { label: "研发费用加计扣除", value: rdDeduction.toFixed(2), unit: "元" },
          { label: "研发费用节税", value: rdTaxSavings.toFixed(2), unit: "元" }
        ] : [])
      ],
      explanation: `${preferentialPolicy}。${rdDeduction > 0 ? '享受研发费用75%加计扣除优惠。' : ''}`,
      tips: [
        isQualifiedSmallMicro ? "企业符合小微企业标准，享受优惠税率" : "建议关注小微企业优惠政策条件",
        "合理安排研发投入可以享受加计扣除优惠",
        "建议保留相关财务凭证以备税务检查",
        ...(taxBreakdown.length > 1 ? ["小微企业分段计税，有效降低税负"] : [])
      ],
      breakdown: taxBreakdown,
      isSmallMicroEnterprise: isQualifiedSmallMicro,
      rdDeduction: {
        amount: rdDeduction,
        taxSavings: rdTaxSavings
      }
    };
  },

  /**
   * 验证小微企业标准
   */
  validateSmallMicroEnterprise(params) {
    const { revenue, income, employeeCount, totalAssets, isSmallMicroEnterprise } = params;
    
    if (!isSmallMicroEnterprise) return false;

    // 小微企业标准（需同时满足）
    const standards = {
      revenue: 50000000,    // 年度应纳税所得额不超过300万元
      profit: 3000000,     // 从业人数不超过300人  
      employee: 300,       // 资产总额不超过5000万元
      asset: 50000000
    };

    return revenue <= standards.revenue &&
           income <= standards.profit &&
           employeeCount <= standards.employee &&
           totalAssets <= standards.asset;
  },

  /**
   * 计算小微企业所得税
   */
  calculateSmallMicroTax(income) {
    let tax = 0;
    let breakdown = [];
    let policy = '';

    if (income <= 1000000) {
      // 年应纳税所得额不超过100万元的部分
      tax = income * 0.125 * 0.20;
      policy = '小微企业优惠政策：减按12.5%计入应纳税所得额，按20%税率计税';
      breakdown = [{
        range: '0-100万元',
        amount: income,
        rate: 0.025,
        tax: tax,
        description: '减按12.5%计入，20%税率'
      }];
    } else if (income <= 3000000) {
      // 分段计税
      const part1 = 1000000 * 0.125 * 0.20; // 前100万部分
      const part2 = (income - 1000000) * 0.50 * 0.20; // 超过100万部分
      tax = part1 + part2;
      policy = '小微企业优惠政策：分段计税';
      breakdown = [
        {
          range: '0-100万元',
          amount: 1000000,
          rate: 0.025,
          tax: part1,
          description: '减按12.5%计入，20%税率'
        },
        {
          range: '100-300万元',
          amount: income - 1000000,
          rate: 0.10,
          tax: part2,
          description: '减按50%计入，20%税率'
        }
      ];
    } else {
      // 超过300万元，按标准税率
      tax = income * 0.25;
      policy = '超过小微企业标准，按标准税率25%计税';
      breakdown = [{
        range: '全部应纳税所得额',
        amount: income,
        rate: 0.25,
        tax: tax,
        description: '标准税率'
      }];
    }

    const effectiveRate = income > 0 ? tax / income : 0;

    return { tax, effectiveRate, policy, breakdown };
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('企业所得税计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 应缴税额${result.main.value}元`,
      path: `/calculators/tax/enterprise-income-tax/index`,
      imageUrl: '/images/share/enterprise-income-tax.png'
    };
  }
});
