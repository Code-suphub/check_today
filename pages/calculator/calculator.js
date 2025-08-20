// 计算器主页面逻辑
const drugHelpService = require('../../services/drug-help-service');
const configManager = require('../../services/config-manager');

// 五险一金计算器已迁移到独立模块，这里用条件加载
let SocialInsuranceCalculator = null;
try {
  SocialInsuranceCalculator = require('../../calculator-sub/services/calculator-social-insurance');
} catch (error) {
  console.log('五险一金计算器已迁移到独立模块');
}

Page({
  data: {
    calculatorId: '',
    calculatorType: 'basic', // basic, tax, finance
    calculatorTitle: '计算器',

    // 基础计算器数据
    display: '0',
    previousValue: null,
    operation: null,
    waitingForOperand: false,
    history: [],

    // 专门计算器数据
    formData: {},
    result: null,
    showResult: false,
    
    // 帮助弹窗状态
    showHelp: false,
    helpContent: '',
    helpTitle: ''
  },

  onLoad(options) {
    console.log('计算器页面加载', options);

    const { calculatorId } = options;
    if (calculatorId) {
      this.initializeCalculator(calculatorId);
    } else {
      // 默认显示基础计算器
      this.setData({
        calculatorType: 'basic',
        calculatorTitle: '基础计算器'
      });
    }

    this.loadHistory();
  },

  // 初始化特定计算器
  initializeCalculator(calculatorId) {
    this.setData({
      calculatorId: calculatorId
    });

    switch (calculatorId) {
      case 'personal-income-tax':
        this.setData({
          calculatorType: 'tax',
          calculatorTitle: '个人所得税计算器',
          formData: {
            income: '',
            deduction: 5000,
            specialDeduction: 0,
            additionalDeduction: 0
          }
        });
        this.initEnhancedTaxCalculator();
        break;

      case 'mortgage-calculator':
        this.setData({
          calculatorType: 'finance',
          calculatorTitle: '房贷计算器',
          formData: {
            loanAmount: '',
            loanTerm: 30,
            interestRate: 4.9,
            paymentType: 'equal-payment' // equal-payment 或 equal-principal
          }
        });
        break;

      case 'investment-return-calculator':
        this.setData({
          calculatorType: 'investment',
          calculatorTitle: '投资收益计算器',
          formData: {
            investmentType: 'a-stock', // a-stock, hk-stock, us-stock, fund, futures, options, bonds
            amount: '',
            operation: 'buy', // buy, sell
            investorType: 'standard' // standard, vip, premium
          }
        });
        this.initInvestmentCalculator();
        break;

      case 'social-insurance':
        // 五险一金计算器已迁移到独立页面
        wx.navigateTo({
          url: '/calculators/insurance/social-insurance/index'
        });
        return;

      case 'medical-reimbursement':
        this.initMedicalInsuranceCalculator();
        break;

      case 'pension-calculator':
        this.initPensionCalculator();
        break;

      // 生活实用计算器
      case 'electricity-calculator':
        this.initElectricityCalculator();
        break;

      case 'air-conditioner-calculator':
        this.initAirConditionerCalculator();
        break;

      case 'fuel-consumption-calculator':
        this.initFuelConsumptionCalculator();
        break;

      case 'renovation-calculator':
        this.initRenovationCalculator();
        break;

      case 'health-calculator':
        this.initHealthCalculator();
        break;

      case 'weight-loss-calculator':
        // 减肥计算器合并到健康计算器
        this.initHealthCalculator();
        this.setData({
          'formData.calculationMode': 'weightloss',
          calculatorTitle: '健康与减肥计算器'
        });
        break;

      case 'house-area-calculator':
        this.initHouseAreaCalculator();
        break;

      case 'education-cost-calculator':
        this.initEducationCostCalculator();
        break;

      case 'wedding-cost-calculator':
        this.initWeddingCostCalculator();
        break;

      case 'retirement-planning-calculator':
        // 养老规划计算器合并到退休金计算器
        wx.navigateTo({ url: `/calculator-sub/pension-calculator/pension-calculator?mode=planning` });
        return;

      case 'childcare-cost-calculator':
        this.initChildcareCostCalculator();
        break;

      case 'pet-cost-calculator':
        this.initPetCostCalculator();
        break;

      case 'travel-cost-calculator':
        this.initTravelCostCalculator();
        break;

      case 'carbon-footprint-calculator':
        this.initCarbonFootprintCalculator();
        break;

      // 时间日期计算器
      case 'workday-calculator':
        this.initWorkdayCalculator();
        break;

      case 'age-calculator':
        this.initAgeCalculator();
        break;

      case 'countdown-calculator':
        this.initCountdownCalculator();
        break;

      case 'timezone-calculator':
        this.initTimezoneCalculator();
        break;

      case 'menstrual-cycle-calculator':
        this.initMenstrualCycleCalculator();
        break;

      case 'pregnancy-calculator':
        this.initPregnancyCalculator();
        break;

      case 'biorhythm-calculator':
        this.initBiorhythmCalculator();
        break;

      case 'holiday-calculator':
        this.initHolidayCalculator();
        break;

      case 'solar-term-calculator':
        this.initSolarTermCalculator();
        break;

      case 'meeting-time-calculator':
        this.initMeetingTimeCalculator();
        break;

      // 数学工具计算器
      case 'base-converter':
        this.initBaseConverterCalculator();
        break;

      case 'unit-converter':
        this.initUnitConverterCalculator();
        break;

      case 'percentage-calculator':
        this.initPercentageCalculator();
        break;

      case 'scientific-calculator':
        this.initScientificCalculator();
        break;

      case 'geometry-calculator':
        this.initGeometryCalculator();
        break;

      case 'sequence-calculator':
        this.initSequenceCalculator();
        break;

      case 'statistics-calculator':
        this.initStatisticsCalculator();
        break;

      default:
        this.setData({
          calculatorType: 'basic',
          calculatorTitle: '基础计算器'
        });
        break;
    }
  },

  // 数字按键处理
  onNumber(e) {
    const number = e.currentTarget.dataset.number;
    const { display, waitingForOperand } = this.data;

    if (waitingForOperand) {
      this.setData({
        display: number,
        waitingForOperand: false
      });
    } else {
      this.setData({
        display: display === '0' ? number : display + number
      });
    }
  },

  // 小数点处理
  onDecimal() {
    const { display, waitingForOperand } = this.data;

    if (waitingForOperand) {
      this.setData({
        display: '0.',
        waitingForOperand: false
      });
    } else if (display.indexOf('.') === -1) {
      this.setData({
        display: display + '.'
      });
    }
  },

  // 运算符处理
  onOperator(e) {
    const nextOperator = e.currentTarget.dataset.operator;
    const inputValue = parseFloat(this.data.display);
    const { previousValue, operation } = this.data;

    if (previousValue === null) {
      this.setData({
        previousValue: inputValue
      });
    } else if (operation) {
      const currentValue = previousValue || 0;
      const newValue = this.calculate(currentValue, inputValue, operation);

      this.setData({
        display: String(newValue),
        previousValue: newValue
      });
    }

    this.setData({
      waitingForOperand: true,
      operation: nextOperator
    });
  },

  // 等号处理
  onEquals() {
    const inputValue = parseFloat(this.data.display);
    const { previousValue, operation } = this.data;

    if (previousValue !== null && operation) {
      const newValue = this.calculate(previousValue, inputValue, operation);

      // 保存到历史记录
      this.saveToHistory(`${previousValue} ${operation} ${inputValue} = ${newValue}`);

      this.setData({
        display: String(newValue),
        previousValue: null,
        operation: null,
        waitingForOperand: true
      });
    }
  },

  // 清除处理
  onClear() {
    this.setData({
      display: '0',
      previousValue: null,
      operation: null,
      waitingForOperand: false
    });
  },

  // 删除处理
  onDelete() {
    const { display } = this.data;

    if (display.length > 1) {
      this.setData({
        display: display.slice(0, -1)
      });
    } else {
      this.setData({
        display: '0'
      });
    }
  },

  // 百分号处理
  onPercent() {
    const value = parseFloat(this.data.display);
    this.setData({
      display: String(value / 100)
    });
  },

  // 计算函数
  calculate(firstValue, secondValue, operation) {
    switch (operation) {
      case '+':
        return firstValue + secondValue;
      case '-':
        return firstValue - secondValue;
      case '×':
        return firstValue * secondValue;
      case '÷':
        return secondValue !== 0 ? firstValue / secondValue : 0;
      default:
        return secondValue;
    }
  },

  // 保存到历史记录
  saveToHistory(calculation, details = null) {
    const history = this.data.history;
    const newHistoryItem = {
      id: Date.now(),
      calculation: calculation,
      timestamp: new Date().toLocaleString()
    };
    if (details && typeof details === 'object') {
      newHistoryItem.details = details;
    }

    const newHistory = [newHistoryItem, ...history.slice(0, 99)]; // 最多保存100条记录

    this.setData({
      history: newHistory
    });

    // 保存到本地存储
    wx.setStorageSync('calculator_history', newHistory);
  },

  // 兼容旧调用：addToHistory(title, result)
  addToHistory(title, result) {
    this.saveToHistory(title, result);
  },

  // 加载历史记录
  loadHistory() {
    try {
      const history = wx.getStorageSync('calculator_history') || [];
      this.setData({
        history: history
      });
    } catch (error) {
      console.error('加载历史记录失败:', error);
    }
  },

  // 表单输入处理
  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    if (!field) return;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 通用：开关
  onFormSwitch(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`formData.${field}`]: !!e.detail.value });
  },

  // 通用：单选（radio）
  onFormRadioChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`formData.${field}`]: e.detail.value });
  },

  // 通用：多选（checkbox-group）
  onFormCheckboxChange(e) {
    const field = e.currentTarget.dataset.field;
    const values = e.detail.value || [];
    this.setData({ [`formData.${field}`]: values });
  },

  // 通用：简单下拉（通过 data-options="a,b,c" 提供选项）
  onSimplePickerChange(e) {
    const field = e.currentTarget.dataset.field;
    const options = String(e.currentTarget.dataset.options || '').split(',');
    const index = Array.isArray(e.detail.value) ? e.detail.value[0] : e.detail.value;
    const picked = options[index] || options[0] || '';
    this.setData({ [`formData.${field}`]: picked });
  },

  // 计算个人所得税
  calculatePersonalTax() {
    const { income, deduction, specialDeduction, additionalDeduction } = this.data.formData;

    if (!income || income <= 0) {
      wx.showToast({
        title: '请输入有效收入',
        icon: 'error'
      });
      return;
    }

    const monthlyIncome = parseFloat(income);
    const monthlyDeduction = parseFloat(deduction) || 5000;
    const monthlySpecialDeduction = parseFloat(specialDeduction) || 0;
    const monthlyAdditionalDeduction = parseFloat(additionalDeduction) || 0;

    // 计算应纳税所得额
    const taxableIncome = monthlyIncome - monthlyDeduction - monthlySpecialDeduction - monthlyAdditionalDeduction;

    let tax = 0;
    let rate = 0;
    let quickDeduction = 0;

    if (taxableIncome <= 0) {
      tax = 0;
      rate = 0;
    } else if (taxableIncome <= 3000) {
      rate = 3;
      quickDeduction = 0;
      tax = taxableIncome * 0.03;
    } else if (taxableIncome <= 12000) {
      rate = 10;
      quickDeduction = 210;
      tax = taxableIncome * 0.1 - 210;
    } else if (taxableIncome <= 25000) {
      rate = 20;
      quickDeduction = 1410;
      tax = taxableIncome * 0.2 - 1410;
    } else if (taxableIncome <= 35000) {
      rate = 25;
      quickDeduction = 2660;
      tax = taxableIncome * 0.25 - 2660;
    } else if (taxableIncome <= 55000) {
      rate = 30;
      quickDeduction = 4410;
      tax = taxableIncome * 0.3 - 4410;
    } else if (taxableIncome <= 80000) {
      rate = 35;
      quickDeduction = 7160;
      tax = taxableIncome * 0.35 - 7160;
    } else {
      rate = 45;
      quickDeduction = 15160;
      tax = taxableIncome * 0.45 - 15160;
    }

    const afterTaxIncome = monthlyIncome - tax;

    this.setData({
      result: {
        monthlyIncome: monthlyIncome.toFixed(2),
        taxableIncome: Math.max(0, taxableIncome).toFixed(2),
        tax: Math.max(0, tax).toFixed(2),
        afterTaxIncome: afterTaxIncome.toFixed(2),
        rate: rate,
        quickDeduction: quickDeduction
      },
      showResult: true
    });
  },

  // 计算房贷
  calculateMortgage() {
    const { loanAmount, loanTerm, interestRate, paymentType } = this.data.formData;

    if (!loanAmount || loanAmount <= 0) {
      wx.showToast({
        title: '请输入有效贷款金额',
        icon: 'error'
      });
      return;
    }

    const principal = parseFloat(loanAmount);
    const years = parseInt(loanTerm) || 30;
    const rate = parseFloat(interestRate) / 100 / 12; // 月利率
    const months = years * 12;

    let monthlyPayment = 0;
    let totalPayment = 0;
    let totalInterest = 0;

    if (paymentType === 'equal-payment') {
      // 等额本息
      monthlyPayment = principal * rate * Math.pow(1 + rate, months) / (Math.pow(1 + rate, months) - 1);
      totalPayment = monthlyPayment * months;
      totalInterest = totalPayment - principal;
    } else {
      // 等额本金
      const monthlyPrincipal = principal / months;
      totalPayment = principal + (principal * rate * (months + 1) / 2);
      totalInterest = totalPayment - principal;
      monthlyPayment = monthlyPrincipal + principal * rate; // 首月还款
    }

    this.setData({
      result: {
        loanAmount: principal.toFixed(2),
        monthlyPayment: monthlyPayment.toFixed(2),
        totalPayment: totalPayment.toFixed(2),
        totalInterest: totalInterest.toFixed(2),
        paymentType: paymentType === 'equal-payment' ? '等额本息' : '等额本金'
      },
      showResult: true
    });
  },

  // 执行计算
  onCalculate() {
    const { calculatorType, calculatorId } = this.data;

    switch (calculatorType) {
      case 'tax':
        this.calculatePersonalTax();
        break;
      case 'finance':
        this.calculateMortgage();
        break;
      case 'lifestyle':
        this.calculateLifestyle();
        break;
      case 'datetime':
        this.calculateDatetime();
        break;
      default:
        break;
    }
  },

  // 计算生活实用计算器
  async calculateLifestyle() {
    const { calculatorId, formData } = this.data;
    
    try {
      const CalculatorLifestyle = require('../../services/calculator-lifestyle');
      const calculator = new CalculatorLifestyle();
      
      let result = null;
      
      switch (calculatorId) {
        case 'electricity-calculator':
          result = await calculator.calculateElectricityBill(formData);
          break;
        case 'air-conditioner-calculator':
          result = await calculator.calculateAirConditioningCost(formData);
          break;
        case 'fuel-consumption-calculator':
          result = await calculator.calculateFuelConsumption(formData);
          break;
        case 'renovation-calculator':
          // 归一化：确保装修等级传后端识别
          const f = Object.assign({}, formData);
          if (typeof f.applianceUnitPrice === 'string') {
            const p = parseFloat(f.applianceUnitPrice);
            if (!isNaN(p)) f.applianceUnitPrice = p;
          }
          result = await calculator.calculateRenovationBudget(f);
          break;
        case 'health-calculator':
          const { calculationMode } = formData;
          
          if (calculationMode === 'weightloss') {
            // 减肥计划模式
            // 若未填写每周目标(weeklyGoal)，依据目标周期推导
            if (!formData.weeklyGoal && formData.currentWeight && formData.targetWeight && formData.targetTimeWeeks) {
              const cw = Number(formData.currentWeight);
              const tw = Number(formData.targetWeight);
              const weeks = Number(formData.targetTimeWeeks);
              if (!isNaN(cw) && !isNaN(tw) && !isNaN(weeks) && weeks > 0 && cw > tw) {
                const perWeek = (cw - tw) / weeks;
                formData.weeklyGoal = Math.max(0.1, Math.min(1, parseFloat(perWeek.toFixed(2))));
              }
            }
            result = await calculator.createWeightLossPlan(formData);
            result.calculationType = 'weightloss';
          } else {
            // BMI计算模式（默认）
            result = await calculator.calculateBMI(formData);
            result.calculationType = 'bmi';
            
            // 依据 BMI 分类生成建议
            if (result && typeof result.bmi === 'number') {
              const advice = [];
              if (result.bmi < 18.5) {
                advice.push('适度增加总热量摄入，优选优质蛋白与复合碳水');
                advice.push('每周进行2-3次力量训练，促进肌肉增长');
                advice.push('关注微量营养素与睡眠，必要时咨询医生/营养师');
              } else if (result.bmi < 24) {
                advice.push('体重处于正常范围，保持均衡饮食与规律运动');
                advice.push('每周150分钟中等强度有氧+2次力量训练');
              } else if (result.bmi < 28) {
                advice.push('适度降低每日热量摄入（建议-300~-500kcal）');
                advice.push('每周≥150分钟有氧运动，配合力量训练以保护肌肉');
                advice.push('控制精制糖、油炸食品与含糖饮料');
              } else {
                advice.push('建议在医生指导下进行体重管理与代谢评估');
                advice.push('逐步建立饮食与运动计划，避免过度节食');
                advice.push('关注血压、血脂、血糖等指标');
              }

              // 高级参数细化建议
              const { age, gender, bodyFat, waist, isPregnant } = this.data.formData || {};
              if (age) {
                const a = Number(age);
                if (!isNaN(a)) {
                  if (a < 18) {
                    advice.push('未成年人以健康成长为先，避免极端节食/减重方案');
                  } else if (a >= 45) {
                    advice.push('建议按年体检，关注血压/血脂/血糖与骨密度');
                  }
                }
              }
              if (gender === 'female') {
                advice.push('女性可关注铁、钙、叶酸等微量营养素摄入');
                if (isPregnant) {
                  advice.push('孕期优先咨询产科医生/营养师，合理增重与均衡饮食');
                }
              }
              if (bodyFat) {
                const bf = Number(bodyFat);
                if (!isNaN(bf)) {
                  if (gender === 'male' && bf >= 25) advice.push('体脂率偏高：增加力量训练与蛋白摄入，降低糖脂高能量零食');
                  if (gender === 'female' && bf >= 32) advice.push('体脂率偏高：循序渐进控制能量，结合有氧+抗阻训练');
                }
              }
              if (waist) {
                const w = Number(waist);
                if (!isNaN(w)) {
                  const riskMale = w >= 90; // cm
                  const riskFemale = w >= 85;
                  if ((gender === 'male' && riskMale) || (gender === 'female' && riskFemale)) {
                    advice.push('腰围偏高：中心性肥胖风险增加，建议重点控制腹部脂肪');
                  }
                }
              }
              result.suggestions = advice;
            }
          }
          break;
        case 'weight-loss-calculator':
          // 减肥计算器已合并到健康计算器中，这里应该不会被调用
          console.warn('weight-loss-calculator 已合并到 health-calculator');
          break;
        case 'house-area-calculator':
          result = await calculator.calculateHouseArea(formData);
          break;
        case 'education-cost-calculator':
          result = await calculator.calculateEducationCosts(formData);
          break;
        case 'wedding-cost-calculator':
          result = await calculator.calculateWeddingCosts(formData);
          break;
        case 'retirement-planning-calculator':
          // 养老规划计算器已合并到退休金计算器中，这里应该不会被调用
          console.warn('retirement-planning-calculator 已合并到 pension-calculator');
          break;
        case 'childcare-cost-calculator':
          result = await calculator.calculateTotalChildcareCost(formData);
          break;
        case 'pet-cost-calculator':
          result = await calculator.calculatePetPurchaseCost(formData);
          break;
        case 'travel-cost-calculator':
          result = await calculator.calculateDomesticTravelCost(formData);
          break;
        case 'carbon-footprint-calculator':
          result = await calculator.calculateCarbonFootprint(formData);
          break;
        default:
          throw new Error('未知的计算器类型');
      }
      
      if (result) {
        this.setData({
          result: result,
          showResult: true
        });
        
        // 添加到历史记录
        this.addToHistory(`${this.data.calculatorTitle}计算结果`, result);
      }
    } catch (error) {
      console.error('生活实用计算器计算失败:', error);
      wx.showToast({
        title: error.message || '计算失败',
        icon: 'error'
      });
    }
  },

  // 计算时间日期计算器
  async calculateDatetime() {
    const { calculatorId, formData } = this.data;
    
    try {
      const CalculatorDatetime = require('../../tools-sub/services/calculator-datetime');
      const calculator = new CalculatorDatetime();
      
      let result = null;
      
      switch (calculatorId) {
        case 'workday-calculator':
          if (!formData.startDate || !formData.endDate) {
            throw new Error('请输入开始日期和结束日期');
          }
          result = calculator.calculateWorkdays(formData.startDate, formData.endDate, formData.customHolidays || []);
          break;

        case 'age-calculator':
          if (!formData.birthDate) {
            throw new Error('请输入出生日期');
          }
          if (formData.birthTime || formData.currentTime) {
            result = calculator.calculateAgeDetailed(
              formData.birthDate,
              formData.currentDate,
              formData.birthTime || '00:00:00',
              formData.currentTime || ''
            );
          } else {
          result = calculator.calculateAge(formData.birthDate, formData.currentDate);
          }
          break;

        case 'countdown-calculator':
          if (!formData.targetDate) {
            throw new Error('请输入目标日期');
          }
          const targetDateTime = formData.targetDate + (formData.targetTime ? ' ' + formData.targetTime : ' 00:00:00');
          result = calculator.calculateCountdown(targetDateTime);
          if (formData.eventName) {
            result.eventName = formData.eventName;
          }
          break;

        case 'timezone-calculator':
          if (!formData.sourceTimezone || !formData.targetTimezone) {
            throw new Error('请选择源时区和目标时区');
          }
          result = await calculator.calculateTimezone(formData.sourceTimezone, formData.targetTimezone, formData.time);
          break;

        case 'menstrual-cycle-calculator':
          if (!formData.lastPeriod) {
            throw new Error('请输入末次月经日期');
          }
          result = calculator.calculateMenstrualCycle(formData.lastPeriod, formData.cycleLength || 28);
          break;

        case 'pregnancy-calculator':
          if (!formData.lastPeriod) {
            throw new Error('请输入末次月经日期');
          }
          result = calculator.calculatePregnancy(formData.lastPeriod);
          break;

        case 'biorhythm-calculator':
          if (!formData.birthDate) {
            throw new Error('请输入出生日期');
          }
          result = calculator.calculateBiorhythm(formData.birthDate);
          break;

        case 'holiday-calculator':
          const year = formData.year || new Date().getFullYear();
          switch (formData.holidayType) {
            case 'legal':
              result = { holidays: calculator.getLegalHolidays(year), type: '法定节假日' };
              break;
            case 'traditional':
              result = { holidays: calculator.getTraditionalHolidays(year), type: '传统节日' };
              break;
            case 'international':
              result = { holidays: calculator.getInternationalHolidays(year), type: '国际节日' };
              break;
            default:
              result = { 
                holidays: [
                  ...calculator.getLegalHolidays(year),
                  ...calculator.getTraditionalHolidays(year),
                  ...calculator.getInternationalHolidays(year)
                ], 
                type: '所有节日' 
              };
          }
          result.year = year;
          break;

        case 'solar-term-calculator':
          const solarYear = formData.year || new Date().getFullYear();
          const terms = calculator.calculateSolarTerms(Number(solarYear));
          result = { 
            year: Number(solarYear),
            solarTerms: terms,
            type: '二十四节气'
          };
          break;

        case 'meeting-time-calculator':
          if (!formData.baseTimezone || !formData.baseTime || !formData.timezones) {
            throw new Error('请填写基准时区、时间和参会时区');
          }
          result = await calculator.calculateMeetingTime(formData.timezones, formData.baseTime);
          result.baseTimezone = formData.baseTimezone;
          break;

        default:
          throw new Error('未知的时间日期计算器类型');
      }
      
      if (result) {
        this.setData({
          result: result,
          showResult: true
        });
        
        // 添加到历史记录
        this.addToHistory(`${this.data.calculatorTitle}计算结果`, result);
      }
    } catch (error) {
      console.error('时间日期计算器计算失败:', error);
      const msg = (error && error.message) ? String(error.message) : '计算失败';
      if (msg.length > 10) {
        wx.showModal({
          title: '提示',
          content: msg,
          showCancel: false
        });
      } else {
        wx.showToast({ title: msg, icon: 'error' });
      }
    }
  },

  // 初始化增强版个税计算器
  async initEnhancedTaxCalculator() {
    try {
      const EnhancedTaxCalculator = require('../../services/calculator-tax-enhanced');
      this.enhancedTaxCalculator = new EnhancedTaxCalculator();
      await this.enhancedTaxCalculator.initialize();

      // 加载地区选项
      const regionalRates = await this.enhancedTaxCalculator.loadRegionalRates();

      this.setData({
        // 增强版个税计算器数据
        enhancedTaxData: {
          monthlyIncome: '',
          selectedRegion: 'default',
          selectedRegionName: '全国默认',
          minBaseAmount: '以当地标准为准',
          regions: regionalRates.regions || [],
          regionList: [
            { code: 'default', name: '全国默认' },
            { code: 'beijing', name: '北京市' },
            { code: 'shanghai', name: '上海市' },
            { code: 'guangzhou', name: '广州市' },
            { code: 'shenzhen', name: '深圳市' },
            { code: 'hangzhou', name: '杭州市' },
            { code: 'nanjing', name: '南京市' },
            { code: 'wuhan', name: '武汉市' },
            { code: 'chengdu', name: '成都市' },
            { code: 'xian', name: '西安市' }
          ],

          // 五险一金设置
          socialInsuranceSettings: {
            useRegionalRates: true,
            // 总费率（用于收缩状态显示）
            totalPersonalRate: "22.2",
            totalCompanyRate: "37.3",
            displayRates: {
              pension: '8.0',
              pensionCompany: '16.0',
              medical: '2.0',
              medicalCompany: '10.0',
              unemployment: '0.2',
              unemploymentCompany: '0.8',
              workInjury: '0.5',
              maternity: '0.8',
              housingFund: '12.0',
              housingFundCompany: '12.0',
              supplementaryHousingFund: '0.0',
              supplementaryHousingFundCompany: '0.0'
            },
            customRates: {
              pension: '',
              pensionCompany: '',
              medical: '',
              medicalCompany: '',
              unemployment: '',
              unemploymentCompany: '',
              workInjury: '',
              maternity: '',
              housingFund: '',
              housingFundCompany: '',
              supplementaryHousingFund: '0',
              supplementaryHousingFundCompany: '0'
            }
          },

          // 专项附加扣除选择
          additionalDeductions: {
            childEducation: { enabled: false, count: 1 },
            continuingEducation: { enabled: false, type: 'academic' },
            seriousIllness: { enabled: false, amount: 0 },
            housingLoanInterest: { enabled: false },
            housingRent: { enabled: false, cityType: 0 },
            elderCare: { enabled: false, isOnlyChild: true, shareAmount: 1000 }
          },

          // 计算结果
          calculationResult: null,
          showDetails: false,

          // 年度计算
          showAnnualCalculation: false,
          annualIncomes: Array(12).fill(''),
          annualResult: null,
          
          // 年度收入设置
          annualIncomeMode: 'unified', // 'unified' 统一收入, 'detailed' 详细设置
          unifiedMonthlyIncome: '', // 统一月收入
          yearEndBonus: '', // 年终奖
          yearEndBonusMonth: 11, // 年终奖发放月份（默认12月，索引11）
          extraIncome: '', // 额外收益
          extraIncomeMonth: 11, // 额外收益发放月份（默认12月，索引11）
          
          // 月份选项
          monthOptions: [
            "1月", "2月", "3月", "4月", "5月", "6月",
            "7月", "8月", "9月", "10月", "11月", "12月"
          ],
          
          // 专项附加扣除展开状态
          showDeductionDetails: false,
          monthlyDeductionExpanded: false, // 月度计算专项附加扣除展开状态

          // UI状态
          activeTab: 'monthly',
          showRegionPicker: false,
          showDeductionDetails: false,
          showDeductionHelpModal: false,
          showMonthDetailModal: false,
          showSocialInsuranceDetails: false, // 默认收缩状态
          showSocialInsuranceHelpModal: false,
          deductionHelpData: {},
          monthDetailData: {},
          socialInsuranceHelpData: {},
          
          // 五险一金汇总费率
          totalPersonalRate: '22.2',
          totalCompanyRate: '37.3',
          
          // 年度计算相关
          annualIncomeMode: 'unified',
          unifiedMonthlyIncome: '',
          yearEndBonus: '',
          extraIncome: '',
          monthlyIncomes: [
            { monthName: '1月', income: '' },
            { monthName: '2月', income: '' },
            { monthName: '3月', income: '' },
            { monthName: '4月', income: '' },
            { monthName: '5月', income: '' },
            { monthName: '6月', income: '' },
            { monthName: '7月', income: '' },
            { monthName: '8月', income: '' },
            { monthName: '9月', income: '' },
            { monthName: '10月', income: '' },
            { monthName: '11月', income: '' },
            { monthName: '12月', income: '' }
          ],
          annualResult: null,
          result: null
        }
      });
      
      // 初始化时更新地区费率显示
      await this.updateRegionalRates('default');
      
      // 计算总费率
      this.calculateTotalRates();
    } catch (error) {
      console.error('初始化增强版个税计算器失败:', error);
    }
  },

  // 初始化投资收益计算器
  async initInvestmentCalculator() {
    try {
      const CalculatorInvestment = require('../../services/calculator-investment');
      this.investmentCalculator = new CalculatorInvestment();

      this.setData({
        calculatorType: 'investment',
        calculatorTitle: '投资收益计算器',
        formData: {
          investmentType: 'a-stock',
          amount: '',
          operation: 'buy',
          investorType: 'standard'
        }
      });

      console.log('投资收益计算器初始化成功');
    } catch (error) {
      console.error('投资收益计算器初始化失败:', error);
      wx.showToast({
        title: '初始化失败',
        icon: 'error'
      });
    }
  },

  // 初始化五险一金计算器 (已迁移到独立模块)
  async initSocialInsuranceCalculator() {
    try {
      if (!SocialInsuranceCalculator) {
        wx.showToast({
          title: '五险一金计算器已迁移',
          icon: 'none'
        });
        return;
      }
      this.socialInsuranceCalculator = new SocialInsuranceCalculator();

      this.setData({
        calculatorType: 'social-insurance',
        calculatorTitle: '五险一金计算器',

        // 五险一金计算器数据
        socialInsuranceData: {
          salary: '',
          selectedRegion: 'beijing',
          regions: this.socialInsuranceCalculator.getSupportedRegions(),
          baseAmount: '',
          industryRisk: 'low',
          housingFundRate: 0.12,
          includeMajorMedical: true,

          // 计算结果
          calculationResult: null,

          // UI状态
          showRegionPicker: false,
          showRiskPicker: false,
          showDetails: false
        }
      });
    } catch (error) {
      console.error('初始化五险一金计算器失败:', error);
    }
  },

  // 初始化医疗保险计算器
  async initMedicalInsuranceCalculator() {
    try {
      const MedicalInsuranceCalculator = require('../../services/calculator-medical-insurance');
      this.medicalInsuranceCalculator = new MedicalInsuranceCalculator();

      // 加载药品分类帮助数据
      const drugCategoriesHelp = drugHelpService.getAllCategoriesBrief();

      this.setData({
        calculatorType: 'medical-insurance',
        calculatorTitle: '医保报销计算器',

        // 医疗保险计算器数据
        medicalInsuranceData: {
          // 基本参数
          totalCost: '',
          insuranceType: 'employee', // employee, resident
          treatmentType: 'outpatient', // outpatient, inpatient, emergency
          hospitalLevel: 'tertiary', // tertiary, secondary, primary
          selectedRegion: 'beijing',
          
          // 显示名称
          selectedInsuranceTypeName: '职工医保',
          selectedTreatmentTypeName: '门诊',
          selectedHospitalLevelName: '三级医院',
          selectedRegionName: '北京',
          
          // 高级参数
          yearlyAccumulated: '',
          yearlyReimbursed: '',
          yearlyPersonalPayment: '',
          
          // 异地就医
          treatmentRegion: '',
          isRegistered: false,
          isEmergency: false,
          
          // 药品分类
          drugCategories: [
            { type: 'A', amount: '' },
            { type: 'B', amount: '' },
            { type: 'C', amount: '' }
          ],
          
          // 选项数据
          regions: [
            { code: 'beijing', name: '北京' },
            { code: 'shanghai', name: '上海' },
            { code: 'guangzhou', name: '广州' }
          ],
          insuranceTypes: [
            { code: 'employee', name: '职工医保' },
            { code: 'resident', name: '居民医保' }
          ],
          treatmentTypes: [
            { code: 'outpatient', name: '门诊' },
            { code: 'inpatient', name: '住院' },
            { code: 'emergency', name: '急诊' }
          ],
          hospitalLevels: [
            { code: 'tertiary', name: '三级医院' },
            { code: 'secondary', name: '二级医院' },
            { code: 'primary', name: '一级医院' }
          ],
          
          // 计算结果
          calculationResult: null,
          
          // UI状态
          showRegionPicker: false,
          showInsuranceTypePicker: false,
          showTreatmentTypePicker: false,
          showHospitalLevelPicker: false,
          showAdvancedOptions: false,
          showDrugCategories: false,
          showRemoteOptions: false,
          showDetails: false,
          
          // 帮助相关状态
          showDrugHelp: false,
          currentDrugHelpCategory: null,
          drugCategoriesHelp: drugCategoriesHelp
        }
      });
    } catch (error) {
      console.error('初始化医疗保险计算器失败:', error);
    }
  },

  // 初始化退休金计算器
  async initPensionCalculator() {
    try {
      const PensionCalculator = require('../../calculator-sub/services/calculator-pension');
      this.pensionCalculator = new PensionCalculator();

      this.setData({
        calculatorType: 'pension-calculator',
        calculatorTitle: '退休金计算器',

        // 退休金计算器数据
        pensionData: {
          // 基本参数
          currentAge: '',
          retirementAge: 60,
          paymentYears: '',
          currentSalary: '',
          averageIndexedSalary: '',
          socialAverageSalary: '',
          personalAccountBalance: '',
          
          // 地区选择
          selectedRegion: 'beijing',
          regionIndex: 0,
          regions: [
            { code: 'national', name: '全国平均', description: '适用于未列出的其他地区' },
            { code: 'beijing', name: '北京市', description: '一线城市，高收入水平' },
            { code: 'shanghai', name: '上海市', description: '一线城市，高收入水平' },
            { code: 'guangzhou', name: '广州市', description: '一线城市，中高收入水平' },
            { code: 'shenzhen', name: '深圳市', description: '一线城市，最高收入水平' },
            { code: 'hangzhou', name: '杭州市', description: '新一线城市，中高收入水平' },
            { code: 'nanjing', name: '南京市', description: '新一线城市，中等收入水平' },
            { code: 'wuhan', name: '武汉市', description: '新一线城市，中等收入水平' },
            { code: 'chengdu', name: '成都市', description: '新一线城市，中等收入水平' },
            { code: 'xian', name: '西安市', description: '新一线城市，中等收入水平' },
            { code: 'suzhou', name: '苏州市', description: '新一线城市，中高收入水平' }
          ],
          
          // 缴费策略
          paymentStrategy: 'average',
          strategyIndex: 1,
          paymentStrategies: [
            { code: 'minimum', name: '最低基数缴费' },
            { code: 'average', name: '平均工资缴费' },
            { code: 'maximum', name: '最高基数缴费' }
          ],
          
          // 预测参数
          salaryGrowthRate: 0.05,
          salaryGrowthRateDisplay: '5.0',
          inflationRate: 0.025,
          inflationRateDisplay: '2.5',
          
          // 计算结果
          calculationResult: null,
          predictionResult: null,
          
          // UI状态
          showRegionPicker: false,
          showStrategyPicker: false,
          showRetirementAgePicker: false,
          showAdvancedOptions: false,
          showPredictionOptions: false,
          showDetails: false,
          
          // 退休年龄选项
          retirementAgeIndex: 2,
          retirementAges: [
            { value: 50, label: '50岁（女工人）' },
            { value: 55, label: '55岁（女干部）' },
            { value: 60, label: '60岁（男性）' },
            { value: 65, label: '65岁（延迟退休）' }
          ],
          
          // 帮助弹窗状态
          showIndexedSalaryHelp: false,
          showSocialSalaryHelp: false,
          showPaymentStrategyHelp: false,
          showInflationRateHelp: false
        }
      });
    } catch (error) {
      console.error('初始化退休金计算器失败:', error);
    }
  },

  // 增强版个税计算器方法
  onEnhancedIncomeInput(e) {
    this.setData({
      'enhancedTaxData.monthlyIncome': e.detail.value
    });
  },

  onRegionChange(e) {
    const regionIndex = e.detail.value;
    const selectedRegion = this.data.enhancedTaxData.regions[regionIndex];
    this.setData({
      'enhancedTaxData.selectedRegion': selectedRegion.code,
      'enhancedTaxData.showRegionPicker': false
    });
  },

  showRegionPicker() {
    this.setData({
      'enhancedTaxData.showRegionPicker': true
    });
  },

  hideRegionPicker() {
    this.setData({
      'enhancedTaxData.showRegionPicker': false
    });
  },

  // 切换到月度计算
  switchToMonthly() {
    this.setData({
      'enhancedTaxData.activeTab': 'monthly'
    });
  },

  // 切换到年度计算
  switchToAnnual() {
    this.setData({
      'enhancedTaxData.activeTab': 'annual'
    });
  },

  // 切换收入模式
  switchIncomeMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({
      'enhancedTaxData.annualIncomeMode': mode
    });
  },

  // 年度收入输入
  onUnifiedIncomeInput(e) {
    this.setData({
      'enhancedTaxData.unifiedMonthlyIncome': e.detail.value
    });
  },

  onYearEndBonusInput(e) {
    const value = e.detail.value;
    this.setData({
      'enhancedTaxData.yearEndBonus': value
    });
    
    // 如果有值，触发重新计算
    if (value && Number(value) > 0) {
      this.debounceCalculateAnnual();
    }
  },

  onExtraIncomeInput(e) {
    const value = e.detail.value;
    this.setData({
      'enhancedTaxData.extraIncome': value
    });
    
    // 如果有值，触发重新计算
    if (value && Number(value) > 0) {
      this.debounceCalculateAnnual();
    }
  },

  // 年终奖月份变更处理
  onYearEndBonusMonthChange(e) {
    const month = e.detail.value;
    this.setData({
      'enhancedTaxData.yearEndBonusMonth': month
    });
    
    // 触发重新计算
    this.debounceCalculateAnnual();
  },

  // 年终奖月份拖动处理（实时反馈）
  onYearEndBonusMonthChanging(e) {
    const month = e.detail.value;
    this.setData({
      'enhancedTaxData.yearEndBonusMonth': month
    });
  },

  // 其他收入月份变更处理
  onExtraIncomeMonthChange(e) {
    const month = e.detail.value;
    this.setData({
      'enhancedTaxData.extraIncomeMonth': month
    });
    
    // 触发重新计算
    this.debounceCalculateAnnual();
  },

  // 其他收入月份拖动处理（实时反馈）
  onExtraIncomeMonthChanging(e) {
    const month = e.detail.value;
    this.setData({
      'enhancedTaxData.extraIncomeMonth': month
    });
  },

  // 拖动按钮触摸开始
  onBonusButtonTouchStart(e) {
    const { type } = e.currentTarget.dataset;
    this.dragData = {
      type: type,
      startX: e.touches[0].clientX,
      containerWidth: 0
    };
    
    // 获取容器宽度
    const query = wx.createSelectorQuery();
    query.select('.month-tabs-container').boundingClientRect((rect) => {
      if (rect) {
        this.dragData.containerWidth = rect.width;
      }
    }).exec();
  },

  // 拖动按钮触摸移动
  onBonusButtonTouchMove(e) {
    if (!this.dragData) return;
    
    const currentX = e.touches[0].clientX;
    const deltaX = currentX - this.dragData.startX;
    
    if (this.dragData.containerWidth > 0) {
      // 计算新的月份位置
      const monthWidth = this.dragData.containerWidth / 12;
      const newMonth = Math.round(deltaX / monthWidth);
      const currentMonth = this.dragData.type === 'yearEndBonus' ? 
        this.data.enhancedTaxData.yearEndBonusMonth : 
        this.data.enhancedTaxData.extraIncomeMonth;
      
      let targetMonth = currentMonth + newMonth;
      targetMonth = Math.max(0, Math.min(11, targetMonth)); // 限制在0-11范围内
      
      // 实时更新位置
      const key = this.dragData.type === 'yearEndBonus' ? 
        'enhancedTaxData.yearEndBonusMonth' : 
        'enhancedTaxData.extraIncomeMonth';
      
      this.setData({
        [key]: targetMonth
      });
    }
  },

  // 拖动按钮触摸结束
  onBonusButtonTouchEnd(e) {
    if (!this.dragData) return;
    
    // 触发重新计算
    this.debounceCalculateAnnual();
    
    // 清理拖动数据
    this.dragData = null;
  },

  onMonthlyIncomeInput(e) {
    const month = e.currentTarget.dataset.month;
    const key = `enhancedTaxData.monthlyIncomes[${month}].income`;
    this.setData({
      [key]: e.detail.value
    });
  },

  selectRegion(e) {
    const { code, name } = e.currentTarget.dataset;
    
    // 更新地区选择
    this.setData({
      'enhancedTaxData.selectedRegion': code,
      'enhancedTaxData.selectedRegionName': name,
      'enhancedTaxData.showRegionPicker': false
    });
    
    // 如果使用地区费率，更新默认值
    if (this.data.enhancedTaxData.socialInsuranceSettings.useRegionalRates) {
      this.updateRegionalRates(code);
    }
  },

  // 更新地区费率
  async updateRegionalRates(regionCode) {
    try {
      if (!this.enhancedTaxCalculator) {
        await this.initEnhancedTaxCalculator();
      }
      
      const regionalRates = this.enhancedTaxCalculator.getRegionalInsuranceRates(regionCode);
      
      // 获取最低缴纳基数
      let minBaseAmount = '以当地标准为准';
      if (regionalRates.minBase) {
        minBaseAmount = `${regionalRates.minBase.toLocaleString()}元`;
      }
      
      // 更新显示的费率值（仅用于显示，不影响自定义费率）
      this.setData({
        'enhancedTaxData.socialInsuranceSettings.displayRates': {
          pension: (regionalRates.pension * 100).toFixed(1),
          pensionCompany: ((regionalRates.pensionCompany || regionalRates.pension * 2) * 100).toFixed(1),
          medical: (regionalRates.medical * 100).toFixed(1),
          medicalCompany: ((regionalRates.medicalCompany || regionalRates.medical * 5) * 100).toFixed(1),
          unemployment: (regionalRates.unemployment * 100).toFixed(1),
          unemploymentCompany: ((regionalRates.unemploymentCompany || regionalRates.unemployment * 4) * 100).toFixed(1),
          housingFund: (regionalRates.housingFund * 100).toFixed(1),
          housingFundCompany: ((regionalRates.housingFundCompany || regionalRates.housingFund) * 100).toFixed(1),
          supplementaryHousingFund: ((regionalRates.supplementaryHousingFund || 0) * 100).toFixed(1),
          supplementaryHousingFundCompany: ((regionalRates.supplementaryHousingFundCompany || 0) * 100).toFixed(1)
        },
        'enhancedTaxData.minBaseAmount': minBaseAmount
      });
      
      // 更新总费率
      this.calculateTotalRates();
    } catch (error) {
      console.error('更新地区费率失败:', error);
    }
  },

  toggleDeduction(e) {
    const { type } = e.currentTarget.dataset;
    const key = `enhancedTaxData.additionalDeductions.${type}.enabled`;
    const currentValue = this.data.enhancedTaxData.additionalDeductions[type].enabled;

    this.setData({
      [key]: !currentValue
    });
  },

  setDeductionParam(e) {
    const { type, param } = e.currentTarget.dataset;
    let value = e.detail.value;

    // 处理picker选择
    if (e.detail.value !== undefined && Array.isArray(e.detail.value)) {
      if (param === 'type') {
        value = e.detail.value[0] === 0 ? 'academic' : 'professional';
      } else if (param === 'cityTier') {
        const tiers = ['tier1', 'tier2', 'tier3'];
        value = tiers[e.detail.value[0]];
      }
    } else if (param === 'isOnlyChild') {
      value = e.detail.value;
    } else if (param === 'count' || param === 'amount' || param === 'shareAmount') {
      value = Number(value);
    }

    const key = `enhancedTaxData.additionalDeductions.${type}.${param}`;
    this.setData({
      [key]: value
    });
  },

  toggleRegionalRates() {
    this.setData({
      'enhancedTaxData.socialInsuranceSettings.useRegionalRates': !this.data.enhancedTaxData.socialInsuranceSettings.useRegionalRates
    });
  },

  setCustomRate(e) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    const key = `enhancedTaxData.socialInsuranceSettings.customRates.${type}`;

    this.setData({
      [key]: value
    });
  },



  async calculateEnhancedTax() {
    try {
      if (!this.enhancedTaxCalculator) {
        await this.initEnhancedTaxCalculator();
      }

      const { enhancedTaxData } = this.data;

      if (!enhancedTaxData.monthlyIncome) {
        wx.showToast({
          title: '请输入月收入',
          icon: 'none'
        });
        return;
      }

      // 显示加载状态
      wx.showLoading({
        title: '计算中...'
      });

      const params = {
        monthlyIncome: Number(enhancedTaxData.monthlyIncome),
        region: enhancedTaxData.selectedRegion,
        socialInsuranceOptions: {},
        additionalDeductionSelections: enhancedTaxData.additionalDeductions,
        customSocialInsuranceRates: enhancedTaxData.socialInsuranceSettings.useRegionalRates ? {} : this.getCustomRates()
      };

      const result = this.enhancedTaxCalculator.calculateDetailedMonthlyTax(params);

      // 格式化所有数值
      await this.formatTaxResult(result);

      // 添加调试信息
      console.log('计算结果:', result);

      this.setData({
        'enhancedTaxData.result': result
      });

      wx.hideLoading();

    } catch (error) {
      console.error('计算失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '计算失败，请检查输入',
        icon: 'none'
      });
    }
  },

  // 格式化税务计算结果，避免在WXML中使用复杂表达式
  async formatTaxResult(result) {
    try {
      // 格式化主要数值
      if (typeof result.afterTaxIncome === 'number') {
        result.afterTaxIncomeFormatted = result.afterTaxIncome.toFixed(2);
      }
      if (typeof result.tax === 'number') {
        result.taxFormatted = result.tax.toFixed(2);
        result.taxAmountFormatted = result.tax.toFixed(2); // 添加taxAmountFormatted字段
      }
      if (typeof result.monthlyIncome === 'number') {
        result.monthlyIncomeFormatted = result.monthlyIncome.toFixed(2);
      }
      if (typeof result.taxableIncome === 'number') {
        result.taxableIncomeFormatted = result.taxableIncome.toFixed(2);
      }
      
      // 格式化五险一金总额
      if (typeof result.socialInsuranceTotal === 'number') {
        result.socialInsuranceFormatted = result.socialInsuranceTotal.toFixed(2);
      } else if (result.socialInsurance && typeof result.socialInsurance.totalAmount === 'number') {
        result.socialInsuranceFormatted = result.socialInsurance.totalAmount.toFixed(2);
      } else {
        // 如果没有五险一金数据，计算默认值
        const monthlyIncome = result.monthlyIncome || 0;
        const defaultSocialInsurance = monthlyIncome * 0.222; // 个人缴费约22.2%
        result.socialInsuranceFormatted = defaultSocialInsurance.toFixed(2);
      }

      // 格式化百分比
      if (typeof result.effectiveRate === 'number') {
        result.effectiveRatePercent = (result.effectiveRate * 100).toFixed(2);
      }
      if (typeof result.marginalRate === 'number') {
        result.marginalRatePercent = (result.marginalRate * 100).toFixed(0);
      }

      // 格式化扣除详情
      if (result.deductionDetails && result.deductionDetails.basicDeduction && typeof result.deductionDetails.basicDeduction.amount === 'number') {
        result.deductionDetails.basicDeduction.amountFormatted = result.deductionDetails.basicDeduction.amount.toFixed(2);
      }
    } catch (error) {
      console.error('格式化主要数值时出错:', error);
    }

    try {
      // 格式化社保详情，并获取企业缴费数据
      if (result.socialInsurance) {
        if (typeof result.socialInsurance.totalAmount === 'number') {
          result.socialInsurance.totalAmountFormatted = result.socialInsurance.totalAmount.toFixed(2);
        }

        // 使用五险一金计算器获取完整的个人和企业缴费数据
        await this.enhanceSocialInsuranceDetails(result);
      }
    } catch (error) {
      console.error('格式化社保详情时出错:', error);
    }

    try {
      // 格式化专项附加扣除
      if (result.additionalDeductions) {
        if (typeof result.additionalDeductions.totalMonthlyAmount === 'number') {
          result.additionalDeductions.totalMonthlyAmountFormatted = result.additionalDeductions.totalMonthlyAmount.toFixed(2);
        }
        if (result.additionalDeductions.summary && Array.isArray(result.additionalDeductions.summary)) {
          result.additionalDeductions.summary.forEach(item => {
            if (typeof item.monthlyAmount === 'number') {
              item.monthlyAmountFormatted = item.monthlyAmount.toFixed(2);
            }
          });
        }
      }
    } catch (error) {
      console.error('格式化专项附加扣除时出错:', error);
    }

    try {
      // 格式化年度结果
      if (result.annualResult && result.annualResult.summary) {
        const summary = result.summary;
        if (typeof summary.totalIncome === 'number') {
          summary.totalIncomeFormatted = summary.totalIncome.toFixed(2);
        }
        if (typeof summary.totalTax === 'number') {
          summary.totalTaxFormatted = summary.totalTax.toFixed(2);
        }
        if (typeof summary.totalAfterTax === 'number') {
          summary.totalAfterTaxFormatted = summary.totalAfterTax.toFixed(2);
        }
        if (typeof summary.averageAfterTaxIncome === 'number') {
          summary.averageAfterTaxIncomeFormatted = summary.averageAfterTaxIncome.toFixed(2);
        }

        if (result.annualResult.monthlyDetails && Array.isArray(result.annualResult.monthlyDetails)) {
          result.annualResult.monthlyDetails.forEach(item => {
            if (typeof item.monthlyIncome === 'number') {
              item.monthlyIncomeFormatted = item.monthlyIncome.toFixed(2);
            }
            if (typeof item.tax === 'number') {
              item.taxFormatted = item.tax.toFixed(2);
            }
            if (typeof item.afterTaxIncome === 'number') {
              item.afterTaxIncomeFormatted = item.afterTaxIncome.toFixed(2);
            }
          });
        }
      }
    } catch (error) {
      console.error('格式化年度结果时出错:', error);
    }
  },

  // 增强社保详情，添加企业缴费数据
  async enhanceSocialInsuranceDetails(result) {
    try {
      // 如果没有初始化五险一金计算器，先初始化
      if (!this.socialInsuranceCalculator) {
        this.socialInsuranceCalculator = new SocialInsuranceCalculator();
      }

      // 使用五险一金计算器获取完整数据
      const fullSocialInsuranceResult = this.socialInsuranceCalculator.calculateSocialInsurance({
        salary: result.monthlyIncome,
        region: 'beijing', // 默认使用北京，后续可以根据用户选择调整
        baseAmount: result.monthlyIncome
      });

      // 处理社保详情：如果是对象，转换为数组
      let detailsArray = [];

      if (result.socialInsurance.details) {
        if (Array.isArray(result.socialInsurance.details)) {
          detailsArray = result.socialInsurance.details;
        } else if (typeof result.socialInsurance.details === 'object') {
          detailsArray = Object.values(result.socialInsurance.details);
        }
      }

      // 增强每个详情项，添加企业缴费数据
      const enhancedDetails = detailsArray.map(item => {
        // 根据保险类型匹配五险一金计算器的结果
        let companyData = null;

        if (item.name.includes('养老')) {
          companyData = fullSocialInsuranceResult.pension;
        } else if (item.name.includes('医疗')) {
          companyData = fullSocialInsuranceResult.medical;
        } else if (item.name.includes('失业')) {
          companyData = fullSocialInsuranceResult.unemployment;
        } else if (item.name.includes('公积金')) {
          companyData = fullSocialInsuranceResult.housingFund;
        }

        return {
          ...item,
          // 个人缴费数据（格式化）
          personalRate: typeof item.rate === 'number' ? (item.rate * 100).toFixed(2) : '0.00',
          personalAmount: typeof item.amount === 'number' ? item.amount.toFixed(2) : '0.00',

          // 企业缴费数据（从五险一金计算器获取）
          companyRate: companyData ? (companyData.companyRate * 100).toFixed(2) : '0.00',
          companyAmount: companyData ? companyData.companyAmount.toFixed(2) : '0.00',

          // 保持向后兼容
          ratePercent: typeof item.rate === 'number' ? (item.rate * 100).toFixed(2) : '0.00',
          amountFormatted: typeof item.amount === 'number' ? item.amount.toFixed(2) : '0.00'
        };
      });

      // 更新社保详情
      result.socialInsurance.details = enhancedDetails;

      // 添加企业缴费总额
      result.socialInsurance.totalCompanyAmount = fullSocialInsuranceResult.totalCompanyAmount;
      result.socialInsurance.totalCompanyAmountFormatted = fullSocialInsuranceResult.totalCompanyAmount.toFixed(2);

    } catch (error) {
      console.error('增强社保详情时出错:', error);

      // 如果增强失败，使用原有的简单格式化逻辑
      if (result.socialInsurance.details) {
        let detailsArray;

        if (Array.isArray(result.socialInsurance.details)) {
          detailsArray = result.socialInsurance.details;
        } else if (typeof result.socialInsurance.details === 'object') {
          detailsArray = Object.values(result.socialInsurance.details);
        }

        if (detailsArray && Array.isArray(detailsArray)) {
          detailsArray.forEach(item => {
            if (typeof item.rate === 'number') {
              item.ratePercent = (item.rate * 100).toFixed(2);
            }
            if (typeof item.amount === 'number') {
              item.amountFormatted = item.amount.toFixed(2);
            }
          });

          result.socialInsurance.details = detailsArray;
        }
      }
    }
  },

  getCustomRates() {
    const rates = {};
    const customRates = this.data.enhancedTaxData.socialInsuranceSettings.customRates;

    Object.keys(customRates).forEach(key => {
      if (customRates[key]) {
        rates[key] = Number(customRates[key]) / 100;
      }
    });

    return rates;
  },

  toggleDetails() {
    this.setData({
      'enhancedTaxData.showDetails': !this.data.enhancedTaxData.showDetails
    });
  },

  switchToAnnual() {
    this.setData({
      'enhancedTaxData.activeTab': 'annual',
      'enhancedTaxData.annualIncomes': Array(12).fill(this.data.enhancedTaxData.monthlyIncome || '')
    });
  },

  switchToMonthly() {
    this.setData({
      'enhancedTaxData.activeTab': 'monthly'
    });
  },

  setAnnualIncome(e) {
    const { month } = e.currentTarget.dataset;
    const value = e.detail.value;
    const annualIncomes = [...this.data.enhancedTaxData.annualIncomes];
    annualIncomes[month] = value;

    this.setData({
      'enhancedTaxData.annualIncomes': annualIncomes
    });
  },

  // 切换年度收入模式
  toggleAnnualIncomeMode() {
    const currentMode = this.data.enhancedTaxData.annualIncomeMode;
    const newMode = currentMode === 'unified' ? 'detailed' : 'unified';
    
    this.setData({
      'enhancedTaxData.annualIncomeMode': newMode
    });
    
    // 如果切换到统一模式，使用统一收入填充所有月份
    if (newMode === 'unified') {
      this.fillUnifiedIncome();
    }
  },

  // 使用统一收入填充所有月份
  fillUnifiedIncome() {
    const unifiedIncome = this.data.enhancedTaxData.unifiedMonthlyIncome || '';
    this.setData({
      'enhancedTaxData.annualIncomes': Array(12).fill(unifiedIncome)
    });
  },

  // 设置统一月收入
  setUnifiedMonthlyIncome(e) {
    const value = e.detail.value;
    this.setData({
      'enhancedTaxData.unifiedMonthlyIncome': value
    });
    
    // 自动填充到所有月份
    this.setData({
      'enhancedTaxData.annualIncomes': Array(12).fill(value)
    });
  },

  // 设置年终奖
  setYearEndBonus(e) {
    this.setData({
      'enhancedTaxData.yearEndBonus': e.detail.value
    });
  },

  // 设置额外收益
  setExtraIncome(e) {
    this.setData({
      'enhancedTaxData.extraIncome': e.detail.value
    });
  },

  // 设置年终奖发放月份
  setYearEndBonusMonth(e) {
    this.setData({
      'enhancedTaxData.yearEndBonusMonth': e.detail.value
    });
  },

  // 设置额外收益发放月份
  setExtraIncomeMonth(e) {
    this.setData({
      'enhancedTaxData.extraIncomeMonth': e.detail.value
    });
  },

  // 切换专项附加扣除展开状态
  toggleDeductionDetails() {
    this.setData({
      'enhancedTaxData.showDeductionDetails': !this.data.enhancedTaxData.showDeductionDetails
    });
  },

  // 显示专项附加扣除帮助
  showDeductionHelp(e) {
    const type = e.currentTarget.dataset.type;
    const helpData = this.getDeductionHelpInfo(type);
    
    this.setData({
      'enhancedTaxData.showDeductionHelpModal': true,
      'enhancedTaxData.deductionHelpData': helpData
    });
  },

  // 隐藏专项附加扣除帮助
  hideDeductionHelp() {
    this.setData({
      'enhancedTaxData.showDeductionHelpModal': false
    });
  },

  // 隐藏专项附加扣除帮助
  hideDeductionHelp() {
    this.setData({
      'enhancedTaxData.showDeductionHelpModal': false
    });
  },

  // 获取专项附加扣除帮助数据
  getDeductionHelpData(type) {
    const helpTexts = {
      childEducation: {
        title: '子女教育',
        content: '纳税人的子女接受全日制学历教育的相关支出，按照每个子女每月1000元的标准定额扣除。学历教育包括义务教育（小学、初中教育）、高中阶段教育（普通高中、中等职业、技工教育）、高等教育（大学专科、大学本科、硕士研究生、博士研究生教育）。'
      },
      continuingEducation: {
        title: '继续教育',
        content: '纳税人在中国境内接受学历（学位）继续教育的支出，在学历（学位）教育期间按照每月400元定额扣除。同一学历（学位）继续教育的扣除期限不能超过48个月。纳税人接受技能人员职业资格继续教育、专业技术人员职业资格继续教育的支出，在取得相关证书的当年，按照3600元定额扣除。'
      },
      seriousIllness: {
        title: '大病医疗',
        content: '在一个纳税年度内，纳税人发生的与基本医保相关的医药费用支出，扣除医保报销后个人负担（指医保目录范围内的自付部分）累计超过15000元的部分，由纳税人在办理年度汇算清缴时，在80000元限额内据实扣除。'
      },
      housingLoanInterest: {
        title: '住房贷款利息',
        content: '纳税人本人或者配偶单独或者共同使用商业银行或者住房公积金个人住房贷款为本人或者其配偶购买中国境内住房，发生的首套住房贷款利息支出，在实际发生贷款利息的年度，按照每月1000元的标准定额扣除，扣除期限最长不超过240个月。'
      },
      housingRent: {
        title: '住房租金',
        content: '纳税人在主要工作城市没有自有住房而发生的住房租金支出，可以按照以下标准定额扣除：（一）直辖市、省会（首府）城市、计划单列市以及国务院确定的其他城市，扣除标准为每月1500元；（二）除第一项所列城市以外，市辖区户籍人口超过100万的城市，扣除标准为每月1100元；（三）市辖区户籍人口不超过100万的城市，扣除标准为每月800元。'
      },
      elderCare: {
        title: '赡养老人',
        content: '纳税人赡养一位及以上被赡养人的赡养支出，统一按照以下标准定额扣除：（一）纳税人为独生子女的，按照每月2000元的标准定额扣除；（二）纳税人为非独生子女的，由其与兄弟姐妹分摊每月2000元的扣除额度，每人分摊的额度不能超过每月1000元。'
      }
    };

    return helpTexts[type] || { title: '帮助', content: '暂无帮助信息' };
  },



  // 使用相同收入填充
  fillSameIncome() {
    const income = this.data.enhancedTaxData.unifiedMonthlyIncome || '20000';
    const monthlyIncomes = this.data.enhancedTaxData.monthlyIncomes.map(item => ({
      ...item,
      income: income
    }));
    
    this.setData({
      'enhancedTaxData.monthlyIncomes': monthlyIncomes
    });
  },

  // 切换五险一金详情展开状态
  toggleSocialInsuranceDetails() {
    this.setData({
      'enhancedTaxData.showSocialInsuranceDetails': !this.data.enhancedTaxData.showSocialInsuranceDetails
    });
  },

  // 显示五险一金帮助
  showSocialInsuranceHelp(e) {
    const type = e.currentTarget.dataset.type;
    console.log('显示五险一金帮助，类型:', type);
    
    const helpData = this.getSocialInsuranceHelpData(type);
    console.log('帮助数据:', helpData);
    
    this.setData({
      'enhancedTaxData.showSocialInsuranceHelpModal': true,
      'enhancedTaxData.socialInsuranceHelpData': helpData
    });
  },

  // 隐藏五险一金帮助
  hideSocialInsuranceHelp() {
    this.setData({
      'enhancedTaxData.showSocialInsuranceHelpModal': false
    });
  },

  // 获取五险一金帮助数据
  getSocialInsuranceHelpData(type) {
    const { enhancedTaxData } = this.data;
    const monthlyIncome = parseFloat(enhancedTaxData.monthlyIncome) || 20000;
    
    const helpTexts = {
      pension: {
        title: '养老保险',
        content: '用于职工退休后的基本生活保障，个人账户部分归个人所有。缴费满15年且达到法定退休年龄后可按月领取养老金。',
        personalRate: enhancedTaxData.socialInsuranceSettings.displayRates.pension || '8.0',
        companyRate: enhancedTaxData.socialInsuranceSettings.displayRates.pensionCompany || '16.0',
        personalAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.pension) || 8.0) / 100).toFixed(2),
        companyAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.pensionCompany) || 16.0) / 100).toFixed(2),
        monthlyBalance: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.pension) || 8.0) / 100).toFixed(2)
      },
      medical: {
        title: '医疗保险',
        content: '用于职工医疗费用报销，个人账户可用于门诊和购药。住院医疗费用按比例报销，减轻个人医疗负担。',
        personalRate: enhancedTaxData.socialInsuranceSettings.displayRates.medical || '2.0',
        companyRate: enhancedTaxData.socialInsuranceSettings.displayRates.medicalCompany || '10.0',
        personalAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.medical) || 2.0) / 100).toFixed(2),
        companyAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.medicalCompany) || 10.0) / 100).toFixed(2),
        monthlyBalance: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.medical) || 2.0) / 100 * 0.7).toFixed(2)
      },
      unemployment: {
        title: '失业保险',
        content: '用于职工失业期间的基本生活保障和就业服务。失业后可申请失业保险金，同时享受职业培训等就业服务。',
        personalRate: enhancedTaxData.socialInsuranceSettings.displayRates.unemployment || '0.2',
        companyRate: enhancedTaxData.socialInsuranceSettings.displayRates.unemploymentCompany || '0.8',
        personalAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.unemployment) || 0.2) / 100).toFixed(2),
        companyAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.unemploymentCompany) || 0.8) / 100).toFixed(2),
        monthlyBalance: '0.00'
      },
      workInjury: {
        title: '工伤保险',
        content: '用于职工因工作遭受事故伤害的医疗救治和经济补偿。全部由企业缴费，个人不缴费。发生工伤可享受医疗费用报销和伤残补助。',
        personalRate: '0.0',
        companyRate: enhancedTaxData.socialInsuranceSettings.displayRates.workInjury || '0.5',
        personalAmount: '0.00',
        companyAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.workInjury) || 0.5) / 100).toFixed(2),
        monthlyBalance: '0.00'
      },
      maternity: {
        title: '生育保险',
        content: '用于职工生育期间的医疗费用和生育津贴。全部由企业缴费，个人不缴费。生育时可享受产检、分娩费用报销和生育津贴。',
        personalRate: '0.0',
        companyRate: enhancedTaxData.socialInsuranceSettings.displayRates.maternity || '0.8',
        personalAmount: '0.00',
        companyAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.maternity) || 0.8) / 100).toFixed(2),
        monthlyBalance: '0.00'
      },
      housingFund: {
        title: '住房公积金',
        content: '用于职工购房、建房、翻建、大修自住住房的资金支持。个人和企业同比例缴存，全部归个人所有，可用于购房贷款和租房提取。',
        personalRate: enhancedTaxData.socialInsuranceSettings.displayRates.housingFund || '12.0',
        companyRate: enhancedTaxData.socialInsuranceSettings.displayRates.housingFundCompany || '12.0',
        personalAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.housingFund) || 12.0) / 100).toFixed(2),
        companyAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.housingFundCompany) || 12.0) / 100).toFixed(2),
        monthlyBalance: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.housingFund) || 12.0) / 100 * 2).toFixed(2)
      },
      supplementaryHousingFund: {
        title: '补充公积金',
        content: '在基本公积金基础上的补充缴存，提高住房消费能力。由企业自主决定是否设立，缴存比例和使用方式与基本公积金相同。',
        personalRate: enhancedTaxData.socialInsuranceSettings.displayRates.supplementaryHousingFund || '0.0',
        companyRate: enhancedTaxData.socialInsuranceSettings.displayRates.supplementaryHousingFundCompany || '0.0',
        personalAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.supplementaryHousingFund) || 0.0) / 100).toFixed(2),
        companyAmount: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.supplementaryHousingFundCompany) || 0.0) / 100).toFixed(2),
        monthlyBalance: (monthlyIncome * (parseFloat(enhancedTaxData.socialInsuranceSettings.displayRates.supplementaryHousingFund) || 0.0) / 100 * 2).toFixed(2)
      }
    };

    return helpTexts[type] || { title: '帮助', content: '暂无帮助信息' };
  },

  fillSameIncome() {
    const firstIncome = this.data.enhancedTaxData.annualIncomes[0] || this.data.enhancedTaxData.monthlyIncome || '';
    this.setData({
      'enhancedTaxData.annualIncomes': Array(12).fill(firstIncome)
    });
  },

  // 格式化年度计算结果
  async formatAnnualResult(result) {
    try {
      if (result && result.summary) {
        const summary = result.summary;
        if (typeof summary.totalIncome === 'number') {
          summary.totalIncomeFormatted = summary.totalIncome.toFixed(2);
        }
        if (typeof summary.totalTax === 'number') {
          summary.totalTaxFormatted = summary.totalTax.toFixed(2);
        }
        if (typeof summary.totalAfterTax === 'number') {
          summary.totalAfterTaxFormatted = summary.totalAfterTax.toFixed(2);
        }
        if (typeof summary.averageAfterTaxIncome === 'number') {
          summary.averageAfterTaxIncomeFormatted = summary.averageAfterTaxIncome.toFixed(2);
        }
        
        // 格式化年终奖（从enhancedTaxData获取）
        const { enhancedTaxData } = this.data;
        if (enhancedTaxData.yearEndBonus && Number(enhancedTaxData.yearEndBonus) > 0) {
          summary.yearEndBonusFormatted = Number(enhancedTaxData.yearEndBonus).toFixed(2);
        }
      }

      if (result && result.monthlyDetails && Array.isArray(result.monthlyDetails)) {
        let cumulativeTax = 0;
        let cumulativeBalance = 0;
        let cumulativePersonalInsurance = 0;
        let cumulativeCompanyInsurance = 0;
        
        // 增强每个月的社保详情
        for (let i = 0; i < result.monthlyDetails.length; i++) {
          const item = result.monthlyDetails[i];

          // 格式化基本数值
          if (typeof item.monthlyIncome === 'number') {
            item.monthlyIncomeFormatted = item.monthlyIncome.toFixed(2);
            item.incomeFormatted = item.monthlyIncome.toFixed(2); // 为WXML兼容性添加
            
            // 标记年终奖和额外收益
            const { enhancedTaxData } = this.data;
            if (i === enhancedTaxData.yearEndBonusMonth && enhancedTaxData.yearEndBonus) {
              item.hasYearEndBonus = true;
              item.yearEndBonusAmount = Number(enhancedTaxData.yearEndBonus);
              item.yearEndBonusFormatted = item.yearEndBonusAmount.toFixed(2);
            }
            if (i === enhancedTaxData.extraIncomeMonth && enhancedTaxData.extraIncome) {
              item.hasExtraIncome = true;
              item.extraIncomeAmount = Number(enhancedTaxData.extraIncome);
              item.extraIncomeFormatted = item.extraIncomeAmount.toFixed(2);
            }
          }
          if (typeof item.tax === 'number') {
            item.taxFormatted = item.tax.toFixed(2);
            // 计算累计税额
            cumulativeTax += item.tax;
            item.cumulativeTaxFormatted = cumulativeTax.toFixed(2);
          }
          if (typeof item.afterTaxIncome === 'number') {
            item.afterTaxIncomeFormatted = item.afterTaxIncome.toFixed(2);
            item.afterTaxFormatted = item.afterTaxIncome.toFixed(2); // 为WXML兼容性添加
            // 计算本月结余（累计税后收入）
            cumulativeBalance += item.afterTaxIncome;
            item.monthlyBalanceFormatted = cumulativeBalance.toFixed(2);
          }

          // 增强社保详情
          if (item.socialInsurance) {
            await this.enhanceSocialInsuranceDetailsForMonth(item);
            
            // 计算五险一金累计
            if (typeof item.socialInsurance.totalAmount === 'number') {
              cumulativePersonalInsurance += item.socialInsurance.totalAmount;
              item.socialInsurance.cumulativePersonalAmountFormatted = cumulativePersonalInsurance.toFixed(2);
              
              // 计算五险一金结余总计（累计个人缴费作为结余）
              item.socialInsurance.cumulativeTotalAmountFormatted = cumulativePersonalInsurance.toFixed(2);
            }
            if (typeof item.socialInsurance.totalCompanyAmount === 'number') {
              cumulativeCompanyInsurance += item.socialInsurance.totalCompanyAmount;
              item.socialInsurance.cumulativeCompanyAmountFormatted = cumulativeCompanyInsurance.toFixed(2);
            }
            
            // 为每个详情项添加累计金额（作为结余）
            if (item.socialInsurance.details && Array.isArray(item.socialInsurance.details)) {
              item.socialInsurance.details.forEach(detail => {
                if (typeof detail.personalAmount === 'number') {
                  // 计算从年初到当月该项目的累计缴费
                  let cumulativeForThisItem = 0;
                  for (let j = 0; j <= i; j++) {
                    const monthDetail = result.monthlyDetails[j];
                    if (monthDetail.socialInsurance && monthDetail.socialInsurance.details) {
                      const sameItem = monthDetail.socialInsurance.details.find(d => d.name === detail.name);
                      if (sameItem && typeof sameItem.personalAmount === 'number') {
                        cumulativeForThisItem += sameItem.personalAmount;
                      }
                    }
                  }
                  detail.cumulativePersonalAmountFormatted = cumulativeForThisItem.toFixed(2);
                }
              });
            }
          }
        }
      }
    } catch (error) {
      console.error('格式化年度结果时出错:', error);
    }
  },

  // 为单个月度数据增强社保详情
  async enhanceSocialInsuranceDetailsForMonth(monthData) {
    try {
      // 如果没有初始化五险一金计算器，先初始化
      if (!this.socialInsuranceCalculator) {
        this.socialInsuranceCalculator = new SocialInsuranceCalculator();
      }

      // 使用五险一金计算器获取完整数据
      const fullSocialInsuranceResult = this.socialInsuranceCalculator.calculateSocialInsurance({
        salary: monthData.monthlyIncome,
        region: 'beijing', // 默认使用北京，后续可以根据用户选择调整
        baseAmount: monthData.monthlyIncome
      });

      // 格式化社保总额
      if (typeof monthData.socialInsurance.totalAmount === 'number') {
        monthData.socialInsurance.totalAmountFormatted = monthData.socialInsurance.totalAmount.toFixed(2);
      }

      // 处理社保详情：如果是对象，转换为数组
      let detailsArray = [];
      if (monthData.socialInsurance.details) {
        if (Array.isArray(monthData.socialInsurance.details)) {
          detailsArray = monthData.socialInsurance.details;
        } else if (typeof monthData.socialInsurance.details === 'object') {
          detailsArray = Object.values(monthData.socialInsurance.details);
        }
      }

      // 增强每个详情项，添加企业缴费数据
      const enhancedDetails = detailsArray.map(item => {
        // 根据保险类型匹配五险一金计算器的结果
        let companyData = null;

        if (item.name.includes('养老')) {
          companyData = fullSocialInsuranceResult.pension;
        } else if (item.name.includes('医疗')) {
          companyData = fullSocialInsuranceResult.medical;
        } else if (item.name.includes('失业')) {
          companyData = fullSocialInsuranceResult.unemployment;
        } else if (item.name.includes('公积金')) {
          companyData = fullSocialInsuranceResult.housingFund;
        }

        return {
          ...item,
          // 个人缴费数据（格式化）
          personalRate: typeof item.rate === 'number' ? (item.rate * 100).toFixed(2) : '0.00',
          personalAmount: typeof item.amount === 'number' ? item.amount.toFixed(2) : '0.00',

          // 企业缴费数据（从五险一金计算器获取）
          companyRate: companyData ? (companyData.companyRate * 100).toFixed(2) : '0.00',
          companyAmount: companyData ? companyData.companyAmount.toFixed(2) : '0.00',

          // 保持向后兼容
          ratePercent: typeof item.rate === 'number' ? (item.rate * 100).toFixed(2) : '0.00',
          amountFormatted: typeof item.amount === 'number' ? item.amount.toFixed(2) : '0.00'
        };
      });

      // 更新社保详情
      monthData.socialInsurance.details = enhancedDetails;

      // 添加企业缴费总额
      monthData.socialInsurance.totalCompanyAmount = fullSocialInsuranceResult.totalCompanyAmount;
      monthData.socialInsurance.totalCompanyAmountFormatted = fullSocialInsuranceResult.totalCompanyAmount.toFixed(2);

    } catch (error) {
      console.error('增强月度社保详情时出错:', error);

      // 如果增强失败，使用原有的简单格式化逻辑
      if (monthData.socialInsurance.details) {
        let detailsArray;

        if (Array.isArray(monthData.socialInsurance.details)) {
          detailsArray = monthData.socialInsurance.details;
        } else if (typeof monthData.socialInsurance.details === 'object') {
          detailsArray = Object.values(monthData.socialInsurance.details);
        }

        if (detailsArray && Array.isArray(detailsArray)) {
          detailsArray.forEach(item => {
            if (typeof item.rate === 'number') {
              item.ratePercent = (item.rate * 100).toFixed(2);
            }
            if (typeof item.amount === 'number') {
              item.amountFormatted = item.amount.toFixed(2);
            }
          });

          monthData.socialInsurance.details = detailsArray;
        }
      }
    }
  },

  async calculateAnnualTax() {
    const { enhancedTaxData } = this.data;
    
    // 根据收入模式获取月度收入数据
    let monthlyIncomes = [];
    
    if (enhancedTaxData.annualIncomeMode === 'unified') {
      // 统一收入模式：使用unifiedMonthlyIncome填充12个月
      const unifiedIncome = Number(enhancedTaxData.unifiedMonthlyIncome) || 0;
      monthlyIncomes = Array(12).fill(unifiedIncome);
    } else {
      // 详细设置模式：使用monthlyIncomes数组
      monthlyIncomes = enhancedTaxData.monthlyIncomes.map(item => Number(item.income) || 0);
    }
    
    // 检查是否有收入数据
    const hasMonthlyIncome = monthlyIncomes.some(income => income > 0);
    const hasYearEndBonus = enhancedTaxData.yearEndBonus && Number(enhancedTaxData.yearEndBonus) > 0;
    const hasExtraIncome = enhancedTaxData.extraIncome && Number(enhancedTaxData.extraIncome) > 0;

    if (!hasMonthlyIncome && !hasYearEndBonus && !hasExtraIncome) {
      wx.showToast({
        title: '请输入收入信息',
        icon: 'error'
      });
      return;
    }

    try {
      // 将年终奖和额外收益分配到指定月份
      const finalMonthlyIncomes = [...monthlyIncomes];
      
      // 添加年终奖到指定月份
      if (enhancedTaxData.yearEndBonus && Number(enhancedTaxData.yearEndBonus) > 0) {
        finalMonthlyIncomes[enhancedTaxData.yearEndBonusMonth || 11] += Number(enhancedTaxData.yearEndBonus);
      }
      
      // 添加额外收益到指定月份
      if (enhancedTaxData.extraIncome && Number(enhancedTaxData.extraIncome) > 0) {
        finalMonthlyIncomes[enhancedTaxData.extraIncomeMonth || 11] += Number(enhancedTaxData.extraIncome);
      }

      console.log('年度计算参数:', {
        monthlyIncomes: finalMonthlyIncomes,
        yearEndBonus: Number(enhancedTaxData.yearEndBonus) || 0,
        extraIncome: Number(enhancedTaxData.extraIncome) || 0
      });

      const params = {
        monthlyIncomes: finalMonthlyIncomes,
        yearEndBonus: Number(enhancedTaxData.yearEndBonus) || 0,
        extraIncome: Number(enhancedTaxData.extraIncome) || 0,
        yearEndBonusMonth: enhancedTaxData.yearEndBonusMonth,
        extraIncomeMonth: enhancedTaxData.extraIncomeMonth,
        region: enhancedTaxData.selectedRegion,
        socialInsuranceOptions: {},
        additionalDeductionSelections: enhancedTaxData.additionalDeductions,
        customSocialInsuranceRates: enhancedTaxData.socialInsuranceSettings.useRegionalRates ? {} : this.getCustomRates()
      };

      const result = await this.enhancedTaxCalculator.calculateAnnualAfterTaxIncome(params);

      console.log('年度计算原始结果:', result);

      // 格式化年度结果（异步）
      await this.formatAnnualResult(result);

      console.log('年度计算格式化后结果:', result);

      this.setData({
        'enhancedTaxData.annualResult': result
      });

      console.log('年度计算设置完成，当前数据:', this.data.enhancedTaxData.annualResult);
      
      // 计算成功反馈
      wx.showToast({
        title: '计算完成',
        icon: 'success',
        duration: 1000
      });

    } catch (error) {
      console.error('年度计算失败:', error);
      wx.showToast({
        title: '计算失败，请检查输入',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 显示月度详情
  showMonthDetail(e) {
    const { month } = e.currentTarget.dataset;
    const monthDetail = this.data.enhancedTaxData.annualResult.monthlyDetails[month];

    if (!monthDetail) {
      console.error('月度详情数据不存在:', month);
      return;
    }

    // 计算累计数据
    const monthlyDetails = this.data.enhancedTaxData.annualResult.monthlyDetails;
    let taxCumulative = 0;
    let socialInsuranceCumulative = 0;
    
    // 计算到当前月为止的累计数据
    for (let i = 0; i <= month; i++) {
      if (monthlyDetails[i]) {
        taxCumulative += monthlyDetails[i].tax || 0;
        if (monthlyDetails[i].socialInsurance && monthlyDetails[i].socialInsurance.totalAmount) {
          socialInsuranceCumulative += monthlyDetails[i].socialInsurance.totalAmount;
        }
      }
    }

    // 安全的数据格式化
    const formattedDetail = {
      ...monthDetail,
      monthName: `${month + 1}月`,
      monthlyIncomeFormatted: this.safeFormatNumber(monthDetail.monthlyIncome),
      taxFormatted: this.safeFormatNumber(monthDetail.tax),
      taxCumulativeFormatted: this.safeFormatNumber(taxCumulative),
      afterTaxIncomeFormatted: this.safeFormatNumber(monthDetail.afterTaxIncome),
      taxableIncomeFormatted: this.safeFormatNumber(monthDetail.taxableIncome),
      
      // 年终奖和其他收入标识
      hasYearEndBonus: monthDetail.hasYearEndBonus || false,
      yearEndBonusAmount: monthDetail.yearEndBonusAmount || 0,
      yearEndBonusFormatted: this.safeFormatNumber(monthDetail.yearEndBonusAmount),
      hasExtraIncome: monthDetail.hasExtraIncome || false,
      extraIncomeAmount: monthDetail.extraIncomeAmount || 0,
      extraIncomeFormatted: this.safeFormatNumber(monthDetail.extraIncomeAmount)
    };

    // 格式化五险一金详情
    if (monthDetail.socialInsurance) {
      formattedDetail.socialInsurance = {
        ...monthDetail.socialInsurance,
        totalAmountFormatted: this.safeFormatNumber(monthDetail.socialInsurance.totalAmount),
        totalCumulativeFormatted: this.safeFormatNumber(socialInsuranceCumulative),
        totalCompanyAmountFormatted: this.safeFormatNumber(monthDetail.socialInsurance.totalCompanyAmount)
      };

      // 格式化五险一金详情数组
      if (monthDetail.socialInsurance.details) {
        let detailsArray = [];
        if (Array.isArray(monthDetail.socialInsurance.details)) {
          detailsArray = monthDetail.socialInsurance.details;
        } else if (typeof monthDetail.socialInsurance.details === 'object') {
          detailsArray = Object.values(monthDetail.socialInsurance.details);
        }

        // 计算每个项目的累计数据
        const monthlyDetails = this.data.enhancedTaxData.annualResult.monthlyDetails;
        
        formattedDetail.socialInsurance.details = detailsArray.map(item => {
          // 计算该项目到当前月为止的累计金额
          let personalCumulative = 0;
          let companyCumulative = 0;
          
          for (let i = 0; i <= month; i++) {
            if (monthlyDetails[i] && monthlyDetails[i].socialInsurance && monthlyDetails[i].socialInsurance.details) {
              const monthItem = monthlyDetails[i].socialInsurance.details.find(detail => detail.name === item.name);
              if (monthItem) {
                personalCumulative += monthItem.personalAmount || monthItem.amount || 0;
                companyCumulative += monthItem.companyAmount || 0;
              }
            }
          }
          
          return {
            ...item,
            personalRate: item.personalRate || this.safeFormatNumber(item.rate * 100, "0.0"),
            personalAmount: item.personalAmount || this.safeFormatNumber(item.amount),
            personalAmountFormatted: this.safeFormatNumber(item.personalAmount || item.amount),
            personalCumulativeFormatted: this.safeFormatNumber(personalCumulative),
            companyRate: item.companyRate || "0.0",
            companyAmount: item.companyAmount || "0.00",
            companyAmountFormatted: this.safeFormatNumber(item.companyAmount),
            companyCumulativeFormatted: this.safeFormatNumber(companyCumulative)
          };
        });
      }
    }

    // 格式化专项附加扣除详情
    if (monthDetail.additionalDeductions) {
      formattedDetail.additionalDeductions = {
        ...monthDetail.additionalDeductions,
        totalAmountFormatted: this.safeFormatNumber(monthDetail.additionalDeductions.totalMonthlyAmount || monthDetail.additionalDeductions.totalAmount)
      };
    }

    // 显示详情弹窗
    this.setData({
      'enhancedTaxData.monthDetailData': formattedDetail,
      'enhancedTaxData.showMonthDetailModal': true
    });
  },

  // 隐藏月度详情
  hideMonthDetail() {
    this.setData({
      'enhancedTaxData.showMonthDetailModal': false
    });
  },

  // 显示月度五险一金详情
  showMonthlySocialInsuranceDetail() {
    const result = this.data.enhancedTaxData.result;
    if (!result || !result.socialInsurance) {
      wx.showToast({
        title: '暂无五险一金详情',
        icon: 'none'
      });
      return;
    }

    // 格式化五险一金详情数据
    const socialInsuranceDetail = {
      title: '五险一金详情',
      totalAmount: result.socialInsurance.totalAmount || 0,
      totalAmountFormatted: this.safeFormatNumber(result.socialInsurance.totalAmount),
      details: []
    };

    // 如果有详细信息，格式化显示
    if (result.socialInsurance.details && Array.isArray(result.socialInsurance.details)) {
      socialInsuranceDetail.details = result.socialInsurance.details.map(item => ({
        name: item.name || '未知项目',
        personalRate: item.personalRate || this.safeFormatNumber(item.rate * 100, "0.0"),
        personalAmount: this.safeFormatNumber(item.personalAmount || item.amount),
        companyRate: item.companyRate || "0.0",
        companyAmount: this.safeFormatNumber(item.companyAmount)
      }));
    } else {
      // 如果没有详细信息，使用默认的五险一金结构
      const monthlyIncome = result.monthlyIncome || 0;
      const rates = this.data.enhancedTaxData.socialInsuranceSettings.displayRates;
      
      socialInsuranceDetail.details = [
        {
          name: '养老保险',
          personalRate: rates.pension || '8.0',
          personalAmount: this.safeFormatNumber(monthlyIncome * parseFloat(rates.pension || 8) / 100),
          companyRate: rates.pensionCompany || '16.0',
          companyAmount: this.safeFormatNumber(monthlyIncome * parseFloat(rates.pensionCompany || 16) / 100)
        },
        {
          name: '医疗保险',
          personalRate: rates.medical || '2.0',
          personalAmount: this.safeFormatNumber(monthlyIncome * parseFloat(rates.medical || 2) / 100),
          companyRate: rates.medicalCompany || '10.0',
          companyAmount: this.safeFormatNumber(monthlyIncome * parseFloat(rates.medicalCompany || 10) / 100)
        },
        {
          name: '失业保险',
          personalRate: rates.unemployment || '0.2',
          personalAmount: this.safeFormatNumber(monthlyIncome * parseFloat(rates.unemployment || 0.2) / 100),
          companyRate: rates.unemploymentCompany || '0.8',
          companyAmount: this.safeFormatNumber(monthlyIncome * parseFloat(rates.unemploymentCompany || 0.8) / 100)
        },
        {
          name: '住房公积金',
          personalRate: rates.housingFund || '12.0',
          personalAmount: this.safeFormatNumber(monthlyIncome * parseFloat(rates.housingFund || 12) / 100),
          companyRate: rates.housingFundCompany || '12.0',
          companyAmount: this.safeFormatNumber(monthlyIncome * parseFloat(rates.housingFundCompany || 12) / 100)
        }
      ];
    }

    this.setData({
      'enhancedTaxData.socialInsuranceDetailData': socialInsuranceDetail,
      'enhancedTaxData.showSocialInsuranceDetailModal': true
    });
  },

  // 隐藏月度五险一金详情
  hideMonthlySocialInsuranceDetail() {
    this.setData({
      'enhancedTaxData.showSocialInsuranceDetailModal': false
    });
  },

  // 显示年度五险一金详情
  showAnnualSocialInsuranceDetail() {
    const monthDetailData = this.data.enhancedTaxData.monthDetailData;
    if (!monthDetailData || !monthDetailData.socialInsurance) {
      wx.showToast({
        title: '暂无五险一金详情',
        icon: 'none'
      });
      return;
    }

    // 使用月度详情中的五险一金数据
    const socialInsuranceDetail = {
      title: `${monthDetailData.monthName}五险一金详情`,
      totalAmount: monthDetailData.socialInsurance.totalAmount || 0,
      totalAmountFormatted: monthDetailData.socialInsurance.totalAmountFormatted || '0.00',
      totalCumulative: monthDetailData.socialInsurance.totalCumulative || 0,
      totalCumulativeFormatted: monthDetailData.socialInsurance.totalCumulativeFormatted || '0.00',
      details: monthDetailData.socialInsurance.details || []
    };

    this.setData({
      'enhancedTaxData.annualSocialInsuranceDetailData': socialInsuranceDetail,
      'enhancedTaxData.showAnnualSocialInsuranceDetailModal': true
    });
  },

  // 隐藏年度五险一金详情
  hideAnnualSocialInsuranceDetail() {
    this.setData({
      'enhancedTaxData.showAnnualSocialInsuranceDetailModal': false
    });
  },

  // 安全的数值格式化
  safeFormatNumber(value, defaultValue = "0.00") {
    try {
      if (typeof value === 'number' && !isNaN(value)) {
        return value.toFixed(2);
      }
      if (typeof value === 'string' && !isNaN(parseFloat(value))) {
        return parseFloat(value).toFixed(2);
      }
      return defaultValue;
    } catch (error) {
      console.error('数值格式化错误:', error);
      return defaultValue;
    }
  },

  // 计算五险一金总费率
  calculateTotalRates() {
    const { socialInsuranceSettings } = this.data.enhancedTaxData;
    
    let personalTotal = 0;
    let companyTotal = 0;
    
    if (socialInsuranceSettings.useRegionalRates) {
      // 使用地区费率
      const rates = socialInsuranceSettings.displayRates;
      
      personalTotal = 
        parseFloat(rates.pension || 0) +
        parseFloat(rates.medical || 0) +
        parseFloat(rates.unemployment || 0) +
        parseFloat(rates.housingFund || 0) +
        parseFloat(rates.supplementaryHousingFund || 0);
      
      companyTotal = 
        parseFloat(rates.pensionCompany || 0) +
        parseFloat(rates.medicalCompany || 0) +
        parseFloat(rates.unemploymentCompany || 0) +
        parseFloat(rates.workInjury || 0.5) +
        parseFloat(rates.maternity || 0.8) +
        parseFloat(rates.housingFundCompany || 0) +
        parseFloat(rates.supplementaryHousingFundCompany || 0);
    } else {
      // 使用自定义费率
      const customRates = socialInsuranceSettings.customRates;
      
      personalTotal = 
        parseFloat(customRates.pension || 8) +
        parseFloat(customRates.medical || 2) +
        parseFloat(customRates.unemployment || 0.2) +
        parseFloat(customRates.housingFund || 12) +
        parseFloat(customRates.supplementaryHousingFund || 0);
      
      companyTotal = 
        parseFloat(customRates.pensionCompany || 16) +
        parseFloat(customRates.medicalCompany || 10) +
        parseFloat(customRates.unemploymentCompany || 0.8) +
        parseFloat(customRates.workInjury || 0.5) +
        parseFloat(customRates.maternity || 0.8) +
        parseFloat(customRates.housingFundCompany || 12) +
        parseFloat(customRates.supplementaryHousingFundCompany || 0);
    }
    
    // 更新总费率
    this.setData({
      'enhancedTaxData.socialInsuranceSettings.totalPersonalRate': personalTotal.toFixed(1),
      'enhancedTaxData.socialInsuranceSettings.totalCompanyRate': companyTotal.toFixed(1)
    });
  },

  // 防抖计算年度税务
  debounceCalculateAnnual() {
    if (this.calculateTimer) {
      clearTimeout(this.calculateTimer);
    }
    
    this.calculateTimer = setTimeout(() => {
      this.performanceMonitor.start();
      this.calculateAnnualTax().finally(() => {
        this.performanceMonitor.end('年度计算');
      });
    }, 300);
  },

  // 性能监控工具
  performanceMonitor: {
    startTime: 0,
    
    start() {
      this.startTime = Date.now();
    },
    
    end(operation) {
      const duration = Date.now() - this.startTime;
      console.log(`${operation} 耗时: ${duration}ms`);
      
      if (duration > 500) {
        console.warn(`${operation} 性能警告: 耗时${duration}ms`);
      }
    }
  },

  // 获取专项附加扣除帮助信息
  // 切换月度专项附加扣除展开状态
  toggleMonthlyDeductionExpanded() {
    this.setData({
      'enhancedTaxData.monthlyDeductionExpanded': !this.data.enhancedTaxData.monthlyDeductionExpanded
    });
  },

  // 拖动相关方法
  startDragBonus(e) {
    const { type, month } = e.currentTarget.dataset;
    this.dragData = {
      type: type,
      startMonth: parseInt(month),
      startY: e.touches[0].clientY
    };
  },

  dragBonus(e) {
    if (!this.dragData) return;
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - this.dragData.startY;
    // 计算目标月份（每60px为一个月）
    const monthOffset = Math.round(deltaY / 60);
    let targetMonth = this.dragData.startMonth + monthOffset;
    // 限制在0-11月范围内
    targetMonth = Math.max(0, Math.min(11, targetMonth));
    // 更新显示位置（可以添加视觉反馈）
    if (targetMonth !== this.dragData.currentMonth) {
      this.dragData.currentMonth = targetMonth;
      // 这里可以添加拖动时的视觉反馈
    }
  },

  endDragBonus(e) {
    if (!this.dragData) return;
    const targetMonth = this.dragData.currentMonth || this.dragData.startMonth;
    const { type } = this.dragData;
    
    // 更新月份分配
    if (type === 'yearEndBonus') {
      this.setData({
        'enhancedTaxData.yearEndBonusMonth': targetMonth
      });
    } else if (type === 'extraIncome') {
      this.setData({
        'enhancedTaxData.extraIncomeMonth': targetMonth
      });
    }
    
    // 重新计算年度税务
    this.calculateAnnualTax();
    
    // 清理拖动数据
    this.dragData = null;
  },

  getDeductionHelpInfo(type) {
    const helpData = {
      childEducation: {
        title: '子女教育',
        description: '纳税人的子女接受全日制学历教育的相关支出',
        details: [
          '适用范围：子女年满3岁至博士研究生毕业',
          '扣除标准：每个子女每月1000元',
          '扣除方式：父母可选择由其中一方按扣除标准的100%扣除，也可选择由双方分别按扣除标准的50%扣除',
          '所需资料：子女的学籍信息、入学通知书等'
        ],
        notes: [
          '学前教育阶段：年满3岁的当月至小学入学前一月',
          '义务教育：小学、初中教育',
          '高中阶段教育：普通高中、中等职业、技工教育',
          '高等教育：大学专科、大学本科、硕士研究生、博士研究生教育'
        ]
      },
      continuingEducation: {
        title: '继续教育',
        description: '纳税人在中国境内接受学历(学位)继续教育的支出',
        details: [
          '学历教育：每月400元，最长不超过48个月',
          '职业资格教育：取得证书的当年扣除3600元',
          '扣除方式：由纳税人本人扣除',
          '所需资料：学历教育的学籍信息、职业资格证书等'
        ],
        notes: [
          '学历教育包括：专科、本科、硕士研究生、博士研究生',
          '职业资格包括：技能人员职业资格、专业技术人员职业资格',
          '同一学历教育和职业资格教育不得同时扣除',
          '与子女教育不能同时享受'
        ]
      },
      seriousIllness: {
        title: '大病医疗',
        description: '纳税人在一个纳税年度内发生的医疗费用支出',
        details: [
          '扣除范围：超过15000元的部分',
          '扣除限额：每年最高80000元',
          '扣除方式：在次年3月1日至6月30日汇算清缴时扣除',
          '所需资料：医疗费用票据、医保结算单等'
        ],
        notes: [
          '医疗费用范围：个人负担超过15000元的医药费用支出',
          '可扣除人员：纳税人本人或其配偶、未成年子女',
          '医疗费用包括：住院医疗、特殊病种门诊医疗',
          '不包括：美容整形、减肥、增高等非医疗性质费用'
        ]
      },
      housingLoanInterest: {
        title: '住房贷款利息',
        description: '纳税人本人或其配偶单独或共同使用商业银行或住房公积金个人住房贷款',
        details: [
          '扣除标准：每月1000元',
          '扣除期限：最长不超过240个月',
          '扣除方式：夫妻双方约定，可以选择由其中一方扣除',
          '所需资料：住房贷款合同、贷款还款支出凭证等'
        ],
        notes: [
          '住房要求：纳税人或其配偶购买的中国境内住房',
          '贷款要求：首套住房贷款利息支出',
          '首套住房认定：购买住房享受首套住房贷款利率',
          '与住房租金支出不能同时扣除'
        ]
      },
      housingRent: {
        title: '住房租金',
        description: '纳税人在主要工作城市没有自有住房而发生的住房租金支出',
        details: [
          '直辖市、省会城市、计划单列市：每月1500元',
          '市辖区户籍人口超过100万的城市：每月1100元',
          '市辖区户籍人口不超过100万的城市：每月800元',
          '所需资料：住房租赁合同、支付凭证等'
        ],
        notes: [
          '扣除条件：在主要工作城市没有自有住房',
          '扣除方式：夫妻双方主要工作城市相同的，只能由一方扣除',
          '主要工作城市：纳税人任职受雇的直辖市、计划单列市、副省级城市、地级市等',
          '与住房贷款利息支出不能同时扣除',
          '',
          '【城市分类对应关系】',
          '一线城市 = 直辖市（北京、上海、天津、重庆）',
          '二线城市 = 户籍人口大于100万的城市',
          '其他城市 = 户籍人口小于100万的城市',
          '',
          '注：住房公积金政策也按此分类执行'
        ]
      },
      elderCare: {
        title: '赡养老人',
        description: '纳税人赡养一位及以上被赡养人的赡养支出',
        details: [
          '独生子女：每月2000元',
          '非独生子女：与兄弟姐妹分摊每月2000元，每人分摊额度不超过1000元',
          '扣除方式：可以由赡养人均摊或约定分摊，也可以由被赡养人指定分摊',
          '所需资料：被赡养人身份信息、与纳税人关系证明等'
        ],
        notes: [
          '被赡养人范围：年满60岁的父母，以及子女均已去世的年满60岁的祖父母、外祖父母',
          '分摊方式：均摊、约定分摊或者指定分摊',
          '约定分摊：兄弟姐妹事先约定分摊比例',
          '指定分摊：被赡养人指定分摊比例'
        ]
      }
    };

    return helpData[type] || {
      title: '未知项目',
      description: '暂无相关说明',
      details: [],
      notes: []
    };
  },

  // 重置表单
  onReset() {
    const { calculatorId } = this.data;
    this.initializeCalculator(calculatorId);
    this.setData({
      result: null,
      showResult: false
    });
  },

  // 五险一金计算器方法
  onSocialInsuranceSalaryInput(e) {
    const salary = e.detail.value;
    this.setData({
      'socialInsuranceData.salary': salary,
      'socialInsuranceData.baseAmount': salary // 默认缴费基数等于工资
    });
  },

  onSocialInsuranceBaseAmountInput(e) {
    this.setData({
      'socialInsuranceData.baseAmount': e.detail.value
    });
  },

  onSocialInsuranceRegionChange(e) {
    const regionIndex = e.detail.value;
    const selectedRegion = this.data.socialInsuranceData.regions[regionIndex];

    this.setData({
      'socialInsuranceData.selectedRegion': selectedRegion.code
    });
  },

  onIndustryRiskChange(e) {
    const risks = ['low', 'medium', 'high'];
    this.setData({
      'socialInsuranceData.industryRisk': risks[e.detail.value]
    });
  },

  onHousingFundRateChange(e) {
    this.setData({
      'socialInsuranceData.housingFundRate': parseFloat(e.detail.value) / 100
    });
  },

  onMajorMedicalToggle(e) {
    this.setData({
      'socialInsuranceData.includeMajorMedical': e.detail.value
    });
  },

  // 计算投资收益
  calculateInvestmentReturn() {
    const { investmentType, amount, operation, investorType } = this.data.formData;

    if (!amount || amount <= 0) {
      wx.showToast({
        title: '请输入有效金额',
        icon: 'error'
      });
      return;
    }

    try {
      let result;
      const params = {
        amount: parseFloat(amount),
        operation: operation,
        investorType: investorType
      };

      switch (investmentType) {
        case 'a-stock':
          result = this.investmentCalculator.calculateAStockFees(params);
          break;
        case 'hk-stock':
          result = this.investmentCalculator.calculateHKStockConnectFees(params);
          break;
        case 'us-stock':
          params.shares = Math.floor(parseFloat(amount) / 100); // 假设股价100美元
          result = this.investmentCalculator.calculateUSStockFees(params);
          break;
        case 'fund':
          result = this.investmentCalculator.calculatePublicFundFees(params);
          break;
        default:
          result = this.investmentCalculator.calculateAStockFees(params);
      }

      this.setData({
        result: result,
        showResult: true
      });

      console.log('投资收益计算结果:', result);
    } catch (error) {
      console.error('投资收益计算失败:', error);
      wx.showToast({
        title: '计算失败',
        icon: 'error'
      });
    }
  },

  // 投资收益计算器事件处理方法
  onInvestmentTypeChange(e) {
    const types = ['a-stock', 'hk-stock', 'us-stock', 'fund'];
    this.setData({
      'formData.investmentType': types[e.detail.value]
    });
  },

  onAmountInput(e) {
    this.setData({
      'formData.amount': e.detail.value
    });
  },

  onOperationChange(e) {
    const operations = ['buy', 'sell'];
    this.setData({
      'formData.operation': operations[e.detail.value]
    });
  },

  onInvestorTypeChange(e) {
    const types = ['standard', 'vip', 'premium'];
    this.setData({
      'formData.investorType': types[e.detail.value]
    });
  },

  // 计算五险一金
  calculateSocialInsurance() {
    const { salary, selectedRegion, baseAmount, industryRisk, housingFundRate, includeMajorMedical } = this.data.socialInsuranceData;

    if (!salary || salary <= 0) {
      wx.showToast({
        title: '请输入有效的工资金额',
        icon: 'error'
      });
      return;
    }

    try {
      const result = this.socialInsuranceCalculator.calculateSocialInsurance({
        salary: parseFloat(salary),
        region: selectedRegion,
        baseAmount: parseFloat(baseAmount) || parseFloat(salary),
        industryRisk,
        housingFundRate,
        includeMajorMedical
      });

      this.setData({
        'socialInsuranceData.calculationResult': result,
        showResult: true
      });

      // 保存到历史记录
      this.saveToHistory('五险一金计算', {
        salary: parseFloat(salary),
        region: result.region,
        totalPersonalAmount: result.totalPersonalAmount,
        totalCompanyAmount: result.totalCompanyAmount,
        afterDeductionSalary: result.afterDeductionSalary
      });

    } catch (error) {
      console.error('计算五险一金失败:', error);
      wx.showToast({
        title: error.message || '计算失败',
        icon: 'error'
      });
    }
  },



  // 重置五险一金计算器
  resetSocialInsurance() {
    this.setData({
      'socialInsuranceData.salary': '',
      'socialInsuranceData.baseAmount': '',
      'socialInsuranceData.calculationResult': null,
      showResult: false
    });
  },

  // 医疗保险计算器方法
  onMedicalTotalCostInput(e) {
    this.setData({
      'medicalInsuranceData.totalCost': e.detail.value
    });
  },

  onMedicalYearlyAccumulatedInput(e) {
    this.setData({
      'medicalInsuranceData.yearlyAccumulated': e.detail.value
    });
  },

  onMedicalYearlyReimbursedInput(e) {
    this.setData({
      'medicalInsuranceData.yearlyReimbursed': e.detail.value
    });
  },

  onMedicalYearlyPersonalPaymentInput(e) {
    this.setData({
      'medicalInsuranceData.yearlyPersonalPayment': e.detail.value
    });
  },

  onMedicalTreatmentRegionInput(e) {
    this.setData({
      'medicalInsuranceData.treatmentRegion': e.detail.value
    });
  },

  onMedicalDrugAmountInput(e) {
    const { type } = e.currentTarget.dataset;
    const value = e.detail.value;
    const drugCategories = this.data.medicalInsuranceData.drugCategories;
    
    const updatedCategories = drugCategories.map(category => {
      if (category.type === type) {
        return { ...category, amount: value };
      }
      return category;
    });

    this.setData({
      'medicalInsuranceData.drugCategories': updatedCategories
    });
  },

  onMedicalRegionChange(e) {
    const regionIndex = e.currentTarget.dataset.index;
    const selectedRegion = this.data.medicalInsuranceData.regions[regionIndex];
    this.setData({
      'medicalInsuranceData.selectedRegion': selectedRegion.code,
      'medicalInsuranceData.selectedRegionName': selectedRegion.name,
      'medicalInsuranceData.showRegionPicker': false
    });
  },

  onMedicalInsuranceTypeChange(e) {
    const typeIndex = e.currentTarget.dataset.index;
    const selectedType = this.data.medicalInsuranceData.insuranceTypes[typeIndex];
    this.setData({
      'medicalInsuranceData.insuranceType': selectedType.code,
      'medicalInsuranceData.selectedInsuranceTypeName': selectedType.name,
      'medicalInsuranceData.showInsuranceTypePicker': false
    });
  },

  onMedicalTreatmentTypeChange(e) {
    const typeIndex = e.currentTarget.dataset.index;
    const selectedType = this.data.medicalInsuranceData.treatmentTypes[typeIndex];
    this.setData({
      'medicalInsuranceData.treatmentType': selectedType.code,
      'medicalInsuranceData.selectedTreatmentTypeName': selectedType.name,
      'medicalInsuranceData.showTreatmentTypePicker': false
    });
  },

  onMedicalHospitalLevelChange(e) {
    const levelIndex = e.currentTarget.dataset.index;
    const selectedLevel = this.data.medicalInsuranceData.hospitalLevels[levelIndex];
    this.setData({
      'medicalInsuranceData.hospitalLevel': selectedLevel.code,
      'medicalInsuranceData.selectedHospitalLevelName': selectedLevel.name,
      'medicalInsuranceData.showHospitalLevelPicker': false
    });
  },

  showMedicalRegionPicker() {
    this.setData({
      'medicalInsuranceData.showRegionPicker': true
    });
  },

  hideMedicalRegionPicker() {
    this.setData({
      'medicalInsuranceData.showRegionPicker': false
    });
  },

  showMedicalInsuranceTypePicker() {
    this.setData({
      'medicalInsuranceData.showInsuranceTypePicker': true
    });
  },

  hideMedicalInsuranceTypePicker() {
    this.setData({
      'medicalInsuranceData.showInsuranceTypePicker': false
    });
  },

  showMedicalTreatmentTypePicker() {
    this.setData({
      'medicalInsuranceData.showTreatmentTypePicker': true
    });
  },

  hideMedicalTreatmentTypePicker() {
    this.setData({
      'medicalInsuranceData.showTreatmentTypePicker': false
    });
  },

  showMedicalHospitalLevelPicker() {
    this.setData({
      'medicalInsuranceData.showHospitalLevelPicker': true
    });
  },

  hideMedicalHospitalLevelPicker() {
    this.setData({
      'medicalInsuranceData.showHospitalLevelPicker': false
    });
  },

  toggleMedicalAdvancedOptions() {
    this.setData({
      'medicalInsuranceData.showAdvancedOptions': !this.data.medicalInsuranceData.showAdvancedOptions
    });
  },

  toggleMedicalDrugCategories() {
    this.setData({
      'medicalInsuranceData.showDrugCategories': !this.data.medicalInsuranceData.showDrugCategories
    });
  },

  toggleMedicalRemoteOptions() {
    this.setData({
      'medicalInsuranceData.showRemoteOptions': !this.data.medicalInsuranceData.showRemoteOptions
    });
  },

  onMedicalRegisteredToggle(e) {
    this.setData({
      'medicalInsuranceData.isRegistered': e.detail.value
    });
  },

  onMedicalEmergencyToggle(e) {
    this.setData({
      'medicalInsuranceData.isEmergency': e.detail.value
    });
  },

  // 计算医疗保险报销
  calculateMedicalInsurance() {
    const data = this.data.medicalInsuranceData;
    
    if (!data.totalCost || data.totalCost <= 0) {
      wx.showToast({
        title: '请输入有效的医疗费用',
        icon: 'error'
      });
      return;
    }

    try {
      // 准备计算参数
      const params = {
        insuranceType: data.insuranceType,
        treatmentType: data.treatmentType,
        totalCost: parseFloat(data.totalCost),
        region: data.selectedRegion,
        hospitalLevel: data.hospitalLevel
      };

      // 添加可选参数
      if (data.yearlyAccumulated) {
        params.yearlyAccumulated = parseFloat(data.yearlyAccumulated);
      }
      if (data.yearlyReimbursed) {
        params.yearlyReimbursed = parseFloat(data.yearlyReimbursed);
      }
      if (data.yearlyPersonalPayment) {
        params.yearlyPersonalPayment = parseFloat(data.yearlyPersonalPayment);
      }
      if (data.treatmentRegion) {
        params.treatmentRegion = data.treatmentRegion;
        params.isRegistered = data.isRegistered;
        params.isEmergency = data.isEmergency;
      }

      // 添加药品分类
      const drugCategories = data.drugCategories.filter(category => 
        category.amount && parseFloat(category.amount) > 0
      ).map(category => ({
        type: category.type,
        amount: parseFloat(category.amount)
      }));
      
      if (drugCategories.length > 0) {
        params.drugCategories = drugCategories;
      }

      const result = this.medicalInsuranceCalculator.calculateReimbursement(params);

      // 格式化结果数据
      const formattedResult = {
        ...result,
        reimbursementAmountFormatted: result.reimbursementAmount.toFixed(2),
        personalPaymentFormatted: result.personalPayment.toFixed(2),
        reimbursementRateFormatted: (result.reimbursementRate * 100).toFixed(1),
        deductibleFormatted: result.deductible.toFixed(2),
        totalCostFormatted: result.totalCost.toFixed(2),
        reimbursableAmountFormatted: result.reimbursableAmount ? result.reimbursableAmount.toFixed(2) : '0.00'
      };

      // 格式化药品报销数据
      if (formattedResult.drugReimbursement) {
        const drug = formattedResult.drugReimbursement;
        if (drug.categoryA) {
          drug.categoryA.amountFormatted = drug.categoryA.amount.toFixed(2);
          drug.categoryA.personalPaymentFormatted = (drug.categoryA.personalPayment || 0).toFixed(2);
          drug.categoryA.reimbursementAmountFormatted = (drug.categoryA.reimbursementAmount || drug.categoryA.amount).toFixed(2);
        }
        if (drug.categoryB) {
          drug.categoryB.amountFormatted = drug.categoryB.amount.toFixed(2);
          drug.categoryB.personalPaymentFormatted = (drug.categoryB.personalPayment || drug.categoryB.personalPaymentFirst || 0).toFixed(2);
          drug.categoryB.reimbursementAmountFormatted = (drug.categoryB.reimbursementAmount || drug.categoryB.reimbursableAmount || 0).toFixed(2);
        }
        if (drug.categoryC) {
          drug.categoryC.amountFormatted = drug.categoryC.amount.toFixed(2);
          drug.categoryC.personalPaymentFormatted = (drug.categoryC.personalPayment || drug.categoryC.amount).toFixed(2);
          drug.categoryC.reimbursementAmountFormatted = '0.00';
        }
      }

      // 格式化大病保险数据
      if (formattedResult.catastrophicInsurance && formattedResult.catastrophicInsurance.eligible) {
        const catastrophic = formattedResult.catastrophicInsurance;
        catastrophic.deductibleFormatted = catastrophic.deductible.toFixed(2);
        catastrophic.reimbursementAmountFormatted = catastrophic.reimbursementAmount.toFixed(2);
        catastrophic.reimbursementRateFormatted = (catastrophic.reimbursementRate * 100).toFixed(1);
      }

      // 格式化异地就医数据
      if (formattedResult.remoteReimbursement) {
        const remote = formattedResult.remoteReimbursement;
        remote.reimbursementRateFormatted = (remote.reimbursementRate * 100).toFixed(1);
      }

      this.setData({
        'medicalInsuranceData.calculationResult': formattedResult,
        showResult: true
      });

      // 保存到历史记录
      this.saveToHistory('医保报销计算', {
        totalCost: parseFloat(data.totalCost),
        insuranceType: data.insuranceType,
        treatmentType: data.treatmentType,
        region: data.selectedRegion,
        reimbursementAmount: result.reimbursementAmount,
        personalPayment: result.personalPayment,
        reimbursementRate: result.reimbursementRate
      });

    } catch (error) {
      console.error('计算医疗保险报销失败:', error);
      wx.showToast({
        title: error.message || '计算失败',
        icon: 'error'
      });
    }
  },

  // 重置医疗保险计算器
  resetMedicalInsurance() {
    this.setData({
      'medicalInsuranceData.totalCost': '',
      'medicalInsuranceData.yearlyAccumulated': '',
      'medicalInsuranceData.yearlyReimbursed': '',
      'medicalInsuranceData.yearlyPersonalPayment': '',
      'medicalInsuranceData.treatmentRegion': '',
      'medicalInsuranceData.drugCategories': [
        { type: 'A', amount: '' },
        { type: 'B', amount: '' },
        { type: 'C', amount: '' }
      ],
      'medicalInsuranceData.calculationResult': null,
      showResult: false
    });
  },

  // 显示医疗保险详情
  showMedicalInsuranceDetails() {
    this.setData({
      'medicalInsuranceData.showDetails': true
    });
  },

  // 隐藏医疗保险详情
  hideMedicalInsuranceDetails() {
    this.setData({
      'medicalInsuranceData.showDetails': false
    });
  },

  // 显示药品分类帮助
  showDrugHelp(e) {
    const { category } = e.currentTarget.dataset;
    const helpData = drugHelpService.getCategoryHelp(category);
    
    this.setData({
      'medicalInsuranceData.showDrugHelp': true,
      'medicalInsuranceData.currentDrugHelpCategory': helpData
    });
  },

  // 隐藏药品分类帮助
  hideDrugHelp() {
    this.setData({
      'medicalInsuranceData.showDrugHelp': false,
      'medicalInsuranceData.currentDrugHelpCategory': null
    });
  },

  // 退休金计算器相关方法
  
  // 当前年龄输入
  onPensionCurrentAgeInput(e) {
    this.setData({
      'pensionData.currentAge': e.detail.value
    });
  },

  // 缴费年限输入
  onPensionPaymentYearsInput(e) {
    this.setData({
      'pensionData.paymentYears': e.detail.value
    });
  },

  // 当前月薪输入
  onPensionCurrentSalaryInput(e) {
    this.setData({
      'pensionData.currentSalary': e.detail.value
    });
  },

  // 本人指数化月平均缴费工资输入
  onPensionAverageIndexedSalaryInput(e) {
    this.setData({
      'pensionData.averageIndexedSalary': e.detail.value
    });
  },

  // 社会平均工资输入
  onPensionSocialAverageSalaryInput(e) {
    this.setData({
      'pensionData.socialAverageSalary': e.detail.value
    });
  },

  // 个人账户余额输入
  onPensionPersonalAccountBalanceInput(e) {
    this.setData({
      'pensionData.personalAccountBalance': e.detail.value
    });
  },

  // 工资增长率变化
  onPensionSalaryGrowthRateChange(e) {
    const rate = e.detail.value / 100;
    this.setData({
      'pensionData.salaryGrowthRate': rate,
      'pensionData.salaryGrowthRateDisplay': (e.detail.value).toFixed(1)
    });
  },

  // 通胀率变化
  onPensionInflationRateChange(e) {
    const rate = e.detail.value / 100;
    this.setData({
      'pensionData.inflationRate': rate,
      'pensionData.inflationRateDisplay': (e.detail.value).toFixed(1)
    });
  },



  // 地区选择变化
  onPensionRegionChange(e) {
    const regionIndex = e.detail.value;
    const selectedRegion = this.data.pensionData.regions[regionIndex];
    this.setData({
      'pensionData.regionIndex': regionIndex,
      'pensionData.selectedRegion': selectedRegion.code
    });
  },



  // 退休年龄选择变化
  onPensionRetirementAgeChange(e) {
    const ageIndex = e.detail.value;
    const selectedAge = this.data.pensionData.retirementAges[ageIndex];
    this.setData({
      'pensionData.retirementAgeIndex': ageIndex,
      'pensionData.retirementAge': selectedAge.value
    });
  },

  // 帮助弹窗方法
  
  // 显示本人指数化工资帮助
  showIndexedSalaryHelp() {
    this.setData({
      'pensionData.showIndexedSalaryHelp': true
    });
  },

  // 隐藏本人指数化工资帮助
  hideIndexedSalaryHelp() {
    this.setData({
      'pensionData.showIndexedSalaryHelp': false
    });
  },

  // 显示社会平均工资帮助
  showSocialSalaryHelp() {
    this.setData({
      'pensionData.showSocialSalaryHelp': true
    });
  },

  // 隐藏社会平均工资帮助
  hideSocialSalaryHelp() {
    this.setData({
      'pensionData.showSocialSalaryHelp': false
    });
  },

  // 显示缴费策略帮助
  showPaymentStrategyHelp() {
    this.setData({
      'pensionData.showPaymentStrategyHelp': true
    });
  },

  // 隐藏缴费策略帮助
  hidePaymentStrategyHelp() {
    this.setData({
      'pensionData.showPaymentStrategyHelp': false
    });
  },

  // 显示通胀率帮助
  showInflationRateHelp() {
    this.setData({
      'pensionData.showInflationRateHelp': true
    });
  },

  // 隐藏通胀率帮助
  hideInflationRateHelp() {
    this.setData({
      'pensionData.showInflationRateHelp': false
    });
  },

  // 缴费策略选择变化
  onPensionStrategyChange(e) {
    const strategyIndex = e.detail.value;
    const selectedStrategy = this.data.pensionData.paymentStrategies[strategyIndex];
    this.setData({
      'pensionData.strategyIndex': strategyIndex,
      'pensionData.paymentStrategy': selectedStrategy.code
    });
  },

  // 切换预测选项
  togglePensionPredictionOptions() {
    this.setData({
      'pensionData.showPredictionOptions': !this.data.pensionData.showPredictionOptions
    });
  },

  // 计算退休金
  async calculatePension() {
    const { pensionData } = this.data;
    
    if (!pensionData.paymentYears) {
      wx.showToast({
        title: '请输入缴费年限',
        icon: 'error'
      });
      return;
    }

    try {
      wx.showLoading({
        title: '计算中...'
      });

      const params = {
        retirementAge: pensionData.retirementAge,
        paymentYears: parseInt(pensionData.paymentYears),
        averageIndexedSalary: parseFloat(pensionData.averageIndexedSalary) || undefined,
        socialAverageSalary: parseFloat(pensionData.socialAverageSalary) || undefined,
        personalAccountBalance: parseFloat(pensionData.personalAccountBalance) || undefined,
        region: pensionData.selectedRegion,
        paymentBaseType: pensionData.paymentStrategy,
        // 添加当前年龄和月薪参数，用于智能计算
        currentAge: pensionData.currentAge ? parseInt(pensionData.currentAge) : undefined,
        currentSalary: pensionData.currentSalary ? parseFloat(pensionData.currentSalary) : undefined
      };

      const result = await this.pensionCalculator.calculateTotalPension(params);
      
      // 格式化结果，确保数值有效
      const safeFormat = (value, defaultValue = 0) => {
        const num = Number(value);
        return isNaN(num) ? defaultValue.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) 
                          : num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      };

      const formattedResult = {
        ...result,
        totalPensionFormatted: safeFormat(result.totalPension),
        basicPensionFormatted: safeFormat(result.basicPension),
        personalAccountPensionFormatted: safeFormat(result.personalAccountPension),
        socialAverageSalaryFormatted: safeFormat(result.regionalData?.social_average_salary?.['2023']),
        averageIndexedSalaryFormatted: safeFormat(params.averageIndexedSalary),
        personalAccountBalanceFormatted: safeFormat(params.personalAccountBalance),
        paymentYears: params.paymentYears, // 确保缴费年限正确传递
        retirementAge: params.retirementAge, // 确保退休年龄正确传递
        costBenefitAnalysis: result.costBenefitAnalysis ? {
          ...result.costBenefitAnalysis,
          totalContributionFormatted: safeFormat(result.costBenefitAnalysis.totalContribution)
        } : null
      };

      this.setData({
        'pensionData.calculationResult': formattedResult
      });

      wx.hideLoading();
      wx.showToast({
        title: '计算完成',
        icon: 'success'
      });

    } catch (error) {
      wx.hideLoading();
      console.error('退休金计算失败:', error);
      wx.showToast({
        title: '计算失败',
        icon: 'error'
      });
    }
  },

  // 预测退休金
  async predictPension() {
    const { pensionData } = this.data;
    
    // 更严格的参数验证
    const currentAge = parseInt(pensionData.currentAge);
    const currentSalary = parseFloat(pensionData.currentSalary);
    
    if (!pensionData.currentAge || isNaN(currentAge) || currentAge <= 0) {
      wx.showToast({
        title: '请输入有效的当前年龄',
        icon: 'error'
      });
      return;
    }
    
    if (!pensionData.currentSalary || isNaN(currentSalary) || currentSalary <= 0) {
      wx.showToast({
        title: '请输入有效的当前月薪',
        icon: 'error'
      });
      return;
    }

    try {
      wx.showLoading({
        title: '预测中...'
      });

      const params = {
        currentAge: parseInt(pensionData.currentAge),
        retirementAge: pensionData.retirementAge,
        currentSalary: parseFloat(pensionData.currentSalary),
        salaryGrowthRate: pensionData.salaryGrowthRate,
        inflationRate: pensionData.inflationRate,
        region: pensionData.selectedRegion
      };

      const result = await this.pensionCalculator.predictRetirementPension(params);
      
      // 格式化结果
      const formattedResult = {
        ...result,
        predictedTotalPensionFormatted: result.predictedTotalPension.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        realPurchasingPowerFormatted: result.realPurchasingPower.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      };

      this.setData({
        'pensionData.predictionResult': formattedResult
      });

      wx.hideLoading();
      wx.showToast({
        title: '预测完成',
        icon: 'success'
      });

    } catch (error) {
      wx.hideLoading();
      console.error('退休金预测失败:', error);
      
      // 根据错误类型提供不同的提示
      let errorMessage = '预测失败，请检查输入参数';
      if (error.message.includes('缺少必要参数')) {
        errorMessage = '请填写完整的预测参数';
      } else if (error.message.includes('年龄')) {
        errorMessage = '请检查年龄设置是否合理';
      } else if (error.message.includes('月薪')) {
        errorMessage = '请输入有效的月薪金额';
      } else if (error.message.includes('地区')) {
        errorMessage = '请选择支持的地区';
      }
      
      wx.showToast({
        title: errorMessage,
        icon: 'none',
        duration: 3000
      });
    }
  },

  // 显示退休金详情
  showPensionDetails() {
    this.setData({
      'pensionData.showDetails': true
    });
  },

  // 隐藏退休金详情
  hidePensionDetails() {
    this.setData({
      'pensionData.showDetails': false
    });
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
        default:
          helpContent = { sections: { overview: { content: '暂无帮助信息' } } };
          helpTitle = '帮助信息';
      }
      
      this.setData({
        showHelp: true,
        helpContent: helpContent,
        helpTitle: helpTitle
      });
    } catch (error) {
      console.error('加载帮助文档失败:', error);
      wx.showToast({
        title: '加载帮助信息失败',
        icon: 'none'
      });
    }
  },
  
  // 隐藏帮助
  onHideHelp() {
    this.setData({ showHelp: false });
  },

  // 生活实用计算器初始化方法
  initElectricityCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '电费计算器',
      formData: {
        monthlyUsage: '',
        region: 'beijing',
        priceType: 'tiered'
      }
    });
  },

  initAirConditionerCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '空调用电计算器',
      formData: {
        power: '',
        powerMin: '',
        powerMax: '',
        efficiency: 3.5,
        acType: 'fixed', // fixed定频, inverter变频
        mode: 'cooling',
        hoursPerDay: 8,
        daysPerMonth: 30,
        electricityRate: 0.5,
        showAcAdvanced: false,
        roomSize: '',
        setTemp: 26,
        outdoorTemp: 33,
        insulation: 'normal'
      },
      // 空调帮助弹窗
      acHelp: {
        show: false,
        title: '空调用电说明',
        content: ''
      }
    });
  },

  initFuelConsumptionCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '油耗计算器',
      formData: {
        fuelAdded: '',
        distanceTraveled: '',
        fuelPrice: 7.5
      }
    });
  },

  initRenovationCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '装修计算器',
      formData: {
        area: '',
        renovationLevel: 'basic',
        includeAppliances: true,
        showRenoAdvanced: false,
        applianceUnitPrice: ''
      },
      renoHelp: {
        show: false,
        title: '装修预算说明',
        lines: [
          '• 面积为建筑面积，单位㎡；',
          '• 装修等级对应单价：基础/中档/高档/豪华；',
          '• "包含家电"会按家电单价(可自定义)估算；',
          '• 结果为估算值，实际以品牌、施工与地区为准。'
        ]
      }
    });
  },

  initHealthCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '健康计算器',
      formData: {
        // BMI计算字段
        weight: '',
        height: '',
        showHealthAdvanced: false,
        age: '',
        gender: 'male',
        bodyFat: '',
        waist: '',
        isPregnant: false,
        // 减肥计划字段
        currentWeight: '',
        targetWeight: '',
        activityLevel: 'moderate',
        targetTimeWeeks: 20,
        // 计算模式选择
        calculationMode: 'bmi' // 'bmi' 或 'weightloss'
      },
      // 健康帮助弹窗
      healthHelp: {
        show: false,
        title: '健康计算说明',
        content: ''
      }
    });
  },

  initWeightLossCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '减肥计算器',
      formData: {
        currentWeight: '',
        targetWeight: '',
        height: '',
        age: '',
        gender: 'male',
        activityLevel: 'moderate',
        targetTimeWeeks: 20
      }
    });
  },

  initHouseAreaCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '房屋面积计算器',
      formData: {
        buildingArea: '',
        poolArea: '',
        balconyArea: ''
      }
    });
  },

  initEducationCostCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '教育费用计算器',
      formData: {
        stage: 'kindergarten',
        years: 3,
        type: 'public'
      }
    });
  },

  initWeddingCostCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '婚庆费用计算器',
      formData: {
        guestCount: '',
        venueType: 'hotel',
        level: 'basic',
        includeHoneymoon: false
      }
    });
  },

  initRetirementPlanningCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '养老规划计算器',
      formData: {
        currentAge: '',
        retirementAge: 60,
        currentSalary: '',
        expectedRetirementIncome: '',
        inflationRate: 0.03,
        investmentReturn: 0.06
      }
    });
  },

  initChildcareCostCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '育儿费用计算器',
      formData: {
        childAge: '',
        includeEducation: true,
        includeMedical: true,
        includeClothing: true
      }
    });
  },

  initPetCostCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '宠物费用计算器',
      formData: {
        petType: 'dog',
        breed: 'golden_retriever',
        source: 'breeder',
        weight: '',
        age: '',
        foodQuality: 'premium'
      }
    });
  },

  initTravelCostCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '旅行费用计算器',
      formData: {
        destination: '',
        duration: 3,
        personCount: 2,
        accommodationLevel: 'budget'
      }
    });
  },

  initCarbonFootprintCalculator() {
    this.setData({
      calculatorType: 'lifestyle',
      calculatorTitle: '环保节能计算器',
      formData: {
        electricity: '',
        gas: '',
        carMileage: '',
        flights: 0,
        diet: 'mixed'
      }
    });
  },

  // 空调表单交互
  onAcTypeChange(e) {
    const types = ['fixed', 'inverter'];
    const index = Array.isArray(e.detail.value) ? e.detail.value[0] : e.detail.value;
    this.setData({ 'formData.acType': types[index] || 'fixed' });
  },

  onAcPowerInput(e) {
    this.setData({ 'formData.power': Number(e.detail.value) || '' });
  },

  onAcEfficiencyInput(e) {
    this.setData({ 'formData.efficiency': Number(e.detail.value) || '' });
  },

  onAcHoursInput(e) {
    this.setData({ 'formData.hoursPerDay': Number(e.detail.value) || 0 });
  },

  onAcDaysInput(e) {
    this.setData({ 'formData.daysPerMonth': Number(e.detail.value) || 0 });
  },

  onAcRateInput(e) {
    this.setData({ 'formData.electricityRate': Number(e.detail.value) || 0 });
  },

  // 空调帮助
  showAcHelp() {
    const content =
      '• 定频空调：以额定功率运行，通过启停控制温度，功率波动小，启停频繁时能耗相对更高。\n' +
      '• 变频空调：通过调速稳定维持温度，部分负载更省电；常见功率呈区间(最小~最大)。\n' +
      '• 能效值：制冷(季节)能效比 EER/SEER、制热 COP，数值越高，同等冷热量下耗电越低。\n' +
      '• 计算模型：考虑"启动阶段(快速降/升温)"与"保温阶段(稳态)"两阶段；房间面积、设定温度/室外温度差、保温等级会影响负载。\n' +
      '• 推荐设置：制冷常见设定 26℃、夏天室外 33℃；保温等级分为 差/普通/好，可按房屋新旧与墙体保温大致选择。\n' +
      '• 结果说明：展示日/月电费、估算节能比例(变频相对定频基线)与内部假设参数；仅供参考，实际与室外气候、开门次数等有关。';
    this.setData({ acHelp: { show: true, title: '空调用电说明', content } });
  },

  hideAcHelp() {
    this.setData({ 'acHelp.show': false });
  },

  // 空调表单交互
  switchAcType(e) {
    const type = e.currentTarget.dataset.type === 'inverter' ? 'inverter' : 'fixed';
    this.setData({ 'formData.acType': type });
  },

  onAcModeChange(e) {
    const modes = ['cooling', 'heating'];
    const index = Array.isArray(e.detail.value) ? e.detail.value[0] : e.detail.value;
    this.setData({ 'formData.mode': modes[index] || 'cooling' });
  },

  onAcMinPowerInput(e) {
    this.setData({ 'formData.powerMin': Number(e.detail.value) || '' });
  },

  onAcMaxPowerInput(e) {
    this.setData({ 'formData.powerMax': Number(e.detail.value) || '' });
  },

  toggleAcAdvanced() {
    const show = !!(this.data.formData && this.data.formData.showAcAdvanced);
    this.setData({ 'formData.showAcAdvanced': !show });
  },

  onAcRoomSizeInput(e) {
    this.setData({ 'formData.roomSize': Number(e.detail.value) || '' });
  },

  onAcSetTempInput(e) {
    this.setData({ 'formData.setTemp': Number(e.detail.value) || '' });
  },

  onAcOutdoorTempInput(e) {
    this.setData({ 'formData.outdoorTemp': Number(e.detail.value) || '' });
  },

  onAcInsulationChange(e) {
    const options = ['poor', 'normal', 'good'];
    const index = Array.isArray(e.detail.value) ? e.detail.value[0] : e.detail.value;
    this.setData({ 'formData.insulation': options[index] || 'normal' });
  },

  // 健康帮助
  showHealthHelp() {
    const helpLines = [
      '• 计算方式：BMI = 体重(kg) / 身高(米)^2；若身高以厘米输入，系统会自动换算。',
      '• 参考区间：<18.5 偏瘦；18.5-24 正常；24-28 超重；≥28 肥胖。',
      '• 预测体脂率：采用Deurenberg经验公式 BF% ≈ 1.2×BMI + 0.23×年龄 − 10.8×性别 − 5.4（男=1，女=0），仅作参考。',
      '• BMR基础代谢率：采用Harris-Benedict公式估算，表示静息状态下每日能量消耗，用于制定热量摄入与减重/增肌目标。'
    ];
    const highlightLine = '• 如何获取体脂率与BMR：展开"高级选项"并填写年龄与性别，计算后即可在结果区看到"预测体脂率"和"BMR"。';
    const tailLine = '• 提示：BMI仅反映体重与身高比例，不区分脂肪与肌肉。运动员、孕期/哺乳期、老年人等需结合腰围、体脂率与医生建议综合判断。';
    const lines = [
      ...helpLines.map(t => ({ text: t })),
      { text: highlightLine, highlight: true },
      { text: tailLine }
    ];
    this.setData({ healthHelp: { show: true, title: '健康计算说明', lines } });
  },

  hideHealthHelp() {
    this.setData({ 'healthHelp.show': false });
  },

  toggleHealthAdvanced() {
    const show = !!(this.data.formData && this.data.formData.showHealthAdvanced);
    this.setData({ 'formData.showHealthAdvanced': !show });
  },

  // 装修帮助
  showRenoHelp() {
    this.setData({ 'renoHelp.show': true });
  },
  hideRenoHelp() {
    this.setData({ 'renoHelp.show': false });
  },
  toggleRenoAdvanced() {
    const show = !!(this.data.formData && this.data.formData.showRenoAdvanced);
    this.setData({ 'formData.showRenoAdvanced': !show });
  },
  onRenoApplianceUnitPriceInput(e) {
    const v = e.detail && e.detail.value;
    const num = Number(v);
    this.setData({ 'formData.applianceUnitPrice': isNaN(num) ? '' : num });
  },

  // ==================== 时间日期计算器初始化方法 ====================

  // 工作日计算器
  initWorkdayCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '工作日计算器',
      formData: {
        startDate: '',
        endDate: '',
        customHolidays: []
      }
    });
  },

  // 年龄计算器
  initAgeCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '年龄计算器',
      ageMoreExpanded: false,
      ageHelp: { show: false, title: '', content: '' },
      formData: {
        birthDate: '',
        currentDate: '',
        birthTime: '00:00:00',
        currentTime: ''
      }
    });
  },

  // 倒计时计算器
  initCountdownCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '倒计时计算器',
      formData: {
        targetDate: '',
        targetTime: '00:00:00',
        eventName: ''
      }
    });
  },

  // 时差计算器
  initTimezoneCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '时差计算器',
      formData: {
        sourceTimezone: 'Asia/Shanghai',
        targetTimezone: 'America/New_York',
        time: ''
      },
      timezoneOptions: [
        { name: '北京时间', value: 'Asia/Shanghai' },
        { name: '纽约时间', value: 'America/New_York' },
        { name: '伦敦时间', value: 'Europe/London' },
        { name: '东京时间', value: 'Asia/Tokyo' },
        { name: '悉尼时间', value: 'Australia/Sydney' },
        { name: '洛杉矶时间', value: 'America/Los_Angeles' },
        { name: '巴黎时间', value: 'Europe/Paris' },
        { name: '新加坡时间', value: 'Asia/Singapore' }
      ],
      sourceTimezoneIndex: 0,
      sourceTimezoneName: '北京时间',
      targetTimezoneIndex: 1,
      targetTimezoneName: '纽约时间'
    });
  },

  // 生理周期计算器
  initMenstrualCycleCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '生理周期计算器',
      formData: {
        lastPeriod: '',
        cycleLength: 28
      }
    });
  },

  // 怀孕计算器
  initPregnancyCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '怀孕计算器',
      formData: {
        lastPeriod: ''
      }
    });
  },

  // 生物钟计算器
  initBiorhythmCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '生物钟计算器',
      formData: {
        birthDate: ''
      }
    });
  },

  // 节假日计算器
  initHolidayCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '节假日计算器',
      formData: {
        year: new Date().getFullYear(),
        holidayType: 'legal' // legal, traditional, international
      },
      holidayTypeIndex: 0,
      holidayTypeName: '法定节假日'
    });
  },

  // 二十四节气计算器
  initSolarTermCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '二十四节气计算器',
      formData: {
        year: new Date().getFullYear()
      }
    });
  },

  // 会议时间计算器
  initMeetingTimeCalculator() {
    this.setData({
      calculatorType: 'datetime',
      calculatorTitle: '会议时间计算器',
      formData: {
        baseTimezone: 'Asia/Shanghai',
        baseTime: '09:00',
        timezones: ['Asia/Shanghai', 'America/New_York', 'Europe/London']
      },
      timezoneOptions: [
        { name: '北京时间', value: 'Asia/Shanghai' },
        { name: '纽约时间', value: 'America/New_York' },
        { name: '伦敦时间', value: 'Europe/London' },
        { name: '东京时间', value: 'Asia/Tokyo' },
        { name: '悉尼时间', value: 'Australia/Sydney' },
        { name: '洛杉矶时间', value: 'America/Los_Angeles' },
        { name: '巴黎时间', value: 'Europe/Paris' },
        { name: '新加坡时间', value: 'Asia/Singapore' }
      ],
      baseTimezoneIndex: 0,
      baseTimezoneName: '北京时间'
    });
  },

  // ==================== 时间日期计算器UI事件处理 ====================

  // 日期选择器变化事件
  onDateChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 时间选择器变化事件
  onTimeChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 时区选择器变化事件
  onTimezoneChange(e) {
    const field = e.currentTarget.dataset.field;
    const index = e.detail.value;
    const timezoneOptions = this.data.timezoneOptions || [
      { name: '北京时间', value: 'Asia/Shanghai' },
      { name: '纽约时间', value: 'America/New_York' },
      { name: '伦敦时间', value: 'Europe/London' },
      { name: '东京时间', value: 'Asia/Tokyo' },
      { name: '悉尼时间', value: 'Australia/Sydney' }
    ];
    
    const selectedTimezone = timezoneOptions[index];
    this.setData({
      [`formData.${field}`]: selectedTimezone.value,
      [`${field}Index`]: index,
      [`${field}Name`]: selectedTimezone.name
    });
  },

  // 节假日类型选择器变化事件
  onHolidayTypeChange(e) {
    const index = e.detail.value;
    const types = ['legal', 'traditional', 'international', 'all'];
    const names = ['法定节假日', '传统节日', '国际节日', '所有节日'];
    
    this.setData({
      'formData.holidayType': types[index],
      holidayTypeIndex: index,
      holidayTypeName: names[index]
    });
  },

  // 额外：切换年龄更多信息
  toggleAgeMore() {
    this.setData({ ageMoreExpanded: !this.data.ageMoreExpanded });
  },

  // 年龄帮助弹窗
  showAgeHelp(e) {
    const type = e.currentTarget.dataset.type; // 'constellation' | 'rising' | 'bazi' | 'zodiac-cn'
    const { result } = this.data;
    let title = '帮助说明';
    let content = '';

    if (type === 'zodiac-cn') {
      title = `${result.zodiac || '生肖'}说明`;
      // 简化说明：生肖按出生年份划分，用于性格与处事风格参考
      const zodiacName = (result && result.zodiac) ? result.zodiac.replace(/^生肖/, '') : '';
      const traitsCn = (result && result.traits && result.traits.chinese && result.traits.chinese.length) ? result.traits.chinese.join('、') : '稳重、务实、直率等';
      content = `生肖按出生年份划分，常用于概括处事风格与人际偏好。\n\n` +
        `你的生肖：${result.zodiacIcon || ''} ${zodiacName || ''}\n` +
        `典型特征：${traitsCn}\n\n` +
        `提示：生肖只是维度之一，可与星座、上升等信息结合参考。`;
      this.setData({ ageHelp: { show: true, title, content } });
      return;
    }

    if (type === 'constellation') {
      const traits = (result && result.traits && result.traits.western) ? result.traits.western.join('、') : '热情、沟通、理性等';
      title = `${result.constellation}说明`;
      content = `星座基于阳历生日，用来概括个人在性格与情绪表达上的倾向。\n\n` +
        `你的星座：${result.constellationIcon || ''} ${result.constellation}\n` +
        `典型特征：${traits}\n\n` +
        `提示：每个人还会受到成长经历与环境影响，上述仅作参考；可结合生肖（${result.zodiac || ''}）等信息一起看。`;
    } else if (type === 'rising') {
      const risingTraits = (result && result.risingTraits && result.risingTraits.length) ? result.risingTraits.join('、') : '外向、积极、稳重等';
      title = `上升星座（${result.risingConstellation || '未知'}）`;
      content = `上升星座由出生时间推算，更多反映给他人的第一印象与外在风格。\n\n` +
        `你的上升：${result.risingConstellationIcon || ''} ${result.risingConstellation || ''}\n` +
        `可能表现：${risingTraits}\n\n` +
        `提示：本工具为简化估算，未考虑经纬度与真太阳时修正，仅供参考。`;
    } else if (type === 'bazi') {
      title = '生辰八字解读（简化）';
      if (result && result.bazi) {
        const ba = result.baziAnalysis;
        const dom = ba && ba.dominantElement ? ba.dominantElement : '均衡';
        const sug = ba && ba.suggestion ? ba.suggestion : '结合个人实际灵活安排。';
        content = `八字由年/月/日/时的天干地支组成（本工具为简化推算）。\n\n` +
          `当前：${result.bazi.year} ${result.bazi.month} ${result.bazi.day} ${result.bazi.hour}\n` +
          `五行统计：${ba ? `金${ba.counts.金} 木${ba.counts.木} 水${ba.counts.水} 火${ba.counts.火} 土${ba.counts.土}` : '—'}；倾向：${dom}\n\n` +
          `建议：${sug}`;
      } else {
        content = '请输入出生日期与时间以生成八字。';
      }
    }

    this.setData({ ageHelp: { show: true, title, content } });
  },
  hideAgeHelp() {
    this.setData({ 'ageHelp.show': false });
  },
  // 节气帮助
  showSolarTermHelp(e) {
    try {
      const name = e.currentTarget.dataset.name;
      const CalculatorDatetime = require('../../tools-sub/services/calculator-datetime');
      const calculator = new CalculatorDatetime();
      const desc = calculator.getSolarTermDescription(name);
      this.setData({ ageHelp: { show: true, title: `${name}说明`, content: desc } });
    } catch (err) {
      wx.showToast({ title: '获取说明失败', icon: 'none' });
    }
  },

  // ==================== 数学工具计算器初始化方法 ====================

  // 进制转换器
  initBaseConverterCalculator() {
    this.setData({
      calculatorType: 'math',
      calculatorTitle: '进制转换器',
      mathType: 'base-converter',
      formData: {
        inputValue: '',
        fromBase: 10,
        toBase: 2,
        fromBaseIndex: 2, // 10进制在数组中的索引
        toBaseIndex: 0,   // 2进制在数组中的索引
        result: ''
      }
    });
  },

  // 单位转换器
  initUnitConverterCalculator() {
    this.setData({
      calculatorType: 'math',
      calculatorTitle: '单位转换器',
      mathType: 'unit-converter',
      formData: {
        inputValue: '',
        fromUnit: 'm',
        toUnit: 'cm',
        unitType: 'length',
        result: ''
      },
      availableUnits: ['mm', 'cm', 'm', 'km', 'inch', 'ft']
    });
  },

  // 百分比计算器
  initPercentageCalculator() {
    this.setData({
      calculatorType: 'math',
      calculatorTitle: '百分比计算器',
      mathType: 'percentage',
      formData: {
        calculationType: 'percentage', // percentage, growth, discount
        calculationTypeIndex: 0,       // 百分比在数组中的索引
        calculationTypeDisplay: '百分比',
        value1: '',
        value2: '',
        result: ''
      }
    });
  },

  // 科学计算器
  initScientificCalculator() {
    this.setData({
      calculatorType: 'math',
      calculatorTitle: '科学计算器',
      mathType: 'scientific',
      formData: {
        display: '0',
        memory: 0,
        angleMode: 'deg' // deg, rad
      }
    });
  },

  // 几何计算器
  initGeometryCalculator() {
    this.setData({
      calculatorType: 'math',
      calculatorTitle: '几何计算器',
      mathType: 'geometry',
      formData: {
        shapeType: 'circle', // circle, rectangle, triangle, etc.
        shapeTypeIndex: 0,   // 圆形在数组中的索引
        shapeTypeDisplay: '圆形',
        parameters: {},
        result: ''
      }
    });
  },

  // 数列计算器
  initSequenceCalculator() {
    this.setData({
      calculatorType: 'math',
      calculatorTitle: '数列计算器',
      mathType: 'sequence',
      formData: {
        sequenceType: 'arithmetic', // arithmetic, geometric, fibonacci
        sequenceTypeIndex: 0,       // 等差数列在数组中的索引
        sequenceTypeDisplay: '等差数列',
        parameters: {},
        result: ''
      }
    });
  },

  // 概率统计计算器
  initStatisticsCalculator() {
    this.setData({
      calculatorType: 'math',
      calculatorTitle: '概率统计计算器',
      mathType: 'statistics',
      formData: {
        calculationType: 'mean', // mean, median, mode, etc.
        calculationTypeIndex: 0, // 平均值在数组中的索引
        calculationTypeDisplay: '平均值',
        data: [],
        result: ''
      }
    });
  },

  // 数学工具计算器的输入处理方法
  onInputChange(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  onPickerChange(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  onFromBaseChange(e) {
    const { value } = e.detail;
    const bases = [2, 8, 10, 16];
    const selectedBase = bases[value];
    this.setData({
      'formData.fromBase': selectedBase,
      'formData.fromBaseIndex': value
    });
  },

  onToBaseChange(e) {
    const { value } = e.detail;
    const bases = [2, 8, 10, 16];
    const selectedBase = bases[value];
    this.setData({
      'formData.toBase': selectedBase,
      'formData.toBaseIndex': value
    });
  },

  onSequenceTypeChange(e) {
    const { value } = e.detail;
    const sequenceTypes = [
      { value: 'arithmetic', display: '等差数列' },
      { value: 'geometric', display: '等比数列' },
      { value: 'fibonacci', display: '斐波那契数列' }
    ];
    
    const selectedType = sequenceTypes[value];
    this.setData({
      'formData.sequenceType': selectedType.value,
      'formData.sequenceTypeIndex': value,
      'formData.sequenceTypeDisplay': selectedType.display,
      'formData.parameters': {} // 切换类型时清空参数
    });
  },

  onShapeTypeChange(e) {
    const { value } = e.detail;
    const shapeTypes = [
      { value: 'circle', display: '圆形' },
      { value: 'rectangle', display: '矩形' },
      { value: 'triangle', display: '三角形' },
      { value: 'sphere', display: '球体' },
      { value: 'cylinder', display: '圆柱体' }
    ];
    
    const selectedType = shapeTypes[value];
    this.setData({
      'formData.shapeType': selectedType.value,
      'formData.shapeTypeIndex': value,
      'formData.shapeTypeDisplay': selectedType.display,
      'formData.parameters': {} // 切换类型时清空参数
    });
  },

  onStatisticsTypeChange(e) {
    const { value } = e.detail;
    const calculationTypes = [
      { value: 'mean', display: '平均值' },
      { value: 'median', display: '中位数' },
      { value: 'mode', display: '众数' },
      { value: 'stddev', display: '标准差' }
    ];
    
    const selectedType = calculationTypes[value];
    this.setData({
      'formData.calculationType': selectedType.value,
      'formData.calculationTypeIndex': value,
      'formData.calculationTypeDisplay': selectedType.display
    });
  },

  onPercentageTypeChange(e) {
    const { value } = e.detail;
    const calculationTypes = [
      { value: 'percentage', display: '百分比' },
      { value: 'growth', display: '增长率' },
      { value: 'discount', display: '折扣价' }
    ];
    
    const selectedType = calculationTypes[value];
    this.setData({
      'formData.calculationType': selectedType.value,
      'formData.calculationTypeIndex': value,
      'formData.calculationTypeDisplay': selectedType.display
    });
  },

  onParameterChange(e) {
    const { param } = e.currentTarget.dataset;
    const { value } = e.detail;
    this.setData({
      [`formData.parameters.${param}`]: value
    });
  },

  onDataInput(e) {
    const { value } = e.detail;
    this.setData({
      dataInput: value
    });
    
    // 解析数据
    try {
      const data = value.split(',').map(item => parseFloat(item.trim())).filter(num => !isNaN(num));
      this.setData({
        'formData.data': data
      });
    } catch (error) {
      console.error('数据解析错误:', error);
    }
  },

  onUnitTypeChange(e) {
    const { value } = e.detail;
    const unitTypes = ['长度', '重量', '面积', '体积', '温度'];
    const unitType = unitTypes[value];
    
    // 根据单位类型设置可用单位
    let availableUnits = [];
    let defaultFromUnit = '';
    let defaultToUnit = '';
    
    switch (unitType) {
      case '长度':
        availableUnits = ['mm', 'cm', 'm', 'km', 'inch', 'ft'];
        defaultFromUnit = 'm';
        defaultToUnit = 'cm';
        break;
      case '重量':
        availableUnits = ['g', 'kg', 'lb', 'oz'];
        defaultFromUnit = 'kg';
        defaultToUnit = 'g';
        break;
      case '面积':
        availableUnits = ['m2', 'cm2', 'sq_ft', 'acre'];
        defaultFromUnit = 'm2';
        defaultToUnit = 'cm2';
        break;
      case '体积':
        availableUnits = ['ml', 'l', 'm3', 'gallon'];
        defaultFromUnit = 'l';
        defaultToUnit = 'ml';
        break;
      case '温度':
        availableUnits = ['celsius', 'fahrenheit', 'kelvin'];
        defaultFromUnit = 'celsius';
        defaultToUnit = 'fahrenheit';
        break;
    }
    
    this.setData({
      'formData.unitType': unitType,
      'formData.fromUnit': defaultFromUnit,
      'formData.toUnit': defaultToUnit,
      availableUnits: availableUnits
    });
  },

  // 数学工具计算方法
  calculateMath() {
    const { mathType, formData } = this.data;
    const CalculatorMath = require('../../services/calculator-math');
    const calculator = new CalculatorMath();

    try {
      let result = '';

      switch (mathType) {
        case 'base-converter':
          result = calculator.convertBase(
            formData.inputValue,
            parseInt(formData.fromBase),
            parseInt(formData.toBase)
          );
          break;

        case 'unit-converter':
          result = calculator.convertUnitSync(
            parseFloat(formData.inputValue),
            formData.fromUnit,
            formData.toUnit
          );
          break;

        case 'percentage':
          if (formData.calculationType === 'percentage') {
            result = calculator.calculatePercentage(
              parseFloat(formData.value1),
              parseFloat(formData.value2)
            );
          } else if (formData.calculationType === 'growth') {
            result = calculator.calculateGrowthRate(
              parseFloat(formData.value1),
              parseFloat(formData.value2)
            );
          } else if (formData.calculationType === 'discount') {
            result = calculator.calculateDiscountPrice(
              parseFloat(formData.value1),
              parseFloat(formData.value2)
            );
          }
          break;

        case 'geometry':
          if (formData.shapeType === 'circle') {
            const radius = parseFloat(formData.parameters.radius);
            result = {
              area: calculator.circleArea(radius),
              perimeter: calculator.circlePerimeter(radius)
            };
          } else if (formData.shapeType === 'rectangle') {
            const length = parseFloat(formData.parameters.length);
            const width = parseFloat(formData.parameters.width);
            result = {
              area: calculator.rectangleArea(length, width),
              perimeter: calculator.rectanglePerimeter(length, width)
            };
          } else if (formData.shapeType === 'triangle') {
            const base = parseFloat(formData.parameters.base);
            const height = parseFloat(formData.parameters.height);
            result = {
              area: calculator.triangleAreaByBase(base, height)
            };
          } else if (formData.shapeType === 'sphere') {
            const radius = parseFloat(formData.parameters.radius);
            result = {
              volume: calculator.sphereVolume(radius),
              surfaceArea: calculator.sphereSurfaceArea(radius)
            };
          } else if (formData.shapeType === 'cylinder') {
            const radius = parseFloat(formData.parameters.radius);
            const height = parseFloat(formData.parameters.height);
            result = {
              volume: calculator.cylinderVolume(radius, height),
              surfaceArea: calculator.cylinderSurfaceArea(radius, height)
            };
          }
          break;

        case 'sequence':
          if (formData.sequenceType === 'arithmetic') {
            const firstTerm = parseFloat(formData.parameters.firstTerm);
            const commonDiff = parseFloat(formData.parameters.commonDiff);
            const n = parseInt(formData.parameters.n);
            result = {
              term: calculator.arithmeticSequenceTerm(firstTerm, commonDiff, n),
              sum: calculator.arithmeticSequenceSum(firstTerm, commonDiff, n)
            };
          } else if (formData.sequenceType === 'geometric') {
            const firstTerm = parseFloat(formData.parameters.firstTerm);
            const commonRatio = parseFloat(formData.parameters.commonRatio);
            const n = parseInt(formData.parameters.n);
            result = {
              term: calculator.geometricSequenceTerm(firstTerm, commonRatio, n),
              sum: calculator.geometricSequenceSum(firstTerm, commonRatio, n)
            };
          } else if (formData.sequenceType === 'fibonacci') {
            const n = parseInt(formData.parameters.n);
            result = calculator.fibonacciTerm(n);
          }
          break;

        case 'statistics':
          // 解析数据输入
          const dataInput = this.data.dataInput || '';
          const dataArray = dataInput.split(',').map(item => parseFloat(item.trim())).filter(num => !isNaN(num));
          
          if (dataArray.length === 0) {
            throw new Error('请输入有效的数据');
          }
          
          if (formData.calculationType === 'mean') {
            result = calculator.mean(dataArray);
          } else if (formData.calculationType === 'median') {
            result = calculator.median(dataArray);
          } else if (formData.calculationType === 'mode') {
            const modes = calculator.mode(dataArray);
            result = modes.length === 0 ? '无众数' : modes.join(', ');
          } else if (formData.calculationType === 'stddev') {
            result = calculator.standardDeviation(dataArray);
          }
          break;

        default:
          throw new Error('不支持的数学计算类型');
      }

      this.setData({
        'formData.result': result,
        showResult: true
      });

    } catch (error) {
      console.error('数学计算错误:', error);
      wx.showToast({
        title: error.message || '计算失败',
        icon: 'none'
      });
    }
  },
});