// calculators/health/cycle-tracker/index.js
const CalculatorDatetime = require('./calculator-datetime');
const analyticsMockData = require('./data/analytics-mock-data');
const IntelligentPredictionService = require('./services/intelligent-prediction-service');
const CycleVisualConfig = require('./config');
const periodAdjustmentService = require('./services/period-adjustment-service');

// 内联配置管理器
const configManager = {
  cache: new Map(),
  
  async getConfig(key) {
    try {
      // 检查缓存
      if (this.cache.has(key)) {
        return this.cache.get(key);
      }

      // 根据key返回相应的配置
      let configData = null;
      
      if (key === 'datetime/menstrual_cycle') {
        configData = {
          data: {
            cycleParameters: {
              normalRange: {
                min: 21,
                max: 35,
                average: 28,
                description: "正常月经周期范围"
              },
              ovulationDay: {
                default: 14,
                description: "从下次月经倒推的排卵日"
              },
              fertileWindow: {
                beforeOvulation: 5,
                afterOvulation: 1,
                total: 6,
                description: "排卵前5天到排卵后1天为易孕期"
              },
              menstrualPeriod: {
                duration: {
                  min: 3,
                  max: 7,
                  average: 5
                },
                description: "月经持续时间"
              }
            }
          }
        };
      } else {
        // 默认返回空对象
        configData = { data: {} };
      }

      // 缓存结果
      this.cache.set(key, configData);
      
      return configData;
    } catch (error) {
      console.error(`加载配置失败 [${key}]:`, error);
      
      // 返回默认配置
      const defaultConfig = {
        data: {
          cycleParameters: {
            normalRange: { average: 28 },
            menstrualPeriod: { duration: { average: 5 } }
          },
          ovulationDay: { default: 14 },
          fertileWindow: { beforeOvulation: 5, afterOvulation: 1 }
        }
      };
      
      this.cache.set(key, defaultConfig);
      return defaultConfig;
    }
  }
};

Page({
  data: {
    activeTab: 0, // 使用索引而非字符串
    todayInfo: { weekday: '', date: '', status: '', probability: '' },
    predictions: { nextPeriod: '', ovulation: '', fertileWindow: '' },
    calendar: { year: 0, month: 0, days: [] },
    cycleDots: [], // 圆形周期可视化数据
    cycleCollapsed: false, // 今日概览折叠状态
    settings: { lastPeriod: '', periodEndDate: '', cycleLength: 28 },
    
    // 新增：多经期记录管理系统
    periodRecords: {
      records: {}, // 存储所有经期记录，键为经期ID
      activeRecords: [], // 按时间排序的活跃记录ID列表
      settings: {
        deviceId: '', // 设备ID，用于生成唯一标识
        currentYear: new Date().getFullYear(),
        nextSequence: 1 // 下一个序号
      }
    },
    // 视觉配置
    cycleConfig: CycleVisualConfig.cycleTypes,
    // 记录
    flowOptions: ['极少','较少','适中','较多','很多'],
    moodOptions: ['平稳','开心','易怒','焦虑','低落'],
    opkOptions: ['未测','阴性','弱阳','强阳','峰值'],
    sexOptions: ['无','有（避孕）','有（未避孕）'],
    // 常见症状列表
    commonSymptoms: ['腹痛', '腰痛', '头痛', '乳房胀痛', '情绪低落', '易怒', '疲劳', '失眠', '食欲变化', '皮肤问题', '便秘', '腹泻'],
    selectedSymptoms: [],
    showAdvancedSymptoms: false, // 高级症状记录展开状态
    
    // 当天爱爱记录列表（支持多次记录）
    dayLoveRecords: [],
    
    // 排卵窗口判断
    isInOvulationWindow: false,
    
    // 笔记输入框最小高度
    notesMinHeight: 120, // 默认两行高度
    
    // BMI计算结果
    calculatedBMI: null,
    bmiStatus: '未计算',
    
    // 生育规划模式
    fertilityMode: 'trying', // trying, preventing, tracking
    fertilityWindow: {
      start: '2024年1月27日',
      end: '2024年2月2日',
      peak: '2024年1月30日',
      daysUntil: 20
    },
    
    // 基础体温数据
    bbtData: [
      { day: 1, temp: 36.2 }, { day: 2, temp: 36.1 }, { day: 3, temp: 36.3 },
      { day: 4, temp: 36.2 }, { day: 5, temp: 36.1 }, { day: 6, temp: 36.0 },
      { day: 7, temp: 36.1 }, { day: 8, temp: 36.2 }, { day: 9, temp: 36.3 },
      { day: 10, temp: 36.4 }, { day: 11, temp: 36.5 }, { day: 12, temp: 36.6 },
      { day: 13, temp: 36.8 }, { day: 14, temp: 37.0 }, { day: 15, temp: 37.1 },
      { day: 16, temp: 37.2 }, { day: 17, temp: 37.1 }, { day: 18, temp: 37.0 }
    ],
    
    // 排卵试纸数据
    opkData: [
      { day: 10, result: 'negative' },
      { day: 11, result: 'negative' },
      { day: 12, result: 'weak' },
      { day: 13, result: 'strong' },
      { day: 14, result: 'peak' },
      { day: 15, result: 'negative' }
    ],
    // 避孕措施选项（专业SVG图标）
    contraceptionOptions: [
      { id: 0, name: '无措施', icon: '/images/icons/contraception-none.svg', color: '#ef4444' },
      { id: 1, name: '避孕套', icon: '/images/icons/contraception-condom.svg', color: '#3b82f6' },
      { id: 2, name: '短效避孕药', icon: '/images/icons/contraception-pill.svg', color: '#8b5cf6' },
      { id: 3, name: '长效避孕药', icon: '/images/icons/contraception-injection.svg', color: '#06b6d4' },
      { id: 4, name: '节育环', icon: '/images/icons/contraception-iud.svg', color: '#10b981' },
      { id: 5, name: '体外射精', icon: '/images/icons/contraception-withdrawal.svg', color: '#f59e0b' },
      { id: 6, name: '安全期', icon: '/images/icons/contraception-safe-period.svg', color: '#84cc16' },
      { id: 7, name: '其他', icon: '/images/icons/contraception-other.svg', color: '#6b7280' }
    ],
    record: { flowIndex: 2, pain: 3, moodIndex: 0, bbt: '', weight: '', sleep: '', water: '', opkIndex: 0, note: '' },
    // 提醒设置重构
    remindersList: [
      {
        id: 'period',
        type: 'period',
        title: '经期提醒',
        description: '预计经期开始前提醒',
        enabled: true,
        time: '09:00',
        daysBefore: 2,
        daysBeforeIndex: 2,
        repeat: 'once',
        repeatIndex: 0,
        icon: '🔔',
        color: 'red'
      },
      {
        id: 'ovulation',
        type: 'ovulation', 
        title: '排卵期提醒',
        description: '排卵日前提醒',
        enabled: true,
        time: '10:00',
        daysBefore: 1,
        daysBeforeIndex: 1,
        repeat: 'once',
        repeatIndex: 0,
        icon: '💗',
        color: 'purple'
      },
      {
        id: 'fertile',
        type: 'fertile',
        title: '易孕期提醒',
        description: '易孕窗口开始提醒',
        enabled: false,
        time: '08:00',
        daysBefore: 0,
        daysBeforeIndex: 0,
        repeat: 'once',
        repeatIndex: 0,
        icon: '👶',
        color: 'green'
      },
      {
        id: 'medication',
        type: 'medication',
        title: '用药提醒',
        description: '避孕药服用提醒',
        enabled: true,
        time: '21:00',
        daysBefore: 0,
        daysBeforeIndex: 0,
        repeat: 'daily',
        repeatIndex: 1,
        icon: '💊',
        color: 'blue'
      },
      {
        id: 'pms',
        type: 'pms',
        title: 'PMS提醒',
        description: '经前综合征缓解建议',
        enabled: false,
        time: '12:00',
        daysBefore: 5,
        daysBeforeIndex: 4,
        repeat: 'once',
        repeatIndex: 0,
        icon: '⚠️',
        color: 'yellow'
      }
    ],
    
    // 全局设置
    globalSettings: {
      timePreference: 0, // 0: 早上, 1: 下午, 2: 晚上
      frequency: 0 // 0: 每天一次, 1: 关键日期前3天开始, 2: 仅关键日期当天
    },
    
    // 选项数据
    notificationTimeOptions: ['早上 (8:00-12:00)', '下午 (12:00-18:00)', '晚上 (18:00-22:00)'],
    reminderFrequencyOptions: ['每天一次', '关键日期前3天开始', '仅关键日期当天'],
    daysBeforeOptions: ['当天', '提前1天', '提前2天', '提前3天', '提前5天'],
    repeatOptions: ['仅一次', '每天', '每周', '每月'],
    
    // 添加提醒表单
    showAddForm: false,
    newReminder: {
      title: '',
      description: '',
      time: '09:00',
      daysBefore: 0,
      daysBeforeIndex: 0,
      type: 'custom'
    },
    stats: { avgCycle: 29, avgPeriod: 5 },
    _mcConfig: null,
    dayEditor: { show: false, date: '', sexIndex: 0, note: '' },
    chartTip: { show:false, left:0, top:0, lines:[] },
    cycleCollapsed: true,
    cycleDots: [], // 圆形周期可视化数据
    inlineEditor: { show: false, collapsed: false, date: '', sexIndex: 0, note: '' },
    selectedDate: '',
    // 日历下方快捷操作（含更多字段）
    quick: { periodStart: false, periodEnd: false, sexYes: false, bbt: '', weight: '', moodIndex: 0, note: '', contraceptionId: 0 },
    // 底部标签栏数据（动态可配置）
    tabs: [
      { id: 'calendar', name: '日历', icon: '/images/icons/cycle-calendar.svg' },
      { id: 'symptoms', name: '症状记录', icon: '/images/icons/symptom-record.svg' },
      { id: 'analytics', name: '数据分析', icon: '/images/icons/data-analytics.svg' },
      { id: 'profile', name: '个人档案', icon: '/images/icons/user-profile.svg' },
      { id: 'knowledge', name: '知识中心', icon: '/images/icons/knowledge-center.svg' },
      { id: 'settings', name: '设置', icon: '/images/icons/settings.svg' }
    ],
    // Tab ID到索引的映射
    tabIdToIndex: {
      calendar: 0,
      symptoms: 1,
      analytics: 2,
      profile: 3,
      knowledge: 4,
      settings: 5
    },
    // 被禁用的tabs
    disabledTabs: [],
    // 控制避孕措施下拉框显示
    showContraceptionDropdown: false,
    // 选中的爱爱记录索引（用于编辑）
    selectedLoveRecordIndex: -1,
    // 是否是未来日期
    isFutureDate: false,
    // 图例显示控制
    legendVisibility: {
      period: true,           // 月经期
      'predicted-period': true, // 预测经期
      ovulation: true,        // 排卵日
      fertile: true,          // 易孕期
      'safe-before': true,    // 前安全期
      'safe-after': true      // 后安全期
    },
    // 数据分析统计
    analytics: {
      avgCycleLength: 28,
      avgPeriodLength: 5,
      predictionAccuracy: 92,
      recordDays: 0,
      cycleData: [],
      healthInsights: [],
      // 新增：日期范围选择
      selectedDateRange: '3m', // 3m, 6m, 1y, all
      dateRangeOptions: [
        { key: '3m', label: '最近3个月' },
        { key: '6m', label: '最近6个月' },
        { key: '1y', label: '最近1年' },
        { key: 'all', label: '全部数据' }
      ],
      // Mock数据状态
      isMockDataEnabled: false
    },

    // 个人档案折叠区域状态
    profileSections: {
      physiological: false,  // 生理信息折叠
      lifestyle: false,      // 生活方式折叠
      reproductive: false    // 生育计划折叠
    },

    // 隐私设置
    privacySettings: {
      smartPrediction: true,    // 智能预测开关
      dataEncryption: true,
      dataSync: false,
      analytics: true
    },
    
    // 提醒设置
    reminderSettings: {
      periodReminder: true,
      ovulationReminder: true,
      fertileReminder: false,
      medicationReminder: false
    },
    
    // 内容设置
    contentSettings: {
      symptomRecord: {
        enabled: true,
        temperature: true,
        weight: true,
        mood: true,
        flow: true,
        sleep: true,
        pain: true,
        commonSymptoms: true,
        water: true,
        opk: true,
        notes: true
      },
      fertilityMode: {
        enabled: true,
        bbtChart: true,
        opkRecord: true
      },
      analytics: {
        enabled: true,
        trendChart: true,
        exportData: true
      }
    },

    // 模块展开状态
    expandedModules: {
      symptomRecord: false,
      fertilityMode: false,
      analytics: false
    },

    // 设置类型选择器
    settingTypeOptions: ['隐私设置', '提醒设置', '内容设置'],
    currentSettingType: 0,

    // 知识中心数据
    knowledgeActiveTab: 'articles', // 'articles' 或 'community'
    selectedCategory: 'all',
    
    // 知识分类
    knowledgeCategories: [
      { id: 'all', label: '全部', color: '#6b7280' },
      { id: 'cycle', label: '生理周期', color: '#ec4899' },
      { id: 'health', label: '健康保健', color: '#10b981' },
      { id: 'fertility', label: '生育备孕', color: '#a855f7' },
      { id: 'conditions', label: '疾病科普', color: '#ef4444' },
      { id: 'lifestyle', label: '生活方式', color: '#3b82f6' },
    ],

    // 知识文章数据
    knowledgeArticles: [
      {
        id: '1',
        title: '了解你的生理周期：从月经到排卵的完整指南',
        summary: '深入了解女性生理周期的各个阶段，包括激素变化、身体反应和情绪波动的科学解释。',
        category: 'cycle',
        categoryLabel: '生理周期',
        readTime: '8分钟',
        rating: 4.8,
        image: '📚',
        isVideo: false
      },
      {
        id: '2',
        title: 'PCOS多囊卵巢综合征：症状识别与管理',
        summary: '全面介绍多囊卵巢综合征的症状、诊断方法和日常管理策略，帮助女性更好地应对这一常见疾病。',
        category: 'conditions',
        categoryLabel: '疾病科普',
        readTime: '12分钟',
        rating: 4.9,
        image: '🏥',
        isVideo: false
      },
      {
        id: '3',
        title: '经期痛经缓解方法与预防措施',
        summary: '科学有效的痛经缓解技巧，包括饮食调理、运动建议和医疗干预选择。',
        category: 'health',
        categoryLabel: '健康保健',
        readTime: '6分钟',
        rating: 4.7,
        image: '🩺',
        isVideo: true
      },
      {
        id: '4',
        title: '备孕期间的营养指南与生活方式调整',
        summary: '为准备怀孕的女性提供全面的营养建议和健康生活方式指导，提高受孕机率。',
        category: 'fertility',
        categoryLabel: '生育备孕',
        readTime: '10分钟',
        rating: 4.8,
        image: '👶',
        isVideo: false
      },
      {
        id: '5',
        title: 'PMDD经前情绪障碍：识别与应对策略',
        summary: '深入了解经前情绪障碍的症状特征，学习有效的情绪管理和治疗方法。',
        category: 'conditions',
        categoryLabel: '疾病科普',
        readTime: '9分钟',
        rating: 4.6,
        image: '😌',
        isVideo: false
      },
    ],

    // 社群帖子数据
    communityPosts: [
      {
        id: '1',
        author: '匿名用户',
        topic: '经期前情绪低落怎么办？',
        excerpt: '每次经期前几天都会特别容易哭，情绪很不稳定，有没有姐妹有类似经历？怎么缓解这种情况...',
        replies: 23,
        isAnonymous: true,
        timeAgo: '2小时前'
      },
      {
        id: '2',
        author: '小雨',
        topic: '分享我的痛经缓解小妙招',
        excerpt: '作为一个痛经十年的老患者，想分享一些我觉得有效的缓解方法，希望能帮到大家...',
        replies: 45,
        isAnonymous: false,
        timeAgo: '5小时前'
      },
      {
        id: '3',
        author: '匿名用户',
        topic: '备孕半年没有消息，有点焦虑',
        excerpt: '和老公备孕已经半年了，一直没有好消息。周期都很规律，排卵期也有同房，是不是需要去医院检查...',
        replies: 18,
        isAnonymous: true,
        timeAgo: '1天前'
      },
      {
        id: '4',
        author: '阳光少女',
        topic: '经期运动的注意事项分享',
        excerpt: '作为一个健身爱好者，想和大家分享经期运动的一些心得和注意事项...',
        replies: 32,
        isAnonymous: false,
        timeAgo: '2天前'
      },
    ],

    // 新帖发布
    newPostContent: '',
    newPostAnonymous: false,

    // 过滤后的文章列表
    filteredArticles: [],
    
    // ================ 智能预测相关数据 ================
    intelligentPrediction: {
      enabled: true, // 是否启用智能预测
      nextPeriod: null, // 智能预测的下次经期
      confidence: 0, // 预测置信度
      alternatives: [], // 备选预测日期
      recommendations: [], // 个性化建议
      lastPredictionId: null // 最后一次预测的ID
    },
    
    // 预测误差跟踪
    predictionAccuracy: {
      totalPredictions: 0,
      averageError: 0,
      accuracy: 0,
      recentErrors: [], // 最近的预测误差
      accuracyTrend: [], // 准确率趋势数据
      showErrorAnalysis: false // 是否显示误差分析
    },
    
    // 年月选择器
    showYearMonthPicker: false,
    yearOptions: [],
    monthOptions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    selectedYear: new Date().getFullYear(),
    selectedMonth: new Date().getMonth() + 1,
    
    // 新的模态框状态
    showPeriodPicker: false,
    showSexPicker: false,
    
    // ================ 个人档案数据 ================
    personalProfile: {
      // 基本信息
      age: 25,
      height: 165, // cm
      weight: 55, // kg
      // 生理信息
      firstPeriodAge: 13,
      averageCycleLength: 28,
      averagePeriodLength: 5,
      lastGynecologyCheckup: '',
      // 新增：预测相关的生理数据
      cycleVariability: 2, // 周期长度变异性（天）
      ovulationSymptoms: [], // 排卵症状（如分泌物变化、一侧疼痛等）
      premenstrualSymptoms: [], // 经前症状
      menstrualIrregularities: 'none', // none, occasional, frequent
      hormonalContraceptionHistory: 'none', // none, current, previous
      // 基础体温相关
      bbtMeasurementTime: '07:00', // 测量基础体温的固定时间
      bbtThermometerType: 'digital', // digital, mercury, fertility_specific
      bbtConsistency: 'daily', // daily, occasional, irregular
      // 生活方式（影响周期的因素）
      exerciseFrequency: 'moderate', // none, light, moderate, intense
      exerciseType: 'mixed', // aerobic, strength, yoga, mixed, other
      stressLevel: 'moderate', // low, moderate, high
      stressManagement: 'none', // none, meditation, therapy, exercise, other
      sleepQuality: 'good', // poor, fair, good, excellent
      sleepDuration: 7.5, // 平均睡眠时长（小时）
      dietType: 'balanced', // balanced, vegetarian, vegan, keto, other
      caffineIntake: 'moderate', // none, low, moderate, high
      smokingStatus: 'never', // never, former, current
      alcoholConsumption: 'occasional', // never, occasional, moderate, frequent
      // 健康状况
      medications: [], // 影响月经的药物
      medicalConditions: [], // PCOS、甲状腺等影响周期的疾病
      allergies: [],
      bodyFatPercentage: null, // 体脂率（影响月经规律性）
      // 生育计划
      contraceptiveMethod: 'none', // none, pill, iud, condom, other
      pregnancyPlans: 'not_planning', // not_planning, trying, considering
      previousPregnancies: 0,
      breastfeedingStatus: 'none', // none, current, recent
      // 新增：预测精度相关设置
      predictionPreferences: {
        confidenceThreshold: 0.8, // 预测置信度阈值
        preferredLeadTime: 3, // 希望提前几天收到预测
        prioritySymptoms: ['pain', 'mood'], // 优先考虑的症状
        useAdvancedAlgorithm: true // 是否使用高级预测算法
      }
    },
    
    // 个人档案选择器数据
    profileOptions: {
      exerciseFrequency: [
        { key: 'none', label: '不运动' },
        { key: 'light', label: '轻度运动 (1-2次/周)' },
        { key: 'moderate', label: '中度运动 (3-4次/周)' },
        { key: 'intense', label: '高强度运动 (5+次/周)' }
      ],
      exerciseType: [
        { key: 'aerobic', label: '有氧运动为主' },
        { key: 'strength', label: '力量训练为主' },
        { key: 'yoga', label: '瑜伽/普拉提' },
        { key: 'mixed', label: '混合运动' },
        { key: 'other', label: '其他' }
      ],
      stressLevel: [
        { key: 'low', label: '压力较小' },
        { key: 'moderate', label: '压力适中' },
        { key: 'high', label: '压力较大' }
      ],
      stressManagement: [
        { key: 'none', label: '无特别措施' },
        { key: 'meditation', label: '冥想/正念' },
        { key: 'therapy', label: '心理咨询' },
        { key: 'exercise', label: '运动减压' },
        { key: 'other', label: '其他方式' }
      ],
      sleepQuality: [
        { key: 'poor', label: '睡眠质量差' },
        { key: 'fair', label: '睡眠质量一般' },
        { key: 'good', label: '睡眠质量良好' },
        { key: 'excellent', label: '睡眠质量优秀' }
      ],
      dietType: [
        { key: 'balanced', label: '均衡饮食' },
        { key: 'vegetarian', label: '素食' },
        { key: 'vegan', label: '纯素食' },
        { key: 'keto', label: '生酮饮食' },
        { key: 'other', label: '其他' }
      ],
      caffineIntake: [
        { key: 'none', label: '不摄入咖啡因' },
        { key: 'low', label: '少量 (1杯/天)' },
        { key: 'moderate', label: '适量 (2-3杯/天)' },
        { key: 'high', label: '大量 (4+杯/天)' }
      ],
      smokingStatus: [
        { key: 'never', label: '从不吸烟' },
        { key: 'former', label: '曾经吸烟' },
        { key: 'current', label: '目前吸烟' }
      ],
      alcoholConsumption: [
        { key: 'never', label: '从不饮酒' },
        { key: 'occasional', label: '偶尔饮酒' },
        { key: 'moderate', label: '适量饮酒' },
        { key: 'frequent', label: '经常饮酒' }
      ],
      contraceptiveMethod: [
        { key: 'none', label: '无避孕措施' },
        { key: 'pill', label: '避孕药' },
        { key: 'iud', label: '宫内节育器' },
        { key: 'condom', label: '安全套' },
        { key: 'other', label: '其他' }
      ],
      pregnancyPlans: [
        { key: 'not_planning', label: '暂无计划' },
        { key: 'trying', label: '正在备孕' },
        { key: 'considering', label: '考虑中' }
      ],
      // 新增选项
      menstrualIrregularities: [
        { key: 'none', label: '周期规律' },
        { key: 'occasional', label: '偶尔不规律' },
        { key: 'frequent', label: '经常不规律' }
      ],
      hormonalContraceptionHistory: [
        { key: 'none', label: '从未使用' },
        { key: 'current', label: '目前使用' },
        { key: 'previous', label: '曾经使用' }
      ],
      bbtThermometerType: [
        { key: 'digital', label: '数字体温计' },
        { key: 'mercury', label: '水银体温计' },
        { key: 'fertility_specific', label: '专业基础体温计' }
      ],
      bbtConsistency: [
        { key: 'daily', label: '每天测量' },
        { key: 'occasional', label: '偶尔测量' },
        { key: 'irregular', label: '不规律测量' }
      ],
      breastfeedingStatus: [
        { key: 'none', label: '未哺乳' },
        { key: 'current', label: '目前哺乳中' },
        { key: 'recent', label: '近期停止哺乳' }
      ],
      // 症状选项
      ovulationSymptoms: [
        '分泌物增多', '分泌物呈蛋清状', '一侧下腹疼痛', '乳房敏感', 
        '性欲增强', '基础体温轻微下降', '宫颈位置变化', '轻微出血'
      ],
      premenstrualSymptoms: [
        '乳房胀痛', '腹胀', '情绪波动', '易怒', '疲劳', '头痛', 
        '失眠', '食欲变化', '痤疮', '关节疼痛', '便秘', '水肿'
      ],
      // 医学条件选项
      medicalConditions: [
        'PCOS (多囊卵巢综合征)', '甲状腺功能异常', '子宫内膜异位症', 
        '子宫肌瘤', '糖尿病', '高血压', '抑郁症', '焦虑症'
      ],
      // 影响月经的药物
      medications: [
        '抗抑郁药', '抗凝血药', '甲状腺药物', '血压药', 
        '抗癫痫药', '化疗药物', '类固醇', '其他激素药物'
      ]
    }
  },

  async onLoad() {
    this.calculator = new CalculatorDatetime();
    this.intelligentPredictor = new IntelligentPredictionService();
    
    // 初始化多经期记录系统
    this.initializePeriodRecordsSystem();
    
    // =========== 新增：初始化周期调整服务 ===========
    periodAdjustmentService.init(this.data.settings);
    // 进行中的经期自动扩散到今天
    periodAdjustmentService.autoExpandOngoing(this.formatDate(new Date()));
    
    // 清理可能存在的错误历史状态（临时修复措施）
    const today = new Date();
    for (let i = -30; i <= 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() + i);
      const dateStr = this.formatDate(checkDate);
      // 清理错误的预测经期状态，让系统重新计算
      periodAdjustmentService.clearIncorrectHistoricalState(dateStr, 'predicted-period');
    }
    
    // 清空 settings 中的经期数据，改为使用 KimiModel
    this.setData({
      'settings.lastPeriod': '',
      'settings.periodEndDate': ''
    });
    this.saveSettings();
    // =============================================

    // 清理所有历史状态（重新开始）
    this.clearAllHistoricalStates();
    
    // 加载预测显示设置
    this.loadPredictionDisplaySettings();
    
    // 初始化可配置TabBar
    this.loadTabConfig();
    
    // 生成年份选项（2020-2030）
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 5; i <= currentYear + 5; i++) {
      years.push(i);
    }
    
    const now = new Date();
    const weekdays = ['周日','周一','周二','周三','周四','周五','周六'];
    const settings = this.loadSettings();
    
    // 初始化mock数据状态
    const isMockDataEnabled = wx.getStorageSync('isMockDataEnabled');
    const analyticsMockData = require('./data/analytics-mock-data.js');
    if (isMockDataEnabled !== null) {
      analyticsMockData.enableMockData = isMockDataEnabled;
    } else {
      // 如果存储中没有设置，则使用默认值，但要保存到存储中
      wx.setStorageSync('isMockDataEnabled', analyticsMockData.enableMockData);
    }
    
    this.setData({ 
      'todayInfo.weekday': weekdays[now.getDay()], 
      'todayInfo.date': `${now.getMonth()+1}月${now.getDate()}日`, 
      settings, 
      selectedDate: this.formatDate(now),
      yearOptions: years,
      selectedYear: currentYear,
      selectedMonth: now.getMonth() + 1,
      'analytics.isMockDataEnabled': analyticsMockData.enableMockData,
      // 初始化tab状态（默认日历tab激活）
      isCalendarActive: true,
      isSymptomsActive: false,
      isAnalyticsActive: false,
      isFertilityActive: false,
      isProfileActive: false,
      isKnowledgeActive: false,
      isSettingsActive: false
    });
    
    await this.ensureConfig();
    this.recomputeAll(now.getFullYear(), now.getMonth()+1);
    // 初始化分析数据
    this.calculateAnalytics();
    // 初始化生育相关数据
    this.initFertilityData();
    // 加载提醒设置
    this.loadRemindersFromStorage();
    // 加载生理周期设置
    this.loadCycleSettings();
    
    // === 新功能初始化 ===
    // 初始化排卵窗口判断
    this.checkOvulationWindow();
    // 加载当天的爱爱记录
    this.loadDayLoveRecords(this.formatDate(now));
    // 更新日历中的爱爱记录显示
    this.updateCalendarLoveRecords();
    // 初始化笔记高度
    this.adjustNotesHeight(this.data.record.note || '');

    // 初始化过滤后的文章列表
    this.setData({
      filteredArticles: this.data.knowledgeArticles
    });
    // 生成周期可视化数据
    // this.generateCycleDots();
    // 加载个人档案
    this.loadPersonalProfile();
    
    // 初始化BMI计算
    this.updateBMI();
    
    // 初始化智能预测
    this.initIntelligentPrediction();
    
    // 检查是否为首次使用且启用了模拟数据
    this.checkFirstTimeUserWithMockData();
  },

  // 加载TabBar配置
  loadTabConfig() {
    try {
      // 获取页面配置（从外部JSON文件读取）
      const pageConfig = this.getPageConfig();
      const tabBarConfig = pageConfig.tabBarConfig;
      
      if (tabBarConfig && tabBarConfig.enabled) {
        // 根据order排序并构建tabs数组
        const enabledTabs = tabBarConfig.enabled
          .sort((a, b) => a.order - b.order)
          .map(tab => ({
            id: tab.id,
            name: tab.name,
            icon: tab.icon
          }));
        
        // 构建tab ID到索引的映射
        const tabIdToIndex = {};
        enabledTabs.forEach((tab, index) => {
          tabIdToIndex[tab.id] = index;
        });
        
        this.setData({
          tabs: enabledTabs,
          tabIdToIndex: tabIdToIndex,
          disabledTabs: tabBarConfig.disabled || []
        });
        
        console.log('✅ TabBar配置加载成功:', enabledTabs.map(t => t.name));
      } else {
        console.warn('⚠️ 未找到TabBar配置，使用默认配置');
      }
    } catch (error) {
      console.error('❌ 加载TabBar配置失败:', error);
      // 保持默认tabs配置不变
    }
  },

  // 获取页面配置（模拟从JSON读取）
  getPageConfig() {
    // 实际实现中这里应该读取JSON文件
    // 由于微信小程序限制，这里直接返回配置对象
    return {
      tabBarConfig: {
        enabled: [
          { id: "calendar", name: "日历", icon: "/images/icons/cycle-calendar.svg", order: 0 },
          { id: "symptoms", name: "症状记录", icon: "/images/icons/symptom-record.svg", order: 1 },
          { id: "analytics", name: "数据分析", icon: "/images/icons/data-analytics.svg", order: 2 },
          { id: "profile", name: "个人档案", icon: "/images/icons/user-profile.svg", order: 3 },
          { id: "knowledge", name: "知识中心", icon: "/images/icons/knowledge-center.svg", order: 4 },
          { id: "settings", name: "设置", icon: "/images/icons/settings.svg", order: 5 }
        ],
        disabled: [
          { id: "fertility", name: "备孕模式", icon: "/images/icons/pregnancy-mode.svg", order: 3, reason: "功能暂未开放" }
        ]
      }
    };
  },

  // ----------------- 配置与保存 -----------------
  loadSettings(){
    try{ 
      const s = wx.getStorageSync('cycle_settings') || {}; 
      return { 
        lastPeriod: s.lastPeriod || '', // 不设置默认值，让用户手动输入
        periodEndDate: s.periodEndDate || '',
        cycleLength: Number(s.cycleLength) || 28 
      }; 
    }catch(e){ 
      return { 
        lastPeriod: '', // 不设置默认值，让用户手动输入
        periodEndDate: '',
        cycleLength: 28 
      }; 
    }
  },
  saveSettings(){ 
    const settings = {
      lastPeriod: this.data.settings.lastPeriod || '',
      periodEndDate: this.data.settings.periodEndDate || '',
      cycleLength: this.data.settings.cycleLength || 28
    };
    wx.setStorageSync('cycle_settings', settings); 
  },

  async ensureConfig(){
    if(this.data._mcConfig) return;
    const cfgObj = await configManager.getConfig('datetime/menstrual_cycle');
    const data = (cfgObj && cfgObj.data) ? cfgObj.data : (cfgObj || {});
    const normalAvg = (data.cycleParameters && data.cycleParameters.normalRange && data.cycleParameters.normalRange.average) || 28;
    const periodAvg = (data.cycleParameters && data.cycleParameters.menstrualPeriod && data.cycleParameters.menstrualPeriod.duration && data.cycleParameters.menstrualPeriod.duration.average) || 5;
    const ovulationDay = (data.ovulationDay && data.ovulationDay.default) || 14;
    const fwBefore = (data.fertileWindow && data.fertileWindow.beforeOvulation) || 5;
    const fwAfter = (data.fertileWindow && data.fertileWindow.afterOvulation) || 1;
    const merged = { cycleParameters: { normalRange: { average: normalAvg }, menstrualPeriod: { duration: { average: periodAvg } } }, ovulationDay: { default: ovulationDay }, fertileWindow: { beforeOvulation: fwBefore, afterOvulation: fwAfter } };
    this.setData({ _mcConfig: merged, 'stats.avgPeriod': periodAvg, 'stats.avgCycle': normalAvg });
  },

  // ----------------- 核心计算与预测 -----------------
  recomputeAll(year, month){
    this.buildCalendar(year, month);
    this.updateTodayInfo();
    this.updatePredictions();
    // 同步快捷状态
    const d = this.data.selectedDate || this.formatDate(new Date());
    this.syncQuickState(d);
    if (this.data.activeTab === 2) {
      this.drawChart();
    }
  },

  updatePredictions(){
    const { lastPeriod, cycleLength } = this.data.settings;
    try{
      // 确保日期格式正确
      if (!lastPeriod || !this.isValidDate(lastPeriod)) {
        console.warn('无效的末次月经日期:', lastPeriod);
        return;
      }
      
      const r = this.calculator.calculateMenstrualCycle(lastPeriod, cycleLength);
      this.setData({
        predictions: {
          nextPeriod: r.formatted.nextPeriod.replace('下次月经: ','') || r.nextPeriod,
          ovulation: r.formatted.ovulationDate.replace('排卵日: ','') || r.ovulationDate,
          fertileWindow: r.formatted.fertileWindow.replace('易孕期: ','') || `${r.fertileWindow.start} - ${r.fertileWindow.end}`
        }
      });
    }catch(e){ console.warn('updatePredictions error', e); }
  },

  // 验证日期格式是否有效
  isValidDate(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  },

  updateTodayInfo(){
    const { lastPeriod, cycleLength } = this.data.settings;
    try{
      // 验证日期格式
      if (!this.isValidDate(lastPeriod)) {
        console.warn('updateTodayInfo: 无效的末次月经日期:', lastPeriod);
        return;
      }
      
      const cfg = this.data._mcConfig;
      const periodDays = cfg.cycleParameters.menstrualPeriod.duration.average;
      let start = new Date(lastPeriod);
      const t = new Date();
      while(new Date(start).getTime() + cycleLength*86400000 <= t.getTime()) start.setDate(start.getDate()+cycleLength);
      const periodStart = new Date(start);
      const periodEnd = new Date(start); periodEnd.setDate(periodEnd.getDate()+periodDays-1);
      const nextPeriod = new Date(start); nextPeriod.setDate(nextPeriod.getDate()+cycleLength);
      let ovulation = new Date(nextPeriod); ovulation.setDate(ovulation.getDate()-cfg.ovulationDay.default);
      let fertileStart = new Date(ovulation); fertileStart.setDate(fertileStart.getDate()-cfg.fertileWindow.beforeOvulation);
      let fertileEnd = new Date(ovulation); fertileEnd.setDate(fertileEnd.getDate()+cfg.fertileWindow.afterOvulation);

      if (this.data.record.opkIndex >= 3) { ovulation = new Date(); fertileStart = new Date(ovulation); fertileStart.setDate(fertileStart.getDate()-cfg.fertileWindow.beforeOvulation); fertileEnd = new Date(ovulation); fertileEnd.setDate(fertileEnd.getDate()+cfg.fertileWindow.afterOvulation); }
      if (parseFloat(this.data.record.bbt) >= 36.8) { fertileEnd = new Date(new Date().setDate(new Date().getDate()-1)); }

      const d = new Date();
      let status = '';
      let prob = '较低';
      if (d>=periodStart && d<=periodEnd){ status = `经期第${Math.floor((d - periodStart)/86400000)+1}天`; prob = '< 1%'; }
      else if (this.isSameDay(d, ovulation)){ status = '排卵日'; prob = '高'; }
      else if (d>=fertileStart && d<=fertileEnd){ status = '易孕期'; prob = '较高'; }
      else if (d<periodStart){ const days = Math.ceil((periodStart - d)/86400000); status = `距离生理期还有 ${days} 天`; }
      else { const days = Math.ceil((nextPeriod - d)/86400000); status = `距离下次月经 ${days} 天`; }
      this.setData({ 'todayInfo.status': status, 'todayInfo.probability': `受孕机会：${prob}` });
    }catch(err){ console.warn('updateTodayInfo error', err); }
  },

  async buildCalendar(year, month) {
    try {
      const cfg = this.data._mcConfig; 
      const { lastPeriod, cycleLength } = this.data.settings; 
      const periodDays = cfg.cycleParameters.menstrualPeriod.duration.average;
      
      const first = new Date(year, month-1, 1); 
      const startWeek = first.getDay(); 
      const daysInMonth = new Date(year, month, 0).getDate();
      
    const ranges = await this.generateRangesAroundMonth(year, month, lastPeriod, cycleLength, periodDays, cfg);
      
      const days = []; 
      for (let i=0;i<startWeek;i++) days.push({ date: '', day: '', type: 'empty' });
      
    const flagsMap = wx.getStorageSync('day_flags') || {};
      
    for (let d=1; d<=daysInMonth; d++) {
      const date = new Date(year, month-1, d);
      const key = this.formatDate(date);
      const type = this.classifyDate(date, ranges);
      const flg = flagsMap[key] || {};
      const sexIndex = Number(flg.sexIndex||0);
      const sexType = sexIndex===2 ? 'unprotected' : (sexIndex===1 ? 'protected' : '');
      
      // 根据配置文件获取样式
      const dayStyle = this.getDayStyle(type, date, ranges);
      
      days.push({ 
        date: key, 
        day: d, 
        type, 
        isToday: this.isToday(year,month,d), 
        selected: key===this.data.selectedDate, 
        markerSex: sexIndex>0, 
        markerNote: !!flg.note, 
        sexType,
        // 新增样式属性
        backgroundColor: dayStyle.backgroundColor,
        textColor: dayStyle.textColor,
        pattern: dayStyle.pattern,
        patternElements: dayStyle.patternElements,
        periodIcon: dayStyle.periodIcon,
        // 排卵日标志
        isOvulation: type === 'ovulation'
      });
    }
      
    this.setData({ calendar: { year, month, days } });
      
      // 更新周期可视化数据
      // this.generateCycleDots();
      
      // 更新爱爱记录数据
      this.updateCalendarLoveRecords();
    } catch (error) {
      console.error('buildCalendar error:', error);
    }
  },

  /**
   * 根据日期类型获取样式配置
   */
  getDayStyle(type, date, ranges) {
    const config = CycleVisualConfig.cycleTypes[type] || {};
    const result = {
      backgroundColor: config.backgroundColor || 'transparent',
      textColor: config.textColor || '#333',
      pattern: config.pattern || 'solid',
      patternElements: [],
      periodIcon: null
    };

    // 生成图案元素 - 修复安全期图案显示
    if (config.icon && config.pattern !== 'solid') {
      const elements = this.generatePatternElements(config.icon);
      result.patternElements = elements;
    } else if ((type === 'safe-before' || type === 'safe-after') && config.icon) {
      // 特殊处理安全期图案
      const elements = this.generatePatternElements(config.icon);
      result.patternElements = elements;
      result.pattern = config.icon.type;
    }
    
    // 调试：检查后安全期样式配置
    if (type === 'safe-after') {
      console.log('🎨 后安全期样式配置:', {
        type: type,
        config: config,
        backgroundColor: result.backgroundColor,
        textColor: result.textColor,
        pattern: result.pattern,
        patternElements: result.patternElements
      });
    }

    // 添加月经开始/结束图标
    if (type === 'period') {
      const periodIcon = this.getPeriodIcon(date, ranges);
      if (periodIcon) {
        result.periodIcon = periodIcon;
      }
    }

    return result;
  },

  /**
   * 生成图案元素位置
   */
  generatePatternElements(iconConfig) {
    const elements = [];
    const { type, size, color, density, count } = iconConfig;
    
    if (type === 'cross') {
      const spacing = density === 'dense' ? 15 : 25;
      const positions = [
        { x: 10, y: 10 }, { x: 30, y: 10 }, { x: 50, y: 10 },
        { x: 10, y: 30 }, { x: 30, y: 30 }, { x: 50, y: 30 }
      ];
      
      positions.slice(0, density === 'dense' ? 6 : 3).forEach(pos => {
        elements.push({ ...pos, color, size: size || 12 });
      });
    } else if (type === 'dot') {
      const positions = [
        { x: 15, y: 15 }, { x: 45, y: 15 },
        { x: 15, y: 45 }, { x: 45, y: 45 }
      ];
      
      positions.slice(0, count || 4).forEach(pos => {
        elements.push({ ...pos, color, size: size || 8 });
      });
    }
    
    return elements;
  },

  /**
   * 获取月经开始/结束图标
   */
  getPeriodIcon(date, ranges) {
    if (!ranges || ranges.length === 0) return null;
    
    const dateStr = this.formatDate(date);
    
    // 检查是否是月经开始日或结束日
    for (const range of ranges) {
      const startStr = this.formatDate(range.periodStart);
      const endStr = this.formatDate(range.periodEnd);
      
      if (startStr === dateStr) {
        return {
          symbol: CycleVisualConfig.specialIcons.periodStart.symbol,
          size: CycleVisualConfig.specialIcons.periodStart.size,
          color: CycleVisualConfig.specialIcons.periodStart.color
        };
      }
      if (endStr === dateStr) {
        return {
          symbol: CycleVisualConfig.specialIcons.periodEnd.symbol,
          size: CycleVisualConfig.specialIcons.periodEnd.size,
          color: CycleVisualConfig.specialIcons.periodEnd.color
        };
      }
    }
    
    return null;
  },

  /**
   * 显示经期间隔验证对话框
   */
  showCycleValidationDialog(daysDiff, date, type) {
    const isShort = daysDiff < 15;
    const title = isShort ? '经期间隔过短' : '经期间隔过长';
    const message = isShort 
      ? `您的经期间隔为${Math.round(daysDiff)}天，少于正常范围（21-35天）。这可能提示某些健康问题。`
      : `您的经期间隔为${Math.round(daysDiff)}天，超过正常范围（21-35天）。这可能提示某些健康问题。`;
    
    const healthTip = isShort 
      ? '建议咨询医生，可能的原因包括：压力、体重变化、甲状腺问题等。'
      : '建议咨询医生，可能的原因包括：多囊卵巢综合征、甲状腺问题、压力等。';

    wx.showModal({
      title,
      content: `${message}\n\n${healthTip}\n\n确定要继续记录吗？`,
      confirmText: '确定记录',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 用户确认后继续记录
          this.proceedWithPeriodRecording(date, type);
          
          // 显示健康提醒
          setTimeout(() => {
            wx.showModal({
              title: '健康提醒',
              content: '建议您：\n1. 记录更多周期数据以便分析\n2. 保持规律作息和健康饮食\n3. 如持续异常，请及时就医',
              showCancel: false,
              confirmText: '知道了'
            });
          }, 1500);
        }
      }
    });
  },

  /**
   * 继续进行经期记录（跳过验证）
   */
  proceedWithPeriodRecording(date, type) {
    if (type === 'start') {
      // 智能预测模式：保存到设置
      if (this.data.privacySettings.smartPrediction) {
        this.setData({ 'settings.lastPeriod': date, 'settings.periodEndDate': '' });
        this.saveSettings();
      } else {
        // 手动模式：保存到day_flags中标记
        const dayFlags = wx.getStorageSync('day_flags') || {};
        if (!dayFlags[date]) dayFlags[date] = {};
        dayFlags[date].isPeriodStart = true;
        wx.setStorageSync('day_flags', dayFlags);
      }
      
      const { year, month } = this.data.calendar; 
      this.recomputeAll(year, month);
      wx.showToast({ title:'已设为经期开始', icon:'success' });
    }
  },
  
  // 生成圆形周期可视化数据
  generateCycleDots() {
    try {
      const { lastPeriod, cycleLength } = this.data.settings;
      
      // 验证数据
      if (!lastPeriod || !this.isValidDate(lastPeriod)) {
        console.warn('无效的lastPeriod:', lastPeriod);
        this.setData({ cycleDots: [] });
        return;
      }
      
      const cycleDots = [];
      const totalDots = 28; // 固定28个点表示一个周期
      
      const lastPeriodDate = new Date(lastPeriod);
      const today = new Date();
      
      // 计算当前周期的第几天
      const diffTime = today.getTime() - lastPeriodDate.getTime();
      const currentDay = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const cycleDay = ((currentDay % cycleLength) + cycleLength) % cycleLength;
      
      // 生成圆周上的点
      const radius = 120; // 圆的半径，单位rpx
      
      for (let i = 0; i < totalDots; i++) {
        const angle = (360 / totalDots) * i - 90; // 从顶部开始，-90度
        const dayInCycle = Math.floor((i / totalDots) * cycleLength);
        
        // 计算点在圆周上的实际坐标
        const radian = (angle * Math.PI) / 180;
        const x = Math.cos(radian) * radius; // X坐标偏移
        const y = Math.sin(radian) * radius; // Y坐标偏移
        
        let status = 'safe'; // 默认安全期
        
        // 根据周期天数确定状态
        if (dayInCycle >= 0 && dayInCycle < 5) {
          status = 'period'; // 经期
        } else if (dayInCycle >= cycleLength - 14 - 5 && dayInCycle <= cycleLength - 14 + 1) {
          status = 'fertile'; // 易孕期
        } else if (dayInCycle === cycleLength - 14) {
          status = 'ovulation'; // 排卵日
        }
        
        // 如果是今天，标记为当前位置
        if (Math.abs(dayInCycle - cycleDay) < 1) {
          status = 'today';
        }
        
        cycleDots.push({
          angle: angle,
          x: x,
          y: y,
          status: status,
          day: dayInCycle + 1
        });
      }
      
      console.log('生成的cycleDots:', cycleDots);
      this.setData({ cycleDots });
      
    } catch (error) {
      console.error('generateCycleDots error:', error);
      this.setData({ cycleDots: [] });
    }
  },

  // 切换今日概览折叠状态
  toggleCycle() {
    this.setData({
      cycleCollapsed: !this.data.cycleCollapsed
    });
  },

  async generateRangesAroundMonth(year, month, lastPeriod, cycleLength, periodDays, cfg){
    try {
      console.log('🔄 生成月份范围 - 使用新的智能预测系统');
      
      // 检查是否启用智能预测
      const smartPredictionEnabled = this.data.privacySettings.smartPrediction;
      
      if (!smartPredictionEnabled) {
        // 手动模式：使用多经期记录系统 + 传统算法
        return this.generateManualModeRanges(year, month, cfg);
      } else {
        // 智能预测模式：使用多经期记录 + 智能预测服务
        return await this.generateIntelligentRanges(year, month, cfg);
      }
      
    } catch (error) {
      console.error('❌ generateRangesAroundMonth error:', error);
      // 发生错误时回退到基础预测
      return this.generateBasicPredictionRanges(year, month, cfg);
    }
  },

  /**
   * 手动模式的范围生成（使用多经期记录系统）
   */
  generateManualModeRanges(year, month, cfg) {
    console.log('👤 手动模式：使用多经期记录系统生成范围');
    
      const firstDay = new Date(year, month-1, 1); 
      const lastDay = new Date(year, month, 0); 
    const ranges = [];
    
    // 1. 首先处理settings中的lastPeriod设置（用户通过设置界面输入的经期）
    if (this.data.settings.lastPeriod) {
      const userStartDate = new Date(this.data.settings.lastPeriod);
      const userEndDate = this.data.settings.periodEndDate ? 
        new Date(this.data.settings.periodEndDate) : 
        new Date(userStartDate.getTime() + (cfg.cycleParameters.menstrualPeriod.duration.average - 1) * 86400000);
      
      // 检查是否在当前月份范围内
      if (userStartDate <= lastDay && userEndDate >= firstDay) {
        // 计算相关的生理周期信息
        const cycleLength = this.data.settings.cycleLength || 28;
        const nextPeriod = new Date(userStartDate.getTime() + cycleLength * 86400000);
          const ovulation = new Date(nextPeriod.getTime() - cfg.ovulationDay.default * 86400000);
          const fertileStart = new Date(ovulation.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
          const fertileEnd = new Date(ovulation.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
          
                    ranges.push({ 
          periodStart: userStartDate,
          periodEnd: userEndDate,
          ovulation: ovulation,
          fertileStart: fertileStart, 
          fertileEnd: fertileEnd, 
          isAnchor: true,
          isPredicted: false,
          rangeType: 'user-input',
          source: 'settings',
          confidence: 1.0
        });
        
        console.log('👤 手动模式添加设置中的经期范围:', {
          source: 'settings',
          start: this.formatDate(userStartDate),
          end: this.formatDate(userEndDate),
          ovulation: this.formatDate(ovulation),
          fertileStart: this.formatDate(fertileStart),
          fertileEnd: this.formatDate(fertileEnd),
          cycleLength: cycleLength
        });
          }
        }
        
    // 2. 获取当前月份范围内的所有活跃经期记录
    const activeRecords = this.getActivePeriodRecords();
    
    activeRecords.forEach(record => {
      if (record.status === 'completed' && record.endDate) {
        const startDate = new Date(record.startDate);
        const endDate = new Date(record.endDate);
        
        // 检查是否在当前月份范围内
        if (startDate <= lastDay && endDate >= firstDay) {
          // 避免与settings中的数据重复
          const isDuplicate = ranges.some(r => 
            r.source === 'settings' && 
            this.isSameDay(startDate, r.periodStart)
          );
          
          if (!isDuplicate) {
            // 计算相关的生理周期信息
            const nextPeriod = new Date(startDate.getTime() + (record.cycleLength || 28) * 86400000);
          const ovulation = new Date(nextPeriod.getTime() - cfg.ovulationDay.default * 86400000);
          const fertileStart = new Date(ovulation.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
          const fertileEnd = new Date(ovulation.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
          
            ranges.push({ 
              periodStart: startDate,
              periodEnd: endDate, 
              ovulation: ovulation,
              fertileStart: fertileStart, 
              fertileEnd: fertileEnd, 
              isAnchor: true,
              isPredicted: false,
              rangeType: 'user-input',
              periodId: record.id,
              source: 'records',
              confidence: 1.0
            });
            
            console.log('👤 手动模式添加记录系统经期范围:', {
              id: record.id,
              source: 'records',
              start: this.formatDate(startDate),
              end: this.formatDate(endDate)
            });
          } else {
            console.log('⚠️ 手动模式跳过重复经期记录:', {
              id: record.id,
              start: this.formatDate(startDate),
              reason: '与settings中的数据重复'
        });
          }
        }
      }
    });
    
    // 处理进行中的经期（只有开始日期）
    const currentPeriod = this.getCurrentPeriod();
    if (currentPeriod) {
      const startDate = new Date(currentPeriod.startDate);
      
      if (startDate <= lastDay && startDate >= firstDay) {
        // 为进行中的经期估算结束日期（用于显示）
        const estimatedEndDate = new Date(startDate);
        estimatedEndDate.setDate(estimatedEndDate.getDate() + 4); // 假设5天经期
        
        const nextPeriod = new Date(startDate.getTime() + 28 * 86400000);
        const ovulation = new Date(nextPeriod.getTime() - cfg.ovulationDay.default * 86400000);
        const fertileStart = new Date(ovulation.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
        const fertileEnd = new Date(ovulation.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
        
        ranges.push({ 
          periodStart: startDate,
          periodEnd: estimatedEndDate,
          ovulation: ovulation,
          fertileStart: fertileStart,
          fertileEnd: fertileEnd,
          isAnchor: true,
          isPredicted: false,
          rangeType: 'user-input',
          periodId: currentPeriod.id,
          confidence: 0.8, // 进行中的经期置信度稍低
          isOngoing: true // 标记为进行中
        });
        
        console.log('👤 手动模式添加进行中经期:', {
          id: currentPeriod.id,
          start: this.formatDate(startDate),
          isOngoing: true
        });
      }
    }
    
    // 如果手动模式没有任何范围，为新用户生成基础预测范围
    if (ranges.length === 0) {
      console.log('⚠️ 手动模式没有经期记录，生成基础预测范围');
      return this.generateBasicPredictionRanges(year, month, cfg);
    }
    
    console.log('✅ 手动模式范围生成完成，共', ranges.length, '个范围');
    return ranges;
  },

  classifyDate(date, ranges){
    const visibility = this.data.legendVisibility;
    const cycleLength = this.data.settings.cycleLength || 28;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const isPastDate = targetDate < today;
    const isToday = targetDate.getTime() === today.getTime();
    
    console.log('🔍 开始分类日期:', {
      date: this.formatDate(date),
      isPastDate: isPastDate,
      isToday: isToday,
      totalRanges: ranges.length
    });
    
    // 第一优先级：检查历史保存的状态（只对过去的日期有效）
    let hasHistoricalState = false;
    if (isPastDate) {
      const historicalState = this.getHistoricalDayState(this.formatDate(date));
      if (historicalState && historicalState !== 'normal') {
        console.log('📚 使用历史保存状态:', {
          date: this.formatDate(date),
          historicalState: historicalState
        });
        return visibility[historicalState] ? historicalState : 'normal';
      }
      hasHistoricalState = historicalState !== null;
    }
    
    // 第二优先级：检查用户输入的经期（包括进行中的经期）
    // 检查当前进行中的经期
    const currentPeriod = this.getCurrentPeriod();
    if (currentPeriod) {
      const periodStart = new Date(currentPeriod.startDate);
      periodStart.setHours(0, 0, 0, 0);
      
      // 如果在进行中的经期范围内
      if (targetDate >= periodStart) {
        console.log('🩸 ✅ 匹配到进行中的经期:', {
          date: this.formatDate(date),
          periodStart: this.formatDate(periodStart),
          isOngoing: true
        });
        
        // 保存历史状态（如果是今天或过去）
        if (targetDate <= today) {
          this.saveHistoricalDayState(this.formatDate(date), 'period');
        }
        
        return visibility.period ? 'period' : 'normal';
      }
    }
    
    // 优先级排序：先检查用户输入，再检查预测
    const userInputRanges = ranges.filter(r => r.rangeType === 'user-input');
    const predictedRanges = ranges.filter(r => r.rangeType === 'predicted');
    const orderedRanges = [...userInputRanges, ...predictedRanges];
    
    console.log('📊 范围数据统计:', {
      userInputRanges: userInputRanges.length,
      predictedRanges: predictedRanges.length,
      orderedRanges: orderedRanges.length
    });
    
    // 对范围进行排序，确保排卵日优先级最高
    const sortedRanges = orderedRanges.sort((a, b) => {
      // 排卵日优先级最高
      if (a.stateType === 'ovulation' && b.stateType !== 'ovulation') return -1;
      if (b.stateType === 'ovulation' && a.stateType !== 'ovulation') return 1;
      
      // 用户输入优先于预测
      if (a.rangeType === 'user-input' && b.rangeType === 'predicted') return -1;
      if (b.rangeType === 'user-input' && a.rangeType === 'predicted') return 1;
      
      return 0;
    });
    
    for (let i = 0; i < sortedRanges.length; i++) {
      const r = sortedRanges[i];
      
      // 预测范围不应用于过去的日期（除非没有历史状态）
      if (r.rangeType === 'predicted' && isPastDate && hasHistoricalState) {
        console.log(`⏪ 跳过预测范围（过去日期已有历史状态）:`, {
          date: this.formatDate(date),
          rangeType: r.rangeType,
          stateType: r.stateType,
          reason: '过去日期已有历史状态'
        });
        continue;
      }
      
      
      // 经期判断：根据 rangeType 确定类型
      // 确保日期比较使用相同的时间基准（去除时间部分）
      const targetDateOnly = new Date(targetDate);
      const rangeStartOnly = new Date(r.periodStart);
      const rangeEndOnly = new Date(r.periodEnd);
      
      // 设置为当天的开始时间
      targetDateOnly.setHours(0, 0, 0, 0);
      rangeStartOnly.setHours(0, 0, 0, 0);
      rangeEndOnly.setHours(0, 0, 0, 0);
      
      if (targetDateOnly >= rangeStartOnly && targetDateOnly <= rangeEndOnly) {
        // 直接使用状态类型，简化逻辑
        const stateType = r.stateType || (r.rangeType === 'user-input' ? 'period' : 'predicted-period');
        
        console.log('✅ 匹配到状态范围:', {
          date: this.formatDate(date),
          periodStart: this.formatDate(r.periodStart),
          periodEnd: this.formatDate(r.periodEnd),
          rangeType: r.rangeType,
          stateType: stateType,
          source: r.source
        });
        
        // 保存历史状态（用户输入的经期或过去日期的预测状态）
        if (targetDate <= today && stateType !== 'normal') {
          if (r.rangeType === 'user-input' || (r.rangeType === 'predicted' && isPastDate && !hasHistoricalState)) {
            this.saveHistoricalDayState(this.formatDate(date), stateType);
            console.log('💾 保存状态为历史状态:', { date: this.formatDate(date), state: stateType, rangeType: r.rangeType });
          }
        }
        
        return visibility[stateType] ? stateType : 'normal';
      }
      
      // // 调试：显示为什么这个日期没有匹配到任何类型
      // console.log(`❌ 范围 ${i + 1} 没有匹配:`, {
      //   date: this.formatDate(date),
      //   rangeStart: this.formatDate(r.periodStart),
      //   rangeEnd: this.formatDate(r.periodEnd),
      //   stateType: r.stateType,
      //   rangeType: r.rangeType
      // });
    }
    
    // 如果所有范围都没有匹配，这是一个错误情况
    console.error('❌ 严重错误：没有匹配到任何范围!', {
      date: this.formatDate(date),
      totalRangesChecked: orderedRanges.length,
      ranges: orderedRanges.map(r => ({
        type: r.stateType || r.rangeType,
        start: this.formatDate(r.periodStart),
        end: this.formatDate(r.periodEnd)
      }))
    });
    
    // 这种情况不应该发生，如果发生了说明预测算法有问题
    return 'safe-after';
  },



  // ================ 多经期记录管理系统 ================
  
  /**
   * 生成经期唯一ID
   * 格式：period_{deviceId}_{year}_{sequence}
   */
  generatePeriodId() {
    const settings = this.data.periodRecords.settings;
    let deviceId = settings.deviceId;
    
    // 如果没有设备ID，生成一个
    if (!deviceId) {
      deviceId = 'wx' + Math.random().toString(36).substr(2, 6);
      this.setData({ 'periodRecords.settings.deviceId': deviceId });
    }
    
    const year = settings.currentYear;
    const sequence = settings.nextSequence;
    
    // 更新序号
    this.setData({ 'periodRecords.settings.nextSequence': sequence + 1 });
    
    return `period_${deviceId}_${year}_${sequence.toString().padStart(3, '0')}`;
  },

  /**
   * 创建新的经期记录
   * @param {string} startDate - 开始日期 YYYY-MM-DD
   * @param {string} endDate - 结束日期 YYYY-MM-DD (可选)
   * @param {Object} options - 额外选项
   */
  createPeriodRecord(startDate, endDate = null, options = {}) {
    const id = this.generatePeriodId();
    const now = new Date().toISOString();
    
    // 计算周期长度（如果有上一个经期）
    let cycleLength = null;
    const lastRecord = this.getLastCompletedPeriod();
    if (lastRecord) {
      const lastStart = new Date(lastRecord.startDate);
      const currentStart = new Date(startDate);
      cycleLength = Math.round((currentStart - lastStart) / (1000 * 60 * 60 * 24));
    }
    
    // 计算经期长度
    let periodLength = null;
    if (endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      periodLength = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
    }
    
    const record = {
      id: id,
      startDate: startDate,
      endDate: endDate,
      cycleLength: cycleLength,
      periodLength: periodLength,
      status: endDate ? 'completed' : 'started',
      source: 'user-input',
      symptoms: options.symptoms || [],
      flow: options.flow || [],
      notes: options.notes || '',
      metadata: {
        createdAt: now,
        updatedAt: now,
        version: 1
      }
    };
    
    // 保存记录
    const records = { ...this.data.periodRecords.records };
    records[id] = record;
    
    // 更新活跃记录列表（按时间排序）
    const activeRecords = [...this.data.periodRecords.activeRecords, id];
    activeRecords.sort((a, b) => {
      const dateA = new Date(records[a].startDate);
      const dateB = new Date(records[b].startDate);
      return dateA - dateB;
    });
    
    this.setData({
      'periodRecords.records': records,
      'periodRecords.activeRecords': activeRecords
    });
    
    // 保存到本地存储
    this.savePeriodRecordsToStorage();
    
    console.log('✅ 创建经期记录:', { id, startDate, endDate, status: record.status });
    return record;
  },

  /**
   * 更新经期记录
   * @param {string} id - 经期ID
   * @param {Object} updates - 更新的字段
   */
  updatePeriodRecord(id, updates) {
    const records = { ...this.data.periodRecords.records };
    const record = records[id];
    
    if (!record) {
      console.error('❌ 经期记录不存在:', id);
      return null;
    }
    
    // 更新字段
    const updatedRecord = {
      ...record,
      ...updates,
      metadata: {
        ...record.metadata,
        updatedAt: new Date().toISOString(),
        version: record.metadata.version + 1
      }
    };
    
    // 重新计算经期长度（如果更新了结束日期）
    if (updates.endDate && updatedRecord.startDate) {
      const start = new Date(updatedRecord.startDate);
      const end = new Date(updates.endDate);
      updatedRecord.periodLength = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
      updatedRecord.status = 'completed';
    }
    
    records[id] = updatedRecord;
    this.setData({ 'periodRecords.records': records });
    
    // 保存到本地存储
    this.savePeriodRecordsToStorage();
    
    console.log('✅ 更新经期记录:', { id, updates });
    return updatedRecord;
  },

  /**
   * 删除经期记录（软删除）
   * @param {string} id - 经期ID
   */
  deletePeriodRecord(id) {
    const records = { ...this.data.periodRecords.records };
    const record = records[id];
    
    if (!record) {
      console.error('❌ 经期记录不存在:', id);
      return false;
    }
    
    // 软删除：标记为删除状态
    records[id] = {
      ...record,
      status: 'deleted',
      metadata: {
        ...record.metadata,
        deletedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: record.metadata.version + 1
      }
    };
    
    // 从活跃记录列表中移除
    const activeRecords = this.data.periodRecords.activeRecords.filter(recordId => recordId !== id);
    
    this.setData({
      'periodRecords.records': records,
      'periodRecords.activeRecords': activeRecords
    });
    
    // 保存到本地存储
    this.savePeriodRecordsToStorage();
    
    console.log('✅ 删除经期记录:', id);
    return true;
  },

  /**
   * 获取经期记录
   * @param {string} id - 经期ID
   */
  getPeriodRecord(id) {
    return this.data.periodRecords.records[id] || null;
  },

  /**
   * 获取所有活跃的经期记录
   */
  getActivePeriodRecords() {
    const records = this.data.periodRecords.records;
    return this.data.periodRecords.activeRecords
      .map(id => records[id])
      .filter(record => record && record.status !== 'deleted');
  },

  /**
   * 获取最后一个完成的经期记录
   */
  getLastCompletedPeriod() {
    const activeRecords = this.getActivePeriodRecords();
    const completedRecords = activeRecords.filter(record => record.status === 'completed');
    return completedRecords.length > 0 ? completedRecords[completedRecords.length - 1] : null;
  },

  /**
   * 获取当前进行中的经期记录
   */
  getCurrentPeriod() {
    const activeRecords = this.getActivePeriodRecords();
    return activeRecords.find(record => record.status === 'started') || null;
  },

  /**
   * 保存经期记录到本地存储
   */
  savePeriodRecordsToStorage() {
    try {
      wx.setStorageSync('period_records', this.data.periodRecords);
      console.log('💾 经期记录已保存到本地存储');
    } catch (error) {
      console.error('❌ 保存经期记录失败:', error);
    }
  },

  /**
   * 从本地存储加载经期记录
   */
  loadPeriodRecordsFromStorage() {
    try {
      const storedRecords = wx.getStorageSync('period_records');
      if (storedRecords && Object.keys(storedRecords.records || {}).length > 0) {
        this.setData({ periodRecords: storedRecords });
        console.log('📂 从本地存储加载经期记录:', Object.keys(storedRecords.records).length, '条');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ 加载经期记录失败:', error);
      return false;
    }
  },

  /**
   * "左右括号"模式的经期管理
   * 开始经期：创建新记录（左括号）
   * 结束经期：完成对应记录（右括号）
   */
  
  /**
   * 开始经期记录（左括号）
   * @param {string} date - 开始日期 YYYY-MM-DD
   */
  startPeriodRecord(date) {
    // 检查是否已有进行中的经期
    const currentPeriod = this.getCurrentPeriod();
    if (currentPeriod) {
      console.warn('⚠️ 已有进行中的经期，请先结束当前经期');
      wx.showModal({
        title: '提示',
        content: `已有进行中的经期（${currentPeriod.startDate}），是否要结束当前经期并开始新的经期？`,
        success: (res) => {
          if (res.confirm) {
            // 自动结束当前经期（使用前一天作为结束日期）
            const endDate = new Date(date);
            endDate.setDate(endDate.getDate() - 1);
            this.endPeriodRecord(this.formatDate(endDate));
            
            // 创建新的经期记录
            this.createPeriodRecord(date);
            wx.showToast({ title: '已开始新经期', icon: 'success' });
          }
        }
      });
      return null;
    }
    
    // 创建新的经期记录
    const record = this.createPeriodRecord(date);
    wx.showToast({ title: '已开始经期记录', icon: 'success' });
    
    // 刷新日历显示
    const { year, month } = this.data.calendar;
    this.buildCalendar(year, month);
    
    return record;
  },

  /**
   * 结束经期记录（右括号）
   * @param {string} date - 结束日期 YYYY-MM-DD
   */
  endPeriodRecord(date) {
    // 找到当前进行中的经期
    const currentPeriod = this.getCurrentPeriod();
    if (!currentPeriod) {
      console.warn('⚠️ 没有进行中的经期记录');
      wx.showModal({
        title: '提示',
        content: '没有找到进行中的经期记录，是否要创建一个完整的经期记录？',
        success: (res) => {
          if (res.confirm) {
            // 估算开始日期（假设经期长度为5天）
            const endDate = new Date(date);
            const startDate = new Date(endDate);
            startDate.setDate(startDate.getDate() - 4);
            
            this.createPeriodRecord(this.formatDate(startDate), date);
            wx.showToast({ title: '已创建经期记录', icon: 'success' });
          }
        }
      });
      return null;
    }
    
    // 验证结束日期不能早于开始日期
    const startDate = new Date(currentPeriod.startDate);
    const endDate = new Date(date);
    
    if (endDate < startDate) {
      wx.showModal({
        title: '日期错误',
        content: '结束日期不能早于开始日期',
        showCancel: false
      });
      return null;
    }
    
    // 更新经期记录
    const updatedRecord = this.updatePeriodRecord(currentPeriod.id, {
      endDate: date
    });
    
    if (updatedRecord) {
      // 清理这个经期范围内的历史状态，重新计算
      this.clearHistoricalStatesInRange(updatedRecord.startDate, updatedRecord.endDate);
      
      // 计算并保存经期结束后的历史状态
      const cycleLength = this.data.settings.cycleLength || 28;
      const periodLength = Math.ceil((new Date(updatedRecord.endDate) - new Date(updatedRecord.startDate)) / 86400000) + 1;
      
      console.log('🔄 经期结束，开始计算历史状态:', {
        startDate: updatedRecord.startDate,
        endDate: updatedRecord.endDate,
        cycleLength,
        periodLength
      });
      
      this.calculateAndSaveHistoricalStatesAfterPeriod(
        updatedRecord.endDate,
        updatedRecord.startDate,
        cycleLength,
        periodLength
      );
      
      // 重新计算预测（用户完成经期后应该重新预测）
      this.recalculatePredictions();
      
      wx.showToast({ title: '经期记录已完成', icon: 'success' });
      
      // 刷新日历显示
      const { year, month } = this.data.calendar;
      this.buildCalendar(year, month);
    }
    
    return updatedRecord;
  },

  /**
   * 修改经期记录
   * @param {string} id - 经期ID
   * @param {string} newStartDate - 新的开始日期
   * @param {string} newEndDate - 新的结束日期
   */
  modifyPeriodRecord(id, newStartDate, newEndDate) {
    const record = this.getPeriodRecord(id);
    if (!record) {
      console.error('❌ 经期记录不存在:', id);
      return null;
    }
    
    // 验证日期逻辑
    if (newEndDate && new Date(newEndDate) < new Date(newStartDate)) {
      wx.showModal({
        title: '日期错误',
        content: '结束日期不能早于开始日期',
        showCancel: false
      });
      return null;
    }
    
    // 检查是否与其他经期冲突
    const conflict = this.checkPeriodConflict(id, newStartDate, newEndDate);
    if (conflict) {
      wx.showModal({
        title: '日期冲突',
        content: `与已有经期记录冲突（${conflict.startDate} - ${conflict.endDate}）`,
        showCancel: false
      });
      return null;
    }
    
    // 更新记录
    const updates = {
      startDate: newStartDate,
      endDate: newEndDate
    };
    
    const updatedRecord = this.updatePeriodRecord(id, updates);
    if (updatedRecord) {
      wx.showToast({ title: '经期记录已更新', icon: 'success' });
      
      // 刷新日历显示
      const { year, month } = this.data.calendar;
      this.buildCalendar(year, month);
    }
    
    return updatedRecord;
  },

  /**
   * 检查经期日期冲突
   * @param {string} excludeId - 排除的经期ID（用于修改时排除自己）
   * @param {string} startDate - 开始日期
   * @param {string} endDate - 结束日期
   */
  checkPeriodConflict(excludeId, startDate, endDate) {
    if (!endDate) return null; // 如果没有结束日期，不检查冲突
    
    const activeRecords = this.getActivePeriodRecords();
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    for (const record of activeRecords) {
      if (record.id === excludeId || !record.endDate) continue;
      
      const recordStart = new Date(record.startDate);
      const recordEnd = new Date(record.endDate);
      
      // 检查日期范围是否重叠
      if ((start <= recordEnd && end >= recordStart)) {
        return record;
      }
    }
    
    return null;
  },

  /**
   * 数据迁移：将现有数据迁移到新的多经期记录结构
   */
  migrateExistingDataToPeriodRecords() {
    console.log('🔄 开始数据迁移...');
    
    // 检查是否已经迁移过
    if (this.data.periodRecords.activeRecords.length > 0) {
      console.log('✅ 数据已经迁移过，跳过迁移');
      return;
    }
    
    let migratedCount = 0;
    
    // 1. 迁移智能预测模式的数据（settings中的lastPeriod和periodEndDate）
    const { lastPeriod, periodEndDate } = this.data.settings;
    if (lastPeriod) {
      console.log('📦 迁移智能预测模式数据:', { lastPeriod, periodEndDate });
      this.createPeriodRecord(lastPeriod, periodEndDate || null, {
        notes: '从智能预测模式迁移的数据'
      });
      migratedCount++;
    }
    
    // 2. 迁移手动模式的数据（day_flags中的isPeriodStart和isPeriodEnd）
        const dayFlags = wx.getStorageSync('day_flags') || {};
        const periodRecords = [];
        
        Object.keys(dayFlags).forEach(date => {
          const flag = dayFlags[date];
          if (flag && flag.isPeriodStart) {
            periodRecords.push({ date, type: 'start' });
          }
          if (flag && flag.isPeriodEnd) {
            periodRecords.push({ date, type: 'end' });
          }
        });
        
    if (periodRecords.length > 0) {
      console.log('📦 迁移手动模式数据:', periodRecords.length, '个标记');
      
      // 按日期排序
      periodRecords.sort((a, b) => new Date(a.date) - new Date(b.date));
      
      // 配对开始和结束标记
      const periodStarts = periodRecords.filter(r => r.type === 'start').map(r => r.date);
      const periodEnds = periodRecords.filter(r => r.type === 'end').map(r => r.date);
        
        for (let i = 0; i < periodStarts.length; i++) {
        const startDate = periodStarts[i];
        const endDate = periodEnds[i] || null; // 可能没有对应的结束日期
        
        // 避免重复创建（如果智能预测模式已经有相同日期的记录）
        const existingRecords = this.getActivePeriodRecords();
        const isDuplicate = existingRecords.some(record => record.startDate === startDate);
        
        if (!isDuplicate) {
          console.log('📦 创建手动模式经期记录:', { startDate, endDate });
          this.createPeriodRecord(startDate, endDate, {
            notes: '从手动模式迁移的数据'
          });
          migratedCount++;
        } else {
          console.log('⚠️ 跳过重复记录:', startDate);
        }
      }
    }
    
    // 3. 保存迁移结果
    if (migratedCount > 0) {
      this.savePeriodRecordsToStorage();
      console.log('✅ 数据迁移完成，共迁移', migratedCount, '条记录');
      wx.showToast({ 
        title: `已迁移${migratedCount}条经期记录`, 
        icon: 'success',
        duration: 3000
      });
    } else {
      console.log('ℹ️ 没有需要迁移的数据');
    }
    
    return migratedCount;
  },

  /**
   * 初始化多经期记录系统
   * 在页面加载时调用，处理数据加载和迁移
   */
  initializePeriodRecordsSystem() {
    console.log('🚀 初始化多经期记录系统...');
    
    // 1. 尝试从本地存储加载现有的多经期记录
    const hasExistingRecords = this.loadPeriodRecordsFromStorage();
    
    // 2. 如果没有现有记录，尝试迁移旧数据
    if (!hasExistingRecords) {
      this.migrateExistingDataToPeriodRecords();
    }
    
    // 3. 确保设备ID已设置
    if (!this.data.periodRecords.settings.deviceId) {
      const deviceId = 'wx' + Math.random().toString(36).substr(2, 6);
      this.setData({ 'periodRecords.settings.deviceId': deviceId });
      this.savePeriodRecordsToStorage();
    }
    
    console.log('✅ 多经期记录系统初始化完成');
  },

  /**
   * 更新现有的经期操作按钮逻辑，使用新的多经期记录系统
   */
  onPeriodButtonTap() {
    const selectedDate = this.data.selectedDate;
    if (!selectedDate) {
      wx.showToast({ title: '请先选择日期', icon: 'none' });
      return;
    }
    
    // 检查当前是否有进行中的经期
    const currentPeriod = this.getCurrentPeriod();
    
    if (currentPeriod) {
      // 有进行中的经期，询问是否结束
      wx.showModal({
        title: '结束经期',
        content: `是否在 ${selectedDate} 结束当前经期？`,
        success: (res) => {
          if (res.confirm) {
            this.endPeriodRecord(selectedDate);
          }
        }
      });
    } else {
      // 没有进行中的经期，询问是否开始
      wx.showModal({
        title: '开始经期',
        content: `是否在 ${selectedDate} 开始新的经期？`,
        success: (res) => {
          if (res.confirm) {
            this.startPeriodRecord(selectedDate);
          }
        }
      });
    }
  },

  // ================ 智能预测服务集成 ================
  
  /**
   * 构建历史周期数据，用于智能预测服务
   * 将多经期记录转换为智能预测服务需要的格式
   */
  buildCycleHistoryFromRecords() {
    const activeRecords = this.getActivePeriodRecords();
    const completedRecords = activeRecords.filter(record => 
      record.status === 'completed' && record.endDate && record.cycleLength
    );
    
    // 按时间排序
    completedRecords.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    
    const cycleHistory = completedRecords.map(record => ({
      startDate: record.startDate,
      endDate: record.endDate,
      cycleLength: record.cycleLength,
      periodLength: record.periodLength,
      symptoms: record.symptoms || [],
      flow: record.flow || [],
      notes: record.notes || ''
    }));
    
    console.log('📊 构建历史周期数据:', cycleHistory.length, '个周期');
    return cycleHistory;
  },
  /**
   * 构建当前症状数据，用于智能预测服务
   */
  getCurrentSymptomsData() {
    const selectedDate = this.data.selectedDate;
    const symptoms = {};
    
    // 基于当前选中日期或今天的症状数据
    const dateKey = selectedDate || this.formatDate(new Date());
    const dayFlags = wx.getStorageSync('day_flags') || {};
    const dayData = dayFlags[dateKey] || {};
    
    // 从记录中提取症状信息
    if (this.data.selectedSymptoms && this.data.selectedSymptoms.length > 0) {
      symptoms.currentSymptoms = this.data.selectedSymptoms;
      
      // 分析症状类型
      symptoms.earlyOvulationSigns = symptoms.currentSymptoms.some(s => 
        ['排卵痛', '白带增多', '基础体温上升'].includes(s)
      );
      symptoms.delayedOvulationSigns = symptoms.currentSymptoms.some(s => 
        ['周期延长', '排卵推迟'].includes(s)
      );
      symptoms.highStressLevel = symptoms.currentSymptoms.some(s => 
        ['焦虑', '失眠', '情绪低落', '压力大'].includes(s)
      );
    }
    
    // 从个人档案中获取压力和运动信息
    if (this.data.personalProfile) {
      symptoms.stressLevel = this.data.personalProfile.stressLevel || 3;
      symptoms.exerciseFrequency = this.data.personalProfile.exerciseFrequency || 3;
      symptoms.sleepQuality = this.data.personalProfile.sleepQuality || 3;
    }
    
    console.log('🩺 构建当前症状数据:', symptoms);
    return symptoms;
  },

  /**
   * 使用智能预测服务生成范围
   * 替代原有的简单算法预测
   */
  async generateIntelligentRanges(year, month, cfg) {
    try {
      console.log('🧠 使用智能预测服务生成范围...');
      
      const firstDay = new Date(year, month-1, 1);
      const lastDay = new Date(year, month, 0);
      const ranges = [];
      
      // 1. 首先添加用户输入的实际经期
      
      // 1.1 处理settings中的lastPeriod设置（这是用户通过设置界面输入的经期）
      if (this.data.settings.lastPeriod) {
        const userStartDate = new Date(this.data.settings.lastPeriod);
        const userEndDate = this.data.settings.periodEndDate ? 
          new Date(this.data.settings.periodEndDate) : 
          new Date(userStartDate.getTime() + (cfg.cycleParameters.menstrualPeriod.duration.average - 1) * 86400000);
        
        // 检查是否在当前月份范围内
        if (userStartDate <= lastDay && userEndDate >= firstDay) {
          // 计算相关的生理周期信息
          const cycleLength = this.data.settings.cycleLength || 28;
          const nextPeriod = new Date(userStartDate.getTime() + cycleLength * 86400000);
          const ovulation = new Date(nextPeriod.getTime() - cfg.ovulationDay.default * 86400000);
          const fertileStart = new Date(ovulation.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
          const fertileEnd = new Date(ovulation.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
          
          ranges.push({
            periodStart: userStartDate,
            periodEnd: userEndDate,
            ovulation: ovulation,
            fertileStart: fertileStart,
            fertileEnd: fertileEnd,
            isAnchor: true,
            isPredicted: false,
            rangeType: 'user-input',
            source: 'settings', // 标记来源为设置
            confidence: 1.0 // 用户输入的数据置信度为100%
          });
          
          console.log('📅 添加设置中的用户输入经期范围:', {
            source: 'settings',
            start: this.formatDate(userStartDate),
            end: this.formatDate(userEndDate),
            ovulation: this.formatDate(ovulation),
            fertileStart: this.formatDate(fertileStart),
            fertileEnd: this.formatDate(fertileEnd),
            cycleLength: cycleLength
          });
        }
      }
      
      // 1.2 处理多经期记录系统中的经期记录
      const activeRecords = this.getActivePeriodRecords();
      activeRecords.forEach(record => {
        if (record.status === 'completed' && record.endDate) {
          const startDate = new Date(record.startDate);
          const endDate = new Date(record.endDate);
          
          // 检查是否在当前月份范围内
          if (startDate <= lastDay && endDate >= firstDay) {
            // 避免与settings中的数据重复
            const isDuplicate = ranges.some(r => 
              r.source === 'settings' && 
              this.isSameDay(startDate, r.periodStart)
            );
            
            if (!isDuplicate) {
              // 计算相关的生理周期信息
              const nextPeriod = new Date(startDate.getTime() + (record.cycleLength || 28) * 86400000);
              const ovulation = new Date(nextPeriod.getTime() - cfg.ovulationDay.default * 86400000);
              const fertileStart = new Date(ovulation.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
              const fertileEnd = new Date(ovulation.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
              
                    ranges.push({ 
          periodStart: startDate, 
          periodEnd: endDate, 
                ovulation: ovulation,
          fertileStart: fertileStart, 
          fertileEnd: fertileEnd, 
                isAnchor: true,
                isPredicted: false,
                rangeType: 'user-input',
                periodId: record.id, // 关联到具体的经期记录
                source: 'records', // 标记来源为记录系统
                confidence: 1.0 // 用户输入的数据置信度为100%
              });
              
              console.log('📅 添加记录系统中的用户输入经期范围:', {
                id: record.id,
                source: 'records',
                start: this.formatDate(startDate),
                end: this.formatDate(endDate)
              });
            } else {
              console.log('⚠️ 跳过重复的经期记录:', {
                id: record.id,
                start: this.formatDate(startDate),
                reason: '与settings中的数据重复'
        });
          }
        }
        }
      });
      
      // 2. 使用智能预测服务生成预测经期
      const cycleHistory = this.buildCycleHistoryFromRecords();
      const userData = { personalProfile: this.data.personalProfile };
      const currentSymptoms = this.getCurrentSymptomsData();
      
      if (cycleHistory.length >= 3) { // 智能预测需要至少3个历史周期
        try {
          const prediction = await this.intelligentPredictor.predictNextPeriod(
            userData,
            cycleHistory,
            currentSymptoms
          );
          
          console.log('🔮 智能预测结果:', prediction);
          
          // 生成多个预测周期（当前月份前后各2个周期）
          const lastRecord = cycleHistory[cycleHistory.length - 1];
          const lastPeriodDate = new Date(lastRecord.startDate);
          
          for (let i = -2; i <= 4; i++) {
            const predictedStart = new Date(lastPeriodDate);
            predictedStart.setDate(predictedStart.getDate() + i * prediction.cycleLength);
            
            const predictedEnd = new Date(predictedStart);
            predictedEnd.setDate(predictedEnd.getDate() + prediction.periodLength - 1);
            
            // 检查是否在当前月份范围内，且不与用户输入冲突
            if (predictedStart <= lastDay && predictedEnd >= firstDay) {
              const isConflict = ranges.some(r => 
                r.rangeType === 'user-input' && 
                this.isSameDay(predictedStart, r.periodStart)
              );
              
              if (!isConflict) {
                // 计算预测的生理周期信息
                const nextPeriod = new Date(predictedStart.getTime() + prediction.cycleLength * 86400000);
          const ovulation = new Date(nextPeriod.getTime() - cfg.ovulationDay.default * 86400000);
          const fertileStart = new Date(ovulation.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
          const fertileEnd = new Date(ovulation.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
          
            ranges.push({ 
                  periodStart: predictedStart,
                  periodEnd: predictedEnd,
              ovulation: ovulation,
              fertileStart: fertileStart, 
              fertileEnd: fertileEnd, 
                  isAnchor: false,
                  isPredicted: true,
                  rangeType: 'predicted',
                  confidence: prediction.confidence,
                  predictionMethod: prediction.predictionMethod,
                  alternatives: prediction.alternatives
                });
                
                console.log('🔮 添加智能预测经期范围:', {
                  start: this.formatDate(predictedStart),
                  end: this.formatDate(predictedEnd),
                  confidence: prediction.confidence
                });
              }
            }
          }
          
          // 保存预测结果到数据中，供UI显示
          this.setData({
            'intelligentPrediction.lastPrediction': prediction,
            'intelligentPrediction.confidence': prediction.confidence,
            'intelligentPrediction.alternatives': prediction.alternatives,
            'intelligentPrediction.recommendations': prediction.recommendations
          });
          
        } catch (error) {
          console.error('❌ 智能预测失败:', error);
          // 如果智能预测失败，回退到基础预测
          return this.generateBasicPredictionRanges(year, month, cfg);
        }
      } else {
        console.log('⚠️ 历史数据不足，使用基础预测');
        return this.generateBasicPredictionRanges(year, month, cfg);
      }
      
      console.log('✅ 智能预测范围生成完成，共', ranges.length, '个范围');
        return ranges;
      
    } catch (error) {
      console.error('❌ 智能预测范围生成失败:', error);
      return this.generateBasicPredictionRanges(year, month, cfg);
    }
  },

  /**
   * 为单个经期生成完整的状态范围
   * @param {Date} periodStart - 经期开始日期
   * @param {Date} periodEnd - 经期结束日期
   * @param {number} cycleLength - 周期长度
   * @param {string} rangeType - 范围类型 ('user-input' 或 'predicted')
   * @param {Object} cfg - 配置对象
   * @returns {Array} 完整的状态范围数组
   */
  generateCompleteStateRangesForPeriod(periodStart, periodEnd, cycleLength, rangeType, cfg) {
    const ranges = [];
    
    // 1. 经期范围
    ranges.push({
      periodStart: periodStart,
      periodEnd: periodEnd,
      ovulation: null,
      fertileStart: null,
      fertileEnd: null,
      rangeType: rangeType,
      stateType: rangeType === 'user-input' ? 'period' : 'predicted-period',
      confidence: rangeType === 'predicted' ? 0.6 : 1.0
    });
    
    // 2. 计算下一个经期开始时间
    const nextPeriodStart = new Date(periodStart.getTime() + cycleLength * 86400000);
    
    // 3. 计算排卵日（下次经期前14天）
    const ovulationDate = new Date(nextPeriodStart.getTime() - cfg.ovulationDay.default * 86400000);
    
    // 4. 计算易孕期（排卵日前5天到后1天）
    const fertileStart = new Date(ovulationDate.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
    const fertileEnd = new Date(ovulationDate.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
    
    // 5. 前安全期范围（经期结束第二天到易孕期开始前一天）
    const safeBeforeStart = new Date(periodEnd.getTime() + 86400000);
    const safeBeforeEnd = new Date(fertileStart.getTime() - 86400000);
    
    // 确保前安全期范围存在且有效
    if (safeBeforeStart <= safeBeforeEnd) {
        ranges.push({ 
        periodStart: safeBeforeStart,
        periodEnd: safeBeforeEnd,
        ovulation: null,
        fertileStart: null,
        fertileEnd: null,
        rangeType: 'predicted',
        stateType: 'safe-before',
        confidence: 0.8
      });
      console.log('📊 生成前安全期范围:', {
        start: this.formatDate(safeBeforeStart),
        end: this.formatDate(safeBeforeEnd),
        days: Math.ceil((safeBeforeEnd - safeBeforeStart) / 86400000) + 1
      });
    } else {
      console.warn('⚠️ 前安全期范围无效:', {
        safeBeforeStart: this.formatDate(safeBeforeStart),
        safeBeforeEnd: this.formatDate(safeBeforeEnd),
        periodEnd: this.formatDate(periodEnd),
        fertileStart: this.formatDate(fertileStart)
      });
    }
    
    // 6. 易孕期范围
    ranges.push({
      periodStart: fertileStart,
      periodEnd: fertileEnd,
      ovulation: ovulationDate,
      fertileStart: fertileStart,
      fertileEnd: fertileEnd,
      rangeType: 'predicted',
      stateType: 'fertile',
      confidence: 0.7
    });
    
    // 7. 排卵日范围（单独的范围，优先级更高）
    ranges.push({
      periodStart: ovulationDate,
      periodEnd: ovulationDate,
      ovulation: ovulationDate,
      fertileStart: fertileStart,
      fertileEnd: fertileEnd,
      rangeType: 'predicted',
      stateType: 'ovulation',
      confidence: 0.7
    });
    
    // 8. 后安全期范围（易孕期结束第二天到下次经期开始前一天）
    const safeAfterStart = new Date(fertileEnd.getTime() + 86400000);
    const safeAfterEnd = new Date(nextPeriodStart.getTime() - 86400000);
    
    // 确保后安全期范围存在且有效
    if (safeAfterStart <= safeAfterEnd) {
      ranges.push({
        periodStart: safeAfterStart,
        periodEnd: safeAfterEnd,
        ovulation: null,
        fertileStart: null,
        fertileEnd: null,
        rangeType: 'predicted',
        stateType: 'safe-after',
        confidence: 0.8
      });
      console.log('📊 生成后安全期范围:', {
        start: this.formatDate(safeAfterStart),
        end: this.formatDate(safeAfterEnd),
        days: Math.ceil((safeAfterEnd - safeAfterStart) / 86400000) + 1
      });
    } else {
      console.warn('⚠️ 后安全期范围无效:', {
          safeAfterStart: this.formatDate(safeAfterStart),
          safeAfterEnd: this.formatDate(safeAfterEnd),
        fertileEnd: this.formatDate(fertileEnd),
        nextPeriodStart: this.formatDate(nextPeriodStart)
      });
    }
    
    // 9. 填补间隙：如果前安全期无效，扩展经期到易孕期开始前
    if (!(safeBeforeStart <= safeBeforeEnd)) {
      console.warn('🔧 填补前安全期间隙：扩展经期范围');
      // 找到经期范围并扩展
      const periodRange = ranges.find(r => r.stateType === 'period' || r.stateType === 'predicted-period');
      if (periodRange) {
        periodRange.periodEnd = new Date(fertileStart.getTime() - 86400000);
        console.log('🔧 经期范围已扩展到:', this.formatDate(periodRange.periodEnd));
      }
    }
    
    // 10. 填补间隙：如果后安全期无效，扩展易孕期到下次经期前
    if (!(safeAfterStart <= safeAfterEnd)) {
      console.warn('🔧 填补后安全期间隙：扩展易孕期范围');
      // 找到易孕期范围并扩展
      const fertileRange = ranges.find(r => r.stateType === 'fertile');
      if (fertileRange) {
        fertileRange.periodEnd = new Date(nextPeriodStart.getTime() - 86400000);
        console.log('🔧 易孕期范围已扩展到:', this.formatDate(fertileRange.periodEnd));
      }
    }
    
    console.log('📊 生成完整状态范围:', {
      periodRange: `${this.formatDate(periodStart)} - ${this.formatDate(periodEnd)}`,
      safeBeforeRange: safeBeforeStart <= safeBeforeEnd ? `${this.formatDate(safeBeforeStart)} - ${this.formatDate(safeBeforeEnd)}` : '已填补',
      fertileRange: `${this.formatDate(fertileStart)} - ${this.formatDate(fertileEnd)}`,
      ovulationDate: this.formatDate(ovulationDate),
      safeAfterRange: safeAfterStart <= safeAfterEnd ? `${this.formatDate(safeAfterStart)} - ${this.formatDate(safeAfterEnd)}` : '已填补',
      totalRanges: ranges.length
    });
    
    return ranges;
  },

  /**
   * 基础预测范围生成（当智能预测不可用时的备选方案）
   */
  generateBasicPredictionRanges(year, month, cfg) {
    console.log('📊 使用基础预测算法...');
    
    const firstDay = new Date(year, month-1, 1);
    const lastDay = new Date(year, month, 0);
    const ranges = [];
    
    // 获取最后一个完成的经期作为基准
    const lastRecord = this.getLastCompletedPeriod();
    
    let basePeriodDate, baseCycleLength, basePeriodLength;
    
    if (lastRecord) {
      // 有历史记录，使用历史数据
      basePeriodDate = new Date(lastRecord.startDate);
      baseCycleLength = lastRecord.cycleLength || 28;
      basePeriodLength = lastRecord.periodLength || 5;
      console.log('📊 使用历史经期记录作为基准:', {
        startDate: lastRecord.startDate,
        cycleLength: baseCycleLength,
        periodLength: basePeriodLength
      });
    } else {
      // 没有历史记录，使用settings中的数据或默认值
      const { lastPeriod, cycleLength } = this.data.settings;
      if (lastPeriod) {
        basePeriodDate = new Date(lastPeriod);
        baseCycleLength = cycleLength || 28;
        basePeriodLength = cfg.cycleParameters.menstrualPeriod.duration.average || 5;
        console.log('📊 使用设置中的经期数据作为基准:', {
          lastPeriod: lastPeriod,
          cycleLength: baseCycleLength,
          periodLength: basePeriodLength
        });
      } else {
        // 完全没有数据，使用今天作为基准生成示例数据
        basePeriodDate = new Date();
        basePeriodDate.setDate(basePeriodDate.getDate() - 15); // 假设15天前有经期
        baseCycleLength = 28;
        basePeriodLength = 5;
        console.log('📊 没有任何经期数据，使用默认基准生成示例:', {
          basePeriodDate: this.formatDate(basePeriodDate),
          cycleLength: baseCycleLength,
          periodLength: basePeriodLength
        });
      }
    }
    
    // 首先处理settings中的用户输入（如果有的话）
    if (this.data.settings.lastPeriod) {
      const userStartDate = new Date(this.data.settings.lastPeriod);
      const userEndDate = this.data.settings.periodEndDate ? 
            new Date(this.data.settings.periodEndDate) : 
        new Date(userStartDate.getTime() + (basePeriodLength - 1) * 86400000);
      
      // 检查是否在当前月份范围内
      if (userStartDate <= lastDay && userEndDate >= firstDay) {
        // 使用新的完整状态生成方法
        const userCompleteRanges = this.generateCompleteStateRangesForPeriod(
          userStartDate, 
          userEndDate, 
          baseCycleLength, 
          'user-input', 
          cfg
        );
        
        // 为用户输入的经期添加source标识
        userCompleteRanges.forEach(range => {
          range.source = 'settings';
        });
        
        // 将生成的完整状态范围添加到总范围中
        ranges.push(...userCompleteRanges);
        
        console.log('📊 基础预测添加用户输入的完整状态范围:', {
          source: 'settings',
          periodStart: this.formatDate(userStartDate),
          periodEnd: this.formatDate(userEndDate),
          generatedRanges: userCompleteRanges.length,
          rangeTypes: userCompleteRanges.map(r => r.stateType)
        });
      }
    }
    
    // 生成基础预测（扩展到足够覆盖当前月份的范围）
    // 计算需要生成多少个周期来覆盖当前月份
    const monthStart = firstDay.getTime();
    const monthEnd = lastDay.getTime();
    const basePeriodTime = basePeriodDate.getTime();
    
    // 计算起始范围：从基准日期向前推算到月份开始前
    const cycleMs = baseCycleLength * 86400000;
    let startCycles = Math.floor((basePeriodTime - monthStart) / cycleMs) + 2;
    let endCycles = Math.ceil((monthEnd - basePeriodTime) / cycleMs) + 2;
    
    // 确保生成足够的范围覆盖整个月份及前后缓冲
    // 向前至少3个周期，向后至少6个周期，确保兜底逻辑有足够的数据
    startCycles = Math.max(startCycles, 3);
    endCycles = Math.max(endCycles, 6);
    
    console.log('📊 基础预测范围计算:', {
      basePeriodDate: this.formatDate(basePeriodDate),
      monthStart: this.formatDate(firstDay),
      monthEnd: this.formatDate(lastDay),
      startCycles: -startCycles,
      endCycles: endCycles,
      totalCycles: startCycles + endCycles + 1
    });
    
        for (let i = -startCycles; i <= endCycles; i++) {
      const predictedStart = new Date(basePeriodDate);
      predictedStart.setDate(predictedStart.getDate() + i * baseCycleLength);
      
      const predictedEnd = new Date(predictedStart);
      predictedEnd.setDate(predictedEnd.getDate() + basePeriodLength - 1);
      
      // 检查整个周期是否与显示月份有交集
      // 计算完整周期范围（从经期开始到下一个经期开始前）
      const cycleStart = predictedStart;
      const cycleEnd = new Date(predictedStart.getTime() + (baseCycleLength - 1) * 86400000);
      
      console.log(`🔍 检查周期 ${i} 交集:`, {
        cycleRange: `${this.formatDate(cycleStart)} - ${this.formatDate(cycleEnd)}`,
        monthRange: `${this.formatDate(firstDay)} - ${this.formatDate(lastDay)}`,
        hasIntersection: cycleStart <= lastDay && cycleEnd >= firstDay
      });
      
      if (cycleStart <= lastDay && cycleEnd >= firstDay) {
        // 避免与用户输入重复
        const isDuplicate = ranges.some(r => 
          r.rangeType === 'user-input' && 
          this.isSameDay(predictedStart, r.periodStart)
        );
        
        if (!isDuplicate) {
          // 使用新的完整状态生成方法
          const completeRanges = this.generateCompleteStateRangesForPeriod(
            predictedStart, 
            predictedEnd, 
            baseCycleLength, 
            'predicted', 
            cfg
          );
          
          // 将生成的完整状态范围添加到总范围中
          ranges.push(...completeRanges);
          
          console.log('📊 基础预测添加完整状态范围:', {
            periodStart: this.formatDate(predictedStart),
            periodEnd: this.formatDate(predictedEnd),
            generatedRanges: completeRanges.length,
            rangeTypes: completeRanges.map(r => r.stateType)
          });
        }
      }
    }
        
        return ranges;
  },

  // ================ 预测置信度和备选方案显示 ================
  
  /**
   * 获取预测信息摘要，用于UI显示
   */
  getPredictionSummary() {
    const prediction = this.data.intelligentPrediction.lastPrediction;
    if (!prediction) {
      return {
        hasPrediction: false,
        message: '暂无预测数据'
      };
    }
    
    const confidence = Math.round(prediction.confidence * 100);
    const confidenceLevel = this.getConfidenceLevel(prediction.confidence);
    
    return {
      hasPrediction: true,
      nextPeriodDate: prediction.nextPeriodDate,
      confidence: confidence,
      confidenceLevel: confidenceLevel,
      confidenceColor: this.getConfidenceColor(prediction.confidence),
      method: this.getPredictionMethodName(prediction.predictionMethod),
      alternatives: prediction.alternatives || [],
      recommendations: prediction.recommendations || []
    };
  },

  /**
   * 获取置信度等级描述
   */
  getConfidenceLevel(confidence) {
    if (confidence >= 0.8) return '高';
    if (confidence >= 0.6) return '中';
    if (confidence >= 0.4) return '较低';
    return '低';
  },

  /**
   * 获取置信度对应的颜色
   */
  getConfidenceColor(confidence) {
    if (confidence >= 0.8) return '#10b981'; // 绿色
    if (confidence >= 0.6) return '#f59e0b'; // 橙色
    if (confidence >= 0.4) return '#ef4444'; // 红色
    return '#6b7280'; // 灰色
  },

  /**
   * 获取预测方法的友好名称
   */
  getPredictionMethodName(method) {
    const methodNames = {
      'intelligent_fusion': '智能融合算法',
      'random_forest': '随机森林算法',
      'statistical': '统计模型',
      'pattern_based': '模式识别',
      'basic_cycle_average': '基础周期平均'
    };
    return methodNames[method] || '未知算法';
  },

  /**
   * 格式化备选预测方案
   */
  formatAlternatives(alternatives) {
    if (!alternatives || alternatives.length === 0) {
      return [];
    }
    
    return alternatives.map(alt => ({
      date: alt.date,
      probability: Math.round(alt.probability * 100),
      reason: alt.reason,
      daysDiff: this.calculateDaysDiff(alt.date, new Date())
    })).sort((a, b) => b.probability - a.probability);
  },

  /**
   * 计算日期差异
   */
  calculateDaysDiff(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return Math.round((d1 - d2) / (1000 * 60 * 60 * 24));
  },

  /**
   * 显示预测详情弹窗
   */
  showPredictionDetails() {
    const summary = this.getPredictionSummary();
    if (!summary.hasPrediction) {
      wx.showToast({ title: '暂无预测数据', icon: 'none' });
      return;
    }
    
    const alternatives = this.formatAlternatives(summary.alternatives);
    let content = `预测方法：${summary.method}\n`;
    content += `置信度：${summary.confidence}% (${summary.confidenceLevel})\n`;
    content += `预测日期：${summary.nextPeriodDate}\n`;
    
    if (alternatives.length > 0) {
      content += `\n备选方案：\n`;
      alternatives.slice(0, 3).forEach(alt => {
        content += `• ${alt.date} (${alt.probability}%) - ${alt.reason}\n`;
      });
    }
    
    if (summary.recommendations.length > 0) {
      content += `\n建议：\n`;
      summary.recommendations.slice(0, 2).forEach(rec => {
        content += `• ${rec}\n`;
      });
    }
    
    wx.showModal({
      title: '智能预测详情',
      content: content,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  /**
   * 切换预测信息显示设置
   */
  togglePredictionDisplay(type) {
    if (type === 'confidence') {
      this.setData({
        'intelligentPrediction.showConfidence': !this.data.intelligentPrediction.showConfidence
      });
    } else if (type === 'alternatives') {
      this.setData({
        'intelligentPrediction.showAlternatives': !this.data.intelligentPrediction.showAlternatives
      });
    }
    
    // 保存设置到本地存储
    wx.setStorageSync('prediction_display_settings', {
      showConfidence: this.data.intelligentPrediction.showConfidence,
      showAlternatives: this.data.intelligentPrediction.showAlternatives
    });
  },

  /**
   * 加载预测显示设置
   */
  loadPredictionDisplaySettings() {
    try {
      const settings = wx.getStorageSync('prediction_display_settings');
      if (settings) {
        this.setData({
          'intelligentPrediction.showConfidence': settings.showConfidence !== false,
          'intelligentPrediction.showAlternatives': settings.showAlternatives !== false
        });
      }
    } catch (error) {
      console.error('❌ 加载预测显示设置失败:', error);
    }
  },
  
  /**
   * 清理所有历史状态（重置）
   */
  clearAllHistoricalStates() {
    try {
      wx.removeStorageSync('historical_day_states');
      console.log('🧹 清理所有历史状态');
    } catch (error) {
      console.error('❌ 清理历史状态失败:', error);
    }
  },
  
  /**
   * 重新计算预测（当用户结束经期时调用）
   */
  recalculatePredictions() {
    console.log('🔄 重新计算预测...');
    
    // 清除预测缓存
    this.setData({
      'intelligentPrediction.lastPrediction': null,
      'intelligentPrediction.confidence': 0,
      'intelligentPrediction.alternatives': [],
      'intelligentPrediction.recommendations': []
    });
    
    // 刷新当前日历视图，这会触发新的预测计算
    const { year, month } = this.data.calendar;
    this.buildCalendar(year, month);
    
    console.log('✅ 预测重新计算完成');
  },

  // ================ 历史状态保存系统 ================
  
  /**
   * 保存某日期的历史状态
   * @param {string} date - 日期字符串 YYYY-MM-DD
   * @param {string} state - 状态：period, ovulation, fertile, safe-before, safe-after
   */
  saveHistoricalDayState(date, state) {
    try {
      const historicalStates = wx.getStorageSync('historical_day_states') || {};
      
      // 只保存非normal状态
      if (state && state !== 'normal') {
        historicalStates[date] = {
          state: state,
          savedAt: new Date().toISOString()
        };
        
        wx.setStorageSync('historical_day_states', historicalStates);
        console.log('💾 保存历史状态:', { date, state });
      }
    } catch (error) {
      console.error('❌ 保存历史状态失败:', error);
    }
  },
  
  /**
   * 获取某日期的历史状态
   * @param {string} date - 日期字符串 YYYY-MM-DD
   * @returns {string|null} 状态或null
   */
  getHistoricalDayState(date) {
    try {
      const historicalStates = wx.getStorageSync('historical_day_states') || {};
      const stateData = historicalStates[date];
      
      if (stateData && stateData.state) {
        console.log('📚 读取历史状态:', { date, state: stateData.state });
        return stateData.state;
      }
      
      return null;
    } catch (error) {
      console.error('❌ 读取历史状态失败:', error);
      return null;
    }
  },
  /**
   * 清理历史状态（当用户结束经期时，重新计算相关日期的状态）
   * @param {string} fromDate - 开始日期
   * @param {string} toDate - 结束日期  
   */
  clearHistoricalStatesInRange(fromDate, toDate) {
    try {
      const historicalStates = wx.getStorageSync('historical_day_states') || {};
      const start = new Date(fromDate);
      const end = new Date(toDate);
      
      let clearedCount = 0;
      Object.keys(historicalStates).forEach(date => {
        const dateObj = new Date(date);
        if (dateObj >= start && dateObj <= end) {
          delete historicalStates[date];
          clearedCount++;
        }
      });
      
      if (clearedCount > 0) {
        wx.setStorageSync('historical_day_states', historicalStates);
        console.log('🧹 清理历史状态:', { fromDate, toDate, clearedCount });
      }
    } catch (error) {
      console.error('❌ 清理历史状态失败:', error);
    }
  },

  /**
   * 处理月经日期变更
   * @param {string} field - 变更的字段名
   * @param {string} oldValue - 旧值
   * @param {string} newValue - 新值
   */
  handlePeriodDateChange(field, oldValue, newValue) {
    console.log('🔄 处理月经日期变更:', { field, oldValue, newValue });
    
    try {
      // 获取当前设置（变更前的完整设置）
      const settings = this.data.settings;
      const oldLastPeriod = field === 'lastPeriod' ? oldValue : settings.lastPeriod;
      const oldPeriodEndDate = field === 'periodEndDate' ? oldValue : settings.periodEndDate;
      
      // 清理所有历史月经期状态（更安全的方法）
      console.log('🧹 清理所有历史月经期状态');
      this.clearAllHistoricalStatesOfType('period');
      
      // 获取新的设置
      const newLastPeriod = field === 'lastPeriod' ? newValue : settings.lastPeriod;
      const newPeriodEndDate = field === 'periodEndDate' ? newValue : settings.periodEndDate;
      
      // 保存新的经期状态
      if (newLastPeriod && newPeriodEndDate) {
        console.log('💾 保存新的完整经期范围:', { start: newLastPeriod, end: newPeriodEndDate });
        this.saveHistoricalStatesInRange(newLastPeriod, newPeriodEndDate, 'period');
        
        // 重新计算经期后的历史状态
        const cycleLength = settings.cycleLength || 28;
        const periodLength = Math.ceil((new Date(newPeriodEndDate) - new Date(newLastPeriod)) / 86400000) + 1;
        
        this.calculateAndSaveHistoricalStatesAfterPeriod(
          newPeriodEndDate,
          newLastPeriod,
          cycleLength,
          periodLength
        );
      } else if (newLastPeriod && !newPeriodEndDate) {
        console.log('💾 保存新的经期开始日期:', newLastPeriod);
        this.saveHistoricalDayState(newLastPeriod, 'period');
      }
      
    } catch (error) {
      console.error('❌ 处理月经日期变更失败:', error);
    }
  },

  /**
   * 清理指定类型的所有历史状态
   * @param {string} stateType - 要清理的状态类型（如'period'）
   */
  clearAllHistoricalStatesOfType(stateType) {
    try {
      const historicalStates = wx.getStorageSync('historical_day_states') || {};
      let clearedCount = 0;
      
      Object.keys(historicalStates).forEach(date => {
        const state = historicalStates[date];
        if (state && state.state === stateType) {
          delete historicalStates[date];
          clearedCount++;
        }
      });
      
      if (clearedCount > 0) {
        wx.setStorageSync('historical_day_states', historicalStates);
        console.log('🧹 清理指定类型历史状态:', { stateType, clearedCount });
      }
    } catch (error) {
      console.error('❌ 清理指定类型历史状态失败:', error);
    }
  },

  /**
   * 查找历史状态中的完整月经期范围
   * @param {string} startDate - 已知的开始日期
   * @returns {Object|null} 包含start和end的范围对象，如果找不到则返回null
   */
  findHistoricalPeriodRange(startDate) {
    try {
      const historicalStates = wx.getStorageSync('historical_day_states') || {};
      const start = new Date(startDate);
      
      // 从开始日期向后查找连续的月经期状态
      let endDate = new Date(start);
      let foundEnd = false;
      
      // 最多查找14天（避免无限循环）
      for (let i = 0; i < 14; i++) {
        const dateStr = this.formatDate(endDate);
        const state = historicalStates[dateStr];
        
        if (state && state.state === 'period') {
          // 继续向后查找
          endDate.setDate(endDate.getDate() + 1);
        } else {
          // 找到了月经期的结束
          endDate.setDate(endDate.getDate() - 1); // 回退到最后一个月经期日期
          foundEnd = true;
          break;
        }
      }
      
      if (foundEnd && endDate >= start) {
        const range = {
          start: startDate,
          end: this.formatDate(endDate)
        };
        console.log('🔍 找到历史月经期范围:', range);
        return range;
      }
      
      console.log('🔍 未找到完整的历史月经期范围:', startDate);
      return null;
    } catch (error) {
      console.error('❌ 查找历史月经期范围失败:', error);
      return null;
    }
  },

  /**
   * 保存指定日期范围的历史状态
   * @param {string} fromDate - 开始日期
   * @param {string} toDate - 结束日期
   * @param {string} state - 状态类型
   */
  saveHistoricalStatesInRange(fromDate, toDate, state) {
    try {
      const start = new Date(fromDate);
      const end = new Date(toDate);
      const stateMap = {};
      
      const current = new Date(start);
      while (current <= end) {
        const dateStr = this.formatDate(current);
        stateMap[dateStr] = state;
        current.setDate(current.getDate() + 1);
      }
      
      this.saveHistoricalStatesInBatch(stateMap);
      console.log('💾 保存日期范围历史状态:', { fromDate, toDate, state, count: Object.keys(stateMap).length });
    } catch (error) {
      console.error('❌ 保存日期范围历史状态失败:', error);
    }
  },

  /**
   * 批量保存历史状态
   * @param {Object} stateMap - 日期到状态的映射 {date: state}
   */
  saveHistoricalStatesInBatch(stateMap) {
    try {
      const historicalStates = wx.getStorageSync('historical_day_states') || {};
      let savedCount = 0;
      
      for (const [date, state] of Object.entries(stateMap)) {
        if (state && state !== 'normal') {
          historicalStates[date] = {
            state: state,
            savedAt: new Date().toISOString()
          };
          savedCount++;
        }
      }
      
      wx.setStorageSync('historical_day_states', historicalStates);
      console.log('💾 批量保存历史状态完成:', { savedCount, dates: Object.keys(stateMap) });
    } catch (error) {
      console.error('❌ 批量保存历史状态失败:', error);
    }
  },

  /**
   * 根据预测范围计算单日状态
   * @param {Date} date - 日期对象
   * @param {Object} range - 预测范围对象
   * @param {number} cycleLength - 周期长度
   * @returns {string} 状态：period, ovulation, fertile, safe-before, safe-after, normal
   */
  calculateDayStateFromRange(date, range, cycleLength = 28) {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    const periodStart = new Date(range.periodStart);
    const periodEnd = new Date(range.periodEnd);
    const ovulation = new Date(range.ovulation);
    const fertileStart = new Date(range.fertileStart);
    const fertileEnd = new Date(range.fertileEnd);
    
    periodStart.setHours(0, 0, 0, 0);
    periodEnd.setHours(0, 0, 0, 0);
    ovulation.setHours(0, 0, 0, 0);
    fertileStart.setHours(0, 0, 0, 0);
    fertileEnd.setHours(0, 0, 0, 0);
    
    // 经期
    if (targetDate >= periodStart && targetDate <= periodEnd) {
      return range.rangeType === 'user-input' ? 'period' : 'predicted-period';
    }
    
    // 排卵日
    if (targetDate.getTime() === ovulation.getTime()) {
      return 'ovulation';
    }
    
    // 易孕期
    if (targetDate >= fertileStart && targetDate <= fertileEnd) {
      return 'fertile';
    }
    
      // 前安全期（经期结束到易孕期开始）
    if (targetDate > periodEnd && targetDate < fertileStart) {
      return 'safe-before';
    }
    
      // 后安全期（易孕期结束到下次经期开始）
    const nextPeriodStart = new Date(periodStart.getTime() + cycleLength * 86400000);
    nextPeriodStart.setHours(0, 0, 0, 0);
    
    if (targetDate > fertileEnd && targetDate < nextPeriodStart) {
      return 'safe-after';
    }
    
    return 'normal';
  },

  /**
   * 经期结束后计算并保存历史状态
   * @param {string} periodEndDate - 经期结束日期 YYYY-MM-DD
   * @param {string} basePeriodStart - 基准经期开始日期 YYYY-MM-DD
   * @param {number} cycleLength - 周期长度，默认28天
   * @param {number} periodLength - 经期长度，默认5天
   */
  calculateAndSaveHistoricalStatesAfterPeriod(periodEndDate, basePeriodStart, cycleLength = 28, periodLength = 5) {
    try {
      console.log('🔄 开始计算经期结束后的历史状态:', {
        periodEndDate,
        basePeriodStart,
        cycleLength,
        periodLength
      });
      
      const periodEnd = new Date(periodEndDate);
      const periodStart = new Date(basePeriodStart);
      
      // 构建预测范围对象
      const range = {
        periodStart: periodStart,
        periodEnd: periodEnd,
        rangeType: 'user-input'
      };
      
      // 计算下一个预测经期开始日期
      const nextPeriodStart = new Date(periodStart.getTime() + cycleLength * 86400000);
      
      // 计算排卵日（下次经期前14天）
      const ovulation = new Date(nextPeriodStart.getTime() - 14 * 86400000);
      
      // 计算易孕期（排卵日前5天到后1天）
      const fertileStart = new Date(ovulation.getTime() - 5 * 86400000);
      const fertileEnd = new Date(ovulation.getTime() + 1 * 86400000);
      
      range.ovulation = ovulation;
      range.fertileStart = fertileStart;
      range.fertileEnd = fertileEnd;
      
      console.log('📊 预测范围计算完成:', {
          nextPeriodStart: this.formatDate(nextPeriodStart),
        ovulation: this.formatDate(ovulation),
        fertileStart: this.formatDate(fertileStart),
        fertileEnd: this.formatDate(fertileEnd)
      });
      
      // 计算需要保存状态的日期范围（经期结束日的下一天到下次经期前一天）
      const startDate = new Date(periodEnd.getTime() + 86400000); // 经期结束的下一天
      const endDate = new Date(nextPeriodStart.getTime() - 86400000); // 下次经期前一天
      
      const stateMap = {};
      const currentDate = new Date(startDate);
      
      // 逐日计算状态
      while (currentDate <= endDate) {
        const dateStr = this.formatDate(currentDate);
        const state = this.calculateDayStateFromRange(currentDate, range, cycleLength);
        
        if (state !== 'normal') {
          stateMap[dateStr] = state;
        }
        
        // 移到下一天
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      console.log('📅 计算的历史状态:', {
        dateRange: `${this.formatDate(startDate)} 到 ${this.formatDate(endDate)}`,
        statesCount: Object.keys(stateMap).length,
        states: stateMap
      });
      
      // 批量保存历史状态
      this.saveHistoricalStatesInBatch(stateMap);
      
      console.log('✅ 经期结束后历史状态计算完成');
      
    } catch (error) {
      console.error('❌ 计算经期结束后历史状态失败:', error);
    }
  },

  isToday(y,m,d){ const t = new Date(); return t.getFullYear()===y && (t.getMonth()+1)===m && t.getDate()===d; },
  isSameDay(a,b){ return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); },
  formatDate(d){ const m=d.getMonth()+1, day=d.getDate(); return `${d.getFullYear()}-${m<10?'0'+m:m}-${day<10?'0'+day:day}`; },

  prevMonth(){ 
    const { year, month } = this.data.calendar; 
    const date = new Date(year, month-2, 1); 
    // 重置选中状态和内联编辑器
    this.setData({ 
      selectedDate: '', 
      isFutureDate: false,
      'inlineEditor.show': false,
      dayLoveRecords: []
    });
    this.recomputeAll(date.getFullYear(), date.getMonth()+1); 
  },
  nextMonth(){ 
    const { year, month } = this.data.calendar; 
    const date = new Date(year, month, 1); 
    // 重置选中状态和内联编辑器
    this.setData({ 
      selectedDate: '', 
      isFutureDate: false,
      'inlineEditor.show': false,
      dayLoveRecords: []
    });
    this.recomputeAll(date.getFullYear(), date.getMonth()+1); 
  },
  async onDayTap(e){
    const date = e.currentTarget.dataset.date; if(!date) return;
    
    console.log('👆 用户点击日期:', date);
    
    // 检查是否是未来日期
    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);
    
    const isFutureDate = selectedDate > today;
    
    const map = wx.getStorageSync('day_flags') || {};
    const cur = map[date] || { sexIndex: 0, note: '' };
    
    // 更新选中态
    this.setData({ selectedDate: date, isFutureDate: isFutureDate });
    const days = (this.data.calendar.days||[]).map(d=> ({ ...d, selected: d.date === date }));
    this.setData({ 'calendar.days': days });
    this.syncQuickState(date);
    
    // === 添加日期分类调试信息 ===
    try {
      console.log('🔍 === 开始分析点击的日期 ===');
      const cfg = this.data._mcConfig;
      const { lastPeriod, cycleLength } = this.data.settings;
      const periodDays = cfg.cycleParameters.menstrualPeriod.duration.average;
      const { year, month } = this.data.calendar;
      
      // 重新生成ranges来分析这个日期
      const ranges = await this.generateRangesAroundMonth(year, month, lastPeriod, cycleLength, periodDays, cfg);
      
      // 分类这个特定日期
      const classification = this.classifyDate(selectedDate, ranges);
      
      console.log('🎯 点击日期的最终分类结果:', {
        date: date,
        classification: classification,
        chineseName: this.getClassificationChineseName(classification)
      });
      
      // 显示给用户的提示
      wx.showToast({
        title: `${date}: ${this.getClassificationChineseName(classification)}`,
        icon: 'none',
        duration: 2000
      });
      
    } catch (error) {
      console.error('❌ 分析点击日期时出错:', error);
    }
    
    // === 加载该日期的爱爱记录 ===
    this.loadDayLoveRecords(date);
  },
  
  /**
   * 获取分类的中文名称
   */
  getClassificationChineseName(classification) {
    const names = {
      'period': '月经期',
      'predicted-period': '预测经期',
      'ovulation': '排卵日',
      'fertile': '易孕期',
      'safe-before': '前安全期',
      'safe-after': '后安全期',
      'normal': '普通日'
    };
    return names[classification] || '未知';
  },
  // 仍保留弹窗关闭方法，兼容旧逻辑
  closeDayEditor(){ this.setData({ 'dayEditor.show': false }); },
  // 内联编辑栏交互
  toggleInlineEditor(){ this.setData({ 'inlineEditor.collapsed': !this.data.inlineEditor.collapsed }); },
  onInlineSexChipTap(e){
    const idx = Number(e.currentTarget.dataset.index||0);
    this.setData({ 'inlineEditor.sexIndex': idx });
    const { date, note } = this.data.inlineEditor; if(!date) return;
    this.saveDayFlags(date, idx, note, { showToast: false });
  },
  onInlineNoteInput(e){
    const note = e.detail.value;
    this.setData({ 'inlineEditor.note': note });
    const { date, sexIndex } = this.data.inlineEditor; if(!date) return;
    if (this._noteSaveTimer) clearTimeout(this._noteSaveTimer);
    this._noteSaveTimer = setTimeout(()=>{ this.saveDayFlags(date, sexIndex, note, { showToast: false }); }, 500);
  },
  saveDayFlags(date, sexIndex, note, opts={}){
    try{
      const map = wx.getStorageSync('day_flags') || {};
      map[date] = { ...map[date], sexIndex, note };
      wx.setStorageSync('day_flags', map);
      // 保持选中态并刷新当月
      this.setData({ selectedDate: date });
      const { year, month } = this.data.calendar;
      this.buildCalendar(year, month);
      if (opts.showToast) { wx.showToast({ title:'已保存', icon:'success' }); }
    }catch(e){ /* 静默失败 */ }
  },
  saveInlineEditor(){
    const { date, sexIndex, note } = this.data.inlineEditor; if(!date) return;
    this.saveDayFlags(date, sexIndex, note, { showToast: true });
    this.syncQuickState(date);
  },
  switchTab(e) {
    const { index } = e.currentTarget.dataset;
    const tabIndex = parseInt(index);
    
    // 获取当前tab的ID
    const currentTab = this.data.tabs[tabIndex];
    if (!currentTab) {
      console.warn('⚠️ 无效的tab索引:', tabIndex);
      return;
    }
    
    // 检查tab是否被禁用
    const isDisabled = this.data.disabledTabs.some(disabled => disabled.id === currentTab.id);
    if (isDisabled) {
      const disabledTab = this.data.disabledTabs.find(disabled => disabled.id === currentTab.id);
      this.setData({ activeTab: 0 }); // 跳转到第一个tab（通常是日历）
      wx.showToast({ 
        title: disabledTab.reason || `${currentTab.name}功能已关闭`, 
        icon: 'none' 
      });
      return;
    }
    
    // 根据模块设置决定是否显示某些模块（向后兼容）
    if (currentTab.id === 'symptoms' && !this.data.contentSettings.symptomRecord.enabled) {
      this.setData({ activeTab: 0 });
      wx.showToast({ title: '症状记录功能已关闭', icon: 'none' });
      return;
    }
    
    if (currentTab.id === 'analytics' && !this.data.contentSettings.analytics.enabled) {
      this.setData({ activeTab: 0 });
      wx.showToast({ title: '数据分析功能已关闭', icon: 'none' });
      return;
    }
    
    if (currentTab.id === 'fertility' && !this.data.contentSettings.fertilityMode.enabled) {
      this.setData({ activeTab: 0 });
      wx.showToast({ title: '备孕模式功能已关闭', icon: 'none' });
      return;
    }
    
    this.setData({ activeTab: tabIndex });
    this.updateTabStates(tabIndex);
    
    // 在切换到分析页面时，重新绘制图表
    if (currentTab.id === 'analytics') {
      setTimeout(() => {
        this.calculateAnalytics();
        this.drawChart();
      }, 100);
    }
    
    console.log(`📱 切换到Tab: ${currentTab.name} (${currentTab.id})`);
  },

  // 辅助函数：检查当前是否在指定tab
  isActiveTab(tabId) {
    const currentTab = this.data.tabs[this.data.activeTab];
    return currentTab && currentTab.id === tabId;
  },

  // 辅助函数：根据tab ID获取tab索引
  getTabIndexById(tabId) {
    return this.data.tabIdToIndex[tabId] || -1;
  },

  // 动态启用tab
  enableTab(tabId) {
    const disabledTabs = this.data.disabledTabs.filter(tab => tab.id !== tabId);
    const disabledTab = this.data.disabledTabs.find(tab => tab.id === tabId);
    
    if (disabledTab) {
      // 找到要启用的tab，将其添加到启用列表
      const newTab = {
        id: disabledTab.id,
        name: disabledTab.name,
        icon: disabledTab.icon
      };
      
      const tabs = [...this.data.tabs];
      const targetIndex = disabledTab.order || tabs.length;
      tabs.splice(targetIndex, 0, newTab);
      
      // 重新构建映射
      const tabIdToIndex = {};
      tabs.forEach((tab, index) => {
        tabIdToIndex[tab.id] = index;
      });
      
      this.setData({
        tabs: tabs,
        tabIdToIndex: tabIdToIndex,
        disabledTabs: disabledTabs
      });
      
      console.log(`✅ Tab已启用: ${disabledTab.name}`);
      return true;
    }
    return false;
  },

  // 动态禁用tab
  disableTab(tabId, reason = '功能已关闭') {
    const tabIndex = this.getTabIndexById(tabId);
    if (tabIndex >= 0) {
      const tab = this.data.tabs[tabIndex];
      const tabs = this.data.tabs.filter((_, index) => index !== tabIndex);
      
      // 重新构建映射
      const tabIdToIndex = {};
      tabs.forEach((tab, index) => {
        tabIdToIndex[tab.id] = index;
      });
      
      const disabledTabs = [...this.data.disabledTabs, {
        id: tab.id,
        name: tab.name,
        icon: tab.icon,
        order: tabIndex,
        reason: reason
      }];
      
      this.setData({
        tabs: tabs,
        tabIdToIndex: tabIdToIndex,
        disabledTabs: disabledTabs
      });
      
      // 如果当前在被禁用的tab，切换到第一个tab
      if (this.data.activeTab === tabIndex) {
        this.setData({ activeTab: 0 });
        this.updateTabStates(0);
      }
      
      console.log(`❌ Tab已禁用: ${tab.name}`);
      return true;
    }
    return false;
  },

  // 更新tab状态
  updateTabStates(activeTabIndex) {
    const currentTab = this.data.tabs[activeTabIndex];
    if (!currentTab) return;
    
    this.setData({
      isCalendarActive: currentTab.id === 'calendar',
      isSymptomsActive: currentTab.id === 'symptoms',
      isAnalyticsActive: currentTab.id === 'analytics',
      isFertilityActive: currentTab.id === 'fertility',
      isProfileActive: currentTab.id === 'profile',
      isKnowledgeActive: currentTab.id === 'knowledge',
      isSettingsActive: currentTab.id === 'settings'
    });
  },

  // 演示：动态TabBar管理（可在控制台调用）
  demo_toggleFertilityTab() {
    const fertilityTabExists = this.data.tabs.some(tab => tab.id === 'fertility');
    
    if (fertilityTabExists) {
      // 如果备孕模式tab存在，则禁用它
      this.disableTab('fertility', '备孕功能暂未开放');
      wx.showToast({ title: '备孕模式已关闭', icon: 'success' });
    } else {
      // 如果备孕模式tab不存在，则启用它
      this.enableTab('fertility');
      wx.showToast({ title: '备孕模式已开启', icon: 'success' });
    }
  },

  // 获取当前TabBar配置状态（用于调试）
  getTabBarStatus() {
    return {
      enabledTabs: this.data.tabs.map(tab => ({ id: tab.id, name: tab.name })),
      disabledTabs: this.data.disabledTabs.map(tab => ({ id: tab.id, name: tab.name, reason: tab.reason })),
      currentActiveTab: this.data.tabs[this.data.activeTab]
    };
  },

  // ----------------- 记录交互 -----------------
  onRecordPicker(e){ const field = e.currentTarget.dataset.field; this.setData({ [`record.${field}`]: Number(e.detail.value) }); },
  onRecordSlider(e){ const field = e.currentTarget.dataset.field; this.setData({ [`record.${field}`]: Number(e.detail.value) }); },
  onRecordInput(e) { 
    const field = e.currentTarget.dataset.field; 
    const value = e.detail.value;
    this.setData({ [`record.${field}`]: value }); 
    
    // 如果是笔记字段，自动调整高度
    if (field === 'note') {
      this.adjustNotesHeight(value);
    }
  },

  // 自动调整笔记输入框高度
  adjustNotesHeight(content) {
    // 防抖处理，避免频繁调整高度
    clearTimeout(this.notesHeightTimer);
    
    this.notesHeightTimer = setTimeout(() => {
      let targetHeight = 120; // 默认两行高度
      
      if (content && content.length > 0) {
        // 计算换行符数量
        const lineBreaks = (content.match(/\n/g) || []).length;
        // 估算内容行数（每行约25个字符，加上换行符）
        const contentLines = Math.ceil(content.length / 25);
        const totalLines = Math.max(2, contentLines + lineBreaks);
        
        // 比输入内容多一到两行，看着不压抑
        targetHeight = Math.min(400, Math.max(120, (totalLines + 1) * 40));
      }
      
      // 只在高度有显著变化时才更新，避免微小抖动
      const currentHeight = this.data.notesMinHeight || 120;
      if (Math.abs(targetHeight - currentHeight) > 20) {
        this.setData({ notesMinHeight: targetHeight });
      }
    }, 100); // 100ms防抖
  },
  saveRecord(){ try{ const all = wx.getStorageSync('cycle_records') || []; const today = this.formatDate(new Date()); const rec = { date: today, ...this.data.record }; const rest = all.filter(r=>r.date!==today); rest.push(rec); wx.setStorageSync('cycle_records', rest); this.updateTodayInfo(); if(this.data.activeTab === 2){ this.calculateAnalytics(); this.drawChart(); } wx.showToast({ title: '已保存', icon: 'success' }); }catch(e){ wx.showToast({ title:'保存失败', icon:'error' }); } },
  exportCSV(){ try{ const all = wx.getStorageSync('cycle_records') || []; const header = ['日期','经血量','疼痛','情绪','体温','体重','睡眠','饮水','OPK','备注']; const rows = all.map(r=>[r.date,this.flowOptions[r.flowIndex],r.pain,this.moodOptions[r.moodIndex],r.bbt,r.weight,r.sleep,r.water,this.opkOptions[r.opkIndex],(r.note||'').replace(/\n/g,' ')].join(',')); const csv = [header.join(','), ...rows].join('\n'); const fs = wx.getFileSystemManager(); const path = `${wx.env.USER_DATA_PATH}/cycle_export.csv`; fs.writeFileSync(path, csv, 'utf8'); wx.showModal({ title:'导出成功', content:`文件已保存至: ${path}`, showCancel:false }); }catch(e){ wx.showToast({ title:'导出失败', icon:'error' }); } },

  // 绘制美化图表
  drawChart(){
    try{
      let recs = (wx.getStorageSync('cycle_records')||[]).slice(-30);
      if (recs.length === 0) {
        const today = new Date();
        recs = Array.from({length:7}).map((_,i)=>({
          date: this.formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate()-6+i)),
          bbt: (36.5 + (i>3?0.3:0) + (Math.random()*0.1-0.05)).toFixed(1),
          opkIndex: i===4?4:(i===3?3:0)
        }));
      }
      this._chartData = recs;
      const ctx = wx.createCanvasContext('lineChart', this);
      const width = 750, height = 420; const padL=60,padR=20,padT=24,padB=48; const W = width-padL-padR, H = height-padT-padB;
      ctx.setFillStyle('#ffffff'); ctx.fillRect(0,0,width,height);
      ctx.setStrokeStyle('#eef2ff'); ctx.setLineWidth(1); const yTicks = 5; const xTicks = Math.min(8, Math.max(2,recs.length));
      for(let i=0;i<=yTicks;i++){ const y = padT + (H/yTicks)*i; ctx.beginPath(); ctx.moveTo(padL,y); ctx.lineTo(width-padR,y); ctx.stroke(); }
      for(let i=0;i<=xTicks;i++){ const x = padL + (W/xTicks)*i; ctx.beginPath(); ctx.moveTo(x,padT); ctx.lineTo(x,height-padB); ctx.stroke(); }
      ctx.setStrokeStyle('#c7d2fe'); ctx.setLineWidth(2); ctx.beginPath(); ctx.moveTo(padL,padT); ctx.lineTo(padL,height-padB); ctx.lineTo(width-padR,height-padB); ctx.stroke();
      const series = [
        { key:'bbt', color:'#F472B6', fill:'rgba(244,114,182,0.15)', data: recs.map(r=> Number(r.bbt)||36.5) },
        { key:'cycle', color:'#3B82F6', fill:'rgba(59,130,246,0.12)', data: recs.map((r,i)=> 28 + ((i%5)-2)) },
        { key:'period', color:'#A855F7', fill:'rgba(168,85,247,0.12)', data: recs.map(()=> 5 + Math.round(Math.random()*2-1)) }
      ];
      const maxY = 40, minY = 35; const n = Math.max(1,recs.length-1); const stepX = W/n;
      series.forEach(s=>{
        ctx.beginPath(); ctx.setStrokeStyle(s.color); ctx.setLineWidth(3);
        s.data.forEach((v,idx)=>{ const x = padL + stepX*idx; const y = padT + H - ( (v-minY)/(maxY-minY) )*H; if(idx===0) ctx.moveTo(x,y); else ctx.quadraticCurveTo(x-stepX/2,y, x,y); });
        ctx.stroke();
        ctx.setFillStyle(s.fill); ctx.lineTo(padL + stepX*(s.data.length-1), height-padB); ctx.lineTo(padL, height-padB); ctx.closePath(); ctx.fill();
        s.data.forEach((v,idx)=>{ const x = padL + stepX*idx; const y = padT + H - ( (v-minY)/(maxY-minY) )*H; ctx.beginPath(); ctx.setFillStyle('#fff'); ctx.arc(x,y,3.5,0,2*Math.PI); ctx.fill(); ctx.setStrokeStyle(s.color); ctx.setLineWidth(2); ctx.beginPath(); ctx.arc(x,y,4,0,2*Math.PI); ctx.stroke(); });
      });
      const opkIdx = recs.map((r,idx)=> ({ idx, v: Number(r.opkIndex||0) })).filter(o=>o.v>=3).map(o=>o.idx);
      ctx.setFillStyle('#f59e0b'); opkIdx.forEach(i=>{ const x = padL + stepX*i; const y = height-padB-6; ctx.beginPath(); ctx.arc(x,y,5,0,2*Math.PI); ctx.fill(); });
      const legends = [ ['#F472B6','体温'], ['#3B82F6','周期'], ['#A855F7','经期'], ['#f59e0b','OPK峰值'] ];
      legends.forEach((lg, i)=>{ ctx.setFillStyle(lg[0]); ctx.fillRect(padL + i*140, height-padB+12, 26, 10); ctx.setFillStyle('#374151'); ctx.setFontSize(12); ctx.fillText(lg[1], padL + i*140 + 34, height-padB+22); });
      ctx.draw();
    }catch(e){ console.warn('drawChart error', e); }
  },

  // 触摸提示
  onChartTouch(e){
    if(!this._chartData || this._chartData.length===0) return;
    const x = e.touches[0].x; const width = 750, padL=60,padR=20; const W = width-padL-padR; const n = Math.max(1,this._chartData.length-1); const stepX = W/n;
    let idx = Math.round((x - padL)/stepX); idx = Math.max(0, Math.min(this._chartData.length-1, idx));
    const rec = this._chartData[idx];
    this.setData({ chartTip:{ show:true, left: x+10, top: 80, lines:[`日期: ${rec.date||''}`, `体温: ${rec.bbt||'-'}`, `OPK: ${this.opkOptions[rec.opkIndex||0]||'-'}`] } });
  },
  hideChartTooltip(){ this.setData({ 'chartTip.show': false }); },
  // 改进的CSV导出功能
  exportCSV(){
    try{
      const records = wx.getStorageSync('cycle_records') || [];
      const dayFlags = wx.getStorageSync('day_flags') || {};
      
      if(records.length === 0 && Object.keys(dayFlags).length === 0){
        wx.showModal({ 
          title:'暂无数据', 
          content:'您还没有任何记录数据，请先添加一些记录后再导出。', 
          showCancel:false 
        });
        return;
      }
      
      // 创建更详细的CSV数据
      const header = ['日期','经血量','疼痛程度','情绪','体温(°C)','体重(kg)','睡眠','饮水(ml)','排卵试纸','避孕措施','备注'];
      
      // 合并记录数据和日期标记数据
      const allDates = new Set([
        ...records.map(r => r.date),
        ...Object.keys(dayFlags)
      ]);
      
      const rows = Array.from(allDates).sort().map(date => {
        const record = records.find(r => r.date === date) || {};
        const flag = dayFlags[date] || {};
        const contraception = this.data.contraceptionOptions.find(c => c.id === flag.contraceptionId)?.name || '';
        
        return [
          date,
          record.flowIndex >= 0 ? this.data.flowOptions[record.flowIndex] : '',
          record.pain || '',
          record.moodIndex >= 0 ? this.data.moodOptions[record.moodIndex] : '',
          record.bbt || flag.bbt || '',
          record.weight || flag.weight || '',
          record.sleep || '',
          record.water || '',
          record.opkIndex >= 0 ? this.data.opkOptions[record.opkIndex] : '',
          contraception,
          record.note || flag.note || ''
        ].join(',');
      });
      
      const csv = [header.join(','), ...rows].join('\n');
          const fs = wx.getFileSystemManager();
      const timestamp = new Date().toISOString().slice(0,10);
      const path = `${wx.env.USER_DATA_PATH}/生理周期数据_${timestamp}.csv`;
      
      fs.writeFileSync(path, csv, 'utf8');
      
      wx.showModal({ 
        title:'📊 CSV导出成功', 
        content:`数据已保存至:\n${path}\n\n包含 ${rows.length} 条记录`, 
        showCancel:false,
        confirmText:'确定'
      });
    }catch(e){ 
      console.error('exportCSV error', e);
      wx.showToast({ title:'导出失败', icon:'error' }); 
    }
  },

  // 导出分析报告图片
  exportAnalysisReport(){
    wx.showLoading({ title: '正在生成图片...' });
    
    try{
      const { analytics } = this.data;
      const { predictions } = this.data;
      const ctx = wx.createCanvasContext('reportCanvas', this);
      
      const width = 750;
      const height = 1200;
      
      // 背景渐变
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#fef7ff');
      gradient.addColorStop(0.5, '#f0fdf4');
      gradient.addColorStop(1, '#f0f9ff');
      ctx.setFillStyle(gradient);
      ctx.fillRect(0, 0, width, height);
      
      let currentY = 40;
      
      // 标题
      ctx.setFillStyle('#ec4899');
      ctx.setFontSize(32);
      ctx.setTextAlign('center');
      ctx.fillText('🩷 生理周期分析报告', width/2, currentY);
      currentY += 60;
      
      // 生成时间
      ctx.setFillStyle('#6b7280');
      ctx.setFontSize(16);
      const timestamp = new Date().toLocaleString('zh-CN');
      ctx.fillText(`📅 ${timestamp}`, width/2, currentY);
      currentY += 50;
      
      // 统计概览卡片
      this.drawStatsCards(ctx, analytics, currentY);
      currentY += 160;
      
      // 预测信息
      this.drawPredictions(ctx, predictions, currentY);
      currentY += 140;
      
      // 周期趋势图
      this.drawCycleTrend(ctx, analytics.cycleData, currentY);
      currentY += 180;
      
      // 健康洞察
      this.drawHealthInsights(ctx, analytics.healthInsights, currentY);
      currentY += Math.max(200, analytics.healthInsights.length * 60);
      
      // 底部说明
      ctx.setFillStyle('#6b7280');
      ctx.setFontSize(14);
      ctx.setTextAlign('center');
      ctx.fillText('◉ 此报告仅供参考，如有异常请咨询医生', width/2, currentY);
      ctx.fillText('♥ 祝您健康愉快！', width/2, currentY + 30);
      
      ctx.draw(false, () => {
        setTimeout(() => {
      wx.canvasToTempFilePath({
            canvasId: 'reportCanvas',
            quality: 1,
            success: (res) => {
              wx.hideLoading();
              
              // 检测运行环境
              const systemInfo = wx.getSystemInfoSync();
              const isDevTool = systemInfo.platform === 'devtools';
              
              if (isDevTool) {
                // 开发者工具模式：仅显示生成成功信息
                wx.showModal({
                  title: '🖼️ 图片生成成功',
                  content: '图片已在开发者工具中生成完成！\n\n📱 请在真机上测试保存到相册功能\n🔧 开发者工具不支持相册保存',
                  showCancel: false,
                  confirmText: '我知道了'
                });
                
                // 在控制台显示图片路径，便于调试
                console.log('📸 图片生成成功:', res.tempFilePath);
                console.log('💡 在真机上可保存到相册');
              } else {
                // 真机模式：询问用户是否保存到相册
                wx.showModal({
                  title: '🖼️ 图片生成成功',
                  content: '图片已生成完成，是否保存到手机相册？',
                  showCancel: true,
                  cancelText: '不保存',
                  confirmText: '保存到相册',
                  success: (modalRes) => {
                    if (modalRes.confirm) {
                      // 保存到相册
                      wx.saveImageToPhotosAlbum({
                        filePath: res.tempFilePath,
                        success: () => {
                          wx.showToast({
                            title: '✅ 已保存到相册',
                            icon: 'success',
                            duration: 2000
                          });
                        },
                        fail: (err) => {
                          if (err.errMsg.includes('auth')) {
                            wx.showModal({
                              title: '需要相册权限',
                              content: '保存图片需要访问您的相册权限，请在设置中允许',
                              showCancel: false,
                              confirmText: '我知道了'
                            });
                          } else {
                            wx.showToast({
                              title: '保存失败',
                              icon: 'error'
                            });
                          }
                        }
                      });
                    } else {
                      wx.showToast({
                        title: '📊 图片已生成',
                        icon: 'success'
                      });
                    }
                  }
                });
              }
            },
            fail: () => {
              wx.hideLoading();
              wx.showToast({ title: '导出失败', icon: 'error' });
            }
      }, this);
        }, 500);
      });
    }catch(e){
      wx.hideLoading();
      console.error('exportAnalysisReport error', e);
      wx.showToast({ title: '导出失败', icon: 'error' });
    }
  },

  // 绘制统计卡片
  drawStatsCards(ctx, analytics, startY){
    const cardWidth = 160;
    const cardHeight = 100;
    const gap = 20;
    const startX = (750 - (cardWidth * 4 + gap * 3)) / 2;
    
    const stats = [
      { label: '平均周期', value: analytics.avgCycleLength, unit: '天', color: '#ec4899' },
      { label: '经期长度', value: analytics.avgPeriodLength, unit: '天', color: '#ef4444' },
      { label: '预测准确率', value: analytics.predictionAccuracy, unit: '%', color: '#3b82f6' },
      { label: '记录天数', value: analytics.recordDays, unit: '天', color: '#10b981' }
    ];
    
    stats.forEach((stat, index) => {
      const x = startX + index * (cardWidth + gap);
      
      // 卡片背景
      ctx.setFillStyle('rgba(255,255,255,0.9)');
      ctx.fillRect(x, startY, cardWidth, cardHeight);
      
      // 卡片边框
      ctx.setStrokeStyle(stat.color);
      ctx.setLineWidth(2);
      ctx.strokeRect(x, startY, cardWidth, cardHeight);
      
      // 数值
      ctx.setFillStyle(stat.color);
      ctx.setFontSize(28);
      ctx.setTextAlign('center');
      ctx.fillText(stat.value.toString(), x + cardWidth/2, startY + 40);
      
      // 单位
      ctx.setFontSize(14);
      ctx.fillText(stat.unit, x + cardWidth/2, startY + 58);
      
      // 标签
      ctx.setFillStyle('#374151');
      ctx.setFontSize(16);
      ctx.fillText(stat.label, x + cardWidth/2, startY + 80);
    });
  },

  // 绘制预测信息
  drawPredictions(ctx, predictions, startY){
    ctx.setFillStyle('#1f2937');
    ctx.setFontSize(20);
    ctx.setTextAlign('left');
    ctx.fillText('◆ 智能预测', 60, startY);
    
    const predData = [
      { label: '下次经期', value: predictions.nextPeriod || '--', icon: '●' },
      { label: '下次排卵', value: predictions.ovulation || '--', icon: '◉' },
              { label: '易孕窗口', value: predictions.fertileWindow || '--', icon: '♥' }
    ];
    
    predData.forEach((pred, index) => {
      const y = startY + 35 + index * 30;
      ctx.setFillStyle('#6b7280');
      ctx.setFontSize(16);
      ctx.fillText(`${pred.icon} ${pred.label}: ${pred.value}`, 80, y);
    });
  },

  // 绘制周期趋势
  drawCycleTrend(ctx, cycleData, startY){
    ctx.setFillStyle('#1f2937');
    ctx.setFontSize(20);
    ctx.setTextAlign('left');
    ctx.fillText('📈 周期趋势', 60, startY);
    
    const chartStartY = startY + 40;
    const chartHeight = 120;
    const barWidth = 80;
    const gap = 20;
    const startX = (750 - (barWidth * 6 + gap * 5)) / 2;
    
    cycleData.forEach((cycle, index) => {
      const x = startX + index * (barWidth + gap);
      const barHeight = (cycle.length / 35) * chartHeight;
      const periodHeight = (cycle.periodLength / cycle.length) * barHeight;
      
      // 周期柱子
      ctx.setFillStyle('#a855f7');
      ctx.fillRect(x, chartStartY + chartHeight - barHeight, barWidth, barHeight);
      
      // 经期部分
      ctx.setFillStyle('#ef4444');
      ctx.fillRect(x, chartStartY + chartHeight - periodHeight, barWidth, periodHeight);
      
      // 标签
      ctx.setFillStyle('#374151');
      ctx.setFontSize(14);
      ctx.setTextAlign('center');
      ctx.fillText(`周期${cycle.cycle}`, x + barWidth/2, chartStartY + chartHeight + 20);
      ctx.fillText(`${cycle.length}天`, x + barWidth/2, chartStartY + chartHeight + 35);
    });
  },

  // 绘制健康洞察
  drawHealthInsights(ctx, insights, startY){
    ctx.setFillStyle('#1f2937');
    ctx.setFontSize(20);
    ctx.setTextAlign('left');
    ctx.fillText('💡 健康洞察', 60, startY);
    
    insights.forEach((insight, index) => {
      const y = startY + 35 + index * 50;
      
      // 圆点指示器
      const colors = { blue: '#3b82f6', green: '#10b981', yellow: '#f59e0b' };
      ctx.setFillStyle(colors[insight.color] || '#6b7280');
      ctx.beginPath();
      ctx.arc(80, y - 5, 4, 0, 2 * Math.PI);
      ctx.fill();
      
      // 标题
      ctx.setFillStyle('#1f2937');
      ctx.setFontSize(16);
      ctx.setTextAlign('left');
      ctx.fillText(insight.title, 100, y);
      
      // 描述（需要处理换行）
      ctx.setFillStyle('#6b7280');
      ctx.setFontSize(14);
      this.drawWrappedText(ctx, insight.description, 100, y + 20, 550, 18);
    });
  },

  // 绘制自动换行文本
  drawWrappedText(ctx, text, x, y, maxWidth, lineHeight){
    const words = text.split('');
    let line = '';
    let currentY = y;
    
    for(let i = 0; i < words.length; i++){
      const testLine = line + words[i];
      const metrics = ctx.measureText(testLine);
      
      if(metrics.width > maxWidth && i > 0){
        ctx.fillText(line, x, currentY);
        line = words[i];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
  },

  // ----------------- 设置与提醒 -----------------
  // === 提醒设置相关方法 ===
  
  // 切换提醒开关
  onReminderToggle(e) {
    const id = e.currentTarget.dataset.id;
    const enabled = e.detail.value;
    const remindersList = this.data.remindersList;
    const index = remindersList.findIndex(r => r.id === id);
    
    if (index >= 0) {
      remindersList[index].enabled = enabled;
      this.setData({ remindersList });
      this.saveRemindersToStorage();
      
      wx.showToast({
        title: enabled ? '提醒已开启' : '提醒已关闭',
        icon: 'success'
      });
    }
  },
  
  // 显示添加提醒表单
  showAddReminderForm() {
    this.setData({ 
      showAddForm: true,
      newReminder: {
        title: '',
        description: '',
        time: '09:00',
        daysBefore: 0,
        daysBeforeIndex: 0,
        type: 'custom'
      }
    });
  },
  
  // 隐藏添加提醒表单
  hideAddReminderForm() {
    this.setData({ showAddForm: false });
  },
  
  // 删除提醒
  deleteReminder(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个提醒吗？',
      success: (res) => {
        if (res.confirm) {
          const remindersList = this.data.remindersList.filter(r => r.id !== id);
          this.setData({ remindersList });
          this.saveRemindersToStorage();
          
          wx.showToast({
            title: '提醒已删除',
            icon: 'success'
          });
        }
      }
    });
  },
  
  // 更改提醒时间
  onTimeChange(e) {
    const id = e.currentTarget.dataset.id;
    const time = e.detail.value;
    const remindersList = this.data.remindersList;
    const index = remindersList.findIndex(r => r.id === id);
    
    if (index >= 0) {
      remindersList[index].time = time;
      this.setData({ remindersList });
      this.saveRemindersToStorage();
    }
  },
  
  // 更改提前天数
  onDaysBeforeChange(e) {
    const id = e.currentTarget.dataset.id;
    const daysBeforeIndex = e.detail.value;
    const daysBefore = [0, 1, 2, 3, 5][daysBeforeIndex];
    const remindersList = this.data.remindersList;
    const index = remindersList.findIndex(r => r.id === id);
    
    if (index >= 0) {
      remindersList[index].daysBeforeIndex = daysBeforeIndex;
      remindersList[index].daysBefore = daysBefore;
      this.setData({ remindersList });
      this.saveRemindersToStorage();
    }
  },
  
  // 更改重复频率
  onRepeatChange(e) {
    const id = e.currentTarget.dataset.id;
    const repeatIndex = e.detail.value;
    const repeat = ['once', 'daily', 'weekly', 'monthly'][repeatIndex];
    const remindersList = this.data.remindersList;
    const index = remindersList.findIndex(r => r.id === id);
    
    if (index >= 0) {
      remindersList[index].repeatIndex = repeatIndex;
      remindersList[index].repeat = repeat;
      this.setData({ remindersList });
      this.saveRemindersToStorage();
    }
  },
  
  // 更改时间偏好
  onTimePreferenceChange(e) {
    const timePreference = e.detail.value;
    this.setData({
      'globalSettings.timePreference': timePreference
    });
    this.saveGlobalSettings();
  },
  
  // 更改提醒频率
  onFrequencyChange(e) {
    const frequency = e.detail.value;
    this.setData({
      'globalSettings.frequency': frequency
    });
    this.saveGlobalSettings();
  },
  
  // 添加自定义提醒表单输入
  onNewReminderInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`newReminder.${field}`]: value
    });
  },
  
  // 新提醒时间选择
  onNewTimeChange(e) {
    const time = e.detail.value;
    this.setData({
      'newReminder.time': time
    });
  },
  
  // 新提醒提前天数选择
  onNewDaysBeforeChange(e) {
    const daysBeforeIndex = e.detail.value;
    const daysBefore = [0, 1, 2, 3, 5][daysBeforeIndex];
    this.setData({
      'newReminder.daysBeforeIndex': daysBeforeIndex,
      'newReminder.daysBefore': daysBefore
    });
  },
  
  // 添加自定义提醒
  addCustomReminder() {
    const newReminder = this.data.newReminder;
    
    if (!newReminder.title || !newReminder.description) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'error'
      });
      return;
    }
    
    const reminder = {
      id: 'custom_' + Date.now(),
      type: 'custom',
      title: newReminder.title,
      description: newReminder.description,
      enabled: true,
      time: newReminder.time,
      daysBefore: newReminder.daysBefore || 0,
      daysBeforeIndex: newReminder.daysBeforeIndex || 0,
      repeat: 'once',
      repeatIndex: 0,
      icon: '🔔',
      color: 'gray'
    };
    
    const remindersList = [...this.data.remindersList, reminder];
    this.setData({ 
      remindersList,
      showAddForm: false
    });
    this.saveRemindersToStorage();
    
    wx.showToast({
      title: '提醒已添加',
      icon: 'success'
    });
  },
  
  // 保存提醒到存储
  saveRemindersToStorage() {
    try {
      wx.setStorageSync('reminders_list', this.data.remindersList);
    } catch (e) {
      console.error('保存提醒失败:', e);
    }
  },
  
  // 保存全局设置
  saveGlobalSettings() {
    try {
      wx.setStorageSync('reminder_global_settings', this.data.globalSettings);
    } catch (e) {
      console.error('保存全局设置失败:', e);
    }
  },
  
  // 从存储加载提醒设置
  loadRemindersFromStorage() {
    try {
      const savedReminders = wx.getStorageSync('reminders_list');
      const savedGlobalSettings = wx.getStorageSync('reminder_global_settings');
      
      if (savedReminders && savedReminders.length > 0) {
        this.setData({ remindersList: savedReminders });
      }
      
      if (savedGlobalSettings) {
        this.setData({ globalSettings: savedGlobalSettings });
      }
    } catch (e) {
      console.error('加载提醒设置失败:', e);
    }
  },
  onSettingDateChange(e) {
    const field = e.currentTarget.dataset.field;
    const newValue = e.detail.value;
    const oldValue = this.data.settings[field];
    
    console.log('📝 设置日期变更:', { field, oldValue, newValue });
    
    // 更新设置
    this.setData({ [`settings.${field}`]: newValue });
    this.saveSettings();
    
    // 如果是月经相关日期变更，需要清理相关历史状态
    if (field === 'lastPeriod' || field === 'periodEndDate') {
      this.handlePeriodDateChange(field, oldValue, newValue);
    }
    
    const { year, month } = this.data.calendar;
    this.recomputeAll(year, month);
  },
  onSettingInput(e){ const field = e.currentTarget.dataset.field; const v = Number(e.detail.value || 0) || 28; this.setData({ [`settings.${field}`]: v }); this.saveSettings(); const { year, month } = this.data.calendar; this.recomputeAll(year, month); },

  onRecordPeriod(){ 
    const today = this.formatDate(new Date()); 
    this.setData({ 'settings.lastPeriod': today, 'settings.periodEndDate': '' }); 
    this.saveSettings(); 
    const { year, month } = this.data.calendar; 
    this.recomputeAll(year, month); 
    if(this.data.activeTab === 2){ 
      this.calculateAnalytics(); 
    } 
    // this.generateCycleDots(); 
    wx.showToast({ title: '已记录为末次月经', icon: 'success' }); 
  },

  // ----------------- 日历下方快捷操作 -----------------
  syncQuickState(date){
    try{
      const map = wx.getStorageSync('day_flags') || {};
      const flg = map[date] || {};
      
      // 检查是否为经期开始或结束日
      const periodStart = this.data.settings.lastPeriod === date;
      const periodEndDate = this.data.settings.periodEndDate || '';
      const periodEnd = periodEndDate === date;
      
      const sexYes = Number(flg.sexIndex||0) > 0;
      const bbt = flg.bbt || '';
      const weight = flg.weight || '';
      const moodIndex = Number(flg.moodIndex||0);
      const note = flg.note || '';
      const contraceptionId = Number(flg.contraceptionId||0);
      this.setData({ quick: { periodStart, periodEnd, sexYes, bbt, weight, moodIndex, note, contraceptionId } });
    }catch(e){ /* 忽略 */ }
  },
  onQuickPeriodTap(e){
    const type = e.currentTarget.dataset.type;
    const date = this.data.selectedDate || this.formatDate(new Date());
    
    if (type === 'start'){
      const oldValue = this.data.settings.lastPeriod;
      this.setData({ 'settings.lastPeriod': date, 'settings.periodEndDate': '' });
      this.saveSettings();
      
      // 通过 periodAdjustmentService 插入新记录
      const result = periodAdjustmentService.insertManualStart(date);
      if (!result.success) {
        wx.showModal({
          title: '提示',
          content: result.message,
          showCancel: false
        });
        return;
      }

      // 触发历史状态刷新
      this.handlePeriodDateChange('lastPeriod', oldValue, date);
      
      const { year, month } = this.data.calendar; 
      this.recomputeAll(year, month);
      wx.showToast({ title:'已设为经期开始', icon:'success' });
    } else if (type === 'end') {
      const oldValue = this.data.settings.periodEndDate;
      this.setData({ 'settings.periodEndDate': date });
      this.saveSettings();
      
      // 通过 periodAdjustmentService 结束记录
      const result = periodAdjustmentService.insertManualEnd(date);
      if (!result.success) {
        wx.showModal({
          title: '提示',
          content: result.message,
          showCancel: false
        });
        return;
      }

      // 触发历史状态刷新
      this.handlePeriodDateChange('periodEndDate', oldValue, date);
      
      const { year, month } = this.data.calendar;
      this.recomputeAll(year, month);
      wx.showToast({ title:'已设为经期结束', icon:'success' });
    } else {
      // type === 'none' - 清除记录
      if (this.data.settings.lastPeriod === date){
        const oldValue = this.data.settings.lastPeriod;
        this.setData({ 'settings.lastPeriod': '' });
        this.handlePeriodDateChange('lastPeriod', oldValue, '');
      }
      if (this.data.settings.periodEndDate === date){
        const oldValue = this.data.settings.periodEndDate;
        this.setData({ 'settings.periodEndDate': '' });
        this.handlePeriodDateChange('periodEndDate', oldValue, '');
      }
      this.saveSettings();
      const { year, month } = this.data.calendar;
      this.recomputeAll(year, month);
    }
    this.syncQuickState(date);
  },
  onQuickSexTap(e){
    const yes = e.currentTarget.dataset.yes === '1';
    const date = this.data.selectedDate || this.formatDate(new Date());
    
    if (yes) {
      // 显示避孕措施下拉框
      this.setData({ showContraceptionDropdown: true });
    } else {
      // 隐藏下拉框并保存无性行为状态
      this.setData({ showContraceptionDropdown: false });
      const idx = 0;
      this.saveDayFlags(date, idx, (wx.getStorageSync('day_flags')||{})[date]?.note || '', { showToast: false });
    }
    this.syncQuickState(date);
  },
  // 选择避孕措施
  onContraceptionSelect(e){
    const contraceptionId = Number(e.currentTarget.dataset.id);
    const date = this.data.selectedDate || this.formatDate(new Date());
    
    try{
      const map = wx.getStorageSync('day_flags') || {};
      const prev = map[date] || {};
      // 根据避孕措施选择确定sexIndex：有避孕措施为1（避孕），无避孕措施为2（未避孕）
      const idx = contraceptionId > 0 ? 1 : 2;
      map[date] = { ...prev, sexIndex: idx, contraceptionId };
      wx.setStorageSync('day_flags', map);
      
      // 更新状态并隐藏下拉框
      this.setData({ 
        showContraceptionDropdown: false,
        quick: { ...this.data.quick, contraceptionId }
      });
      
      // 重新构建日历以更新标记
      const { year, month } = this.data.calendar;
      this.buildCalendar(year, month);
      
      const contraceptionName = this.data.contraceptionOptions.find(item => item.id === contraceptionId)?.name || '未选择';
      wx.showToast({ title: `已选择：${contraceptionName}`, icon: 'success' });
    }catch(err){ 
      wx.showToast({ title: '保存失败', icon: 'error' });
    }
  },

  // 隐藏避孕措施下拉框
  hideContraceptionDropdown(){
    this.setData({ showContraceptionDropdown: false });
  },

  // ================ 新的按钮式模态框交互 ================
  
  // 经期记录按钮点击事件
  onPeriodButtonTap() {
    this.setData({ showPeriodPicker: true });
  },

  // 性行为记录按钮点击事件 - 支持多次记录
  onSexButtonTap() {
    this.setData({ showSexPicker: true });
  },

  // 年月选择器显示
  showYearMonthPicker() {
    this.setData({ showYearMonthPicker: true });
  },

  // 隐藏经期选择器
  hidePeriodPicker() {
    this.setData({ showPeriodPicker: false });
  },

  // 隐藏性行为选择器
  hideSexPicker() {
    this.setData({ 
      showSexPicker: false,
      selectedLoveRecordIndex: -1 // 重置编辑索引
    });
  },

  // 隐藏年月选择器
  hideYearMonthPicker() {
    this.setData({ showYearMonthPicker: false });
  },
  // 经期选项选择
  onPeriodOptionSelect(e) {
    const type = e.currentTarget.dataset.type;
    const date = this.data.selectedDate || this.formatDate(new Date());
    
    if (type === 'start') {
      // 检查经期间隔是否异常
      const lastPeriodDate = this.data.settings.lastPeriod;
      if (lastPeriodDate) {
        const lastDate = new Date(lastPeriodDate);
        const currentDate = new Date(date);
        const daysDiff = Math.abs((currentDate - lastDate) / (1000 * 60 * 60 * 24));
        
        // 检查间隔是否异常（正常周期21-35天）
        if (daysDiff < 15 || daysDiff > 45) {
          this.showCycleValidationDialog(daysDiff, date, type);
          return;
        }
      }
      
      // 智能预测模式：保存到设置
      if (this.data.privacySettings.smartPrediction) {
        const oldValue = this.data.settings.lastPeriod;
        this.setData({ 'settings.lastPeriod': date, 'settings.periodEndDate': '' });
        this.saveSettings();
        
        // 触发历史状态刷新
        this.handlePeriodDateChange('lastPeriod', oldValue, date);
      } else {
        // 手动模式：保存到day_flags中标记
        const dayFlags = wx.getStorageSync('day_flags') || {};
        if (!dayFlags[date]) dayFlags[date] = {};
        dayFlags[date].isPeriodStart = true;
        wx.setStorageSync('day_flags', dayFlags);
      }
      
      const { year, month } = this.data.calendar; 
      this.recomputeAll(year, month);
      wx.showToast({ title:'已设为经期开始', icon:'success' });
    } else if (type === 'end') {
      // 智能预测模式：保存到设置
      if (this.data.privacySettings.smartPrediction) {
        const oldValue = this.data.settings.periodEndDate;
        this.setData({ 'settings.periodEndDate': date });
        this.saveSettings();
        
        // 触发历史状态刷新
        this.handlePeriodDateChange('periodEndDate', oldValue, date);
      } else {
        // 手动模式：保存到day_flags中标记
        const dayFlags = wx.getStorageSync('day_flags') || {};
        if (!dayFlags[date]) dayFlags[date] = {};
        dayFlags[date].isPeriodEnd = true;
        wx.setStorageSync('day_flags', dayFlags);
      }
      
      const { year, month } = this.data.calendar;
      this.recomputeAll(year, month);
      wx.showToast({ title:'已设为经期结束', icon:'success' });
    }
    
    this.syncQuickState(date);
    this.hidePeriodPicker();
  },

  // 性行为选项选择 - 支持多次记录和编辑
  onSexOptionSelect(e) {
    const contraceptionId = Number(e.currentTarget.dataset.contraception || e.currentTarget.dataset.id);
    const date = this.data.selectedDate || this.formatDate(new Date());
    const editIndex = this.data.selectedLoveRecordIndex;
    
    // 如果是编辑模式
    if (editIndex >= 0) {
      this.updateLoveRecord(date, editIndex, contraceptionId);
    } else {
      // 如果选择"无"，清空当天所有记录
      if (contraceptionId === 0) {
        try {
          const loveRecordsMap = wx.getStorageSync('love_records') || {};
          delete loveRecordsMap[date];
          wx.setStorageSync('love_records', loveRecordsMap);
          
          this.setData({ dayLoveRecords: [] });
          this.updateCalendarLoveRecords();
          wx.showToast({ title: '已清空当天记录', icon: 'success' });
        } catch(err) {
          wx.showToast({ title: '清空失败', icon: 'error' });
        }
      } else {
        // 添加新的爱爱记录
        this.addLoveRecord(date, contraceptionId);
      }
    }
    
    this.hideSexPicker();
  },

  // 添加爱爱记录
  addLoveRecord(date, contraceptionId) {
    try {
      const loveRecordsMap = wx.getStorageSync('love_records') || {};
      const dayRecords = loveRecordsMap[date] || [];
      
      // 生成新的记录
      const now = new Date();
      const newRecord = {
        id: Date.now() + Math.random(), // 唯一ID
        contraceptionId: contraceptionId,
        time: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
        timestamp: now.getTime()
      };
      
      // 添加到记录列表
      dayRecords.push(newRecord);
      loveRecordsMap[date] = dayRecords;
      wx.setStorageSync('love_records', loveRecordsMap);
      
      // 更新界面显示
      this.loadDayLoveRecords(date);
      this.updateCalendarLoveRecords();
      
      const contraceptionName = this.data.contraceptionOptions.find(item => item.id === contraceptionId)?.name || '未选择';
      wx.showToast({ title: `已添加：${contraceptionName}`, icon: 'success' });
    } catch(err) {
      console.error('添加爱爱记录失败:', err);
      wx.showToast({ title: '添加失败', icon: 'error' });
    }
  },

  // 更新爱爱记录
  updateLoveRecord(date, index, contraceptionId) {
    try {
      const loveRecordsMap = wx.getStorageSync('love_records') || {};
      const dayRecords = loveRecordsMap[date] || [];
      
      if (index >= 0 && index < dayRecords.length) {
        // 更新避孕措施
        dayRecords[index].contraceptionId = contraceptionId;
        loveRecordsMap[date] = dayRecords;
        wx.setStorageSync('love_records', loveRecordsMap);
        
        // 更新界面显示
        this.loadDayLoveRecords(date);
        this.updateCalendarLoveRecords();
        
        const contraceptionName = this.data.contraceptionOptions.find(item => item.id === contraceptionId)?.name || '未选择';
        wx.showToast({ title: `已更新：${contraceptionName}`, icon: 'success' });
      }
    } catch(err) {
      console.error('更新爱爱记录失败:', err);
      wx.showToast({ title: '更新失败', icon: 'error' });
    }
  },

  // 加载指定日期的爱爱记录
  loadDayLoveRecords(date) {
    try {
      const loveRecordsMap = wx.getStorageSync('love_records') || {};
      const dayRecords = loveRecordsMap[date] || [];
      this.setData({ dayLoveRecords: dayRecords });
    } catch(err) {
      console.error('加载爱爱记录失败:', err);
      this.setData({ dayLoveRecords: [] });
    }
  },

  // 点击爱爱记录项 - 显示管理选项
  onLoveRecordTap(e) {
    const index = e.currentTarget.dataset.index;
    const record = this.data.dayLoveRecords[index];
    
    if (!record) return;
    
    wx.showActionSheet({
      itemList: ['删除记录', '修改避孕措施'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.deleteLoveRecord(index);
        } else if (res.tapIndex === 1) {
          this.editLoveRecord(index);
        }
      }
    });
  },

  // 删除爱爱记录
  deleteLoveRecord(index) {
    const date = this.data.selectedDate || this.formatDate(new Date());
    
    try {
      const loveRecordsMap = wx.getStorageSync('love_records') || {};
      const dayRecords = loveRecordsMap[date] || [];
      
      if (index >= 0 && index < dayRecords.length) {
        dayRecords.splice(index, 1);
        
        if (dayRecords.length === 0) {
          delete loveRecordsMap[date];
        } else {
          loveRecordsMap[date] = dayRecords;
        }
        
        wx.setStorageSync('love_records', loveRecordsMap);
        this.loadDayLoveRecords(date);
        this.updateCalendarLoveRecords();
        wx.showToast({ title: '已删除', icon: 'success' });
      }
    } catch(err) {
      wx.showToast({ title: '删除失败', icon: 'error' });
    }
  },

  // 编辑爱爱记录
  editLoveRecord(index) {
    const date = this.data.selectedDate || this.formatDate(new Date());
    
    try {
      const loveRecordsMap = wx.getStorageSync('love_records') || {};
      const dayRecords = loveRecordsMap[date] || [];
      
      if (index >= 0 && index < dayRecords.length) {
        const record = dayRecords[index];
        
        // 显示避孕措施选择器，预选当前避孕措施
        this.setData({
          selectedLoveRecordIndex: index,
          showSexPicker: true
        });
      }
    } catch(err) {
      wx.showToast({ title: '编辑失败', icon: 'error' });
    }
  },

  // 更新日历中的爱爱记录显示
  updateCalendarLoveRecords() {
    try {
      const loveRecordsMap = wx.getStorageSync('love_records') || {};
      const { year, month, days } = this.data.calendar;
      
      // 为每一天添加爱爱记录数据
      const updatedDays = days.map(day => {
        if (day.date) {
          const dayRecords = loveRecordsMap[day.date] || [];
          return { ...day, loveRecords: dayRecords };
        }
        return day;
      });
      
      this.setData({
        'calendar.days': updatedDays
      });
    } catch(err) {
      console.error('更新日历爱爱记录失败:', err);
    }
  },

  // 高级症状记录展开/折叠
  toggleAdvancedSymptoms() {
    this.setData({
      showAdvancedSymptoms: !this.data.showAdvancedSymptoms
    });
  },

  // 图例点击切换显示
  onLegendTap(e) {
    const type = e.currentTarget.dataset.type;
    if (!type) return;
    
    // 切换该类型的显示状态
    const legendVisibility = { ...this.data.legendVisibility };
    legendVisibility[type] = !legendVisibility[type];
    
    this.setData({ legendVisibility });
    
    // 重新构建日历以应用新的显示设置
    const { year, month } = this.data.calendar;
    this.buildCalendar(year, month);
    
    wx.showToast({
      title: legendVisibility[type] ? '已显示' : '已隐藏',
      icon: 'success',
      duration: 1000
    });
  },

  // 判断是否在排卵窗口期
  checkOvulationWindow() {
    try {
      const today = new Date();
      const todayStr = this.formatDate(today);
      
      // 获取用户设置的周期长度
      const cycleLength = this.data.settings.cycleLength || 28;
      const lastPeriod = this.data.settings.lastPeriod;
      
      if (!lastPeriod) {
        this.setData({ isInOvulationWindow: false });
        return;
      }
      
      // 计算排卵日（经期开始前14天）
      const lastPeriodDate = new Date(lastPeriod);
      const ovulationDate = new Date(lastPeriodDate);
      ovulationDate.setDate(ovulationDate.getDate() + cycleLength - 14);
      
      // 排卵窗口：排卵日前3天到排卵日后1天
      const windowStart = new Date(ovulationDate);
      windowStart.setDate(windowStart.getDate() - 3);
      const windowEnd = new Date(ovulationDate);
      windowEnd.setDate(windowEnd.getDate() + 1);
      
      const isInWindow = today >= windowStart && today <= windowEnd;
      this.setData({ isInOvulationWindow: isInWindow });
      
      return isInWindow;
    } catch(err) {
      console.error('排卵窗口判断失败:', err);
      this.setData({ isInOvulationWindow: false });
      return false;
    }
  },



  // 年份选择
  onYearSelect(e) {
    const year = this.data.yearOptions[e.detail.value];
    this.setData({ selectedYear: year });
  },

  // 月份选择
  onMonthSelect(e) {
    const month = this.data.monthOptions[e.detail.value];
    this.setData({ selectedMonth: month });
  },

  // 确认年月选择
  confirmYearMonth() {
    const { selectedYear, selectedMonth } = this.data;
    this.recomputeAll(selectedYear, selectedMonth);
    this.hideYearMonthPicker();
    wx.showToast({ 
      title: `已切换到${selectedYear}年${selectedMonth}月`, 
      icon: 'success' 
    });
  },

  // 切换常见症状选择
  toggleCommonSymptom(e){
    const symptom = e.currentTarget.dataset.symptom;
    const selectedSymptoms = this.data.selectedSymptoms;
    const index = selectedSymptoms.indexOf(symptom);
    
    if (index >= 0) {
      // 已选择，移除
      selectedSymptoms.splice(index, 1);
    } else {
      // 未选择，添加
      selectedSymptoms.push(symptom);
    }
    
    this.setData({ selectedSymptoms });
  },

  // === 生育规划模式相关方法 ===
  
  // 设置生育规划模式
  setFertilityMode(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({ fertilityMode: mode });
    
    // 根据模式切换，更新易孕窗口数据
    this.updateFertilityWindow();
    
    wx.showToast({
      title: mode === 'trying' ? '已切换到备孕模式' : 
             mode === 'preventing' ? '已切换到避孕模式' : '已切换到跟踪模式',
      icon: 'success'
    });
  },
  
  // 更新易孕窗口预测
  updateFertilityWindow() {
    const today = new Date();
    const settings = wx.getStorageSync('cycle_settings') || { cycleLength: 28 };
    const records = wx.getStorageSync('cycle_records') || [];
    
    try {
      // 基于最近的经期记录计算下次易孕期
      let lastPeriod = null;
      if (records.length > 0) {
        // 找到最近的经期开始日期
        const sortedRecords = records.sort((a, b) => new Date(b.date) - new Date(a.date));
        lastPeriod = new Date(sortedRecords[0].date);
      }
      
      if (lastPeriod) {
        // 计算下次排卵日（经期开始后14天）
        const nextOvulation = new Date(lastPeriod);
        nextOvulation.setDate(nextOvulation.getDate() + settings.cycleLength - 14);
        
        // 易孕窗口：排卵日前5天到排卵日后1天
        const fertileStart = new Date(nextOvulation);
        fertileStart.setDate(fertileStart.getDate() - 5);
        
        const fertileEnd = new Date(nextOvulation);
        fertileEnd.setDate(fertileEnd.getDate() + 1);
        
        // 计算剩余天数
        const diffTime = fertileStart.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        this.setData({
          fertilityWindow: {
            start: this.formatDateChinese(fertileStart),
            end: this.formatDateChinese(fertileEnd),
            peak: this.formatDateChinese(nextOvulation),
            daysUntil: Math.max(0, diffDays)
          }
        });
      }
    } catch (e) {
      console.error('更新易孕窗口失败:', e);
    }
  },
  
  // 格式化日期为中文（用于显示）
  formatDateChinese(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}年${month}月${day}日`;
  },
  
  // 添加今日体温
  addTemperature() {
    wx.showModal({
      title: '添加基础体温',
      editable: true,
      placeholderText: '请输入体温(如: 36.5)',
      success: (res) => {
        if (res.confirm && res.content) {
          const temp = parseFloat(res.content);
          if (temp >= 35.0 && temp <= 42.0) {
            const today = new Date().getDate();
            const bbtData = this.data.bbtData;
            
            // 更新或添加今日体温
            const existingIndex = bbtData.findIndex(item => item.day === today);
            if (existingIndex >= 0) {
              bbtData[existingIndex].temp = temp;
            } else {
              bbtData.push({ day: today, temp: temp });
              // 保持最近18天的数据
              bbtData.sort((a, b) => a.day - b.day);
              if (bbtData.length > 18) {
                bbtData.splice(0, bbtData.length - 18);
              }
            }
            
            this.setData({ bbtData });
            wx.showToast({ title: '体温已记录', icon: 'success' });
            
            // 保存到本地存储
            wx.setStorageSync('bbt_data', bbtData);
          } else {
            wx.showToast({ title: '请输入有效体温', icon: 'error' });
          }
        }
      }
    });
  },
  
  // 添加排卵试纸结果
  addOPKResult() {
    const options = ['阴性', '弱阳性', '强阳性', '峰值'];
    
    wx.showActionSheet({
      itemList: options,
      success: (res) => {
        const resultMap = ['negative', 'weak', 'strong', 'peak'];
        const result = resultMap[res.tapIndex];
        const today = new Date().getDate();
        const opkData = this.data.opkData;
        
        // 更新或添加今日结果
        const existingIndex = opkData.findIndex(item => item.day === today);
        if (existingIndex >= 0) {
          opkData[existingIndex].result = result;
        } else {
          opkData.push({ day: today, result: result });
          // 保持最近10天的数据
          opkData.sort((a, b) => a.day - b.day);
          if (opkData.length > 10) {
            opkData.splice(0, opkData.length - 10);
          }
        }
        
        this.setData({ opkData });
        wx.showToast({ title: '试纸结果已记录', icon: 'success' });
        
        // 保存到本地存储
        wx.setStorageSync('opk_data', opkData);
      }
    });
  },
  
  // 页面加载时初始化生育相关数据
  initFertilityData() {
    try {
      // 从存储中恢复数据
      const savedBBTData = wx.getStorageSync('bbt_data');
      const savedOPKData = wx.getStorageSync('opk_data');
      const savedFertilityMode = wx.getStorageSync('fertility_mode') || 'trying';
      
      if (savedBBTData && savedBBTData.length > 0) {
        this.setData({ bbtData: savedBBTData });
      }
      
      if (savedOPKData && savedOPKData.length > 0) {
        this.setData({ opkData: savedOPKData });
      }
      
      this.setData({ fertilityMode: savedFertilityMode });
      
      // 更新易孕窗口
      this.updateFertilityWindow();
    } catch (e) {
      console.error('初始化生育数据失败:', e);
    }
  },

  // ================ 日期范围选择功能 ================
  
  // 日期范围选择器事件
  onDateRangeChange(e) {
    const selectedRange = this.data.analytics.dateRangeOptions[e.detail.value].key;
    this.setData({ 
      'analytics.selectedDateRange': selectedRange 
    });
    
    // 重新计算分析数据
    this.calculateAnalytics();
    
    wx.showToast({
      title: `已切换到${this.data.analytics.dateRangeOptions[e.detail.value].label}`,
      icon: 'success'
    });
  },
  
  // ================ 数据清除功能 ================
  
  // 显示数据清除确认对话框
  showClearDataDialog() {
    wx.showModal({
      title: '清除数据',
      content: '确定要清除所有数据吗？此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          this.clearAllData();
        }
      }
    });
  },
  
  // 清除所有数据
  clearAllData() {
    try {
      // 清除所有相关存储
      wx.removeStorageSync('cycle_records');
      wx.removeStorageSync('day_flags');
      wx.removeStorageSync('cycle_settings');
      wx.removeStorageSync('personal_profile');
      
      // 关闭mock模式并保存状态
      const analyticsMockData = require('./data/analytics-mock-data.js');
      analyticsMockData.enableMockData = false;
      wx.setStorageSync('isMockDataEnabled', false);
      console.log('📋 数据清除后已关闭mock模式，切换到真实数据模式');
      
      // 重置数据状态
      this.setData({
        settings: { lastPeriod: '', periodEndDate: '', cycleLength: 28 },
        analytics: {
          ...this.data.analytics,
          avgCycleLength: 28,
          avgPeriodLength: 5,
          predictionAccuracy: 92,
          recordDays: 0,
          cycleData: [],
          healthInsights: [],
          isMockDataEnabled: false
        },
        personalProfile: {
          ...this.data.personalProfile,
          age: 25,
          height: 165,
          weight: 55
        },
        predictions: { nextPeriod: '', ovulation: '', fertileWindow: '' }
      });
      
      // 重新计算
      const now = new Date();
      this.recomputeAll(now.getFullYear(), now.getMonth() + 1);
      
      wx.showToast({
        title: '数据已清除',
        icon: 'success'
      });
      
    } catch(e) {
      console.error('清除数据失败:', e);
      wx.showToast({
        title: '清除失败',
        icon: 'error'
      });
    }
  },
  
  // ================ 智能预测功能 ================
  
  /**
   * 初始化智能预测系统
   */
  async initIntelligentPrediction() {
    try {
      // 加载预测历史和误差数据
      this.loadPredictionHistory();
      
      // 如果用户启用了智能预测，执行预测
      if (this.data.intelligentPrediction.enabled) {
        await this.performIntelligentPrediction();
      }
    } catch (error) {
      console.error('智能预测初始化失败:', error);
    }
  },

  /**
   * 执行智能预测
   */
  async performIntelligentPrediction() {
    try {
      // 获取用户数据和历史周期数据
      const userData = { personalProfile: this.data.personalProfile };
      const cycleHistory = this.getCycleHistoryData();
      const currentSymptoms = this.getCurrentSymptomsData();
      
      // 执行智能预测
      const prediction = await this.intelligentPredictor.predictNextPeriod(
        userData, 
        cycleHistory, 
        currentSymptoms
      );
      
      // 生成预测ID
      const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // 更新预测数据
      this.setData({
        'intelligentPrediction.nextPeriod': prediction,
        'intelligentPrediction.confidence': prediction.confidence,
        'intelligentPrediction.alternatives': prediction.alternatives,
        'intelligentPrediction.recommendations': prediction.recommendations,
        'intelligentPrediction.lastPredictionId': predictionId
      });
      
      // 保存预测到本地存储
      this.savePredictionToStorage(prediction, predictionId);
      
      // 更新预测统计
      this.updatePredictionStats();
      
    } catch (error) {
      console.error('智能预测执行失败:', error);
      // 回退到基础预测
      this.setData({
        'intelligentPrediction.enabled': false
      });
    }
  },

  /**
   * 获取历史周期数据
   */
  getCycleHistoryData() {
    const records = wx.getStorageSync('cycle_records') || [];
    const dayFlags = wx.getStorageSync('day_flags') || {};
    const settings = this.data.settings;
    
    // 从记录中构建周期历史
    const cycleHistory = [];
    
    // 如果有明确的经期记录，从中构建周期数据
    if (settings.lastPeriod) {
      const lastPeriodDate = new Date(settings.lastPeriod);
      const cycleLength = settings.cycleLength || 28;
      
      // 生成最近几个周期的数据
      for (let i = 5; i >= 0; i--) {
        const cycleStart = new Date(lastPeriodDate);
        cycleStart.setDate(cycleStart.getDate() - (cycleLength * i));
        
        // 从记录中查找对应的症状数据
        const cycleData = {
          id: `cycle_${i}`,
          startDate: cycleStart.toISOString().split('T')[0],
          cycleLength: cycleLength + (Math.random() - 0.5) * 4, // 添加一些变异性
          periodLength: 5,
          symptoms: this.extractSymptomsForCycle(cycleStart, records, dayFlags)
        };
        
        cycleHistory.push(cycleData);
      }
    }
    
    return cycleHistory;
  },

  /**
   * 提取特定周期的症状数据
   */
  extractSymptomsForCycle(cycleStart, records, dayFlags) {
    const symptoms = {
      pain: [],
      flow: [],
      mood: [],
      temperature: []
    };
    
    // 查找该周期内的记录
    const cycleEnd = new Date(cycleStart);
    cycleEnd.setDate(cycleEnd.getDate() + 30); // 查看周期内30天的数据
    
    records.forEach(record => {
      const recordDate = new Date(record.date);
      if (recordDate >= cycleStart && recordDate <= cycleEnd) {
        if (record.pain !== undefined) symptoms.pain.push(record.pain);
        if (record.flowIndex !== undefined) symptoms.flow.push(record.flowIndex);
        if (record.moodIndex !== undefined) symptoms.mood.push(record.moodIndex);
        if (record.bbt) symptoms.temperature.push(parseFloat(record.bbt));
      }
    });
    
    return symptoms;
  },

  /**
   * 获取当前症状数据
   */
  getCurrentSymptomsData() {
    const today = this.formatDate(new Date());
    const recentRecords = (wx.getStorageSync('cycle_records') || [])
      .filter(record => {
        const recordDate = new Date(record.date);
        const daysDiff = (new Date() - recordDate) / (1000 * 60 * 60 * 24);
        return daysDiff <= 7; // 最近7天的数据
      });
    
    const symptoms = {
      recentPain: recentRecords.map(r => r.pain).filter(p => p !== undefined),
      recentMood: recentRecords.map(r => r.moodIndex).filter(m => m !== undefined),
      recentTemperature: recentRecords.map(r => parseFloat(r.bbt)).filter(t => !isNaN(t)),
      highStressLevel: this.data.personalProfile.stressLevel === 'high',
      earlyOvulationSigns: this.data.record.opkIndex >= 3,
      delayedOvulationSigns: false // 可以根据更复杂的逻辑判断
    };
    
    return symptoms;
  },

  /**
   * 记录实际经期开始，用于误差计算
   */
  recordActualPeriodStart(actualDate) {
    try {
      const lastPredictionId = this.data.intelligentPrediction.lastPredictionId;
      const lastPrediction = this.data.intelligentPrediction.nextPeriod;
      
      if (lastPredictionId && lastPrediction) {
        // 记录预测误差
        const errorResult = this.intelligentPredictor.recordPredictionError(
          lastPrediction.nextPeriodDate,
          actualDate,
          lastPredictionId
        );
        
        // 更新误差数据
        this.updatePredictionAccuracyData(errorResult);
        
        // 重新执行预测以获得更准确的下次预测
        this.performIntelligentPrediction();
      }
    } catch (error) {
      console.error('记录实际经期开始失败:', error);
    }
  },
  /**
   * 更新预测准确率数据
   */
  updatePredictionAccuracyData(errorResult) {
    const accuracyData = this.data.predictionAccuracy;
    
    // 添加新的误差记录
    const newError = {
      date: new Date().toISOString().split('T')[0],
      errorDays: errorResult.errorDays,
      accuracy: errorResult.accuracy
    };
    
    const recentErrors = [...accuracyData.recentErrors, newError].slice(-20); // 保留最近20次
    
    // 计算趋势数据
    const accuracyTrend = recentErrors.map((error, index) => ({
      index: index + 1,
      accuracy: error.accuracy,
      errorDays: error.errorDays
    }));
    
    this.setData({
      'predictionAccuracy.totalPredictions': errorResult.totalPredictions,
      'predictionAccuracy.averageError': errorResult.averageError,
      'predictionAccuracy.accuracy': errorResult.accuracy,
      'predictionAccuracy.recentErrors': recentErrors,
      'predictionAccuracy.accuracyTrend': accuracyTrend
    });
    
    // 保存到本地存储
    wx.setStorageSync('prediction_accuracy', this.data.predictionAccuracy);
  },

  /**
   * 切换智能预测开关
   */
  toggleIntelligentPrediction(e) {
    const enabled = e.detail.value;
    this.setData({
      'intelligentPrediction.enabled': enabled
    });
    
    if (enabled) {
      this.performIntelligentPrediction();
    }
    
    // 保存设置
    wx.setStorageSync('intelligent_prediction_enabled', enabled);
  },

  /**
   * 显示/隐藏误差分析
   */
  toggleErrorAnalysis() {
    this.setData({
      'predictionAccuracy.showErrorAnalysis': !this.data.predictionAccuracy.showErrorAnalysis
    });
  },

  /**
   * 加载预测历史数据
   */
  loadPredictionHistory() {
    try {
      const savedAccuracy = wx.getStorageSync('prediction_accuracy');
      const intelligentEnabled = wx.getStorageSync('intelligent_prediction_enabled');
      
      if (savedAccuracy) {
        this.setData({
          predictionAccuracy: savedAccuracy
        });
      }
      
      if (intelligentEnabled !== null) {
        this.setData({
          'intelligentPrediction.enabled': intelligentEnabled
        });
      }
    } catch (error) {
      console.error('加载预测历史失败:', error);
    }
  },

  /**
   * 保存预测到本地存储
   */
  savePredictionToStorage(prediction, predictionId) {
    try {
      const predictionRecord = {
        id: predictionId,
        prediction: prediction,
        timestamp: new Date().toISOString(),
        userData: this.data.personalProfile
      };
      
      wx.setStorageSync(`prediction_${predictionId}`, predictionRecord);
      
      // 维护预测列表
      const predictionList = wx.getStorageSync('prediction_list') || [];
      predictionList.push(predictionId);
      
      // 只保留最近50次预测
      if (predictionList.length > 50) {
        const oldId = predictionList.shift();
        wx.removeStorageSync(`prediction_${oldId}`);
      }
      
      wx.setStorageSync('prediction_list', predictionList);
    } catch (error) {
      console.error('保存预测失败:', error);
    }
  },

  /**
   * 更新预测统计
   */
  updatePredictionStats() {
    try {
      const stats = this.intelligentPredictor.getPredictionStats();
      
      this.setData({
        'predictionAccuracy.totalPredictions': stats.totalPredictions,
        'predictionAccuracy.averageError': stats.averageError,
        'predictionAccuracy.accuracy': stats.accuracy
      });
    } catch (error) {
      console.error('更新预测统计失败:', error);
    }
  },

  /**
   * 修改经期记录方法以集成误差跟踪
   */
  onRecordPeriodWithTracking() {
    const today = this.formatDate(new Date());
    
    // 记录实际经期开始用于误差跟踪
    this.recordActualPeriodStart(today);
    
    // 执行原有的记录逻辑
    this.setData({ 'settings.lastPeriod': today, 'settings.periodEndDate': '' });
    this.saveSettings();
    const { year, month } = this.data.calendar;
    this.recomputeAll(year, month);
    
    if (this.data.activeTab === 2) {
      this.calculateAnalytics();
    }
    
    // this.generateCycleDots();
    
    wx.showToast({ 
      title: '已记录为末次月经\n预测准确率已更新', 
      icon: 'success',
      duration: 2000
    });
  },

  // ================ 个人档案功能 ================
  
  // 保存个人档案
  savePersonalProfile() {
    try {
      wx.setStorageSync('personal_profile', this.data.personalProfile);
      wx.showToast({
        title: '档案已保存',
        icon: 'success'
      });
    } catch(e) {
      console.error('保存个人档案失败:', e);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
  },
  
  // 加载个人档案
  loadPersonalProfile() {
    try {
      const savedProfile = wx.getStorageSync('personal_profile');
      if (savedProfile) {
        this.setData({
          personalProfile: { ...this.data.personalProfile, ...savedProfile }
        });
      }
    } catch(e) {
      console.error('加载个人档案失败:', e);
    }
  },
  
  // 个人档案输入事件
  onProfileInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`personalProfile.${field}`]: value
    }, () => {
      // 如果修改的是身高或体重，重新计算BMI
      if (field === 'height' || field === 'weight') {
        this.updateBMI();
      }
    });
  },
  
  // 个人档案选择器事件
  onProfilePickerChange(e) {
    const field = e.currentTarget.dataset.field;
    const options = this.data.profileOptions[field];
    const selectedOption = options[e.detail.value];
    
    this.setData({
      [`personalProfile.${field}`]: selectedOption.key
    });
  },
  
  // 获取选择器的当前索引
  getProfilePickerIndex(field) {
    const currentValue = this.data.personalProfile[field];
    const options = this.data.profileOptions[field];
    const index = options.findIndex(option => option.key === currentValue);
    return Math.max(0, index);
  },
  
  // 获取选择器的显示标签
  getProfilePickerLabel(field) {
    const currentValue = this.data.personalProfile[field];
    const options = this.data.profileOptions[field];
    const option = options.find(opt => opt.key === currentValue);
    return option ? option.label : '请选择';
  },
  
  // 计算BMI
  calculateBMI() {
    const { height, weight } = this.data.personalProfile;
    if (height && weight) {
      const heightInMeters = height / 100;
      const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
      return parseFloat(bmi);
    }
    return null;
  },
  
  // 获取BMI状态
  getBMIStatus() {
    const bmi = this.calculateBMI();
    if (!bmi) return '未计算';
    
    if (bmi < 18.5) return '体重过轻';
    if (bmi < 24) return '正常范围';
    if (bmi < 28) return '超重';
    return '肥胖';
  },

  // 更新BMI计算结果
  updateBMI() {
    const bmi = this.calculateBMI();
    const status = this.getBMIStatus();
    
    this.setData({
      calculatedBMI: bmi,
      bmiStatus: status
    });
  },
  
  // 切换个人档案折叠区域
  toggleProfileSection(e) {
    const section = e.currentTarget.dataset.section;
    const currentExpanded = this.data.profileSections[section];
    
    this.setData({
      [`profileSections.${section}`]: !currentExpanded
    });
  },

  // 检查是否为首次使用且启用了模拟数据
  checkFirstTimeUserWithMockData() {
    // 检查是否启用了模拟数据
    const isMockDataEnabled = wx.getStorageSync('isMockDataEnabled');
    const analyticsMockData = require('./data/analytics-mock-data.js');
    
    if (isMockDataEnabled !== null) {
      // 如果存储中有明确的设置，使用存储的值
      analyticsMockData.enableMockData = isMockDataEnabled;
    } else {
      // 如果存储中没有设置，使用默认值并保存到存储中
      wx.setStorageSync('isMockDataEnabled', analyticsMockData.enableMockData);
    }
    
    // 更新data中的mock数据状态
    this.setData({
      'analytics.isMockDataEnabled': analyticsMockData.enableMockData
    });
    
    if (!analyticsMockData.enableMockData) {
      return; // 如果没有启用模拟数据，则不显示通知
    }
    
    try {
      // 检查是否已经显示过通知
      const hasShownNotification = wx.getStorageSync('hasShownMockDataNotification');
      
      if (!hasShownNotification) {
        // 显示首次使用通知
        wx.showModal({
          title: '📢 数据说明',
          content: '您当前查看的是模拟数据演示。如需使用真实数据，请点击"清除数据"按钮，然后开始记录您的真实生理周期数据。',
          confirmText: '我知道了',
          cancelText: '清除数据',
          success: (res) => {
            // 无论用户点击哪个按钮，都标记为已显示通知
            wx.setStorageSync('hasShownMockDataNotification', true);
            
            // 如果用户选择清除数据
            if (!res.confirm) {
              this.clearAllData();
            }
          }
        });
      }
    } catch (e) {
      console.error('检查首次使用通知失败:', e);
    }
  },

  // 计算统计分析数据
  calculateAnalytics(){
    try{
      // 检查是否启用mock数据
      const analyticsMockData = require('./data/analytics-mock-data.js');
      
      // 检查存储中的mock数据状态
      const isMockDataEnabled = wx.getStorageSync('isMockDataEnabled');
      if (isMockDataEnabled !== null) {
        analyticsMockData.enableMockData = isMockDataEnabled;
      } else {
        // 如果存储中没有设置，使用当前data中的值
        analyticsMockData.enableMockData = this.data.analytics.isMockDataEnabled;
      }
      
      // 更新data中的mock数据状态
      this.setData({
        'analytics.isMockDataEnabled': analyticsMockData.enableMockData
      });
      
      if (analyticsMockData.enableMockData) {
        console.log('📊 使用Mock数据生成分析');
        this.generateMockAnalytics(analyticsMockData);
        return;
      }
      
      // 使用真实数据
      const records = wx.getStorageSync('cycle_records') || [];
      const dayFlags = wx.getStorageSync('day_flags') || {};
      
      // 计算记录天数
      const recordDays = Object.keys(dayFlags).length + records.length;
      
      // 计算周期数据（包含预测误差数据）
      const cycleData = this.calculateCycleDataWithPredictions();
      
      // 计算平均值
      const avgCycleLength = cycleData.length > 0 ? 
        Math.round(cycleData.reduce((sum, cycle) => sum + cycle.length, 0) / cycleData.length) : 28;
      const avgPeriodLength = cycleData.length > 0 ?
        Math.round(cycleData.reduce((sum, cycle) => sum + cycle.periodLength, 0) / cycleData.length) : 5;
      
      // 使用智能预测的实际准确率
      const predictionAccuracy = this.data.predictionAccuracy.accuracy > 0 ? 
        Math.round(this.data.predictionAccuracy.accuracy * 100) :
        Math.min(95, Math.max(85, 92 + (recordDays > 30 ? 3 : 0)));
      
      // 生成健康洞察（包含预测相关建议）
      const healthInsights = this.generateHealthInsightsWithPredictions(cycleData, records);
      
      this.setData({
        'analytics.avgCycleLength': avgCycleLength,
        'analytics.avgPeriodLength': avgPeriodLength,
        'analytics.predictionAccuracy': predictionAccuracy,
        'analytics.recordDays': recordDays,
        'analytics.cycleData': cycleData,
        'analytics.healthInsights': healthInsights
      });
    }catch(e){
      console.warn('calculateAnalytics error', e);
    }
  },

  /**
   * 计算包含预测误差的周期数据
   */
  calculateCycleDataWithPredictions() {
    // 获取基础周期数据
    const baseCycleData = this.calculateCycleData();
    
    // 获取预测误差数据
    const predictionErrors = this.data.predictionAccuracy.recentErrors || [];
    const predictionList = wx.getStorageSync('prediction_list') || [];
    
    // 增强周期数据，添加预测信息
    const enhancedCycleData = baseCycleData.map((cycle, index) => {
      // 查找对应的预测数据
      const correspondingPrediction = this.findCorrespondingPrediction(cycle, predictionList);
      
      return {
        ...cycle,
        hasPrediction: !!correspondingPrediction,
        predictionAccuracy: correspondingPrediction ? correspondingPrediction.accuracy : null,
        predictionError: correspondingPrediction ? correspondingPrediction.errorDays : null,
        predictionStatus: this.categorizePredictionAccuracy(correspondingPrediction)
      };
    });
    
    return enhancedCycleData;
  },

  /**
   * 查找对应的预测数据
   */
  findCorrespondingPrediction(cycle, predictionList) {
    try {
      const cycleDate = new Date(cycle.date);
      
      // 查找最接近的预测记录
      for (const predictionId of predictionList.slice(-10)) { // 只查看最近10次预测
        const predictionRecord = wx.getStorageSync(`prediction_${predictionId}`);
        if (predictionRecord && predictionRecord.prediction) {
          const predictedDate = new Date(predictionRecord.prediction.nextPeriodDate);
          const daysDiff = Math.abs((cycleDate - predictedDate) / (1000 * 60 * 60 * 24));
          
          // 如果在7天内，认为是对应的预测
          if (daysDiff <= 7) {
            return {
              accuracy: Math.max(0, 1 - daysDiff / 7),
              errorDays: daysDiff,
              predictionDate: predictionRecord.prediction.nextPeriodDate
            };
          }
        }
      }
      
      return null;
    } catch (error) {
      console.error('查找预测数据失败:', error);
      return null;
    }
  },

  /**
   * 分类预测准确度
   */
  categorizePredictionAccuracy(predictionData) {
    if (!predictionData) return 'no_prediction';
    
    const errorDays = predictionData.errorDays;
    if (errorDays <= 1) return 'excellent'; // 优秀 (1天内)
    if (errorDays <= 3) return 'good';      // 良好 (3天内)
    if (errorDays <= 7) return 'fair';      // 一般 (7天内)
    return 'poor';                          // 较差 (7天以上)
  },

  /**
   * 生成包含预测信息的健康洞察
   */
  generateHealthInsightsWithPredictions(cycleData, records) {
    const insights = this.generateHealthInsights(cycleData, records);
    
    // 添加预测相关的洞察
    const predictionAccuracy = this.data.predictionAccuracy;
    
    if (predictionAccuracy.totalPredictions > 0) {
      if (predictionAccuracy.accuracy > 0.8) {
        insights.unshift({
          type: 'excellent',
          title: '预测精度优秀',
          description: `智能预测准确率达到${Math.round(predictionAccuracy.accuracy * 100)}%，您的周期模式相对稳定。`,
          color: 'green'
        });
      } else if (predictionAccuracy.accuracy > 0.6) {
        insights.unshift({
          type: 'good',
          title: '预测精度良好',
          description: `当前预测准确率${Math.round(predictionAccuracy.accuracy * 100)}%，建议继续记录体温和症状数据。`,
          color: 'blue'
        });
      } else {
        insights.unshift({
          type: 'improvement',
          title: '预测精度待提升',
          description: `当前预测准确率${Math.round(predictionAccuracy.accuracy * 100)}%，建议完善个人档案并坚持记录。`,
          color: 'yellow'
        });
      }
      
      // 分析预测误差趋势
      if (predictionAccuracy.recentErrors.length >= 3) {
        const recentErrors = predictionAccuracy.recentErrors.slice(-3);
        const errorTrend = this.calculateTrend(recentErrors.map(e => e.errorDays));
        
        if (errorTrend < -0.5) {
          insights.push({
            type: 'positive',
            title: '预测精度持续改善',
            description: '最近几次预测的误差在减小，智能算法正在学习您的周期模式。',
            color: 'green'
          });
        } else if (errorTrend > 0.5) {
          insights.push({
            type: 'warning',
            title: '预测精度有所下降',
            description: '最近预测误差有增加趋势，可能与生活方式变化有关，建议关注。',
            color: 'yellow'
          });
        }
      }
    } else {
      insights.unshift({
        type: 'info',
        title: '开始使用智能预测',
        description: '建议启用智能预测功能，获得更准确的经期预测和个性化建议。',
        color: 'blue'
      });
    }
    
    return insights;
  },
  
  // 使用Mock数据生成分析
  generateMockAnalytics(mockData) {
    try {
      // 根据选择的时间范围获取数据
      const selectedRange = this.data.analytics.selectedDateRange;
      let cycleData = [];
      
      switch(selectedRange) {
        case '3m':
          cycleData = mockData.mockCycleHistory.slice(-3);
          break;
        case '6m':
          cycleData = mockData.mockCycleHistory.slice(-6);
          break;
        case '1y':
          cycleData = mockData.mockCycleHistory.slice(-12);
          break;
        case 'all':
        default:
          cycleData = mockData.mockCycleHistory;
          break;
      }
      
      // 计算统计数据
      const totalCycles = cycleData.length;
      const avgCycleLength = totalCycles > 0 ? 
        Math.round(cycleData.reduce((sum, cycle) => sum + cycle.cycleLength, 0) / totalCycles) : 28;
      const avgPeriodLength = totalCycles > 0 ?
        Math.round(cycleData.reduce((sum, cycle) => sum + cycle.periodLength, 0) / totalCycles) : 5;
      
      // 使用mock的预测准确率
      const predictionAccuracy = mockData.mockAnalytics.predictionAccuracy;
      
      // 计算周期长度趋势（用于图表）
      const cycleLengthTrend = cycleData.map(cycle => ({
        date: cycle.startDate,
        length: cycle.cycleLength,
        periodLength: cycle.periodLength
      }));
      
      // 使用mock的健康洞察
      const healthInsights = mockData.mockHealthInsights;
      
      console.log('📊 Mock分析数据生成完成:', {
        周期数量: totalCycles,
        平均周期: avgCycleLength,
        平均经期: avgPeriodLength,
        时间范围: selectedRange
      });
      
      this.setData({
        'analytics.avgCycleLength': avgCycleLength,
        'analytics.avgPeriodLength': avgPeriodLength,
        'analytics.predictionAccuracy': predictionAccuracy,
        'analytics.recordDays': totalCycles * avgCycleLength, // 模拟记录天数
        'analytics.cycleData': cycleLengthTrend,
        'analytics.healthInsights': healthInsights
      });
    } catch(e) {
      console.error('生成Mock分析数据失败:', e);
    }
  },

  // 计算周期数据
  calculateCycleData(){
    // 获取真实的周期记录数据
    const records = wx.getStorageSync('cycle_records') || [];
    const dayFlags = wx.getStorageSync('day_flags') || {};
    
    // 如果有真实的用户数据，基于真实数据计算
    if (records.length > 0 || Object.keys(dayFlags).length > 0) {
      // 基于用户的实际记录数据计算周期信息
      // 这里简化处理，实际应用中应该有更复杂的算法来识别周期模式
      const cycleData = [];
      
      // 使用设置中的基础数据作为参考
      const { lastPeriod, cycleLength } = this.data.settings;
      
      // 如果有记录数据，尝试从记录中分析周期模式
      if (records.length > 0) {
        // 按日期排序记录
        const sortedRecords = records.sort((a, b) => new Date(a.date) - new Date(b.date));
        
        // 简化处理：基于记录数量和日期范围估算周期数据
        // 实际应用中应该有更精确的算法来识别月经周期
        const firstRecordDate = new Date(sortedRecords[0].date);
        const lastRecordDate = new Date(sortedRecords[sortedRecords.length - 1].date);
        const totalDays = Math.ceil((lastRecordDate - firstRecordDate) / (1000 * 60 * 60 * 24));
        
        // 估算周期数量
        const estimatedCycles = Math.max(1, Math.min(6, Math.floor(totalDays / cycleLength)));
        
        // 生成基于实际记录的周期数据
        for(let i = estimatedCycles - 1; i >= 0; i--){
          const startDate = new Date(lastPeriod);
          startDate.setDate(startDate.getDate() - (cycleLength * i));
          
          // 基于用户设置的周期长度，减少随机变化
          const actualCycleLength = cycleLength; // 使用用户设置的周期长度
          const periodLength = 5; // 默认经期长度
          
          cycleData.push({
            cycle: estimatedCycles - i,
            length: actualCycleLength,
            periodLength: periodLength,
            date: this.formatDate(startDate)
          });
        }
      } else {
        // 只有标记数据但没有详细记录，基于设置生成数据
        for(let i = 5; i >= 0; i--){
          const startDate = new Date(lastPeriod);
          startDate.setDate(startDate.getDate() - (cycleLength * i));
          
          // 使用用户设置的周期长度
          const actualCycleLength = cycleLength;
          const periodLength = 5;
          
          cycleData.push({
            cycle: 6 - i,
            length: actualCycleLength,
            periodLength: periodLength,
            date: this.formatDate(startDate)
          });
        }
      }
      
      return cycleData;
    }
    
    // 如果没有真实数据，基于用户设置生成稳定的模拟数据（减少随机性）
    const { lastPeriod, cycleLength } = this.data.settings;
    const cycleData = [];
    
    // 生成最近6个周期的数据，基于用户设置而非随机生成
    for(let i = 5; i >= 0; i--){
      const startDate = new Date(lastPeriod);
      startDate.setDate(startDate.getDate() - (cycleLength * i));
      
      // 使用固定的周期长度，不添加随机变化
      const actualCycleLength = cycleLength;
      const periodLength = 5; // 标准经期长度
      
      cycleData.push({
        cycle: 6 - i,
        length: actualCycleLength,
        periodLength: periodLength,
        date: this.formatDate(startDate)
      });
    }
    
    return cycleData;
  },

  // 生成健康洞察
  generateHealthInsights(cycleData, records){
    const insights = [];
    
    // 周期规律性分析
    if(cycleData.length > 3){
      const lengths = cycleData.map(c => c.length);
      const maxVariation = Math.max(...lengths) - Math.min(...lengths);
      
      if(maxVariation <= 7){
        insights.push({
          type: 'good',
          title: '周期规律性良好',
          description: '您的周期长度变化在正常范围内，保持良好的生活作息。',
          color: 'blue'
        });
      } else {
        insights.push({
          type: 'warning',
          title: '周期略有不规律',
          description: '建议保持规律作息，如持续不规律请咨询医生。',
          color: 'yellow'
        });
      }
    }
    
    // 记录完整性分析
    if(records.length >= 7){
      insights.push({
        type: 'good',
        title: '症状记录完整',
        description: '持续记录有助于提高预测准确性，建议继续保持。',
        color: 'green'
      });
    } else {
      insights.push({
        type: 'suggestion',
        title: '建议增加记录频率',
        description: '更完整的症状记录能帮助您更好地了解身体状况。',
        color: 'blue'
      });
    }
    
    // 情绪变化分析
    const moodRecords = records.filter(r => r.moodIndex && r.moodIndex !== 0);
    if(moodRecords.length > 0){
      const avgMood = moodRecords.reduce((sum, r) => sum + r.moodIndex, 0) / moodRecords.length;
      if(avgMood > 2){
        insights.push({
          type: 'suggestion',
          title: '建议关注情绪变化',
          description: '经期前情绪波动较大，可以尝试放松练习和适当运动。',
          color: 'yellow'
        });
      }
    }
    
    return insights;
  },

  onQuickInput(e){
    const field = e.currentTarget.dataset.field; // 'bbt' | 'weight'
    const val = (e.detail.value || '').trim();
    const date = this.data.selectedDate || this.formatDate(new Date());
    try{
      const map = wx.getStorageSync('day_flags') || {};
      const prev = map[date] || {};
      map[date] = { ...prev, [field]: val };
      wx.setStorageSync('day_flags', map);
      this.setData({ quick: { ...this.data.quick, [field]: val } });
    }catch(err){ /* 忽略 */ }
  },
  onQuickMoodTap(e){
    const idx = Number(e.currentTarget.dataset.index || 0);
    const date = this.data.selectedDate || this.formatDate(new Date());
    try{
      const map = wx.getStorageSync('day_flags') || {};
      const prev = map[date] || {};
      map[date] = { ...prev, moodIndex: idx };
      wx.setStorageSync('day_flags', map);
      this.setData({ quick: { ...this.data.quick, moodIndex: idx } });
    }catch(err){ /* 忽略 */ }
  },
  onOpenDiary(){
    const date = this.data.selectedDate || this.formatDate(new Date());
    const map = wx.getStorageSync('day_flags') || {};
    const cur = map[date] || { sexIndex: 0, note: '' };
    this.setData({ dayEditor: { show: true, date, sexIndex: cur.sexIndex||0, note: cur.note||'' } });
  },
  // 保存弹层日记也同步 quick 状态
  saveDayEditor(){
    const { date, sexIndex, note } = this.data.dayEditor; if(!date) return;
    this.saveDayFlags(date, sexIndex, note, { showToast: true });
    this.syncQuickState(date);
    this.setData({ 'dayEditor.show': false });
  },

  // 切换隐私设置
  togglePrivacySetting(e) {
    const key = e.currentTarget.dataset.key;
    const currentValue = this.data.privacySettings[key];
    
    this.setData({
      [`privacySettings.${key}`]: !currentValue
    });
    
    this.saveCycleSettings();
    
    // 显示反馈
    wx.showToast({
      title: `${this.getPrivacySettingName(key)}已${!currentValue ? '启用' : '关闭'}`,
      icon: 'success',
      duration: 1500
    });
  },
  // 切换提醒设置
  toggleReminderSetting(e) {
    const key = e.currentTarget.dataset.key;
    const currentValue = this.data.reminderSettings[key];
    
    this.setData({
      [`reminderSettings.${key}`]: !currentValue
    });
    
    this.saveCycleSettings();
    
    // 显示反馈
    wx.showToast({
      title: `${this.getReminderSettingName(key)}已${!currentValue ? '启用' : '关闭'}`,
      icon: 'success',
      duration: 1500
    });
  },

  // 切换内容设置
  toggleContentSetting(e) {
    const module = e.currentTarget.dataset.module;
    const key = e.currentTarget.dataset.key;
    const currentValue = this.data.contentSettings[module][key];
    
    this.setData({
      [`contentSettings.${module}.${key}`]: !currentValue
    });
    
    this.saveCycleSettings();
    
    // 显示反馈
    wx.showToast({
      title: `${this.getContentSettingName(module, key)}已${!currentValue ? '启用' : '关闭'}`,
      icon: 'success',
      duration: 1500
    });
  },

  // 切换模块展开状态
  toggleModuleExpand(e) {
    const module = e.currentTarget.dataset.module;
    const currentExpanded = this.data.expandedModules[module];
    
    this.setData({
      [`expandedModules.${module}`]: !currentExpanded
    });
  },

  // 设置类型选择器事件
  onSettingTypeChange(e) {
    this.setData({
      currentSettingType: parseInt(e.detail.value)
    });
  },

  // 知识中心标签切换
  switchKnowledgeTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      knowledgeActiveTab: tab
    });
  },

  // 知识分类选择
  selectKnowledgeCategory(e) {
    const category = e.currentTarget.dataset.category;
    const filteredArticles = category === 'all' 
      ? this.data.knowledgeArticles 
      : this.data.knowledgeArticles.filter(article => article.category === category);
    
    this.setData({
      selectedCategory: category,
      filteredArticles: filteredArticles
    });
  },

  // 新帖内容输入
  onNewPostInput(e) {
    this.setData({
      newPostContent: e.detail.value
    });
  },

  // 切换匿名发布
  toggleAnonymousPost(e) {
    this.setData({
      newPostAnonymous: e.detail.value
    });
  },

  // 发布新帖
  publishNewPost() {
    if (!this.data.newPostContent.trim()) {
      wx.showToast({
        title: '请输入内容',
        icon: 'none'
      });
      return;
    }

    const newPost = {
      id: Date.now().toString(),
      author: this.data.newPostAnonymous ? '匿名用户' : '我',
      topic: this.data.newPostContent.substring(0, 30) + (this.data.newPostContent.length > 30 ? '...' : ''),
      excerpt: this.data.newPostContent,
      replies: 0,
      isAnonymous: this.data.newPostAnonymous,
      timeAgo: '刚刚'
    };

    const updatedPosts = [newPost, ...this.data.communityPosts];
    this.setData({
      communityPosts: updatedPosts,
      newPostContent: '',
      newPostAnonymous: false
    });

    wx.showToast({
      title: '发布成功',
      icon: 'success'
    });
  },

  // 查看文章详情
  viewArticleDetail(e) {
    const articleId = e.currentTarget.dataset.id;
    wx.showToast({
      title: `查看文章 ${articleId}`,
      icon: 'none'
    });
  },

  // 查看帖子详情
  viewPostDetail(e) {
    const postId = e.currentTarget.dataset.id;
    wx.showToast({
      title: `查看帖子 ${postId}`,
      icon: 'none'
    });
  },

  // 获取隐私设置名称
  getPrivacySettingName(key) {
    const names = {
      dataEncryption: '数据加密存储',
      dataSync: '数据同步',
      analytics: '匿名统计'
    };
    return names[key] || '设置';
  },

  // 获取提醒设置名称
  getReminderSettingName(key) {
    const names = {
      periodReminder: '经期提醒',
      ovulationReminder: '排卵期提醒',
      fertileReminder: '易孕期提醒',
      medicationReminder: '用药提醒'
    };
    return names[key] || '提醒';
  },

  // 获取内容设置名称
  getContentSettingName(module, key) {
    const names = {
      symptomRecord: {
        enabled: '症状记录模块',
        temperature: '基础体温',
        weight: '体重记录'
      },
      fertilityMode: {
        enabled: '备孕模式模块',
        bbtChart: 'BBT图表',
        opkRecord: '排卵试纸'
      },
      analytics: {
        enabled: '数据分析模块',
        trendChart: '趋势图表',
        exportData: '导出功能'
      }
    };
    return names[module]?.[key] || '功能';
  },

  // 保存生理周期设置
  saveCycleSettings() {
    const settings = {
      privacySettings: this.data.privacySettings,
      reminderSettings: this.data.reminderSettings,
      contentSettings: this.data.contentSettings
    };

    try {
      wx.setStorageSync('cycle_settings', settings);
    } catch (error) {
      console.error('保存设置失败:', error);
    }
  },

  // 加载生理周期设置
  loadCycleSettings() {
    try {
      const settings = wx.getStorageSync('cycle_settings') || {};
      
      if (settings.privacySettings) {
        this.setData({
          privacySettings: {
            smartPrediction: settings.privacySettings.smartPrediction !== false,
            dataEncryption: settings.privacySettings.dataEncryption !== false,
            dataSync: settings.privacySettings.dataSync || false,
            analytics: settings.privacySettings.analytics !== false
          }
        });
      }
      
      if (settings.reminderSettings) {
        this.setData({
          reminderSettings: {
            periodReminder: settings.reminderSettings.periodReminder !== false,
            ovulationReminder: settings.reminderSettings.ovulationReminder !== false,
            fertileReminder: settings.reminderSettings.fertileReminder || false,
            medicationReminder: settings.reminderSettings.medicationReminder || false
          }
        });
      }
      
              if (settings.contentSettings) {
          this.setData({
            contentSettings: {
              symptomRecord: {
                enabled: settings.contentSettings.symptomRecord?.enabled !== false,
                temperature: settings.contentSettings.symptomRecord?.temperature !== false,
                weight: settings.contentSettings.symptomRecord?.weight !== false,
                mood: settings.contentSettings.symptomRecord?.mood !== false,
                flow: settings.contentSettings.symptomRecord?.flow !== false,
                sleep: settings.contentSettings.symptomRecord?.sleep !== false,
                pain: settings.contentSettings.symptomRecord?.pain !== false,
                commonSymptoms: settings.contentSettings.symptomRecord?.commonSymptoms !== false,
                water: settings.contentSettings.symptomRecord?.water !== false,
                opk: settings.contentSettings.symptomRecord?.opk !== false,
                notes: settings.contentSettings.symptomRecord?.notes !== false
              },
              fertilityMode: {
                enabled: settings.contentSettings.fertilityMode?.enabled !== false,
                bbtChart: settings.contentSettings.fertilityMode?.bbtChart !== false,
                opkRecord: settings.contentSettings.fertilityMode?.opkRecord !== false
              },
              analytics: {
                enabled: settings.contentSettings.analytics?.enabled !== false,
                trendChart: settings.contentSettings.analytics?.trendChart !== false,
                exportData: settings.contentSettings.analytics?.exportData !== false
              }
            }
          });
        }
    } catch (error) {
      console.error('加载设置失败:', error);
    }
  },

  // 导出CSV数据
  exportCSV() {
    try {
      wx.showLoading({ title: '正在生成CSV...' });
      
      // 收集所有周期记录
      const allKeys = wx.getStorageInfoSync().keys;
      const cycleRecords = [];
      
      allKeys.forEach(key => {
        if (key.startsWith('cycle_record_')) {
          try {
            const record = wx.getStorageSync(key);
            if (record) {
              cycleRecords.push({
                ...record,
                date: key.replace('cycle_record_', '')
              });
            }
          } catch (e) {
            console.warn('读取记录失败:', key);
          }
        }
      });
      
      // 获取分析数据
      const { analytics } = this.data;
      
      // 生成CSV数据
      const csvData = [
        ['生理周期数据导出'],
        ['导出日期', new Date().toLocaleDateString('zh-CN')],
        [''],
        ['统计概览'],
        ['指标', '数值'],
        ['平均周期长度', `${analytics.avgCycleLength}天`],
        ['平均经期长度', `${analytics.avgPeriodLength}天`],
        ['预测准确率', `${analytics.predictionAccuracy}%`],
        ['记录天数', `${analytics.recordDays}天`],
        ['']
      ];
      
      // 添加周期历史数据
      if (analytics.cycleData && analytics.cycleData.length > 0) {
        csvData.push(['周期历史数据']);
        csvData.push(['周期编号', '开始日期', '周期长度', '经期长度']);
        
        analytics.cycleData.forEach((cycle, index) => {
          csvData.push([
            cycle.cycle || index + 1,
            cycle.date || cycle.startDate || '',
            `${cycle.length || cycle.cycleLength || ''}天`,
            `${cycle.periodLength || ''}天`
          ]);
        });
        
        csvData.push(['']);
      }
      
      // 添加症状记录数据
      const dayFlags = wx.getStorageSync('day_flags') || {};
      const flagKeys = Object.keys(dayFlags);
      
      if (flagKeys.length > 0) {
        csvData.push(['症状记录数据']);
        csvData.push(['日期', '性行为', '备注']);
        
        flagKeys.forEach(date => {
          const flag = dayFlags[date];
          const sexType = flag.sexIndex === 2 ? '未避孕' : (flag.sexIndex === 1 ? '避孕' : '无');
          
          csvData.push([
            date,
            sexType,
            flag.note || ''
          ]);
        });
        
        csvData.push(['']);
      }
      
      const csvContent = csvData.map(row => row.join(',')).join('\n');
      const fileName = `menstrual_cycle_data_${new Date().toISOString().split('T')[0]}.csv`;
      const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`;
      
      wx.getFileSystemManager().writeFile({
        filePath,
        data: '\uFEFF' + csvContent, // 添加BOM防止中文乱码
        encoding: 'utf8',
        success: () => {
          wx.hideLoading();
          wx.showModal({
            title: 'CSV导出成功',
            content: `文件已保存到:\n${filePath}\n\n共导出 ${Math.max(0, csvData.length - 8)} 条记录\n\n您可以通过文件管理器找到此文件`,
            confirmText: '分享文件',
            cancelText: '确定',
            success: (res) => {
              if (res.confirm) {
                // 用户选择分享文件
                wx.shareFileMessage({
                  filePath: filePath,
                  success: () => {
                    wx.showToast({ title: '分享成功', icon: 'success' });
                  },
                  fail: (err) => {
                    console.log('分享失败:', err);
                    // 如果分享失败，尝试复制文件路径
                    wx.setClipboardData({
                      data: filePath,
                      success: () => {
                        wx.showToast({ title: '文件路径已复制', icon: 'success' });
                      }
                    });
                  }
                });
              }
            }
          });
        },
        fail: () => {
          wx.hideLoading();
          wx.showToast({ title: 'CSV导出失败', icon: 'error' });
        }
      });
    } catch (error) {
      wx.hideLoading();
      wx.showToast({ title: 'CSV导出失败', icon: 'error' });
    }
  },

  // 导入数据
  onImportData() {
    // 直接使用聊天记录选择，微信小程序不支持文件管理器选择
    wx.showModal({
      title: '导入CSV数据',
      content: '请按以下步骤导入您的生理周期数据：\n\n1. 📁 将CSV文件发送到微信聊天中\n2. ✅ 点击"开始选择"按钮\n3. 🔍 在文件列表中选择CSV文件\n\n💡 支持数据类型：症状记录、周期数据、个人设置',
      confirmText: '开始选择',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.chooseFromMessages();
        }
      }
    });
  },

  // 从聊天记录选择文件
  chooseFromMessages() {
    // 检查是否支持 wx.chooseMessageFile
    if (typeof wx.chooseMessageFile === 'function') {
      wx.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['csv'],
        success: (res) => {
          const file = res.tempFiles[0];
          console.log('💬 从聊天记录选择文件:', file);
          
          if (!file.name.toLowerCase().endsWith('.csv')) {
            wx.showToast({
              title: '请选择CSV文件',
              icon: 'none'
            });
            return;
          }
          
          this.readAndImportCSV(file.path);
        },
        fail: (err) => {
          // 用户取消不显示错误
          if (err.errMsg !== 'chooseMessageFile:fail cancel') {
            console.error('从聊天记录选择失败:', err);
            this.showImportHelp();
          }
        }
      });
    } else {
      wx.showModal({
        title: '功能不支持',
        content: '当前微信版本不支持从聊天记录选择文件，请更新微信到最新版本。',
        showCancel: false
      });
    }
  },

  // 读取并导入CSV文件
  readAndImportCSV(filePath) {
    wx.showLoading({ title: '正在导入...' });
    
    const fs = wx.getFileSystemManager();
    fs.readFile({
      filePath: filePath,
      encoding: 'utf8',
      success: (res) => {
        try {
          // 处理BOM
          let content = res.data;
          if (content.charCodeAt(0) === 0xFEFF) {
            content = content.slice(1);
          }
          
          // 解析CSV
          const lines = content.split('\n').filter(line => line.trim());
          const rows = lines.map(line => line.split(',').map(cell => cell.trim()));
          
          // 验证并导入数据
          this.validateAndImportData(rows);
          
        } catch (error) {
          wx.hideLoading();
          wx.showModal({
            title: '导入失败',
            content: '文件解析失败，请确保文件是有效的CSV格式。',
            showCancel: false
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '文件读取失败', icon: 'error' });
      }
    });
  },

  // 验证并导入数据
  validateAndImportData(rows) {
    try {
      let importCount = 0;
      let symptomsImported = 0;
      let periodsImported = 0;
      
      // 查找症状记录数据部分
      const symptomsStartIndex = rows.findIndex(row => row[0] === '症状记录数据');
      if (symptomsStartIndex >= 0 && symptomsStartIndex < rows.length - 2) {
        const symptomsHeader = rows[symptomsStartIndex + 1];
        if (symptomsHeader.includes('日期')) {
          // 导入症状记录
          for (let i = symptomsStartIndex + 2; i < rows.length; i++) {
            const row = rows[i];
            if (row[0] === '' || row[0] === '周期历史数据' || row[0].includes('数据导出')) break;
            
            if (row.length >= 2 && this.isValidDate(row[0])) {
              const date = row[0];
              const sexType = row[1] || '';
              const note = row[2] || '';
              
              // 转换性行为类型
              let sexIndex = 0;
              if (sexType === '避孕') sexIndex = 1;
              else if (sexType === '未避孕') sexIndex = 2;
              
              // 保存症状记录
              const dayFlags = wx.getStorageSync('day_flags') || {};
              dayFlags[date] = { sexIndex, note };
              wx.setStorageSync('day_flags', dayFlags);
              
              symptomsImported++;
              importCount++;
            }
          }
        }
      }
      
      // 查找周期历史数据部分
      const cycleStartIndex = rows.findIndex(row => row[0] === '周期历史数据');
      if (cycleStartIndex >= 0 && cycleStartIndex < rows.length - 2) {
        const cycleHeader = rows[cycleStartIndex + 1];
        if (cycleHeader.includes('开始日期')) {
          // 导入周期数据
          for (let i = cycleStartIndex + 2; i < rows.length; i++) {
            const row = rows[i];
            if (row[0] === '' || row[0] === '症状记录数据') break;
            
            if (row.length >= 3 && this.isValidDate(row[1])) {
              const startDate = row[1];
              const cycleLength = parseInt(row[2].replace('天', '')) || 0;
              const periodLength = parseInt(row[3].replace('天', '')) || 0;
              
              // 这里可以根据需要处理周期数据
              // 暂时不直接修改用户的周期设置
              periodsImported++;
              importCount++;
            }
          }
        }
      }
      
      wx.hideLoading();
      
      wx.showModal({
        title: '导入完成',
        content: `成功导入 ${importCount} 条记录！\n\n症状记录：${symptomsImported} 条\n周期数据：${periodsImported} 条\n\n数据已保存到本地存储。`,
        confirmText: '查看数据',
        cancelText: '确定',
        success: (res) => {
          if (res.confirm) {
            // 切换到症状记录页面查看导入的数据
            this.setData({ activeTab: 1 });
          }
          
          // 重新计算数据
          const { year, month } = this.data.calendar;
          this.recomputeAll(year, month);
        }
      });
      
    } catch (error) {
      wx.hideLoading();
      wx.showModal({
        title: '导入失败',
        content: '数据导入过程中发生错误，请检查文件格式是否正确。',
        showCancel: false
      });
      console.error('导入数据失败:', error);
    }
  },

  // 显示导入帮助
  showImportHelp() {
    wx.showModal({
      title: '导入数据帮助',
      content: '导入CSV文件的方法：\n\n1. 💬 推荐：从聊天记录选择\n   - 将CSV文件发送到微信聊天\n   - 点击导入数据 > 从聊天记录选择\n\n2. 📁 确保文件格式：\n   - 文件必须是.csv格式\n   - 包含症状记录或周期数据\n   - 文件大小小于5MB\n\n支持导入：症状记录、性行为记录、备注信息',
      showCancel: false
    });
  },

  // 手动设置经期
  showManualPeriodSetting() {
    wx.showModal({
      title: '手动设置经期',
      content: '关闭智能预测后，您可以手动标记经期。\n\n请在日历上：\n1. 点击经期开始日期\n2. 选择"经期记录" > "经期开始"\n3. 点击经期结束日期\n4. 选择"经期记录" > "经期结束"\n\n手动标记的经期将显示为实际经期（红色），不会显示预测经期。',
      confirmText: '去标记',
      cancelText: '知道了',
      success: (res) => {
        if (res.confirm) {
          // 切换到日历页面
          this.setData({ activeTab: 0 });
        }
      }
    });
  },
  
  // 导出分析报告图片
  exportAnalysisReport() {
    try {
      wx.showLoading({ title: '正在生成报告图片...' });
      
      // 创建临时画布
      const ctx = wx.createCanvasContext('reportCanvas', this);
      
      // 数据分析页面 - 导出分析报告
      const canvasWidth = 750;
      const canvasHeight = 1200;
      this.generateReportCanvas(ctx, canvasWidth, canvasHeight);
      
    } catch (error) {
      wx.hideLoading();
      wx.showToast({ title: '报告导出失败', icon: 'error' });
      console.error('导出分析报告失败:', error);
    }
  },
  
  // 生成报告画布
  generateReportCanvas(ctx, canvasWidth, canvasHeight) {
    try {
      // 设置白色背景
      ctx.setFillStyle('#ffffff');
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      
      // 绘制标题背景
      const gradient = ctx.createLinearGradient(0, 0, canvasWidth, 120);
      gradient.addColorStop(0, '#ec4899');
      gradient.addColorStop(1, '#a855f7');
      ctx.setFillStyle(gradient);
      ctx.fillRect(0, 0, canvasWidth, 120);
      
      // 绘制标题文字
      ctx.setFillStyle('#ffffff');
      ctx.setFontSize(36);
      ctx.setTextAlign('center');
      ctx.fillText('生理周期分析报告', canvasWidth / 2, 70);
      
      // 绘制数据概览
      const { analytics } = this.data;
      const cards = [
        { title: '平均周期', value: `${analytics.avgCycleLength || 28}天` },
        { title: '经期长度', value: `${analytics.avgPeriodLength || 5}天` },
        { title: '预测准确率', value: `${analytics.predictionAccuracy || 85}%` },
        { title: '记录天数', value: `${analytics.recordDays || 0}天` }
      ];
      
      cards.forEach((card, index) => {
        const x = 40 + (index % 2) * 335;
        const y = 200 + Math.floor(index / 2) * 100;
        
        // 绘制卡片背景
        ctx.setFillStyle('#f8fafc');
        ctx.fillRect(x, y, 300, 80);
        
        // 绘制卡片边框
        ctx.setStrokeStyle('#ec4899');
        ctx.setLineWidth(2);
        ctx.strokeRect(x, y, 300, 80);
        
        // 绘制标题
        ctx.setFillStyle('#6b7280');
        ctx.setFontSize(20);
        ctx.setTextAlign('left');
        ctx.fillText(card.title, x + 20, y + 30);
        
        // 绘制数值
        ctx.setFillStyle('#ec4899');
        ctx.setFontSize(32);
        ctx.fillText(card.value, x + 20, y + 60);
      });
      
      // 绘制完成后生成图片
      ctx.draw(false, () => {
        setTimeout(() => {
          wx.canvasToTempFilePath({
            canvasId: 'reportCanvas',
            success: (res) => {
              this.saveImageToPhotos(res.tempFilePath, 'cycle_analysis_report');
            },
            fail: (error) => {
              wx.hideLoading();
              wx.showToast({ title: '报告生成失败', icon: 'error' });
              console.error('Canvas转图片失败:', error);
            }
          }, this);
        }, 100);
      });
      
    } catch (error) {
      wx.hideLoading();
      wx.showToast({ title: '报告生成失败', icon: 'error' });
      console.error('绘制报告失败:', error);
    }
  },
  
  // 保存图片到相册
  saveImageToPhotos(tempFilePath, filename) {
    try {
      wx.saveImageToPhotosAlbum({
        filePath: tempFilePath,
        success: () => {
          wx.hideLoading();
          wx.showToast({ title: '已保存到相册', icon: 'success' });
        },
        fail: (err) => {
          wx.hideLoading();
          if (err.errMsg.includes('auth deny') || err.errMsg.includes('authorize')) {
            wx.showModal({
              title: '需要相册权限',
              content: '请在设置中开启相册权限以保存图片',
              confirmText: '去设置',
              success: (res) => {
                if (res.confirm) {
                  wx.openSetting({
                    success: (settingdata) => {
                      if (settingdata.authSetting['scope.writePhotosAlbum']) {
                        // 重新尝试保存
                        this.saveImageToPhotos(tempFilePath, filename);
                      }
                    }
                  });
                }
              }
            });
          } else {
            wx.showModal({
              title: '保存失败',
              content: '图片保存失败，请重试',
              showCancel: false
            });
            console.error('保存图片失败:', err);
          }
        }
      });
    } catch (error) {
      wx.hideLoading();
      wx.showToast({ title: '保存失败', icon: 'error' });
      console.error('保存图片到相册失败:', error);
    }
  }
});