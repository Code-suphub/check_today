const EnhancedTaxCalculator = require('../../services/calculator-tax-enhanced');

Component({
  data: {
    // 基本输入
    monthlyIncome: '',
    selectedRegion: 'default',
    
    // 地区选项
    regions: [],
    
    // 五险一金设置
    socialInsuranceSettings: {
      useRegionalRates: true,
      customRates: {
        pension: '',
        medical: '',
        unemployment: '',
        housingFund: '',
        supplementaryHousingFund: '',
        workInjury: '',
        maternity: ''
      },
      minBase: '',
      maxBase: '',
      includeWorkInjury: true,
      includeMaternity: true
    },
    
    // 专项附加扣除选择
    additionalDeductions: {
      childEducation: {
        enabled: false,
        count: 0
      },
      continuingEducation: {
        enabled: false,
        type: 'academic'
      },
      seriousIllness: {
        enabled: false,
        amount: 0
      },
      housingLoanInterest: {
        enabled: false
      },
      housingRent: {
        enabled: false,
        cityTier: 'tier3'
      },
      elderlySupport: {
        enabled: false,
        isOnlyChild: true,
        shareAmount: 0
      }
    },
    
    // 计算结果
    calculationResult: null,
    showDetails: false,
    
    // 年度计算
    showAnnualCalculation: false,
    annualIncomes: [''],
    annualResult: null,
    
    // UI状态
    activeTab: 'monthly', // monthly, annual
    showRegionPicker: false,
    showDeductionSettings: false
  },

  lifetimes: {
    attached() {
      this.initCalculator();
    }
  },

  methods: {
    /**
     * 初始化计算器
     */
    async initCalculator() {
      try {
        this.calculator = new EnhancedTaxCalculator();
        await this.calculator.initialize();
        
        // 加载地区选项
        const regionalRates = await this.calculator.loadRegionalRates();
        this.setData({
          regions: regionalRates.regions || []
        });
      } catch (error) {
        console.error('初始化计算器失败:', error);
        wx.showToast({
          title: '初始化失败',
          icon: 'error'
        });
      }
    },

    /**
     * 输入月收入
     */
    onIncomeInput(e) {
      this.setData({
        monthlyIncome: e.detail.value
      });
    },

    /**
     * 选择地区
     */
    onRegionChange(e) {
      const regionIndex = e.detail.value;
      const selectedRegion = this.data.regions[regionIndex];
      this.setData({
        selectedRegion: selectedRegion.code,
        showRegionPicker: false
      });
    },

    /**
     * 显示地区选择器
     */
    showRegionPicker() {
      this.setData({
        showRegionPicker: true
      });
    },

    /**
     * 切换专项附加扣除项目
     */
    toggleDeduction(e) {
      const { type } = e.currentTarget.dataset;
      const key = `additionalDeductions.${type}.enabled`;
      const currentValue = this.data.additionalDeductions[type].enabled;
      
      this.setData({
        [key]: !currentValue
      });
    },

    /**
     * 设置扣除项目参数
     */
    setDeductionParam(e) {
      const { type, param } = e.currentTarget.dataset;
      const value = e.detail.value;
      const key = `additionalDeductions.${type}.${param}`;
      
      this.setData({
        [key]: param === 'count' || param === 'amount' || param === 'shareAmount' ? Number(value) : value
      });
    },

    /**
     * 设置自定义五险一金费率
     */
    setCustomRate(e) {
      const { type } = e.currentTarget.dataset;
      const value = e.detail.value;
      const key = `socialInsuranceSettings.customRates.${type}`;
      
      this.setData({
        [key]: value
      });
    },

    /**
     * 切换使用地区费率
     */
    toggleRegionalRates() {
      this.setData({
        'socialInsuranceSettings.useRegionalRates': !this.data.socialInsuranceSettings.useRegionalRates
      });
    },

    /**
     * 计算月度个税
     */
    async calculateMonthlyTax() {
      if (!this.data.monthlyIncome) {
        wx.showToast({
          title: '请输入月收入',
          icon: 'error'
        });
        return;
      }

      try {
        const params = {
          monthlyIncome: Number(this.data.monthlyIncome),
          region: this.data.selectedRegion,
          socialInsuranceOptions: {
            minBase: this.data.socialInsuranceSettings.minBase ? Number(this.data.socialInsuranceSettings.minBase) : undefined,
            maxBase: this.data.socialInsuranceSettings.maxBase ? Number(this.data.socialInsuranceSettings.maxBase) : undefined,
            includeWorkInjury: this.data.socialInsuranceSettings.includeWorkInjury,
            includeMaternity: this.data.socialInsuranceSettings.includeMaternity
          },
          additionalDeductionSelections: this.data.additionalDeductions,
          customSocialInsuranceRates: this.data.socialInsuranceSettings.useRegionalRates ? {} : this.getCustomRates()
        };

        const result = await this.calculator.calculateDetailedMonthlyTax(params);
        
        this.setData({
          calculationResult: result,
          showDetails: false
        });

      } catch (error) {
        console.error('计算失败:', error);
        wx.showToast({
          title: '计算失败',
          icon: 'error'
        });
      }
    },

    /**
     * 获取自定义费率
     */
    getCustomRates() {
      const rates = {};
      const customRates = this.data.socialInsuranceSettings.customRates;
      
      Object.keys(customRates).forEach(key => {
        if (customRates[key]) {
          rates[key] = Number(customRates[key]) / 100; // 转换为小数
        }
      });
      
      return rates;
    },

    /**
     * 显示详情
     */
    toggleDetails() {
      this.setData({
        showDetails: !this.data.showDetails
      });
    },

    /**
     * 切换到年度计算
     */
    switchToAnnual() {
      this.setData({
        activeTab: 'annual',
        annualIncomes: Array(12).fill(this.data.monthlyIncome || '')
      });
    },

    /**
     * 切换到月度计算
     */
    switchToMonthly() {
      this.setData({
        activeTab: 'monthly'
      });
    },

    /**
     * 设置年度收入
     */
    setAnnualIncome(e) {
      const { month } = e.currentTarget.dataset;
      const value = e.detail.value;
      const annualIncomes = [...this.data.annualIncomes];
      annualIncomes[month] = value;
      
      this.setData({
        annualIncomes
      });
    },

    /**
     * 使用相同收入填充全年
     */
    fillSameIncome() {
      const firstIncome = this.data.annualIncomes[0] || this.data.monthlyIncome || '';
      this.setData({
        annualIncomes: Array(12).fill(firstIncome)
      });
    },

    /**
     * 计算年度税后收入
     */
    async calculateAnnualTax() {
      const incomes = this.data.annualIncomes.filter(income => income && Number(income) > 0);
      
      if (incomes.length === 0) {
        wx.showToast({
          title: '请输入年度收入',
          icon: 'error'
        });
        return;
      }

      try {
        const params = {
          monthlyIncomes: this.data.annualIncomes.map(income => Number(income) || 0),
          region: this.data.selectedRegion,
          socialInsuranceOptions: {
            minBase: this.data.socialInsuranceSettings.minBase ? Number(this.data.socialInsuranceSettings.minBase) : undefined,
            maxBase: this.data.socialInsuranceSettings.maxBase ? Number(this.data.socialInsuranceSettings.maxBase) : undefined,
            includeWorkInjury: this.data.socialInsuranceSettings.includeWorkInjury,
            includeMaternity: this.data.socialInsuranceSettings.includeMaternity
          },
          additionalDeductionSelections: this.data.additionalDeductions,
          customSocialInsuranceRates: this.data.socialInsuranceSettings.useRegionalRates ? {} : this.getCustomRates()
        };

        const result = await this.calculator.calculateAnnualAfterTaxIncome(params);
        
        this.setData({
          annualResult: result
        });

      } catch (error) {
        console.error('年度计算失败:', error);
        wx.showToast({
          title: '计算失败',
          icon: 'error'
        });
      }
    },

    /**
     * 显示月度详情
     */
    showMonthDetail(e) {
      const { month } = e.currentTarget.dataset;
      const monthDetail = this.data.annualResult.monthlyDetails[month];
      
      // 可以弹出详情页面或导航到详情页
      wx.showModal({
        title: `${month + 1}月详情`,
        content: `收入: ${monthDetail.monthlyIncome}元\n五险一金: ${monthDetail.socialInsurance.totalAmount.toFixed(2)}元\n个税: ${monthDetail.tax.toFixed(2)}元\n税后: ${monthDetail.afterTaxIncome.toFixed(2)}元`,
        showCancel: false
      });
    },

    /**
     * 重置计算器
     */
    reset() {
      this.setData({
        monthlyIncome: '',
        selectedRegion: 'default',
        additionalDeductions: {
          childEducation: { enabled: false, count: 0 },
          continuingEducation: { enabled: false, type: 'academic' },
          seriousIllness: { enabled: false, amount: 0 },
          housingLoanInterest: { enabled: false },
          housingRent: { enabled: false, cityTier: 'tier3' },
          elderlySupport: { enabled: false, isOnlyChild: true, shareAmount: 0 }
        },
        calculationResult: null,
        annualResult: null,
        showDetails: false
      });
    }
  }
});