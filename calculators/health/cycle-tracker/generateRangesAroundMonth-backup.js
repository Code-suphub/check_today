// 备份原始的 generateRangesAroundMonth 方法实现
// 日期：2024-12-19

function generateRangesAroundMonth(year, month, lastPeriod, cycleLength, periodDays, cfg){
  try {
    const firstDay = new Date(year, month-1, 1); 
    const lastDay = new Date(year, month, 0); 
    
    // 验证 lastPeriod 格式
    if (!this.isValidDate(lastPeriod)) {
      console.warn('无效的末次月经日期，使用默认日期:', lastPeriod);
      lastPeriod = this.formatDate(new Date()); // 使用今天作为默认
    }
    
    // 检查是否启用智能预测
    const smartPredictionEnabled = this.data.privacySettings.smartPrediction;
    
    const lp = new Date(lastPeriod); 
    const ranges = [];
    
    // 如果关闭智能预测，只返回实际经期记录（手动标记的）
    if (!smartPredictionEnabled) {
      // 从存储中获取手动标记的经期记录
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
      
      // 根据手动标记构建范围
      const periodStarts = periodRecords.filter(r => r.type === 'start').map(r => r.date).sort();
      const periodEnds = periodRecords.filter(r => r.type === 'end').map(r => r.date).sort();
      
      for (let i = 0; i < periodStarts.length; i++) {
        const startDate = new Date(periodStarts[i]);
        const endDate = periodEnds[i] ? new Date(periodEnds[i]) : new Date(startDate.getTime() + (periodDays - 1) * 86400000);
        
        // 计算易孕期范围（排卵日前5天+后1天）
        const nextPeriod = new Date(startDate.getTime() + cycleLength * 86400000);
        const ovulation = new Date(nextPeriod.getTime() - cfg.ovulationDay.default * 86400000);
        const fertileStart = new Date(ovulation.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
        const fertileEnd = new Date(ovulation.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
        
        // 检查是否在当前月份范围内
        if (startDate <= lastDay && endDate >= firstDay) {
                  ranges.push({ 
        periodStart: startDate, 
        periodEnd: endDate, 
        ovulation: ovulation, // 手动模式也显示排卵期
        fertileStart: fertileStart, 
        fertileEnd: fertileEnd, 
        isAnchor: true // 手动标记都是实际经期
      });
      
      console.log('手动模式生成的范围:', {
        periodStart: this.formatDate(startDate),
        periodEnd: this.formatDate(endDate),
        ovulation: this.formatDate(ovulation),
        fertileStart: this.formatDate(fertileStart),
        fertileEnd: this.formatDate(fertileEnd)
      });
      
      // 调试：检查后安全期的计算
      const nextPeriod = new Date(startDate.getTime() + cycleLength * 86400000);
      const safeAfterStart = new Date(fertileEnd.getTime() + 86400000); // 易孕期结束后一天
      const safeAfterEnd = new Date(nextPeriod.getTime() - 86400000); // 下次经期前一天
      console.log('手动模式后安全期范围:', {
        start: this.formatDate(safeAfterStart),
        end: this.formatDate(safeAfterEnd),
        days: Math.round((safeAfterEnd - safeAfterStart) / 86400000)
      });
        }
      }
      
      // 如果智能预测模式下有设置，也添加到范围中
      if (this.data.privacySettings.smartPrediction && this.data.settings.lastPeriod) {
        const lpDate = new Date(this.data.settings.lastPeriod);
        const endDate = this.data.settings.periodEndDate ? 
          new Date(this.data.settings.periodEndDate) : 
          new Date(lpDate.getTime() + (periodDays - 1) * 86400000);
        
        // 计算易孕期范围
        const nextPeriod = new Date(lpDate.getTime() + cycleLength * 86400000);
        const ovulation = new Date(nextPeriod.getTime() - cfg.ovulationDay.default * 86400000);
        const fertileStart = new Date(ovulation.getTime() - cfg.fertileWindow.beforeOvulation * 86400000);
        const fertileEnd = new Date(ovulation.getTime() + cfg.fertileWindow.afterOvulation * 86400000);
        
        if (lpDate <= lastDay && endDate >= firstDay) {
          ranges.push({ 
            periodStart: lpDate, 
            periodEnd: endDate, 
            ovulation: ovulation,
            fertileStart: fertileStart, 
            fertileEnd: fertileEnd, 
            isAnchor: true
          });
          
                  console.log('智能预测模式生成的范围:', {
        periodStart: this.formatDate(lpDate),
        periodEnd: this.formatDate(endDate),
        ovulation: this.formatDate(ovulation),
        fertileStart: this.formatDate(fertileStart),
        fertileEnd: this.formatDate(fertileEnd)
      });
      
      // 调试：检查后安全期的计算
      const safeAfterStart = new Date(fertileEnd.getTime() + 86400000); // 易孕期结束后一天
      const safeAfterEnd = new Date(nextPeriod.getTime() - 86400000); // 下次经期前一天
      console.log('后安全期范围:', {
        start: this.formatDate(safeAfterStart),
        end: this.formatDate(safeAfterEnd),
        days: Math.round((safeAfterEnd - safeAfterStart) / 86400000)
      });
        }
      }
      
      return ranges;
    }
    
    // 智能预测模式：改进的预测逻辑
    const today = new Date();
    let start = new Date(lp); 
    
    // 向前计算到月份开始前
    while (start.getTime() + cycleLength*86400000 > firstDay.getTime()) { 
      start.setDate(start.getDate()-cycleLength); 
    }
    
    while (start.getTime() <= lastDay.getTime()+cycleLength*86400000) {
      const periodStart = new Date(start); 
      const periodEnd = new Date(start); 
      periodEnd.setDate(periodEnd.getDate()+periodDays-1);
      const nextPeriod = new Date(start); 
      nextPeriod.setDate(nextPeriod.getDate()+cycleLength);
      const ovulation = new Date(nextPeriod); 
      ovulation.setDate(ovulation.getDate()-cfg.ovulationDay.default);
      const fertileStart = new Date(ovulation); 
      fertileStart.setDate(fertileStart.getDate()-cfg.fertileWindow.beforeOvulation);
      const fertileEnd = new Date(ovulation); 
      fertileEnd.setDate(fertileEnd.getDate()+cfg.fertileWindow.afterOvulation);
      
      // 改进的锚点判断：只有基准日期才是实际经期
      const isAnchor = this.isSameDay(start, lp);
      
      // 对于未来的预测，检查是否应该保持固定
      // 如果预测日期在今天之后且距离今天超过7天，则标记为预测经期
      const daysDiffFromToday = (periodStart - today) / (1000 * 60 * 60 * 24);
      const isPredicted = !isAnchor && daysDiffFromToday > 1; // 明天之后的都是预测
      
      ranges.push({ 
        periodStart, 
        periodEnd, 
        ovulation, 
        fertileStart, 
        fertileEnd, 
        isAnchor,
        isPredicted // 新增字段标记是否为预测
      });
      
      // 调试：检查后安全期的计算
      const safeAfterStart = new Date(fertileEnd.getTime() + 86400000); // 易孕期结束后一天
      const safeAfterEnd = new Date(nextPeriod.getTime() - 86400000); // 下次经期前一天
      console.log('智能预测循环后安全期范围:', {
        periodStart: this.formatDate(periodStart),
        fertileEnd: this.formatDate(fertileEnd),
        nextPeriod: this.formatDate(nextPeriod),
        safeAfterStart: this.formatDate(safeAfterStart),
        safeAfterEnd: this.formatDate(safeAfterEnd),
        days: Math.round((safeAfterEnd - safeAfterStart) / 86400000)
      }); 
      
      start.setDate(start.getDate()+cycleLength);
    }
  return ranges;
  } catch (error) {
    console.error('generateRangesAroundMonth error:', error);
    return []; // 返回空数组避免崩溃
  }
}