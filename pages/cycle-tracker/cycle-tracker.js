// pages/cycle-tracker/cycle-tracker.js
const CalculatorDatetime = require('../../services/calculator-datetime');
const configManager = require('../../services/config-manager');

Page({
  data: {
    activeTab: 'calendar',
    todayInfo: { weekday: '', date: '', status: '', probability: '' },
    predictions: { nextPeriod: '', ovulation: '', fertileWindow: '' },
    calendar: { year: 0, month: 0, days: [] },
    settings: { lastPeriod: '', cycleLength: 28 },
    // 记录
    flowOptions: ['极少','较少','适中','较多','很多'],
    moodOptions: ['平稳','开心','易怒','焦虑','低落'],
    opkOptions: ['未测','阴性','弱阳','强阳','峰值'],
    sexOptions: ['无','有（避孕）','有（未避孕）'],
    record: { flowIndex: 2, pain: 3, moodIndex: 0, bbt: '', weight: '', sleep: '', water: '', opkIndex: 0, note: '' },
    reminders: { periodStart: { enabled: true, time: '11:00' }, ovulation: { enabled: false, time: '09:00' }, pms: { enabled: false, time: '20:00' }, pill: { enabled: false, time: '21:00' } },
    stats: { avgCycle: 29, avgPeriod: 5 },
    _mcConfig: null,
    dayEditor: { show: false, date: '', sexIndex: 0, note: '' },
    chartTip: { show:false, left:0, top:0, lines:[] },
    cycleCollapsed: true,
    inlineEditor: { show: false, collapsed: false, date: '', sexIndex: 0, note: '' },
    selectedDate: ''
  },

  async onLoad() {
    this.calculator = new CalculatorDatetime();
    const now = new Date();
    const weekdays = ['周日','周一','周二','周三','周四','周五','周六'];
    const settings = this.loadSettings();
    this.setData({ 'todayInfo.weekday': weekdays[now.getDay()], 'todayInfo.date': `${now.getMonth()+1}月${now.getDate()}日`, settings, selectedDate: this.formatDate(now) });
    await this.ensureConfig();
    this.recomputeAll(now.getFullYear(), now.getMonth()+1);
  },

  // 顶部导航切换
  switchTopTab(e){ this.setData({ activeTab: e.currentTarget.dataset.tab }); if(e.currentTarget.dataset.tab==='analysis'){ this.drawChart(); } },
  
  // 新增：展开/收起环形概览
  toggleCycle(){ this.setData({ cycleCollapsed: !this.data.cycleCollapsed }); },

  // ----------------- 配置与保存 -----------------
  loadSettings(){
    try{ const s = wx.getStorageSync('cycle_settings') || {}; return { lastPeriod: s.lastPeriod || this.formatDate(new Date()), cycleLength: Number(s.cycleLength) || 28 }; }catch(e){ return { lastPeriod: this.formatDate(new Date()), cycleLength: 28 }; }
  },
  saveSettings(){ wx.setStorageSync('cycle_settings', this.data.settings); },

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
    if (this.data.activeTab === 'analysis') {
      this.drawChart();
    }
  },

  updatePredictions(){
    const { lastPeriod, cycleLength } = this.data.settings;
    try{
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

  updateTodayInfo(){
    const { lastPeriod, cycleLength } = this.data.settings;
    try{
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
    const cfg = this.data._mcConfig; const { lastPeriod, cycleLength } = this.data.settings; const periodDays = cfg.cycleParameters.menstrualPeriod.duration.average;
    const first = new Date(year, month-1, 1); const startWeek = first.getDay(); const daysInMonth = new Date(year, month, 0).getDate();
    const ranges = this.generateRangesAroundMonth(year, month, lastPeriod, cycleLength, periodDays, cfg);
    const days = []; for (let i=0;i<startWeek;i++) days.push({ date: '', day: '', type: 'empty' });
    const flagsMap = wx.getStorageSync('day_flags') || {};
    for (let d=1; d<=daysInMonth; d++) {
      const date = new Date(year, month-1, d);
      const key = this.formatDate(date);
      const type = this.classifyDate(date, ranges);
      const flg = flagsMap[key] || {};
      const sexIndex = Number(flg.sexIndex||0);
      const sexType = sexIndex===2 ? 'unprotected' : (sexIndex===1 ? 'protected' : '');
      days.push({ date: key, day: d, type, isToday: this.isToday(year,month,d), selected: key===this.data.selectedDate, markerSex: sexIndex>0, markerNote: !!flg.note, sexType });
    }
    this.setData({ calendar: { year, month, days } });
  },

  generateRangesAroundMonth(year, month, lastPeriod, cycleLength, periodDays, cfg){
    const firstDay = new Date(year, month-1, 1); const lastDay = new Date(year, month, 0); const lp = new Date(lastPeriod); const ranges = [];
    let start = new Date(lp); while (start.getTime() + cycleLength*86400000 > firstDay.getTime()) { start.setDate(start.getDate()-cycleLength); }
    while (start.getTime() <= lastDay.getTime()+cycleLength*86400000) {
      const periodStart = new Date(start); const periodEnd = new Date(start); periodEnd.setDate(periodEnd.getDate()+periodDays-1);
      const nextPeriod = new Date(start); nextPeriod.setDate(nextPeriod.getDate()+cycleLength);
      const ovulation = new Date(nextPeriod); ovulation.setDate(ovulation.getDate()-cfg.ovulationDay.default);
      const fertileStart = new Date(ovulation); fertileStart.setDate(fertileStart.getDate()-cfg.fertileWindow.beforeOvulation);
      const fertileEnd = new Date(ovulation); fertileEnd.setDate(fertileEnd.getDate()+cfg.fertileWindow.afterOvulation);
      ranges.push({ periodStart, periodEnd, ovulation, fertileStart, fertileEnd }); start.setDate(start.getDate()+cycleLength);
    }
    return ranges;
  },

  classifyDate(date, ranges){ for (const r of ranges){ if (date>=r.periodStart && date<=r.periodEnd) return 'period'; if (this.isSameDay(date, r.ovulation)) return 'ovulation'; if (date>=r.fertileStart && date<=r.fertileEnd) return 'fertile'; } return 'safe'; },
  isToday(y,m,d){ const t = new Date(); return t.getFullYear()===y && (t.getMonth()+1)===m && t.getDate()===d; },
  isSameDay(a,b){ return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); },
  formatDate(d){ const m=d.getMonth()+1, day=d.getDate(); return `${d.getFullYear()}-${m<10?'0'+m:m}-${day<10?'0'+day:day}`; },

  prevMonth(){ const { year, month } = this.data.calendar; const date = new Date(year, month-2, 1); this.recomputeAll(date.getFullYear(), date.getMonth()+1); },
  nextMonth(){ const { year, month } = this.data.calendar; const date = new Date(year, month, 1); this.recomputeAll(date.getFullYear(), date.getMonth()+1); },
  onDayTap(e){
    const date = e.currentTarget.dataset.date; if(!date) return;
    const map = wx.getStorageSync('day_flags') || {};
    const cur = map[date] || { sexIndex: 0, note: '' };
    // 更新选中态并展开内联编辑栏
    this.setData({ selectedDate: date });
    const days = (this.data.calendar.days||[]).map(d=> ({ ...d, selected: d.date === date }));
    this.setData({ 'calendar.days': days, inlineEditor: { show: true, collapsed: false, date, sexIndex: cur.sexIndex||0, note: cur.note||'' } });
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
      map[date] = { sexIndex, note };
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
  },
  switchTab(e){ this.setData({ activeTab: e.currentTarget.dataset.tab }); },

  // ----------------- 记录交互 -----------------
  onRecordPicker(e){ const field = e.currentTarget.dataset.field; this.setData({ [`record.${field}`]: Number(e.detail.value) }); },
  onRecordSlider(e){ const field = e.currentTarget.dataset.field; this.setData({ [`record.${field}`]: Number(e.detail.value) }); },
  onRecordInput(e){ const field = e.currentTarget.dataset.field; this.setData({ [`record.${field}`]: e.detail.value }); },
  saveRecord(){ try{ const all = wx.getStorageSync('cycle_records') || []; const today = this.formatDate(new Date()); const rec = { date: today, ...this.data.record }; const rest = all.filter(r=>r.date!==today); rest.push(rec); wx.setStorageSync('cycle_records', rest); this.updateTodayInfo(); if(this.data.activeTab==='analysis'){ this.drawChart(); } wx.showToast({ title: '已保存', icon: 'success' }); }catch(e){ wx.showToast({ title:'保存失败', icon:'error' }); } },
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

  exportPDF(){
    try{
      wx.canvasToTempFilePath({
        canvasId:'lineChart',
        quality:1,
        success:res=>{
          const fs = wx.getFileSystemManager();
          const imgPath = `${wx.env.USER_DATA_PATH}/analysis.png`;
          fs.copyFileSync(res.tempFilePath, imgPath);
          wx.showModal({ title:'导出完成', content:`图表已保存为图片:\n${imgPath}\n如需PDF可在系统中转换。`, showCancel:false });
        },
        fail:()=> wx.showToast({ title:'导出失败', icon:'error' })
      }, this);
    }catch(e){ wx.showToast({ title:'导出失败', icon:'error' }); }
  },

  // ----------------- 设置与提醒 -----------------
  toggleReminder(e){ const key = e.currentTarget.dataset.key; const enabled = e.detail.value; this.setData({ [`reminders.${key}.enabled`]: enabled }); },
  onSettingDateChange(e){ const field = e.currentTarget.dataset.field; this.setData({ [`settings.${field}`]: e.detail.value }); this.saveSettings(); const { year, month } = this.data.calendar; this.recomputeAll(year, month); },
  onSettingInput(e){ const field = e.currentTarget.dataset.field; const v = Number(e.detail.value || 0) || 28; this.setData({ [`settings.${field}`]: v }); this.saveSettings(); const { year, month } = this.data.calendar; this.recomputeAll(year, month); },

  onRecordPeriod(){ const today = this.formatDate(new Date()); this.setData({ 'settings.lastPeriod': today }); this.saveSettings(); const { year, month } = this.data.calendar; this.recomputeAll(year, month); wx.showToast({ title: '已记录为末次月经', icon: 'success' }); }
});