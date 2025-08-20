/**
 * 五险一金计算器页面
 */

const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('五险一金计算器页面加载');
    
    try {
      await this.loadConfig();
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('social-insurance', {
        refactorStatus: 'in-progress',
        notes: '五险一金计算器页面已创建'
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
        id: "social-insurance",
        name: "五险一金计算器",
        description: "计算养老、医疗、失业、工伤、生育保险和住房公积金",
        fields: [
          {
            name: "monthlyWage",
            label: "月工资",
            type: "number",
            required: true,
            placeholder: "请输入月工资",
            min: 0,
            help: "税前月工资收入，单位：元"
          },
          {
            name: "region",
            label: "所在地区",
            type: "select",
            required: true,
            placeholder: "请选择地区",
            options: [
              { value: "beijing", label: "北京" },
              { value: "shanghai", label: "上海" },
              { value: "guangzhou", label: "广州" },
              { value: "shenzhen", label: "深圳" },
              { value: "hangzhou", label: "杭州" },
              { value: "default", label: "其他地区" }
            ]
          },
          {
            name: "useCustomBase",
            label: "自定义缴费基数",
            type: "switch",
            required: false,
            default: false,
            help: "是否使用自定义的缴费基数"
          },
          {
            name: "customBase",
            label: "缴费基数",
            type: "number",
            required: false,
            placeholder: "请输入缴费基数",
            min: 0,
            help: "自定义的社保缴费基数，单位：元"
          },
          {
            name: "housingFundRate",
            label: "公积金缴费比例",
            type: "select",
            required: false,
            placeholder: "请选择公积金比例",
            options: [
              { value: "0.05", label: "5%" },
              { value: "0.07", label: "7%" },
              { value: "0.08", label: "8%" },
              { value: "0.10", label: "10%" },
              { value: "0.12", label: "12%" }
            ],
            default: "0.12"
          }
        ],
        defaultValues: {
          monthlyWage: "",
          region: "default",
          useCustomBase: false,
          customBase: "",
          housingFundRate: "0.12"
        },
        help: "本计算器支持五险一金计算，包括养老、医疗、失业、工伤、生育保险和住房公积金"
      };

      this.setData({ config });
    } catch (error) {
      console.error('加载配置失败:', error);
      throw error;
    }
  },

  /**
   * 计算五险一金
   */
  async onCalculate(e) {
    const { formData, resolve, reject } = e.detail;
    
    try {
      console.log('开始计算五险一金:', formData);
      
      const result = await this.calculateSocialInsurance(formData);
      
      // 更新重构状态
      refactorTracker.updateCalculatorStatus('social-insurance', {
        refactorStatus: 'completed',
        testStatus: 'testing',
        notes: '五险一金计算功能已完成'
      });
      
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      refactorTracker.addIssue('social-insurance', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  /**
   * 五险一金计算逻辑
   */
  async calculateSocialInsurance(formData) {
    const {
      monthlyWage,
      region = 'default',
      useCustomBase = false,
      customBase,
      housingFundRate = '0.12'
    } = formData;

    // 输入验证
    if (!monthlyWage || monthlyWage <= 0) {
      throw new Error('请输入有效的月工资');
    }

    const wage = parseFloat(monthlyWage);
    const fundRate = parseFloat(housingFundRate);

    // 获取地区缴费标准
    const rates = this.getRegionRates(region);
    
    // 计算缴费基数
    let contributionBase;
    if (useCustomBase && customBase) {
      contributionBase = Math.max(rates.minBase, Math.min(parseFloat(customBase), rates.maxBase));
    } else {
      contributionBase = Math.max(rates.minBase, Math.min(wage, rates.maxBase));
    }

    // 计算各项保险
    const calculations = this.calculateInsuranceItems(contributionBase, rates, fundRate);
    
    const totalPersonal = calculations.reduce((sum, item) => sum + item.personal, 0);
    const totalCompany = calculations.reduce((sum, item) => sum + item.company, 0);
    const totalContribution = totalPersonal + totalCompany;
    const afterTaxWage = wage - totalPersonal;

    return {
      main: {
        label: "个人缴费总额",
        value: totalPersonal.toFixed(2),
        unit: "元"
      },
      details: [
        { label: "月工资", value: wage.toFixed(2), unit: "元" },
        { label: "缴费基数", value: contributionBase.toFixed(2), unit: "元" },
        { label: "个人缴费", value: totalPersonal.toFixed(2), unit: "元" },
        { label: "单位缴费", value: totalCompany.toFixed(2), unit: "元" },
        { label: "缴费总额", value: totalContribution.toFixed(2), unit: "元" },
        { label: "到手工资", value: afterTaxWage.toFixed(2), unit: "元" },
        { label: "个人缴费比例", value: ((totalPersonal / wage) * 100).toFixed(2), unit: "%" }
      ],
      explanation: `${this.getRegionName(region)}地区五险一金缴费标准。缴费基数在${rates.minBase}-${rates.maxBase}元之间。`,
      tips: [
        "五险一金是法定的社会保障制度",
        "缴费基数每年会根据平均工资调整",
        "公积金可用于购房贷款和租房提取",
        "医疗保险可报销医疗费用"
      ],
      breakdown: calculations.map(item => ({
        name: item.name,
        personalRate: (item.personalRate * 100).toFixed(1) + '%',
        companyRate: (item.companyRate * 100).toFixed(1) + '%',
        personalAmount: item.personal.toFixed(2),
        companyAmount: item.company.toFixed(2)
      }))
    };
  },

  /**
   * 获取地区缴费标准
   */
  getRegionRates(region) {
    const rates = {
      beijing: {
        pension: { personal: 0.08, company: 0.16 },
        medical: { personal: 0.02, company: 0.09 },
        unemployment: { personal: 0.002, company: 0.008 },
        workInjury: { personal: 0, company: 0.004 },
        maternity: { personal: 0, company: 0.008 },
        minBase: 5360,
        maxBase: 31884
      },
      shanghai: {
        pension: { personal: 0.08, company: 0.16 },
        medical: { personal: 0.02, company: 0.095 },
        unemployment: { personal: 0.005, company: 0.005 },
        workInjury: { personal: 0, company: 0.0016 },
        maternity: { personal: 0, company: 0.01 },
        minBase: 5975,
        maxBase: 31014
      },
      default: {
        pension: { personal: 0.08, company: 0.16 },
        medical: { personal: 0.02, company: 0.06 },
        unemployment: { personal: 0.005, company: 0.005 },
        workInjury: { personal: 0, company: 0.005 },
        maternity: { personal: 0, company: 0.008 },
        minBase: 3000,
        maxBase: 25000
      }
    };

    return rates[region] || rates.default;
  },

  /**
   * 计算各项保险费用
   */
  calculateInsuranceItems(base, rates, fundRate) {
    return [
      {
        name: '养老保险',
        personalRate: rates.pension.personal,
        companyRate: rates.pension.company,
        personal: base * rates.pension.personal,
        company: base * rates.pension.company
      },
      {
        name: '医疗保险',
        personalRate: rates.medical.personal,
        companyRate: rates.medical.company,
        personal: base * rates.medical.personal,
        company: base * rates.medical.company
      },
      {
        name: '失业保险',
        personalRate: rates.unemployment.personal,
        companyRate: rates.unemployment.company,
        personal: base * rates.unemployment.personal,
        company: base * rates.unemployment.company
      },
      {
        name: '工伤保险',
        personalRate: rates.workInjury.personal,
        companyRate: rates.workInjury.company,
        personal: base * rates.workInjury.personal,
        company: base * rates.workInjury.company
      },
      {
        name: '生育保险',
        personalRate: rates.maternity.personal,
        companyRate: rates.maternity.company,
        personal: base * rates.maternity.personal,
        company: base * rates.maternity.company
      },
      {
        name: '住房公积金',
        personalRate: fundRate,
        companyRate: fundRate,
        personal: base * fundRate,
        company: base * fundRate
      }
    ];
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
      hangzhou: '杭州',
      default: '默认'
    };
    return names[region] || '默认';
  },

  /**
   * 计算完成事件
   */
  onCalculated(e) {
    const { result } = e.detail;
    console.log('五险一金计算完成:', result);
  },

  /**
   * 分享结果
   */
  onShare(e) {
    const { config, formData, result } = e.detail;
    
    return {
      title: `${config.name} - 个人缴费${result.main.value}元`,
      path: `/calculators/insurance/social-insurance/index`,
      imageUrl: '/images/share/social-insurance.png'
    };
  }
});
