package biz

import (
	"context"
	"errors"
	"math"
	"time"

	"github.com/go-kratos/kratos/v2/log"
)

// 错误定义
var (
	ErrFoodNotFound           = errors.New("food not found")
	ErrExerciseNotFound       = errors.New("exercise not found")
	ErrDietRecordNotFound     = errors.New("diet record not found")
	ErrExerciseRecordNotFound = errors.New("exercise record not found")
	ErrInvalidAmount          = errors.New("invalid amount")
	ErrInvalidDate            = errors.New("invalid date")
)

// ==================== 领域模型 ====================

// Food 食品
type Food struct {
	ID             int64
	Name           string
	Category       string
	KcalPer100g    float64
	ProteinPer100g float64
	FatPer100g     float64
	CarbPer100g    float64
	Description    string
	CreatedAt      time.Time
	UpdatedAt      time.Time
}

// Exercise 运动
type Exercise struct {
	ID            int64
	Name          string
	Category      string
	MetValue      float64 // MET值(代谢当量)
	UnitType      string  // duration, distance, reps, duration_distance
	CanHaveWeight bool
	Description   string
	CreatedAt     time.Time
	UpdatedAt     time.Time
}

// DietRecord 饮食记录
type DietRecord struct {
	ID         int64
	UserID     int64
	RecordDate time.Time
	MealType   string // breakfast, lunch, dinner, snack
	FoodID     int64
	FoodName   string
	Amount     float64 // 食用量(g)
	Calories   float64
	Protein    float64
	Fat        float64
	Carb       float64
	CreatedAt  time.Time
	UpdatedAt  time.Time
}

// ExerciseRecord 运动记录
type ExerciseRecord struct {
	ID              int64
	UserID          int64
	RecordDate      time.Time
	ExerciseID      int64
	ExerciseName    string
	DurationMinutes int32
	DistanceKm      float64
	Reps            int32
	WeightKg        float64
	CaloriesBurned  float64
	CreatedAt       time.Time
	UpdatedAt       time.Time
}

// DailySummary 每日汇总
type DailySummary struct {
	ID          int64
	UserID      int64
	SummaryDate time.Time
	TotalIntake float64 // 总摄入
	TotalBurned float64 // 总消耗
	BMR         float64 // 基础代谢
	TDEE        float64 // 总能量消耗
	NetCalories float64 // 净热量
	WeightKg    float64 // 当日体重
	CreatedAt   time.Time
	UpdatedAt   time.Time
}

// BMRResult BMR计算结果
type BMRResult struct {
	BMR             float64
	TDEESedentary   float64 // 久坐 (BMR * 1.2)
	TDEELight       float64 // 轻度活动 (BMR * 1.375)
	TDEEModerate    float64 // 中度活动 (BMR * 1.55)
	TDEEActive      float64 // 高度活动 (BMR * 1.725)
	TDEEVeryActive  float64 // 极度活动 (BMR * 1.9)
	FormulaUsed     string
}

// ==================== Repository接口 ====================

// FitnessRepo 健身仓库接口
type FitnessRepo interface {
	// 食品管理
	ListFoods(ctx context.Context, page, pageSize int32, category string) ([]*Food, int64, error)
	GetFood(ctx context.Context, id int64) (*Food, error)
	SearchFoods(ctx context.Context, keyword, category string, limit int32) ([]*Food, error)
	ListFoodCategories(ctx context.Context) ([]string, error)

	// 运动管理
	ListExercises(ctx context.Context, page, pageSize int32, category string) ([]*Exercise, int64, error)
	GetExercise(ctx context.Context, id int64) (*Exercise, error)
	SearchExercises(ctx context.Context, keyword, category string, limit int32) ([]*Exercise, error)
	ListExerciseCategories(ctx context.Context) ([]string, error)

	// 饮食记录
	AddDietRecord(ctx context.Context, record *DietRecord) (*DietRecord, error)
	UpdateDietRecord(ctx context.Context, record *DietRecord) error
	DeleteDietRecord(ctx context.Context, userID, recordID int64) error
	ListDietRecords(ctx context.Context, userID int64, date time.Time) ([]*DietRecord, error)

	// 运动记录
	AddExerciseRecord(ctx context.Context, record *ExerciseRecord) (*ExerciseRecord, error)
	UpdateExerciseRecord(ctx context.Context, record *ExerciseRecord) error
	DeleteExerciseRecord(ctx context.Context, userID, recordID int64) error
	ListExerciseRecords(ctx context.Context, userID int64, date time.Time) ([]*ExerciseRecord, error)

	// 每日汇总
	GetDailySummary(ctx context.Context, userID int64, date time.Time) (*DailySummary, error)
	UpsertDailySummary(ctx context.Context, summary *DailySummary) error
	GetDateRangeSummaries(ctx context.Context, userID int64, startDate, endDate time.Time) ([]*DailySummary, error)
}

// ==================== Usecase ====================

// FitnessUsecase 健身用例
type FitnessUsecase struct {
	repo            FitnessRepo
	userProfileRepo UserProfileRepo
	log             *log.Helper
}

// NewFitnessUsecase 创建健身用例
func NewFitnessUsecase(repo FitnessRepo, userProfileRepo UserProfileRepo, logger log.Logger) *FitnessUsecase {
	return &FitnessUsecase{
		repo:            repo,
		userProfileRepo: userProfileRepo,
		log:             log.NewHelper(log.With(logger, "module", "biz/fitness")),
	}
}

// ==================== 食品管理 ====================

func (uc *FitnessUsecase) ListFoods(ctx context.Context, page, pageSize int32, category string) ([]*Food, int64, error) {
	if page <= 0 {
		page = 1
	}
	if pageSize <= 0 || pageSize > 100 {
		pageSize = 20
	}
	return uc.repo.ListFoods(ctx, page, pageSize, category)
}

func (uc *FitnessUsecase) GetFood(ctx context.Context, id int64) (*Food, error) {
	return uc.repo.GetFood(ctx, id)
}

func (uc *FitnessUsecase) SearchFoods(ctx context.Context, keyword, category string, limit int32) ([]*Food, error) {
	if limit <= 0 || limit > 50 {
		limit = 20
	}
	return uc.repo.SearchFoods(ctx, keyword, category, limit)
}

func (uc *FitnessUsecase) ListFoodCategories(ctx context.Context) ([]string, error) {
	return uc.repo.ListFoodCategories(ctx)
}

// ==================== 运动管理 ====================

func (uc *FitnessUsecase) ListExercises(ctx context.Context, page, pageSize int32, category string) ([]*Exercise, int64, error) {
	if page <= 0 {
		page = 1
	}
	if pageSize <= 0 || pageSize > 100 {
		pageSize = 20
	}
	return uc.repo.ListExercises(ctx, page, pageSize, category)
}

func (uc *FitnessUsecase) GetExercise(ctx context.Context, id int64) (*Exercise, error) {
	return uc.repo.GetExercise(ctx, id)
}

func (uc *FitnessUsecase) SearchExercises(ctx context.Context, keyword, category string, limit int32) ([]*Exercise, error) {
	if limit <= 0 || limit > 50 {
		limit = 20
	}
	return uc.repo.SearchExercises(ctx, keyword, category, limit)
}

func (uc *FitnessUsecase) ListExerciseCategories(ctx context.Context) ([]string, error) {
	return uc.repo.ListExerciseCategories(ctx)
}

// ==================== 饮食记录 ====================

func (uc *FitnessUsecase) AddDietRecord(ctx context.Context, userID int64, recordDate time.Time, mealType string, foodID int64, amount float64) (*DietRecord, error) {
	if amount <= 0 {
		return nil, ErrInvalidAmount
	}

	// 获取食品信息
	food, err := uc.repo.GetFood(ctx, foodID)
	if err != nil {
		return nil, err
	}

	// 计算营养成分
	ratio := amount / 100.0
	record := &DietRecord{
		UserID:     userID,
		RecordDate: recordDate,
		MealType:   mealType,
		FoodID:     foodID,
		FoodName:   food.Name,
		Amount:     amount,
		Calories:   food.KcalPer100g * ratio,
		Protein:    food.ProteinPer100g * ratio,
		Fat:        food.FatPer100g * ratio,
		Carb:       food.CarbPer100g * ratio,
	}

	result, err := uc.repo.AddDietRecord(ctx, record)
	if err != nil {
		return nil, err
	}

	// 更新每日汇总
	go uc.updateDailySummaryAsync(userID, recordDate)

	return result, nil
}

func (uc *FitnessUsecase) UpdateDietRecord(ctx context.Context, userID, recordID int64, amount float64) error {
	if amount <= 0 {
		return ErrInvalidAmount
	}

	// 获取原记录
	records, err := uc.repo.ListDietRecords(ctx, userID, time.Time{})
	if err != nil {
		return err
	}

	var targetRecord *DietRecord
	for _, r := range records {
		if r.ID == recordID {
			targetRecord = r
			break
		}
	}
	if targetRecord == nil {
		return ErrDietRecordNotFound
	}

	// 获取食品信息重新计算
	food, err := uc.repo.GetFood(ctx, targetRecord.FoodID)
	if err != nil {
		return err
	}

	ratio := amount / 100.0
	targetRecord.Amount = amount
	targetRecord.Calories = food.KcalPer100g * ratio
	targetRecord.Protein = food.ProteinPer100g * ratio
	targetRecord.Fat = food.FatPer100g * ratio
	targetRecord.Carb = food.CarbPer100g * ratio

	err = uc.repo.UpdateDietRecord(ctx, targetRecord)
	if err != nil {
		return err
	}

	// 更新每日汇总
	go uc.updateDailySummaryAsync(userID, targetRecord.RecordDate)

	return nil
}

func (uc *FitnessUsecase) DeleteDietRecord(ctx context.Context, userID, recordID int64) error {
	// 获取记录日期用于更新汇总
	records, err := uc.repo.ListDietRecords(ctx, userID, time.Time{})
	if err != nil {
		return err
	}

	var recordDate time.Time
	for _, r := range records {
		if r.ID == recordID {
			recordDate = r.RecordDate
			break
		}
	}

	err = uc.repo.DeleteDietRecord(ctx, userID, recordID)
	if err != nil {
		return err
	}

	// 更新每日汇总
	if !recordDate.IsZero() {
		go uc.updateDailySummaryAsync(userID, recordDate)
	}

	return nil
}

func (uc *FitnessUsecase) ListDietRecords(ctx context.Context, userID int64, date time.Time) ([]*DietRecord, float64, error) {
	records, err := uc.repo.ListDietRecords(ctx, userID, date)
	if err != nil {
		return nil, 0, err
	}

	var totalCalories float64
	for _, r := range records {
		totalCalories += r.Calories
	}

	return records, totalCalories, nil
}

// ==================== 运动记录 ====================

func (uc *FitnessUsecase) AddExerciseRecord(ctx context.Context, userID int64, recordDate time.Time, exerciseID int64, durationMinutes int32, distanceKm, weightKg float64, reps int32) (*ExerciseRecord, error) {
	// 获取运动信息
	exercise, err := uc.repo.GetExercise(ctx, exerciseID)
	if err != nil {
		return nil, err
	}

	// 获取用户信息计算消耗
	profile, err := uc.userProfileRepo.GetProfile(ctx, userID)
	bodyWeight := 65.0 // 默认体重
	if err == nil && profile.Weight != nil && *profile.Weight > 0 {
		bodyWeight = float64(*profile.Weight)
	}

	// 计算卡路里消耗
	caloriesBurned := uc.calculateCaloriesBurned(exercise, bodyWeight, durationMinutes, distanceKm, weightKg, reps)

	record := &ExerciseRecord{
		UserID:          userID,
		RecordDate:      recordDate,
		ExerciseID:      exerciseID,
		ExerciseName:    exercise.Name,
		DurationMinutes: durationMinutes,
		DistanceKm:      distanceKm,
		Reps:            reps,
		WeightKg:        weightKg,
		CaloriesBurned:  caloriesBurned,
	}

	result, err := uc.repo.AddExerciseRecord(ctx, record)
	if err != nil {
		return nil, err
	}

	// 更新每日汇总
	go uc.updateDailySummaryAsync(userID, recordDate)

	return result, nil
}

func (uc *FitnessUsecase) UpdateExerciseRecord(ctx context.Context, userID, recordID int64, durationMinutes int32, distanceKm, weightKg float64, reps int32) error {
	// 获取原记录
	records, err := uc.repo.ListExerciseRecords(ctx, userID, time.Time{})
	if err != nil {
		return err
	}

	var targetRecord *ExerciseRecord
	for _, r := range records {
		if r.ID == recordID {
			targetRecord = r
			break
		}
	}
	if targetRecord == nil {
		return ErrExerciseRecordNotFound
	}

	// 获取运动和用户信息重新计算
	exercise, err := uc.repo.GetExercise(ctx, targetRecord.ExerciseID)
	if err != nil {
		return err
	}

	profile, err := uc.userProfileRepo.GetProfile(ctx, userID)
	bodyWeight := 65.0 // 默认体重
	if err == nil && profile.Weight != nil && *profile.Weight > 0 {
		bodyWeight = float64(*profile.Weight)
	}

	targetRecord.DurationMinutes = durationMinutes
	targetRecord.DistanceKm = distanceKm
	targetRecord.Reps = reps
	targetRecord.WeightKg = weightKg
	targetRecord.CaloriesBurned = uc.calculateCaloriesBurned(exercise, bodyWeight, durationMinutes, distanceKm, weightKg, reps)

	err = uc.repo.UpdateExerciseRecord(ctx, targetRecord)
	if err != nil {
		return err
	}

	// 更新每日汇总
	go uc.updateDailySummaryAsync(userID, targetRecord.RecordDate)

	return nil
}

func (uc *FitnessUsecase) DeleteExerciseRecord(ctx context.Context, userID, recordID int64) error {
	// 获取记录日期
	records, err := uc.repo.ListExerciseRecords(ctx, userID, time.Time{})
	if err != nil {
		return err
	}

	var recordDate time.Time
	for _, r := range records {
		if r.ID == recordID {
			recordDate = r.RecordDate
			break
		}
	}

	err = uc.repo.DeleteExerciseRecord(ctx, userID, recordID)
	if err != nil {
		return err
	}

	if !recordDate.IsZero() {
		go uc.updateDailySummaryAsync(userID, recordDate)
	}

	return nil
}

func (uc *FitnessUsecase) ListExerciseRecords(ctx context.Context, userID int64, date time.Time) ([]*ExerciseRecord, float64, error) {
	records, err := uc.repo.ListExerciseRecords(ctx, userID, date)
	if err != nil {
		return nil, 0, err
	}

	var totalBurned float64
	for _, r := range records {
		totalBurned += r.CaloriesBurned
	}

	return records, totalBurned, nil
}

// ==================== 每日汇总 ====================

func (uc *FitnessUsecase) GetDailySummary(ctx context.Context, userID int64, date time.Time) (*DailySummary, error) {
	summary, err := uc.repo.GetDailySummary(ctx, userID, date)
	if err != nil {
		return nil, err
	}

	// 如果汇总中BMR为0，尝试计算并更新
	if summary.BMR == 0 {
		bmrResult, err := uc.CalculateBMR(ctx, userID, 0, 0, 0, "")
		if err == nil {
			summary.BMR = bmrResult.BMR
			summary.TDEE = bmrResult.BMR + summary.TotalBurned
			summary.NetCalories = summary.TotalIntake - summary.TDEE
			// 异步更新数据库
			go func() {
				uc.repo.UpsertDailySummary(context.Background(), summary)
			}()
		}
	}

	return summary, nil
}

func (uc *FitnessUsecase) GetDateRangeStatistics(ctx context.Context, userID int64, startDate, endDate time.Time) ([]*DailySummary, float64, float64, float64, float64, error) {
	summaries, err := uc.repo.GetDateRangeSummaries(ctx, userID, startDate, endDate)
	if err != nil {
		return nil, 0, 0, 0, 0, err
	}

	if len(summaries) == 0 {
		return summaries, 0, 0, 0, 0, nil
	}

	var totalIntake, totalBurned, totalBMR, totalNet float64
	for _, s := range summaries {
		totalIntake += s.TotalIntake
		totalBurned += s.TotalBurned
		totalBMR += s.BMR
		totalNet += s.NetCalories
	}

	count := float64(len(summaries))
	return summaries, totalIntake / count, totalBurned / count, totalBMR / count, totalNet / count, nil
}

// ==================== BMR计算 ====================

// CalculateBMR 计算基础代谢率
// 使用Harris-Benedict公式（修订版）
func (uc *FitnessUsecase) CalculateBMR(ctx context.Context, userID int64, age int32, weight, height float64, gender string) (*BMRResult, error) {
	// 如果未提供参数，从用户资料获取
	if age == 0 || weight == 0 || height == 0 {
		profile, err := uc.userProfileRepo.GetProfile(ctx, userID)
		if err == nil {
			if age == 0 && profile.Age != nil && *profile.Age > 0 {
				age = *profile.Age
			}
			if weight == 0 && profile.Weight != nil && *profile.Weight > 0 {
				weight = float64(*profile.Weight)
			}
			if height == 0 && profile.Height != nil && *profile.Height > 0 {
				height = float64(*profile.Height)
			}
		}
	}

	// 默认值
	if age == 0 {
		age = 30
	}
	if weight == 0 {
		weight = 65
	}
	if height == 0 {
		height = 170
	}
	if gender == "" {
		gender = "male"
	}

	var bmr float64
	// Harris-Benedict公式（修订版）
	if gender == "female" {
		bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * float64(age))
	} else {
		bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * float64(age))
	}

	return &BMRResult{
		BMR:            math.Round(bmr*100) / 100,
		TDEESedentary:  math.Round(bmr*1.2*100) / 100,
		TDEELight:      math.Round(bmr*1.375*100) / 100,
		TDEEModerate:   math.Round(bmr*1.55*100) / 100,
		TDEEActive:     math.Round(bmr*1.725*100) / 100,
		TDEEVeryActive: math.Round(bmr*1.9*100) / 100,
		FormulaUsed:    "Harris-Benedict (Revised)",
	}, nil
}

// ==================== 辅助方法 ====================

// calculateCaloriesBurned 计算运动消耗的卡路里
// 公式: 卡路里 = MET × 体重(kg) × 时长(小时)
func (uc *FitnessUsecase) calculateCaloriesBurned(exercise *Exercise, bodyWeight float64, durationMinutes int32, distanceKm, weightKg float64, reps int32) float64 {
	var calories float64

	switch exercise.UnitType {
	case "duration":
		// 仅时长
		hours := float64(durationMinutes) / 60.0
		calories = exercise.MetValue * bodyWeight * hours

	case "distance":
		// 距离（假设速度恒定）
		// 简化处理：假设跑步约8分钟/公里
		estimatedMinutes := distanceKm * 8.0
		hours := estimatedMinutes / 60.0
		calories = exercise.MetValue * bodyWeight * hours

	case "duration_distance":
		// 时长+距离
		hours := float64(durationMinutes) / 60.0
		calories = exercise.MetValue * bodyWeight * hours

	case "reps":
		// 次数（力量训练）
		// 简化：假设每10个reps约等于1分钟
		estimatedMinutes := float64(reps) / 10.0
		hours := estimatedMinutes / 60.0
		baseCal := exercise.MetValue * bodyWeight * hours
		
		// 如果有负重，增加消耗（每kg负重增加5%）
		if weightKg > 0 {
			weightFactor := 1.0 + (weightKg * 0.05)
			calories = baseCal * weightFactor
		} else {
			calories = baseCal
		}

	default:
		// 默认使用时长
		hours := float64(durationMinutes) / 60.0
		calories = exercise.MetValue * bodyWeight * hours
	}

	return math.Round(calories*100) / 100
}

// updateDailySummaryAsync 异步更新每日汇总
func (uc *FitnessUsecase) updateDailySummaryAsync(userID int64, date time.Time) {
	ctx := context.Background()

	// 获取当日饮食记录
	dietRecords, err := uc.repo.ListDietRecords(ctx, userID, date)
	if err != nil {
		uc.log.Errorf("failed to list diet records: %v", err)
		return
	}

	// 获取当日运动记录
	exerciseRecords, err := uc.repo.ListExerciseRecords(ctx, userID, date)
	if err != nil {
		uc.log.Errorf("failed to list exercise records: %v", err)
		return
	}

	// 计算总摄入
	var totalIntake float64
	for _, r := range dietRecords {
		totalIntake += r.Calories
	}

	// 计算总消耗
	var totalBurned float64
	for _, r := range exerciseRecords {
		totalBurned += r.CaloriesBurned
	}

	// 计算BMR
	bmrResult, err := uc.CalculateBMR(ctx, userID, 0, 0, 0, "")
	if err != nil {
		uc.log.Errorf("failed to calculate BMR: %v", err)
		return
	}

	// 创建或更新汇总
	summary := &DailySummary{
		UserID:      userID,
		SummaryDate: date,
		TotalIntake: totalIntake,
		TotalBurned: totalBurned,
		BMR:         bmrResult.BMR,
		TDEE:        bmrResult.BMR + totalBurned,
		NetCalories: totalIntake - (bmrResult.BMR + totalBurned),
	}

	if err := uc.repo.UpsertDailySummary(ctx, summary); err != nil {
		uc.log.Errorf("failed to upsert daily summary: %v", err)
	}
}
