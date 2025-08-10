// 退休金计算器页面
const CalculatorPension = require('../../services/calculator-pension');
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

  onLoad() {
    console.log('退休金计算器页面加载');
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
    console.log('退休年龄输入:', e.detail.value);
    this.setData({
      'formData.retirementAge': e.detail.value
    });
    console.log('设置后的formData.retirementAge:', this.data.formData.retirementAge);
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
    if (!formData.currentAge || (typeof formData.currentAge === 'string' && formData.currentAge.trim() === '')) {
      errors.push('请输入当前年龄');
    } else {
      const currentAge = parseInt(formData.currentAge);
      if (isNaN(currentAge)) {
        errors.push('当前年龄必须是数字');
      } else if (currentAge < 16) {
        errors.push('当前年龄不能小于16岁');
      } else if (currentAge > 65) {
        errors.push('当前年龄不能大于65岁');
      }
    }

    // 验证退休年龄
    if (!formData.retirementAge || (typeof formData.retirementAge === 'string' && formData.retirementAge.trim() === '') || 
        (typeof formData.retirementAge === 'number' && formData.retirementAge <= 0)) {
      errors.push('请输入退休年龄');
    } else {
      const retirementAge = parseInt(formData.retirementAge);
      if (isNaN(retirementAge)) {
        errors.push('退休年龄必须是数字');
      } else if (retirementAge < 50) {
        errors.push('退休年龄不能小于50岁');
      } else if (retirementAge > 70) {
        errors.push('退休年龄不能大于70岁');
      }
    }

    // 验证年龄关系
    const currentAge = parseInt(formData.currentAge);
    const retirementAge = parseInt(formData.retirementAge);
    if (currentAge && retirementAge && !isNaN(currentAge) && !isNaN(retirementAge)) {
      if (currentAge >= retirementAge) {
        errors.push('当前年龄必须小于退休年龄');
      } else if (retirementAge - currentAge < 1) {
        errors.push('退休年龄至少要比当前年龄大1岁');
      }
    }

    // 验证当前月薪
    if (!formData.currentSalary || (typeof formData.currentSalary === 'string' && formData.currentSalary.trim() === '')) {
      errors.push('请输入有效的当前月薪（大于0）');
    } else {
      const currentSalary = parseFloat(formData.currentSalary);
      if (isNaN(currentSalary) || currentSalary <= 0) {
        errors.push('请输入有效的当前月薪（大于0）');
      }
    }

    // 验证账户余额
    if (formData.accountBalance && (typeof formData.accountBalance === 'string' && formData.accountBalance.trim() !== '')) {
      const accountBalance = parseFloat(formData.accountBalance);
      if (isNaN(accountBalance) || accountBalance < 0) {
        errors.push('账户余额必须是大于等于0的数字');
      }
    }

    // 验证缴费年限
    if (formData.contributionYears && (typeof formData.contributionYears === 'string' && formData.contributionYears.trim() !== '')) {
      const contributionYears = parseInt(formData.contributionYears);
      if (isNaN(contributionYears) || contributionYears < 0) {
        errors.push('缴费年限必须是大于等于0的整数');
      } else if (contributionYears > 50) {
        errors.push('缴费年限不能超过50年');
      }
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
        // 显示所有错误信息，用换行分隔
        const errorMessage = validationErrors.join('\n');
        this.setData({
          error: errorMessage,
          result: null 
        });
        
        // 不再使用wx.showToast，直接显示错误信息
        return;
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
      
      // 检查是否有错误信息
      if (result && result.error) {
        this.setData({ 
          error: result.error,
          result: null 
        });
        return;
      }
      
      // 确保结果数据格式正确
      if (result && typeof result === 'object') {
        this.setData({ 
          result: result,
          error: null 
        });
      } else {
        this.setData({ 
          error: '计算服务返回的数据格式不正确',
          result: null 
        });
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
      
      // 不再使用wx.showToast，直接显示错误信息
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
        case 'prediction_results':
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
        case 'detail_explanation':
          helpContent = await configManager.getConfig('insurance/pension_calculation/detail_explanation_help.json');
          helpTitle = '退休金详情说明';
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

  // 清除错误信息
  onClearError() {
    this.setData({ error: null });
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
      },
      nominal_value: {
        sections: {
          overview: {
            title: '预测退休金（名义值）说明',
            content: '名义值是指未考虑通胀影响的退休金金额，即按照当前货币价值计算的退休金数额。',
            keyPoints: [
              '未考虑通胀影响',
              '按当前货币价值计算',
              '实际购买力会因通胀而降低'
            ]
          }
        }
      },
      real_value: {
        sections: {
          overview: {
            title: '实际购买力（现值）说明',
            content: '现值是指考虑通胀影响后的退休金实际购买力，相当于用今天的货币价值来衡量未来退休金的价值。',
            keyPoints: [
              '考虑了通胀影响',
              '以今天的货币价值衡量',
              '更能反映实际生活水平'
            ]
          }
        }
      },
      detail_explanation: {
        sections: {
          overview: {
            title: '退休金详情说明',
            content: '退休金详情展示了计算过程中的关键参数和组成部分，帮助您理解退休金的构成和计算逻辑。',
            keyPoints: [
              '基本信息：年龄、缴费年限等基础参数',
              '投资参数：影响个人账户增长的关键因素',
              '计算详情：退休金的具体组成和计算过程'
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
      prediction: '预测结果说明',
      nominal_value: '预测退休金（名义值）说明',
      real_value: '实际购买力（现值）说明',
      detail_explanation: '退休金详情说明'
    };

    return defaultTitles[type] || '帮助信息';
  }
});