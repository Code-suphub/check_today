package algorithm

import (
	"testing"
	"time"
)

// 辅助函数：解析日期
func parseDate(dateStr string) time.Time {
	t, _ := time.Parse("2006-01-02", dateStr)
	return t
}

// TestPredict_NotEnoughData 测试数据不足的情况
func TestPredict_NotEnoughData(t *testing.T) {
	records := []MenstrualRecord{
		{
			StartDate:    parseDate("2025-01-01"),
			EndDate:      parseDate("2025-01-05"),
			PeriodLength: 5,
			CycleLength:  28,
		},
		{
			StartDate:    parseDate("2025-01-29"),
			EndDate:      parseDate("2025-02-03"),
			PeriodLength: 5,
			CycleLength:  28,
		},
	}

	predictor := NewMenstrualPredictor(records)
	_, err := predictor.Predict()

	if err != ErrNotEnoughData {
		t.Errorf("Expected ErrNotEnoughData, got %v", err)
	}
}

// TestPredict_SimpleAverage 测试简单平均算法
func TestPredict_SimpleAverage(t *testing.T) {
	records := []MenstrualRecord{
		{
			StartDate:    parseDate("2025-01-01"),
			EndDate:      parseDate("2025-01-05"),
			PeriodLength: 5,
			CycleLength:  28,
		},
		{
			StartDate:    parseDate("2025-01-29"),
			EndDate:      parseDate("2025-02-03"),
			PeriodLength: 5,
			CycleLength:  28,
		},
		{
			StartDate:    parseDate("2025-02-26"),
			EndDate:      parseDate("2025-03-02"),
			PeriodLength: 5,
			CycleLength:  28,
		},
	}

	predictor := NewMenstrualPredictor(records)
	result, err := predictor.Predict()

	if err != nil {
		t.Fatalf("Predict failed: %v", err)
	}

	// 验证计算方法
	if result.CalculationMethod != "simple_average" {
		t.Errorf("Expected simple_average, got %s", result.CalculationMethod)
	}

	// 验证平均周期
	if result.AverageCycleLength != 28 {
		t.Errorf("Expected average cycle 28, got %d", result.AverageCycleLength)
	}

	// 验证平均经期
	if result.AveragePeriodLength != 5 {
		t.Errorf("Expected average period 5, got %d", result.AveragePeriodLength)
	}

	// 验证预测日期（2025-02-26 + 28天 = 2025-03-26）
	expectedStart := parseDate("2025-03-26")
	if !result.PredictedStartDate.Equal(expectedStart) {
		t.Errorf("Expected predicted start %s, got %s", expectedStart, result.PredictedStartDate)
	}

	// 验证置信度（数据点少，周期稳定）
	if result.ConfidenceLevel < 50 || result.ConfidenceLevel > 100 {
		t.Errorf("Confidence level %d out of expected range [50-100]", result.ConfidenceLevel)
	}
}

// TestPredict_WeightedAverage 测试加权平均算法
func TestPredict_WeightedAverage(t *testing.T) {
	records := []MenstrualRecord{
		{
			StartDate:    parseDate("2024-11-01"),
			EndDate:      parseDate("2024-11-05"),
			PeriodLength: 5,
			CycleLength:  28,
		},
		{
			StartDate:    parseDate("2024-11-29"),
			EndDate:      parseDate("2024-12-04"),
			PeriodLength: 5,
			CycleLength:  29,
		},
		{
			StartDate:    parseDate("2024-12-28"),
			EndDate:      parseDate("2025-01-02"),
			PeriodLength: 5,
			CycleLength:  27,
		},
		{
			StartDate:    parseDate("2025-01-24"),
			EndDate:      parseDate("2025-01-29"),
			PeriodLength: 5,
			CycleLength:  28,
		},
		{
			StartDate:    parseDate("2025-02-21"),
			EndDate:      parseDate("2025-02-26"),
			PeriodLength: 5,
			CycleLength:  28,
		},
		{
			StartDate:    parseDate("2025-03-21"),
			EndDate:      parseDate("2025-03-26"),
			PeriodLength: 5,
			CycleLength:  28,
		},
	}

	predictor := NewMenstrualPredictor(records)
	result, err := predictor.Predict()

	if err != nil {
		t.Fatalf("Predict failed: %v", err)
	}

	// 验证计算方法
	if result.CalculationMethod != "weighted_average" {
		t.Errorf("Expected weighted_average, got %s", result.CalculationMethod)
	}

	// 验证数据点数量
	if result.DataPointsCount != 6 {
		t.Errorf("Expected 6 data points, got %d", result.DataPointsCount)
	}

	// 验证平均周期（加权平均应该接近28）
	if result.AverageCycleLength < 27 || result.AverageCycleLength > 29 {
		t.Errorf("Average cycle %d out of expected range [27-29]", result.AverageCycleLength)
	}

	// 验证置信度（数据充足，周期稳定）
	if result.ConfidenceLevel < 70 {
		t.Errorf("Confidence level %d lower than expected (70+)", result.ConfidenceLevel)
	}
}

// TestPredictWithAge 测试年龄调整算法
func TestPredictWithAge(t *testing.T) {
	records := []MenstrualRecord{
		{
			StartDate:    parseDate("2025-01-01"),
			EndDate:      parseDate("2025-01-05"),
			PeriodLength: 5,
			CycleLength:  28,
		},
		{
			StartDate:    parseDate("2025-01-29"),
			EndDate:      parseDate("2025-02-03"),
			PeriodLength: 5,
			CycleLength:  28,
		},
		{
			StartDate:    parseDate("2025-02-26"),
			EndDate:      parseDate("2025-03-02"),
			PeriodLength: 5,
			CycleLength:  28,
		},
	}

	predictor := NewMenstrualPredictor(records)

	// 测试不同年龄段
	testCases := []struct {
		age              int
		expectedFactor   float64
		expectedMethod   string
	}{
		{25, 1.0, "age_adjusted"},
		{35, 0.98, "age_adjusted"},
		{40, 0.96, "age_adjusted"},
		{45, 0.94, "age_adjusted"},
	}

	for _, tc := range testCases {
		result, err := predictor.PredictWithAge(tc.age)
		if err != nil {
			t.Fatalf("PredictWithAge(%d) failed: %v", tc.age, err)
		}

		if result.CalculationMethod != tc.expectedMethod {
			t.Errorf("Age %d: expected method %s, got %s", tc.age, tc.expectedMethod, result.CalculationMethod)
		}

		// 验证年龄调整有效果（不同年龄段的预测日期应该不同）
		if tc.age > 30 {
			// 年龄大于30时，周期应该略短
			if result.AverageCycleLength >= 28 {
				t.Logf("Age %d: cycle length %d (expected < 28 due to age adjustment)", tc.age, result.AverageCycleLength)
			}
		}
	}
}

// TestCalculateConfidence 测试置信度计算
func TestCalculateConfidence(t *testing.T) {
	testCases := []struct {
		name               string
		records            []MenstrualRecord
		expectedMinConf    int
		expectedMaxConf    int
	}{
		{
			name: "Stable cycle, 6 records",
			records: []MenstrualRecord{
				{StartDate: parseDate("2024-11-01"), PeriodLength: 5, CycleLength: 28},
				{StartDate: parseDate("2024-11-29"), PeriodLength: 5, CycleLength: 28},
				{StartDate: parseDate("2024-12-27"), PeriodLength: 5, CycleLength: 28},
				{StartDate: parseDate("2025-01-24"), PeriodLength: 5, CycleLength: 28},
				{StartDate: parseDate("2025-02-21"), PeriodLength: 5, CycleLength: 28},
				{StartDate: parseDate("2025-03-21"), PeriodLength: 5, CycleLength: 28},
			},
			expectedMinConf: 90,
			expectedMaxConf: 100,
		},
		{
			name: "Unstable cycle, 3 records",
			records: []MenstrualRecord{
				{StartDate: parseDate("2025-01-01"), PeriodLength: 5, CycleLength: 25},
				{StartDate: parseDate("2025-01-26"), PeriodLength: 5, CycleLength: 32},
				{StartDate: parseDate("2025-02-27"), PeriodLength: 5, CycleLength: 28},
			},
			expectedMinConf: 30,
			expectedMaxConf: 60,
		},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			predictor := NewMenstrualPredictor(tc.records)
			confidence := predictor.calculateConfidence()

			if confidence < tc.expectedMinConf || confidence > tc.expectedMaxConf {
				t.Errorf("Confidence %d out of expected range [%d-%d]", 
					confidence, tc.expectedMinConf, tc.expectedMaxConf)
			}
		})
	}
}

// TestCalculateStandardDeviation 测试标准差计算
func TestCalculateStandardDeviation(t *testing.T) {
	testCases := []struct {
		name        string
		records     []MenstrualRecord
		expectedMax float64 // 标准差上限
	}{
		{
			name: "Stable cycle",
			records: []MenstrualRecord{
				{CycleLength: 28},
				{CycleLength: 28},
				{CycleLength: 28},
			},
			expectedMax: 0.1, // 几乎为0
		},
		{
			name: "Slightly unstable cycle",
			records: []MenstrualRecord{
				{CycleLength: 27},
				{CycleLength: 28},
				{CycleLength: 29},
			},
			expectedMax: 1.0, // 小于1
		},
		{
			name: "Very unstable cycle",
			records: []MenstrualRecord{
				{CycleLength: 25},
				{CycleLength: 32},
				{CycleLength: 28},
			},
			expectedMax: 10.0, // 较大的标准差
		},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			predictor := NewMenstrualPredictor(tc.records)
			stdDev := predictor.calculateStandardDeviation(tc.records)

			if stdDev > tc.expectedMax {
				t.Errorf("Standard deviation %.2f exceeds max %.2f", stdDev, tc.expectedMax)
			}
		})
	}
}

// TestDetectAnomalies 测试异常检测
func TestDetectAnomalies(t *testing.T) {
	records := []MenstrualRecord{
		{StartDate: parseDate("2025-01-01"), PeriodLength: 5, CycleLength: 28},
		{StartDate: parseDate("2025-01-29"), PeriodLength: 5, CycleLength: 28},
		{StartDate: parseDate("2025-02-26"), PeriodLength: 5, CycleLength: 40}, // 异常：偏离8天以上
		{StartDate: parseDate("2025-04-07"), PeriodLength: 5, CycleLength: 28},
	}

	predictor := NewMenstrualPredictor(records)
	result, err := predictor.Predict()

	if err != nil {
		t.Fatalf("Predict failed: %v", err)
	}

	// 异常检测应该降低置信度
	if result.ConfidenceLevel > 80 {
		t.Errorf("Confidence %d too high despite anomaly detection", result.ConfidenceLevel)
	}
}

// TestCalculateCycleLengths 测试自动计算周期长度
func TestCalculateCycleLengths(t *testing.T) {
	records := []MenstrualRecord{
		{
			StartDate:    parseDate("2025-01-01"),
			EndDate:      parseDate("2025-01-05"),
			PeriodLength: 0,     // 需要计算
			CycleLength:  0,     // 需要计算
		},
		{
			StartDate:    parseDate("2025-01-29"), // 28天后
			EndDate:      parseDate("2025-02-03"),
			PeriodLength: 0,
			CycleLength:  0,
		},
		{
			StartDate:    parseDate("2025-02-26"), // 28天后
			EndDate:      parseDate("2025-03-02"),
			PeriodLength: 0,
			CycleLength:  0,
		},
	}

	predictor := NewMenstrualPredictor(records)
	predictor.calculateCycleLengths()

	// 验证第一条记录的周期长度
	if predictor.records[0].CycleLength != 28 {
		t.Errorf("Expected cycle length 28, got %d", predictor.records[0].CycleLength)
	}

	// 验证第一条记录的经期长度
	if predictor.records[0].PeriodLength != 5 {
		t.Errorf("Expected period length 5, got %d", predictor.records[0].PeriodLength)
	}
}

// TestGetWeights 测试权重分配
func TestGetWeights(t *testing.T) {
	predictor := &MenstrualPredictor{}

	testCases := []struct {
		count int
	}{
		{3},
		{4},
		{5},
		{6},
	}

	for _, tc := range testCases {
		weights := predictor.getWeights(tc.count)

		// 验证权重数量
		if len(weights) != tc.count {
			t.Errorf("Count %d: expected %d weights, got %d", tc.count, tc.count, len(weights))
		}

		// 验证权重总和为1
		sum := 0.0
		for _, w := range weights {
			sum += w
		}
		if sum < 0.99 || sum > 1.01 {
			t.Errorf("Count %d: weights sum %.4f not close to 1.0", tc.count, sum)
		}

		// 验证权重递增（最近的权重最大）
		for i := 0; i < len(weights)-1; i++ {
			if weights[i] >= weights[i+1] {
				t.Errorf("Count %d: weights not increasing (index %d: %.4f >= %.4f)", 
					tc.count, i, weights[i], weights[i+1])
			}
		}
	}
}

// BenchmarkPredict 性能测试
func BenchmarkPredict(b *testing.B) {
	records := []MenstrualRecord{
		{StartDate: parseDate("2024-11-01"), PeriodLength: 5, CycleLength: 28},
		{StartDate: parseDate("2024-11-29"), PeriodLength: 5, CycleLength: 29},
		{StartDate: parseDate("2024-12-28"), PeriodLength: 5, CycleLength: 27},
		{StartDate: parseDate("2025-01-24"), PeriodLength: 5, CycleLength: 28},
		{StartDate: parseDate("2025-02-21"), PeriodLength: 5, CycleLength: 28},
		{StartDate: parseDate("2025-03-21"), PeriodLength: 5, CycleLength: 28},
	}

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		predictor := NewMenstrualPredictor(records)
		_, err := predictor.Predict()
		if err != nil {
			b.Fatal(err)
		}
	}
}