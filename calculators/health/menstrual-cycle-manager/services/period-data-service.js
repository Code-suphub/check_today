// calculators/health/menstrual-cycle-manager/services/period-data-service.js
// 经期数据服务

const StorageService = require('./storage-service');
const PeriodRecord = require('../models/period-record');
const DateIndex = require('../models/date-index');
const CyclePhase = require('../models/cycle-phase');
const DateUtils = require('../utils/date-utils');
const ValidationUtils = require('../utils/validation-utils');

/**
 * 经期数据服务类
 * 管理经期记录的增删改查操作和日期索引
 */
class PeriodDataService {
  
  constructor() {
    this.storageService = new StorageService();
    this.dateIndex = new DateIndex();
    this.periodRecords = new Map();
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
      return this.dateIndex.getDateInfo(date);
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
      // 检查该日期是否已有经期记录
      const existingInfo = await this.getDateCycleInfo(date);
      if (existingInfo && existingInfo.periodId) {
        const existingRecord = this.periodRecords.get(existingInfo.periodId);
        
        // 如果是预测经期，允许转换为手动经期
        if (existingRecord && !existingRecord.isManualInput) {
          existingRecord.isManualInput = true;
          existingRecord.isPredicted = false;
          existingRecord.confidence = 1.0;
          existingRecord.calculateDerivedProperties();
          
          await this.savePeriodRecords();
          await this.updateDateIndexForRecord(existingRecord);
          
          console.log('预测经期转换为手动经期:', date, existingRecord.id);
          return existingRecord;
        }
        
        throw new Error('该日期已有手动经期记录，请先删除或修改');
      }
      
      // 创建新的经期记录
      const record = await this.createPeriodRecord(date, null, true);
      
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
      // 查找正在进行的经期记录
      const ongoingRecord = this.findOngoingPeriod();
      if (!ongoingRecord) {
        throw new Error('没有找到正在进行的经期记录');
      }
      
      // 验证结束日期
      if (new Date(date) < new Date(ongoingRecord.startDate)) {
        throw new Error('结束日期不能早于开始日期');
      }
      
      // 更新记录
      const updatedRecord = await this.updatePeriodRecord(ongoingRecord.id, {
        endDate: date
      });
      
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
  findOngoingPeriod() {
    for (const record of this.periodRecords.values()) {
      if (record.isOngoing() && record.isManualInput) {
        return record;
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
}

module.exports = PeriodDataService;