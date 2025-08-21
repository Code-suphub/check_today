/**
 * 智能个税计算器
 * 功能完整的个人所得税计算应用
 */

Page({
  data: {
    loading: true,
    activeTab: 0, // 当前激活的标签页
    showConfigModal: false, // 配置弹窗显示状态

    // 月度计算表单
    monthlyForm: {
      salary: '',
      deductions: {
        childEducation: 0,
        continuingEducation: 0,
        housingLoan: 0,
        housingRent: 0,
        elderlySupport: 0,
        seriousIllness: 0
      }
    },

    // 年度计算表单
    yearlyForm: {
      salary: '',
      deductions: {
        childEducation: 0,
        continuingEducation: 0,
        housingLoan: 0,
        housingRent: 0,
        elderlySupport: 0,
        seriousIllness: 0
      },
      bonuses: [], // 年终奖列表
      extraIncomes: [] // 其他额外收入列表
    },

    // 高级配置
    advancedConfig: {
      selectedCity: 'default', // 选择的城市
      useRegionalRates: false, // 是否启用地区税率选择
      hasSupplementaryFund: false, // 是否有补充公积金
      supplementaryFundRates: { // 补充公积金比例
        company: 0,
        personal: 0
      },
      useCustomRates: false, // 是否使用自定义税率
      useSpecialDeductions: false, // 是否启用专项附加扣除
      customRates: {
        pension: { company: 16, personal: 8 },
        medical: { company: 9, personal: 2 },
        unemployment: { company: 0.7, personal: 0.3 },
        injury: { company: 0.5, personal: 0 },
        maternity: { company: 0.8, personal: 0 },
        housingFund: { company: 7, personal: 7 }
      },
      // 专项附加扣除配置
      deductions: {
        childEducation: 0,
        continuingEducation: 0,
        housingLoan: 0,
        housingRent: 0,
        elderlySupport: 0,
        seriousIllness: 0
      }
    },

    // 城市选项
    cityOptions: [
      { value: 'default', label: '默认' },
      { value: 'shanghai', label: '上海' },
      { value: 'beijing', label: '北京' },
      { value: 'guangzhou', label: '广州' },
      { value: 'shenzhen', label: '深圳' }
    ],

    // 月度计算结果
    monthlyResult: {
      calculated: false,
      grossSalary: 0,
      netSalary: 0,
      totalTax: 0,
      companyTotal: 0,
      personalTotal: 0,
      showDetails: false,
      details: {
        pension: { company: 0, personal: 0 },
        medical: { company: 0, personal: 0 },
        unemployment: { company: 0, personal: 0 },
        injury: { company: 0, personal: 0 },
        maternity: { company: 0, personal: 0 },
        housingFund: { company: 0, personal: 0 },
        supplementaryFund: { company: 0, personal: 0 },
        incomeTax: 0,
        specialDeductions: 0
      }
    },

    // 年度计算结果
    yearlyResult: {
      calculated: false,
      grossSalary: 0,
      netSalary: 0,
      totalTax: 0,
      companyTotal: 0,
      personalTotal: 0,
      showDetails: false,
      monthlyDetails: [],
      yearlyDetails: {
        pension: { company: 0, personal: 0 },
        medical: { company: 0, personal: 0 },
        unemployment: { company: 0, personal: 0 },
        injury: { company: 0, personal: 0 },
        maternity: { company: 0, personal: 0 },
        housingFund: { company: 0, personal: 0 },
        supplementaryFund: { company: 0, personal: 0 },
        incomeTax: 0,
        specialDeductions: 0
      }
    },

    // 税率配置
    taxConfig: null,

    // 当前城市文本
    currentCityText: '默认',

    // UI收缩状态
    showBonusDetails: false,
    showExtraIncomeDetails: false
  },

  async onLoad(options) {
    console.log('智能个税计算器加载');

    try {
      this.setData({ 
        activeTab: 0,
        loading: true,
        fixedHeaderMonth: null // 固定头部的月份
      });
      
      await this.initializeApp();
    } catch (error) {
      console.error('应用初始化失败:', error);
      wx.showToast({
        title: '初始化失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 页面滚动监听
  onPageScroll(e) {
    // 添加频率控制，避免过于频繁的调用
    if (!this.scrollCheckTimer) {
      this.scrollCheckTimer = setTimeout(() => {
        this.handleStickyHeader(e.scrollTop);
        this.scrollCheckTimer = null;
      }, 16); // 约60fps的频率
    }
  },

  // 处理粘性头部显示
  handleStickyHeader(scrollTop) {
    // 只有在年度计算结果页面且有展开的月份详情时才处理
    if (this.data.activeTab !== 1 || !this.data.yearlyResult.calculated) {
      return;
    }

    // 详细调试：检查所有月份的showDetails状态
    const allMonthsStatus = this.data.yearlyResult.monthlyDetails?.map(month => ({
      month: month.month,
      showDetails: month.showDetails
    })) || [];
    
    console.log('📊 所有月份状态:', JSON.stringify(allMonthsStatus));

    // 找到当前展开的月份
    const expandedMonth = this.data.yearlyResult.monthlyDetails?.find(month => month.showDetails);
    
    if (!expandedMonth) {
      // 没有展开的月份，隐藏固定头部
      if (this.data.fixedHeaderMonth) {
        console.log('❌ 没有展开月份，隐藏固定头部');
        this.setData({
          fixedHeaderMonth: null,
          hasFixedHeader: false
        });
      }
      return;
    }

    console.log(`✅ 检测到展开的月份: ${expandedMonth.month}月, 当前滚动距离: ${scrollTop}px`);
    
    // 只检测当前展开的月份，不使用任何备用方法
    this.checkMonthHeaderPosition(expandedMonth.month, scrollTop);
  },

  // 精确检测月份头部位置 (v2.0 - 新版本)
  checkMonthHeaderPosition(month, scrollTop) {
    console.log(`🔥 [v2.0] 开始检测月份${month}的位置... 滚动距离: ${scrollTop}px`);
    
    // 避免频繁查询，添加节流
    if (this.positionCheckTimer) {
      clearTimeout(this.positionCheckTimer);
    }
    
    this.positionCheckTimer = setTimeout(() => {
      const query = wx.createSelectorQuery().in(this);
      
      // 🔥 新方法：先获取所有month-header元素
      query.selectAll('.month-header').boundingClientRect((rectList) => {
        console.log(`🔍 [v2.0] 查找所有month-header，共找到${rectList ? rectList.length : 0}个`);
        
        if (rectList && rectList.length >= month) {
          // 使用数组索引（month-1）来获取对应月份的位置
          const targetRect = rectList[month - 1];
          console.log(`✅ [v2.0] 通过索引[${month-1}]找到月份${month}头部，位置: top=${targetRect.top}px`);
          
          this.processStickyHeaderLogic(month, targetRect, scrollTop);
        } else {
          console.log(`❌ [v2.0] 无法找到月份${month}的头部元素`);
          console.log(`- 总共找到 ${rectList ? rectList.length : 0} 个month-header`);
          console.log(`- 需要索引 ${month-1} (月份${month})`);
          
          // 🔥 备用方法：获取所有month-item元素
          query.selectAll('.month-item').boundingClientRect((monthItems) => {
            console.log(`🔄 [v2.0] 备用方法：查找month-item，共找到${monthItems ? monthItems.length : 0}个`);
            
            if (monthItems && monthItems.length >= month) {
              const itemRect = monthItems[month - 1];
              console.log(`✅ [v2.0] 备用方法成功：月份${month}的item位置: top=${itemRect.top}px`);
              this.processStickyHeaderLogic(month, itemRect, scrollTop);
            } else {
              console.log(`❌ [v2.0] 所有方法都失败！请检查DOM结构`);
            }
          }).exec();
        }
      }).exec();
    }, 100); // 增加节流时间，减少抖动
  },

  // 处理固定头部逻辑（从checkMonthHeaderPosition中提取出来）
  processStickyHeaderLogic(month, rect, scrollTop) {
    const shouldShowFixed = rect.top <= 50; // 增加触发距离，减少抖动
    
    console.log(`🔍 精确检测结果:
      - 目标月份: ${month}月
      - 头部位置: top=${rect.top}px
      - 应该固定: ${shouldShowFixed}
      - 当前固定月份: ${this.data.fixedHeaderMonth}
      - 当前滚动距离: ${scrollTop}px`);
    
    // 再次确认这是当前展开的月份
    const currentExpandedMonth = this.data.yearlyResult.monthlyDetails?.find(m => m.showDetails);
    if (!currentExpandedMonth) {
      console.log(`⚠️ 没有找到展开的月份，中止检测`);
      return;
    }
    
    if (currentExpandedMonth.month !== month) {
      console.log(`⚠️ 月份${month}不是当前展开的月份(${currentExpandedMonth.month})，中止检测`);
      return;
    }
    
    if (shouldShowFixed && this.data.fixedHeaderMonth !== month) {
      console.log(`✅ 触发显示${month}月固定头部`);
      this.setData({
        fixedHeaderMonth: month,
        hasFixedHeader: true
      });
    } else if (!shouldShowFixed && this.data.fixedHeaderMonth === month) {
      console.log(`❌ 触发隐藏${month}月固定头部`);
      this.setData({
        fixedHeaderMonth: null,
        hasFixedHeader: false
      });
    } else {
      console.log(`⏸️ 状态无需改变 - shouldShowFixed=${shouldShowFixed}, fixedHeaderMonth=${this.data.fixedHeaderMonth}`);
    }
  },

  // 手动测试固定头部（用于调试）
  testStickyHeaderManually() {
    console.log('🧪 手动测试固定头部被点击');
    
    // 详细检查当前状态
    const allMonths = this.data.yearlyResult.monthlyDetails || [];
    const expandedMonths = allMonths.filter(month => month.showDetails);
    
    console.log(`🔍 当前状态检查:`);
    console.log(`- 总月份数: ${allMonths.length}`);
    console.log(`- 展开的月份数: ${expandedMonths.length}`);
    console.log(`- 展开的月份: ${expandedMonths.map(m => m.month + '月').join(', ')}`);
    console.log(`- 当前固定月份: ${this.data.fixedHeaderMonth || '无'}`);
    console.log(`- 当前activeTab: ${this.data.activeTab}`);
    console.log(`- yearlyResult.calculated: ${this.data.yearlyResult.calculated}`);
    
    // 找到第一个展开的月份
    const expandedMonth = expandedMonths[0];
    
    if (expandedMonth) {
      const currentFixed = this.data.fixedHeaderMonth;
      const newState = currentFixed === expandedMonth.month ? null : expandedMonth.month;
      
      console.log(`✅ 执行手动切换: ${currentFixed || '无'} → ${newState || '无'}`);
      
      this.setData({
        fixedHeaderMonth: newState,
        hasFixedHeader: !!newState
      });
      
      wx.showToast({
        title: newState ? `手动固定${newState}月头部` : '手动取消固定头部',
        icon: 'success'
      });
    } else {
      console.log('❌ 没有找到展开的月份');
      wx.showToast({
        title: '请先展开一个月份的详情',
        icon: 'none'
      });
    }
  },

  async initializeApp() {
    console.log('开始初始化个税计算器...');
    
    // 加载税率配置
    await this.loadTaxConfig();
    console.log('税率配置加载完成');
    
    // 初始化年度数据结构（仅结构，不覆盖用户数据）
    this.initYearlyDataStructure();
    console.log('年度数据结构初始化完成');
    
    // 加载用户数据（会保留年终奖和额外收入）
    await this.loadUserData();
    console.log('用户数据加载完成');

    // 更新当前城市文本
    this.updateCityText();
  },

  // 标签页切换
  switchTab(e) {
    const { index } = e.currentTarget.dataset;
    const tabIndex = parseInt(index);
    
    console.log('切换到标签页:', tabIndex);
    
    this.setData({ 
      activeTab: tabIndex 
    });
  },

  // 加载税率配置
  async loadTaxConfig() {
    try {
      const taxConfig = {
        cities: {
          default: {
            name: "默认地区",
            socialInsurance: {
              pension: { company: 16, personal: 8 },
              medical: { company: 9, personal: 2 },
              unemployment: { company: 0.7, personal: 0.3 },
              injury: { company: 0.5, personal: 0 },
              maternity: { company: 0.8, personal: 0 },
              housingFund: { company: 7, personal: 7 }
            },
            limits: {
              socialBase: { min: 3000, max: 25000 },
              housingFundBase: { min: 2320, max: 25000 }
            }
          },
          shanghai: {
            name: "上海",
            socialInsurance: {
              pension: { company: 16, personal: 8 },
              medical: { company: 9.5, personal: 2 },
              unemployment: { company: 0.5, personal: 0.5 },
              injury: { company: 0.26, personal: 0 },
              maternity: { company: 1, personal: 0 },
              housingFund: { company: 7, personal: 7 }
            },
            limits: {
              socialBase: { min: 6520, max: 34188 },
              housingFundBase: { min: 2590, max: 34188 }
            }
          },
          beijing: {
            name: "北京",
            socialInsurance: {
              pension: { company: 16, personal: 8 },
              medical: { company: 9.8, personal: 2 },
              unemployment: { company: 0.8, personal: 0.2 },
              injury: { company: 0.4, personal: 0 },
              maternity: { company: 0.8, personal: 0 },
              housingFund: { company: 12, personal: 12 }
            },
            limits: {
              socialBase: { min: 5869, max: 31884 },
              housingFundBase: { min: 2320, max: 31884 }
            }
          },
          guangzhou: {
            name: "广州",
            socialInsurance: {
              pension: { company: 14, personal: 8 },
              medical: { company: 5.2, personal: 2 },
              unemployment: { company: 0.8, personal: 0.2 },
              injury: { company: 0.2, personal: 0 },
              maternity: { company: 0.85, personal: 0 },
              housingFund: { company: 5, personal: 5 }
            },
            limits: {
              socialBase: { min: 2300, max: 33786 },
              housingFundBase: { min: 1895, max: 33786 }
            }
          },
          shenzhen: {
            name: "深圳",
            socialInsurance: {
              pension: { company: 13, personal: 8 },
              medical: { company: 4.2, personal: 2 },
              unemployment: { company: 0.7, personal: 0.3 },
              injury: { company: 0.17, personal: 0 },
              maternity: { company: 0.45, personal: 0 },
              housingFund: { company: 5, personal: 5 }
            },
            limits: {
              socialBase: { min: 2360, max: 34860 },
              housingFundBase: { min: 2360, max: 34860 }
            }
          }
        },
        incomeTax: {
          monthlyBrackets: [
            { min: 0, max: 3000, rate: 3, deduction: 0 },
            { min: 3000, max: 12000, rate: 10, deduction: 210 },
            { min: 12000, max: 25000, rate: 20, deduction: 1410 },
            { min: 25000, max: 35000, rate: 25, deduction: 2660 },
            { min: 35000, max: 55000, rate: 30, deduction: 4410 },
            { min: 55000, max: 80000, rate: 35, deduction: 7160 },
            { min: 80000, max: Infinity, rate: 45, deduction: 15160 }
          ],
          yearlyBrackets: [
            { min: 0, max: 36000, rate: 3, deduction: 0 },
            { min: 36000, max: 144000, rate: 10, deduction: 2520 },
            { min: 144000, max: 300000, rate: 20, deduction: 16920 },
            { min: 300000, max: 420000, rate: 25, deduction: 31920 },
            { min: 420000, max: 660000, rate: 30, deduction: 52920 },
            { min: 660000, max: 960000, rate: 35, deduction: 85920 },
            { min: 960000, max: Infinity, rate: 45, deduction: 181920 }
          ]
        },
        constants: {
          basicDeduction: 5000
        }
      };
      
      this.setData({ taxConfig });
    } catch (error) {
      console.error('加载税率配置失败:', error);
    }
  },

  // 加载用户数据
  async loadUserData() {
    try {
      const monthlyForm = wx.getStorageSync('monthlyForm') || this.data.monthlyForm;
      const storedYearlyForm = wx.getStorageSync('yearlyForm') || {};
      const advancedConfig = wx.getStorageSync('advancedConfig') || this.data.advancedConfig;
      
      // 确保yearlyForm数据结构完整，合并默认值
      const yearlyForm = {
        ...this.data.yearlyForm,
        ...storedYearlyForm,
        // 确保数组字段存在
        bonuses: storedYearlyForm.bonuses || [],
        extraIncomes: storedYearlyForm.extraIncomes || [],
        // 确保deductions对象完整
        deductions: {
          ...this.data.yearlyForm.deductions,
          ...(storedYearlyForm.deductions || {})
        }
      };
      
      this.setData({ 
        monthlyForm,
        yearlyForm,
        advancedConfig
      });
      

    } catch (error) {
      console.error('加载用户数据失败:', error);
    }
  },

  // 保存用户数据
  saveUserData() {
    try {
      wx.setStorageSync('monthlyForm', this.data.monthlyForm);
      wx.setStorageSync('yearlyForm', this.data.yearlyForm);
      wx.setStorageSync('advancedConfig', this.data.advancedConfig);
    } catch (error) {
      console.error('保存用户数据失败:', error);
    }
  },

  // 初始化年度数据结构（不覆盖用户数据）
  initYearlyDataStructure() {
    // 只初始化结果数据结构，保留用户的年终奖和额外收入
    if (!this.data.yearlyResult.monthlyDetails || this.data.yearlyResult.monthlyDetails.length === 0) {
      const monthlyDetails = [];
      for (let i = 0; i < 12; i++) {
        monthlyDetails.push({
          month: i + 1,
          grossSalary: 0,
          netSalary: 0,
          totalTax: 0,
          companyTotal: 0,
          personalTotal: 0,
          showDetails: false,
          showInsuranceDetails: false, // 新增：五险一金详情展开状态
          cumulativeIncome: 0,
          cumulativeTax: 0,
          cumulativeAfterTax: 0, // 新增：累计税后收入
          cumulativeCompany: 0,
          cumulativePersonal: 0,
          details: {
            pension: { company: 0, personal: 0 },
            medical: { company: 0, personal: 0 },
            unemployment: { company: 0, personal: 0 },
            injury: { company: 0, personal: 0 },
            maternity: { company: 0, personal: 0 },
            housingFund: { company: 0, personal: 0 },
            supplementaryFund: { company: 0, personal: 0 },
            incomeTax: 0,
            specialDeductions: 0
          }
        });
      }
      
      this.setData({
        'yearlyResult.monthlyDetails': monthlyDetails
      });
    }
  },

  // 更新城市文本
  updateCityText() {
    const cityOption = this.data.cityOptions.find(option => option.value === this.data.advancedConfig.selectedCity);
    this.setData({
      currentCityText: cityOption ? cityOption.label : '默认'
    });
  },

  // === 月度计算相关 ===

  // 月度表单输入
  onMonthlyInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`monthlyForm.${field}`]: value
    });
    
    this.saveUserData();
  },

  // 专项附加扣除配置输入
  onDeductionConfigInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`advancedConfig.deductions.${field}`]: parseFloat(value) || 0
    });
    
    this.saveUserData();
  },

  // 开关切换事件
  onSwitchToggle(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`advancedConfig.${field}`]: value
    });

    // 如果关闭了地区选择，重置为默认
    if (field === 'useRegionalRates' && !value) {
      this.setData({
        'advancedConfig.selectedCity': 'default'
      });
    }

    // 如果关闭了专项附加扣除，清零所有扣除
    if (field === 'useSpecialDeductions' && !value) {
      this.setData({
        'advancedConfig.deductions': {
          childEducation: 0,
          continuingEducation: 0,
          housingLoan: 0,
          housingRent: 0,
          elderlySupport: 0,
          seriousIllness: 0
        }
      });
    }
    
    this.saveUserData();
  },

  // 显示专项附加扣除帮助
  showDeductionHelp(e) {
    const { type } = e.currentTarget.dataset;
    const helpInfo = this.getDeductionHelpInfo(type);
    
    wx.showModal({
      title: helpInfo.title,
      content: helpInfo.content,
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  // 获取专项附加扣除帮助信息
  getDeductionHelpInfo(type) {
    const helpData = {
      childEducation: {
        title: '子女教育专项附加扣除',
        content: '适用条件：有子女接受全日制学历教育（学前教育至博士研究生）。\n\n扣除标准：每个子女每月1000元。\n\n扣除方式：父母可选择一方按100%扣除，或双方各按50%扣除。'
      },
      continuingEducation: {
        title: '继续教育专项附加扣除',
        content: '适用条件：在职人员接受学历(学位)继续教育或技能人员、专业技术人员职业资格继续教育。\n\n扣除标准：学历教育每月400元（最长48个月），职业资格教育每年3600元。'
      },
      housingLoan: {
        title: '住房贷款利息专项附加扣除',
        content: '适用条件：本人或配偶使用商业银行或住房公积金个人住房贷款为本人或配偶购买中国境内住房。\n\n扣除标准：每月1000元。\n\n扣除期限：最长不超过240个月。'
      },
      housingRent: {
        title: '住房租金专项附加扣除',
        content: '适用条件：在主要工作城市租房且本人及配偶在该市无自有住房。\n\n扣除标准：\n• 直辖市、省会城市、计划单列市等：1500元/月\n• 市辖区户籍人口超过100万的城市：1100元/月\n• 其他城市：800元/月'
      },
      elderlySupport: {
        title: '赡养老人专项附加扣除',
        content: '适用条件：赡养年满60岁的父母或其他法定赡养人。\n\n扣除标准：\n• 独生子女：每月2000元\n• 非独生子女：与兄弟姐妹分摊，每人最高1000元/月\n\n注意：被赡养人需年满60岁。'
      },
      seriousIllness: {
        title: '大病医疗专项附加扣除',
        content: '适用条件：本人或配偶、未成年子女发生的医药费用支出。\n\n扣除标准：年度内个人负担超过15000元的部分，在80000元限额内据实扣除。\n\n扣除时间：只能在次年汇算清缴时扣除。'
      }
    };
    
    return helpData[type] || { title: '帮助信息', content: '暂无相关帮助信息' };
  },

  // 显示地区税率帮助
  showRegionalHelp(e) {
    const { type } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '地区税率说明',
      content: '不同地区的社保和公积金缴费比例及上限不同：\n\n• 默认：通用税率，适用于大部分地区\n• 上海：社保基数6520-34188元，公积金基数2590-34188元\n• 北京：社保基数5869-31884元，公积金基数2320-31884元\n• 广州：社保基数2300-22941元，公积金基数1550-26892元\n• 深圳：社保基数2320-25044元，公积金基数2360-31014元\n\n注意：当工资超过缴费基数上限时，将按上限计算缴费。',
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  // 计算月度个税
  calculateMonthly() {
    const { salary } = this.data.monthlyForm;
    // 根据开关状态决定是否使用专项附加扣除
    const deductions = this.data.advancedConfig?.useSpecialDeductions ? 
      (this.data.advancedConfig?.deductions || {}) : 
      {
        childEducation: 0,
        continuingEducation: 0,
        housingLoan: 0,
        housingRent: 0,
        elderlySupport: 0,
        seriousIllness: 0
      };
    
    if (!salary || salary <= 0) {
      wx.showToast({
        title: '请输入有效的月薪',
        icon: 'none'
      });
      return;
    }

    const result = this.performMonthlyCalculation(parseFloat(salary), deductions);
    
    this.setData({
      monthlyResult: {
        ...result,
        calculated: true,
        showDetails: false
      }
    });

    wx.showToast({
      title: '计算完成',
      icon: 'success'
    });
  },

  // 执行月度计算
  performMonthlyCalculation(salary, deductions) {
    // 获取税率配置
    let rates, limits;
    let selectedCity = this.data.advancedConfig.useRegionalRates ? 
      this.data.advancedConfig.selectedCity : 'default';
    
    if (this.data.advancedConfig.useCustomRates) {
      rates = this.data.advancedConfig.customRates;
      limits = this.data.taxConfig.cities[selectedCity].limits;
    } else {
      rates = this.data.taxConfig.cities[selectedCity].socialInsurance;
      limits = this.data.taxConfig.cities[selectedCity].limits;
    }
    
    // 社保基数限制
    const socialBase = Math.min(Math.max(salary, limits.socialBase.min), limits.socialBase.max);
    const housingFundBase = Math.min(Math.max(salary, limits.housingFundBase.min), limits.housingFundBase.max);
    
    // 计算各项保险
    const details = {
      pension: {
        company: Math.round(socialBase * rates.pension.company / 100),
        personal: Math.round(socialBase * rates.pension.personal / 100)
      },
      medical: {
        company: Math.round(socialBase * rates.medical.company / 100),
        personal: Math.round(socialBase * rates.medical.personal / 100)
      },
      unemployment: {
        company: Math.round(socialBase * rates.unemployment.company / 100),
        personal: Math.round(socialBase * rates.unemployment.personal / 100)
      },
      injury: {
        company: Math.round(socialBase * rates.injury.company / 100),
        personal: Math.round(socialBase * rates.injury.personal / 100)
      },
      maternity: {
        company: Math.round(socialBase * rates.maternity.company / 100),
        personal: Math.round(socialBase * rates.maternity.personal / 100)
      },
      housingFund: {
        company: Math.round(housingFundBase * rates.housingFund.company / 100),
        personal: Math.round(housingFundBase * rates.housingFund.personal / 100)
      },
      supplementaryFund: this.data.advancedConfig.hasSupplementaryFund ? {
        company: Math.round(housingFundBase * this.data.advancedConfig.supplementaryFundRates.company / 100),
        personal: Math.round(housingFundBase * this.data.advancedConfig.supplementaryFundRates.personal / 100)
      } : { company: 0, personal: 0 },
      incomeTax: 0,
      specialDeductions: 0
    };

    // 计算个人总扣除
    const personalDeductions = details.pension.personal + 
                              details.medical.personal + 
                              details.unemployment.personal + 
                              details.injury.personal + 
                              details.maternity.personal + 
                              details.housingFund.personal + 
                              details.supplementaryFund.personal;

    // 计算专项附加扣除总额
    const safeDedcutions = deductions || {};
    const specialDeductionsTotal = Object.values(safeDedcutions).reduce((sum, value) => sum + (parseFloat(value) || 0), 0);
    details.specialDeductions = specialDeductionsTotal;

    // 计算应纳税所得额
    const taxableIncome = salary - personalDeductions - this.data.taxConfig.constants.basicDeduction - specialDeductionsTotal;

    // 计算个人所得税
    let incomeTax = 0;
    if (taxableIncome > 0) {
      const taxRates = this.data.taxConfig.incomeTax.monthlyBrackets;
      for (let i = 0; i < taxRates.length; i++) {
        const rate = taxRates[i];
        if (taxableIncome > rate.min && taxableIncome <= rate.max) {
          incomeTax = Math.round(taxableIncome * rate.rate / 100 - rate.deduction);
          break;
        }
      }
    }
    
    details.incomeTax = Math.max(0, incomeTax);

    // 计算企业和个人总缴费
    const companyTotal = details.pension.company + 
                        details.medical.company + 
                        details.unemployment.company + 
                        details.injury.company + 
                        details.maternity.company + 
                        details.housingFund.company + 
                        details.supplementaryFund.company;

    const personalTotal = personalDeductions + details.incomeTax;

    // 税后工资
    const netSalary = salary - personalTotal;

    return {
      grossSalary: salary,
      netSalary: netSalary,
      totalTax: companyTotal + personalTotal,
      companyTotal: companyTotal,
      personalTotal: personalTotal,
      details: details
    };
  },

  // === 年度计算相关 ===

  // 年度表单输入
  onYearlyInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`yearlyForm.${field}`]: value
    });
    
    this.saveUserData();
  },

  // 添加年终奖（直接添加到12月，可拖拽调整）
  addBonus() {
    console.log('addBonus 函数被调用了！');
    
    // 弹出选择输入方式
    wx.showActionSheet({
      itemList: ['直接输入金额', '按月工资倍数计算'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 直接输入金额
          this.inputBonusAmount();
        } else if (res.tapIndex === 1) {
          // 按月数计算
          this.inputBonusMonths();
        }
      }
    });
  },

  // 直接输入年终奖金额
  inputBonusAmount() {
    wx.showModal({
      title: '输入年终奖金额',
      editable: true,
      placeholderText: '请输入金额（元）',
      success: (res) => {
        if (res.confirm && res.content) {
          const amount = parseFloat(res.content);
          if (!isNaN(amount) && amount > 0) {
            this.directAddBonusToMonth(amount, 12);
    } else {
            wx.showToast({
              title: '请输入有效金额',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 按月数计算年终奖
  inputBonusMonths() {
    const currentSalary = parseFloat(this.data.yearlyForm.salary);
    if (!currentSalary || currentSalary <= 0) {
      wx.showToast({
        title: '请先设置月薪',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '按月工资倍数计算',
      content: `当前月薪：¥${currentSalary}`,
      editable: true,
      placeholderText: '请输入月数（如13表示13薪）',
      success: (res) => {
        if (res.confirm && res.content) {
          const months = parseFloat(res.content);
          if (!isNaN(months) && months > 0) {
            const amount = currentSalary * months;
            wx.showModal({
              title: '确认年终奖金额',
              content: `${months}个月工资 = ¥${amount.toFixed(2)}`,
              success: (confirmRes) => {
                if (confirmRes.confirm) {
                  this.directAddBonusToMonth(amount, 12, months);
                }
              }
            });
    } else {
            wx.showToast({
              title: '请输入有效月数',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 直接添加年终奖到指定月份
  directAddBonusToMonth(amount, month = 12, months = null) {
    const bonuses = [...(this.data.yearlyForm.bonuses || [])];
    const newBonus = {
      id: Date.now(),
      month: month,
      amount: amount,
      months: months // 如果是按月数计算，记录月数
    };
    bonuses.push(newBonus);
    
    console.log('添加年终奖到', month, '月:', newBonus);
    
    this.setData({
      'yearlyForm.bonuses': bonuses
    });
    
    this.saveUserData();
    this.recalculateYearlyIfNeeded();
    
    const displayText = months ? `${months}个月年终奖` : '年终奖';
    wx.showToast({
      title: `${displayText}已添加到${month}月`,
      icon: 'success'
    });
  },

  // 移动年终奖到新月份
  moveBonusToMonth(bonusId, newMonth) {
    const bonuses = this.data.yearlyForm.bonuses.map(bonus => {
      if (bonus.id === bonusId) {
        return { ...bonus, month: newMonth };
      }
      return bonus;
    });
    
    this.setData({
      'yearlyForm.bonuses': bonuses
    });
    
    this.saveUserData();
    this.recalculateYearlyIfNeeded();
    
    wx.showToast({
      title: `年终奖已移动到${newMonth}月`,
      icon: 'success'
    });
  },

  // 添加其他额外收入（直接添加到12月，可拖拽调整）
  addExtraIncome() {
    wx.showModal({
      title: '添加额外收入',
      editable: true,
      placeholderText: '请输入金额',
      success: (res) => {
        if (res.confirm && res.content) {
          const amount = parseFloat(res.content);
          if (!isNaN(amount) && amount > 0) {
            // 选择收入类型后直接添加到12月
            this.selectIncomeTypeAndAdd(amount);
    } else {
            wx.showToast({
              title: '请输入有效金额',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 选择收入类型并添加
  selectIncomeTypeAndAdd(amount) {
    const types = ['劳务报酬', '稿酬所得', '特许权使用费', '其他收入'];
    
    wx.showActionSheet({
      itemList: types,
      success: (res) => {
        const type = types[res.tapIndex];
        this.directAddExtraIncomeToMonth(amount, type, 12);
      }
    });
  },

  // 直接添加额外收入到指定月份
  directAddExtraIncomeToMonth(amount, type, month = 12) {
    const extraIncomes = [...(this.data.yearlyForm.extraIncomes || [])];
    const newIncome = {
      id: Date.now(),
      month: month,
      amount: amount,
      type: type
    };
    extraIncomes.push(newIncome);
    
    console.log('添加额外收入到', month, '月:', newIncome);
    
    this.setData({
      'yearlyForm.extraIncomes': extraIncomes
    });
    
    this.saveUserData();
    this.recalculateYearlyIfNeeded();
    
    wx.showToast({
      title: `${type}已添加到${month}月`,
      icon: 'success'
    });
  },

  // 移动额外收入到新月份
  moveExtraIncomeToMonth(incomeId, newMonth) {
    const extraIncomes = this.data.yearlyForm.extraIncomes.map(income => {
      if (income.id === incomeId) {
        return { ...income, month: newMonth };
      }
      return income;
    });
    
    this.setData({
      'yearlyForm.extraIncomes': extraIncomes
    });
    
    this.saveUserData();
    this.recalculateYearlyIfNeeded();
    
    wx.showToast({
      title: `额外收入已移动到${newMonth}月`,
      icon: 'success'
    });
  },

  // 如果已计算过年度个税，自动重新计算
  recalculateYearlyIfNeeded() {
    if (this.data.yearlyResult && this.data.yearlyResult.calculated) {
      console.log('检测到收入变化，自动重新计算年度个税');
      this.calculateYearly();
    }
  },

  // 删除年终奖
  removeBonus(e) {
    const { id } = e.currentTarget.dataset;
    const bonuses = this.data.yearlyForm.bonuses.filter(bonus => bonus.id !== parseInt(id));
    
    this.setData({
      'yearlyForm.bonuses': bonuses
    });
    
    this.saveUserData();
    wx.showToast({
      title: '删除成功',
      icon: 'success'
    });
  },

  // 删除额外收入
  removeExtraIncome(e) {
    const { id } = e.currentTarget.dataset;
    const extraIncomes = this.data.yearlyForm.extraIncomes.filter(income => income.id !== parseInt(id));
    
    this.setData({
      'yearlyForm.extraIncomes': extraIncomes
    });
    
    this.saveUserData();
    wx.showToast({
      title: '删除成功',
      icon: 'success'
    });
  },

  // 移动年终奖
  moveBonus(e) {
    const { id } = e.currentTarget.dataset;
    const bonus = this.data.yearlyForm.bonuses.find(b => b.id === parseInt(id));
    if (bonus) {
      this.showMonthPickerForMove(bonus, 'bonus');
    }
  },

  // 移动额外收入
  moveExtraIncome(e) {
    const { id } = e.currentTarget.dataset;
    const income = this.data.yearlyForm.extraIncomes.find(i => i.id === parseInt(id));
    if (income) {
      this.showMonthPickerForMove(income, 'income');
    }
  },

  // 为移动显示月份选择器
  showMonthPickerForMove(item, type) {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    
    wx.showActionSheet({
      itemList: months,
      success: (res) => {
        const month = res.tapIndex + 1;
        
        if (type === 'bonus') {
          const bonuses = this.data.yearlyForm.bonuses.map(bonus => {
            if (bonus.id === item.id) {
              return { ...bonus, month: month };
            }
            return bonus;
          });
          
          this.setData({
            'yearlyForm.bonuses': bonuses
          });
    } else {
          const extraIncomes = this.data.yearlyForm.extraIncomes.map(income => {
            if (income.id === item.id) {
              return { ...income, month: month };
            }
            return income;
          });
          
          this.setData({
            'yearlyForm.extraIncomes': extraIncomes
          });
        }
        
        this.saveUserData();
        wx.showToast({
          title: '移动成功',
          icon: 'success'
        });
      }
    });
  },

  // 计算年度个税
  calculateYearly() {
    const { salary, bonuses, extraIncomes } = this.data.yearlyForm;
    // 根据开关状态决定是否使用专项附加扣除
    const deductions = this.data.advancedConfig?.useSpecialDeductions ? 
      (this.data.advancedConfig?.deductions || {}) : 
      {
        childEducation: 0,
        continuingEducation: 0,
        housingLoan: 0,
        housingRent: 0,
        elderlySupport: 0,
        seriousIllness: 0
      };
    
    if (!salary || salary <= 0) {
      wx.showToast({
        title: '请输入有效的月薪',
        icon: 'none'
      });
      return;
    }

    const result = this.performYearlyCalculation(parseFloat(salary), deductions, bonuses, extraIncomes);
    
    this.setData({
      yearlyResult: {
        ...result,
        calculated: true,
        showDetails: false
      }
    });

    wx.showToast({
      title: '计算完成',
      icon: 'success'
    });
  },

  // 执行年度计算
  performYearlyCalculation(salary, deductions, bonuses, extraIncomes) {
    const monthlyDetails = [...this.data.yearlyResult.monthlyDetails];
    let yearlyGrossSalary = 0;
    let yearlyNetSalary = 0;
    let yearlyCompanyTotal = 0;
    let yearlyPersonalTotal = 0;
    let cumulativeIncome = 0;
    let cumulativeTax = 0;
    let cumulativeCompany = 0;
    let cumulativePersonal = 0;

    // 计算年度专项附加扣除（大病医疗特殊处理）
    const safeDeductions = deductions || {};
    const yearlyDeductions = { ...safeDeductions };
    const seriousIllnessYearly = parseFloat(safeDeductions.seriousIllness) || 0;

    // 计算每月详情
    for (let i = 0; i < 12; i++) {
      const monthSalary = salary;
      
      // 添加该月的年终奖
      const monthBonus = bonuses.filter(bonus => bonus.month === i + 1)
                               .reduce((sum, bonus) => sum + bonus.amount, 0);
      
      // 添加该月的额外收入
      const monthExtraIncome = extraIncomes.filter(income => income.month === i + 1)
                                          .reduce((sum, income) => sum + income.amount, 0);
      
      const totalMonthIncome = monthSalary + monthBonus + monthExtraIncome;
      cumulativeIncome += totalMonthIncome;
      
      // 计算月度专项附加扣除（大病医疗按年度分摊）
      const monthlyDeductionsForCalc = { ...yearlyDeductions };
      monthlyDeductionsForCalc.seriousIllness = 0; // 月度计算时不考虑大病医疗
      
      // 月度社保等计算
      const monthResult = this.performMonthlyCalculation(totalMonthIncome, monthlyDeductionsForCalc);
      
      // 基于累计收入计算个税（年度汇算）
      const monthlySpecialDeductions = Object.values(monthlyDeductionsForCalc).reduce((sum, value) => sum + (parseFloat(value) || 0), 0);
      const cumulativeSpecialDeductions = monthlySpecialDeductions * (i + 1) + (i === 11 ? Math.min(seriousIllnessYearly, 80000) : 0); // 大病医疗在12月一次性扣除
      
      // 计算累计社保公积金扣除
      let cumulativeSocialDeductions = 0;
      for (let j = 0; j <= i; j++) {
        // 重新计算每月的社保公积金，因为每月可能有不同的收入
        const monthIncome = salary + 
          bonuses.filter(bonus => bonus.month === j + 1).reduce((sum, bonus) => sum + bonus.amount, 0) +
          extraIncomes.filter(income => income.month === j + 1).reduce((sum, income) => sum + income.amount, 0);
        
        const monthSocialResult = this.performMonthlyCalculation(monthIncome, monthlyDeductionsForCalc);
        cumulativeSocialDeductions += (monthSocialResult.personalTotal - monthSocialResult.details.incomeTax);
      }
      
      const taxableIncome = cumulativeIncome - (i + 1) * this.data.taxConfig.constants.basicDeduction - 
                           cumulativeSocialDeductions - cumulativeSpecialDeductions;
      
      let cumulativeIncomeTax = 0;
      if (taxableIncome > 0) {
        const taxRates = this.data.taxConfig.incomeTax.yearlyBrackets;
        for (let j = 0; j < taxRates.length; j++) {
          const rate = taxRates[j];
          if (taxableIncome > rate.min && taxableIncome <= rate.max) {
            cumulativeIncomeTax = Math.round(taxableIncome * rate.rate / 100 - rate.deduction);
            break;
          }
        }
      }
      
      const monthIncomeTax = Math.max(0, cumulativeIncomeTax - cumulativeTax);
      cumulativeTax += monthIncomeTax;
      cumulativeCompany += monthResult.companyTotal;
      cumulativePersonal += monthResult.personalTotal - monthResult.details.incomeTax + monthIncomeTax;
      
      // 计算累计详情（到本月为止的累计缴费）
      const cumulativeDetails = {
        pension: { company: 0, personal: 0 },
        medical: { company: 0, personal: 0 },
        unemployment: { company: 0, personal: 0 },
        injury: { company: 0, personal: 0 },
        maternity: { company: 0, personal: 0 },
        housingFund: { company: 0, personal: 0 },
        supplementaryFund: { company: 0, personal: 0 },
        incomeTax: 0
      };

      // 计算从1月到当前月的累计缴费
      for (let j = 0; j <= i; j++) {
        const monthIncome = salary + 
          bonuses.filter(bonus => bonus.month === j + 1).reduce((sum, bonus) => sum + bonus.amount, 0) +
          extraIncomes.filter(income => income.month === j + 1).reduce((sum, income) => sum + income.amount, 0);
        
        const monthSocialResult = this.performMonthlyCalculation(monthIncome, monthlyDeductionsForCalc);
        
        cumulativeDetails.pension.company += monthSocialResult.details.pension.company;
        cumulativeDetails.pension.personal += monthSocialResult.details.pension.personal;
        cumulativeDetails.medical.company += monthSocialResult.details.medical.company;
        cumulativeDetails.medical.personal += monthSocialResult.details.medical.personal;
        cumulativeDetails.unemployment.company += monthSocialResult.details.unemployment.company;
        cumulativeDetails.unemployment.personal += monthSocialResult.details.unemployment.personal;
        cumulativeDetails.injury.company += monthSocialResult.details.injury.company;
        cumulativeDetails.injury.personal += monthSocialResult.details.injury.personal;
        cumulativeDetails.maternity.company += monthSocialResult.details.maternity.company;
        cumulativeDetails.maternity.personal += monthSocialResult.details.maternity.personal;
        cumulativeDetails.housingFund.company += monthSocialResult.details.housingFund.company;
        cumulativeDetails.housingFund.personal += monthSocialResult.details.housingFund.personal;
        cumulativeDetails.supplementaryFund.company += monthSocialResult.details.supplementaryFund.company;
        cumulativeDetails.supplementaryFund.personal += monthSocialResult.details.supplementaryFund.personal;
      }
      
      // 累计个人所得税（到当前月为止）
      cumulativeDetails.incomeTax = cumulativeTax;

      const netSalary = totalMonthIncome - monthResult.personalTotal + monthResult.details.incomeTax - monthIncomeTax;
      const cumulativeAfterTax = monthlyDetails.slice(0, i + 1).reduce((sum, month, idx) => {
        if (idx === i) return sum + netSalary;
        return sum + (month.netSalary || 0);
      }, 0);

      // 更新月度详情
      monthlyDetails[i] = {
        ...monthlyDetails[i],
        grossSalary: totalMonthIncome,
        netSalary: netSalary,
        totalTax: monthResult.companyTotal + monthResult.personalTotal - monthResult.details.incomeTax + monthIncomeTax,
        companyTotal: monthResult.companyTotal,
        personalTotal: monthResult.personalTotal - monthResult.details.incomeTax + monthIncomeTax,
        cumulativeIncome: cumulativeIncome,
        cumulativeTax: cumulativeTax,
        cumulativeAfterTax: cumulativeAfterTax, // 新增：累计税后收入
        cumulativeCompany: cumulativeCompany,
        cumulativePersonal: cumulativePersonal,
        details: {
          ...monthResult.details,
          incomeTax: monthIncomeTax
        },
        cumulativeDetails: cumulativeDetails
      };

      yearlyGrossSalary += totalMonthIncome;
      yearlyNetSalary += monthlyDetails[i].netSalary;
      yearlyCompanyTotal += monthlyDetails[i].companyTotal;
      yearlyPersonalTotal += monthlyDetails[i].personalTotal;
    }

    // 计算年度汇总明细
    const yearlyDetails = {
      pension: { company: 0, personal: 0 },
      medical: { company: 0, personal: 0 },
      unemployment: { company: 0, personal: 0 },
      injury: { company: 0, personal: 0 },
      maternity: { company: 0, personal: 0 },
      housingFund: { company: 0, personal: 0 },
      supplementaryFund: { company: 0, personal: 0 },
      incomeTax: cumulativeTax,
      specialDeductions: Object.values(yearlyDeductions).reduce((sum, value) => sum + (parseFloat(value) || 0), 0) * 12
    };

    // 汇总各项保险
    monthlyDetails.forEach(month => {
      yearlyDetails.pension.company += month.details.pension.company;
      yearlyDetails.pension.personal += month.details.pension.personal;
      yearlyDetails.medical.company += month.details.medical.company;
      yearlyDetails.medical.personal += month.details.medical.personal;
      yearlyDetails.unemployment.company += month.details.unemployment.company;
      yearlyDetails.unemployment.personal += month.details.unemployment.personal;
      yearlyDetails.injury.company += month.details.injury.company;
      yearlyDetails.injury.personal += month.details.injury.personal;
      yearlyDetails.maternity.company += month.details.maternity.company;
      yearlyDetails.maternity.personal += month.details.maternity.personal;
      yearlyDetails.housingFund.company += month.details.housingFund.company;
      yearlyDetails.housingFund.personal += month.details.housingFund.personal;
      yearlyDetails.supplementaryFund.company += month.details.supplementaryFund.company;
      yearlyDetails.supplementaryFund.personal += month.details.supplementaryFund.personal;
    });

    return {
      grossSalary: yearlyGrossSalary,
      netSalary: yearlyNetSalary,
      totalTax: yearlyCompanyTotal + yearlyPersonalTotal,
      companyTotal: yearlyCompanyTotal,
      personalTotal: yearlyPersonalTotal,
      monthlyDetails: monthlyDetails,
      yearlyDetails: yearlyDetails
    };
  },

  // === 高级配置相关 ===

  // 选择城市
  selectCity(e) {
    const { city } = e.currentTarget.dataset;
    
    this.setData({
      'advancedConfig.selectedCity': city
    });

    // 如果启用了自定义税率，自动回填该地区的税率
    if (this.data.advancedConfig.useCustomRates) {
      const cityRates = this.data.taxConfig.cities[city]?.socialInsurance;
      if (cityRates) {
        this.setData({
          'advancedConfig.customRates': {
            pension: cityRates.pension,
            medical: cityRates.medical,
            unemployment: cityRates.unemployment,
            injury: cityRates.injury,
            maternity: cityRates.maternity,
            housingFund: cityRates.housingFund
          }
        });
        
        wx.showToast({
          title: '已自动回填该地区税率',
          icon: 'success'
        });
      }
    } else {
      wx.showToast({
        title: '城市已更换',
        icon: 'success'
      });
    }
    
    this.updateCityText();
    this.saveUserData();
  },

  // 补充公积金开关
  onSupplementaryFundChange(e) {
    const { value } = e.detail;
    
    this.setData({
      'advancedConfig.hasSupplementaryFund': value
    });
    
    this.saveUserData();
  },

  // 补充公积金比例输入
  onSupplementaryFundRateInput(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`advancedConfig.supplementaryFundRates.${field}`]: parseFloat(value) || 0
    });
    
    this.saveUserData();
  },

  // 自定义税率开关
  onCustomRatesChange(e) {
    const { value } = e.detail;
    
    this.setData({
      'advancedConfig.useCustomRates': value
    });
    
    this.saveUserData();
  },

  // 自定义税率输入
  onCustomRateInput(e) {
    const { type, side } = e.currentTarget.dataset;
    const { value } = e.detail;
    
    this.setData({
      [`advancedConfig.customRates.${type}.${side}`]: parseFloat(value) || 0
    });
    
    this.saveUserData();
  },

  // 重置配置
  resetConfig() {
    wx.showModal({
      title: '确认重置',
      content: '确定要重置所有高级配置为默认值吗？',
      success: (res) => {
        if (res.confirm) {
          const defaultConfig = {
            selectedCity: 'default',
            useRegionalRates: false,
            hasSupplementaryFund: false,
            supplementaryFundRates: { company: 0, personal: 0 },
            useCustomRates: false,
            useSpecialDeductions: false,
            customRates: {
              pension: { company: 16, personal: 8 },
              medical: { company: 9, personal: 2 },
              unemployment: { company: 0.7, personal: 0.3 },
              injury: { company: 0.5, personal: 0 },
              maternity: { company: 0.8, personal: 0 },
              housingFund: { company: 7, personal: 7 }
            },
            deductions: {
              childEducation: 0,
              continuingEducation: 0,
              housingLoan: 0,
              housingRent: 0,
              elderlySupport: 0,
              seriousIllness: 0
            }
          };
          
          this.setData({
            advancedConfig: defaultConfig
          });
          
          this.updateCityText();
          this.saveUserData();
          
          wx.showToast({
            title: '重置成功',
            icon: 'success'
          });
        }
      }
    });
  },

  // 保存配置
  saveConfig() {
    this.saveUserData();
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
  },

  // === 通用功能 ===

  // 显示/隐藏详情
  toggleDetails(e) {
    const { type } = e.currentTarget.dataset;
    
    if (type === 'monthly') {
      this.setData({
        'monthlyResult.showDetails': !this.data.monthlyResult.showDetails
      });
    } else if (type === 'yearly') {
      this.setData({
        'yearlyResult.showDetails': !this.data.yearlyResult.showDetails
      });
    }
  },

  // 切换月度详情显示
  toggleMonthDetails(e) {
    const { month } = e.currentTarget.dataset;
    const monthIndex = parseInt(month) - 1;
    const currentShowDetails = this.data.yearlyResult.monthlyDetails[monthIndex].showDetails;
    
    this.setData({
      [`yearlyResult.monthlyDetails[${monthIndex}].showDetails`]: !currentShowDetails
    });
    
    // 如果是收起详情，立即隐藏固定头部
    if (currentShowDetails && this.data.fixedHeaderMonth === parseInt(month)) {
      console.log(`🔄 收起${month}月详情，立即隐藏固定头部`);
      this.setData({
        fixedHeaderMonth: null,
        hasFixedHeader: false
      });
    }
  },

  // 切换五险一金详情显示
  toggleInsuranceDetails(e) {
    const { month } = e.currentTarget.dataset;
    const monthIndex = parseInt(month) - 1;
    
    this.setData({
      [`yearlyResult.monthlyDetails[${monthIndex}].showInsuranceDetails`]: !this.data.yearlyResult.monthlyDetails[monthIndex].showInsuranceDetails
    });
  },

  // 选择移动目标（点击收入按钮时）
  selectMoveTarget(e) {
    const { id, type } = e.currentTarget.dataset;
    
    wx.showActionSheet({
      itemList: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      success: (res) => {
        const newMonth = res.tapIndex + 1;
        
        if (type === 'bonus') {
          this.moveBonusToMonth(parseInt(id), newMonth);
        } else if (type === 'extraIncome') {
          this.moveExtraIncomeToMonth(parseInt(id), newMonth);
        }
      }
    });
  },

  // 切换年终奖详情显示
  toggleBonusDetails() {
    this.setData({
      showBonusDetails: !this.data.showBonusDetails
    });
  },

  // 切换额外收入详情显示
  toggleExtraIncomeDetails() {
    this.setData({
      showExtraIncomeDetails: !this.data.showExtraIncomeDetails
    });
  },

  // 显示移动到指定月份的选项
  showMoveToMonthOptions(e) {
    const { month } = e.currentTarget.dataset;
    const targetMonth = parseInt(month);
    
    // 构建可移动的收入列表
    const moveOptions = [];
    
    // 添加年终奖选项
    this.data.yearlyForm.bonuses.forEach(bonus => {
      if (bonus.month !== targetMonth) {
        const label = bonus.months ? `${bonus.months}个月年终奖 (¥${bonus.amount})` : `年终奖 (¥${bonus.amount})`;
        moveOptions.push({
          label: label,
          id: bonus.id,
          type: 'bonus'
        });
      }
    });
    
    // 添加额外收入选项
    this.data.yearlyForm.extraIncomes.forEach(income => {
      if (income.month !== targetMonth) {
        moveOptions.push({
          label: `${income.type} (¥${income.amount})`,
          id: income.id,
          type: 'extraIncome'
        });
      }
    });
    
    if (moveOptions.length === 0) {
      wx.showToast({
        title: `${targetMonth}月已无可移动收入`,
        icon: 'none'
      });
      return;
    }
    
    wx.showActionSheet({
      itemList: moveOptions.map(option => option.label),
      success: (res) => {
        const selectedOption = moveOptions[res.tapIndex];
        if (selectedOption.type === 'bonus') {
          this.moveBonusToMonth(selectedOption.id, targetMonth);
        } else if (selectedOption.type === 'extraIncome') {
          this.moveExtraIncomeToMonth(selectedOption.id, targetMonth);
        }
      }
    });
  },

  // 打开高级配置弹窗
  openAdvancedConfig() {
    this.setData({
      showConfigModal: true
    });
  },

  // 关闭高级配置弹窗
  closeConfigModal() {
    this.setData({
      showConfigModal: false
    });
  },

  // 前往高级配置页面
  goToAdvancedConfig() {
    this.setData({
      activeTab: 2,
      showConfigModal: false
    });
  },

  onShareAppMessage() {
    return {
      title: '智能个税计算器',
      path: '/calculators/tax/personal-income-tax/index',
      imageUrl: ''
    };
  }
});