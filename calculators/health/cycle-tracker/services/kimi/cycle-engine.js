// cycle-engine.js
const dayjs = require('dayjs');
const isoWeek = require('dayjs/plugin/isoWeek');
const isBetween = require('dayjs/plugin/isBetween');
dayjs.extend(isoWeek);
dayjs.extend(isBetween);

const STORAGE_KEY = 'CYCLE_RECORDS_V2';
const AVG_CYCLE_LEN = 28; // 预测默认周期长度
const AVG_PERIOD_LEN = 5; // 预测默认经期长度

/* ========= 对外暴露 ========= */
module.exports = {
  addPeriodStart,      // 用户点击“经期开始”
  addPeriodEnd,        // 用户点击“经期结束”
  queryDayState,       // 日历格子查询
  listRecords,         // 调试/回滚用
  rollback             // 回滚到指定 id 之前（可选）
};

// ---------- 存储 ----------
function _load() {
    return wx.getStorageSync(STORAGE_KEY) || [];
  }
  function _save(list) {
    wx.setStorageSync(STORAGE_KEY, list);
  }
  
  // ---------- 唯一 id ----------
  function _genId(dateStr) {
    const prefix = dateStr.replace(/-/g, '');
    const list = _load();
    const seq = list.filter(r => r.id.startsWith(prefix)).length + 1;
    return `${prefix}-${seq.toString().padStart(3, '0')}`;
  }
  
  // ---------- 计算排卵日 ----------
  function _predictOvulation(startDate, cycleLen) {
    // 排卵日 = 下次经期开始 - 14
    return dayjs(startDate).add(cycleLen - 14, 'day').format('YYYY-MM-DD');
  }
  
  // ---------- 生成预测经期 ----------
  function _genPredicted(prevRealEnd, cycleLen = AVG_CYCLE_LEN, periodLen = AVG_PERIOD_LEN) {
    const start = dayjs(prevRealEnd).add(1, 'day');
    const end   = start.add(periodLen - 1, 'day');
    return {
      id: _genId(start.format('YYYY-MM-DD')),
      startDate: start.format('YYYY-MM-DD'),
      endDate  : end.format('YYYY-MM-DD'),
      length   : periodLen,
      isReal   : false,
      ovulationReal: null,
      updatedAt: Date.now()
    };
  }
  
  // ---------- 缩放预测经期 ----------
  function _scaleFake(fakeRec, prevEnd, nextStart) {
    const maxLen = dayjs(nextStart).diff(prevEnd, 'day') - 1;
    if (maxLen < 1) return null; // 太短，直接删除
  
    const oldLen = fakeRec.length;
    const k = maxLen / oldLen;
  
    // 保证每个阶段至少 1 天
    const newLen = Math.min(maxLen, Math.max(1, Math.round(oldLen * k)));
    const newEnd = dayjs(fakeRec.startDate).add(newLen - 1, 'day');
  
    return {
      ...fakeRec,
      endDate: newEnd.format('YYYY-MM-DD'),
      length : newLen,
      updatedAt: Date.now()
    };
  }

  function addPeriodStart(dateStr) {
    let list = _load();
    // 删除今天之后的所有预测
    list = list.filter(r => r.isReal || dayjs(r.startDate).isBefore(dayjs(), 'day'));
  
    // 如果该日期已存在真实记录，直接返回
    if (list.find(r => r.startDate === dateStr && r.isReal)) return;
  
    // 插入新的真实经期（仅 startDate）
    const newRec = {
      id: _genId(dateStr),
      startDate: dateStr,
      endDate  : null,   // 未结束
      length   : null,
      isReal   : true,
      ovulationReal: null,
      updatedAt: Date.now()
    };
    list.push(newRec);
  
    // 扩散到今天
    _expandToday(list);
  
    _save(list);
  }
  function addPeriodEnd(dateStr) {
    let list = _load();
    // 找到最近一条未结束的真实经期
    const rec = [...list]
      .reverse()
      .find(r => r.isReal && !r.endDate);
    if (!rec) return; // 按钮应灰掉，理论上不会进入
  
    rec.endDate = dateStr;
    rec.length  = dayjs(dateStr).diff(dayjs(rec.startDate), 'day') + 1;
    rec.updatedAt = Date.now();
  
    // 删除后面所有预测
    list = list.filter(r => r.isReal || dayjs(r.startDate).isBefore(dayjs(rec.endDate), 'day'));
  
    // 重新预测直到未来 365 天
    _predictNext(list);
  
    _save(list);
  }

  // 把最近一条未结束的真实经期扩散到今天
function _expandToday(list) {
    const active = [...list].reverse().find(r => r.isReal && !r.endDate);
    if (!active) return;
    const today = dayjs().format('YYYY-MM-DD');
    if (dayjs(active.startDate).isAfter(today)) return;
    active.endDate = today;
    active.length  = dayjs(today).diff(dayjs(active.startDate), 'day') + 1;
    active.updatedAt = Date.now();
  }
  
  // 根据最后一条真实记录向后预测
  function _predictNext(list) {
    const reals = list.filter(r => r.isReal);
    if (!reals.length) return;
  
    // 计算平均周期长度
    let sumCycle = 0, count = 0;
    for (let i = 1; i < reals.length; i++) {
      const days = dayjs(reals[i].startDate).diff(dayjs(reals[i-1].startDate), 'day');
      sumCycle += days;
      count++;
    }
    const cycleLen = count ? Math.round(sumCycle / count) : AVG_CYCLE_LEN;
  
    let lastEnd = reals[reals.length - 1].endDate;
    if (!lastEnd) lastEnd = reals[reals.length - 1].startDate;
  
    // 向后生成 12 个月
    for (let i = 0; i < 12; i++) {
      const fake = _genPredicted(lastEnd, cycleLen);
      // 检查是否与后面的真实记录重叠
      const nextReal = reals.find(r => dayjs(r.startDate).isAfter(dayjs(fake.startDate)));
      if (nextReal) {
        const scaled = _scaleFake(fake, lastEnd, nextReal.startDate);
        if (!scaled) break;
        list.push(scaled);
        lastEnd = scaled.endDate;
      } else {
        list.push(fake);
        lastEnd = fake.endDate;
      }
    }
  }

  function queryDayState(dateStr) {
    const list = _load();
    const day  = dayjs(dateStr);
  
    // 1. 是否经期
    const period = list.find(r =>
      day.isBetween(r.startDate, r.endDate, 'day', '[]')
    );
    if (period) {
      return {
        stage: period.isReal ? 'period_real' : 'period_predict',
        recordId: period.id
      };
    }
  
    // 2. 计算所属周期区间
    let cycleStart = null;
    for (let i = 0; i < list.length; i++) {
      if (dayjs(list[i].startDate).isAfter(day)) continue;
      cycleStart = list[i];
      break;
    }
    if (!cycleStart) return { stage: 'unknown' };
  
    const cycleLen = dayjs(list.find(r => dayjs(r.startDate).isAfter(day))?.startDate || dayjs(cycleStart.startDate).add(AVG_CYCLE_LEN, 'day'))
      .diff(dayjs(cycleStart.startDate), 'day');
  
    const ovulation = cycleStart.ovulationReal || _predictOvulation(cycleStart.startDate, cycleLen);
    const ovDay = dayjs(ovulation);
  
    if (day.isSame(ovDay, 'day')) return { stage: 'ovulation' };
  
    const fertileStart = ovDay.subtract(5, 'day');
    const fertileEnd   = ovDay.add(1, 'day');
    if (day.isBetween(fertileStart, fertileEnd, 'day', '[]'))
      return { stage: 'fertile' };
  
    const periodEnd = dayjs(cycleStart.startDate).add(cycleStart.length - 1, 'day');
    if (day.isAfter(periodEnd) && day.isBefore(ovDay.subtract(6, 'day')))
      return { stage: 'pre_safe' };
  
    return { stage: 'post_safe' };
  }

  function listRecords() {
    return _load();
  }
  
  function rollback(beforeId) {
    const list = _load();
    const idx = list.findIndex(r => r.id === beforeId);
    if (idx !== -1) {
      _save(list.slice(0, idx));
    }
  }