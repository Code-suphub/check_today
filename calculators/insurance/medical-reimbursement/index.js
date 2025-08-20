/**
 * 医保报销计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('医保报销计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('medical-reimbursement', {
        refactorStatus: 'in-progress',
        notes: '医保报销计算器页面已创建'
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
        id: "medical-reimbursement",
        name: "医保报销计算器",
        description: "计算职工医保、居民医保报销金额，支持门诊、住院、急诊和异地就医",
        fields: [
          {
            name: "insuranceType",
            label: "医保类型",
            type: "select",
            required: true,
            placeholder: "请选择医保类型",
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
            name: "totalCost",
            label: "医疗总费用",
            type: "number",
            required: true,
            placeholder: "请输入医疗总费用",
            min: 0,
            help: "本次就医的医疗费用总额，单位：元"
          },
          {
            name: "yearlyAccumulated",
            label: "年度累计费用",
            type: "number",
            required: false,
            placeholder: "请输入年度累计费用",
            min: 0,
            help: "本年度已发生的医疗费用累计，单位：元"
          },
          {
            name: "isRemoteTreatment",
            label: "是否异地就医",
            type: "switch",
            required: false,
            default: false,
            help: "异地就医可能影响报销比例"
          }
        ],
        defaultValues: {
          insuranceType: "employee",
          treatmentType: "outpatient",
          region: "beijing",
          hospitalLevel: "tertiary",
          totalCost: "",
          yearlyAccumulated: "",
          isRemoteTreatment: false
        },
        help: "本计算器支持职工医保和居民医保报销计算，包括门诊、住院、急诊和异地就医"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算医保报销
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算医保报销:', formData);
      
      const result = await this.calculateMedicalReimbursement(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('medical-reimbursement', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '医保报销计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('medical-reimbursement', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 医保报销计算逻辑
   */
  async calculateMedicalReimbursement(formData) {
    const {
      insuranceType,
      treatmentType,
      region = 'beijing',
      hospitalLevel,
      totalCost,
      yearlyAccumulated = 0,
      yearlyReimbursed = 0,
      isRemoteTreatment = false,
      isRegistered = false,
      isEmergency = false
    } = formData;

    // 输入验证
    if (!totalCost || totalCost <= 0) {
      throw new Error('请输入有效的医疗费用');
    }

    const cost = parseFloat(totalCost);
    const accumulated = parseFloat(yearlyAccumulated) || 0;
    const reimbursed = parseFloat(yearlyReimbursed) || 0;

    // 获取医保政策配置
    const policy = this.getMedicalPolicy(region, insuranceType, treatmentType, hospitalLevel);
    
    // 计算基础报销
    const basicReimbursement = this.calculateBasicReimbursement({
      cost,
      accumulated,
      reimbursed,
      policy,
      treatmentType
    });

    // 异地就医调整
    let finalReimbursement = basicReimbursement;
    if (isRemoteTreatment) {
      finalReimbursement = this.calculateRemoteReimbursement({
        basicReimbursement,
        isRegistered,
        isEmergency
      });
    }

    const personalPayment = cost - finalReimbursement.reimbursementAmount;
    const reimbursementRate = cost > 0 ? finalReimbursement.reimbursementAmount / cost : 0;

    return {
      main: {
        label: "医保报销金额",
        value: finalReimbursement.reimbursementAmount.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "医疗总费用", value: cost.toFixed(2), unit: "元" },
        { label: "起付线", value: policy.deductible.toFixed(2), unit: "元" },
        { label: "可报销费用", value: finalReimbursement.reimbursableAmount.toFixed(2), unit: "元" },
        { label: "报销比例", value: (finalReimbursement.reimbursementRate * 100).toFixed(1), unit: "%" },
        { label: "报销金额", value: finalReimbursement.reimbursementAmount.toFixed(2), unit: "元" },
        { label: "个人支付", value: personalPayment.toFixed(2), unit: "元" },
        { label: "实际报销率", value: (reimbursementRate * 100).toFixed(1), unit: "%" },
        ...(isRemoteTreatment ? [
          { label: "异地就医", value: isRegistered ? "已备案" : "未备案" },
          { label: "报销调整", value: finalReimbursement.penalty ? `-${(finalReimbursement.penalty * 100).toFixed(1)}%` : "无调整" }
        ] : [])
      ],
      explanation: `${this.getInsuranceTypeName(insuranceType)}${this.getTreatmentTypeName(treatmentType)}报销，${this.getHospitalLevelName(hospitalLevel)}起付线${policy.deductible}元，报销比例${(policy.reimbursementRate * 100).toFixed(0)}%。${isRemoteTreatment ? (isEmergency ? '急诊异地就医不降低报销比例。' : (isRegistered ? '已备案异地就医降低5%报销比例。' : '未备案异地就医降低15%报销比例。')) : ''}`,
      tips: [
        "起付线以下费用由个人承担",
        "不同医院级别报销比例不同，建议优先选择基层医院",
        "年度累计报销有封顶线限制",
        isRemoteTreatment ? "异地就医建议提前备案以获得更高报销比例" : "本地就医享受正常报销比例",
        "保留好医疗发票和相关证明材料"
      ],
      breakdown: finalReimbursement.breakdown || []
    };
  },

  /**
   * 获取医保政策配置
   */
  getMedicalPolicy(region, insuranceType, treatmentType, hospitalLevel) {
    const policies = {
      beijing: {
        employee: {
          outpatient: {
            deductible: 1800,
            reimbursementRate: { tertiary: 0.70, secondary: 0.80, primary: 0.90 },
            maxLimit: 20000
          },
          inpatient: {
            deductible: { tertiary: 1300, secondary: 800, primary: 500 },
            reimbursementRate: { tertiary: 0.85, secondary: 0.87, primary: 0.90 },
            maxLimit: 500000
          },
          emergency: {
            deductible: { tertiary: 1300, secondary: 800, primary: 500 },
            reimbursementRate: { tertiary: 0.85, secondary: 0.87, primary: 0.90 },
            maxLimit: 500000
          }
        },
        resident: {
          outpatient: {
            deductible: 100,
            reimbursementRate: { tertiary: 0.50, secondary: 0.60, primary: 0.70 },
            maxLimit: 3000
          },
          inpatient: {
            deductible: { tertiary: 800, secondary: 400, primary: 200 },
            reimbursementRate: { tertiary: 0.70, secondary: 0.75, primary: 0.80 },
            maxLimit: 200000
          },
          emergency: {
            deductible: { tertiary: 800, secondary: 400, primary: 200 },
            reimbursementRate: { tertiary: 0.70, secondary: 0.75, primary: 0.80 },
            maxLimit: 200000
          }
        }
      }
    };

    const regionPolicy = policies[region] || policies.beijing;
    const typePolicy = regionPolicy[insuranceType];
    const treatmentPolicy = typePolicy[treatmentType];

    return {
      deductible: typeof treatmentPolicy.deductible === 'object' 
        ? treatmentPolicy.deductible[hospitalLevel] 
        : treatmentPolicy.deductible,
      reimbursementRate: typeof treatmentPolicy.reimbursementRate === 'object'
        ? treatmentPolicy.reimbursementRate[hospitalLevel]
        : treatmentPolicy.reimbursementRate,
      maxLimit: treatmentPolicy.maxLimit
    };
  },

  /**
   * 计算基础报销
   */
  calculateBasicReimbursement(params) {
    const { cost, accumulated, reimbursed, policy, treatmentType } = params;
    
    let reimbursableAmount = 0;
    let belowDeductible = false;

    if (treatmentType === 'outpatient') {
      // 门诊按年度累计计算起付线
      const totalAccumulated = accumulated + cost;
      if (totalAccumulated > policy.deductible) {
        const yearlyReimbursableAmount = totalAccumulated - policy.deductible;
        reimbursableAmount = Math.min(cost, yearlyReimbursableAmount);
      } else {
        belowDeductible = true;
      }
    } else {
      // 住院和急诊按次计算起付线
      if (cost > policy.deductible) {
        reimbursableAmount = cost - policy.deductible;
      } else {
        belowDeductible = true;
      }
    }

    // 计算报销金额
    let reimbursementAmount = 0;
    if (reimbursableAmount > 0) {
      reimbursementAmount = reimbursableAmount * policy.reimbursementRate;
      
      // 检查年度封顶线
      if (policy.maxLimit && reimbursed + reimbursementAmount > policy.maxLimit) {
        const remainingLimit = policy.maxLimit - reimbursed;
        reimbursementAmount = Math.max(0, remainingLimit);
      }
    }

    return {
      reimbursableAmount,
      reimbursementAmount,
      reimbursementRate: policy.reimbursementRate,
      belowDeductible,
      deductible: policy.deductible
    };
  },

  /**
   * 计算异地就医报销
   */
  calculateRemoteReimbursement(params) {
    const { basicReimbursement, isRegistered, isEmergency } = params;
    
    let penalty = 0;
    let adjustedRate = basicReimbursement.reimbursementRate;

    if (isEmergency) {
      // 急诊不降低报销比例
      penalty = 0;
    } else if (isRegistered) {
      // 已备案降低5%
      penalty = 0.05;
    } else {
      // 未备案降低15%
      penalty = 0.15;
    }

    adjustedRate = Math.max(0, adjustedRate - penalty);
    const adjustedReimbursementAmount = basicReimbursement.reimbursableAmount * adjustedRate;

    return {
      ...basicReimbursement,
      reimbursementRate: adjustedRate,
      reimbursementAmount: adjustedReimbursementAmount,
      penalty,
      originalAmount: basicReimbursement.reimbursementAmount,
      reduction: basicReimbursement.reimbursementAmount - adjustedReimbursementAmount
    };
  },

  /**
   * 获取医保类型名称
   */
  getInsuranceTypeName(type) {
    const names = {
      employee: '职工医保',
      resident: '居民医保'
    };
    return names[type] || type;
  },

  /**
   * 获取就医类型名称
   */
  getTreatmentTypeName(type) {
    const names = {
      outpatient: '门诊',
      inpatient: '住院',
      emergency: '急诊'
    };
    return names[type] || type;
  },

  /**
   * 获取医院级别名称
   */
  getHospitalLevelName(level) {
    const names = {
      tertiary: '三级医院',
      secondary: '二级医院',
      primary: '一级医院'
    };
    return names[level] || level;
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('医保报销计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 报销${result.main.value}元`,
      path: `/calculators/insurance/medical-reimbursement/index`,
      imageUrl: '/images/share/medical-reimbursement.png'
    };
  }
});
