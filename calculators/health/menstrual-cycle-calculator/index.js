/**
 * 生理周期计算器页面
 * 从 pages/calculator/calculator.js 拆分而来
 */

// const refactorTracker = require('../../shared/services/refactor-tracker');

Page({
  data: {
    config: null,
    loading: true
  },

  async onLoad(options) {
    console.log('生理周期计算器页面加载');
    
    try {
      await this.loadConfig();
      //       // refactorTracker.updateCalculatorStatus('menstrual-cycle-calculator', {
      // refactorStatus: 'in-progress',
      // notes: '生理周期计算器页面已创建，从主计算器文件拆分'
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
        id: "menstrual-cycle-calculator",
        name: "生理周期计算器",
        description: "计算生理周期、排卵期、安全期等重要日期",
        fields: [
          {
            name: "lastPeriodDate",
            label: "末次月经日期",
            type: "date",
            required: true,
            placeholder: "请选择末次月经开始日期",
            help: "上一次月经开始的日期"
          },
          {
            name: "cycleLength",
            label: "周期长度",
            type: "number",
            required: true,
            placeholder: "请输入周期长度",
            min: 21,
            max: 45,
            unit: "天",
            default: 28,
            help: "两次月经开始日期之间的天数"
          },
          {
            name: "periodLength",
            label: "经期长度",
            type: "number",
            required: true,
            placeholder: "请输入经期长度",
            min: 3,
            max: 10,
            unit: "天",
            default: 5,
            help: "每次月经持续的天数"
          },
          {
            name: "calculationMonths",
            label: "预测月数",
            type: "number",
            required: false,
            placeholder: "请输入预测月数",
            min: 1,
            max: 12,
            unit: "个月",
            default: 6,
            help: "需要预测未来几个月的周期"
          },
          {
            name: "includeSymptoms",
            label: "包含症状提醒",
            type: "switch",
            required: false,
            default: true,
            help: "是否显示各阶段可能出现的症状"
          },
          {
            name: "includeFertility",
            label: "包含备孕建议",
            type: "switch",
            required: false,
            default: false,
            help: "是否显示备孕相关的建议"
          }
        ],
        defaultValues: {
          lastPeriodDate: "",
          cycleLength: "28",
          periodLength: "5",
          calculationMonths: "6",
          includeSymptoms: true,
          includeFertility: false
        },
        help: "本工具可以帮助您了解生理周期规律，预测重要日期"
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
      console.log('开始计算生理周期:', formData);
      const result = await this.calculateMenstrualCycle(formData);
      //       // refactorTracker.updateCalculatorStatus('menstrual-cycle-calculator', {
      // refactorStatus: 'completed',
      // testStatus: 'testing',
      // notes: '生理周期计算功能已完成，从主计算器文件拆分'
      // });
      resolve(result);
    } catch (error) {
      console.error('计算失败:', error);
      // refactorTracker.addIssue('menstrual-cycle-calculator', `计算失败: ${error.message}`);
      reject(error);
    }
  },

  async calculateMenstrualCycle(formData) {
    const { lastPeriodDate, cycleLength, periodLength, calculationMonths, includeSymptoms, includeFertility } = formData;

    if (!lastPeriodDate) {
      throw new Error('请选择末次月经日期');
    }

    const lastPeriod = new Date(lastPeriodDate);
    const cycle = parseInt(cycleLength);
    const period = parseInt(periodLength);
    const months = parseInt(calculationMonths);

    // 验证日期
    if (lastPeriod > new Date()) {
      throw new Error('末次月经日期不能是未来日期');
    }

    // 计算当前周期信息
    const currentCycleInfo = this.calculateCurrentCycle(lastPeriod, cycle, period);
    
    // 计算未来周期
    const futureCycles = this.calculateFutureCycles(lastPeriod, cycle, period, months);
    
    // 计算排卵期和安全期
    const fertilityInfo = this.calculateFertilityPeriods(lastPeriod, cycle);
    
    // 生成健康建议
    const healthAdvice = this.generateHealthAdvice(cycle, period, includeSymptoms, includeFertility);

    return {
      main: { 
        label: "下次月经日期", 
        value: this.formatDate(futureCycles[0].startDate), 
        unit: "" 
      },
      details: [
        { label: "末次月经", value: this.formatDate(lastPeriod) },
        { label: "周期长度", value: cycle.toString(), unit: "天" },
        { label: "经期长度", value: period.toString(), unit: "天" },
        { label: "下次月经", value: this.formatDate(futureCycles[0].startDate) },
        { label: "下次排卵日", value: this.formatDate(fertilityInfo.nextOvulation) },
        { label: "当前阶段", value: currentCycleInfo.phase },
        { label: "距下次月经", value: currentCycleInfo.daysToNext.toString(), unit: "天" },
        { label: "周期规律性", value: this.assessCycleRegularity(cycle) }
      ],
      explanation: `根据您的周期规律，下次月经预计在${this.formatDate(futureCycles[0].startDate)}开始。`,
      tips: healthAdvice.tips,
      currentCycle: currentCycleInfo,
      futureCycles: futureCycles.slice(0, 3), // 显示前3个周期
      fertilityInfo: fertilityInfo,
      healthAdvice: healthAdvice
    };
  },

  calculateCurrentCycle(lastPeriod, cycleLength, periodLength) {
    const today = new Date();
    const daysSinceLastPeriod = Math.floor((today - lastPeriod) / (1000 * 60 * 60 * 24));
    const cycleDay = (daysSinceLastPeriod % cycleLength) + 1;
    
    // 计算下次月经日期
    const nextPeriod = new Date(lastPeriod);
    nextPeriod.setDate(nextPeriod.getDate() + Math.ceil(daysSinceLastPeriod / cycleLength) * cycleLength);
    
    const daysToNext = Math.floor((nextPeriod - today) / (1000 * 60 * 60 * 24));
    
    // 确定当前阶段
    let phase = '';
    let phaseDescription = '';
    
    if (cycleDay <= periodLength) {
      phase = '月经期';
      phaseDescription = '月经期间，注意休息和保暖';
    } else if (cycleDay <= 13) {
      phase = '卵泡期';
      phaseDescription = '卵泡发育期，精力逐渐恢复';
    } else if (cycleDay >= 12 && cycleDay <= 16) {
      phase = '排卵期';
      phaseDescription = '排卵期，受孕几率较高';
    } else {
      phase = '黄体期';
      phaseDescription = '黄体期，可能出现经前症状';
    }

    return {
      cycleDay,
      phase,
      phaseDescription,
      daysToNext,
      nextPeriodDate: nextPeriod
    };
  },

  calculateFutureCycles(lastPeriod, cycleLength, periodLength, months) {
    const cycles = [];
    
    for (let i = 1; i <= months; i++) {
      const startDate = new Date(lastPeriod);
      startDate.setDate(startDate.getDate() + i * cycleLength);
      
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + periodLength - 1);
      
      const ovulationDate = new Date(startDate);
      ovulationDate.setDate(ovulationDate.getDate() - 14);
      
      cycles.push({
        month: i,
        startDate,
        endDate,
        ovulationDate,
        cycleLength
      });
    }
    
    return cycles;
  },

  calculateFertilityPeriods(lastPeriod, cycleLength) {
    const today = new Date();
    
    // 计算下次排卵日（月经前14天）
    const nextPeriod = new Date(lastPeriod);
    const daysSinceLastPeriod = Math.floor((today - lastPeriod) / (1000 * 60 * 60 * 24));
    nextPeriod.setDate(nextPeriod.getDate() + Math.ceil(daysSinceLastPeriod / cycleLength) * cycleLength);
    
    const nextOvulation = new Date(nextPeriod);
    nextOvulation.setDate(nextOvulation.getDate() - 14);
    
    // 计算易孕期（排卵日前5天到后1天）
    const fertilePeriodStart = new Date(nextOvulation);
    fertilePeriodStart.setDate(fertilePeriodStart.getDate() - 5);
    
    const fertilePeriodEnd = new Date(nextOvulation);
    fertilePeriodEnd.setDate(fertilePeriodEnd.getDate() + 1);
    
    // 计算安全期
    const safePeriod1End = new Date(fertilePeriodStart);
    safePeriod1End.setDate(safePeriod1End.getDate() - 1);
    
    const safePeriod2Start = new Date(fertilePeriodEnd);
    safePeriod2Start.setDate(safePeriod2Start.getDate() + 1);
    
    return {
      nextOvulation,
      fertilePeriodStart,
      fertilePeriodEnd,
      safePeriod1End,
      safePeriod2Start,
      isCurrentlyFertile: today >= fertilePeriodStart && today <= fertilePeriodEnd
    };
  },

  generateHealthAdvice(cycleLength, periodLength, includeSymptoms, includeFertility) {
    const tips = [];
    const symptoms = [];
    const fertilityAdvice = [];
    
    // 基础健康建议
    tips.push('保持规律的作息时间');
    tips.push('适量运动，避免过度劳累');
    tips.push('保持良好的心情，减少压力');
    tips.push('注意个人卫生，勤换卫生用品');
    
    // 周期长度相关建议
    if (cycleLength < 25) {
      tips.push('周期较短，建议咨询医生');
    } else if (cycleLength > 35) {
      tips.push('周期较长，注意观察是否规律');
    }
    
    // 经期长度相关建议
    if (periodLength < 3) {
      tips.push('经期较短，注意观察经量');
    } else if (periodLength > 7) {
      tips.push('经期较长，建议医生检查');
    }
    
    // 症状提醒
    if (includeSymptoms) {
      symptoms.push({
        phase: '月经期',
        symptoms: ['腹痛', '腰酸', '情绪波动'],
        advice: '注意保暖，可适当热敷'
      });
      symptoms.push({
        phase: '排卵期',
        symptoms: ['轻微腹痛', '分泌物增多', '体温升高'],
        advice: '正常生理现象，注意观察'
      });
      symptoms.push({
        phase: '经前期',
        symptoms: ['乳房胀痛', '情绪不稳', '食欲变化'],
        advice: '避免刺激性食物，保持心情愉快'
      });
    }
    
    // 备孕建议
    if (includeFertility) {
      fertilityAdvice.push('排卵期前后是最佳受孕时间');
      fertilityAdvice.push('保持健康的生活方式');
      fertilityAdvice.push('补充叶酸等营养素');
      fertilityAdvice.push('避免吸烟饮酒');
    }
    
    return {
      tips,
      symptoms,
      fertilityAdvice
    };
  },

  assessCycleRegularity(cycleLength) {
    if (cycleLength >= 25 && cycleLength <= 35) {
      return '正常';
    } else if (cycleLength >= 21 && cycleLength <= 45) {
      return '基本正常';
    } else {
      return '需要关注';
    }
  },

  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  onCalculated(e) {
    const { result } = e.detail;
    console.log('生理周期计算完成:', result);
  },

  onShare(e) {
    const { config, formData, result } = e.detail;
    return {
      title: `${config.name} - ${result.main.value}`,
      path: `/calculators/health/menstrual-cycle-calculator/index`,
      imageUrl: '/images/share/menstrual-cycle-calculator.png'
    };
  }
});
