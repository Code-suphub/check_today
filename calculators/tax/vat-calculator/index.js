/**
 * 增值税计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('增值税计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('vat-calculator', {
        refactorStatus: 'in-progress',
        notes: '增值税计算器页面已创建'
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
        id: "vat-calculator",
        name: "增值税计算器",
        description: "一般纳税人和小规模纳税人增值税计算，支持含税价转换和优惠政策",
        fields: [
          {
            name: "taxpayerType",
            label: "纳税人类型",
            type: "select",
            required: true,
            placeholder: "请选择纳税人类型",
            options: [
              { value: "general", label: "一般纳税人" },
              { value: "small", label: "小规模纳税人" }
            ]
          },
          {
            name: "businessType",
            label: "业务类型",
            type: "select",
            required: true,
            placeholder: "请选择业务类型",
            options: [
              { value: "goods", label: "货物销售" },
              { value: "services", label: "现代服务业" },
              { value: "transport", label: "交通运输" },
              { value: "construction", label: "建筑服务" },
              { value: "finance", label: "金融服务" }
            ]
          },
          {
            name: "salesAmount",
            label: "销售额",
            type: "number",
            required: true,
            placeholder: "请输入销售额",
            min: 0,
            help: "销售商品或提供服务的金额，单位：元"
          },
          {
            name: "isIncludingTax",
            label: "是否含税价格",
            type: "switch",
            required: false,
            default: false,
            help: "选择输入的销售额是否包含增值税"
          },
          {
            name: "inputTax",
            label: "进项税额",
            type: "number",
            required: false,
            placeholder: "请输入进项税额",
            min: 0,
            help: "可抵扣的进项税额，仅一般纳税人适用，单位：元"
          },
          {
            name: "hasPreferentialPolicy",
            label: "享受优惠政策",
            type: "switch",
            required: false,
            default: false,
            help: "小规模纳税人月销售额15万元以下免征增值税"
          }
        ],
        defaultValues: {
          taxpayerType: "general",
          businessType: "goods",
          salesAmount: "",
          isIncludingTax: false,
          inputTax: "",
          hasPreferentialPolicy: false
        },
        help: "本计算器支持一般纳税人和小规模纳税人增值税计算，包含含税价转换和优惠政策"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算增值税
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算增值税:', formData);
      
      const result = await this.calculateVAT(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('vat-calculator', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '增值税计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('vat-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 增值税计算逻辑
   */
  async calculateVAT(formData) {
    const {
      taxpayerType,
      businessType,
      salesAmount,
      isIncludingTax = false,
      inputTax = 0,
      hasPreferentialPolicy = false
    } = formData;

    // 输入验证
    if (!salesAmount || salesAmount < 0) {
      throw new Error('请输入有效的销售额');
    }

    const amount = parseFloat(salesAmount);
    const inputTaxAmount = parseFloat(inputTax) || 0;

    let result = {};

    if (taxpayerType === 'general') {
      result = this.calculateGeneralTaxpayerVAT({
        salesAmount: amount,
        businessType,
        isIncludingTax,
        inputTax: inputTaxAmount
      });
    } else {
      result = this.calculateSmallScaleTaxpayerVAT({
        salesAmount: amount,
        isIncludingTax,
        hasPreferentialPolicy
      });
    }

    return result;
  },

  /**
   * 一般纳税人增值税计算
   */
  calculateGeneralTaxpayerVAT(params) {
    const { salesAmount, businessType, isIncludingTax, inputTax } = params;

    // 获取税率
    const taxRates = {
      goods: 0.13,
      services: 0.06,
      transport: 0.09,
      construction: 0.09,
      finance: 0.06
    };

    const taxRate = taxRates[businessType] || 0.13;

    let excludingTaxAmount;
    let outputTax;

    if (isIncludingTax) {
      // 含税价格转换为不含税价格
      excludingTaxAmount = salesAmount / (1 + taxRate);
      outputTax = excludingTaxAmount * taxRate;
    } else {
      // 不含税价格
      excludingTaxAmount = salesAmount;
      outputTax = salesAmount * taxRate;
    }

    const includingTaxAmount = excludingTaxAmount * (1 + taxRate);
    const payableVAT = Math.max(0, outputTax - inputTax);
    const effectiveRate = excludingTaxAmount > 0 ? payableVAT / excludingTaxAmount : 0;

    return {
      main: {
        label: "应缴增值税",
        value: payableVAT.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "纳税人类型", value: "一般纳税人" },
        { label: "业务类型", value: this.getBusinessTypeName(businessType) },
        { label: "适用税率", value: (taxRate * 100).toFixed(0), unit: "%" },
        { label: "不含税销售额", value: excludingTaxAmount.toFixed(2), unit: "元" },
        { label: "含税销售额", value: includingTaxAmount.toFixed(2), unit: "元" },
        { label: "销项税额", value: outputTax.toFixed(2), unit: "元" },
        { label: "进项税额", value: inputTax.toFixed(2), unit: "元" },
        { label: "实际税负率", value: (effectiveRate * 100).toFixed(2), unit: "%" }
      ],
      explanation: `一般纳税人${this.getBusinessTypeName(businessType)}适用${(taxRate * 100).toFixed(0)}%税率。应纳税额 = 销项税额 - 进项税额。`,
      tips: [
        "一般纳税人可以抵扣进项税额",
        "保留好增值税专用发票以便抵扣",
        "及时申报纳税，避免产生滞纳金",
        inputTax > 0 ? "进项税额抵扣有效降低了税负" : "建议合理取得进项税发票进行抵扣"
      ]
    };
  },

  /**
   * 小规模纳税人增值税计算
   */
  calculateSmallScaleTaxpayerVAT(params) {
    const { salesAmount, isIncludingTax, hasPreferentialPolicy } = params;

    const collectionRate = 0.03; // 征收率3%

    let excludingTaxAmount;
    let vat;

    if (isIncludingTax) {
      // 含税价格转换为不含税价格
      excludingTaxAmount = salesAmount / (1 + collectionRate);
      vat = excludingTaxAmount * collectionRate;
    } else {
      // 不含税价格
      excludingTaxAmount = salesAmount;
      vat = salesAmount * collectionRate;
    }

    // 小规模纳税人优惠政策
    let actualVAT = vat;
    let preferentialPolicy = '';
    let savings = 0;

    if (hasPreferentialPolicy && excludingTaxAmount <= 150000) {
      actualVAT = 0;
      savings = vat;
      preferentialPolicy = '享受小规模纳税人月销售额15万元以下免征增值税优惠';
    }

    const includingTaxAmount = excludingTaxAmount * (1 + collectionRate);
    const effectiveRate = excludingTaxAmount > 0 ? actualVAT / excludingTaxAmount : 0;

    return {
      main: {
        label: "应缴增值税",
        value: actualVAT.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "纳税人类型", value: "小规模纳税人" },
        { label: "征收率", value: (collectionRate * 100).toFixed(0), unit: "%" },
        { label: "不含税销售额", value: excludingTaxAmount.toFixed(2), unit: "元" },
        { label: "含税销售额", value: includingTaxAmount.toFixed(2), unit: "元" },
        { label: "计算税额", value: vat.toFixed(2), unit: "元" },
        { label: "实际税负率", value: (effectiveRate * 100).toFixed(2), unit: "%" },
        ...(savings > 0 ? [
          { label: "优惠减免", value: savings.toFixed(2), unit: "元" }
        ] : [])
      ],
      explanation: `小规模纳税人适用3%征收率。${preferentialPolicy || '应纳税额 = 销售额 × 征收率'}`,
      tips: [
        "小规模纳税人不能抵扣进项税额",
        "月销售额不超过15万元可享受免税优惠",
        "可以选择按月或按季申报",
        preferentialPolicy ? "当前享受免税优惠政策" : "建议合理安排销售额享受免税优惠"
      ]
    };
  },

  /**
   * 获取业务类型名称
   */
  getBusinessTypeName(businessType) {
    const names = {
      goods: '货物销售',
      services: '现代服务业',
      transport: '交通运输',
      construction: '建筑服务',
      finance: '金融服务'
    };
    return names[businessType] || businessType;
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('增值税计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 应缴税额${result.main.value}元`,
      path: `/calculators/tax/vat-calculator/index`,
      imageUrl: '/images/share/vat-calculator.png'
    };
  }
});
