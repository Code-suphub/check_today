package biz

import (
	"context"
	"log"
	"strconv"
	"time"

	"calculator-service/internal/pkg/algorithm"
)

// PredictNextPeriod 预测下次月经
func (uc *MenstrualUsecase) PredictNextPeriod(ctx context.Context, userID int64, lastPeriodStart *string, customCycleLength *int32, age *int32) (*algorithm.PredictionResult, bool, error) {
	// 获取历史记录
	records, _, err := uc.repo.GetByUserID(ctx, userID, nil, nil, 12) // 获取最近12次
	if err != nil {
		return nil, false, err
	}

	if len(records) == 0 {
		return nil, false, algorithm.ErrNotEnoughData
	}

	// 转换为算法需要的格式
	algoRecords := make([]algorithm.MenstrualRecord, 0, len(records))
	for _, r := range records {
		// 尝试多种日期格式
		startDate, err := time.Parse("2006-01-02", r.StartDate)
		if err != nil {
			startDate, err = time.Parse(time.RFC3339, r.StartDate)
			if err != nil {
				log.Printf("WARN: Failed to parse startDate: %s, error: %v\n", r.StartDate, err)
				continue
			}
		}

		var endDate time.Time
		if r.EndDate != nil {
			endDate, err = time.Parse("2006-01-02", *r.EndDate)
			if err != nil {
				endDate, _ = time.Parse(time.RFC3339, *r.EndDate)
			}
		}

		var periodLength int
		if r.PeriodLength != nil {
			periodLength = int(*r.PeriodLength)
		}

		var cycleLength int
		if r.CycleLength != nil {
			cycleLength = int(*r.CycleLength)
		} else if customCycleLength != nil {
			cycleLength = int(*customCycleLength)
		}

		algoRecords = append(algoRecords, algorithm.MenstrualRecord{
			StartDate:    startDate,
			EndDate:      endDate,
			PeriodLength: periodLength,
			CycleLength:  cycleLength,
		})
	}

	// 使用高级算法（支持任何数量的记录）
	var result *algorithm.PredictionResult
	
	// 构建用户画像
	var profile *algorithm.UserProfile
	if age != nil && *age > 0 {
		profile = &algorithm.UserProfile{
			Age: int(*age),
			// TODO: 从用户信息获取体重和身高
		}
	}
	
	// 使用高级预测算法
	advPredictor := algorithm.NewAdvancedMenstrualPredictor(algoRecords, profile)
	advResult, err := advPredictor.Predict()
	if err != nil {
		// 如果高级算法失败，尝试降级到简单算法（仅当记录>=3时）
		if len(algoRecords) >= 3 {
			predictor := algorithm.NewMenstrualPredictor(algoRecords)
			if age != nil && *age > 0 {
				result, err = predictor.PredictWithAge(int(*age))
			} else {
				result, err = predictor.Predict()
			}
		}
		// 如果还是失败，返回错误
		if err != nil || result == nil {
			return nil, false, err
		}
	} else {
		// 转换高级预测结果为标准结果格式
		result = &algorithm.PredictionResult{
			PredictedStartDate:     advResult.PredictedStartDate,
			PredictedEndDate:       advResult.PredictedEndDate,
			ConfidenceLevel:        advResult.ConfidenceLevel,
			AverageCycleLength:     advResult.AverageCycleLength,
			AveragePeriodLength:    advResult.AveragePeriodLength,
			DataPointsCount:        advResult.DataPointsCount,
			CalculationMethod:      advResult.PredictionMethod,
			CycleStandardDeviation: advResult.CycleStdDev,
		}
	}

	if err != nil {
		return nil, false, err
	}

	// 保存预测历史（异步，不影响返回）
	go func() {
		ageValue := int32(0)
		if age != nil {
			ageValue = *age
		}
		prediction := &PredictionHistory{
			UserID:         userID,
			PredictionType: "next_period",
			PredictionDate: time.Now(),
			PredictedDate:  result.PredictedStartDate,
			CycleLength:    int32(result.AverageCycleLength),
			PeriodLength:   int32(result.AveragePeriodLength),
			Age:            ageValue,
		}
		_ = uc.repo.SavePredictionHistory(context.Background(), prediction)
	}()

	return result, true, nil
}

// PredictOvulation 预测排卵期
func (uc *MenstrualUsecase) PredictOvulation(ctx context.Context, userID int64, lastPeriodStart *string, cycleLength *int32) (*OvulationPrediction, bool, error) {
	// 获取历史记录
	records, _, err := uc.repo.GetByUserID(ctx, userID, nil, nil, 6)
	if err != nil {
		return nil, false, err
	}

	if len(records) < 3 {
		return nil, false, algorithm.ErrNotEnoughData
	}

	// 转换为算法需要的格式
	algoRecords := make([]algorithm.MenstrualRecord, 0, len(records))
	for _, r := range records {
		startDate, err := time.Parse("2006-01-02", r.StartDate)
		if err != nil {
			continue
		}

		var endDate time.Time
		if r.EndDate != nil {
			endDate, _ = time.Parse("2006-01-02", *r.EndDate)
		}

		var periodLength int
		if r.PeriodLength != nil {
			periodLength = int(*r.PeriodLength)
		}

		var cycle int
		if r.CycleLength != nil {
			cycle = int(*r.CycleLength)
		} else if cycleLength != nil {
			cycle = int(*cycleLength)
		}

		algoRecords = append(algoRecords, algorithm.MenstrualRecord{
			StartDate:    startDate,
			EndDate:      endDate,
			PeriodLength: periodLength,
			CycleLength:  cycle,
		})
	}

	// 创建预测器并预测下次月经
	predictor := algorithm.NewMenstrualPredictor(algoRecords)
	periodResult, err := predictor.Predict()
	if err != nil {
		return nil, false, err
	}

	// 计算排卵日（下次月经前14天）
	ovulationDate := periodResult.PredictedStartDate.AddDate(0, 0, -14)
	
	// 计算易孕期（排卵日前后5天）
	fertileWindowStart := ovulationDate.AddDate(0, 0, -5)
	fertileWindowEnd := ovulationDate.AddDate(0, 0, 5)

	result := &OvulationPrediction{
		OvulationDate:      ovulationDate,
		FertileWindowStart: fertileWindowStart,
		FertileWindowEnd:   fertileWindowEnd,
		ConfidenceLevel:    periodResult.ConfidenceLevel,
		Notes:              "排卵日为下次月经前14天，易孕期为排卵日前后5天（共11天）",
	}

	// 保存预测历史（异步）
	go func() {
		prediction := &PredictionHistory{
			UserID:         userID,
			PredictionType: "ovulation",
			PredictionDate: time.Now(),
			PredictedDate:  ovulationDate,
			CycleLength:    0, // 这里无法访问avgCycleLength
			PeriodLength:   0, // 这里无法访问avgPeriodLength
			Age:            0, // TODO: 从用户信息获取年龄
		}
		_ = uc.repo.SavePredictionHistory(context.Background(), prediction)
	}()

	return result, true, nil
}

// GetPredictionHistory 获取预测历史
func (uc *MenstrualUsecase) GetPredictionHistory(ctx context.Context, userID int64, predictionType *string, limit int32) ([]*PredictionHistory, int32, float32, error) {
	predictions, err := uc.repo.GetPredictionHistory(ctx, userID, predictionType, limit)
	if err != nil {
		return nil, 0, 0, err
	}

	// 计算平均准确度
	var totalAccuracy int32
	accurateCount := 0
	for _, p := range predictions {
		if p.AccuracyDays != nil {
			totalAccuracy += absInt32(*p.AccuracyDays)
			accurateCount++
		}
	}

	var avgAccuracy float32
	if accurateCount > 0 {
		avgAccuracy = float32(totalAccuracy) / float32(accurateCount)
	}

	return predictions, int32(len(predictions)), avgAccuracy, nil
}

// UpdatePredictionAccuracy 更新预测准确度
func (uc *MenstrualUsecase) UpdatePredictionAccuracy(ctx context.Context, userID int64, predictionID int64, actualDate time.Time) (*PredictionHistory, int32, error) {
	// 获取预测记录
	prediction, err := uc.repo.GetPredictionByID(ctx, predictionID)
	if err != nil {
		return nil, 0, err
	}

	// 验证用户权限
	if prediction.UserID != userID {
		return nil, 0, ErrRecordNotFound
	}

	// 计算准确度（天数差）
	accuracyDays := int32(actualDate.Sub(prediction.PredictedDate).Hours() / 24)

	// 更新记录
	prediction.ActualDate = &actualDate
	prediction.AccuracyDays = &accuracyDays

	if err := uc.repo.UpdatePredictionHistory(ctx, prediction); err != nil {
		return nil, 0, err
	}

	return prediction, accuracyDays, nil
}

// absInt32 获取 int32 的绝对值
func absInt32(n int32) int32 {
	if n < 0 {
		return -n
	}
	return n
}

// int32Ptr 返回 int32 指针
func int32Ptr(n int32) *int32 {
	return &n
}

// stringPtr 返回 string 指针
func stringPtr(s string) *string {
	return &s
}

// parseInt32 解析 string 为 int32
func parseInt32(s string) (int32, error) {
	i, err := strconv.ParseInt(s, 10, 32)
	return int32(i), err
}