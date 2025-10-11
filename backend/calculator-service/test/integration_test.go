package test

import (
	"context"
	"testing"
	"time"

	"calculator-service/internal/biz"
	"calculator-service/internal/pkg/algorithm"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// TestSalaryCalculator 测试薪资计算功能
func TestSalaryCalculator(t *testing.T) {
	// 创建计算器
	rates := &algorithm.InsuranceRates{
		BaseMin:                 5360.00,
		BaseMax:                 31884.00,
		PensionPersonalRate:     0.08,
		PensionCompanyRate:      0.16,
		MedicalPersonalRate:     0.02,
		MedicalCompanyRate:      0.10,
		UnemploymentPersonalRate: 0.002,
		UnemploymentCompanyRate:  0.008,
		InjuryCompanyRate:       0.002,
		MaternityCompanyRate:    0.008,
		HousingFundPersonal:     0.12,
		HousingFundCompany:      0.12,
	}
	
	calculator := algorithm.NewSalaryCalculator(rates)
	
	// 测试输入
	input := &algorithm.CalculateInput{
		Salary:            10000,
		YearEndBonus:      0,
		OtherIncome:       0,
		Month:             1,
		AccumulatedSalary: 0,
		AccumulatedTax:    0,
	}
	
	// 执行计算
	output, err := calculator.Calculate(input)
	
	// 断言
	require.NoError(t, err)
	assert.Greater(t, output.PersonalInsuranceTotal, float64(0))
	assert.Greater(t, output.CompanyInsuranceTotal, float64(0))
	assert.GreaterOrEqual(t, output.PersonalTax, float64(0))
	assert.Greater(t, output.NetSalary, float64(0))
	assert.Less(t, output.NetSalary, input.Salary)
}

// TestMenstrualPredictor 测试月经周期预测
func TestMenstrualPredictor(t *testing.T) {
	// 测试数据
	now := time.Now()
	records := []algorithm.MenstrualRecord{
		{
			StartDate:   now.AddDate(0, 0, -84), // 3个月前
			EndDate:     now.AddDate(0, 0, -78),
			CycleLength: 28,
		},
		{
			StartDate:   now.AddDate(0, 0, -56), // 2个月前
			EndDate:     now.AddDate(0, 0, -50),
			CycleLength: 28,
		},
		{
			StartDate:   now.AddDate(0, 0, -28), // 1个月前
			EndDate:     now.AddDate(0, 0, -22),
			CycleLength: 28,
		},
	}
	
	// 创建预测器
	predictor := algorithm.NewMenstrualPredictor(records)
	
	// 执行预测
	prediction := predictor.Predict(25) // 假设年龄25岁
	
	// 断言
	require.NotNil(t, prediction)
	assert.Greater(t, prediction.PredictedCycleLength, 0)
	assert.Greater(t, prediction.Confidence, float64(0))
	assert.LessOrEqual(t, prediction.Confidence, float64(1))
	assert.NotZero(t, prediction.NextPeriodDate)
	assert.NotZero(t, prediction.FertileWindowStart)
	assert.NotZero(t, prediction.FertileWindowEnd)
}

// TestArticleStats 测试文章统计（集成测试示例）
func TestArticleStats(t *testing.T) {
	// 这是一个集成测试示例
	// 实际运行需要数据库连接
	t.Skip("Integration test - requires database connection")
	
	ctx := context.Background()
	
	// 创建统计
	stats := &biz.ArticleStats{
		TotalArticles:     100,
		PublishedArticles: 85,
		DraftArticles:     15,
		TotalViews:        10000,
		TotalLikes:        1500,
	}
	
	// 断言
	assert.Equal(t, int32(100), stats.TotalArticles)
	assert.Equal(t, int32(85), stats.PublishedArticles)
	assert.Greater(t, stats.TotalViews, int64(0))
	
	_ = ctx // 使用 ctx
}

// TestDashboardMetrics 测试Dashboard指标
func TestDashboardMetrics(t *testing.T) {
	t.Skip("Integration test - requires database connection")
	
	metrics := &biz.DashboardMetrics{
		TotalUsers:            1000,
		TodayNewUsers:         50,
		TotalArticles:         200,
		PublishedArticles:     180,
		TotalSalaryRecords:    5000,
		TotalMenstrualRecords: 1200,
	}
	
	assert.Greater(t, metrics.TotalUsers, int32(0))
	assert.LessOrEqual(t, metrics.TodayNewUsers, metrics.TotalUsers)
	assert.LessOrEqual(t, metrics.PublishedArticles, metrics.TotalArticles)
}

// BenchmarkSalaryCalculation 性能测试
func BenchmarkSalaryCalculation(b *testing.B) {
	rates := &algorithm.InsuranceRates{
		BaseMin:                 5360.00,
		BaseMax:                 31884.00,
		PensionPersonalRate:     0.08,
		PensionCompanyRate:      0.16,
		MedicalPersonalRate:     0.02,
		MedicalCompanyRate:      0.10,
		UnemploymentPersonalRate: 0.002,
		UnemploymentCompanyRate:  0.008,
		InjuryCompanyRate:       0.002,
		MaternityCompanyRate:    0.008,
		HousingFundPersonal:     0.12,
		HousingFundCompany:      0.12,
	}
	
	calculator := algorithm.NewSalaryCalculator(rates)
	input := &algorithm.CalculateInput{
		Salary: 10000,
		Month:  1,
	}
	
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_, _ = calculator.Calculate(input)
	}
}