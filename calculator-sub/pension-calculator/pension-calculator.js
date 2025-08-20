// 退休金计算器页面
const CalculatorPension = require('../services/calculator-pension');
const configManager = require('../../services/config-manager');

// 创建计算器实例
const calculatorPension = new CalculatorPension();

Page({
  data: {
    // 表单数据
    formData: {
      currentSalary: '',
      currentAge: '',
      retirementAge: 60,
      accountBalance: '',
      contributionYears: '',
      region: 'beijing',
      investmentReturn: 0.03,
      inflationRate: 0.03,
      salaryGrowthRate: 0.05,
      // 养老规划相关字段
      expectedRetirementIncome: '',
      calculationMode: 'pension', // 'pension' 或 'planning'
      // 显示用的格式化数据
      investmentReturnDisplay: '3.0',
      inflationRateDisplay: '3.0',
      salaryGrowthRateDisplay: '5.0'
    },
    
    // 地区选项
    regionOptions: [
      { id: 'beijing', name: '北京' },
      { id: 'shanghai', name: '上海' },
      { id: 'shenzhen', name: '深圳' },
      { id: 'guangzhou', name: '广州' },
      { id: 'hangzhou', name: '杭州' },
      { id: 'nanjing', name: '南京' },
      { id: 'suzhou', name: '苏州' },
      { id: 'wuhan', name: '武汉' },
      { id: 'chengdu', name: '成都' },
      { id: 'xian', name: '西安' },
      { id: 'others', name: '其他地区' }
    ],
    regionIndex: 0,
    
    // 计算结果
    result: null,
    
    // 界面状态
    loading: false,
    error: null,
    
    // 帮助弹窗
    showHelp: false,
    helpContent: '',
    helpTitle: '',
    
    // 详情弹窗
    showDetail: false
  },

  onLoad(options) {
    console.log('退休金计算器页面加载');
    
    // 检查是否是养老规划模式
    if (options && options.mode === 'planning') {
      this.setData({
        'formData.calculationMode': 'planning'
      });
      wx.setNavigationBarTitle({
        title: '退休金与养老规划计算器'
      });
    }
  },

  // 输入处理
  onCurrentSalaryInput(e) {
    this.setData({
      'formData.currentSalary': e.detail.value
    });
  },

  onCurrentAgeInput(e) {
    console.log('年龄输入:', e.detail.value);
    this.setData({
      'formData.currentAge': e.detail.value
    });
    console.log('设置后的formData.currentAge:', this.data.formData.currentAge);
  },

  onRetirementAgeInput(e) {
    this.setData({
      'formData.retirementAge': e.detail.value
    });
  },

  onAccountBalanceInput(e) {
    this.setData({
      'formData.accountBalance': e.detail.value
    });
  },

  onContributionYearsInput(e) {
    this.setData({
      'formData.contributionYears': e.detail.value
    });
  },

  onRegionChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      regionIndex: index,
      'formData.region': this.data.regionOptions[index].id
    });
  },

  onInvestmentReturnInput(e) {
    const value = parseFloat(e.detail.value) || 0;
    this.setData({
      'formData.investmentReturn': value,
      'formData.investmentReturnDisplay': (value * 100).toFixed(1)
    });
  },

  onInflationRateInput(e) {
    const value = parseFloat(e.detail.value) || 0;
    this.setData({
      'formData.inflationRate': value,
      'formData.inflationRateDisplay': (value * 100).toFixed(1)
    });
  },

  onSalaryGrowthRateInput(e) {
    const value = parseFloat(e.detail.value) || 0;
    this.setData({
      'formData.salaryGrowthRate': value,
      'formData.salaryGrowthRateDisplay': (value * 100).toFixed(1)
    });
  },

  // 验证输入参数
  validateInputs() {
    const { formData } = this.data;
    const errors = [];
    
    // 验证当前年龄
    const currentAge = parseInt(formData.currentAge);
    if (!formData.currentAge || formData.currentAge.trim() === '' || isNaN(currentAge) || currentAge < 16 || currentAge > 65) {
      errors.push('请输入有效的当前年龄（16-65岁）');
    }
    
    // 验证退休年龄
    const retirementAge = parseInt(formData.retirementAge);
    if (!retirementAge || retirementAge < 50 || retirementAge > 70) {
      errors.push('请输入有效的退休年龄（50-70岁）');
    }
    
    // 验证年龄关系
    if (currentAge && retirementAge && currentAge >= retirementAge) {
      errors.push('当前年龄不能大于或等于退休年龄');
    }
    
    // 验证当前月薪
    const currentSalary = parseFloat(formData.currentSalary);
    if (!formData.currentSalary || formData.currentSalary.trim() === '' || isNaN(currentSalary) || currentSalary <= 0) {
      errors.push('请输入有效的当前月薪（大于0的数字）');
    }
    
    return errors;
  },

  // 计算退休金
  async onCalculate() {
    try {
      this.setData({ loading: true, error: null });
      
      // 验证输入数据
      const validationErrors = this.validateInputs();
      if (validationErrors.length > 0) {
        throw new Error(validationErrors[0]);
      }
      
      const currentAge = parseInt(this.data.formData.currentAge);
      const retirementAge = parseInt(this.data.formData.retirementAge);
      
      console.log('输入的年龄数据:', {
        currentAge: this.data.formData.currentAge,
        retirementAge: this.data.formData.retirementAge,
        parsedCurrentAge: currentAge,
        parsedRetirementAge: retirementAge
      });
      
      const result = await calculatorPension.calculatePension({
        currentSalary: parseFloat(this.data.formData.currentSalary) || 0,
        currentAge: currentAge || 0,
        retirementAge: retirementAge || 60,
        accountBalance: parseFloat(this.data.formData.accountBalance) || 0,
        contributionYears: parseInt(this.data.formData.contributionYears) || 0,
        region: this.data.formData.region,
        investmentReturn: this.data.formData.investmentReturn,
        inflationRate: this.data.formData.inflationRate,
        salaryGrowthRate: this.data.formData.salaryGrowthRate
      });
      
      console.log('计算结果:', result);
      
      // 确保结果数据格式正确
      if (result && typeof result === 'object') {
        this.setData({ 
          result: result,
          error: null 
        });
      } else {
        throw new Error('计算服务返回的数据格式不正确');
      }
    } catch (error) {
      console.error('计算失败:', error);
      
      // 提供更详细的错误信息
      let errorMessage = '计算失败，请检查输入参数';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.toString().includes('network')) {
        errorMessage = '网络连接失败，请检查网络后重试';
      } else if (error.toString().includes('timeout')) {
        errorMessage = '计算超时，请稍后重试';
      }
      
      this.setData({ 
        error: errorMessage,
        result: null 
      });
      
      // 显示错误提示
      wx.showToast({
        title: errorMessage,
        icon: 'none',
        duration: 3000
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 显示详情
  onShowDetail() {
    this.setData({ showDetail: true });
  },
  
  // 隐藏详情
  onHideDetail() {
    this.setData({ showDetail: false });
  },
  
  // 显示帮助文档
  async onShowHelp(e) {
    const type = e.currentTarget.dataset.type;
    try {
      let helpContent = '';
      let helpTitle = '';
      
      switch(type) {
        case 'region':
          helpContent = await configManager.getConfig('insurance/pension_calculation/region_help.json');
          helpTitle = '地区选择帮助';
          break;
        case 'salary':
          helpContent = await configManager.getConfig('insurance/pension_calculation/salary_impact_help.json');
          helpTitle = '工资信息影响说明';
          break;
        case 'investment':
          helpContent = await configManager.getConfig('insurance/pension_calculation/investment_return_help.json');
          helpTitle = '投资回报率说明';
          break;
        case 'prediction':
          helpContent = await configManager.getConfig('insurance/pension_calculation/prediction_results_help.json');
          helpTitle = '预测结果说明';
          break;
        case 'nominal_value':
          helpContent = await configManager.getConfig('insurance/pension_calculation/nominal_value_help.json');
          helpTitle = '预测退休金（名义值）说明';
          break;
        case 'real_value':
          helpContent = await configManager.getConfig('insurance/pension_calculation/real_value_help.json');
          helpTitle = '实际购买力（现值）说明';
          break;
        default:
          helpContent = { sections: { overview: { content: '暂无帮助信息' } } };
          helpTitle = '帮助信息';
      }
      
      // 处理帮助内容的章节键，以便在WXML中使用
      const helpSectionKeys = helpContent && helpContent.sections ? 
        Object.keys(helpContent.sections) : [];
      
      this.setData({
        showHelp: true,
        helpContent: helpContent,
        helpTitle: helpTitle,
        helpSectionKeys: helpSectionKeys
      });
    } catch (error) {
      console.error('加载帮助文档失败:', error);
      
      // 提供默认帮助内容
      const defaultHelpContent = this.getDefaultHelpContent(type);
      const defaultHelpTitle = this.getDefaultHelpTitle(type);
      
      this.setData({
        showHelp: true,
        helpContent: defaultHelpContent,
        helpTitle: defaultHelpTitle,
        helpSectionKeys: Object.keys(defaultHelpContent.sections || {})
      });
      
      wx.showToast({
        title: '使用默认帮助信息',
        icon: 'none'
      });
    }
  },
  
  // 隐藏帮助
  onHideHelp() {
    this.setData({ showHelp: false });
  },
  
  // 获取默认帮助内容
  getDefaultHelpContent(type) {
    const defaultContents = {
      region: {
        sections: {
          overview: {
            title: '地区选择说明',
            content: '不同地区的社会平均工资、缴费基数等参数存在差异，会影响退休金计算结果。请选择您实际缴费或计划退休的地区。',
            keyPoints: [
              '地区影响社会平均工资水平',
              '不同地区缴费基数上下限不同',
              '应选择实际缴费地区'
            ]
          }
        }
      },
      salary: {
        sections: {
          overview: {
            title: '工资影响说明',
            content: '工资水平直接影响退休金计算。退休金由基础养老金和个人账户养老金组成，工资越高，退休金通常也越高。',
            keyPoints: [
              '工资影响基础养老金计算',
              '工资影响个人账户积累',
              '存在缴费基数上下限'
            ]
          }
        }
      },
      investment: {
        sections: {
          overview: {
            title: '投资回报率说明',
            content: '投资回报率影响个人账户资金的增长速度，通常建议使用3-6%的年化收益率进行预测。',
            keyPoints: [
              '影响个人账户余额增长',
              '建议使用保守估计',
              '可参考历史平均收益率'
            ]
          }
        }
      },
      prediction: {
        sections: {
          overview: {
            title: '预测结果说明',
            content: '预测结果基于当前政策和输入参数计算，实际退休金可能因政策调整而有所不同。',
            keyPoints: [
              '结果仅供参考',
              '政策可能调整',
              '建议定期更新预测'
            ]
          }
        }
      }
    };
    
    return defaultContents[type] || { 
      sections: { 
        overview: { 
          title: '帮助信息',
          content: '暂无详细帮助信息，请联系客服获取更多信息。',
          keyPoints: []
        } 
      } 
    };
  },
  
  // 获取默认帮助标题
  getDefaultHelpTitle(type) {
    const defaultTitles = {
      region: '地区选择帮助',
      salary: '工资信息影响说明',
      investment: '投资回报率说明',
      prediction: '预测结果说明'
    };
    
    return defaultTitles[type] || '帮助信息';
  }
});