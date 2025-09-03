// calculators/health/menstrual-cycle-manager/services/period-data-service.js
// 经期数据服务

const StorageService = require('./storage-service');
const PeriodRecord = require('../models/period-record');
const DateIndex = require('../models/date-index');
const CyclePhase = require('../models/cycle-phase');
const DateUtils = require('../utils/date-utils');
const ValidationUtils = require('../utils/validation-utils');
const RealtimeCalculator = require('./realtime-calculator');

/**
 * 经期数据服务类
 * 管理经期记录的增删改查操作和日期索引
 */
class PeriodDataService {
  
  constructor() {
    this.storageService = new StorageService();
    this.dateIndex = new DateIndex();
    this.periodRecords = new Map();
    this.realtimeCalculator = new RealtimeCalculator();
    this.initialized = false;
  }

  /**
   * 初始化服务
   */
  async initialize() {
    if (this.initialized) return;
    
    try {
      // 加载存储的数据
      const records = await this.storageService.loadPeriodRecords();
      const indexData = await this.storageService.loadDateIndex();
      
      // 恢复经期记录
      for (const [id, recordData] of Object.entries(records)) {
        this.periodRecords.set(id, PeriodRecord.fromStorageFormat(recordData));
      }
      
      // 恢复日期索引
      this.dateIndex.fromStorageFormat(indexData);
      
      // 如果索引为空，重建索引
      if (this.dateIndex.index.size === 0 && this.periodRecords.size > 0) {
        await this.rebuildDateIndex();
      }
      
      this.initialized = true;
      console.log('经期数据服务初始化完成');
      
    } catch (error) {
      console.error('经期数据服务初始化失败:', error);
      this.initialized = true; // 即使失败也标记为已初始化，避免重复尝试
    }
  }

  /**
   * 确保服务已初始化
   */
  async ensureInitialized() {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  /**
   * 创建新的经期记录
   * @param {string} startDate 开始日期
   * @param {string} endDate 结束日期（可选）
   * @param {boolean} isManual 是否手动输入
   * @returns {Promise<PeriodRecord>} 创建的记录
   */
  async createPeriodRecord(startDate, endDate = null, isManual = true) {
    await this.ensureInitialized();
    
    // 验证输入数据
    const validation = ValidationUtils.validatePeriodRecord({
      startDate,
      endDate,
      isManualInput: isManual
    });
    
    if (!validation.isValid) {
      throw new Error(`数据验证失败: ${validation.errors.join(', ')}`);
    }
    
    // 创建记录
    const record = new PeriodRecord({
      startDate,
      endDate,
      isManualInput: isManual,
      isPredicted: !isManual,
      confidence: isManual ? 1.0 : 0.5
    });
    
    // 计算相关属性
    record.calculateDerivedProperties();
    
    // 保存记录
    this.periodRecords.set(record.id, record);
    await this.savePeriodRecords();
    
    // 清除实时计算器缓存
    this.realtimeCalculator.clearCache();
    
    // 更新日期索引
    await this.updateDateIndexForRecord(record);
    
    return record;
  }

  /**
   * 更新经期记录
   * @param {string} periodId 经期ID
   * @param {Object} updates 更新内容
   * @returns {Promise<PeriodRecord>} 更新后的记录
   */
  async updatePeriodRecord(periodId, updates) {
    await this.ensureInitialized();
    
    const record = this.periodRecords.get(periodId);
    if (!record) {
      throw new Error(`经期记录不存在: ${periodId}`);
    }
    
    // 应用更新
    Object.assign(record, updates);
    record.calculateDerivedProperties();
    
    // 验证更新后的数据
    const validation = record.validate();
    if (!validation.isValid) {
      throw new Error(`更新后数据验证失败: ${validation.errors.join(', ')}`);
    }
    
    // 保存更新
    await this.savePeriodRecords();
    
    // 清除实时计算器缓存
    this.realtimeCalculator.clearCache();
    
    // 更新日期索引
    await this.updateDateIndexForRecord(record);
    
    return record;
  }

  /**
   * 删除经期记录
   * @param {string} periodId 经期ID
   * @returns {Promise<boolean>} 是否成功
   */
  async deletePeriodRecord(periodId) {
    await this.ensureInitialized();
    
    const record = this.periodRecords.get(periodId);
    if (!record) {
      return false;
    }
    
    // 删除记录
    this.periodRecords.delete(periodId);
    await this.savePeriodRecords();
    
    // 清除实时计算器缓存
    this.realtimeCalculator.clearCache();
    
    // 删除相关的日期索引
    this.dateIndex.removeByPeriodId(periodId);
    await this.saveDateIndex();
    
    return true;
  }

  /**
   * 获取指定日期的周期信息
   * @param {string} date 日期字符串
   * @returns {Promise<Object|null>} 周期信息
   */
  async getDateCycleInfo(date) {
    await this.ensureInitialized();
    
    try {
      // 首先尝试从实际记录的日期索引中获取
      const actualInfo = this.dateIndex.getDateInfo(date);
      if (actualInfo) {
        console.log(`📊 从日期索引获取实际数据: ${date}`, actualInfo);
        return actualInfo;
      }
      
      // 如果没有实际记录，使用实时计算器获取预测信息
      const actualRecords = Array.from(this.periodRecords.values());
      const dateInfo = this.realtimeCalculator.calculateDateInfo(date, actualRecords);
      
      if (dateInfo) {
        // 为预测数据添加样式信息（基于时间判断虚实线）
        if (dateInfo.isPredicted) {
          dateInfo.isDashed = this.realtimeCalculator.isAfterToday(date);
        }
        
        console.log(`📊 实时计算预测数据: ${date}`, dateInfo);
        return dateInfo;
      }
      
      // 如果实时计算器返回null（如早于最早实际经期），尝试从月份预测数据中获取
      const yearMonth = date.substring(0, 7); // YYYY-MM格式
      const monthPredictionData = await this.getMonthPredictionData(yearMonth);
      const gapFilledInfo = monthPredictionData.phaseData.get(date);
      
      if (gapFilledInfo) {
        console.log(`📊 从空白期填补获取数据: ${date}`, gapFilledInfo);
        return gapFilledInfo;
      }
      
      return null;
    } catch (error) {
      console.error('获取日期周期信息失败:', error);
      return null;
    }
  }

  /**
   * 获取日期范围内的所有经期记录
   * @param {string} startDate 开始日期
   * @param {string} endDate 结束日期
   * @returns {Promise<PeriodRecord[]>} 经期记录数组
   */
  async getPeriodRecordsInRange(startDate, endDate) {
    await this.ensureInitialized();
    
    try {
      const records = [];
      
      for (const record of this.periodRecords.values()) {
        if (this.isRecordInRange(record, startDate, endDate)) {
          records.push(record);
        }
      }
      
      // 按开始日期排序
      return records.sort((a, b) => a.compareTo(b));
      
    } catch (error) {
      console.error('获取经期记录失败:', error);
      return [];
    }
  }

  /**
   * 开始经期记录
   * @param {string} date 开始日期
   * @returns {Promise<PeriodRecord>} 创建的记录
   */
  async startPeriod(date) {
    await this.ensureInitialized();
    
    try {
      // 只检查是否在实际经期阶段内（实际menstrual阶段不能创建新经期）
      const actualRecords = Array.from(this.periodRecords.values());
      for (const record of actualRecords) {
        if (record.isManualInput && record.startDate && record.endDate) {
          const startDate = new Date(record.startDate);
          const endDate = new Date(record.endDate);
          const targetDate = new Date(date);
          
          if (targetDate >= startDate && targetDate <= endDate) {
            throw new Error('不能在现有经期内开始新的经期');
          }
        }
      }
      
      // 如果该日期有预测数据，清除相关的预测记录（因为要用实际记录替代）
      await this.clearPredictionDataForDate(date);
      
      // 创建新的经期记录
      const record = await this.createPeriodRecord(date, null, true);
      
      // 重新计算相邻周期（新经期的创建可能影响之前经期的阶段计算）
      await this.recalculateAdjacentPeriods(record);
      
      console.log('开始经期记录成功:', record.toString());
      return record;
      
    } catch (error) {
      console.error('开始经期记录失败:', error);
      throw error;
    }
  }

  /**
   * 结束经期记录
   * @param {string} date 结束日期
   * @returns {Promise<PeriodRecord>} 更新的记录
   */
  async endPeriod(date) {
    await this.ensureInitialized();
    
    try {
      // 根据结束日期查找对应的正在进行的经期记录
      const ongoingRecord = this.findOngoingPeriod(date);
      if (!ongoingRecord) {
        throw new Error('没有找到正在进行的经期记录');
      }
      
      // 验证结束日期
      const endDate = new Date(date);
      const startDate = new Date(ongoingRecord.startDate);
      
      if (endDate < startDate) {
        throw new Error('结束日期不能早于开始日期');
      }
      
      // 检查结束日期是否与其他已存在的经期冲突
      const allRecords = Array.from(this.periodRecords.values());
      for (const record of allRecords) {
        if (record.id === ongoingRecord.id) continue; // 跳过当前正在结束的记录
        
        if (record.isManualInput && record.startDate && record.endDate) {
          const otherStart = new Date(record.startDate);
          const otherEnd = new Date(record.endDate);
          
          // 如果结束日期会与其他经期重叠，不允许
          if (endDate >= otherStart && endDate <= otherEnd) {
            throw new Error('结束日期不能与其他经期重叠');
          }
          
          // 如果结束日期在其他经期结束后，需要确保还能开始新经期
          // 这里不做限制，允许用户在任何时候结束当前经期
        }
      }
      
      // 更新记录
      const updatedRecord = await this.updatePeriodRecord(ongoingRecord.id, {
        endDate: date
      });
      
      // 重新计算相邻周期（经期结束可能影响相邻周期的阶段计算）
      await this.recalculateAdjacentPeriods(updatedRecord);
      
      console.log('结束经期记录成功:', updatedRecord.toString());
      return updatedRecord;
      
    } catch (error) {
      console.error('结束经期记录失败:', error);
      throw error;
    }
  }

  /**
   * 查找正在进行的经期记录
   * @returns {PeriodRecord|null} 正在进行的记录
   */
  findOngoingPeriod(selectedDate = null) {
    for (const record of this.periodRecords.values()) {
      if (record.isOngoing() && record.isManualInput) {
        // 如果提供了选中日期，检查日期是否在该经期的预期范围内
        if (selectedDate) {
          const recordStart = new Date(record.startDate);
          const selectedDateObj = new Date(selectedDate);
          
          // 检查选中日期是否在该经期的合理范围内（开始日期到最多15天后）
          const daysDiff = Math.floor((selectedDateObj - recordStart) / (1000 * 60 * 60 * 24));
          if (daysDiff >= 0 && daysDiff <= 15) {
            return record;
          }
        } else {
          // 如果没有提供日期，返回任何进行中的经期
          return record;
        }
      }
    }
    return null;
  }

  /**
   * 检查记录是否在指定范围内
   * @param {PeriodRecord} record 经期记录
   * @param {string} startDate 开始日期
   * @param {string} endDate 结束日期
   * @returns {boolean} 是否在范围内
   */
  isRecordInRange(record, startDate, endDate) {
    if (!record.startDate) return false;
    
    const recordStart = new Date(record.startDate);
    const recordEnd = record.endDate ? new Date(record.endDate) : new Date();
    const rangeStart = new Date(startDate);
    const rangeEnd = new Date(endDate);
    
    // 检查是否有重叠
    return !(recordEnd < rangeStart || recordStart > rangeEnd);
  }

  /**
   * 为经期记录更新日期索引
   * @param {PeriodRecord} record 经期记录
   */
  async updateDateIndexForRecord(record) {
    // 先删除该记录的旧索引
    this.dateIndex.removeByPeriodId(record.id);
    
    // 获取所有记录用于阶段计算
    const allRecords = this.getAllRecords();
    
    // 计算阶段范围
    const phaseRanges = CyclePhase.calculatePhaseRanges(record, allRecords);
    
    console.log(`更新日期索引 - 记录 ${record.id} (${record.startDate} 到 ${record.endDate})`);
    console.log('阶段范围:', phaseRanges);
    
    // 先处理除排卵期外的其他阶段
    const phaseEntries = Object.entries(phaseRanges);
    const nonOvulationPhases = phaseEntries.filter(([phase]) => phase !== CyclePhase.PHASES.OVULATION);
    const ovulationPhase = phaseEntries.find(([phase]) => phase === CyclePhase.PHASES.OVULATION);
    
    // 处理非排卵期阶段
    for (const [phase, range] of nonOvulationPhases) {
      if (range && range.start && range.end) {
        const dates = DateUtils.getDateRange(range.start, range.end);
        
        console.log(`记录 ${record.id} - 阶段 ${phase} 日期范围:`, dates);
        console.log(`记录 ${record.id} - 阶段 ${phase} 范围: ${range.start} 到 ${range.end}`);
        
        dates.forEach(date => {
          // 如果是排卵日，跳过，稍后单独处理
          if (record.ovulationDate && date === record.ovulationDate) {
            console.log(`跳过排卵日 ${date} 在阶段 ${phase} 中的设置`);
            return;
          }
          
          const dayOfCycle = CyclePhase.calculateDayOfCycle(date, record.startDate);
          
          console.log(`记录 ${record.id} - 设置日期 ${date} 为阶段 ${phase}`);
          
          this.dateIndex.addDateEntry(date, {
            periodId: record.id,
            phase: phase,
            dayOfCycle: dayOfCycle,
            isManual: record.isManualInput,
            confidence: record.confidence
          });
        });
      }
    }
    
    // 最后处理排卵期，确保优先级最高
    if (ovulationPhase) {
      const [phase, range] = ovulationPhase;
      if (range && range.start && range.end) {
        const dates = DateUtils.getDateRange(range.start, range.end);
        
        console.log(`最后处理排卵期 ${phase} 日期范围:`, dates);
        
        dates.forEach(date => {
          const dayOfCycle = CyclePhase.calculateDayOfCycle(date, record.startDate);
          
          console.log(`设置排卵日 ${date} 为排卵期，覆盖其他阶段`);
          
          this.dateIndex.addDateEntry(date, {
            periodId: record.id,
            phase: phase,
            dayOfCycle: dayOfCycle,
            isManual: record.isManualInput,
            confidence: record.confidence
          });
        });
      }
    }
    
    // 保存日期索引
    await this.saveDateIndex();
  }

  /**
   * 重建日期索引
   */
  async rebuildDateIndex() {
    console.log('重建日期索引 - 开始');
    this.dateIndex.clear();
    
    // 获取所有记录
    const allRecords = this.getAllRecords();
    console.log(`重建日期索引 - 处理 ${allRecords.length} 个记录`);
    
    // 为每个记录计算阶段范围并更新索引
    for (const record of allRecords) {
      // 删除该记录的旧索引（虽然已经clear了，但保持一致性）
      this.dateIndex.removeByPeriodId(record.id);
      
      // 计算阶段范围（传入所有记录）
      const phaseRanges = CyclePhase.calculatePhaseRanges(record, allRecords);
      
      console.log(`重建索引 - 记录 ${record.id} (${record.startDate} 到 ${record.endDate})`);
      console.log('阶段范围:', phaseRanges);
      
      // 处理阶段范围（复用现有逻辑）
      await this.processPhaseRangesForRecord(record, phaseRanges);
    }
    
    console.log('重建日期索引 - 完成，总条目数:', this.dateIndex.index.size);
  }

  /**
   * 处理记录的阶段范围
   */
  async processPhaseRangesForRecord(record, phaseRanges) {
    // 先处理除排卵期外的其他阶段
    const phaseEntries = Object.entries(phaseRanges);
    const nonOvulationPhases = phaseEntries.filter(([phase]) => phase !== CyclePhase.PHASES.OVULATION);
    const ovulationPhase = phaseEntries.find(([phase]) => phase === CyclePhase.PHASES.OVULATION);
    
    // 处理非排卵期阶段
    for (const [phase, range] of nonOvulationPhases) {
      if (range && range.start && range.end) {
        const dates = DateUtils.getDateRange(range.start, range.end);
        
        console.log(`处理阶段 - 记录 ${record.id} - 阶段 ${phase}: ${range.start} 到 ${range.end}`);
        
        dates.forEach(date => {
          // 如果是排卵日，跳过，稍后单独处理
          if (record.ovulationDate && date === record.ovulationDate) {
            return;
          }
          
          const dayOfCycle = CyclePhase.calculateDayOfCycle(date, record.startDate);
          
          this.dateIndex.addDateEntry(date, {
            periodId: record.id,
            phase: phase,
            dayOfCycle: dayOfCycle,
            isManual: record.isManualInput,
            confidence: record.confidence
          });
        });
      }
    }
    
    // 最后处理排卵期，确保优先级最高
    if (ovulationPhase) {
      const [phase, range] = ovulationPhase;
      if (range && range.start && range.end) {
        const dates = DateUtils.getDateRange(range.start, range.end);
        
        console.log(`处理排卵期 - 记录 ${record.id} - 阶段 ${phase}: ${range.start} 到 ${range.end}`);
        
        dates.forEach(date => {
          const dayOfCycle = CyclePhase.calculateDayOfCycle(date, record.startDate);
          
          this.dateIndex.addDateEntry(date, {
            periodId: record.id,
            phase: phase,
            dayOfCycle: dayOfCycle,
            isManual: record.isManualInput,
            confidence: record.confidence
          });
        });
      }
    }
  }

  /**
   * 保存经期记录到存储
   */
  async savePeriodRecords() {
    const recordsData = {};
    
    for (const [id, record] of this.periodRecords.entries()) {
      recordsData[id] = record.toStorageFormat();
    }
    
    await this.storageService.savePeriodRecords(recordsData);
  }

  /**
   * 保存日期索引到存储
   */
  async saveDateIndex() {
    const indexData = this.dateIndex.toStorageFormat();
    await this.storageService.saveDateIndex(indexData);
  }

  /**
   * 获取所有经期记录
   * @returns {PeriodRecord[]} 所有记录
   */
  getAllRecords() {
    return Array.from(this.periodRecords.values());
  }

  /**
   * 获取手动输入的记录
   * @returns {PeriodRecord[]} 手动记录
   */
  getManualRecords() {
    return this.getAllRecords().filter(record => record.isManualInput);
  }

  /**
   * 获取预测记录
   * @returns {PeriodRecord[]} 预测记录
   */
  getPredictedRecords() {
    return this.getAllRecords().filter(record => record.isPredicted);
  }

  /**
   * 设置排卵日
   * @param {string} date 排卵日期
   * @returns {Promise<void>}
   */
  async setOvulationDate(date) {
    await this.ensureInitialized();
    
    // 查找该日期所属的周期
    const dateInfo = await this.getDateCycleInfo(date);
    let targetRecord = null;
    
    if (dateInfo && dateInfo.periodId) {
      targetRecord = this.periodRecords.get(dateInfo.periodId);
    } else {
      // 如果该日期没有关联的周期，查找最近的经期记录
      const allRecords = Array.from(this.periodRecords.values())
        .filter(record => record.isManualInput)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      
      // 查找该日期可能属于的周期（在经期开始后的合理范围内）
      for (const record of allRecords) {
        const cycleStart = new Date(record.startDate);
        const cycleEnd = DateUtils.addDays(record.startDate, record.cycleLength || 28);
        const targetDate = new Date(date);
        
        if (targetDate >= cycleStart && targetDate <= new Date(cycleEnd)) {
          targetRecord = record;
          break;
        }
      }
    }
    
    if (!targetRecord) {
      throw new Error('无法找到该日期对应的经期周期');
    }
    
    // 检查是否在经期内
    const periodEnd = targetRecord.endDate || DateUtils.addDays(targetRecord.startDate, targetRecord.duration - 1);
    if (new Date(date) >= new Date(targetRecord.startDate) && new Date(date) <= new Date(periodEnd)) {
      throw new Error('不能在经期内设置排卵日');
    }
    
    // 更新排卵日
    targetRecord.ovulationDate = date;
    targetRecord.isOvulationManual = true;
    targetRecord.updatedAt = new Date().toISOString();
    
    // 重新计算相关属性
    targetRecord.calculateDerivedProperties();
    
    // 保存记录
    await this.savePeriodRecords();
    
    // 更新日期索引
    await this.updateDateIndexForRecord(targetRecord);
    
    console.log('排卵日设置成功:', date, '记录ID:', targetRecord.id);
  }

  /**
   * 修改经期开始日期
   * @param {string} periodId 经期ID
   * @param {string} newStartDate 新开始日期
   * @returns {Promise<void>}
   */
  async editPeriodStart(periodId, newStartDate) {
    await this.ensureInitialized();
    
    const record = this.periodRecords.get(periodId);
    if (!record) {
      throw new Error('经期记录不存在');
    }
    
    const oldStartDate = record.startDate;
    
    // 更新开始日期
    record.startDate = newStartDate;
    record.calculateDerivedProperties();
    
    console.log(`修改经期开始: ${oldStartDate} -> ${newStartDate}`);
    
    // 重新计算和保存
    await this.savePeriodRecords();
    await this.updateDateIndexForRecord(record);
    
    // 重新计算影响的周期范围，包括前一个周期的后安全期
    await this.recalculateAdjacentPeriods(record);
    
    // 触发智能预测
          // 实时计算，无需触发预测
  }

  /**
   * 修改经期结束日期
   * @param {string} periodId 经期ID
   * @param {string} newEndDate 新结束日期
   * @returns {Promise<void>}
   */
  async editPeriodEnd(periodId, newEndDate) {
    await this.ensureInitialized();
    
    const record = this.periodRecords.get(periodId);
    if (!record) {
      throw new Error('经期记录不存在');
    }
    
    const oldEndDate = record.endDate;
    
    // 更新结束日期
    record.endDate = newEndDate;
    record.calculateDerivedProperties();
    
    console.log(`修改经期结束: ${oldEndDate} -> ${newEndDate}`);
    
    // 重新计算和保存
    await this.savePeriodRecords();
    await this.updateDateIndexForRecord(record);
    
    // 重新计算影响的周期范围
    await this.recalculateAdjacentPeriods(record);
    
    // 触发智能预测
          // 实时计算，无需触发预测
  }

  /**
   * 修改排卵日
   * @param {string} periodId 经期ID
   * @param {string} newOvulationDate 新排卵日期
   * @returns {Promise<void>}
   */
  async editOvulationDate(periodId, newOvulationDate) {
    await this.ensureInitialized();
    
    const record = this.periodRecords.get(periodId);
    if (!record) {
      throw new Error('经期记录不存在');
    }
    
    const oldOvulationDate = record.ovulationDate;
    
    // 检查新排卵日是否在经期内
    if (newOvulationDate >= record.startDate && newOvulationDate <= record.endDate) {
      throw new Error('排卵日不能在经期内');
    }
    
    // 更新排卵日
    record.ovulationDate = newOvulationDate;
    record.isOvulationManual = true;
    record.calculateDerivedProperties();
    
    console.log(`修改排卵日: ${oldOvulationDate} -> ${newOvulationDate}`);
    
    // 重新计算和保存
    await this.savePeriodRecords();
    await this.updateDateIndexForRecord(record);
    
    // 触发智能预测（排卵日的修改也可能影响未来预测）
          // 实时计算，无需触发预测
  }

  /**
   * 重新计算相邻周期的影响
   * @param {PeriodRecord} changedRecord 变更的记录
   * @returns {Promise<void>}
   */
  async recalculateAdjacentPeriods(changedRecord) {
    // 获取所有记录并按日期排序
    const allRecords = Array.from(this.periodRecords.values())
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    
    // 找到变更记录的位置
    const changedIndex = allRecords.findIndex(r => r.id === changedRecord.id);
    
    // 重新计算前一个记录（如果存在）
    if (changedIndex > 0) {
      const previousRecord = allRecords[changedIndex - 1];
      console.log('重新计算前一个周期:', previousRecord.id);
      await this.updateDateIndexForRecord(previousRecord);
    }
    
    // 重新计算后一个记录（如果存在）
    if (changedIndex < allRecords.length - 1) {
      const nextRecord = allRecords[changedIndex + 1];
      console.log('重新计算后一个周期:', nextRecord.id);
      await this.updateDateIndexForRecord(nextRecord);
    }
  }

  /**
   * 检查数据一致性
   * @returns {Promise<Object>} 检查结果
   */
  async validateDataConsistency() {
    await this.ensureInitialized();
    
    const errors = [];
    const warnings = [];
    
    // 验证经期记录
    for (const record of this.periodRecords.values()) {
      const validation = record.validate();
      if (!validation.isValid) {
        errors.push(`记录 ${record.id}: ${validation.errors.join(', ')}`);
      }
    }
    
    // 验证日期索引完整性
    const indexValidation = this.dateIndex.validateIntegrity();
    if (!indexValidation.isValid) {
      errors.push(...indexValidation.errors);
    }
    warnings.push(...indexValidation.warnings);
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * 保存所有数据
   */
  async saveAll() {
    await this.ensureInitialized();
    
    try {
      await Promise.all([
        this.savePeriodRecords(),
        this.saveDateIndex()
      ]);
      console.log('所有数据保存成功');
    } catch (error) {
      console.error('保存数据失败:', error);
      throw error;
    }
  }

  /**
   * 触发智能预测
   * @param {string} triggerType 触发类型 ('period_start', 'period_end')
   * @param {Object} context 上下文信息
   */
  async triggerPrediction(triggerType, context = {}) {
    await this.ensureInitialized();
    
    try {
      console.log(`🔮 触发智能预测 - 类型: ${triggerType}`);
      
      // 根据触发类型显示更详细的信息
      if (triggerType.includes('edit')) {
        console.log(`📝 经期修改操作触发预测更新`);
      }
      
      // 获取所有历史经期记录（包括只有1条的情况）
      const allRecords = Array.from(this.periodRecords.values())
        .filter(record => record.isManualInput)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
      
      if (allRecords.length === 0) {
        console.log('无历史记录，跳过预测');
        return;
      }
      
      // 使用简单预测服务
      const SimplePredictionService = require('./simple-prediction-service');
      const predictionService = new SimplePredictionService();
      
      // 预测核心参数
      const coreParams = predictionService.predictCoreParameters(allRecords);
      
      // 获取最后一次经期（优先已结束的，否则用最新的）
      const completedRecords = allRecords.filter(record => record.endDate);
      const lastCompletedPeriod = completedRecords.length > 0 ? 
        completedRecords[completedRecords.length - 1] : 
        allRecords[allRecords.length - 1];
      
      if (!lastCompletedPeriod || !lastCompletedPeriod.endDate) {
        console.log('没有已完成的经期记录，无法预测未来周期');
        return;
      }
      
      // 生成未来周期
      const futureCycles = predictionService.generateFutureCycles(lastCompletedPeriod, coreParams, 6);
      
      // 保存预测参数和数据
      await this.savePredictionData({
        coreParams,
        futureCycles,
        lastPeriodId: lastCompletedPeriod.id,
        generatedAt: new Date().toISOString()
      });
      
      console.log(`✅ 简单预测完成 - 周期长度: ${coreParams.cycleLength}天, 持续时间: ${coreParams.periodDuration}天, 置信度: ${Math.round(coreParams.confidence * 100)}%`);
      console.log(`📅 生成 ${futureCycles.length} 个未来周期预测`);
      
    } catch (error) {
      console.error('智能预测触发失败:', error);
    }
  }

  /**
   * 清除旧的预测记录
   */
  async clearOldPredictions() {
    const predictedRecords = Array.from(this.periodRecords.values())
      .filter(record => record.isPredicted);
    
    for (const record of predictedRecords) {
      this.periodRecords.delete(record.id);
      
      // 从日期索引中移除
      if (record.id) {
        this.dateIndex.removeByPeriodId(record.id);
      }
    }
    
    console.log(`清除了 ${predictedRecords.length} 条旧预测记录`);
    
    // 保存更改
    await this.savePeriodRecords();
    await this.saveDateIndex();
  }

  /**
   * 清除指定日期的预测数据（用于实际记录覆盖预测）
   * @param {string} date 日期
   */
  async clearPredictionDataForDate(date) {
    // 这里简单处理，实际上预测数据不在periodRecords中
    // 预测数据通过预测服务管理，当有新的实际记录时会自动重新生成预测
    console.log('📅 清除日期预测数据:', date);
    
    // 预测数据会在下次触发预测时自动更新，无需手动清除
  }

  /**
   * 保存预测数据
   * @param {Object} predictionData 预测数据
   */
  async savePredictionData(predictionData) {
    await this.ensureInitialized();
    
    try {
      // 保存预测参数到微信存储
      wx.setStorageSync('menstrual_prediction_params', predictionData.coreParams);
      wx.setStorageSync('menstrual_prediction_cycles', predictionData.futureCycles);
      wx.setStorageSync('menstrual_prediction_meta', {
        lastPeriodId: predictionData.lastPeriodId,
        generatedAt: predictionData.generatedAt,
        version: '1.0'
      });
      
      console.log('💾 预测数据保存成功');
    } catch (error) {
      console.error('💾 预测数据保存失败:', error);
    }
  }

  /**
   * 获取当前月份的预测数据
   * @param {string} yearOrYearMonth 年份字符串或年月字符串 YYYY 或 YYYY-MM
   * @param {string} month 月份字符串 MM (当第一个参数是年份时)
   * @returns {Object} 预测数据
   */
  async getMonthPredictionData(yearOrYearMonth, month = null) {
    await this.ensureInitialized();
    
    try {
      // 使用实时计算器生成月度预测数据
      const actualRecords = Array.from(this.periodRecords.values());
      const phaseData = new Map();
      
      // 处理参数兼容性
      let year, monthStr;
      if (month !== null) {
        // 两个参数模式: getMonthPredictionData(year, month)
        year = yearOrYearMonth;
        monthStr = month;
      } else {
        // 一个参数模式: getMonthPredictionData(yearMonth)
        const [yearPart, monthPart] = yearOrYearMonth.split('-');
        year = yearPart;
        monthStr = monthPart;
      }
      
      // 生成该月每一天的数据
      const monthStart = new Date(`${year}-${monthStr.padStart(2, '0')}-01`);
      const daysInMonth = new Date(parseInt(year), parseInt(monthStr), 0).getDate();
      const monthEnd = new Date(`${year}-${monthStr.padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`);
      
      console.log(`🔍 生成 ${year}-${monthStr} 月份实时预测数据, 月份范围: ${monthStart.toISOString().split('T')[0]} 到 ${monthEnd.toISOString().split('T')[0]}`);
      
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${monthStr.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dateInfo = this.realtimeCalculator.calculateDateInfo(dateStr, actualRecords);
        
        if (dateInfo && dateInfo.isPredicted) {
          // 添加样式信息
          dateInfo.isDashed = this.realtimeCalculator.isAfterToday(dateStr);
          phaseData.set(dateStr, dateInfo);
        }
      }
      
      // 检查并填补月初的空白期
      await this.fillMonthStartGaps(year, monthStr, actualRecords, phaseData);
      
      console.log(`📊 ${year}-${monthStr} 实时预测结果: ${phaseData.size}个预测日期`);
      
      return {
        yearMonth: `${year}-${monthStr}`,
        predictions: [], // 不再需要预测周期列表
        phaseData: phaseData
      };
    } catch (error) {
      console.error('获取月份预测数据失败:', error);
      return { predictions: [], phaseData: new Map() };
    }
  }

  /**
   * 填补所有空白期（全面版本）
   */
  async fillMonthStartGaps(year, month, actualRecords, phaseData) {
    const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
    
    // console.log(`🔧 开始全面检查 ${year}-${month} 的空白期...`);
    
    // 收集所有空白期段
    const gapSegments = [];
    let currentGapStart = null;
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${month.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const actualInfo = this.dateIndex.getDateInfo(dateStr);
      const predictedInfo = phaseData.get(dateStr);
      
      if (!actualInfo && !predictedInfo) {
        // 发现空白期
        if (currentGapStart === null) {
          currentGapStart = day;
        }
      } else {
        // 结束当前空白期段
        if (currentGapStart !== null) {
          gapSegments.push({
            start: currentGapStart,
            end: day - 1,
            reason: actualInfo ? '实际记录前' : '预测记录前'
          });
          currentGapStart = null;
        }
      }
    }
    
    // 处理月末空白期
    if (currentGapStart !== null) {
      gapSegments.push({
        start: currentGapStart,
        end: daysInMonth,
        reason: '月末空白'
      });
    }
    
    // 如果没有空白期，直接返回
    if (gapSegments.length === 0) {
      console.log(`✅ ${year}-${month} 无空白期`);
      return;
    }
    
    // console.log(`🔧 发现 ${gapSegments.length} 个空白期段:`);
    // gapSegments.forEach((segment, i) => {
    //   console.log(`   ${i + 1}. ${segment.start}日-${segment.end}日 (${segment.reason})`);
    // });
    
    // 逐一填补每个空白期段
    for (const segment of gapSegments) {
      await this.fillGapSegment(year, month, segment.start, segment.end, actualRecords, phaseData);
    }
  }

  /**
   * 智能填补空白期段
   */
  async fillGapSegment(year, month, startDay, endDay, actualRecords, phaseData) {
    // console.log(`🔧 开始填补空白期段: ${startDay}日-${endDay}日`);
    
    // 分析空白期段的上下文
    const context = this.analyzeGapContext(year, month, startDay, endDay, actualRecords, phaseData);
    
    // console.log(`🔍 空白期上下文: 前=${context.beforePhase}(${context.beforeDate}) 后=${context.afterPhase}(${context.afterDate})`);
    
    // 如果前后都有明确的数据，并且间隔足够大，尝试计算正确的阶段分布
    if (context.beforePhase && context.afterPhase && context.beforeDate && context.afterDate) {
      const beforeDate = new Date(context.beforeDate);
      const afterDate = new Date(context.afterDate);
      const gapDays = Math.floor((afterDate - beforeDate) / (1000 * 60 * 60 * 24)) - 1;
      
      // 如果间隔大于10天，并且前后有经期相关数据，使用计算填补
      if (gapDays > 10 && 
          (context.beforePhase === 'menstrual' || context.beforePhase.includes('safe') || context.beforePhase.includes('fertile')) &&
          (context.afterPhase === 'predicted-period' || context.afterPhase === 'menstrual' || context.afterPhase.includes('safe'))) {
        
        // console.log(`🧮 尝试基于前后经期计算正确阶段分布`);
        await this.fillGapWithCalculatedPhases(year, month, startDay, endDay, context, phaseData);
        return;
      }
    }
    
    // 否则使用简化的填补策略
    this.fillGapWithSimpleStrategy(year, month, startDay, endDay, context, phaseData);
  }

  /**
   * 基于前后经期计算正确的阶段分布填补空白期
   */
  async fillGapWithCalculatedPhases(year, month, startDay, endDay, context, phaseData) {
    // 计算前后经期的日期
    const beforeDate = new Date(context.beforeDate);
    const afterDate = new Date(context.afterDate);
    const totalGapDays = Math.floor((afterDate - beforeDate) / (1000 * 60 * 60 * 24)) - 1;
    
    if (totalGapDays <= 0) {
      console.log(`⚠️ 间隔天数无效: ${totalGapDays}, 使用简化策略`);
      this.fillGapWithSimpleStrategy(year, month, startDay, endDay, context, phaseData);
      return;
    }
    
    // console.log(`📊 计算阶段分布: 总间隔=${totalGapDays}天`);
    
    // 从配置读取参数
    const cycleConfig = require('../config/cycle-config');
    const fertileWindowDays = cycleConfig.parameters.fertileWindow.fixedDuration || 7;
    const safeBeforeRatio = cycleConfig.parameters.adaptivePhaseAllocation.safePhaseAllocation.safeBeforeRatio || 0.4;
    const beforeOvulationDays = cycleConfig.parameters.fertileWindow.beforeOvulation || 3;
    const afterOvulationDays = cycleConfig.parameters.fertileWindow.afterOvulation || 3;
    
    // 计算各阶段天数
    const safeWindowDays = totalGapDays - fertileWindowDays;
    const safeBeforeDays = Math.max(1, Math.round(safeWindowDays * safeBeforeRatio));
    const safeAfterDays = Math.max(1, safeWindowDays - safeBeforeDays);
    
    // console.log(`📊 阶段分配: 前安全期=${safeBeforeDays}天, 易孕期=${fertileWindowDays}天, 后安全期=${safeAfterDays}天`);
    
    // 计算各阶段的起止日期
    const safeBeforeStart = new Date(beforeDate);
    safeBeforeStart.setDate(safeBeforeStart.getDate() + 1);
    
    const fertileStart = new Date(safeBeforeStart);
    fertileStart.setDate(fertileStart.getDate() + safeBeforeDays);
    
    const fertileEnd = new Date(fertileStart);
    fertileEnd.setDate(fertileEnd.getDate() + fertileWindowDays - 1);
    
    const safeAfterStart = new Date(fertileEnd);
    safeAfterStart.setDate(safeAfterStart.getDate() + 1);
    
    // 计算排卵日
    const ovulationDate = new Date(fertileStart);
    ovulationDate.setDate(ovulationDate.getDate() + beforeOvulationDays);
    
    // 填补每一天
    for (let day = startDay; day <= endDay; day++) {
      const dateStr = `${year}-${month.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const currentDate = new Date(dateStr);
      
      let phase = 'safe-after'; // 默认
      let confidence = 0.6; // 计算得出的置信度较高
      
      if (currentDate >= safeBeforeStart && currentDate < fertileStart) {
        phase = 'safe-before';
      } else if (currentDate >= fertileStart && currentDate <= fertileEnd) {
        // 检查是否是排卵日
        if (currentDate.getTime() === ovulationDate.getTime()) {
          phase = 'ovulation';
          confidence = 0.7;
        } else {
          phase = 'fertile';
        }
      } else if (currentDate >= safeAfterStart) {
        phase = 'safe-after';
      }
      
      const fillInfo = {
        phase: phase,
        dayOfCycle: null,
        periodId: null,
        isManual: false,
        isPredicted: true,
        isGapFilled: true,
        isCalculated: true, // 标记为计算填补
        confidence: confidence,
        isDashed: this.realtimeCalculator.isAfterToday(dateStr)
      };
      
      phaseData.set(dateStr, fillInfo);
      // console.log(`🔧 计算填补: ${dateStr} -> ${phase} (置信度: ${confidence})`);
    }
  }

  /**
   * 简化策略填补空白期
   */
  fillGapWithSimpleStrategy(year, month, startDay, endDay, context, phaseData) {
    // 根据上下文选择填补策略
    let fillPhase = 'unknown'; // 默认：早于最早实际经期的日期显示为未知
    let confidence = 0.3;
    
    if (context.beforePhase && context.afterPhase) {
      // 两边都有数据，选择合理的过渡阶段
      if (context.beforePhase === 'safe-after' || context.afterPhase === 'predicted-period') {
        fillPhase = 'safe-after';
        confidence = 0.4;
      } else if (context.beforePhase === 'menstrual' && context.afterPhase === 'predicted-period') {
        fillPhase = 'safe-after';
        confidence = 0.5;
      } else if (context.beforePhase === 'safe-before' || context.beforePhase === 'fertile') {
        fillPhase = 'safe-after';
        confidence = 0.4;
      }
    } else if (context.beforePhase) {
      // 只有前面有数据
      if (context.beforePhase === 'menstrual' || context.beforePhase === 'safe-before' || context.beforePhase === 'fertile') {
        fillPhase = 'safe-after';
        confidence = 0.4;
      }
    } else if (context.afterPhase) {
      // 只有后面有数据
      if (context.afterPhase === 'predicted-period') {
        fillPhase = 'safe-after';
        // fillPhase = 'unknown';
        confidence = 0.4;
      }else{
        // fillPhase = 'safe-after';
        fillPhase = 'unknown';
        confidence = 0.4;
      }
    }
    
    // 执行填补
    for (let day = startDay; day <= endDay; day++) {
      const dateStr = `${year}-${month.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      const fillInfo = {
        phase: fillPhase,
        dayOfCycle: null,
        periodId: null,
        isManual: false,
        isPredicted: true,
        isGapFilled: true, // 标记为空白期填补
        confidence: confidence,
        isDashed: this.realtimeCalculator.isAfterToday(dateStr)
      };
      
      phaseData.set(dateStr, fillInfo);
      // console.log(`🔧 简化填补: ${dateStr} -> ${fillPhase} (置信度: ${confidence})`);
    }
  }

  /**
   * 分析空白期段的上下文
   */
  analyzeGapContext(year, month, startDay, endDay, actualRecords, phaseData) {
    const context = {
      beforePhase: null,
      afterPhase: null,
      beforeDate: null,
      afterDate: null
    };
    
    // 查找空白期前的最后一个数据
    for (let day = startDay - 1; day >= 1; day--) {
      const dateStr = `${year}-${month.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const actualInfo = this.dateIndex.getDateInfo(dateStr);
      const predictedInfo = phaseData.get(dateStr);
      
      if (actualInfo || predictedInfo) {
        context.beforePhase = (actualInfo || predictedInfo).phase;
        context.beforeDate = dateStr;
        break;
      }
    }
    
    // 如果月内没找到，查找上个月
    if (!context.beforePhase) {
      const prevMonth = month === '01' ? '12' : String(parseInt(month) - 1).padStart(2, '0');
      const prevYear = month === '01' ? String(parseInt(year) - 1) : year;
      const daysInPrevMonth = new Date(parseInt(prevYear), parseInt(prevMonth), 0).getDate();
      
      for (let day = daysInPrevMonth; day >= Math.max(1, daysInPrevMonth - 10); day--) {
        const dateStr = `${prevYear}-${prevMonth.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const actualInfo = this.dateIndex.getDateInfo(dateStr);
        
        if (actualInfo) {
          context.beforePhase = actualInfo.phase;
          context.beforeDate = dateStr;
          break;
        }
      }
    }
    
    // 查找空白期后的第一个数据
    const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
    for (let day = endDay + 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${month.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const actualInfo = this.dateIndex.getDateInfo(dateStr);
      const predictedInfo = phaseData.get(dateStr);
      
      if (actualInfo || predictedInfo) {
        context.afterPhase = (actualInfo || predictedInfo).phase;
        context.afterDate = dateStr;
        break;
      }
    }
    
    return context;
  }

  /**
   * 向前预测填补空白期（保留兼容性）
   */
  async fillBackwardPrediction(year, month, startGapDay, endGapDay, actualRecords, phaseData) {
    // 重定向到新的填补方法
    await this.fillGapSegment(year, month, startGapDay, endGapDay, actualRecords, phaseData);
  }

  /**
   * 清除预测数据
   */
  async clearPredictionData() {
    try {
      wx.removeStorageSync('menstrual_prediction_params');
      wx.removeStorageSync('menstrual_prediction_cycles');
      wx.removeStorageSync('menstrual_prediction_meta');
      console.log('🗑️ 预测数据清除成功');
    } catch (error) {
      console.error('清除预测数据失败:', error);
    }
  }

  /**
   * 创建预测记录
   * @param {Array} predictions 预测结果数组
   */
  async createPredictionRecords(predictions) {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    for (const prediction of predictions) {
      // 只创建未来的预测记录
      if (new Date(prediction.startDate) > today) {
        const predictionRecord = await this.createPeriodRecord(
          prediction.startDate,
          prediction.endDate,
          false // 非手动输入，即预测记录
        );
        
        // 设置预测特有的属性
        predictionRecord.isPredicted = true;
        predictionRecord.confidence = prediction.confidence || 0.5;
        
        // 如果预测结果中有排卵日期，使用它；否则计算默认排卵日期
        if (prediction.ovulationDate) {
          predictionRecord.ovulationDate = prediction.ovulationDate;
        } else {
          // 基于周期长度计算排卵日期（经期开始后14天，或周期长度-14天）
          const cycleLength = prediction.cycleLength || 28;
          const ovulationDayOffset = Math.max(10, cycleLength - 14); // 排卵期一般在周期后半段
          const ovulationDate = new Date(new Date(prediction.startDate).getTime() + ovulationDayOffset * 24 * 60 * 60 * 1000);
          predictionRecord.ovulationDate = ovulationDate.toISOString().split('T')[0];
        }
        
        // 重新计算衍生属性
        predictionRecord.calculateDerivedProperties();
        
        console.log(`创建预测记录: ${predictionRecord.id} (${prediction.startDate} - ${prediction.endDate})`);
      }
    }
    
    // 保存所有更改
    await this.savePeriodRecords();
    await this.saveDateIndex();
  }

  /**
   * 清除所有数据
   */
  async clearAllData() {
    try {
      console.log('🗑️ 开始清除所有数据...');
      
      // 清除内存中的数据
      this.periodRecords.clear();
      this.dateIndex.clear();
      
      // 清除存储的数据
      await this.storageService.clearAllData();
      
      console.log('✅ 所有数据已清除');
      
    } catch (error) {
      console.error('❌ 清除数据失败:', error);
      throw error;
    }
  }
}

module.exports = PeriodDataService;