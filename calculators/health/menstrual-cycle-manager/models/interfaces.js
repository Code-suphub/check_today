// calculators/health/menstrual-cycle-manager/models/interfaces.js
// 高级功能接口定义

/**
 * 预测结果接口
 */
class PredictionResult {
  constructor() {
    this.nextPeriodDate = null;     // 下次经期开始日期
    this.cycleLength = 0;           // 预测周期长度
    this.periodLength = 0;          // 预测经期长度
    this.confidence = 0;            // 置信度 (0-1)
    this.algorithm = '';            // 使用的算法
    this.factors = [];              // 影响因素
    this.alternatives = [];         // 备选预测
    this.createdAt = new Date();    // 预测时间
  }
}

/**
 * 历史数据分析结果
 */
class HistoricalAnalysis {
  constructor() {
    this.cycleStats = {
      average: 0,
      variance: 0,
      trend: 'stable'              // stable, increasing, decreasing
    };
    this.periodStats = {
      average: 0,
      variance: 0,
      trend: 'stable'
    };
    this.patterns = [];             // 识别的模式
    this.anomalies = [];            // 异常值
    this.seasonality = null;        // 季节性分析
    this.dataQuality = 0;           // 数据质量评分 (0-1)
  }
}

/**
 * 冲突类型枚举
 */
const ConflictType = {
  OVERLAP: 'overlap',                    // 时间重叠
  LOGIC_VIOLATION: 'logic_violation',    // 逻辑违反
  DATA_INCONSISTENCY: 'data_inconsistency', // 数据不一致
  PREDICTION_CONFLICT: 'prediction_conflict' // 预测冲突
};

/**
 * 冲突信息类
 */
class ConflictInfo {
  constructor(type, records, description) {
    this.id = `conflict_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.type = type;               // ConflictType
    this.records = records;         // 冲突的记录
    this.description = description; // 冲突描述
    this.severity = 'medium';       // low, medium, high
    this.autoResolvable = false;    // 是否可自动解决
    this.resolutionOptions = [];    // 解决方案选项
    this.createdAt = new Date();
    this.resolved = false;
    this.resolvedAt = null;
  }
}

/**
 * 解决方案类
 */
class ResolutionOption {
  constructor(action, description, impact) {
    this.id = `resolution_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.action = action;           // merge, delete, modify, ignore
    this.description = description; // 解决方案描述
    this.impact = impact;           // 影响评估
    this.confidence = 0;            // 解决方案置信度
    this.automated = false;         // 是否自动执行
  }
}

/**
 * 扩散状态枚举
 */
const ExpansionStatus = {
  NONE: 'none',                    // 无扩散
  ACTIVE: 'active',                // 正在扩散
  PAUSED: 'paused',                // 暂停扩散
  STOPPED: 'stopped',              // 停止扩散
  COMPLETED: 'completed'           // 扩散完成
};

/**
 * 扩散信息类
 */
class ExpansionInfo {
  constructor(periodId, startDate) {
    this.periodId = periodId;
    this.originalStartDate = startDate;
    this.currentEndDate = startDate;
    this.status = ExpansionStatus.ACTIVE;
    this.maxDays = 10;              // 最大扩散天数
    this.dayCount = 1;              // 当前扩散天数
    this.autoStop = true;           // 是否自动停止
    this.stopConditions = [];       // 停止条件
    this.expansionHistory = [];     // 扩散历史
  }
}

/**
 * 用户偏好设置接口
 */
class UserPreferences {
  constructor() {
    this.prediction = {
      algorithm: 'mixed',           // basic, advanced, ml, mixed
      confidenceThreshold: 0.7,    // 最低置信度阈值
      lookaheadMonths: 3,          // 预测未来月数
      enableSeasonality: true,     // 启用季节性分析
      enableTrendAnalysis: true    // 启用趋势分析
    };
    
    this.expansion = {
      enabled: true,
      maxDays: 10,
      autoStop: true,
      confirmLongExpansion: true   // 长期扩散需确认
    };
    
    this.conflicts = {
      autoResolve: false,          // 自动解决冲突
      notifyConflicts: true,       // 冲突通知
      resolutionStrategy: 'ask'    // ask, automatic, manual
    };
    
    this.ui = {
      theme: 'default',
      showConfidence: true,
      showAlternatives: false,
      batchOperations: true,
      quickInput: true
    };
  }
}

/**
 * 系统事件类型
 */
const EventType = {
  PREDICTION_COMPLETED: 'prediction_completed',
  CONFLICT_DETECTED: 'conflict_detected',
  CONFLICT_RESOLVED: 'conflict_resolved',
  EXPANSION_STARTED: 'expansion_started',
  EXPANSION_STOPPED: 'expansion_stopped',
  DATA_UPDATED: 'data_updated',
  USER_ACTION: 'user_action'
};

/**
 * 系统事件类
 */
class SystemEvent {
  constructor(type, data, source = 'system') {
    this.id = `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.type = type;
    this.data = data;
    this.source = source;
    this.timestamp = new Date();
    this.processed = false;
  }
}

module.exports = {
  PredictionResult,
  HistoricalAnalysis,
  ConflictType,
  ConflictInfo,
  ResolutionOption,
  ExpansionStatus,
  ExpansionInfo,
  UserPreferences,
  EventType,
  SystemEvent
};
 