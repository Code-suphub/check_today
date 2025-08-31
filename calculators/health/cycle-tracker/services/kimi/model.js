class KimiModel {
  constructor({ 
    id = '', 
    startDate = '', 
    endDate = '', 
    isReal = true, 
    ovulationReal = null 
  } = {}) {
    this.id = id || `${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Date.now()}`;
    this.startDate = startDate;
    this.endDate = endDate;
    this.length = endDate ? Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000) + 1 : 1;
    this.isReal = isReal;           // true = 用户手动输入
    this.ovulationReal = ovulationReal; // 用户手动输入的排卵日；null = 未输入
    this.updatedAt = Date.now();    // 时间戳，方便回滚
  }

  // 是否进行中（有开始无结束）
  isOngoing() {
    return this.startDate && !this.endDate;
  }

  // 是否已完成
  isCompleted() {
    return this.startDate && this.endDate;
  }

  // 更新结束日期
  setEndDate(endDate) {
    this.endDate = endDate;
    this.length = Math.ceil((new Date(endDate) - new Date(this.startDate)) / 86400000) + 1;
    this.updatedAt = Date.now();
  }
}

module.exports = KimiModel;