/**
 * 医疗保险报销计算器页面
 * 从 services/calculator-medical-insurance.js 拆分而来
 */

// const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('医疗保险报销计算器页面加载');
    
    try {
      await this.loadConfig();
      //       // refactorTracker.updateCalculatorStatus('medical-insurance-calculator', {
      // refactorStatus: 'in-progress',
      // notes: '医疗保险报销计算器页面已创建，从原有服务文件拆分'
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
        id: "medical-insurance-calculator",
        name: "医疗保险报销计算器",
        description: "计算职工医保、居民医保的门诊、住院、急诊报销金额",
        fields: [
          {
            name: "insuranceType",
            label: "保险类型",
            type: "select",
            required: true,
            placeholder: "请选择保险类型",
            options: [
              { value: "employee", label: "职工医保" },
              { value: "resident", label: "居民医保" }
            ]
          },
          {
            name: "treatmentType",
            label: "就医类型",
            type: "select",
            required: true,
            placeholder: "请选择就医类型",
            options: [
              { value: "outpatient", label: "门诊" },
              { value: "inpatient", label: "住院" },
              { value: "emergency", label: "急诊" }
            ]
          },
          {
            name: "totalCost",
            label: "总费用",
            type: "number",
            required: true,
            placeholder: "请输入总费用",
            min: 0,
            step: 0.01,
            unit: "元",
            help: "本次就医的总费用"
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
              { value: "hangzhou", label: "杭州" },
              { value: "nanjing", label: "南京" }
            ]
          },
          {
            name: "hospitalLevel",
            label: "医院级别",
            type: "select",
            required: true,
            placeholder: "请选择医院级别",
            options: [
              { value: "tertiary", label: "三级医院" },
              { value: "secondary", label: "二级医院" },
              { value: "primary", label: "一级医院/社区" }
            ]
          },
          {
            name: "yearlyAccumulated",
            label: "年度累计费用",
            type: "number",
            required: false,
            placeholder: "请输入年度累计费用",
            min: 0,
            step: 0.01,
            unit: "元",
            help: "本年度已发生的医疗费用总额"
          },
          {
            name: "yearlyReimbursed",
            label: "年度已报销金额",
            type: "number",
            required: false,
            placeholder: "请输入年度已报销金额",
            min: 0,
            step: 0.01,
            unit: "元",
            help: "本年度已报销的金额"
          },
          {
            name: "isOutOfRegion",
            label: "异地就医",
            type: "switch",
            required: false,
            default: false,
            help: "是否在参保地以外就医"
          },
          {
            name: "isRegistered",
            label: "已备案",
            type: "switch",
            required: false,
            default: false,
            help: "异地就医是否已办理备案手续"
          },
          {
            name: "drugCategories",
            label: "药品费用分类",
            type: "text",
            required: false,
            placeholder: "甲类:1000,乙类:500,丙类:200",
            help: "按甲乙丙类分别输入药品费用，格式：甲类:金额,乙类:金额"
          }
        ],
        defaultValues: {
          insuranceType: "employee",
          treatmentType: "outpatient",
          totalCost: "",
          region: "beijing",
          hospitalLevel: "tertiary",
          yearlyAccumulated: "",
          yearlyReimbursed: "",
          isOutOfRegion: false,
          isRegistered: false,
          drugCategories: ""
        },
        help: "本工具支持职工医保和居民医保的报销计算，包含异地就医和大病保险"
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
      console.log('开始计算医疗保险报销:', formData);
      const result = await this.calculateReimbursement(formData);
      //       // refactorTracker.updateCalculatorStatus('medical-insurance-calculator', {
      // refactorStatus: 'completed',
      // testStatus: 'testing',
      // notes: '医疗保险报销计算功能已完成，从原有服务拆分'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('medical-insurance-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateReimbursement(formData) {
    const { insuranceType, treatmentType, totalCost, region, hospitalLevel, yearlyAccumulated, yearlyReimbursed, isOutOfRegion, isRegistered, drugCategories } = formData;
    
    if (!totalCost || totalCost <= 0) {
      throw new Error('请输入有效的总费用');
    }

    const cost = parseFloat(totalCost);
    const accumulated = parseFloat(yearlyAccumulated) || 0;
    const reimbursed = parseFloat(yearlyReimbursed) || 0;

    // 获取报销配置
    const config = this.getReimbursementConfig(region, insuranceType, treatmentType, hospitalLevel);
    
    // 处理异地就医
    if (isOutOfRegion && !isRegistered) {
      config.reimbursementRate *= 0.7; // 未备案异地就医报销比例降低30%
    }

    // 计算基础报销
    const basicResult = this.calculateBasicReimbursement(cost, config, accumulated, reimbursed, treatmentType);
    
    // 处理药品分类报销
    const drugResult = this.calculateDrugReimbursement(drugCategories, config);
    
    // 计算大病保险
    const majorIllnessResult = this.calculateMajorIllnessInsurance(cost, accumulated, reimbursed, region, insuranceType);
    
    // 汇总结果
    const totalReimbursement = basicResult.reimbursementAmount + drugResult.reimbursementAmount + majorIllnessResult.reimbursementAmount;
    const personalPayment = cost - totalReimbursement;
    const reimbursementRate = (totalReimbursement / cost * 100).toFixed(1);

    return {
      main: { label: "报销金额", value: totalReimbursement.toFixed(2), unit: "元" },
      details: [
        { label: "总费用", value: cost.toFixed(2), unit: "元" },
        { label: "基础报销", value: basicResult.reimbursementAmount.toFixed(2), unit: "元" },
        { label: "药品报销", value: drugResult.reimbursementAmount.toFixed(2), unit: "元" },
        { label: "大病保险", value: majorIllnessResult.reimbursementAmount.toFixed(2), unit: "元" },
        { label: "总报销金额", value: totalReimbursement.toFixed(2), unit: "元" },
        { label: "个人支付", value: personalPayment.toFixed(2), unit: "元" },
        { label: "报销比例", value: reimbursementRate, unit: "%" },
        { label: "起付线", value: config.deductible.toFixed(2), unit: "元" }
      ],
      explanation: `${this.getInsuranceTypeName(insuranceType)}${this.getTreatmentTypeName(treatmentType)}报销${totalReimbursement.toFixed(2)}元，个人支付${personalPayment.toFixed(2)}元。`,
      tips: [
        basicResult.tips,
        isOutOfRegion ? (isRegistered ? "异地就医已备案，按正常比例报销" : "异地就医未备案，报销比例降低30%") : "本地就医，按正常比例报销",
        "大病保险可进一步减轻负担",
        "保留好医疗票据用于报销"
      ],
      breakdown: {
        basic: basicResult,
        drug: drugResult,
        majorIllness: majorIllnessResult
      }
    };
  },

  calculateBasicReimbursement(totalCost, config, yearlyAccumulated, yearlyReimbursed, treatmentType) {
    const { deductible, reimbursementRate, maxPaymentLimit } = config;
    
    let reimbursableAmount = 0;
    let tips = '';

    if (treatmentType === 'outpatient') {
      // 门诊按年度累计计算
      const totalAccumulated = yearlyAccumulated + totalCost;
      if (totalAccumulated > deductible) {
        const yearlyReimbursableAmount = totalAccumulated - deductible;
        reimbursableAmount = Math.min(totalCost, yearlyReimbursableAmount);
        tips = `门诊年度累计超过起付线${deductible}元`;
      } else {
        tips = `门诊年度累计未达起付线${deductible}元`;
      }
    } else {
      // 住院和急诊按次计算
      if (totalCost > deductible) {
        reimbursableAmount = totalCost - deductible;
        tips = `${treatmentType === 'inpatient' ? '住院' : '急诊'}费用超过起付线${deductible}元`;
      } else {
        tips = `${treatmentType === 'inpatient' ? '住院' : '急诊'}费用未达起付线${deductible}元`;
      }
    }

    // 计算报销金额
    let reimbursementAmount = reimbursableAmount * reimbursementRate;
    
    // 检查年度最高支付限额
    if (maxPaymentLimit && yearlyReimbursed + reimbursementAmount > maxPaymentLimit) {
      const remainingLimit = maxPaymentLimit - yearlyReimbursed;
      reimbursementAmount = Math.max(0, remainingLimit);
      tips += `，已达年度最高支付限额`;
    }

    return {
      reimbursableAmount,
      reimbursementAmount,
      personalPayment: totalCost - reimbursementAmount,
      tips
    };
  },

  calculateDrugReimbursement(drugCategories, config) {
    if (!drugCategories) {
      return { reimbursementAmount: 0, breakdown: [] };
    }

    const drugRates = {
      甲类: 1.0,
      乙类: 0.8,
      丙类: 0.0
    };

    let totalReimbursement = 0;
    const breakdown = [];

    try {
      const categories = drugCategories.split(',');
      categories.forEach(category => {
        const [type, amount] = category.split(':');
        if (type && amount && drugRates[type.trim()]) {
          const cost = parseFloat(amount.trim());
          const rate = drugRates[type.trim()] * config.reimbursementRate;
          const reimbursement = cost * rate;
          totalReimbursement += reimbursement;
          breakdown.push({
            type: type.trim(),
            cost,
            rate: (rate * 100).toFixed(1),
            reimbursement
          });
        }
      });
    } catch (error) {
      console.warn('药品分类解析失败:', error);
    }

    return {
      reimbursementAmount: totalReimbursement,
      breakdown
    };
  },

  calculateMajorIllnessInsurance(totalCost, yearlyAccumulated, yearlyReimbursed, region, insuranceType) {
    // 大病保险起付线和报销比例
    const majorIllnessConfig = {
      employee: { threshold: 20000, rate: 0.6 },
      resident: { threshold: 15000, rate: 0.5 }
    };

    const config = majorIllnessConfig[insuranceType];
    const totalAccumulated = yearlyAccumulated + totalCost;
    
    let reimbursementAmount = 0;
    if (totalAccumulated > config.threshold) {
      const excessAmount = totalAccumulated - config.threshold;
      reimbursementAmount = Math.min(totalCost, excessAmount) * config.rate;
    }

    return {
      reimbursementAmount,
      threshold: config.threshold,
      rate: config.rate,
      applicable: totalAccumulated > config.threshold
    };
  },

  getReimbursementConfig(region, insuranceType, treatmentType, hospitalLevel) {
    // 简化的配置，实际应从配置文件读取
    const configs = {
      beijing: {
        employee: {
          outpatient: {
            tertiary: { deductible: 1800, reimbursementRate: 0.7, maxPaymentLimit: 20000 },
            secondary: { deductible: 1800, reimbursementRate: 0.8, maxPaymentLimit: 20000 },
            primary: { deductible: 1800, reimbursementRate: 0.9, maxPaymentLimit: 20000 }
          },
          inpatient: {
            tertiary: { deductible: 1300, reimbursementRate: 0.85, maxPaymentLimit: 500000 },
            secondary: { deductible: 800, reimbursementRate: 0.87, maxPaymentLimit: 500000 },
            primary: { deductible: 500, reimbursementRate: 0.9, maxPaymentLimit: 500000 }
          },
          emergency: {
            tertiary: { deductible: 1300, reimbursementRate: 0.85, maxPaymentLimit: 500000 },
            secondary: { deductible: 800, reimbursementRate: 0.87, maxPaymentLimit: 500000 },
            primary: { deductible: 500, reimbursementRate: 0.9, maxPaymentLimit: 500000 }
          }
        },
        resident: {
          outpatient: {
            tertiary: { deductible: 100, reimbursementRate: 0.55, maxPaymentLimit: 4000 },
            secondary: { deductible: 100, reimbursementRate: 0.65, maxPaymentLimit: 4000 },
            primary: { deductible: 100, reimbursementRate: 0.75, maxPaymentLimit: 4000 }
          },
          inpatient: {
            tertiary: { deductible: 1300, reimbursementRate: 0.75, maxPaymentLimit: 250000 },
            secondary: { deductible: 800, reimbursementRate: 0.8, maxPaymentLimit: 250000 },
            primary: { deductible: 500, reimbursementRate: 0.85, maxPaymentLimit: 250000 }
          }
        }
      }
    };

    // 默认配置
    const defaultConfig = {
      deductible: 1000,
      reimbursementRate: 0.7,
      maxPaymentLimit: 200000
    };

    try {
      return configs[region][insuranceType][treatmentType][hospitalLevel] || defaultConfig;
    } catch (error) {
      return defaultConfig;
    }
  },

  getInsuranceTypeName(type) {
    const names = {
      employee: '职工医保',
      resident: '居民医保'
    };
    return names[type] || type;
  },

  getTreatmentTypeName(type) {
    const names = {
      outpatient: '门诊',
      inpatient: '住院',
      emergency: '急诊'
    };
    return names[type] || type;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('医疗保险报销计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/health/medical-insurance-calculator/index`,
      imageUrl: '/images/share/medical-insurance-calculator.png'
    };
  }
});
