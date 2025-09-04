// calculators/health/menstrual-cycle-manager/index.js
// 经期管理器主页面逻辑

const PeriodDataService = require('./services/period-data-service');
const PredictionEngine = require('./services/prediction-engine');
const CalendarCalculator = require('./services/calendar-calculator');
const IntimacyDataService = require('./services/intimacy-data-service');
const cycleConfig = require('./config/cycle-config');
const uiConfig = require('./config/ui-config');
const DataExportImportUtils = require('../../../utils/data-export-import-utils');

Page({
  data: {
    // TabBar 状态
    currentTab: 'calendar', // 'calendar' | 'visualization' | 'settings'

    // 设置页面数据
    settingsData: {
      totalRecords: 0,
      totalDays: 0,
      lastBackupTime: null
    },
    
    // 可视化数据
    visualizationData: {
      activeTab: 0, // 0: 周期趋势, 1: 预测准确性, 2: 智能预测, 3: 爱爱记录
      tabList: [
        { id: 0, name: '周期趋势', icon: '📈' },
        { id: 1, name: '预测准确性', icon: '🎯' },
        { id: 2, name: '智能预测', icon: '🔮' },
        { id: 3, name: '爱爱记录', icon: '🔥' }
      ],
      timeRangeType: '', // 'start' | 'end' - 记录当前选择的是开始时间还是结束时间
      timeRange: {
        startYear: new Date().getFullYear() - 1, // 从去年开始
        startMonth: 1,  // 1月开始
        endYear: new Date().getFullYear() + 1,   // 到明年结束
        endMonth: 12    // 12月结束
      },
      cycleTrendData: {
        dataPoints: []
      },
      predictionAccuracyData: {
        dataPoints: []
      },
      predictionData: {
        nextPeriod: null,
        nextOvulation: null,
        fertileWindow: null,
        timeToNext: {}
      },
      statisticsData: {
        averageCycle: 0,
        cycleLength: 0,
        predictionAccuracy: 0,
        recordDays: 0
      },

      // 爱爱记录统计数据
      intimacyStats: {
        totalRecords: 0,
        totalDays: 0,
        averageFrequency: 0,
        contraceptionStats: {},
        recentRecord: null
      }
    },
    
    // 当前显示的年月
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    
    // 日历数据
    calendar: {
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      days: []
    },
    
    // 年月选择器状态
    showYearMonthPicker: false,
    yearMonthPickerData: {
      years: [],
      months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      selectedYear: new Date().getFullYear(),
      selectedMonth: new Date().getMonth() + 1
    },
    
    // 数据分析专用年月选择器
    showVisualizationYearMonthPicker: false,
    visualizationYearMonthPickerData: {
      years: [],
      months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      selectedYear: new Date().getFullYear(),
      selectedMonth: new Date().getMonth() + 1
    },
    
    // 经期输入面板状态
    showPeriodInputPanel: false,
    selectedDate: '',
    selectedDateInfo: null,
    canEndPeriod: false,
    
    // 日期选择器状态
    showDatePicker: false,
    datePickerTitle: '',
    datePickerType: '', // 'period-start', 'period-end', 'ovulation'
    currentEditPeriodId: '',
    datePickerMinDate: '',
    datePickerMaxDate: '',
    
    // 周期图例显示控制
    legendVisibility: {
      'menstrual': true,        // 实际经期
      'predicted-period': true, // 预测经期
      'ovulation': true,        // 排卵期
      'fertile': true,          // 易孕期
      'safe-before': true,      // 前安全期
      'safe-after': true        // 后安全期
    },
    
    // 周期配置
    cycleConfig: cycleConfig,
    
    // UI配置
    uiConfig: uiConfig,
    
    // 加载状态
    loading: false,

    // 爱爱记录相关数据
    intimacyData: {
      selectedDate: '',
      dayRecords: [], // 当前选中日期的爱爱记录
      showRecordPanel: false, // 显示记录面板
      showAddPanel: false, // 显示添加面板（下拉展开）
      showEditPanel: false, // 显示编辑面板（弹窗）
      showContraceptionDropdown: false, // 显示避孕方式下拉框
      editingRecord: null, // 正在编辑的记录
      // 避孕措施配置 - 从 cycle-config.js 获取
      contraceptionOptions: cycleConfig.contraception.options,
      newRecord: {
        contraceptionId: 1
      }
    },
    
    // 今日信息
    todayInfo: {
      date: '',
      phase: 'unknown',
      dayOfCycle: 0,
      isToday: false,
      phaseDisplayName: '未知阶段'
    },
    
    // 选中的日期
    selectedDate: '',
    selectedDateInfo: null,
    canEndPeriod: false,
    
    // 扩散机制相关状态
    expansionState: {
      isActive: false,
      currentExpansion: null,
      showIndicator: false,
      showControl: false,
      activeExpansions: []
    }
  },

  /**
   * 页面初始化
   */
  async onLoad(options) {
    try {
      this.setData({ loading: true });
      
      // 初始化服务
      this.periodDataService = new PeriodDataService();
      this.predictionEngine = new PredictionEngine();
      this.calendarCalculator = new CalendarCalculator();
      this.intimacyDataService = new IntimacyDataService();
  
      
      // 初始化年份选择器数据
      this.initYearMonthPickerData();
      
      // 创建示例数据用于测试
      // await this.createSampleData();
      
      // 强制重建日期索引（确保跨月份周期计算正确）
      console.log('页面初始化 - 重建日期索引');
      await this.periodDataService.rebuildDateIndex();
      
      // 更新今日信息
      await this.updateTodayInfo();
      
      // 加载当前月份的日历数据
      await this.loadCalendarData();
      
    } catch (error) {
      console.error('页面初始化失败:', error);
      wx.showToast({
        title: '初始化失败',
        icon: 'error'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 初始化年月选择器数据
   */
  initYearMonthPickerData() {
    const currentYear = new Date().getFullYear();
    const years = [];
    
    // 生成前后5年的年份选项
    for (let i = currentYear - 5; i <= currentYear + 5; i++) {
      years.push(i);
    }
    
    // 尝试从本地存储中读取用户之前选择的时间范围
    let savedTimeRange;
    try {
      savedTimeRange = wx.getStorageSync('visualizationTimeRange');
      if (savedTimeRange) {
        console.log('📅 初始化时从本地存储读取时间范围:', savedTimeRange);
        // 更新数据中的时间范围
        this.setData({
          'visualizationData.timeRange': savedTimeRange
        });
      }
    } catch (error) {
      console.error('❌ 读取保存的时间范围失败:', error);
    }
    
    this.setData({
      'yearMonthPickerData.years': years,
      'visualizationYearMonthPickerData.years': years
    });
  },

  /**
   * 加载日历数据
   */
  async loadCalendarData() {
    try {
      const { currentYear, currentMonth, legendVisibility } = this.data;
      
      // 确保数据服务已初始化
      await this.periodDataService.ensureInitialized();
      await this.intimacyDataService.ensureInitialized();
      
      // 获取扩展日期范围的经期数据（包含前后各2个月，确保周期阶段计算完整）
      const startDate = new Date(currentYear, currentMonth - 3, 1); // 前推2个月
      const endDate = new Date(currentYear, currentMonth + 1, 0);   // 后推1个月
      
      const extendedStart = startDate.toISOString().split('T')[0];
      const extendedEnd = endDate.toISOString().split('T')[0];
      
      console.log(`加载日历数据 - 扩展日期范围: ${extendedStart} 到 ${extendedEnd}`);
      
      const allRelevantRecords = await this.periodDataService.getPeriodRecordsInRange(extendedStart, extendedEnd);
      
      // 获取当前月份的预测数据
      const yearMonth = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
      const predictionData = await this.periodDataService.getMonthPredictionData(yearMonth);
      
      // 获取当前月份的爱爱记录数据
      const intimacyRecords = this.intimacyDataService.getRecordsInRange(extendedStart, extendedEnd);
      
      // 但是只显示当月的记录信息用于调试
      const monthStart = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
      const monthEnd = `${currentYear}-${String(currentMonth).padStart(2, '0')}-31`;
      const monthRecords = allRelevantRecords.filter(record => {
        return (record.startDate >= monthStart && record.startDate <= monthEnd) ||
               (record.endDate >= monthStart && record.endDate <= monthEnd) ||
               (record.startDate < monthStart && record.endDate > monthEnd);
      });
    
      console.log('加载日历数据 - 当月相关记录数量:', monthRecords.length);
      console.log('加载日历数据 - 当月相关记录:', monthRecords);
      console.log('加载日历数据 - 扩展范围总记录数量:', allRelevantRecords.length);
      console.log('加载日历数据 - 扩展范围总记录:', allRelevantRecords);
      console.log('📅 当月预测数据:', predictionData.phaseData.size, '个预测日期');
      
      // 生成日历数据（使用所有相关记录和预测数据，确保周期阶段计算完整）
      const calendarDays = this.calendarCalculator.generateMonthCalendar(
        currentYear, 
        currentMonth, 
        allRelevantRecords,  // 使用扩展范围的记录
        this.periodDataService.dateIndex,
        legendVisibility,
        predictionData,  // 传入预测数据
        intimacyRecords  // 传入爱爱记录数据
      );
      
      // 添加选中状态
      const { selectedDate } = this.data;
      const updatedCalendarDays = calendarDays.map(day => ({
        ...day,
        selected: day.date === selectedDate
      }));
      
      this.setData({
        'calendar.year': currentYear,
        'calendar.month': currentMonth,
        'calendar.days': updatedCalendarDays
      });
      
    } catch (error) {
      console.error('加载日历数据失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      });
    }
  },

  /**
   * 更新今日信息
   */
  async updateTodayInfo() {
    try {
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      
      // 确保数据服务已初始化
      await this.periodDataService.ensureInitialized();
      
      const dateInfo = await this.periodDataService.getDateCycleInfo(todayStr);
      const CyclePhase = require('./models/cycle-phase');
    
      
      const phase = dateInfo ? dateInfo.phase : 'unknown';
      const phaseDisplayName = CyclePhase.getDisplayName(phase, dateInfo ? dateInfo.isPredicted : false);
    
      
      const newTodayInfo = {
        date: todayStr,
        phase: phase,
        dayOfCycle: dateInfo ? dateInfo.dayOfCycle : 0,
        isToday: true,
        phaseDisplayName: phaseDisplayName
      };
      
      console.log('更新今日信息 - 最终数据:', newTodayInfo);
      
      this.setData({
        todayInfo: newTodayInfo
      });
      
    } catch (error) {
      console.error('更新今日信息失败:', error);
    }
  },

  /**
   * 显示年月选择器
   */
  showYearMonthPicker() {
    this.setData({ 
      showYearMonthPicker: true,
      'yearMonthPickerData.selectedYear': this.data.currentYear,
      'yearMonthPickerData.selectedMonth': this.data.currentMonth
    });
  },

  /**
   * 隐藏年月选择器（日历管理专用）
   */
  hideYearMonthPicker() {
    this.setData({ 
      showYearMonthPicker: false
    });
  },

  /**
   * 隐藏数据分析年月选择器
   */
  hideVisualizationYearMonthPicker() {
    console.log('📅 隐藏数据分析年月选择器');
    
    this.setData({
      showVisualizationYearMonthPicker: false,
      'visualizationData.timeRangeType': '' // 清除类型标记
    });
    
    console.log('📅 隐藏后状态 - showVisualizationYearMonthPicker:', this.data.showVisualizationYearMonthPicker);
  },

  /**
   * 确认年月选择（日历管理专用）
   */
  async confirmYearMonth(event) {
    const { year, month } = event.detail;
    
    console.log(`📅 日历管理年月确认: ${year}年${month}月`);
    console.log('📅 当前Tab:', this.data.currentTab);
    
    // 日历管理的年月更新
    this.setData({
      currentYear: year,
      currentMonth: month,
      showYearMonthPicker: false
    });
    
    await this.loadCalendarData();
  },

  /**
   * 确认数据分析年月选择
   */
  async confirmVisualizationYearMonth(event) {
    const { year, month } = event.detail;
    const timeRangeType = this.data.visualizationData?.timeRangeType;
    
    console.log(`📅 数据分析时间确认: ${timeRangeType} -> ${year}年${month}月`);
    console.log('📅 当前Tab:', this.data.currentTab);
    console.log('📅 确认前状态 - showVisualizationYearMonthPicker:', this.data.showVisualizationYearMonthPicker);
    
    // 隐藏选择器
    this.setData({
      showVisualizationYearMonthPicker: false,
      'visualizationData.timeRangeType': '' // 清除类型标记
    });
    
    console.log('📅 确认后状态 - showVisualizationYearMonthPicker:', this.data.showVisualizationYearMonthPicker);
    
    // 确保当前仍在可视化面板，避免跳转问题
    if (this.data.currentTab !== 'visualization') {
      console.log('📅 警告: 当前不在可视化面板，不更新时间范围');
      return;
    }
    
    // 更新时间范围
    if (timeRangeType) {
      console.log('📅 开始更新时间范围...');
      this.updateTimeRange(timeRangeType, year, month);
    }
  },

  /**
   * 上一月
   */
  async prevMonth() {
    let { currentYear, currentMonth } = this.data;
    
    currentMonth -= 1;
    if (currentMonth < 1) {
      currentMonth = 12;
      currentYear -= 1;
    }
    
    this.setData({ currentYear, currentMonth });
    await this.loadCalendarData();
  },

  /**
   * 下一月
   */
  async nextMonth() {
    let { currentYear, currentMonth } = this.data;
    
    currentMonth += 1;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear += 1;
    }
    
    this.setData({ currentYear, currentMonth });
    await this.loadCalendarData();
  },

  /**
   * 日期点击事件
   */
  async onDayTap(event) {
    const { date } = event.detail || event.currentTarget.dataset;
    
    if (!date) return;
    
    try {
      // 更新选中状态
      this.setData({ selectedDate: date });
      
      // 重新渲染日历以显示选中状态
      await this.loadCalendarData();
      
      // 更新选中日期信息
      await this.updateSelectedDateInfo();
      
      // 加载该日期的爱爱记录
      await this.loadIntimacyRecords(date);
      
    } catch (error) {
      console.error('获取日期信息失败:', error);
      wx.showToast({
        title: '获取信息失败',
        icon: 'error'
      });
    }
  },

  /**
   * 隐藏经期输入面板
   */
  hidePeriodInputPanel() {
    this.setData({ 
      showPeriodInputPanel: false,
      selectedDate: '',
      selectedDateInfo: null
    });
  },

  /**
   * 经期开始按钮点击
   */
  async onPeriodStart(event) {
    const { date } = event.currentTarget.dataset;
    
    // 检查是否为未来日期
    const DateUtils = require('./utils/date-utils');
    if (DateUtils.isFuture(date)) {
      wx.showToast({
        title: '不能设置未来日期的经期',
        icon: 'error'
      });
      return;
    }
    
    try {
      const record = await this.periodDataService.startPeriod(date);
      wx.showToast({
        title: '经期开始记录成功',
        icon: 'success'
      });
      
      // 启动扩散管理（如果启用）
      if (record && !record.endDate) {
        await this.startExpansionManagement(record.id);
      }
      
      // 更新今日信息
      await this.updateTodayInfo();
      
      // 重新加载日历数据
      await this.loadCalendarData();
      
      // 更新选中日期信息
      await this.updateSelectedDateInfo();
      
    } catch (error) {
      console.error('经期记录失败:', error);
      wx.showToast({
        title: '记录失败',
        icon: 'error'
      });
    }
  },

  /**
   * 经期结束按钮点击
   */
  async onPeriodEnd(event) {
    const { date } = event.currentTarget.dataset;
    
    // 检查是否为未来日期
    const DateUtils = require('./utils/date-utils');
    if (DateUtils.isFuture(date)) {
      wx.showToast({
        title: '不能设置未来日期的经期',
        icon: 'error'
      });
      return;
    }
    
    try {
      const result = await this.periodDataService.endPeriod(date);
      wx.showToast({
        title: '经期结束记录成功',
        icon: 'success'
      });
      
      // 停止相关的扩散管理
      if (result && result.periodId) {
        await this.stopExpansionManagement(result.periodId, 'period_ended');
      }
      
      // 更新今日信息
      await this.updateTodayInfo();
      
      // 重新加载日历数据
      await this.loadCalendarData();
      
      // 更新选中日期信息
      await this.updateSelectedDateInfo();
      
    } catch (error) {
      console.error('经期记录失败:', error);
      wx.showToast({
        title: '记录失败',
        icon: 'error'
      });
    }
  },

  /**
   * 设置排卵日按钮点击
   */
  async onSetOvulation(event) {
    const { date } = event.currentTarget.dataset;
    
    try {
      // 检查排卵日功能是否开启
      const { cycleConfig } = this.data;
      if (!cycleConfig.parameters.ovulationFeatures.enabled || !cycleConfig.parameters.ovulationFeatures.allowManualInput) {
        wx.showToast({
          title: '排卵日功能已关闭',
          icon: 'none'
        });
        return;
      }
      
      // 检查该日期是否在经期内
      const dateInfo = await this.periodDataService.getDateCycleInfo(date);
      if (dateInfo && (dateInfo.phase === 'menstrual' || dateInfo.phase === 'predicted-period')) {
        wx.showToast({
          title: '经期内不能设置排卵日',
          icon: 'none'
        });
        return;
      }
      
      // 查找包含该日期的周期记录
      await this.periodDataService.setOvulationDate(date);
      
      wx.showToast({
        title: '排卵日设置成功',
        icon: 'success'
      });
      
      // 更新今日信息
      await this.updateTodayInfo();
      
      // 重新加载日历数据
      await this.loadCalendarData();
      
      // 更新选中日期信息
      await this.updateSelectedDateInfo();
      
    } catch (error) {
      console.error('设置排卵日失败:', error);
      wx.showToast({
        title: error.message || '设置失败',
        icon: 'error'
      });
    }
  },

  /**
   * 更新选中日期信息
   */
  async updateSelectedDateInfo() {
    const { selectedDate } = this.data;
    if (!selectedDate) return;
    
    try {
      const dateInfo = await this.periodDataService.getDateCycleInfo(selectedDate);
      const ongoingPeriod = this.periodDataService.findOngoingPeriod(selectedDate);
      
      // 判断是否为经期开始/结束
      let isPeriodStart = false;
      let isPeriodEnd = false;
      
      if (dateInfo && dateInfo.periodId) {
        const record = this.periodDataService.periodRecords.get(dateInfo.periodId);
        if (record) {
          isPeriodStart = (selectedDate === record.startDate);
          isPeriodEnd = (selectedDate === record.endDate);
        }
      }
      
      // 检查是否为未来日期
      const DateUtils = require('./utils/date-utils');
      const isFutureDate = DateUtils.isFuture(selectedDate);
      
      // 检查经期结束按钮的可用性
      const canEndPeriod = this.checkCanEndPeriod(selectedDate, ongoingPeriod);
      
      // 扩展dateInfo
      const extendedDateInfo = {
        ...dateInfo,
        isPeriodStart: isPeriodStart,
        isPeriodEnd: isPeriodEnd,
        canEndPeriod: canEndPeriod,
        isFutureDate: isFutureDate
      };
      
      this.setData({
        selectedDateInfo: extendedDateInfo
      });
      console.log('更新选中日期信息 - 选中日期信息:', extendedDateInfo);
      
      // 调试：如果日期信息为空，检查原因
      if (!dateInfo) {
        console.log('调试 - 日期信息为空，检查原因:', selectedDate);
        
        // 检查所有经期记录
        const allRecords = this.periodDataService.getAllRecords();
        console.log('调试 - 所有经期记录数量:', allRecords.length);
        
        // 显示每个记录的详细信息
        allRecords.forEach((record, index) => {
          console.log(`调试 - 记录 ${index + 1}:`, {
            id: record.id,
            startDate: record.startDate,
            endDate: record.endDate,
            duration: record.duration,
            isManualInput: record.isManualInput,
            ovulationDate: record.ovulationDate
          });
          
          // 检查这个日期是否应该在这个经期内
          if (record.startDate && record.endDate) {
            const startDate = new Date(record.startDate);
            const endDate = new Date(record.endDate);
            const checkDate = new Date(selectedDate);
            
            if (checkDate >= startDate && checkDate <= endDate) {
              console.log(`调试 - 日期 ${selectedDate} 应该在经期记录 ${record.id} 内 (${record.startDate} 到 ${record.endDate})`);
              
              // 检查日期索引中是否存在
              const indexInfo = this.periodDataService.dateIndex.getDateInfo(selectedDate);
              console.log(`调试 - 日期索引中的信息:`, indexInfo);
            }
          }
        });
        
        // 检查日期索引的完整性
        console.log('调试 - 检查日期索引完整性');
        const dateIndex = this.periodDataService.dateIndex;
        console.log('调试 - 日期索引总条目数:', dateIndex.index.size);
        
        // 检查附近日期是否存在
        const checkDates = [
          '2025-07-06',
          '2025-07-07', 
          '2025-07-08',
          '2025-07-09',
          '2025-07-10'
        ];
        
        checkDates.forEach(date => {
          const info = dateIndex.getDateInfo(date);
          console.log(`调试 - 日期 ${date} 的索引信息:`, info);
        });
      }
      
    } catch (error) {
      console.error('更新选中日期信息失败:', error);
    }
  },

  /**
   * 检查是否可以设置经期结束
   * @param {string} selectedDate 选中日期
   * @param {Object} ongoingPeriod 正在进行的经期记录
   * @returns {boolean} 是否可以结束经期
   */
  checkCanEndPeriod(selectedDate, ongoingPeriod) {
    if (!ongoingPeriod) {
      return false; // 没有正在进行的经期
    }
    
    const cycleConfig = require('./config/cycle-config');
    const maxDuration = cycleConfig.parameters.menstrualDuration.max;
    
    // 计算从经期开始到选中日期的天数
    const startDate = new Date(ongoingPeriod.startDate);
    const checkDate = new Date(selectedDate);
    const daysDiff = Math.floor((checkDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    
    console.log(`检查经期结束按钮可用性:`, {
      经期开始: ongoingPeriod.startDate,
      选中日期: selectedDate,
      已持续天数: daysDiff,
      最大允许天数: maxDuration,
      是否可结束: daysDiff <= maxDuration && daysDiff >= 1
    });
    
    // 经期结束日期必须在开始日期之后，且不超过最大持续天数
    return daysDiff >= 1 && daysDiff <= maxDuration;
  },

  /**
   * 修改经期开始按钮点击
   */
  onEditPeriodStart(event) {
    const { periodId } = event.currentTarget.dataset;
    
    const record = this.periodDataService.periodRecords.get(periodId);
    if (!record) {
      wx.showToast({
        title: '经期记录不存在',
        icon: 'error'
      });
      return;
    }
    
    // 计算日期范围限制
    const maxDaysBeforeEnd = cycleConfig.parameters.menstrualDuration.max;
    const minDate = record.endDate ? 
      this.addDays(record.endDate, -maxDaysBeforeEnd + 1) : // 从结束日期往前推最大天数
      this.addDays(record.startDate, -30); // 如果没有结束日期，允许前后30天调整
    const maxDate = record.endDate || this.addDays(record.startDate, 30);
    
    this.setData({
      showDatePicker: true,
      datePickerTitle: '修改经期开始日期',
      datePickerType: 'period-start',
      currentEditPeriodId: periodId,
      selectedDate: record.startDate,
      datePickerMinDate: minDate,
      datePickerMaxDate: maxDate
    });
  },

  /**
   * 修改经期结束按钮点击
   */
  onEditPeriodEnd(event) {
    const { periodId } = event.currentTarget.dataset;
    
    const record = this.periodDataService.periodRecords.get(periodId);
    if (!record) {
      wx.showToast({
        title: '经期记录不存在',
        icon: 'error'
      });
      return;
    }
    
    // 计算日期范围限制：经期结束必须在开始日期之后，且不超过最大经期长度
    const minDuration = cycleConfig.parameters.menstrualDuration.min;
    const maxDuration = cycleConfig.parameters.menstrualDuration.max;
    const minDate = this.addDays(record.startDate, minDuration - 1); // 最短经期长度
    const maxDate = this.addDays(record.startDate, maxDuration - 1);  // 最长经期长度
    

    this.setData({
      showDatePicker: true,
      datePickerTitle: '修改经期结束日期',
      datePickerType: 'period-end',
      currentEditPeriodId: periodId,
      selectedDate: record.endDate || record.startDate,
      datePickerMinDate: minDate,
      datePickerMaxDate: maxDate
    });
  },

  /**
   * 修改排卵日按钮点击
   */
  onEditOvulation(event) {
    const { periodId } = event.currentTarget.dataset;
    
    const record = this.periodDataService.periodRecords.get(periodId);
    if (!record) {
      wx.showToast({
        title: '经期记录不存在',
        icon: 'error'
      });
      return;
    }
    
    // 排卵日不能在经期内，应该在经期结束后到下次经期开始前
    const minDate = this.addDays(record.endDate || record.startDate, 1); // 经期结束后第一天
    const maxDate = this.addDays(record.startDate, 35); // 下个周期开始前（35天周期）
    
    this.setData({
      showDatePicker: true,
      datePickerTitle: '修改排卵日',
      datePickerType: 'ovulation',
      currentEditPeriodId: periodId,
      selectedDate: record.ovulationDate || record.startDate,
      datePickerMinDate: minDate,
      datePickerMaxDate: maxDate
    });
  },

  /**
   * 日期选择器确认
   */
  async onDatePickerConfirm(event) {
    const { date } = event.detail;
    const { datePickerType, currentEditPeriodId } = this.data;
    
    try {
      switch (datePickerType) {
        case 'period-start':
          await this.periodDataService.editPeriodStart(currentEditPeriodId, date);
          wx.showToast({
            title: '经期开始已修改',
            icon: 'success'
          });
          break;
          
        case 'period-end':
          await this.periodDataService.editPeriodEnd(currentEditPeriodId, date);
          wx.showToast({
            title: '经期结束已修改',
            icon: 'success'
          });
          break;
          
        case 'ovulation':
          await this.periodDataService.editOvulationDate(currentEditPeriodId, date);
          wx.showToast({
            title: '排卵日已修改',
            icon: 'success'
          });
          break;
          
        default:
          console.warn('未知的日期选择器类型:', datePickerType);
          return;
      }
      
      // 重新加载数据
      await this.updateTodayInfo();
      await this.loadCalendarData();
      await this.updateSelectedDateInfo();
      
    } catch (error) {
      console.error('修改日期失败:', error);
      wx.showToast({
        title: error.message || '修改失败',
        icon: 'error'
      });
    }
  },

  /**
   * 日期选择器取消
   */
  onDatePickerCancel() {
    this.setData({
      showDatePicker: false,
      datePickerType: '',
      currentEditPeriodId: '',
      datePickerMinDate: '',
      datePickerMaxDate: ''
    });
  },

  /**
   * 辅助函数：日期加减天数
   */
  addDays(dateStr, days) {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
  },

  /**
   * 切换图例显示状态
   */
  onLegendTap(event) {
    const { type } = event.currentTarget.dataset;
    const key = `legendVisibility.${type}`;
    const currentValue = this.data.legendVisibility[type];
    
    this.setData({
      [key]: !currentValue
    });
    
    // 重新渲染日历以反映图例变化
    this.loadCalendarData();
  },

  /**
   * 创建示例数据用于测试
   */
  async createSampleData() {
    try {
      // 确保数据服务已初始化
      await this.periodDataService.ensureInitialized();
      
      // 检查是否已有数据
      const existingRecords = this.periodDataService.getAllRecords();
      if (existingRecords.length > 0) {
        console.log('已存在经期数据，清除旧数据重新创建示例数据');
        // 清除旧数据
        this.periodDataService.periodRecords.clear();
        this.periodDataService.dateIndex.clear();
        await this.periodDataService.savePeriodRecords();
        await this.periodDataService.saveDateIndex();
      }
      
      // 创建示例经期数据
      const today = new Date();
      const thisMonth = today.getMonth() + 1;
      const thisYear = today.getFullYear();
      
      console.log('开始创建示例数据...');
      
      // 示例1：本月初的经期（手动输入）
      const period1StartDate = `${thisYear}-${String(thisMonth).padStart(2, '0')}-05`;
      const period1EndDate = `${thisYear}-${String(thisMonth).padStart(2, '0')}-09`;
      
      console.log('创建示例经期1:', period1StartDate, '到', period1EndDate);
      const record1 = await this.periodDataService.createPeriodRecord(period1StartDate, period1EndDate, true);
      
      // 为经期1设置排卵日（经期结束后约5天）
      const ovulation1Date = `${thisYear}-${String(thisMonth).padStart(2, '0')}-19`;
      console.log('设置示例排卵日1:', ovulation1Date);
      await this.periodDataService.setOvulationDate(ovulation1Date);
      
      // 示例2：上个月的经期（手动输入）
      let prevMonth = thisMonth - 1;
      let prevYear = thisYear;
      if (prevMonth < 1) {
        prevMonth = 12;
        prevYear = thisYear - 1;
      }
      
      const period2StartDate = `${prevYear}-${String(prevMonth).padStart(2, '0')}-08`;
      const period2EndDate = `${prevYear}-${String(prevMonth).padStart(2, '0')}-12`;
      
      console.log('创建示例经期2:', period2StartDate, '到', period2EndDate);
      const record2 = await this.periodDataService.createPeriodRecord(period2StartDate, period2EndDate, true);
      
      // 为经期2设置排卵日（经期结束后约5天）
      const ovulation2Date = `${prevYear}-${String(prevMonth).padStart(2, '0')}-22`;
      console.log('设置示例排卵日2:', ovulation2Date);
      await this.periodDataService.setOvulationDate(ovulation2Date);
      
      console.log('示例数据创建完成，当前记录数:', this.periodDataService.getAllRecords().length);
      
      // 打印所有记录的详细信息
      const allRecords = this.periodDataService.getAllRecords();
      allRecords.forEach(record => {
        console.log('记录详情:', {
          id: record.id,
          startDate: record.startDate,
          endDate: record.endDate,
          ovulationDate: record.ovulationDate,
          isOvulationManual: record.isOvulationManual,
          cycleLength: record.cycleLength
        });
      });
      
      // 立即更新今日信息以反映新数据
      await this.updateTodayInfo();
      
    } catch (error) {
      console.error('创建示例数据失败:', error);
    }
  },

  /**
   * 页面显示时刷新数据
   */
  async onShow() {
    console.log('页面显示 - onShow触发');
    // 如果今天日期发生变化，更新今日信息
    await this.updateTodayInfo();
    console.log('页面显示 - 今日信息更新完成');
    
    // 检查和更新扩散状态
    await this.checkExpansionStatus();
  },

  // ================ 扩散管理相关方法 ================

  /**
   * 检查扩散状态
   */
  async checkExpansionStatus() {
    try {
      // 获取所有活跃的扩散状态
      const activeExpansions = [];
      const allRecords = this.periodDataService.getAllRecords();
      
      for (const record of allRecords) {
        if (!record.endDate && record.isManualInput) {
          // 这是一个未结束的手动输入经期，检查是否需要扩散
          // 暂时不处理扩展功能
        }
      }
      
      // 更新扩散状态
      this.setData({
        'expansionState.activeExpansions': activeExpansions,
        'expansionState.isActive': activeExpansions.length > 0,
        'expansionState.showIndicator': activeExpansions.length > 0
      });
      
      console.log('扩散状态检查完成，活跃扩散数:', activeExpansions.length);
      
    } catch (error) {
      console.error('检查扩散状态失败:', error);
    }
  },

  /**
   * 开始扩散管理
   */
  async startExpansionManagement(periodId) {
    try {
      const record = this.periodDataService.periodRecords.get(periodId);
      if (!record) {
        console.error('找不到经期记录:', periodId);
        return;
      }
      
      const historicalData = Array.from(this.periodDataService.periodRecords.values())
        .filter(r => r.id !== periodId && r.endDate); // 排除当前记录和未结束的记录
      
      // 暂时不处理扩展功能
      console.log('扩散管理功能暂未实现');
      
      // 更新UI状态
      this.setData({
        'expansionState.currentExpansion': {
          periodId: periodId,
          strategy: { name: 'default' },
          plan: null,
          riskAssessment: null
        },
        'expansionState.showIndicator': true
      });
      
      // 刷新日历数据
      await this.loadCalendarData();
      
    } catch (error) {
      console.error('开始扩散管理出错:', error);
      wx.showToast({
        title: '扩散管理出错',
        icon: 'error'
      });
    }
  },

  /**
   * 停止扩散管理
   */
  async stopExpansionManagement(periodId, reason = 'user_requested') {
    try {
      // 暂时不处理扩展功能
      const result = { success: true, stopReport: 'stopped' };
      
      if (result.success) {
        console.log('扩散管理已停止:', result.stopReport);
        
        // 更新UI状态
        const currentExpansions = this.data.expansionState.activeExpansions.filter(
          exp => exp.periodId !== periodId
        );
        
        this.setData({
          'expansionState.activeExpansions': currentExpansions,
          'expansionState.isActive': currentExpansions.length > 0,
          'expansionState.showIndicator': currentExpansions.length > 0,
          'expansionState.currentExpansion': null
        });
        
        // 刷新日历数据
        await this.loadCalendarData();
        
        wx.showToast({
          title: '扩散管理已停止',
          icon: 'success'
        });
        
      } else {
        console.error('停止扩散管理失败:', result.error);
        wx.showToast({
          title: '停止扩散失败',
          icon: 'error'
        });
      }
      
    } catch (error) {
      console.error('停止扩散管理出错:', error);
      wx.showToast({
        title: '停止扩散出错',
        icon: 'error'
      });
    }
  },

  /**
   * 切换扩散控制面板显示
   */
  toggleExpansionControl() {
    this.setData({
      'expansionState.showControl': !this.data.expansionState.showControl
    });
  },

  /**
   * 处理扩散指示器点击
   */
  onExpansionIndicatorTap(e) {
    const { action } = e.detail;
    
    switch (action) {
      case 'show_control':
        this.toggleExpansionControl();
        break;
      case 'quick_stop':
        if (this.data.expansionState.currentExpansion) {
          this.stopExpansionManagement(this.data.expansionState.currentExpansion.periodId, 'quick_stop');
        }
        break;
      default:
        console.log('未知的扩散指示器操作:', action);
    }
  },

  /**
   * 处理扩散控制面板操作
   */
  onExpansionControlAction(e) {
    const { action, periodId, options } = e.detail;
    
    switch (action) {
      case 'stop_expansion':
        this.stopExpansionManagement(periodId, 'control_panel');
        break;
      case 'adjust_parameters':
        // 这里可以实现参数调整逻辑
        console.log('调整扩散参数:', options);
        break;
      case 'close_control':
        this.setData({
          'expansionState.showControl': false
        });
        break;
      default:
        console.log('未知的扩散控制操作:', action);
    }
  },

  // ==================== TabBar 切换 ====================

  /**
   * 切换TabBar
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    
    if (tab === this.data.currentTab) {
      return; // 已经是当前tab，无需切换
    }

    console.log(`🔄 切换Tab: ${this.data.currentTab} -> ${tab}`);

    this.setData({
      currentTab: tab
    });

    // 如果切换到可视化页面，延迟初始化数据并绘制图表
    if (tab === 'visualization') {
      setTimeout(() => {
        this.initializeVisualizationData().then(() => {
          // 初始化完成后，绘制两个趋势图表
          const dataPoints = this.data.visualizationData.cycleTrendData.dataPoints;
          if (dataPoints && dataPoints.length > 0) {
            // 绘制周期长度趋势图
            setTimeout(() => this.drawCycleTrendChart(dataPoints), 200);
            // 绘制经期长度趋势图
            setTimeout(() => this.drawPeriodTrendChart(dataPoints), 300);
          } else {
            console.log('⚠️ 没有可用的趋势数据点');
          }
          
          // 如果需要绘制预测准确性图表
          const activeTab = this.data.visualizationData.activeTab;
          if (activeTab === 1) {
            const accuracyDataPoints = this.data.visualizationData.predictionAccuracyData.dataPoints;
            if (accuracyDataPoints && accuracyDataPoints.length > 0) {
              setTimeout(() => this.drawPredictionAccuracyChart(accuracyDataPoints), 400);
            }
          }
        });
      }, 100);
    } else if (tab === 'settings') {
      // 如果切换到设置页面，初始化设置数据
      this.initializeSettingsData();
    }
  },

  /**
   * 初始化可视化数据
   */
  async initializeVisualizationData() {
    try {
      console.log('📊 开始初始化可视化数据...');
      
      // 加载所有可视化数据
      await Promise.all([
        this.loadVisualizationCycleTrendData(),
        this.loadVisualizationPredictionAccuracyData(),
        this.loadVisualizationPredictionData(),
        this.loadVisualizationStatisticsData()
      ]);

      console.log('📊 可视化数据初始化完成');
      
    } catch (error) {
      console.error('❌ 初始化可视化数据失败:', error);
    }
  },

  /**
   * 加载周期趋势数据
   */
  async loadVisualizationCycleTrendData() {
    try {
      const allRecords = Array.from(this.periodDataService.periodRecords.values())
        .filter(record => record.isManualInput && record.startDate)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

      console.log('📈 周期趋势计算 - 所有记录:', allRecords.map(r => ({
        startDate: r.startDate,
        endDate: r.endDate,
        isCompleted: !!r.endDate
      })));

      const dataPoints = [];
      
      const timeRange = this.data.visualizationData.timeRange;
      const startLimit = new Date(timeRange.startYear, timeRange.startMonth - 1, 1);
      const endLimit = new Date(timeRange.endYear, timeRange.endMonth, 0);
      
      // 首先计算所有记录的周期长度，不考虑时间范围限制
      const allCycleLengths = [];
      for (let i = 0; i < allRecords.length - 1; i++) {
        const current = allRecords[i];
        const next = allRecords[i + 1];
        
        const currentStart = new Date(current.startDate);
        const nextStart = new Date(next.startDate);
        
        // 计算周期长度
        const cycleLength = Math.round((nextStart - currentStart) / (1000 * 60 * 60 * 24));
        allCycleLengths.push(cycleLength);
        
        console.log(`📈 计算周期趋势: ${current.startDate} -> ${next.startDate} = ${cycleLength}天`);
      }
      
      // 现在根据时间范围过滤数据点
      for (let i = 0; i < allRecords.length - 1; i++) {
        const current = allRecords[i];
        const next = allRecords[i + 1];
        
        const currentStart = new Date(current.startDate);
        const nextStart = new Date(next.startDate);
        const cycleLength = allCycleLengths[i]; // 使用预先计算的周期长度
        
        console.log(`📈 时间范围检查: ${current.startDate} 是否在 ${startLimit.toISOString().split('T')[0]} 到 ${endLimit.toISOString().split('T')[0]} 之间`);
        
        if (currentStart >= startLimit && currentStart <= endLimit) {
          const periodLength = current.endDate ? 
            Math.round((new Date(current.endDate) - currentStart) / (1000 * 60 * 60 * 24)) + 1 :
            Math.round((new Date() - currentStart) / (1000 * 60 * 60 * 24)) + 1; // 进行中记录的估算长度
            
          dataPoints.push({
            date: current.startDate,
            cycleLength: cycleLength,
            periodLength: periodLength,
            yearMonth: `${currentStart.getFullYear()}-${String(currentStart.getMonth() + 1).padStart(2, '0')}`
          });
        }
      }
      
      // 处理最后一个记录（使用历史平均周期长度或默认值）
      if (allRecords.length > 0) {
        const lastRecord = allRecords[allRecords.length - 1];
        const lastStart = new Date(lastRecord.startDate);
        
        console.log(`📈 处理最后一个记录: ${lastRecord.startDate}`);
        
        if (lastStart >= startLimit && lastStart <= endLimit) {
          // 计算历史平均周期长度
          let avgCycleLength = 28; // 默认值
          
          // 使用所有周期长度计算平均值，而不仅仅是过滤后的数据点
          if (allCycleLengths.length > 0) {
            // 打印每个周期长度，用于调试
            console.log(`📈 周期长度列表: ${JSON.stringify(allCycleLengths)}`);
            
            // 计算平均值
            avgCycleLength = Math.round(allCycleLengths.reduce((sum, length) => sum + length, 0) / allCycleLengths.length);
            
            console.log(`📈 计算平均周期长度: 总和=${allCycleLengths.reduce((sum, length) => sum + length, 0)}, 数量=${allCycleLengths.length}, 平均=${avgCycleLength}天`);
          } else {
            console.log(`📈 没有有效的周期长度数据，使用默认值: ${avgCycleLength}天`);
          }
          
          const periodLength = lastRecord.endDate ? 
            Math.round((new Date(lastRecord.endDate) - lastStart) / (1000 * 60 * 60 * 24)) + 1 :
            Math.round((new Date() - lastStart) / (1000 * 60 * 60 * 24)) + 1;
            
          console.log(`📈 最后记录使用平均周期长度: ${avgCycleLength}天`);
          
          dataPoints.push({
            date: lastRecord.startDate,
            cycleLength: avgCycleLength,
            periodLength: periodLength,
            yearMonth: `${lastStart.getFullYear()}-${String(lastStart.getMonth() + 1).padStart(2, '0')}`,
            isEstimated: true // 标记为估算值
          });
        }
      }

      // 计算统计数据
      let minCycle = 0, maxCycle = 0, variance = 0;
      let minPeriod = 0, maxPeriod = 0;
      
      if (dataPoints.length > 0) {
        const cycleLengths = dataPoints.map(point => point.cycleLength);
        const periodLengths = dataPoints.map(point => point.periodLength);
        
        minCycle = Math.min(...cycleLengths);
        maxCycle = Math.max(...cycleLengths);
        variance = maxCycle - minCycle;
        
        minPeriod = Math.min(...periodLengths);
        maxPeriod = Math.max(...periodLengths);
        
        console.log(`📊 周期统计: 最短${minCycle}天, 最长${maxCycle}天, 波动${variance}天`);
        console.log(`📊 经期统计: 最短${minPeriod}天, 最长${maxPeriod}天`);
      } else {
        // 如果没有足够数据点，设置默认值
        minCycle = maxCycle = variance = 0;
        minPeriod = maxPeriod = 0;
      }

      this.setData({
        'visualizationData.cycleTrendData.dataPoints': dataPoints,
        'visualizationData.cycleTrendData.minCycle': minCycle,
        'visualizationData.cycleTrendData.maxCycle': maxCycle,
        'visualizationData.cycleTrendData.variance': variance,
        'visualizationData.cycleTrendData.minPeriod': minPeriod,
        'visualizationData.cycleTrendData.maxPeriod': maxPeriod
      });

      console.log(`📈 周期趋势数据加载完成: ${dataPoints.length}个数据点, 最短${minCycle}天, 最长${maxCycle}天, 波动${variance}天`);
      
      // 不在数据加载时绘制图表，而是在用户切换到对应tab时绘制
      
    } catch (error) {
      console.error('❌ 加载周期趋势数据失败:', error);
    }
  },

  /**
   * 绘制周期趋势图表
   */
  drawCycleTrendChart(dataPoints) {
    try {
      console.log('📊 开始绘制周期长度趋势图表...');
      
      // 使用旧版小程序canvas API
      const ctx = wx.createCanvasContext('cycleTrendChart', this);
      
      // 获取canvas尺寸信息
      const query = wx.createSelectorQuery();
      query.select('.viz-trend-chart').boundingClientRect().exec((res) => {
        if (!res[0]) {
          console.error('❌ 找不到canvas元素');
          return;
        }
        
        const canvasWidth = res[0].width;
        const canvasHeight = res[0].height;
        
        // 清空画布
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        
        // 设置绘制区域
        const padding = 40;
        const chartWidth = canvasWidth - padding * 2;
        const chartHeight = canvasHeight - padding * 2;
        
        // 计算数据范围 - 周期长度
        const cycleLengths = dataPoints.map(p => p.cycleLength);
        const minCycle = Math.min(...cycleLengths);
        const maxCycle = Math.max(...cycleLengths);
        const cycleRange = maxCycle - minCycle || 10; // 避免除零
        
        // 绘制背景
        ctx.setFillStyle('#f8f9fa');
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // 绘制网格线
        ctx.setStrokeStyle('#e9ecef');
        ctx.setLineWidth(1);
        
        // 垂直网格线
        for (let i = 0; i <= dataPoints.length; i++) {
          const x = padding + (i / (dataPoints.length - 1 || 1)) * chartWidth;
          ctx.beginPath();
          ctx.moveTo(x, padding);
          ctx.lineTo(x, padding + chartHeight);
          ctx.stroke();
        }
        
        // 水平网格线
        for (let i = 0; i <= 5; i++) {
          const y = padding + (i / 5) * chartHeight;
          ctx.beginPath();
          ctx.moveTo(padding, y);
          ctx.lineTo(padding + chartWidth, y);
          ctx.stroke();
        }
        
        // 绘制周期长度数据线
        if (dataPoints.length > 1) {
          ctx.setStrokeStyle('#667eea'); // 蓝色 - 周期长度
          ctx.setLineWidth(3);
          ctx.beginPath();
          
          dataPoints.forEach((point, index) => {
            const x = padding + (index / (dataPoints.length - 1)) * chartWidth;
            const y = padding + chartHeight - ((point.cycleLength - minCycle) / cycleRange) * chartHeight;
            
            if (index === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          });
          
          ctx.stroke();
        }
        
        // 绘制周期长度数据点 - 无论是一个还是多个数据点都绘制
        ctx.setFillStyle('#667eea'); // 蓝色 - 周期长度
        dataPoints.forEach((point, index) => {
          // 计算X坐标 - 如果只有一个数据点，放在中间
          const x = dataPoints.length > 1 ? 
            padding + (index / (dataPoints.length - 1)) * chartWidth : 
            padding + chartWidth / 2;
          const y = padding + chartHeight - ((point.cycleLength - minCycle) / cycleRange) * chartHeight;
          
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, 2 * Math.PI); // 增大点击区域
          ctx.fill();
          
          // 为单个数据点添加数值标签
          if (dataPoints.length === 1) {
            ctx.setFillStyle('#667eea');
            ctx.setTextAlign('center');
            ctx.fillText(`${point.cycleLength}天`, x, y - 10);
          }
        });
        
        // 绘制Y轴标签 - 周期长度
        ctx.setFillStyle('#6c757d');
        ctx.setTextAlign('right');
        
        for (let i = 0; i <= 5; i++) {
          const value = minCycle + (cycleRange * i / 5);
          const y = padding + chartHeight - (i / 5) * chartHeight;
          ctx.fillText(Math.round(value) + '天', padding - 5, y + 3);
        }
        
        // 绘制X轴标签（只显示年月，左右两端）
        ctx.setTextAlign('center');
        if (dataPoints.length > 0) {
          // 左端
          const firstDate = new Date(dataPoints[0].date);
          const firstLabel = `${firstDate.getFullYear()}年${firstDate.getMonth() + 1}月`;
          ctx.fillText(firstLabel, padding, padding + chartHeight + 15);
          
          // 右端（如果有多个数据点）
          if (dataPoints.length > 1) {
            const lastDate = new Date(dataPoints[dataPoints.length - 1].date);
            const lastLabel = `${lastDate.getFullYear()}年${lastDate.getMonth() + 1}月`;
            ctx.fillText(lastLabel, padding + chartWidth, padding + chartHeight + 15);
          }
        }
        
        // 执行绘制
        ctx.draw();
        
        console.log('✅ 周期长度趋势图表绘制完成');
      });
      
    } catch (error) {
      console.error('❌ 绘制周期长度趋势图表失败:', error);
    }
  },
  
  /**
   * 绘制经期长度趋势图表
   */
  drawPeriodTrendChart(dataPoints) {
    try {
      console.log('📊 开始绘制经期长度趋势图表...');
      
      // 使用旧版小程序canvas API
      const ctx = wx.createCanvasContext('periodTrendChart', this);
      
      // 获取canvas尺寸信息
      const query = wx.createSelectorQuery();
      query.select('.viz-period-chart').boundingClientRect().exec((res) => {
        if (!res[0]) {
          console.error('❌ 找不到canvas元素');
          return;
        }
        
        const canvasWidth = res[0].width;
        const canvasHeight = res[0].height;
        
        // 清空画布
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        
        // 设置绘制区域
        const padding = 40;
        const chartWidth = canvasWidth - padding * 2;
        const chartHeight = canvasHeight - padding * 2;
        
        // 计算数据范围 - 经期长度
        const periodLengths = dataPoints.map(p => p.periodLength);
        const minPeriod = Math.min(...periodLengths);
        const maxPeriod = Math.max(...periodLengths);
        const periodRange = maxPeriod - minPeriod || 5; // 避免除零
        
        // 绘制背景
        ctx.setFillStyle('#f8f9fa');
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // 绘制网格线
        ctx.setStrokeStyle('#e9ecef');
        ctx.setLineWidth(1);
        
        // 垂直网格线
        for (let i = 0; i <= dataPoints.length; i++) {
          const x = padding + (i / (dataPoints.length - 1 || 1)) * chartWidth;
          ctx.beginPath();
          ctx.moveTo(x, padding);
          ctx.lineTo(x, padding + chartHeight);
          ctx.stroke();
        }
        
        // 水平网格线
        for (let i = 0; i <= 5; i++) {
          const y = padding + (i / 5) * chartHeight;
          ctx.beginPath();
          ctx.moveTo(padding, y);
          ctx.lineTo(padding + chartWidth, y);
          ctx.stroke();
        }
        
        // 绘制经期长度数据线
        if (dataPoints.length > 1) {
          ctx.setStrokeStyle('#e74c3c'); // 红色 - 经期长度
          ctx.setLineWidth(3);
          ctx.beginPath();
          
          dataPoints.forEach((point, index) => {
            const x = padding + (index / (dataPoints.length - 1)) * chartWidth;
            // 计算经期长度在Y轴上的位置
            const y = padding + chartHeight - ((point.periodLength - minPeriod) / (periodRange || 5)) * chartHeight;
            
            if (index === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          });
          
          ctx.stroke();
        }
        
        // 绘制经期长度数据点 - 无论是一个还是多个数据点都绘制
        ctx.setFillStyle('#e74c3c'); // 红色 - 经期长度
        dataPoints.forEach((point, index) => {
          // 计算X坐标 - 如果只有一个数据点，放在中间
          const x = dataPoints.length > 1 ? 
            padding + (index / (dataPoints.length - 1)) * chartWidth : 
            padding + chartWidth / 2;
          const y = padding + chartHeight - ((point.periodLength - minPeriod) / (periodRange || 5)) * chartHeight;
          
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, 2 * Math.PI);
          ctx.fill();
          
          // 为单个数据点添加数值标签
          if (dataPoints.length === 1) {
            ctx.setFillStyle('#e74c3c');
            ctx.setTextAlign('center');
            ctx.fillText(`${point.periodLength}天`, x, y - 10);
          }
        });
        
        // 绘制Y轴标签 - 经期长度
        ctx.setFillStyle('#6c757d');
        ctx.setTextAlign('right');
        
        for (let i = 0; i <= 5; i++) {
          const value = minPeriod + (periodRange * i / 5);
          const y = padding + chartHeight - (i / 5) * chartHeight;
          ctx.fillText(Math.round(value) + '天', padding - 5, y + 3);
        }
        
        // 绘制X轴标签（只显示年月，左右两端）
        ctx.setTextAlign('center');
        if (dataPoints.length > 0) {
          // 左端
          const firstDate = new Date(dataPoints[0].date);
          const firstLabel = `${firstDate.getFullYear()}年${firstDate.getMonth() + 1}月`;
          ctx.fillText(firstLabel, padding, padding + chartHeight + 15);
          
          // 右端（如果有多个数据点）
          if (dataPoints.length > 1) {
            const lastDate = new Date(dataPoints[dataPoints.length - 1].date);
            const lastLabel = `${lastDate.getFullYear()}年${lastDate.getMonth() + 1}月`;
            ctx.fillText(lastLabel, padding + chartWidth, padding + chartHeight + 15);
          }
        }
        
        // 执行绘制
        ctx.draw();
        
        console.log('✅ 经期长度趋势图表绘制完成');
      });
      
    } catch (error) {
      console.error('❌ 绘制经期长度趋势图表失败:', error);
    }
  },

  /**
   * 绘制预测准确度图表
   */
  drawPredictionAccuracyChart(dataPoints) {
    try {
      console.log('📊 开始绘制预测准确度图表...');
      
      const ctx = wx.createCanvasContext('predictionAccuracyChart', this);
      
      const query = wx.createSelectorQuery().in(this);
      query.select('.viz-accuracy-chart').boundingClientRect().exec((res) => {
        if (!res || !res[0]) {
          console.error('❌ 找不到预测准确度canvas元素，可能tab未激活');
          return;
        }
        
        const canvasWidth = res[0].width;
        const canvasHeight = res[0].height;
        
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        
        const padding = 40;
        const chartWidth = canvasWidth - padding * 2;
        const chartHeight = canvasHeight - padding * 2;
        
        // 计算数据范围（使用差值）
        const differences = dataPoints.map(p => p.difference || 0);
        const minDifference = Math.min(...differences, -5); // 至少显示-5到5的范围
        const maxDifference = Math.max(...differences, 5);
        const range = maxDifference - minDifference || 10;
        
        // 绘制背景
        ctx.setFillStyle('#f8f9fa');
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // 绘制网格线
        ctx.setStrokeStyle('#e9ecef');
        ctx.setLineWidth(1);
        
        // 垂直网格线
        for (let i = 0; i <= dataPoints.length; i++) {
          const x = padding + (i / (dataPoints.length - 1 || 1)) * chartWidth;
          ctx.beginPath();
          ctx.moveTo(x, padding);
          ctx.lineTo(x, padding + chartHeight);
          ctx.stroke();
        }
        
        // 水平网格线
        for (let i = 0; i <= 5; i++) {
          const y = padding + (i / 5) * chartHeight;
          ctx.beginPath();
          ctx.moveTo(padding, y);
          ctx.lineTo(padding + chartWidth, y);
          ctx.stroke();
        }
        
        // 绘制零线（差值为0的基准线）
        const zeroY = padding + chartHeight - ((0 - minDifference) / range) * chartHeight;
        ctx.setStrokeStyle('#dc3545');
        ctx.setLineWidth(1);
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(padding, zeroY);
        ctx.lineTo(padding + chartWidth, zeroY);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // 绘制数据线
        if (dataPoints.length > 1) {
          ctx.setStrokeStyle('#17a2b8');
          ctx.setLineWidth(3);
          ctx.beginPath();
          
          dataPoints.forEach((point, index) => {
            const x = padding + (index / (dataPoints.length - 1)) * chartWidth;
            const y = padding + chartHeight - ((point.difference - minDifference) / range) * chartHeight;
            
            if (index === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          });
          
          ctx.stroke();
        }
        
        // 绘制数据点
        dataPoints.forEach((point, index) => {
          const x = padding + (index / (dataPoints.length - 1 || 1)) * chartWidth;
          const y = padding + chartHeight - ((point.difference - minDifference) / range) * chartHeight;
          
          // 根据差值正负使用不同颜色
          const color = point.difference >= 0 ? '#28a745' : '#dc3545';
          ctx.setFillStyle(color);
          
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, 2 * Math.PI);
          ctx.fill();
        });
        
        // 绘制Y轴标签（差值天数）
        ctx.setFillStyle('#6c757d');
        ctx.setFontSize(10);
        ctx.setTextAlign('right');
        
        for (let i = 0; i <= 5; i++) {
          const value = minDifference + (range * i / 5);
          const y = padding + chartHeight - (i / 5) * chartHeight;
          const label = value > 0 ? `+${Math.round(value)}天` : `${Math.round(value)}天`;
          ctx.fillText(label, padding - 5, y + 3);
        }
        
        // 绘制X轴标签（年月）
        ctx.setTextAlign('center');
        dataPoints.forEach((point, index) => {
          const x = padding + (index / (dataPoints.length - 1 || 1)) * chartWidth;
          const date = new Date(point.date);
          const label = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          ctx.fillText(label, x, padding + chartHeight + 15);
        });
        
        ctx.draw();
        console.log('✅ 预测准确度图表绘制完成');
      });
      
    } catch (error) {
      console.error('❌ 绘制预测准确度图表失败:', error);
    }
  },

  /**
   * 加载预测准确性数据
   */
  async loadVisualizationPredictionAccuracyData() {
    try {
      const periodRecords = Array.from(this.periodDataService.periodRecords.values())
        .filter(record => record.isManualInput && record.predictionDifference !== null && record.predictionDifference !== undefined);

      const dataPoints = [];
      
      for (const record of periodRecords) {
        const recordDate = new Date(record.startDate);
        
        // 检查时间范围
        const timeRange = this.data.visualizationData.timeRange;
        const startLimit = new Date(timeRange.startYear, timeRange.startMonth - 1, 1);
        const endLimit = new Date(timeRange.endYear, timeRange.endMonth, 0);
        
        if (recordDate >= startLimit && recordDate <= endLimit) {
          dataPoints.push({
            date: record.startDate,
            actualLength: record.cycleLength || 0, // 使用cycleLength作为实际周期长度
            predictedLength: record.predictedCycleLength || 0,
            difference: record.predictionDifference || 0,
            yearMonth: `${recordDate.getFullYear()}-${String(recordDate.getMonth() + 1).padStart(2, '0')}`
          });
        }
      }

      // 计算准确性统计
      let exactCount = 0, averageError = 0, maxError = 0;
      if (dataPoints.length > 0) {
        exactCount = dataPoints.filter(point => Math.abs(point.difference) <= 1).length; // 使用绝对值判断精确度
        const differences = dataPoints.map(point => point.difference);
        averageError = Math.round(differences.reduce((sum, diff) => sum + diff, 0) / differences.length * 10) / 10; // 平均差值（可能为负）
        maxError = Math.max(...differences.map(d => Math.abs(d))); // 最大绝对差值
      }

      this.setData({
        'visualizationData.predictionAccuracyData.dataPoints': dataPoints,
        'visualizationData.predictionAccuracyData.exactCount': exactCount,
        'visualizationData.predictionAccuracyData.averageError': averageError,
        'visualizationData.predictionAccuracyData.maxError': maxError
      });

      console.log(`🎯 预测准确性数据加载完成: ${dataPoints.length}个数据点`);
      
      // 不在数据加载时绘制图表，而是在用户切换到对应tab时绘制
      
    } catch (error) {
      console.error('❌ 加载预测准确性数据失败:', error);
    }
  },

  /**
   * 初始化设置数据
   */
  initializeSettingsData() {
    try {
      const periodRecords = Array.from(this.periodDataService.periodRecords.values())
        .filter(record => record.isManualInput);
      
      let totalDays = 0;
      if (periodRecords.length > 0) {
        const firstRecord = periodRecords.sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];
        totalDays = Math.round((new Date() - new Date(firstRecord.startDate)) / (1000 * 60 * 60 * 24));
      }
      
      this.setData({
        'settingsData.totalRecords': periodRecords.length,
        'settingsData.totalDays': totalDays
      });
      
      console.log(`⚙️ 设置数据初始化: ${periodRecords.length}条记录, ${totalDays}天数据`);
      
    } catch (error) {
      console.error('❌ 初始化设置数据失败:', error);
    }
  },

  /**
   * 导出CSV数据（使用全局工具类）
   */
  async onExportCSVData() {
    wx.showLoading({ title: '生成CSV文件中...' });
    
    try {
      const periodRecords = Array.from(this.periodDataService.periodRecords.values())
        .filter(record => record.isManualInput)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      
      if (periodRecords.length === 0) {
        wx.hideLoading();
        wx.showToast({
          title: '暂无数据可导出',
          icon: 'none'
        });
        return;
      }
      
      // 确保预测数据是最新的
      await this.loadVisualizationPredictionData();
      
      // 获取当前预测信息
      const predictionInfo = this.data.visualizationData.predictionData;
      const nextPeriodInfo = predictionInfo.nextPeriod;
      
      console.log('📝 CSV导出 - 预测信息:', {
        predictionInfo,
        nextPeriodInfo,
        hasData: !!nextPeriodInfo?.startDate
      });
      
      // 生成导出数据
      const exportData = [];
      
      // 添加预测信息作为注释（如果有）
      if (nextPeriodInfo && nextPeriodInfo.startDate) {
        exportData.push({
          '记录类型': '预测信息',
          'ID': 'PREDICTION',
          '开始日期': nextPeriodInfo.startDate,
          '结束日期': '',
          '经期长度(天)': nextPeriodInfo.duration,
          '周期长度(天)': '',
          '预测周期长度(天)': '',
          '预测差值(天)': '',
          '备注': `预测数据，生成时间: ${new Date().toLocaleString()}`,
          '创建时间': new Date().toISOString(),
          '更新时间': new Date().toISOString()
        });
      }
      
      // 添加实际记录数据
      periodRecords.forEach(record => {
        const periodLength = record.endDate ? 
          Math.round((new Date(record.endDate) - new Date(record.startDate)) / (1000 * 60 * 60 * 24)) + 1 : 
          '进行中';
        
        exportData.push({
          '记录类型': '实际记录',
          'ID': record.id,
          '开始日期': record.startDate,
          '结束日期': record.endDate || '',
          '经期长度(天)': periodLength,
          '周期长度(天)': record.cycleLength || '',
          '预测周期长度(天)': record.predictedCycleLength || '',
          '预测差值(天)': record.predictionDifference || '',
          '备注': record.metadata?.notes || '',
          '创建时间': record.createdAt,
          '更新时间': record.lastUpdated || ''
        });
      });
      
      wx.hideLoading();
      
      // 选择导出方式
      wx.showActionSheet({
        itemList: ['💾 保存到本地文件', '📋 复制到剪贴板'],
        success: async (res) => {
          if (res.tapIndex === 0) {
            // 使用全局工具类保存到文件
            try {
              await DataExportImportUtils.exportToCSV(exportData, '经期记录');
            } catch (error) {
              console.error('保存文件失败:', error);
            }
          } else if (res.tapIndex === 1) {
            // 复制到剪贴板
            const csvContent = DataExportImportUtils.generateCSVContent(exportData);
            wx.setClipboardData({
              data: csvContent,
              success: () => {
                wx.showToast({
                  title: 'CSV数据已复制',
                  icon: 'success',
                  duration: 2000
                });
              }
            });
          }
        }
      });
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 导出CSV失败:', error);
      wx.showToast({
        title: '导出失败',
        icon: 'none'
      });
    }
  },

  /**
   * 保存CSV到文件
   */
  saveCSVToFile(csvContent, fileName) {
    wx.showLoading({ title: '保存文件中...' });
    
    try {
      // 将CSV内容转换为Base64编码
      const base64Data = wx.arrayBufferToBase64(
        new TextEncoder().encode(csvContent).buffer
      );
      
      // 写入文件
      const fs = wx.getFileSystemManager();
      const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`;
      
      fs.writeFile({
        filePath: filePath,
        data: base64Data,
        encoding: 'base64',
        success: () => {
          wx.hideLoading();
          wx.showModal({
            title: '文件保存成功',
            content: `CSV文件已保存到小程序本地存储\n文件名：${fileName}\n\n可通过"文件管理"或"分享"功能访问文件`,
            confirmText: '分享文件',
            cancelText: '确定',
            success: (res) => {
              if (res.confirm) {
                // 分享文件
                wx.shareFileMessage({
                  filePath: filePath,
                  fileName: fileName,
                  success: () => {
                    wx.showToast({
                      title: '分享成功',
                      icon: 'success'
                    });
                  },
                  fail: (err) => {
                    console.error('分享失败:', err);
                    wx.showToast({
                      title: '分享失败',
                      icon: 'none'
                    });
                  }
                });
              }
            }
          });
        },
        fail: (err) => {
          wx.hideLoading();
          console.error('文件保存失败:', err);
          
          // 如果文件保存失败，降级为复制到剪贴板
          wx.showModal({
            title: '文件保存失败',
            content: '无法保存到本地文件，是否复制到剪贴板？',
            success: (res) => {
              if (res.confirm) {
                wx.setClipboardData({
                  data: csvContent,
                  success: () => {
                    wx.showToast({
                      title: 'CSV数据已复制',
                      icon: 'success'
                    });
                  }
                });
              }
            }
          });
        }
      });
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 文件操作失败:', error);
      
      // 降级为复制到剪贴板
      wx.setClipboardData({
        data: csvContent,
        success: () => {
          wx.showToast({
            title: 'CSV数据已复制',
            icon: 'success'
          });
        }
      });
    }
  },

  /**
   * 导入CSV数据（使用全局工具类）
   */
  async onImportCSVData() {
    try {
      // 显示导入方式选择弹窗（增加关闭按钮）
      this.showImportOptionsModal();
    } catch (error) {
      console.error('导入数据失败:', error);
    }
  },

  /**
   * 显示导入选项弹窗（按照导入格式，增加关闭按钮）
   */
  showImportOptionsModal() {
    wx.showActionSheet({
      itemList: ['📁 从聊天记录选择文件', '📋 从剪贴板粘贴数据'],
      success: async (res) => {
        if (res.tapIndex === 0) {
          // 使用全局工具类选择文件
          try {
            const result = await DataExportImportUtils.selectAndImportCSV();
            await this.processPeriodImportData(result.data);
          } catch (error) {
            if (error.message !== '用户取消') {
              console.error('文件导入失败:', error);
            }
          }
        } else if (res.tapIndex === 1) {
          // 从剪贴板导入
          this.importFromClipboard();
        }
      },
      fail: () => {
        // 用户取消了操作，这就是关闭按钮的效果
        console.log('用户取消了导入操作');
      }
    });
  },

  /**
   * 从剪贴板导入数据
   */
  async importFromClipboard() {
    wx.showModal({
      title: '📋 从剪贴板导入',
      content: '请确保已将CSV数据复制到剪贴板，然后点击开始解析。\n\n⚠️ 注意：导入将添加到现有数据中，建议先备份。\n\n格式示例：开始日期,结束日期,备注',
      confirmText: '开始解析',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          wx.getClipboardData({
            success: async (clipRes) => {
              try {
                const result = DataExportImportUtils.parseCSVContent(clipRes.data);
                await this.processPeriodImportData(result.data);
              } catch (error) {
                console.error('剪贴板数据解析失败:', error);
                wx.showModal({
                  title: '❌ 解析失败',
                  content: `数据格式错误：${error.message}\n\n请检查CSV格式是否正确，确保包含必需的字段。`,
                  confirmText: '重新尝试',
                  cancelText: '关闭',
                  success: (retryRes) => {
                    if (retryRes.confirm) {
                      // 重新尝试从剪贴板导入
                      this.importFromClipboard();
                    }
                  }
                });
              }
            },
            fail: () => {
              wx.showModal({
                title: '⚠️ 剪贴板为空',
                content: '未检测到剪贴板数据，请先复制CSV数据到剪贴板。\n\n操作步骤：\n1. 打开包含CSV数据的文件或网页\n2. 选中并复制数据\n3. 返回本应用重新尝试',
                confirmText: '重新尝试',
                cancelText: '关闭',
                success: (retryRes) => {
                  if (retryRes.confirm) {
                    // 重新尝试从剪贴板导入
                    this.importFromClipboard();
                  }
                }
              });
            }
          });
        }
        // 如果用户选择取消，则直接关闭，不执行任何操作
      }
    });
  },

  /**
   * 处理经期数据导入
   * @param {Array} rawData - 原始CSV数据
   */
  async processPeriodImportData(rawData) {
    wx.showLoading({ title: '处理数据中...' });
    
    try {
      const records = [];
      
      rawData.forEach((row, index) => {
        // 过滤预测数据，只处理实际记录
        if (row['记录类型'] === '预测信息' || row['ID'] === 'PREDICTION') {
          return; // 跳过预测数据
        }
        
        // 兼容新旧格式的字段名
        const startDate = row['开始日期'] || row['startDate'] || '';
        const endDate = row['结束日期'] || row['endDate'] || '';
        const notes = row['备注'] || row['notes'] || '';
        const id = row['ID'] || row['id'] || `imported_${Date.now()}_${index}`;
        
        // 验证必要字段
        if (startDate) {
          records.push({
            id: id,
            startDate: startDate,
            endDate: endDate || null,
            notes: notes,
            isManualInput: true,
            createdAt: row['创建时间'] || row['createdAt'] || new Date().toISOString(),
            lastUpdated: new Date().toISOString()
          });
        }
      });
      
      if (records.length === 0) {
        throw new Error('未找到有效的经期记录');
      }
      
      // 确认导入
      wx.hideLoading();
      wx.showModal({
        title: '确认导入',
        content: `解析成功，找到${records.length}条有效记录。\n\n确定要导入这些数据吗？此操作将添加到现有数据中。`,
        success: async (res) => {
          if (res.confirm) {
            await this.importPeriodRecords(records);
          }
        }
      });
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 处理导入数据失败:', error);
      wx.showModal({
        title: '处理失败',
        content: `处理错误：${error.message}\n\n请检查数据格式是否正确。`,
        showCancel: false
      });
    }
  },

  /**
   * 导入经期记录到数据库
   * @param {Array} records - 经期记录数组
   */
  async importPeriodRecords(records) {
    wx.showLoading({ title: '导入数据中...' });
    
    let successCount = 0;
    for (const record of records) {
      try {
        await this.periodDataService.addPeriodRecord(record);
        successCount++;
      } catch (error) {
        console.error('导入记录失败:', record, error);
      }
    }
    
    wx.hideLoading();
    wx.showToast({
      title: `成功导入${successCount}条记录`,
      icon: 'success',
      duration: 2000
    });
    
    // 刷新数据
    this.initializeSettingsData();
    if (this.data.currentTab === 'calendar') {
      await this.loadCalendarData();
    }
  },

  /**
   * 创建备份
   */
  onCreateBackup() {
    wx.showLoading({ title: '创建备份中...' });
    
    try {
      const backupData = {
        version: '1.0',
        exportTime: new Date().toISOString(),
        periodRecords: Array.from(this.periodDataService.periodRecords.values()),
        settings: {
          // 这里可以添加应用设置数据
        }
      };
      
      const backupJson = JSON.stringify(backupData, null, 2);
      
      wx.hideLoading();
      wx.showModal({
        title: '备份创建成功',
        content: `备份包含${backupData.periodRecords.length}条记录，点击复制获取备份数据`,
        confirmText: '复制备份',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            wx.setClipboardData({
              data: backupJson,
              success: () => {
                wx.showToast({
                  title: '备份数据已复制',
                  icon: 'success',
                  duration: 2000
                });
                
                // 更新最后备份时间
                this.setData({
                  'settingsData.lastBackupTime': new Date().toLocaleString()
                });
              }
            });
          }
        }
      });
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 创建备份失败:', error);
      wx.showToast({
        title: '备份失败',
        icon: 'none'
      });
    }
  },

  /**
   * 恢复备份
   */
  onRestoreBackup() {
    wx.showModal({
      title: '恢复备份',
      content: '请先将备份数据复制到剪贴板，然后点击确定开始恢复。\n\n注意：恢复操作将覆盖当前所有数据！',
      confirmText: '开始恢复',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          wx.getClipboardData({
            success: (clipRes) => {
              this.parseAndRestoreBackup(clipRes.data);
            },
            fail: () => {
              wx.showToast({
                title: '请先复制备份数据',
                icon: 'none'
              });
            }
          });
        }
      }
    });
  },

  /**
   * 解析并恢复备份
   */
  async parseAndRestoreBackup(backupData) {
    wx.showLoading({ title: '解析备份数据中...' });
    
    try {
      const backup = JSON.parse(backupData);
      
      if (!backup.periodRecords || !Array.isArray(backup.periodRecords)) {
        throw new Error('备份数据格式错误');
      }
      
      wx.hideLoading();
      wx.showModal({
        title: '确认恢复',
        content: `备份包含${backup.periodRecords.length}条记录\n导出时间：${backup.exportTime}\n\n确定要恢复这些数据吗？当前数据将被覆盖！`,
        confirmText: '确定恢复',
        cancelText: '取消',
        success: async (res) => {
          if (res.confirm) {
            wx.showLoading({ title: '恢复数据中...' });
            
            try {
              // 清除现有数据
              await this.periodDataService.clearAllData();
              
              // 导入备份数据
              let successCount = 0;
              for (const record of backup.periodRecords) {
                try {
                  await this.periodDataService.addPeriodRecord(record);
                  successCount++;
                } catch (error) {
                  console.error('恢复记录失败:', record, error);
                }
              }
              
              wx.hideLoading();
              wx.showToast({
                title: `恢复完成，共${successCount}条记录`,
                icon: 'success',
                duration: 2000
              });
              
              // 刷新数据
              this.initializeSettingsData();
              if (this.data.currentTab === 'calendar') {
                await this.loadCalendarData();
              }
              
            } catch (error) {
              wx.hideLoading();
              throw error;
            }
          }
        }
      });
      
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 恢复备份失败:', error);
      wx.showModal({
        title: '恢复失败',
        content: `恢复备份时出错：${error.message}`,
        showCancel: false
      });
    }
  },

  /**
   * 清除所有数据
   */
  onClearAllData() {
    wx.showModal({
      title: '⚠️ 危险操作',
      content: '确定要清除所有经期记录吗？\n\n此操作不可恢复，建议先创建备份！',
      confirmText: '确定清除',
      cancelText: '取消',
      confirmColor: '#e74c3c',
      success: (res) => {
        if (res.confirm) {
          // 二次确认
          wx.showModal({
            title: '最终确认',
            content: '这是最后一次确认，清除后数据将无法恢复。\n\n您真的要删除所有数据吗？',
            confirmText: '删除',
            cancelText: '保留',
            confirmColor: '#e74c3c',
            success: async (res2) => {
              if (res2.confirm) {
                wx.showLoading({ title: '清除数据中...' });
                
                try {
                  // 清除经期数据
                  await this.periodDataService.clearAllData();
                  
                  // 清除爱爱记录数据
                  if (this.intimacyDataService) {
                    await this.intimacyDataService.clearAllRecords();
                  }
                  
                  wx.hideLoading();
                  wx.showToast({
                    title: '数据已清除',
                    icon: 'success'
                  });
                  
                  // 刷新数据
                  this.initializeSettingsData();
                  if (this.data.currentTab === 'calendar') {
                    await this.loadCalendarData();
                  }
                  
                } catch (error) {
                  wx.hideLoading();
                  console.error('❌ 清除数据失败:', error);
                  wx.showToast({
                    title: '清除失败',
                    icon: 'none'
                  });
                }
              }
            }
          });
        }
      }
    });
  },

  /**
   * 关于应用
   */
  onAboutApp() {
    wx.showModal({
      title: '关于应用',
      content: '📱 经期管理器 v1.0\n\n🎯 功能特色：\n• 智能经期预测\n• 数据可视化分析\n• CSV导入导出\n• 完整数据备份\n\n💡 使用帮助：\n• 点击日历日期记录经期\n• 长按日期查看详细信息\n• 在数据分析中查看趋势\n• 定期备份重要数据\n\n📊 开发信息：\n• 支持版本：微信小程序\n• 数据存储：本地存储\n• 更新时间：' + new Date().toLocaleDateString() + '\n\n🎉 感谢使用经期管理器！',
      showCancel: false,
      confirmText: '确定'
    });
  },

  /**
   * 格式化日期为 YYYY-MM-DD 格式
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * 加载智能预测数据
   */
  async loadVisualizationPredictionData() {
    try {
      const today = new Date();
      let nextPeriodDate = null;
      let nextOvulationDate = null;
      let fertileWindowStart = null;
      let fertileWindowEnd = null;
      
      console.log('🔮 开始查找智能预测数据...');
      
      // 直接从预测系统中获取完整的预测数据
      for (let i = 1; i <= 35; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() + i);
        const checkDateStr = this.formatDate(checkDate);
        
        const dateInfo = await this.periodDataService.getDateCycleInfo(checkDateStr);
        
        if (dateInfo && dateInfo.isPredicted) {
          // 找到下次预测经期
          if (!nextPeriodDate && dateInfo.phase === 'predicted-period') {
            nextPeriodDate = checkDateStr;
            console.log(`🔮 找到下次经期: ${nextPeriodDate}`);
          }
          
          // 找到排卵日
          if (!nextOvulationDate && dateInfo.phase === 'ovulation') {
            nextOvulationDate = checkDateStr;
            console.log(`🔮 找到排卵日: ${nextOvulationDate}`);
          }
          
          // 找到易孕期的开始和结束（直接从预测系统获取！）
          if (!fertileWindowStart && dateInfo.phase === 'fertile') {
            fertileWindowStart = checkDateStr;
            console.log(`🔮 找到易孕期开始: ${fertileWindowStart}`);
          }
          
          // 继续寻找易孕期的结束
          if (fertileWindowStart && dateInfo.phase === 'fertile') {
            fertileWindowEnd = checkDateStr; // 持续更新到最后一天
          }
          
          // 如果找到所有必要信息，可以提前退出
          if (nextPeriodDate && nextOvulationDate && fertileWindowStart && fertileWindowEnd) {
            // 但要确保易孕期已经完整
            const nextCheckDate = new Date(checkDate);
            nextCheckDate.setDate(nextCheckDate.getDate() + 1);
            const nextDateStr = this.formatDate(nextCheckDate);
            const nextDateInfo = await this.periodDataService.getDateCycleInfo(nextDateStr);
            
            if (!nextDateInfo || nextDateInfo.phase !== 'fertile') {
              console.log(`🔮 易孕期结束于: ${fertileWindowEnd}`);
              break;
            }
          }
        }
      }

      // 如果没有找到完整的易孕期，使用系统计算的排卵日作为备用
      if (nextOvulationDate && (!fertileWindowStart || !fertileWindowEnd)) {
        console.log('🔮 使用排卵日计算易孕窗口作为备用');
        
        // 这里仍然需要遵循系统的 fertileWindow 配置，而不是 beforeOvulation/afterOvulation
        // 因为真正的预测系统使用的是 fertileWindow: 6 天的固定长度
        const ovulationDate = new Date(nextOvulationDate);
        
        // 根据系统实际逻辑：易孕期第3天是排卵日，所以排卵前2天开始
        const fertileStart = new Date(ovulationDate);
        fertileStart.setDate(fertileStart.getDate() - 2);
        fertileWindowStart = this.formatDate(fertileStart);
        
        // 6天易孕期，排卵后3天结束
        const fertileEnd = new Date(ovulationDate);
        fertileEnd.setDate(fertileEnd.getDate() + 3);
        fertileWindowEnd = this.formatDate(fertileEnd);
        
        console.log(`🔮 基于排卵日${nextOvulationDate}推算易孕窗口: ${fertileWindowStart} ~ ${fertileWindowEnd} (6天固定)`);
      }

      // 计算距离时间
      const timeToNext = {
        period: nextPeriodDate ? this.calculateDaysTo(nextPeriodDate) : null,
        ovulation: nextOvulationDate ? this.calculateDaysTo(nextOvulationDate) : null,
        fertile: fertileWindowStart ? this.calculateDaysTo(fertileWindowStart) : null
      };

      this.setData({
        'visualizationData.predictionData.nextPeriod': nextPeriodDate,
        'visualizationData.predictionData.nextOvulation': nextOvulationDate,
        'visualizationData.predictionData.fertileWindow': fertileWindowStart && fertileWindowEnd ? {
          start: fertileWindowStart,
          end: fertileWindowEnd
        } : null,
        'visualizationData.predictionData.timeToNext': timeToNext
      });

      console.log(`🔮 智能预测数据加载完成:`);
      console.log(`  - 下次经期: ${nextPeriodDate} (${timeToNext.period}天后)`);
      console.log(`  - 下次排卵: ${nextOvulationDate} (${timeToNext.ovulation}天后)`);
      console.log(`  - 易孕窗口: ${fertileWindowStart} ~ ${fertileWindowEnd} (${timeToNext.fertile}天后)`);
      
      // 加载爱爱记录统计数据
      await this.loadIntimacyStatistics();
      
    } catch (error) {
      console.error('❌ 加载智能预测数据失败:', error);
    }
  },

  /**
   * 加载爱爱记录统计数据
   */
  async loadIntimacyStatistics() {
    try {
      await this.intimacyDataService.ensureInitialized();
      
      const { startYear, startMonth, endYear, endMonth } = this.data.visualizationData.timeRange;
      const startDate = `${startYear}-${String(startMonth).padStart(2, '0')}-01`;
      const endDate = `${endYear}-${String(endMonth).padStart(2, '0')}-31`;
      
      const stats = this.intimacyDataService.getStatistics(startDate, endDate);
      const recentRecord = this.intimacyDataService.getRecentRecord();
      
      // 获取记录数据
      const records = this.intimacyDataService.getRecordsInRange(startDate, endDate);
      
      this.setData({
        'visualizationData.intimacyStats.totalRecords': stats.totalRecords,
        'visualizationData.intimacyStats.totalDays': stats.totalDays,
        'visualizationData.intimacyStats.averageFrequency': stats.averageFrequency,
        'visualizationData.intimacyStats.contraceptionStats': stats.contraceptionStats,
        'visualizationData.intimacyStats.recentRecord': recentRecord
      });
      
      console.log('🔥 爱爱记录统计数据加载完成:', stats);
    } catch (error) {
      console.error('❌ 加载爱爱记录统计数据失败:', error);
    }
  },

  /**
   * 加载统计数据
   */
  async loadVisualizationStatisticsData() {
    try {
      const periodRecords = Array.from(this.periodDataService.periodRecords.values())
        .filter(record => record.isManualInput && record.startDate)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

      console.log('📊 所有经期记录:', periodRecords.map(r => ({
        startDate: r.startDate,
        endDate: r.endDate,
        isCompleted: !!r.endDate
      })));

      const completedRecords = periodRecords.filter(record => record.endDate);
      const allRecordsIncludingOngoing = periodRecords; // 包含进行中的记录
      
      // 计算平均周期长度 - 改进逻辑
      let totalCycleLength = 0;
      let cycleLengthCount = 0;
      
      // 对于完整的记录计算周期
      for (let i = 0; i < allRecordsIncludingOngoing.length - 1; i++) {
        const current = allRecordsIncludingOngoing[i];
        const next = allRecordsIncludingOngoing[i + 1];
        const cycleLength = Math.round((new Date(next.startDate) - new Date(current.startDate)) / (1000 * 60 * 60 * 24));
        
        console.log(`📊 计算周期: ${current.startDate} -> ${next.startDate} = ${cycleLength}天`);
        
        if (cycleLength > 10 && cycleLength < 50) { // 扩大合理范围
          totalCycleLength += cycleLength;
          cycleLengthCount++;
        }
      }
      
      const averageCycle = cycleLengthCount > 0 ? (totalCycleLength / cycleLengthCount) : 28; // 保留小数
      
      // 计算平均经期长度
      let totalPeriodLength = 0;
      let periodLengthCount = 0;
      
      console.log('📊 开始计算经期长度...');
      
      // 计算已完成记录的经期长度
      for (const record of completedRecords) {
        const periodLength = Math.round((new Date(record.endDate) - new Date(record.startDate)) / (1000 * 60 * 60 * 24)) + 1;
        console.log(`📊 完整经期: ${record.startDate} -> ${record.endDate} = ${periodLength}天`);
        totalPeriodLength += periodLength;
        periodLengthCount++;
      }
      
      // 如果有进行中的记录，估算其长度（但不影响完整记录的计算）
      const ongoingRecord = allRecordsIncludingOngoing.find(record => !record.endDate);
      if (ongoingRecord) {
        const ongoingDays = Math.round((new Date() - new Date(ongoingRecord.startDate)) / (1000 * 60 * 60 * 24)) + 1;
        console.log(`📊 进行中经期: ${ongoingRecord.startDate} -> 现在 = ${ongoingDays}天（估算）`);
        if (ongoingDays > 0 && ongoingDays <= 10) { // 合理的进行中天数
          totalPeriodLength += ongoingDays;
          periodLengthCount++; // 单独计数，不修改completedRecords数组
        }
      }
      
      const averagePeriodLength = periodLengthCount > 0 ? (totalPeriodLength / periodLengthCount) : 5; // 保留小数
      console.log(`📊 经期长度计算结果: 总天数${totalPeriodLength}，记录数${periodLengthCount}，平均${averagePeriodLength}天`);
      
      // 计算预测准确率（基于预测差值）
      let predictionAccuracy = 0;
      const recordsWithPrediction = periodRecords.filter(record => record.predictionDifference !== null && record.predictionDifference !== undefined);
      if (recordsWithPrediction.length > 0) {
        // 计算准确率：差值在1天以内的记录比例
        const accurateCount = recordsWithPrediction.filter(record => Math.abs(record.predictionDifference) <= 1).length;
        predictionAccuracy = Math.round((accurateCount / recordsWithPrediction.length) * 100);
      }
      
      // 计算记录天数
      const firstRecord = allRecordsIncludingOngoing.length > 0 ? allRecordsIncludingOngoing[0] : null;
      const recordDays = firstRecord ? Math.round((new Date() - new Date(firstRecord.startDate)) / (1000 * 60 * 60 * 24)) : 0;

      this.setData({
        'visualizationData.statisticsData.averageCycle': Math.round(averageCycle * 10) / 10, // 保留一位小数
        'visualizationData.statisticsData.cycleLength': Math.round(averagePeriodLength * 10) / 10, // 保留一位小数
        'visualizationData.statisticsData.predictionAccuracy': predictionAccuracy,
        'visualizationData.statisticsData.recordDays': recordDays
      });

      console.log(`📊 统计数据加载完成: 平均周期${averageCycle}天, 经期长度${averagePeriodLength}天, 预测准确率${predictionAccuracy}%`);
      console.log(`📊 数据详情: 总记录${allRecordsIncludingOngoing.length}个, 完整记录${completedRecords.length}个, 周期数据${cycleLengthCount}个`);
      
    } catch (error) {
      console.error('❌ 加载统计数据失败:', error);
    }
  },

  /**
   * 可视化Tab切换
   */
  onVisualizationTabChange(e) {
    const tabId = e.currentTarget.dataset.tab;
    this.setData({
      'visualizationData.activeTab': tabId
    });
    
    // 切换到不同tab时重新绘制对应图表
    setTimeout(() => {
      if (tabId === 0) {
        // 周期趋势
        const dataPoints = this.data.visualizationData.cycleTrendData.dataPoints;
        if (dataPoints && dataPoints.length > 0) {
          this.drawCycleTrendChart(dataPoints);
        }
      } else if (tabId === 1) {
        // 预测准确性
        const dataPoints = this.data.visualizationData.predictionAccuracyData.dataPoints;
        if (dataPoints && dataPoints.length > 0) {
          this.drawPredictionAccuracyChart(dataPoints);
        }
      }
    }, 100);
  },

  /**
   * 周期趋势图表点击事件
   */
  onCycleTrendChartTap(e) {
    const dataPoints = this.data.visualizationData.cycleTrendData.dataPoints;
    if (!dataPoints || dataPoints.length === 0) return;
    
    console.log('🖱️ 周期趋势图表点击事件:', e);
    
    // 获取canvas的实际尺寸
    const query = wx.createSelectorQuery().in(this);
    query.select('.viz-trend-chart').boundingClientRect().exec((res) => {
      if (!res || !res[0]) {
        console.error('❌ 无法获取canvas尺寸');
        return;
      }
      
      const canvasRect = res[0];
      const canvasWidth = canvasRect.width;
      const canvasHeight = canvasRect.height;
      const padding = 40;
      const chartWidth = canvasWidth - padding * 2;
      
      // 计算相对于canvas的点击位置
      const touchX = e.detail.x;
      const touchY = e.detail.y;
      
      console.log(`📍 点击位置: (${touchX}, ${touchY}), Canvas尺寸: ${canvasWidth}x${canvasHeight}`);
      
      // 找到最接近的数据点
      let closestPoint = null;
      let closestDistance = Infinity;
      
      dataPoints.forEach((point, index) => {
        // 修复：使用与绘制时相同的位置计算逻辑
        const x = dataPoints.length > 1 ? 
          padding + (index / (dataPoints.length - 1)) * chartWidth : 
          padding + chartWidth / 2;
        const distance = Math.abs(touchX - x);
        
        console.log(`📊 数据点${index}: x=${x}, 距离=${distance}`);
        
        if (distance < closestDistance && distance < 50) { // 增大容错范围
          closestDistance = distance;
          closestPoint = point;
        }
      });
      
      if (closestPoint) {
        const date = new Date(closestPoint.date);
        const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
        
        console.log('✅ 找到最接近的数据点:', closestPoint);
        
        wx.showModal({
          title: '周期长度详情',
          content: `日期: ${dateStr}\n周期长度: ${closestPoint.cycleLength}天`,
          showCancel: false,
          confirmText: '确定'
        });
      } else {
        console.log('❌ 未找到附近的数据点');
      }
    });
  },
  
  /**
   * 经期趋势图表点击事件
   */
  onPeriodTrendChartTap(e) {
    const dataPoints = this.data.visualizationData.cycleTrendData.dataPoints;
    if (!dataPoints || dataPoints.length === 0) return;
    
    console.log('🖱️ 经期趋势图表点击事件:', e);
    
    // 获取canvas的实际尺寸
    const query = wx.createSelectorQuery().in(this);
    query.select('.viz-period-chart').boundingClientRect().exec((res) => {
      if (!res || !res[0]) {
        console.error('❌ 无法获取canvas尺寸');
        return;
      }
      
      const canvasRect = res[0];
      const canvasWidth = canvasRect.width;
      const canvasHeight = canvasRect.height;
      const padding = 40;
      const chartWidth = canvasWidth - padding * 2;
      
      // 计算相对于canvas的点击位置
      const touchX = e.detail.x;
      const touchY = e.detail.y;
      
      console.log(`📍 点击位置: (${touchX}, ${touchY}), Canvas尺寸: ${canvasWidth}x${canvasHeight}`);
      
      // 找到最接近的数据点
      let closestPoint = null;
      let closestDistance = Infinity;
      
      dataPoints.forEach((point, index) => {
        // 修复：使用与绘制时相同的位置计算逻辑
        const x = dataPoints.length > 1 ? 
          padding + (index / (dataPoints.length - 1)) * chartWidth : 
          padding + chartWidth / 2;
        const distance = Math.abs(touchX - x);
        
        console.log(`📊 数据点${index}: x=${x}, 距离=${distance}`);
        
        if (distance < closestDistance && distance < 50) { // 增大容错范围
          closestDistance = distance;
          closestPoint = point;
        }
      });
      
      if (closestPoint) {
        const date = new Date(closestPoint.date);
        const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
        
        console.log('✅ 找到最接近的数据点:', closestPoint);
        
        wx.showModal({
          title: '经期长度详情',
          content: `日期: ${dateStr}\n经期长度: ${closestPoint.periodLength}天`,
          showCancel: false,
          confirmText: '确定'
        });
      } else {
        console.log('❌ 未找到附近的数据点');
      }
    });
  },

  /**
   * 预测准确性图表点击事件
   */
  onPredictionAccuracyChartTap(e) {
    const dataPoints = this.data.visualizationData.predictionAccuracyData.dataPoints;
    if (!dataPoints || dataPoints.length === 0) return;
    
    console.log('🖱️ 预测准确性图表点击事件:', e);
    
    // 获取canvas的实际尺寸
    const query = wx.createSelectorQuery().in(this);
    query.select('.viz-accuracy-chart').boundingClientRect().exec((res) => {
      if (!res || !res[0]) {
        console.error('❌ 无法获取canvas尺寸');
        return;
      }
      
      const canvasRect = res[0];
      const canvasWidth = canvasRect.width;
      const canvasHeight = canvasRect.height;
      const padding = 40;
      const chartWidth = canvasWidth - padding * 2;
      
      // 计算相对于canvas的点击位置
      const touchX = e.detail.x;
      const touchY = e.detail.y;
      
      console.log(`📍 点击位置: (${touchX}, ${touchY}), Canvas尺寸: ${canvasWidth}x${canvasHeight}`);
      
      // 找到最接近的数据点
      let closestPoint = null;
      let closestDistance = Infinity;
      
      dataPoints.forEach((point, index) => {
        const x = padding + (index / (dataPoints.length - 1 || 1)) * chartWidth;
        const distance = Math.abs(touchX - x);
        
        console.log(`📊 数据点${index}: x=${x}, 距离=${distance}`);
        
        if (distance < closestDistance && distance < 50) { // 增大容错范围
          closestDistance = distance;
          closestPoint = point;
        }
      });
      
      if (closestPoint) {
        const date = new Date(closestPoint.date);
        const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
        const diffStr = closestPoint.difference > 0 ? `+${closestPoint.difference}天` : `${closestPoint.difference}天`;
        const trend = closestPoint.difference > 0 ? '预测偏高' : closestPoint.difference < 0 ? '预测偏低' : '预测准确';
        
        console.log('✅ 找到最接近的数据点:', closestPoint);
        
        wx.showModal({
          title: '预测准确性详情',
          content: `日期: ${dateStr}\n预测差值: ${diffStr}\n趋势: ${trend}\n预测长度: ${closestPoint.predictedLength}天\n实际长度: ${closestPoint.actualLength}天`,
          showCancel: false,
          confirmText: '确定'
        });
      } else {
        console.log('❌ 未找到附近的数据点');
      }
    });
  },

  /**
   * 可视化时间范围选择
   */
  onVisualizationTimeRangeChange(e) {
    const type = e.currentTarget.dataset.type;
    console.log('📅 数据分析时间范围选择:', type);
    console.log('📅 当前Tab:', this.data.currentTab);
    console.log('📅 当前状态 - showYearMonthPicker:', this.data.showYearMonthPicker);
    console.log('📅 当前状态 - showVisualizationYearMonthPicker:', this.data.showVisualizationYearMonthPicker);
    
    // 获取当前时间范围
    const currentRange = this.data.visualizationData.timeRange;
    const currentYear = type === 'start' ? currentRange.startYear : currentRange.endYear;
    const currentMonth = type === 'start' ? currentRange.startMonth : currentRange.endMonth;
    
    console.log('📅 将要显示数据分析年月选择器:', currentYear, '年', currentMonth, '月');
    
    // 使用数据分析专用的年月选择器
    this.setData({
      showVisualizationYearMonthPicker: true,
      'visualizationYearMonthPickerData.selectedYear': currentYear,
      'visualizationYearMonthPickerData.selectedMonth': currentMonth,
      'visualizationData.timeRangeType': type // 记录是开始时间还是结束时间
    });
    
    console.log('📅 设置后状态 - showVisualizationYearMonthPicker:', this.data.showVisualizationYearMonthPicker);
  },

  /**
   * 更新时间范围并重新加载数据
   */
  updateTimeRange(type, year, month) {
    const updateKey = type === 'start' ? 
      { 'visualizationData.timeRange.startYear': year, 'visualizationData.timeRange.startMonth': month } :
      { 'visualizationData.timeRange.endYear': year, 'visualizationData.timeRange.endMonth': month };
    
    this.setData(updateKey);
    
    console.log(`📅 时间范围已更新: ${type} -> ${year}年${month}月`);
    
    // 保存更新后的时间范围到本地存储
    try {
      const currentRange = this.data.visualizationData.timeRange;
      wx.setStorageSync('visualizationTimeRange', currentRange);
      console.log('📅 已保存时间范围到本地存储:', currentRange);
    } catch (error) {
      console.error('❌ 保存时间范围失败:', error);
    }
    
    // 重新加载所有可视化数据
    setTimeout(() => {
      this.initializeVisualizationData().then(() => {
        // 始终绘制两个趋势图表，不管当前激活的是哪个tab
        const dataPoints = this.data.visualizationData.cycleTrendData.dataPoints;
        if (dataPoints && dataPoints.length > 0) {
          // 绘制周期长度趋势图
          setTimeout(() => this.drawCycleTrendChart(dataPoints), 200);
          // 绘制经期长度趋势图
          setTimeout(() => this.drawPeriodTrendChart(dataPoints), 300);
          console.log('📊 时间范围更新后重新绘制趋势图表');
        } else {
          console.log('⚠️ 更新时间范围后没有可用的趋势数据点');
        }
        
        // 如果需要绘制预测准确性图表
        const activeTab = this.data.visualizationData.activeTab;
        if (activeTab === 1) {
          const accuracyDataPoints = this.data.visualizationData.predictionAccuracyData.dataPoints;
          if (accuracyDataPoints && accuracyDataPoints.length > 0) {
            setTimeout(() => this.drawPredictionAccuracyChart(accuracyDataPoints), 400);
          }
        }
      });
    }, 100);
  },

  /**
   * 可视化导出
   */
  onVisualizationExport() {
    const activeTab = this.data.visualizationData.activeTab;
    const tabNames = ['周期趋势', '预测准确性', '智能预测'];
    
    wx.showActionSheet({
      itemList: [
        '导出当前页面',
        '导出周期趋势',
        '导出预测准确性',
        '导出智能预测',
        '导出完整报告'
      ],
      success: (res) => {
        switch (res.tapIndex) {
          case 0:
            this.exportCurrentTab();
            break;
          case 1:
            this.exportSpecificTab(0);
            break;
          case 2:
            this.exportSpecificTab(1);
            break;
          case 3:
            this.exportSpecificTab(2);
            break;
          case 4:
            this.exportFullReport();
            break;
        }
      }
    });
  },

  /**
   * 导出当前激活的tab
   */
  exportCurrentTab() {
    const activeTab = this.data.visualizationData.activeTab;
    const tabNames = ['周期趋势', '预测准确性', '智能预测'];
    
    console.log(`📤 导出当前页面: ${tabNames[activeTab]}`);
    
    wx.showLoading({ title: '生成中...' });
    
    // 使用canvas导出功能
    setTimeout(() => {
      if (activeTab === 0) {
        this.exportCanvas('cycleTrendChart', '周期趋势图表');
      } else if (activeTab === 1) {
        this.exportCanvas('predictionAccuracyChart', '预测准确性图表');
      } else {
        this.exportTabScreenshot(activeTab, tabNames[activeTab]);
      }
    }, 500);
  },

  /**
   * 导出指定tab
   */
  exportSpecificTab(tabIndex) {
    const tabNames = ['周期趋势', '预测准确性', '智能预测'];
    
    console.log(`📤 导出指定页面: ${tabNames[tabIndex]}`);
    
    // 先切换到指定tab
    this.setData({
      'visualizationData.activeTab': tabIndex
    });
    
    wx.showLoading({ title: '切换页面中...' });
    
    // 等待tab切换完成后导出
    setTimeout(() => {
      if (tabIndex === 0) {
        const dataPoints = this.data.visualizationData.cycleTrendData.dataPoints;
        if (dataPoints && dataPoints.length > 0) {
          this.drawCycleTrendChart(dataPoints);
          setTimeout(() => this.exportCanvas('cycleTrendChart', '周期趋势图表'), 300);
        }
      } else if (tabIndex === 1) {
        const dataPoints = this.data.visualizationData.predictionAccuracyData.dataPoints;
        if (dataPoints && dataPoints.length > 0) {
          this.drawPredictionAccuracyChart(dataPoints);
          setTimeout(() => this.exportCanvas('predictionAccuracyChart', '预测准确性图表'), 300);
        }
      } else {
        this.exportTabScreenshot(tabIndex, tabNames[tabIndex]);
      }
    }, 200);
  },

  /**
   * 导出Canvas为图片
   */
  exportCanvas(canvasId, fileName) {
    wx.canvasToTempFilePath({
      canvasId: canvasId,
      success: (res) => {
        console.log(`✅ Canvas导出成功: ${fileName}`);
        wx.hideLoading();
        
        // 保存到相册
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.showToast({
              title: `${fileName}已保存到相册`,
              icon: 'success',
              duration: 2000
            });
          },
          fail: (err) => {
            console.error('保存到相册失败:', err);
            wx.showModal({
              title: '保存失败',
              content: '请检查相册权限设置',
              showCancel: false
            });
          }
        });
      },
      fail: (err) => {
        console.error(`Canvas导出失败:`, err);
        wx.hideLoading();
        wx.showToast({
          title: '导出失败',
          icon: 'none'
        });
      }
    }, this);
  },

  /**
   * 导出tab截图
   */
  exportTabScreenshot(tabIndex, tabName) {
    wx.hideLoading();
    
    // 生成文本报告
    this.generateTextReport(tabIndex, tabName).then((reportText) => {
      // 显示报告内容供用户复制
      wx.showModal({
        title: `${tabName}报告`,
        content: reportText,
        confirmText: '复制',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            wx.setClipboardData({
              data: reportText,
              success: () => {
                wx.showToast({
                  title: '报告已复制到剪贴板',
                  icon: 'success'
                });
              }
            });
          }
        }
      });
    });
  },

  /**
   * 生成文本报告
   */
  async generateTextReport(tabIndex, tabName) {
    const timeRange = this.data.visualizationData.timeRange;
    const timeRangeText = `${timeRange.startYear}年${timeRange.startMonth}月 至 ${timeRange.endYear}年${timeRange.endMonth}月`;
    
    let content = `📊 ${tabName}报告\n`;
    content += `📅 时间范围: ${timeRangeText}\n`;
    content += `🕐 生成时间: ${new Date().toLocaleString()}\n\n`;
    
    if (tabIndex === 0) {
      // 周期趋势报告
      const cycleTrendData = this.data.visualizationData.cycleTrendData;
      const statisticsData = this.data.visualizationData.statisticsData;
      
      content += `📈 周期趋势分析\n`;
      content += `• 平均周期: ${statisticsData.averageCycle}天\n`;
      content += `• 最短周期: ${cycleTrendData.minCycle || '--'}天\n`;
      content += `• 最长周期: ${cycleTrendData.maxCycle || '--'}天\n`;
      content += `• 平均经期: ${statisticsData.cycleLength}天\n`;
      content += `• 最短经期: ${cycleTrendData.minPeriod || '--'}天\n`;
      content += `• 最长经期: ${cycleTrendData.maxPeriod || '--'}天\n`;
      content += `• 记录总天数: ${statisticsData.recordDays}天\n\n`;
      
      if (cycleTrendData.dataPoints && cycleTrendData.dataPoints.length > 0) {
        content += `📋 详细记录:\n`;
        cycleTrendData.dataPoints.forEach((point, index) => {
          content += `${index + 1}. ${point.date} - 周期${point.cycleLength}天, 经期${point.periodLength}天\n`;
        });
      }
    } else if (tabIndex === 1) {
      // 预测准确性报告
      const predictionData = this.data.visualizationData.predictionAccuracyData;
      const statisticsData = this.data.visualizationData.statisticsData;
      
      content += `🎯 预测准确性分析\n`;
      content += `• 预测准确率: ${statisticsData.predictionAccuracy}%\n`;
      content += `• 精确预测次数: ${predictionData.exactCount || 0}次\n`;
      content += `• 平均误差: ${predictionData.averageError || 0}天\n`;
      content += `• 最大误差: ${predictionData.maxError || 0}天\n\n`;
      
      if (predictionData.dataPoints && predictionData.dataPoints.length > 0) {
        content += `📋 预测记录:\n`;
        predictionData.dataPoints.forEach((point, index) => {
          const trend = point.difference > 0 ? '预测偏高' : point.difference < 0 ? '预测偏低' : '预测准确';
          content += `${index + 1}. ${point.date} - 差值${point.difference}天 (${trend})\n`;
        });
      }
    } else {
      // 智能预测报告
      const predictionData = this.data.visualizationData.predictionData;
      
      content += `🔮 智能预测分析\n`;
      content += `• 下次经期: ${predictionData.nextPeriod || '计算中...'}\n`;
      content += `• 下次排卵: ${predictionData.nextOvulation || '计算中...'}\n`;
      content += `• 易孕窗口: ${predictionData.fertileWindow || '计算中...'}\n\n`;
      
      if (predictionData.timeToNext) {
        content += `⏰ 倒计时:\n`;
        if (predictionData.timeToNext.period) {
          content += `• 距离下次经期: ${predictionData.timeToNext.period}\n`;
        }
        if (predictionData.timeToNext.ovulation) {
          content += `• 距离下次排卵: ${predictionData.timeToNext.ovulation}\n`;
        }
        if (predictionData.timeToNext.fertile) {
          content += `• 距离易孕期: ${predictionData.timeToNext.fertile}\n`;
        }
      }
    }
    
    content += `\n📱 由经期管理器生成`;
    
    return content;
  },

  /**
   * 导出完整报告
   */
  async exportFullReport() {
    wx.showLoading({ title: '生成完整报告中...' });
    
    try {
      const timeRange = this.data.visualizationData.timeRange;
      const timeRangeText = `${timeRange.startYear}年${timeRange.startMonth}月 至 ${timeRange.endYear}年${timeRange.endMonth}月`;
      
      let fullReport = `📊 经期健康分析完整报告\n`;
      fullReport += `📅 报告时间范围: ${timeRangeText}\n`;
      fullReport += `🕐 生成时间: ${new Date().toLocaleString()}\n`;
      fullReport += `${'='.repeat(40)}\n\n`;
      
      // 添加各个模块的报告
      const trendReport = await this.generateTextReport(0, '周期趋势');
      const accuracyReport = await this.generateTextReport(1, '预测准确性');
      const predictionReport = await this.generateTextReport(2, '智能预测');
      
      fullReport += trendReport + '\n\n';
      fullReport += accuracyReport + '\n\n';
      fullReport += predictionReport;
      
      wx.hideLoading();
      
      // 显示完整报告
      wx.showModal({
        title: '完整报告',
        content: '报告已生成，点击复制获取完整内容',
        confirmText: '复制报告',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            wx.setClipboardData({
              data: fullReport,
              success: () => {
                wx.showToast({
                  title: '完整报告已复制',
                  icon: 'success',
                  duration: 2000
                });
              }
            });
          }
        }
      });
      
    } catch (error) {
      console.error('生成完整报告失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '报告生成失败',
        icon: 'none'
      });
    }
  },

  /**
   * 计算距离指定日期的天数
   */
  calculateDaysTo(dateStr) {
    const today = new Date();
    const targetDate = new Date(dateStr);
    const diffTime = targetDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  },

  // ==================== 爱爱记录相关方法 ====================

  /**
   * 显示爱爱记录面板
   */
  showIntimacyPanel(event) {
    const date = event.currentTarget.dataset.date || this.data.selectedDate;
    if (!date) {
      console.error('❌ 爱爱记录面板：未找到日期');
      return;
    }
    
    console.log('🔥 显示爱爱记录面板，日期:', date);
    this.setData({
      'intimacyData.selectedDate': date,
      'intimacyData.showRecordPanel': true
    });
    this.loadIntimacyRecords(date);
  },

  /**
   * 隐藏爱爱记录面板
   */
  hideIntimacyPanel() {
    this.setData({
      'intimacyData.showRecordPanel': false,
      'intimacyData.showAddPanel': false,
      'intimacyData.showEditPanel': false,
      'intimacyData.showContraceptionDropdown': false,
      'intimacyData.editingRecord': null
    });
  },

  /**
   * 加载指定日期的爱爱记录
   */
  async loadIntimacyRecords(date) {
    try {
      await this.intimacyDataService.ensureInitialized();
      const records = this.intimacyDataService.getRecordsByDate(date);
      this.setData({
        'intimacyData.dayRecords': records
      });
    } catch (error) {
      console.error('❌ 加载爱爱记录失败:', error);
      wx.showToast({
        title: '加载记录失败',
        icon: 'error'
      });
    }
  },

  /**
   * 切换添加爱爱记录面板（下拉展开）
   */
  toggleAddIntimacyPanel() {
    const currentShow = this.data.intimacyData.showAddPanel;
    this.setData({
      'intimacyData.showAddPanel': !currentShow,
      'intimacyData.editingRecord': null,
      'intimacyData.newRecord': {
        contraceptionId: 1
      }
    });
  },

  /**
   * 显示添加爱爱记录面板
   */
  showAddIntimacyPanel() {
    this.setData({
      'intimacyData.showAddPanel': true,
      'intimacyData.editingRecord': null,
      'intimacyData.newRecord': {
        contraceptionId: 1
      }
    });
  },

  /**
   * 显示编辑爱爱记录面板（弹窗）
   */
  showEditIntimacyPanel(e) {
    const recordId = e.currentTarget.dataset.recordId;
    const record = this.data.intimacyData.dayRecords.find(r => r.id === recordId);
    
    if (record) {
      this.setData({
        'intimacyData.showEditPanel': true,
        'intimacyData.editingRecord': record,
        'intimacyData.newRecord': {
          contraceptionId: record.contraceptionId
        }
      });
    }
  },

  /**
   * 隐藏添加面板
   */
  hideAddIntimacyPanel() {
    this.setData({
      'intimacyData.showAddPanel': false,
      'intimacyData.showContraceptionDropdown': false,
      'intimacyData.editingRecord': null
    });
  },

  /**
   * 隐藏编辑面板
   */
  hideEditIntimacyPanel() {
    this.setData({
      'intimacyData.showEditPanel': false,
      'intimacyData.editingRecord': null
    });
  },

  /**
   * 切换避孕方式下拉框
   */
  toggleContraceptionDropdown() {
    const currentShow = this.data.intimacyData.showContraceptionDropdown;
    this.setData({
      'intimacyData.showContraceptionDropdown': !currentShow
    });
    
    // 如果是展开，检查是否需要调整方向
    if (!currentShow) {
      this.checkDropdownPosition();
    }
  },

  /**
   * 检查下拉框位置，避免超出屏幕
   */
  checkDropdownPosition() {
    // 在小程序中，我们通过CSS媒体查询和样式来处理
    // 这里主要是为了在需要时触发重新计算
    const query = wx.createSelectorQuery();
    query.select('.dropdown-container').boundingClientRect();
    query.exec((res) => {
      if (res[0]) {
        const rect = res[0];
        const windowHeight = wx.getSystemInfoSync().windowHeight;
        const safeBottom = windowHeight - 100; // 预留100rpx安全距离
        
        // 如果下拉框会超出底部，可以通过类名控制向上展开
        if (rect.bottom > safeBottom) {
          // 这里可以通过设置特殊状态来控制样式
          console.log('下拉框可能超出底部，建议向上展开');
        }
      }
    });
  },

  /**
   * 选择避孕方式
   */
  selectContraception(e) {
    const contraceptionId = parseInt(e.currentTarget.dataset.id);
    this.setData({
      'intimacyData.newRecord.contraceptionId': contraceptionId,
      'intimacyData.showContraceptionDropdown': false
    });
  },

  /**
   * 原有的picker选择避孕方式（兼容）
   */
  onContraceptionChange(e) {
    const contraceptionId = parseInt(e.detail.value);
    this.setData({
      'intimacyData.newRecord.contraceptionId': contraceptionId
    });
  },


  /**
   * 保存爱爱记录
   */
  async saveIntimacyRecord() {
    try {
      const { selectedDate, newRecord, editingRecord } = this.data.intimacyData;
      
      const recordData = {
        date: selectedDate,
        contraceptionId: newRecord.contraceptionId
      };

      if (editingRecord) {
        // 更新现有记录
        await this.intimacyDataService.updateRecord(editingRecord.id, recordData);
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        });
      } else {
        // 添加新记录
        await this.intimacyDataService.addRecord(recordData);
        wx.showToast({
          title: '添加成功',
          icon: 'success'
        });
      }

      // 重新加载记录
      await this.loadIntimacyRecords(selectedDate);
      
      // 更新日历显示
      await this.loadCalendarData();
      
      // 隐藏添加面板
      this.hideAddIntimacyPanel();

    } catch (error) {
      console.error('❌ 保存爱爱记录失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
  },

  /**
   * 删除爱爱记录
   */
  async deleteIntimacyRecord(e) {
    const recordId = e.currentTarget.dataset.recordId;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await this.intimacyDataService.deleteRecord(recordId);
            
            // 重新加载记录
            await this.loadIntimacyRecords(this.data.intimacyData.selectedDate);
            
            // 更新日历显示
            await this.loadCalendarData();
            
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
          } catch (error) {
            console.error('❌ 删除爱爱记录失败:', error);
            wx.showToast({
              title: '删除失败',
              icon: 'error'
            });
          }
        }
      }
    });
  },

  /**
   * 点击日历日期时检查爱爱记录
   */
  async checkIntimacyRecords(date) {
    try {
      await this.intimacyDataService.ensureInitialized();
      return this.intimacyDataService.hasRecordsOnDate(date);
    } catch (error) {
      console.error('❌ 检查爱爱记录失败:', error);
      return false;
    }
  }
});