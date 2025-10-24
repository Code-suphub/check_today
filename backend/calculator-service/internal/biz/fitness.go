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
	ID              int64
	UserID          int64
	SummaryDate     time.Time
	TotalIntake     float64 // 总摄入
	TotalBurned     float64 // 总消耗
	BMR             float64 // 基础代谢
	TDEE            float64 // 总能量消耗
	NetCalories     float64 // 净热量
	WeightKg        float64 // 当日体重
	DietDetails     []DietDetail     // 饮食详情
	ExerciseDetails []ExerciseDetail // 运动详情
	Notes           string           // 备注
	CreatedAt       time.Time
	UpdatedAt       time.Time
}

// DietDetail 饮食详情（存储在 daily_summaries.diet_details JSON 字段中）
type DietDetail struct {
	ID       int64   `json:"id"`       // 记录ID（自增，用于编辑和删除）
	FoodID   int64   `json:"foodId"`   // 食品ID
	MealType string  `json:"mealType"` // 餐次
	FoodName string  `json:"foodName"` // 食品名称
	Amount   float64 `json:"amount"`   // 食用量(g)
	Calories float64 `json:"calories"` // 热量(kcal)
	Protein  float64 `json:"protein,omitempty"`  // 蛋白质(g)
	Fat      float64 `json:"fat,omitempty"`      // 脂肪(g)
	Carb     float64 `json:"carb,omitempty"`     // 碳水化合物(g)
}

// ExerciseDetail 运动详情（存储在 daily_summaries.exercise_details JSON 字段中）
type ExerciseDetail struct {
	ID           int64   `json:"id"`           // 记录ID（自增，用于编辑和删除）
	ExerciseID   int64   `json:"exerciseId"`   // 运动ID
	ExerciseName string  `json:"exerciseName"` // 运动名称
	Duration     int32   `json:"duration,omitempty"`     // 时长(分钟)
	Distance     float64 `json:"distance,omitempty"`     // 距离(公里)
	Reps         int32   `json:"reps,omitempty"`         // 次数
	Weight       float64 `json:"weight,omitempty"`       // 负重(kg)
	Calories     float64 `json:"calories"`               // 消耗热量(kcal)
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
	CreateFood(ctx context.Context, food *Food) (*Food, error)
	UpdateFood(ctx context.Context, food *Food) error
	DeleteFood(ctx context.Context, id int64) error

	// 运动管理
	ListExercises(ctx context.Context, page, pageSize int32, category string) ([]*Exercise, int64, error)
	GetExercise(ctx context.Context, id int64) (*Exercise, error)
	SearchExercises(ctx context.Context, keyword, category string, limit int32) ([]*Exercise, error)
	ListExerciseCategories(ctx context.Context) ([]string, error)
	CreateExercise(ctx context.Context, exercise *Exercise) (*Exercise, error)
	UpdateExercise(ctx context.Context, exercise *Exercise) error
	DeleteExercise(ctx context.Context, id int64) error

	// 每日汇总（饮食和运动记录都存储在这里的 JSON 字段中）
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

func (uc *FitnessUsecase) CreateFood(ctx context.Context, food *Food) (*Food, error) {
	return uc.repo.CreateFood(ctx, food)
}

func (uc *FitnessUsecase) UpdateFood(ctx context.Context, food *Food) error {
	return uc.repo.UpdateFood(ctx, food)
}

func (uc *FitnessUsecase) DeleteFood(ctx context.Context, id int64) error {
	return uc.repo.DeleteFood(ctx, id)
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

func (uc *FitnessUsecase) CreateExercise(ctx context.Context, exercise *Exercise) (*Exercise, error) {
	return uc.repo.CreateExercise(ctx, exercise)
}

func (uc *FitnessUsecase) UpdateExercise(ctx context.Context, exercise *Exercise) error {
	return uc.repo.UpdateExercise(ctx, exercise)
}

func (uc *FitnessUsecase) DeleteExercise(ctx context.Context, id int64) error {
	return uc.repo.DeleteExercise(ctx, id)
}

// ==================== 饮食记录 ====================

// AddDietRecord 添加饮食记录（直接操作 daily_summaries 的 JSON 字段）
func (uc *FitnessUsecase) AddDietRecord(ctx context.Context, userID int64, recordDate time.Time, mealType string, foodID int64, amount float64) (*DietDetail, error) {
	if amount <= 0 {
		return nil, ErrInvalidAmount
	}

	// 获取食品信息
	food, err := uc.repo.GetFood(ctx, foodID)
	if err != nil {
		return nil, err
	}

	// 获取或创建当日汇总
	summary, err := uc.repo.GetDailySummary(ctx, userID, recordDate)
	if err != nil {
		// 如果不存在，创建新的汇总
		summary = &DailySummary{
			UserID:          userID,
			SummaryDate:     recordDate,
			DietDetails:     []DietDetail{},
			ExerciseDetails: []ExerciseDetail{},
		}
	}

	// 生成新的记录ID（从现有记录的最大ID+1）
	newID := int64(1)
	for _, d := range summary.DietDetails {
		if d.ID >= newID {
			newID = d.ID + 1
		}
	}

	// 计算营养成分
	ratio := amount / 100.0
	newDetail := DietDetail{
		ID:       newID,
		FoodID:   foodID,
		MealType: mealType,
		FoodName: food.Name,
		Amount:   amount,
		Calories: food.KcalPer100g * ratio,
		Protein:  food.ProteinPer100g * ratio,
		Fat:      food.FatPer100g * ratio,
		Carb:     food.CarbPer100g * ratio,
	}

	// 添加到详情列表
	summary.DietDetails = append(summary.DietDetails, newDetail)

	// 重新计算汇总
	uc.recalculateSummary(ctx, summary)

	// 保存
	if err := uc.repo.UpsertDailySummary(ctx, summary); err != nil {
		return nil, err
	}

	return &newDetail, nil
}

// UpdateDietRecord 更新饮食记录
func (uc *FitnessUsecase) UpdateDietRecord(ctx context.Context, userID int64, date time.Time, recordID int64, amount float64) error {
	if amount <= 0 {
		return ErrInvalidAmount
	}

	// 获取当日汇总
	summary, err := uc.repo.GetDailySummary(ctx, userID, date)
	if err != nil {
		return err
	}

	// 查找目标记录
	found := false
	for i, detail := range summary.DietDetails {
		if detail.ID == recordID {
			// 获取食品信息重新计算
			food, err := uc.repo.GetFood(ctx, detail.FoodID)
			if err != nil {
				return err
			}

			ratio := amount / 100.0
			summary.DietDetails[i].Amount = amount
			summary.DietDetails[i].Calories = food.KcalPer100g * ratio
			summary.DietDetails[i].Protein = food.ProteinPer100g * ratio
			summary.DietDetails[i].Fat = food.FatPer100g * ratio
			summary.DietDetails[i].Carb = food.CarbPer100g * ratio
			found = true
			break
		}
	}

	if !found {
		return ErrDietRecordNotFound
	}

	// 重新计算汇总
	uc.recalculateSummary(ctx, summary)

	// 保存
	return uc.repo.UpsertDailySummary(ctx, summary)
}

// DeleteDietRecord 删除饮食记录
func (uc *FitnessUsecase) DeleteDietRecord(ctx context.Context, userID int64, date time.Time, recordID int64) error {
	// 获取当日汇总
	summary, err := uc.repo.GetDailySummary(ctx, userID, date)
	if err != nil {
		return err
	}

	// 查找并删除目标记录
	found := false
	newDetails := make([]DietDetail, 0, len(summary.DietDetails)-1)
	for _, detail := range summary.DietDetails {
		if detail.ID == recordID {
			found = true
			continue // 跳过这条记录
		}
		newDetails = append(newDetails, detail)
	}

	if !found {
		return ErrDietRecordNotFound
	}

	summary.DietDetails = newDetails

	// 重新计算汇总
	uc.recalculateSummary(ctx, summary)

	// 保存
	return uc.repo.UpsertDailySummary(ctx, summary)
}

// ListDietRecords 列出饮食记录
func (uc *FitnessUsecase) ListDietRecords(ctx context.Context, userID int64, date time.Time) ([]DietDetail, float64, error) {
	// 获取当日汇总
	summary, err := uc.repo.GetDailySummary(ctx, userID, date)
	if err != nil {
		// 如果没有记录，返回空数组
		return []DietDetail{}, 0, nil
	}

	var totalCalories float64
	for _, d := range summary.DietDetails {
		totalCalories += d.Calories
	}

	return summary.DietDetails, totalCalories, nil
}

// ==================== 运动记录 ====================

// AddExerciseRecord 添加运动记录（直接操作 daily_summaries 的 JSON 字段）
func (uc *FitnessUsecase) AddExerciseRecord(ctx context.Context, userID int64, recordDate time.Time, exerciseID int64, durationMinutes int32, distanceKm, weightKg float64, reps int32) (*ExerciseDetail, error) {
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

	// 获取或创建当日汇总
	summary, err := uc.repo.GetDailySummary(ctx, userID, recordDate)
	if err != nil {
		summary = &DailySummary{
			UserID:          userID,
			SummaryDate:     recordDate,
			DietDetails:     []DietDetail{},
			ExerciseDetails: []ExerciseDetail{},
		}
	}

	// 生成新的记录ID
	newID := int64(1)
	for _, e := range summary.ExerciseDetails {
		if e.ID >= newID {
			newID = e.ID + 1
		}
	}

	newDetail := ExerciseDetail{
		ID:           newID,
		ExerciseID:   exerciseID,
		ExerciseName: exercise.Name,
		Duration:     durationMinutes,
		Distance:     distanceKm,
		Reps:         reps,
		Weight:       weightKg,
		Calories:     caloriesBurned,
	}

	// 添加到详情列表
	summary.ExerciseDetails = append(summary.ExerciseDetails, newDetail)

	// 重新计算汇总
	uc.recalculateSummary(ctx, summary)

	// 保存
	if err := uc.repo.UpsertDailySummary(ctx, summary); err != nil {
		return nil, err
	}

	return &newDetail, nil
}

// UpdateExerciseRecord 更新运动记录
func (uc *FitnessUsecase) UpdateExerciseRecord(ctx context.Context, userID int64, date time.Time, recordID int64, durationMinutes int32, distanceKm, weightKg float64, reps int32) error {
	// 获取当日汇总
	summary, err := uc.repo.GetDailySummary(ctx, userID, date)
	if err != nil {
		return err
	}

	// 查找目标记录
	found := false
	for i, detail := range summary.ExerciseDetails {
		if detail.ID == recordID {
			// 获取运动信息重新计算
			exercise, err := uc.repo.GetExercise(ctx, detail.ExerciseID)
			if err != nil {
				return err
			}

			profile, err := uc.userProfileRepo.GetProfile(ctx, userID)
			bodyWeight := 65.0 // 默认体重
			if err == nil && profile.Weight != nil && *profile.Weight > 0 {
				bodyWeight = float64(*profile.Weight)
			}

			summary.ExerciseDetails[i].Duration = durationMinutes
			summary.ExerciseDetails[i].Distance = distanceKm
			summary.ExerciseDetails[i].Reps = reps
			summary.ExerciseDetails[i].Weight = weightKg
			summary.ExerciseDetails[i].Calories = uc.calculateCaloriesBurned(exercise, bodyWeight, durationMinutes, distanceKm, weightKg, reps)
			found = true
			break
		}
	}

	if !found {
		return ErrExerciseRecordNotFound
	}

	// 重新计算汇总
	uc.recalculateSummary(ctx, summary)

	// 保存
	return uc.repo.UpsertDailySummary(ctx, summary)
}

// DeleteExerciseRecord 删除运动记录
func (uc *FitnessUsecase) DeleteExerciseRecord(ctx context.Context, userID int64, date time.Time, recordID int64) error {
	// 获取当日汇总
	summary, err := uc.repo.GetDailySummary(ctx, userID, date)
	if err != nil {
		return err
	}

	// 查找并删除目标记录
	found := false
	newDetails := make([]ExerciseDetail, 0, len(summary.ExerciseDetails)-1)
	for _, detail := range summary.ExerciseDetails {
		if detail.ID == recordID {
			found = true
			continue // 跳过这条记录
		}
		newDetails = append(newDetails, detail)
	}

	if !found {
		return ErrExerciseRecordNotFound
	}

	summary.ExerciseDetails = newDetails

	// 重新计算汇总
	uc.recalculateSummary(ctx, summary)

	// 保存
	return uc.repo.UpsertDailySummary(ctx, summary)
}

// ListExerciseRecords 列出运动记录
func (uc *FitnessUsecase) ListExerciseRecords(ctx context.Context, userID int64, date time.Time) ([]ExerciseDetail, float64, error) {
	// 获取当日汇总
	summary, err := uc.repo.GetDailySummary(ctx, userID, date)
	if err != nil {
		// 如果没有记录，返回空数组
		return []ExerciseDetail{}, 0, nil
	}

	var totalBurned float64
	for _, e := range summary.ExerciseDetails {
		totalBurned += e.Calories
	}

	return summary.ExerciseDetails, totalBurned, nil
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

// recalculateSummary 重新计算汇总数据（从 DietDetails 和 ExerciseDetails 中计算）
func (uc *FitnessUsecase) recalculateSummary(ctx context.Context, summary *DailySummary) {
	// 计算总摄入
	var totalIntake float64
	for _, d := range summary.DietDetails {
		totalIntake += d.Calories
	}

	// 计算总消耗
	var totalBurned float64
	for _, e := range summary.ExerciseDetails {
		totalBurned += e.Calories
	}

	// 计算BMR
	bmrResult, err := uc.CalculateBMR(ctx, summary.UserID, 0, 0, 0, "")
	bmr := 0.0
	if err == nil {
		bmr = bmrResult.BMR
	}

	// 更新汇总字段
	summary.TotalIntake = totalIntake
	summary.TotalBurned = totalBurned
	summary.BMR = bmr
	summary.TDEE = bmr + totalBurned
	summary.NetCalories = totalIntake - (bmr + totalBurned)
}
