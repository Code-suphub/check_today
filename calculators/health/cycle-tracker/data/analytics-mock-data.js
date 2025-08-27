// 生理周期分析页面模拟数据
// 
// 🔧 快速配置说明：
// enableMockData: true  - 使用模拟数据，可以查看丰富的分析图表效果
// enableMockData: false - 使用真实数据，从用户的实际记录中读取
// 
module.exports = {
  // 启用mock数据的标志位 - 修改这里来切换数据源
  enableMockData: true,
  
  // 模拟周期历史数据 - 过去12个月的数据
  mockCycleHistory: (() => {
    const cycles = [];
    const today = new Date();
    const baseDate = new Date(today);
    baseDate.setMonth(baseDate.getMonth() - 12); // 从12个月前开始
    
    // 生成过去12个月的周期数据
    let currentDate = new Date(baseDate);
    let cycleCount = 0;
    
    while (currentDate < today && cycleCount < 15) {
      // 模拟周期长度 (26-32天，平均28天)
      const baseCycleLength = 28;
      const variation = Math.floor((Math.random() - 0.5) * 8); // ±4天的波动
      const cycleLength = Math.max(25, Math.min(35, baseCycleLength + variation));
      
      // 模拟经期长度 (3-7天，平均5天)
      const basePeriodLength = 5;
      const periodVariation = Math.floor((Math.random() - 0.5) * 4); // ±2天的波动
      const periodLength = Math.max(3, Math.min(8, basePeriodLength + periodVariation));
      
      // 计算周期结束日期
      const cycleStart = new Date(currentDate);
      const cycleEnd = new Date(currentDate);
      cycleEnd.setDate(cycleEnd.getDate() + cycleLength - 1);
      
      const periodEnd = new Date(cycleStart);
      periodEnd.setDate(periodEnd.getDate() + periodLength - 1);
      
      // 计算排卵日 (周期开始后14天)
      const ovulationDay = new Date(cycleStart);
      ovulationDay.setDate(ovulationDay.getDate() + cycleLength - 14);
      
      // 模拟症状数据
      const symptoms = {
        flow: Math.floor(Math.random() * 5), // 0-4 (极少到很多)
        pain: Math.floor(Math.random() * 11), // 0-10
        mood: Math.floor(Math.random() * 5), // 0-4 (平稳到低落)
        pms: Math.random() > 0.7, // 30%概率有PMS
        headache: Math.random() > 0.6, // 40%概率头痛
        bloating: Math.random() > 0.5, // 50%概率腹胀
        breastTenderness: Math.random() > 0.6 // 40%概率乳房胀痛
      };
      
      // 模拟基础体温数据 (周期中的每一天)
      const bbtData = [];
      for (let day = 1; day <= cycleLength; day++) {
        const dayDate = new Date(cycleStart);
        dayDate.setDate(dayDate.getDate() + day - 1);
        
        // 排卵前体温较低 (36.2-36.5)，排卵后较高 (36.5-37.0)
        const isPostOvulation = day > (cycleLength - 14);
        const baseTemp = isPostOvulation ? 36.7 : 36.3;
        const tempVariation = (Math.random() - 0.5) * 0.4; // ±0.2°C的波动
        const temp = Math.round((baseTemp + tempVariation) * 10) / 10;
        
        bbtData.push({
          date: dayDate.toISOString().split('T')[0],
          temperature: temp,
          day: day
        });
      }
      
      cycles.push({
        id: `cycle_${cycleCount + 1}`,
        startDate: cycleStart.toISOString().split('T')[0],
        endDate: cycleEnd.toISOString().split('T')[0],
        periodStartDate: cycleStart.toISOString().split('T')[0],
        periodEndDate: periodEnd.toISOString().split('T')[0],
        ovulationDate: ovulationDay.toISOString().split('T')[0],
        cycleLength: cycleLength,
        periodLength: periodLength,
        symptoms: symptoms,
        bbtData: bbtData,
        // 性行为记录 (随机生成)
        sexualActivity: (() => {
          const activities = [];
          const activityDays = Math.floor(Math.random() * 8) + 2; // 2-10次/周期
          for (let i = 0; i < activityDays; i++) {
            const day = Math.floor(Math.random() * cycleLength) + 1;
            const activityDate = new Date(cycleStart);
            activityDate.setDate(activityDate.getDate() + day - 1);
            
            activities.push({
              date: activityDate.toISOString().split('T')[0],
              contraception: Math.random() > 0.3 ? 'condom' : 'none' // 70%使用避孕套
            });
          }
          return activities.sort((a, b) => new Date(a.date) - new Date(b.date));
        })()
      });
      
      // 移动到下一个周期
      currentDate = new Date(cycleEnd);
      currentDate.setDate(currentDate.getDate() + 1);
      cycleCount++;
    }
    
    return cycles;
  })(),
  
  // 模拟分析统计数据
  mockAnalytics: {
    avgCycleLength: 28.2,
    avgPeriodLength: 5.1,
    cycleVariability: 2.3, // 周期长度变异性
    predictionAccuracy: 89, // 预测准确率
    totalCycles: 15,
    // 周期长度趋势 (最近6个月)
    cycleLengthTrend: [29, 27, 28, 30, 28, 26, 29, 28],
    // 经期长度趋势
    periodLengthTrend: [5, 4, 5, 6, 5, 4, 5, 5],
    // 症状趋势
    symptomTrends: {
      pain: [3, 4, 2, 5, 3, 4, 2, 3], // 疼痛程度趋势
      flow: [2, 3, 2, 4, 3, 2, 3, 2], // 经血量趋势
      mood: [1, 2, 1, 3, 2, 1, 2, 1], // 情绪趋势
      pmsFrequency: 0.3 // PMS出现频率
    }
  },
  
  // 模拟健康洞察
  mockHealthInsights: [
    {
      id: 'cycle_regularity',
      type: 'positive',
      title: '周期规律性良好',
      description: '您的月经周期相对规律，变化在正常范围内。',
      icon: '✅',
      priority: 'high'
    },
    {
      id: 'ovulation_prediction',
      type: 'info',
      title: '下次排卵预测',
      description: '根据历史数据，您的下次排卵日预计在1月30日左右。',
      icon: '🥚',
      priority: 'medium'
    },
    {
      id: 'symptom_pattern',
      type: 'warning',
      title: '疼痛模式提醒',
      description: '注意到您在经期前2-3天疼痛程度较高，建议提前做好准备。',
      icon: '⚠️',
      priority: 'medium'
    },
    {
      id: 'lifestyle_suggestion',
      type: 'tip',
      title: '生活方式建议',
      description: '保持规律的睡眠和适度运动有助于缓解经期不适。',
      icon: '💡',
      priority: 'low'
    }
  ],
  
  // 模拟预测数据
  mockPredictions: {
    nextPeriod: {
      startDate: '2025-02-15',
      probability: 0.92,
      daysUntil: 21
    },
    nextOvulation: {
      date: '2025-02-01',
      probability: 0.87,
      daysUntil: 7
    },
    fertileWindow: {
      startDate: '2025-01-29',
      endDate: '2025-02-03',
      peakDate: '2025-02-01'
    }
  },
  
  // 模拟生育力评估数据
  mockFertilityAssessment: {
    score: 8.5, // 1-10分
    factors: {
      cycleRegularity: 9.2,
      ovulationPatterns: 8.8,
      cervicalMucus: 7.5,
      basalBodyTemperature: 8.0,
      lifestyle: 8.8
    },
    recommendations: [
      '继续记录基础体温以提高排卵预测准确性',
      '保持健康的生活方式和适度运动',
      '如有备孕计划，建议在易孕期增加同房频率'
    ]
  },
  
  // 模拟周期阶段数据
  mockCyclePhases: {
    current: 'follicular', // follicular, ovulation, luteal, menstrual
    currentDay: 12,
    phases: {
      menstrual: { start: 1, end: 5, description: '月经期' },
      follicular: { start: 1, end: 13, description: '卵泡期' },
      ovulation: { start: 14, end: 16, description: '排卵期' },
      luteal: { start: 15, end: 28, description: '黄体期' }
    }
  }
};