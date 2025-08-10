const EnhancedTaxCalculator = require('../../services/calculator-tax-enhanced');

Component({
  data: {
    // 基本输入
    monthlyIncome: '',
    selectedRegion: 'default',
    selectedRegionName: '全国默认',
    
    // 地区选项
    regions: [],
    
    // 计算属性
    continuingEducationTypeIndex: 0,
    continuingEducationTypeText: '学历教育',
    continuingEducationAmount: '400元/月',
    housingRentCityTierIndex: 2,
    housingRentCityTierText: '其他城市',
    housingRentAmount: '800元/月',
    elderlySupportText: '独生子女2000元/月',
    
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
    
    // 格式化的计算结果
    formattedResult: {
      afterTaxIncome: '',
      tax: '',
      effectiveRate: '',
      monthlyIncome: '',
      basicDeduction: '',
      socialInsuranceTotal: '',
      additionalDeductionsTotal: '',
      taxableIncome: '',
      marginalRate: '',
      socialInsuranceDetails: [],
      additionalDeductionsSummary: []
    },
    
    // 年度计算
    showAnnualCalculation: false,
    annualIncomes: [''],
    annualResult: null,
    
    // 格式化的年度结果
    formattedAnnualResult: {
      totalIncome: '',
      totalTax: '',
      totalAfterTax: '',
      averageAfterTaxIncome: '',
      monthlyDetails: []
    },
    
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
        
        // 初始化计算属性
        this.updateComputedProperties();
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
        selectedRegionName: selectedRegion.name,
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
     * 隐藏地区选择器
     */
    hideRegionPicker() {
      this.setData({
        showRegionPicker: false
      });
    },

    /**
     * 选择地区
     */
    selectRegion(e) {
      const { code } = e.currentTarget.dataset;
      const selectedRegion = this.data.regions.find(r => r.code === code);
      
      if (selectedRegion) {
        this.setData({
          selectedRegion: selectedRegion.code,
          selectedRegionName: selectedRegion.name,
          showRegionPicker: false
        });
      }
    },

    /**
     * 更新计算属性
     */
    updateComputedProperties() {
      const { additionalDeductions } = this.data;
      
      // 继续教育相关属性
      const continuingEducation = additionalDeductions.continuingEducation;
      const continuingEducationTypeIndex = continuingEducation.type === 'academic' ? 0 : 1;
      const continuingEducationTypeText = continuingEducation.type === 'academic' ? '学历教育' : '职业资格';
      const continuingEducationAmount = continuingEducation.type === 'academic' ? '400元/月' : '3600元/年';
      
      // 住房租金相关属性
      const housingRent = additionalDeductions.housingRent;
      const housingRentCityTierIndex = housingRent.cityTier === 'tier1' ? 0 : housingRent.cityTier === 'tier2' ? 1 : 2;
      const housingRentCityTierText = housingRent.cityTier === 'tier1' ? '一线城市' : housingRent.cityTier === 'tier2' ? '二线城市' : '其他城市';
      const housingRentAmount = housingRent.cityTier === 'tier1' ? '1500元/月' : housingRent.cityTier === 'tier2' ? '1100元/月' : '800元/月';
      
      // 赡养老人相关属性
      const elderlySupport = additionalDeductions.elderlySupport;
      const elderlySupportText = elderlySupport.isOnlyChild ? '独生子女2000元/月' : '非独生子女分摊，每人不超过1000元/月';
      
      this.setData({
        continuingEducationTypeIndex,
        continuingEducationTypeText,
        continuingEducationAmount,
        housingRentCityTierIndex,
        housingRentCityTierText,
        housingRentAmount,
        elderlySupportText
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
      
      // 更新计算属性
      this.updateComputedProperties();
    },

    /**
     * 设置扣除项目参数
     */
    setDeductionParam(e) {
      const { type, param } = e.currentTarget.dataset;
      let value = e.detail.value;
      const key = `additionalDeductions.${type}.${param}`;
      
      // 处理特殊的值转换
      if (type === 'continuingEducation' && param === 'type') {
        value = value === 0 ? 'academic' : 'professional';
      } else if (type === 'housingRent' && param === 'cityTier') {
        value = value === 0 ? 'tier1' : value === 1 ? 'tier2' : 'tier3';
      } else if (type === 'elderlySupport' && param === 'isOnlyChild') {
        value = Boolean(value);
      }
      
      this.setData({
        [key]: param === 'count' || param === 'amount' || param === 'shareAmount' ? Number(value) : value
      });
      
      // 更新计算属性
      this.updateComputedProperties();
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
        
        // 格式化计算结果
        const formattedResult = this.formatCalculationResult(result);
        
        this.setData({
          calculationResult: result,
          formattedResult: formattedResult,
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
     * 格式化计算结果
     */
    formatCalculationResult(result) {
      const formatted = {
        afterTaxIncome: result.afterTaxIncome.toFixed(2),
        tax: result.tax.toFixed(2),
        effectiveRate: (result.effectiveRate * 100).toFixed(2),
        monthlyIncome: result.monthlyIncome.toFixed(2),
        basicDeduction: result.deductionDetails.basicDeduction.amount.toFixed(2),
        socialInsuranceTotal: result.socialInsurance.totalAmount.toFixed(2),
        additionalDeductionsTotal: result.additionalDeductions.totalMonthlyAmount.toFixed(2),
        taxableIncome: result.taxableIncome.toFixed(2),
        marginalRate: (result.marginalRate * 100).toFixed(0),
        socialInsuranceDetails: result.socialInsurance.details.map(item => ({
          ...item,
          rate: (item.rate * 100).toFixed(2),
          amount: item.amount.toFixed(2)
        })),
        additionalDeductionsSummary: result.additionalDeductions.summary.map(item => ({
          ...item,
          monthlyAmount: item.monthlyAmount.toFixed(2)
        }))
      };
      return formatted;
    },

    /**
     * 格式化年度结果
     */
    formatAnnualResult(result) {
      const formatted = {
        totalIncome: result.summary.totalIncome.toFixed(2),
        totalTax: result.summary.totalTax.toFixed(2),
        totalAfterTax: result.summary.totalAfterTax.toFixed(2),
        averageAfterTaxIncome: result.summary.averageAfterTaxIncome.toFixed(2),
        monthlyDetails: result.monthlyDetails.map((item, index) => ({
          ...item,
          monthName: `${index + 1}月`,
          monthlyIncome: item.monthlyIncome.toFixed(2),
          tax: item.tax.toFixed(2),
          afterTaxIncome: item.afterTaxIncome.toFixed(2),
          socialInsurance: {
            ...item.socialInsurance,
            totalAmount: item.socialInsurance.totalAmount.toFixed(2)
          }
        }))
      };
      return formatted;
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
        
        // 格式化年度结果
        const formattedAnnualResult = this.formatAnnualResult(result);
        
        this.setData({
          annualResult: result,
          formattedAnnualResult: formattedAnnualResult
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
        content: `收入: ${monthDetail.monthlyIncome.toFixed(2)}元\n五险一金: ${monthDetail.socialInsurance.totalAmount.toFixed(2)}元\n个税: ${monthDetail.tax.toFixed(2)}元\n税后: ${monthDetail.afterTaxIncome.toFixed(2)}元`,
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
        selectedRegionName: '全国默认',
        additionalDeductions: {
          childEducation: { enabled: false, count: 0 },
          continuingEducation: { enabled: false, type: 'academic' },
          seriousIllness: { enabled: false, amount: 0 },
          housingLoanInterest: { enabled: false },
          housingRent: { enabled: false, cityTier: 'tier3' },
          elderlySupport: { enabled: false, isOnlyChild: true, shareAmount: 0 }
        },
        calculationResult: null,
        formattedResult: {
          afterTaxIncome: '',
          tax: '',
          effectiveRate: '',
          monthlyIncome: '',
          basicDeduction: '',
          socialInsuranceTotal: '',
          additionalDeductionsTotal: '',
          taxableIncome: '',
          marginalRate: '',
          socialInsuranceDetails: [],
          additionalDeductionsSummary: []
        },
        annualResult: null,
        formattedAnnualResult: {
          totalIncome: '',
          totalTax: '',
          totalAfterTax: '',
          averageAfterTaxIncome: '',
          monthlyDetails: []
        },
        showDetails: false
      });
      
      // 更新计算属性
      this.updateComputedProperties();
    }
  }
});