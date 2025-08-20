/**
 * 房贷计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('房贷计算器页面加载');

    try {
      await this.loadConfig();

      // 更新重构状态
      refactorTracker.updateCalculatorStatus('mortgage-calculator', {
        refactorStatus: 'in-progress',
        notes: '房贷计算器页面已创建'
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
        id: "mortgage-calculator",
        name: "房贷计算器",
        description: "专业的房屋贷款计算，支持首套房、二套房政策和公积金贷款",
        fields: [
          {
            name: "loanType",
            label: "贷款类型",
            type: "select",
            required: true,
            placeholder: "请选择贷款类型",
            options: [
              { value: "first_home", label: "首套房贷款" },
              { value: "second_home", label: "二套房贷款" },
              { value: "commercial", label: "纯商业贷款" },
              { value: "provident_fund", label: "纯公积金贷款" },
              { value: "combination", label: "组合贷款" }
            ]
          },
          {
            name: "housePrice",
            label: "房屋总价",
            type: "number",
            required: true,
            placeholder: "请输入房屋总价",
            min: 100000,
            help: "房屋购买总价，单位：元"
          },
          {
            name: "downPaymentRatio",
            label: "首付比例",
            type: "select",
            required: true,
            placeholder: "请选择首付比例",
            options: [
              { value: "0.20", label: "20%" },
              { value: "0.30", label: "30%" },
              { value: "0.40", label: "40%" },
              { value: "0.50", label: "50%" },
              { value: "0.60", label: "60%" }
            ]
          },
          {
            name: "loanYears",
            label: "贷款年限",
            type: "select",
            required: true,
            placeholder: "请选择贷款年限",
            options: [
              { value: "10", label: "10年" },
              { value: "15", label: "15年" },
              { value: "20", label: "20年" },
              { value: "25", label: "25年" },
              { value: "30", label: "30年" }
            ]
          },
          {
            name: "repaymentType",
            label: "还款方式",
            type: "select",
            required: true,
            placeholder: "请选择还款方式",
            options: [
              { value: "equal_payment", label: "等额本息" },
              { value: "equal_principal", label: "等额本金" }
            ]
          }
        ],
        defaultValues: {
          loanType: "first_home",
          housePrice: "",
          downPaymentRatio: "0.30",
          loanYears: "30",
          repaymentType: "equal_payment"
        },
        help: "本计算器专门用于房屋贷款计算，支持首套房、二套房政策和公积金贷款"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算房贷
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;

    try {
      console.log('开始计算房贷:', formData);

      const result = await this.calculateMortgage(formData);

      // 更新重构状态
      refactorTracker.updateCalculatorStatus('mortgage-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '房贷计算功能已完成'
      });

      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('mortgage-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 房贷计算逻辑
   */
  async calculateMortgage(formData) {
    const {
      loanType,
      housePrice,
      downPaymentRatio,
      loanYears,
      repaymentType
    } = formData;

    // 输入验证
    if (!housePrice || housePrice <= 0) {
      throw new Error('请输入有效的房屋总价');
    }

    const price = parseFloat(housePrice);
    const downRatio = parseFloat(downPaymentRatio);
    const years = parseInt(loanYears);

    // 计算贷款金额
    const downPayment = price * downRatio;
    const loanAmount = price - downPayment;

    // 获取利率
    const interestRate = this.getMortgageRate(loanType);
    const monthlyRate = interestRate / 12;
    const totalMonths = years * 12;

    let monthlyPayment, totalInterest, totalPayment;

    if (repaymentType === 'equal_payment') {
      // 等额本息
      monthlyPayment = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) /
                      (Math.pow(1 + monthlyRate, totalMonths) - 1);
      totalPayment = monthlyPayment * totalMonths;
      totalInterest = totalPayment - loanAmount;
    } else {
      // 等额本金
      const monthlyPrincipal = loanAmount / totalMonths;
      const firstMonthPayment = monthlyPrincipal + loanAmount * monthlyRate;
      const lastMonthPayment = monthlyPrincipal + monthlyPrincipal * monthlyRate;
      monthlyPayment = (firstMonthPayment + lastMonthPayment) / 2; // 平均月供
      totalInterest = loanAmount * monthlyRate * (totalMonths + 1) / 2;
      totalPayment = loanAmount + totalInterest;
    }

    return {
      main: {
        label: "月供金额",
        value: monthlyPayment.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "房屋总价", value: price.toFixed(2), unit: "元" },
        { label: "首付金额", value: downPayment.toFixed(2), unit: "元" },
        { label: "贷款金额", value: loanAmount.toFixed(2), unit: "元" },
        { label: "贷款年限", value: years.toString(), unit: "年" },
        { label: "贷款利率", value: (interestRate * 100).toFixed(2), unit: "%" },
        { label: "还款方式", value: repaymentType === 'equal_payment' ? '等额本息' : '等额本金' },
        { label: "总利息", value: totalInterest.toFixed(2), unit: "元" },
        { label: "还款总额", value: totalPayment.toFixed(2), unit: "元" }
      ],
      explanation: `${this.getLoanTypeName(loanType)}，${repaymentType === 'equal_payment' ? '等额本息' : '等额本金'}还款方式。贷款${years}年，年利率${(interestRate * 100).toFixed(2)}%。`,
      tips: [
        "首套房贷款利率较低，建议优先考虑",
        "公积金贷款利率最低，但额度有限",
        "等额本息月供固定，等额本金前期月供高后期递减",
        "可以考虑提前还款减少利息支出"
      ]
    };
  },

  /**
   * 获取房贷利率
   */
  getMortgageRate(loanType) {
    const rates = {
      first_home: 0.049,      // 首套房4.9%
      second_home: 0.054,     // 二套房5.4%
      commercial: 0.049,      // 商业贷款4.9%
      provident_fund: 0.031,  // 公积金贷款3.1%
      combination: 0.040      // 组合贷款平均4.0%
    };
    return rates[loanType] || 0.049;
  },

  /**
   * 获取贷款类型名称
   */
  getLoanTypeName(loanType) {
    const names = {
      first_home: '首套房贷款',
      second_home: '二套房贷款',
      commercial: '纯商业贷款',
      provident_fund: '纯公积金贷款',
      combination: '组合贷款'
    };
    return names[loanType] || loanType;
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('房贷计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;

    return {
      title: `${config.name} - 月供${result.main.value}元`,
      path: `/calculators/finance/mortgage-calculator/index`,
      imageUrl: '/images/share/mortgage-calculator.png'
    };
  }
});