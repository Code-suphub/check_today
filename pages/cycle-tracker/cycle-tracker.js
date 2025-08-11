// pages/cycle-tracker/cycle-tracker.js
const CalculatorDatetime = require('../../services/calculator-datetime');
const configManager = require('../../services/config-manager');

Page({
  data: {
    activeTab: 'today',
    todayInfo: {
      weekday: '',
      date: '',
      status: '',
      probability: ''
    },
    calendar: {
      year: 0,
      month: 0,
      days: []
    },
    settings: {
      lastPeriod: '',
      cycleLength: 28
    },
    symptomChips: [
      { code: 'intercourse', name: '同房' },
      { code: 'cramp', name: '腹胀' },
      { code: 'pms', name: '经前综合征' },
      { code: 'waist', name: '腰痛' }
    ],
    reminders: {
      periodStart: { enabled: true, time: '11:00' },
      ovulation: { enabled: false, time: '20:00' }
    },
    stats: {
      avgCycle: 29,
      avgPeriod: 5
    },
    _mcConfig: null
  },

  async onLoad() {
    // 创建计算服务实例
    this.calculator = new CalculatorDatetime();

    const now = new Date();
    const weekdays = ['周日','周一','周二','周三','周四','周五','周六'];
    const settings = this.loadSettings();
    this.setData({
      'todayInfo.weekday': weekdays[now.getDay()],
      'todayInfo.date': `${now.getMonth()+1}月${now.getDate()}日`,
      settings
    });
    await this.ensureConfig();
    this.recomputeAll(now.getFullYear(), now.getMonth()+1);
  },

  loadSettings(){
    try{
      const s = wx.getStorageSync('cycle_settings') || {};
      return {
        lastPeriod: s.lastPeriod || this.formatDate(new Date()),
        cycleLength: Number(s.cycleLength) || 28
      };
    }catch(e){
      return { lastPeriod: this.formatDate(new Date()), cycleLength: 28 };
    }
  },

  saveSettings(){
    wx.setStorageSync('cycle_settings', this.data.settings);
  },

  async ensureConfig(){
    if(this.data._mcConfig) return;
    const cfgObj = await configManager.getConfig('datetime/menstrual_cycle');
    const data = (cfgObj && cfgObj.data) ? cfgObj.data : (cfgObj || {});
    // 容错并构造完整结构
    const normalAvg = (data.cycleParameters && data.cycleParameters.normalRange && data.cycleParameters.normalRange.average) || 28;
    const periodAvg = (data.cycleParameters && data.cycleParameters.menstrualPeriod && data.cycleParameters.menstrualPeriod.duration && data.cycleParameters.menstrualPeriod.duration.average) || 5;
    const ovulationDay = (data.ovulationDay && data.ovulationDay.default) || 14;
    const fwBefore = (data.fertileWindow && data.fertileWindow.beforeOvulation) || 5;
    const fwAfter = (data.fertileWindow && data.fertileWindow.afterOvulation) || 1;

    const merged = {
      cycleParameters: {
        normalRange: { average: normalAvg },
        menstrualPeriod: { duration: { average: periodAvg } }
      },
      ovulationDay: { default: ovulationDay },
      fertileWindow: { beforeOvulation: fwBefore, afterOvulation: fwAfter }
    };

    this.setData({ _mcConfig: merged, 'stats.avgPeriod': periodAvg, 'stats.avgCycle': normalAvg });
  },

  recomputeAll(year, month){
    this.buildCalendar(year, month);
    this.updateTodayInfo();
  },

  updateTodayInfo(){
    const { lastPeriod, cycleLength } = this.data.settings;
    try{
      const res = this.calculator.calculateMenstrualCycle(lastPeriod, cycleLength);
      const cfg = this.data._mcConfig;
      const periodDays = cfg.cycleParameters.menstrualPeriod.duration.average;
      const lp = new Date(lastPeriod);
      // 找到当前周期区间
      let start = new Date(lp);
      const t = new Date();
      while(new Date(start).getTime() + cycleLength*86400000 <= t.getTime()){
        start.setDate(start.getDate()+cycleLength);
      }
      const periodStart = new Date(start);
      const periodEnd = new Date(start); periodEnd.setDate(periodEnd.getDate()+periodDays-1);
      const nextPeriod = new Date(start); nextPeriod.setDate(nextPeriod.getDate()+cycleLength);
      const ovulation = new Date(nextPeriod); ovulation.setDate(ovulation.getDate()-cfg.ovulationDay.default);
      const fertileStart = new Date(ovulation); fertileStart.setDate(fertileStart.getDate()-cfg.fertileWindow.beforeOvulation);
      const fertileEnd = new Date(ovulation); fertileEnd.setDate(fertileEnd.getDate()+cfg.fertileWindow.afterOvulation);
      const d = new Date();
      let status = '';
      let prob = '较低';
      if (d>=periodStart && d<=periodEnd){
        status = `经期第${Math.floor((d - periodStart)/86400000)+1}天`;
        prob = '< 1%';
      } else if (this.isSameDay(d, ovulation)){
        status = '排卵日';
        prob = '高';
      } else if (d>=fertileStart && d<=fertileEnd){
        status = '易孕期';
        prob = '较高';
      } else if (d<periodStart){
        const days = Math.ceil((periodStart - d)/86400000);
        status = `距离生理期还有 ${days} 天`;
      } else {
        const days = Math.ceil((nextPeriod - d)/86400000);
        status = `距离下次月经 ${days} 天`;
      }
      this.setData({ 'todayInfo.status': status, 'todayInfo.probability': `受孕机会：${prob}` });
    }catch(err){
      console.warn('updateTodayInfo error', err);
    }
  },

  async buildCalendar(year, month) {
    const cfg = this.data._mcConfig;
    const { lastPeriod, cycleLength } = this.data.settings;
    const periodDays = cfg.cycleParameters.menstrualPeriod.duration.average;
    const first = new Date(year, month-1, 1);
    const startWeek = first.getDay();
    const daysInMonth = new Date(year, month, 0).getDate();

    // 生成覆盖本月范围的多个周期区间
    const ranges = this.generateRangesAroundMonth(year, month, lastPeriod, cycleLength, periodDays, cfg);

    const days = [];
    for (let i=0;i<startWeek;i++) days.push({ date: '', day: '', type: 'empty' });
    for (let d=1; d<=daysInMonth; d++) {
      const date = new Date(year, month-1, d);
      const type = this.classifyDate(date, ranges);
      days.push({ date: this.formatDate(date), day: d, type, isToday: this.isToday(year,month,d) });
    }
    this.setData({ calendar: { year, month, days } });
  },

  generateRangesAroundMonth(year, month, lastPeriod, cycleLength, periodDays, cfg){
    const firstDay = new Date(year, month-1, 1);
    const lastDay = new Date(year, month, 0);
    const lp = new Date(lastPeriod);
    const ranges = [];
    // 找到最早覆盖到 firstDay 之前的周期起点
    let start = new Date(lp);
    while (start.getTime() + cycleLength*86400000 > firstDay.getTime()) {
      start.setDate(start.getDate()-cycleLength);
    }
    // 往后生成直到超过 lastDay
    while (start.getTime() <= lastDay.getTime()+cycleLength*86400000) {
      const periodStart = new Date(start);
      const periodEnd = new Date(start); periodEnd.setDate(periodEnd.getDate()+periodDays-1);
      const nextPeriod = new Date(start); nextPeriod.setDate(nextPeriod.getDate()+cycleLength);
      const ovulation = new Date(nextPeriod); ovulation.setDate(ovulation.getDate()-cfg.ovulationDay.default);
      const fertileStart = new Date(ovulation); fertileStart.setDate(fertileStart.getDate()-cfg.fertileWindow.beforeOvulation);
      const fertileEnd = new Date(ovulation); fertileEnd.setDate(fertileEnd.getDate()+cfg.fertileWindow.afterOvulation);
      ranges.push({ periodStart, periodEnd, ovulation, fertileStart, fertileEnd });
      start.setDate(start.getDate()+cycleLength);
    }
    return ranges;
  },

  classifyDate(date, ranges){
    for (const r of ranges){
      if (date>=r.periodStart && date<=r.periodEnd) return 'period';
      if (this.isSameDay(date, r.ovulation)) return 'ovulation';
      if (date>=r.fertileStart && date<=r.fertileEnd) return 'fertile';
    }
    return 'safe';
  },

  isToday(y,m,d){
    const t = new Date();
    return t.getFullYear()===y && (t.getMonth()+1)===m && t.getDate()===d;
  },
  isSameDay(a,b){
    return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
  },
  formatDate(d){ const m=d.getMonth()+1, day=d.getDate(); return `${d.getFullYear()}-${m<10?'0'+m:m}-${day<10?'0'+day:day}`; },

  prevMonth(){
    const { year, month } = this.data.calendar;
    const date = new Date(year, month-2, 1);
    this.recomputeAll(date.getFullYear(), date.getMonth()+1);
  },

  nextMonth(){
    const { year, month } = this.data.calendar;
    const date = new Date(year, month, 1);
    this.recomputeAll(date.getFullYear(), date.getMonth()+1);
  },

  onDayTap(e){
    const date = e.currentTarget.dataset.date;
    if (!date) return;
    wx.showToast({ title: date, icon: 'none' });
  },

  switchTab(e){
    this.setData({ activeTab: e.currentTarget.dataset.tab });
  },

  onRecordPeriod(){
    const today = this.formatDate(new Date());
    this.setData({ 'settings.lastPeriod': today });
    this.saveSettings();
    const { year, month } = this.data.calendar;
    this.recomputeAll(year, month);
    wx.showToast({ title: '已记录为末次月经', icon: 'success' });
  },

  toggleSymptom(e){
    wx.showToast({ title: '记录 '+ e.currentTarget.dataset.code, icon: 'none' });
  },

  toggleReminder(e){
    const key = e.currentTarget.dataset.key;
    const enabled = e.detail.value;
    this.setData({ [`reminders.${key}.enabled`]: enabled });
  },

  onSettingDateChange(e){
    const field = e.currentTarget.dataset.field;
    this.setData({ [`settings.${field}`]: e.detail.value });
    this.saveSettings();
    const { year, month } = this.data.calendar;
    this.recomputeAll(year, month);
  },

  onSettingInput(e){
    const field = e.currentTarget.dataset.field;
    const v = Number(e.detail.value || 0) || 28;
    this.setData({ [`settings.${field}`]: v });
    this.saveSettings();
    const { year, month } = this.data.calendar;
    this.recomputeAll(year, month);
  }
});