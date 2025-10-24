package data

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/log"
	"gorm.io/gorm"
)

// ==================== GORM模型 ====================

type Food struct {
	ID             int64     `gorm:"primaryKey;autoIncrement"`
	Name           string    `gorm:"type:varchar(128);not null"`
	Category       string    `gorm:"type:varchar(32);not null;index"`
	KcalPer100g    float64   `gorm:"column:kcal_per_100g;type:decimal(10,2);not null"`
	ProteinPer100g float64   `gorm:"column:protein_per_100g;type:decimal(10,2)"`
	FatPer100g     float64   `gorm:"column:fat_per_100g;type:decimal(10,2)"`
	CarbPer100g    float64   `gorm:"column:carb_per_100g;type:decimal(10,2)"`
	Description    string    `gorm:"type:text"`
	CreateTime     time.Time `gorm:"column:create_time;default:CURRENT_TIMESTAMP"`
	UpdateTime     time.Time `gorm:"column:update_time;default:CURRENT_TIMESTAMP"`
}

func (Food) TableName() string {
	return "foods"
}

type Exercise struct {
	ID            int64     `gorm:"primaryKey;autoIncrement"`
	Name          string    `gorm:"type:varchar(128);not null"`
	Category      string    `gorm:"type:varchar(32);not null;index"`
	MetValue      float64   `gorm:"column:met_value;type:decimal(10,2);not null"`
	UnitType      string    `gorm:"column:unit_type;type:varchar(32);not null"`
	CanHaveWeight bool      `gorm:"column:can_have_weight;default:false"`
	Description   string    `gorm:"type:text"`
	CreateTime    time.Time `gorm:"column:create_time;default:CURRENT_TIMESTAMP"`
	UpdateTime    time.Time `gorm:"column:update_time;default:CURRENT_TIMESTAMP"`
}

func (Exercise) TableName() string {
	return "exercises"
}

type DietRecord struct {
	ID         int64     `gorm:"primaryKey;autoIncrement"`
	UserID     int64     `gorm:"not null;index:idx_diet_records_user_date"`
	RecordDate time.Time `gorm:"type:date;not null;index:idx_diet_records_user_date"`
	MealType   string    `gorm:"type:varchar(32);not null"`
	FoodID     int64     `gorm:"not null"`
	FoodName   string    `gorm:"type:varchar(128);not null"`
	Amount     float64   `gorm:"type:decimal(10,2);not null"`
	Calories   float64   `gorm:"type:decimal(10,2);not null"`
	Protein    float64   `gorm:"type:decimal(10,2)"`
	Fat        float64   `gorm:"type:decimal(10,2)"`
	Carb       float64   `gorm:"type:decimal(10,2)"`
	CreateTime time.Time `gorm:"column:create_time;default:CURRENT_TIMESTAMP"`
	UpdateTime time.Time `gorm:"column:update_time;default:CURRENT_TIMESTAMP"`
}

func (DietRecord) TableName() string {
	return "diet_records"
}

type ExerciseRecord struct {
	ID              int64     `gorm:"primaryKey;autoIncrement"`
	UserID          int64     `gorm:"not null;index:idx_exercise_records_user_date"`
	RecordDate      time.Time `gorm:"type:date;not null;index:idx_exercise_records_user_date"`
	ExerciseID      int64     `gorm:"not null"`
	ExerciseName    string    `gorm:"type:varchar(128);not null"`
	DurationMinutes int32     `gorm:"type:int"`
	DistanceKm      float64   `gorm:"type:decimal(10,2)"`
	Reps            int32     `gorm:"type:int"`
	WeightKg        float64   `gorm:"type:decimal(10,2)"`
	CaloriesBurned  float64   `gorm:"type:decimal(10,2);not null"`
	CreateTime      time.Time `gorm:"column:create_time;default:CURRENT_TIMESTAMP"`
	UpdateTime      time.Time `gorm:"column:update_time;default:CURRENT_TIMESTAMP"`
}

func (ExerciseRecord) TableName() string {
	return "exercise_records"
}

type DailySummary struct {
	ID              int64     `gorm:"primaryKey;autoIncrement"`
	UserID          int64     `gorm:"not null;uniqueIndex:idx_user_summary_date"`
	SummaryDate     time.Time `gorm:"type:date;not null;uniqueIndex:idx_user_summary_date"`
	TotalIntake     float64   `gorm:"column:total_intake;type:decimal(10,2);default:0"`
	TotalBurned     float64   `gorm:"column:total_burned;type:decimal(10,2);default:0"`
	BMR             float64   `gorm:"type:decimal(10,2);default:0"`
	TDEE            float64   `gorm:"type:decimal(10,2);default:0"`
	NetCalories     float64   `gorm:"column:net_calories;type:decimal(10,2);default:0"`
	WeightKg        float64   `gorm:"column:weight_kg;type:decimal(10,2)"`
	DietDetails     string    `gorm:"column:diet_details;type:jsonb;default:'[]'"`       // JSON数组存储饮食详情
	ExerciseDetails string    `gorm:"column:exercise_details;type:jsonb;default:'[]'"`   // JSON数组存储运动详情
	Notes           string    `gorm:"type:text;default:''"`                               // 备注
	CreateTime      time.Time `gorm:"column:create_time;default:CURRENT_TIMESTAMP"`
	UpdateTime      time.Time `gorm:"column:update_time;default:CURRENT_TIMESTAMP"`
}

func (DailySummary) TableName() string {
	return "daily_summaries"
}

// ==================== Repository实现 ====================

type fitnessRepo struct {
	data *Data
	log  *log.Helper
}

func NewFitnessRepo(data *Data, logger log.Logger) biz.FitnessRepo {
	return &fitnessRepo{
		data: data,
		log:  log.NewHelper(log.With(logger, "module", "data/fitness")),
	}
}

// ==================== 食品管理 ====================

func (r *fitnessRepo) ListFoods(ctx context.Context, page, pageSize int32, category string) ([]*biz.Food, int64, error) {
	var foods []Food
	var total int64

	query := r.data.DB(ctx).Model(&Food{})
	if category != "" {
		query = query.Where("category = ?", category)
	}

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * pageSize
	if err := query.Offset(int(offset)).Limit(int(pageSize)).Order("id ASC").Find(&foods).Error; err != nil {
		return nil, 0, err
	}

	return r.foodsToDomain(foods), total, nil
}

func (r *fitnessRepo) GetFood(ctx context.Context, id int64) (*biz.Food, error) {
	var food Food
	if err := r.data.DB(ctx).Where("id = ?", id).First(&food).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrFoodNotFound
		}
		return nil, err
	}
	return r.foodToDomain(&food), nil
}

func (r *fitnessRepo) SearchFoods(ctx context.Context, keyword, category string, limit int32) ([]*biz.Food, error) {
	var foods []Food

	query := r.data.DB(ctx).Model(&Food{})
	if keyword != "" {
		query = query.Where("name LIKE ?", "%"+keyword+"%")
	}
	if category != "" {
		query = query.Where("category = ?", category)
	}

	if err := query.Limit(int(limit)).Order("id ASC").Find(&foods).Error; err != nil {
		return nil, err
	}

	return r.foodsToDomain(foods), nil
}

func (r *fitnessRepo) ListFoodCategories(ctx context.Context) ([]string, error) {
	var categories []string
	if err := r.data.DB(ctx).Model(&Food{}).
		Distinct("category").
		Order("category ASC").
		Pluck("category", &categories).Error; err != nil {
		return nil, err
	}
	return categories, nil
}

func (r *fitnessRepo) CreateFood(ctx context.Context, food *biz.Food) (*biz.Food, error) {
	po := &Food{
		Name:           food.Name,
		Category:       food.Category,
		KcalPer100g:    food.KcalPer100g,
		ProteinPer100g: food.ProteinPer100g,
		FatPer100g:     food.FatPer100g,
		CarbPer100g:    food.CarbPer100g,
		Description:    food.Description,
	}
	
	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		return nil, err
	}
	
	return r.foodToDomain(po), nil
}

func (r *fitnessRepo) UpdateFood(ctx context.Context, food *biz.Food) error {
	updates := make(map[string]interface{})
	
	if food.Name != "" {
		updates["name"] = food.Name
	}
	if food.Category != "" {
		updates["category"] = food.Category
	}
	if food.KcalPer100g != 0 {
		updates["kcal_per_100g"] = food.KcalPer100g
	}
	if food.ProteinPer100g != 0 {
		updates["protein_per_100g"] = food.ProteinPer100g
	}
	if food.FatPer100g != 0 {
		updates["fat_per_100g"] = food.FatPer100g
	}
	if food.CarbPer100g != 0 {
		updates["carb_per_100g"] = food.CarbPer100g
	}
	if food.Description != "" {
		updates["description"] = food.Description
	}
	
	if err := r.data.DB(ctx).Model(&Food{}).Where("id = ?", food.ID).Updates(updates).Error; err != nil {
		return err
	}
	return nil
}

func (r *fitnessRepo) DeleteFood(ctx context.Context, id int64) error {
	if err := r.data.DB(ctx).Delete(&Food{}, id).Error; err != nil {
		return err
	}
	return nil
}

// ==================== 运动管理 ====================

func (r *fitnessRepo) ListExercises(ctx context.Context, page, pageSize int32, category string) ([]*biz.Exercise, int64, error) {
	var exercises []Exercise
	var total int64

	query := r.data.DB(ctx).Model(&Exercise{})
	if category != "" {
		query = query.Where("category = ?", category)
	}

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * pageSize
	if err := query.Offset(int(offset)).Limit(int(pageSize)).Order("id ASC").Find(&exercises).Error; err != nil {
		return nil, 0, err
	}

	return r.exercisesToDomain(exercises), total, nil
}

func (r *fitnessRepo) GetExercise(ctx context.Context, id int64) (*biz.Exercise, error) {
	var exercise Exercise
	if err := r.data.DB(ctx).Where("id = ?", id).First(&exercise).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrExerciseNotFound
		}
		return nil, err
	}
	return r.exerciseToDomain(&exercise), nil
}

func (r *fitnessRepo) SearchExercises(ctx context.Context, keyword, category string, limit int32) ([]*biz.Exercise, error) {
	var exercises []Exercise

	query := r.data.DB(ctx).Model(&Exercise{})
	if keyword != "" {
		query = query.Where("name LIKE ?", "%"+keyword+"%")
	}
	if category != "" {
		query = query.Where("category = ?", category)
	}

	if err := query.Limit(int(limit)).Order("id ASC").Find(&exercises).Error; err != nil {
		return nil, err
	}

	return r.exercisesToDomain(exercises), nil
}

func (r *fitnessRepo) ListExerciseCategories(ctx context.Context) ([]string, error) {
	var categories []string
	if err := r.data.DB(ctx).Model(&Exercise{}).
		Distinct("category").
		Order("category ASC").
		Pluck("category", &categories).Error; err != nil {
		return nil, err
	}
	return categories, nil
}

func (r *fitnessRepo) CreateExercise(ctx context.Context, exercise *biz.Exercise) (*biz.Exercise, error) {
	po := &Exercise{
		Name:          exercise.Name,
		Category:      exercise.Category,
		MetValue:      exercise.MetValue,
		UnitType:      exercise.UnitType,
		CanHaveWeight: exercise.CanHaveWeight,
		Description:   exercise.Description,
	}
	
	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		return nil, err
	}
	
	return r.exerciseToDomain(po), nil
}

func (r *fitnessRepo) UpdateExercise(ctx context.Context, exercise *biz.Exercise) error {
	updates := make(map[string]interface{})
	
	if exercise.Name != "" {
		updates["name"] = exercise.Name
	}
	if exercise.Category != "" {
		updates["category"] = exercise.Category
	}
	if exercise.MetValue != 0 {
		updates["met_value"] = exercise.MetValue
	}
	if exercise.UnitType != "" {
		updates["unit_type"] = exercise.UnitType
	}
	// Boolean 值需要特殊处理，因为 false 是零值
	updates["can_have_weight"] = exercise.CanHaveWeight
	if exercise.Description != "" {
		updates["description"] = exercise.Description
	}
	
	if err := r.data.DB(ctx).Model(&Exercise{}).Where("id = ?", exercise.ID).Updates(updates).Error; err != nil {
		return err
	}
	return nil
}

func (r *fitnessRepo) DeleteExercise(ctx context.Context, id int64) error {
	if err := r.data.DB(ctx).Delete(&Exercise{}, id).Error; err != nil {
		return err
	}
	return nil
}

// ==================== 饮食记录 ====================

func (r *fitnessRepo) AddDietRecord(ctx context.Context, record *biz.DietRecord) (*biz.DietRecord, error) {
	po := &DietRecord{
		UserID:     record.UserID,
		RecordDate: record.RecordDate,
		MealType:   record.MealType,
		FoodID:     record.FoodID,
		FoodName:   record.FoodName,
		Amount:     record.Amount,
		Calories:   record.Calories,
		Protein:    record.Protein,
		Fat:        record.Fat,
		Carb:       record.Carb,
	}

	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		return nil, err
	}

	return r.dietRecordToDomain(po), nil
}

func (r *fitnessRepo) UpdateDietRecord(ctx context.Context, record *biz.DietRecord) error {
	updates := map[string]interface{}{
		"amount":   record.Amount,
		"calories": record.Calories,
		"protein":  record.Protein,
		"fat":      record.Fat,
		"carb":     record.Carb,
	}

	return r.data.DB(ctx).Model(&DietRecord{}).
		Where("id = ? AND user_id = ?", record.ID, record.UserID).
		Updates(updates).Error
}

func (r *fitnessRepo) DeleteDietRecord(ctx context.Context, userID, recordID int64) error {
	return r.data.DB(ctx).
		Where("id = ? AND user_id = ?", recordID, userID).
		Delete(&DietRecord{}).Error
}

func (r *fitnessRepo) ListDietRecords(ctx context.Context, userID int64, date time.Time) ([]*biz.DietRecord, error) {
	var records []DietRecord

	query := r.data.DB(ctx).Where("user_id = ?", userID)
	if !date.IsZero() {
		query = query.Where("record_date = ?", date.Format("2006-01-02"))
	}

	if err := query.Order("record_date DESC, create_time DESC").Find(&records).Error; err != nil {
		return nil, err
	}

	return r.dietRecordsToDomain(records), nil
}

// ==================== 运动记录 ====================

func (r *fitnessRepo) AddExerciseRecord(ctx context.Context, record *biz.ExerciseRecord) (*biz.ExerciseRecord, error) {
	po := &ExerciseRecord{
		UserID:          record.UserID,
		RecordDate:      record.RecordDate,
		ExerciseID:      record.ExerciseID,
		ExerciseName:    record.ExerciseName,
		DurationMinutes: record.DurationMinutes,
		DistanceKm:      record.DistanceKm,
		Reps:            record.Reps,
		WeightKg:        record.WeightKg,
		CaloriesBurned:  record.CaloriesBurned,
	}

	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		return nil, err
	}

	return r.exerciseRecordToDomain(po), nil
}

func (r *fitnessRepo) UpdateExerciseRecord(ctx context.Context, record *biz.ExerciseRecord) error {
	updates := map[string]interface{}{
		"duration_minutes": record.DurationMinutes,
		"distance_km":      record.DistanceKm,
		"reps":             record.Reps,
		"weight_kg":        record.WeightKg,
		"calories_burned":  record.CaloriesBurned,
	}

	return r.data.DB(ctx).Model(&ExerciseRecord{}).
		Where("id = ? AND user_id = ?", record.ID, record.UserID).
		Updates(updates).Error
}

func (r *fitnessRepo) DeleteExerciseRecord(ctx context.Context, userID, recordID int64) error {
	return r.data.DB(ctx).
		Where("id = ? AND user_id = ?", recordID, userID).
		Delete(&ExerciseRecord{}).Error
}

func (r *fitnessRepo) ListExerciseRecords(ctx context.Context, userID int64, date time.Time) ([]*biz.ExerciseRecord, error) {
	var records []ExerciseRecord

	query := r.data.DB(ctx).Where("user_id = ?", userID)
	if !date.IsZero() {
		query = query.Where("record_date = ?", date.Format("2006-01-02"))
	}

	if err := query.Order("record_date DESC, create_time DESC").Find(&records).Error; err != nil {
		return nil, err
	}

	return r.exerciseRecordsToDomain(records), nil
}

// ==================== 每日汇总 ====================

func (r *fitnessRepo) GetDailySummary(ctx context.Context, userID int64, date time.Time) (*biz.DailySummary, error) {
	var summary DailySummary
	err := r.data.DB(ctx).
		Where("user_id = ? AND summary_date = ?", userID, date.Format("2006-01-02")).
		First(&summary).Error

	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// 返回空汇总
			return &biz.DailySummary{
				UserID:      userID,
				SummaryDate: date,
			}, nil
		}
		return nil, err
	}

	return r.dailySummaryToDomain(&summary), nil
}

func (r *fitnessRepo) UpsertDailySummary(ctx context.Context, summary *biz.DailySummary) error {
	// 序列化详情为JSON
	dietDetailsJSON, err := json.Marshal(summary.DietDetails)
	if err != nil {
		return err
	}
	
	exerciseDetailsJSON, err := json.Marshal(summary.ExerciseDetails)
	if err != nil {
		return err
	}

	po := &DailySummary{
		UserID:          summary.UserID,
		SummaryDate:     summary.SummaryDate,
		TotalIntake:     summary.TotalIntake,
		TotalBurned:     summary.TotalBurned,
		BMR:             summary.BMR,
		TDEE:            summary.TDEE,
		NetCalories:     summary.NetCalories,
		WeightKg:        summary.WeightKg,
		DietDetails:     string(dietDetailsJSON),
		ExerciseDetails: string(exerciseDetailsJSON),
		Notes:           summary.Notes,
	}

	// 使用ON CONFLICT DO UPDATE (PostgreSQL)
	return r.data.DB(ctx).
		Exec(`
			INSERT INTO daily_summaries (user_id, summary_date, total_intake, total_burned, bmr, tdee, net_calories, weight_kg, diet_details, exercise_details, notes)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT (user_id, summary_date)
			DO UPDATE SET
				total_intake = EXCLUDED.total_intake,
				total_burned = EXCLUDED.total_burned,
				bmr = EXCLUDED.bmr,
				tdee = EXCLUDED.tdee,
				net_calories = EXCLUDED.net_calories,
				weight_kg = EXCLUDED.weight_kg,
				diet_details = EXCLUDED.diet_details,
				exercise_details = EXCLUDED.exercise_details,
				notes = EXCLUDED.notes,
				update_time = CURRENT_TIMESTAMP
		`, po.UserID, po.SummaryDate.Format("2006-01-02"), po.TotalIntake, po.TotalBurned, po.BMR, po.TDEE, po.NetCalories, po.WeightKg, po.DietDetails, po.ExerciseDetails, po.Notes).Error
}

func (r *fitnessRepo) GetDateRangeSummaries(ctx context.Context, userID int64, startDate, endDate time.Time) ([]*biz.DailySummary, error) {
	var summaries []DailySummary

	err := r.data.DB(ctx).
		Where("user_id = ? AND summary_date >= ? AND summary_date <= ?",
			userID, startDate.Format("2006-01-02"), endDate.Format("2006-01-02")).
		Order("summary_date ASC").
		Find(&summaries).Error

	if err != nil {
		return nil, err
	}

	return r.dailySummariesToDomain(summaries), nil
}

// ==================== 转换方法 ====================

func (r *fitnessRepo) foodToDomain(po *Food) *biz.Food {
	return &biz.Food{
		ID:             po.ID,
		Name:           po.Name,
		Category:       po.Category,
		KcalPer100g:    po.KcalPer100g,
		ProteinPer100g: po.ProteinPer100g,
		FatPer100g:     po.FatPer100g,
		CarbPer100g:    po.CarbPer100g,
		Description:    po.Description,
		CreatedAt:      po.CreateTime,
		UpdatedAt:      po.UpdateTime,
	}
}

func (r *fitnessRepo) foodsToDomain(pos []Food) []*biz.Food {
	result := make([]*biz.Food, 0, len(pos))
	for i := range pos {
		result = append(result, r.foodToDomain(&pos[i]))
	}
	return result
}

func (r *fitnessRepo) exerciseToDomain(po *Exercise) *biz.Exercise {
	return &biz.Exercise{
		ID:            po.ID,
		Name:          po.Name,
		Category:      po.Category,
		MetValue:      po.MetValue,
		UnitType:      po.UnitType,
		CanHaveWeight: po.CanHaveWeight,
		Description:   po.Description,
		CreatedAt:     po.CreateTime,
		UpdatedAt:     po.UpdateTime,
	}
}

func (r *fitnessRepo) exercisesToDomain(pos []Exercise) []*biz.Exercise {
	result := make([]*biz.Exercise, 0, len(pos))
	for i := range pos {
		result = append(result, r.exerciseToDomain(&pos[i]))
	}
	return result
}

func (r *fitnessRepo) dietRecordToDomain(po *DietRecord) *biz.DietRecord {
	return &biz.DietRecord{
		ID:         po.ID,
		UserID:     po.UserID,
		RecordDate: po.RecordDate,
		MealType:   po.MealType,
		FoodID:     po.FoodID,
		FoodName:   po.FoodName,
		Amount:     po.Amount,
		Calories:   po.Calories,
		Protein:    po.Protein,
		Fat:        po.Fat,
		Carb:       po.Carb,
		CreatedAt:  po.CreateTime,
		UpdatedAt:  po.UpdateTime,
	}
}

func (r *fitnessRepo) dietRecordsToDomain(pos []DietRecord) []*biz.DietRecord {
	result := make([]*biz.DietRecord, 0, len(pos))
	for i := range pos {
		result = append(result, r.dietRecordToDomain(&pos[i]))
	}
	return result
}

func (r *fitnessRepo) exerciseRecordToDomain(po *ExerciseRecord) *biz.ExerciseRecord {
	return &biz.ExerciseRecord{
		ID:              po.ID,
		UserID:          po.UserID,
		RecordDate:      po.RecordDate,
		ExerciseID:      po.ExerciseID,
		ExerciseName:    po.ExerciseName,
		DurationMinutes: po.DurationMinutes,
		DistanceKm:      po.DistanceKm,
		Reps:            po.Reps,
		WeightKg:        po.WeightKg,
		CaloriesBurned:  po.CaloriesBurned,
		CreatedAt:       po.CreateTime,
		UpdatedAt:       po.UpdateTime,
	}
}

func (r *fitnessRepo) exerciseRecordsToDomain(pos []ExerciseRecord) []*biz.ExerciseRecord {
	result := make([]*biz.ExerciseRecord, 0, len(pos))
	for i := range pos {
		result = append(result, r.exerciseRecordToDomain(&pos[i]))
	}
	return result
}

func (r *fitnessRepo) dailySummaryToDomain(po *DailySummary) *biz.DailySummary {
	// 反序列化详情
	var dietDetails []biz.DietDetail
	if po.DietDetails != "" && po.DietDetails != "[]" {
		if err := json.Unmarshal([]byte(po.DietDetails), &dietDetails); err != nil {
			r.log.Errorf("failed to unmarshal diet details: %v", err)
			dietDetails = []biz.DietDetail{}
		}
	} else {
		dietDetails = []biz.DietDetail{}
	}
	
	var exerciseDetails []biz.ExerciseDetail
	if po.ExerciseDetails != "" && po.ExerciseDetails != "[]" {
		if err := json.Unmarshal([]byte(po.ExerciseDetails), &exerciseDetails); err != nil {
			r.log.Errorf("failed to unmarshal exercise details: %v", err)
			exerciseDetails = []biz.ExerciseDetail{}
		}
	} else {
		exerciseDetails = []biz.ExerciseDetail{}
	}
	
	return &biz.DailySummary{
		ID:              po.ID,
		UserID:          po.UserID,
		SummaryDate:     po.SummaryDate,
		TotalIntake:     po.TotalIntake,
		TotalBurned:     po.TotalBurned,
		BMR:             po.BMR,
		TDEE:            po.TDEE,
		NetCalories:     po.NetCalories,
		WeightKg:        po.WeightKg,
		DietDetails:     dietDetails,
		ExerciseDetails: exerciseDetails,
		Notes:           po.Notes,
		CreatedAt:       po.CreateTime,
		UpdatedAt:       po.UpdateTime,
	}
}

func (r *fitnessRepo) dailySummariesToDomain(pos []DailySummary) []*biz.DailySummary {
	result := make([]*biz.DailySummary, 0, len(pos))
	for i := range pos {
		result = append(result, r.dailySummaryToDomain(&pos[i]))
	}
	return result
}
