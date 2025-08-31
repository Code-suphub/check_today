// calculators/health/menstrual-cycle-manager/index.js
// 经期管理器主页面逻辑

const PeriodDataService = require('./services/period-data-service');
const PredictionEngine = require('./services/prediction-engine');
const CalendarCalculator = require('./services/calendar-calculator');
const cycleConfig = require('./config/cycle-config');
const uiConfig = require('./config/ui-config');

Page({
  data: {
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
    
    // 经期输入面板状态
    showPeriodInputPanel: false,
    selectedDate: '',
    selectedDateInfo: null,
    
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
    canEndPeriod: false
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
      
      // 初始化年份选择器数据
      this.initYearMonthPickerData();
      
      // 创建示例数据用于测试
      await this.createSampleData();
      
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
    
    this.setData({
      'yearMonthPickerData.years': years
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
      
      // 获取当月的经期数据
      const monthStart = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
      const monthEnd = `${currentYear}-${String(currentMonth).padStart(2, '0')}-31`;
      const periodRecords = await this.periodDataService.getPeriodRecordsInRange(monthStart, monthEnd);
    
      console.log('加载日历数据 - 经期记录数量:', periodRecords.length);
      console.log('加载日历数据 - 经期记录:', periodRecords);
      
      // 生成日历数据
      const calendarDays = this.calendarCalculator.generateMonthCalendar(
        currentYear, 
        currentMonth, 
        periodRecords,
        this.periodDataService.dateIndex,
        legendVisibility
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
      const phaseDisplayName = CyclePhase.getDisplayName(phase);
    
      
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
   * 隐藏年月选择器
   */
  hideYearMonthPicker() {
    this.setData({ showYearMonthPicker: false });
  },

  /**
   * 确认年月选择
   */
  async confirmYearMonth(event) {
    const { year, month } = event.detail;
    
    this.setData({
      currentYear: year,
      currentMonth: month,
      showYearMonthPicker: false
    });
    
    await this.loadCalendarData();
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
    
    try {
      await this.periodDataService.startPeriod(date);
      wx.showToast({
        title: '经期开始记录成功',
        icon: 'success'
      });
      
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
    
    try {
      await this.periodDataService.endPeriod(date);
      wx.showToast({
        title: '经期结束记录成功',
        icon: 'success'
      });
      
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
      
      this.setData({
        selectedDateInfo: dateInfo,
        canEndPeriod: !!ongoingPeriod
      });
      console.log('更新选中日期信息 - 选中日期信息:', dateInfo);
      
    } catch (error) {
      console.error('更新选中日期信息失败:', error);
    }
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
  }
});