package algorithm

import (
	"errors"
	"math"
	"sort"
	"time"
)

var (
	// ErrNotEnoughData 数据不足错误
	ErrNotEnoughData = errors.New("not enough historical data for prediction (minimum 3 cycles required)")
	// ErrInvalidData 无效数据错误
	ErrInvalidData = errors.New("invalid menstrual record data")
)

// MenstrualRecord 月经记录（用于预测）
type MenstrualRecord struct {
	StartDate    time.Time
	EndDate      time.Time
	PeriodLength int // 经期长度（天）
	CycleLength  int // 周期长度（天）
}

// PredictionResult 预测结果
type PredictionResult struct {
	PredictedStartDate   time.Time // 预测开始日期
	PredictedEndDate     time.Time // 预测结束日期
	ConfidenceLevel      int       // 置信度 0-100
	AverageCycleLength   int       // 平均周期长度
	AveragePeriodLength  int       // 平均经期长度
	DataPointsCount      int       // 数据点数量
	CalculationMethod    string    // 计算方法
	CycleStandardDeviation float64 // 周期标准差
}

// MenstrualPredictor 月经预测器
type MenstrualPredictor struct {
	records []MenstrualRecord
}

// NewMenstrualPredictor 创建月经预测器
func NewMenstrualPredictor(records []MenstrualRecord) *MenstrualPredictor {
	// 按开始日期排序（从旧到新）
	sort.Slice(records, func(i, j int) bool {
		return records[i].StartDate.Before(records[j].StartDate)
	})
	
	return &MenstrualPredictor{
		records: records,
	}
}

// Predict 预测下次月经
func (p *MenstrualPredictor) Predict() (*PredictionResult, error) {
	if len(p.records) < 3 {
		return nil, ErrNotEnoughData
	}

	// 验证数据有效性
	if err := p.validateRecords(); err != nil {
		return nil, err
	}

	// 计算周期长度（如果没有提供）
	p.calculateCycleLengths()

	// 选择预测方法
	var result *PredictionResult
	var err error

	if len(p.records) <= 5 {
		// 数据较少：使用简单平均
		result, err = p.predictWithSimpleAverage()
	} else {
		// 数据充足：使用加权移动平均
		result, err = p.predictWithWeightedAverage()
	}

	if err != nil {
		return nil, err
	}

	// 异常检测
	p.detectAnomalies(result)

	// 计算置信度
	result.ConfidenceLevel = p.calculateConfidence()

	return result, nil
}

// PredictWithAge 预测下次月经（考虑年龄因素）
func (p *MenstrualPredictor) PredictWithAge(age int) (*PredictionResult, error) {
	// 首先使用加权平均预测
	result, err := p.Predict()
	if err != nil {
		return nil, err
	}

	// 年龄调整因子
	ageAdjustmentFactor := p.getAgeAdjustmentFactor(age)
	
	// 调整周期长度
	adjustedCycleLength := float64(result.AverageCycleLength) * ageAdjustmentFactor
	
	// 重新计算预测日期
	lastRecord := p.records[len(p.records)-1]
	result.PredictedStartDate = lastRecord.StartDate.AddDate(0, 0, int(math.Round(adjustedCycleLength)))
	result.PredictedEndDate = result.PredictedStartDate.AddDate(0, 0, result.AveragePeriodLength)
	result.CalculationMethod = "age_adjusted"
	
	return result, nil
}

// predictWithSimpleAverage 简单平均预测
func (p *MenstrualPredictor) predictWithSimpleAverage() (*PredictionResult, error) {
	// 使用最近3次记录
	count := min(3, len(p.records))
	recentRecords := p.records[len(p.records)-count:]

	// 计算平均周期和经期长度
	avgCycle, avgPeriod := p.calculateAverages(recentRecords)

	// 预测日期
	lastRecord := p.records[len(p.records)-1]
	predictedStart := lastRecord.StartDate.AddDate(0, 0, avgCycle)
	predictedEnd := predictedStart.AddDate(0, 0, avgPeriod)

	// 计算标准差
	stdDev := p.calculateStandardDeviation(recentRecords)

	return &PredictionResult{
		PredictedStartDate:     predictedStart,
		PredictedEndDate:       predictedEnd,
		AverageCycleLength:     avgCycle,
		AveragePeriodLength:    avgPeriod,
		DataPointsCount:        count,
		CalculationMethod:      "simple_average",
		CycleStandardDeviation: stdDev,
	}, nil
}

// predictWithWeightedAverage 加权移动平均预测
func (p *MenstrualPredictor) predictWithWeightedAverage() (*PredictionResult, error) {
	// 使用最近6次记录，权重递减
	count := min(6, len(p.records))
	recentRecords := p.records[len(p.records)-count:]

	// 权重分配（越近权重越大）
	// 6次：[0.35, 0.25, 0.15, 0.10, 0.08, 0.07]
	// 5次：[0.40, 0.25, 0.15, 0.12, 0.08]
	// 4次：[0.45, 0.25, 0.18, 0.12]
	// 3次：[0.50, 0.30, 0.20]
	weights := p.getWeights(count)

	// 加权平均周期
	var weightedCycle float64
	var weightedPeriod float64
	for i, record := range recentRecords {
		weight := weights[i]
		weightedCycle += float64(record.CycleLength) * weight
		weightedPeriod += float64(record.PeriodLength) * weight
	}

	avgCycle := int(math.Round(weightedCycle))
	avgPeriod := int(math.Round(weightedPeriod))

	// 预测日期
	lastRecord := p.records[len(p.records)-1]
	predictedStart := lastRecord.StartDate.AddDate(0, 0, avgCycle)
	predictedEnd := predictedStart.AddDate(0, 0, avgPeriod)

	// 计算标准差
	stdDev := p.calculateStandardDeviation(recentRecords)

	return &PredictionResult{
		PredictedStartDate:     predictedStart,
		PredictedEndDate:       predictedEnd,
		AverageCycleLength:     avgCycle,
		AveragePeriodLength:    avgPeriod,
		DataPointsCount:        count,
		CalculationMethod:      "weighted_average",
		CycleStandardDeviation: stdDev,
	}, nil
}

// calculateAverages 计算平均周期和经期长度
func (p *MenstrualPredictor) calculateAverages(records []MenstrualRecord) (avgCycle, avgPeriod int) {
	var totalCycle, totalPeriod int
	for _, record := range records {
		totalCycle += record.CycleLength
		totalPeriod += record.PeriodLength
	}
	avgCycle = totalCycle / len(records)
	avgPeriod = totalPeriod / len(records)
	return
}

// calculateStandardDeviation 计算周期标准差
func (p *MenstrualPredictor) calculateStandardDeviation(records []MenstrualRecord) float64 {
	if len(records) < 2 {
		return 0
	}

	// 计算平均值
	avgCycle, _ := p.calculateAverages(records)

	// 计算方差
	var sumSquaredDiff float64
	for _, record := range records {
		diff := float64(record.CycleLength - avgCycle)
		sumSquaredDiff += diff * diff
	}
	variance := sumSquaredDiff / float64(len(records))

	// 返回标准差
	return math.Sqrt(variance)
}

// calculateConfidence 计算置信度
func (p *MenstrualPredictor) calculateConfidence() int {
	// 基础分数（数据点数量，最多60分）
	dataPointsScore := min(len(p.records)*10, 60)

	// 稳定性分数（标准差，最多40分）
	stdDev := p.calculateStandardDeviation(p.records)
	var stabilityScore int
	if stdDev < 2 {
		stabilityScore = 40 // 非常稳定
	} else if stdDev < 4 {
		stabilityScore = 30 // 较稳定
	} else if stdDev < 6 {
		stabilityScore = 20 // 一般
	} else {
		stabilityScore = 10 // 不稳定
	}

	confidence := dataPointsScore + stabilityScore
	return min(confidence, 100)
}

// detectAnomalies 异常检测
func (p *MenstrualPredictor) detectAnomalies(result *PredictionResult) {
	// 检测异常周期（偏离平均值超过7天）
	avgCycle, _ := p.calculateAverages(p.records)
	
	for i, record := range p.records {
		deviation := abs(record.CycleLength - avgCycle)
		if deviation > 7 {
			// 异常周期，降低置信度
			result.ConfidenceLevel = max(result.ConfidenceLevel-5, 0)
			
			// 记录异常（可选，用于调试）
			_ = i // 避免 unused 警告
		}
	}
}

// getAgeAdjustmentFactor 获取年龄调整因子
func (p *MenstrualPredictor) getAgeAdjustmentFactor(age int) float64 {
	switch {
	case age >= 20 && age <= 30:
		return 1.0 // 标准
	case age >= 31 && age <= 35:
		return 0.98 // 略短
	case age >= 36 && age <= 40:
		return 0.96 // 更短
	case age > 40:
		return 0.94 // 最短
	default:
		return 1.0 // 默认
	}
}

// getWeights 获取权重分配
func (p *MenstrualPredictor) getWeights(count int) []float64 {
	switch count {
	case 3:
		return []float64{0.20, 0.30, 0.50} // 最近的权重最大
	case 4:
		return []float64{0.12, 0.18, 0.25, 0.45}
	case 5:
		return []float64{0.08, 0.12, 0.15, 0.25, 0.40}
	case 6:
		return []float64{0.07, 0.08, 0.10, 0.15, 0.25, 0.35}
	default:
		// 动态生成权重（总和为1）
		weights := make([]float64, count)
		total := 0.0
		for i := 0; i < count; i++ {
			// 指数衰减权重
			weights[i] = math.Pow(0.7, float64(count-i-1))
			total += weights[i]
		}
		// 归一化
		for i := range weights {
			weights[i] /= total
		}
		return weights
	}
}

// validateRecords 验证记录有效性
func (p *MenstrualPredictor) validateRecords() error {
	for _, record := range p.records {
		if record.StartDate.IsZero() {
			return ErrInvalidData
		}
		if record.PeriodLength <= 0 || record.PeriodLength > 15 {
			return ErrInvalidData
		}
		if record.CycleLength < 0 || record.CycleLength > 60 {
			return ErrInvalidData
		}
	}
	return nil
}

// calculateCycleLengths 计算周期长度（如果没有提供）
func (p *MenstrualPredictor) calculateCycleLengths() {
	for i := 0; i < len(p.records)-1; i++ {
		if p.records[i].CycleLength == 0 {
			// 计算到下一次的天数
			days := int(p.records[i+1].StartDate.Sub(p.records[i].StartDate).Hours() / 24)
			p.records[i].CycleLength = days
		}
		
		if p.records[i].PeriodLength == 0 && !p.records[i].EndDate.IsZero() {
			// 计算经期长度
			days := int(p.records[i].EndDate.Sub(p.records[i].StartDate).Hours()/24) + 1
			p.records[i].PeriodLength = days
		}
	}
	
	// 最后一条记录的周期长度使用平均值
	if len(p.records) > 1 && p.records[len(p.records)-1].CycleLength == 0 {
		var total int
		count := 0
		for i := 0; i < len(p.records)-1; i++ {
			if p.records[i].CycleLength > 0 {
				total += p.records[i].CycleLength
				count++
			}
		}
		if count > 0 {
			p.records[len(p.records)-1].CycleLength = total / count
		} else {
			p.records[len(p.records)-1].CycleLength = 28 // 默认值
		}
	}
}

// 辅助函数
func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func max(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func abs(a int) int {
	if a < 0 {
		return -a
	}
	return a
}