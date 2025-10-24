package service

import (
	"context"
	"time"

	pb "calculator-service/api/fitness/v1"
	"calculator-service/internal/biz"
	"calculator-service/internal/middleware"

	"github.com/go-kratos/kratos/v2/errors"
	"google.golang.org/protobuf/types/known/emptypb"
)

type FitnessService struct {
	pb.UnimplementedFitnessServiceServer

	uc *biz.FitnessUsecase
}

func NewFitnessService(uc *biz.FitnessUsecase) *FitnessService {
	return &FitnessService{uc: uc}
}

// ==================== 食品管理 ====================

func (s *FitnessService) ListFoods(ctx context.Context, req *pb.ListFoodsRequest) (*pb.ListFoodsReply, error) {
	page := int32(1)
	pageSize := int32(20)
	category := ""

	if req.Page != nil {
		page = *req.Page
	}
	if req.PageSize != nil {
		pageSize = *req.PageSize
	}
	if req.Category != nil {
		category = *req.Category
	}

	foods, total, err := s.uc.ListFoods(ctx, page, pageSize, category)
	if err != nil {
		return nil, errors.InternalServer("LIST_FOODS_FAILED", err.Error())
	}

	pbFoods := make([]*pb.Food, 0, len(foods))
	for _, food := range foods {
		pbFoods = append(pbFoods, s.foodToProto(food))
	}

	return &pb.ListFoodsReply{
		Foods:    pbFoods,
		Total:    int32(total),
		Page:     page,
		PageSize: pageSize,
	}, nil
}

func (s *FitnessService) GetFood(ctx context.Context, req *pb.GetFoodRequest) (*pb.GetFoodReply, error) {
	food, err := s.uc.GetFood(ctx, req.Id)
	if err != nil {
		if err == biz.ErrFoodNotFound {
			return nil, errors.NotFound("FOOD_NOT_FOUND", "food not found")
		}
		return nil, errors.InternalServer("GET_FOOD_FAILED", err.Error())
	}

	return &pb.GetFoodReply{
		Food: s.foodToProto(food),
	}, nil
}

func (s *FitnessService) SearchFoods(ctx context.Context, req *pb.SearchFoodsRequest) (*pb.SearchFoodsReply, error) {
	category := ""
	limit := int32(20)

	if req.Category != nil {
		category = *req.Category
	}
	if req.Limit != nil {
		limit = *req.Limit
	}

	foods, err := s.uc.SearchFoods(ctx, req.Keyword, category, limit)
	if err != nil {
		return nil, errors.InternalServer("SEARCH_FOODS_FAILED", err.Error())
	}

	pbFoods := make([]*pb.Food, 0, len(foods))
	for _, food := range foods {
		pbFoods = append(pbFoods, s.foodToProto(food))
	}

	return &pb.SearchFoodsReply{Foods: pbFoods}, nil
}

func (s *FitnessService) ListFoodCategories(ctx context.Context, req *emptypb.Empty) (*pb.ListFoodCategoriesReply, error) {
	categories, err := s.uc.ListFoodCategories(ctx)
	if err != nil {
		return nil, errors.InternalServer("LIST_FOOD_CATEGORIES_FAILED", err.Error())
	}

	return &pb.ListFoodCategoriesReply{Categories: categories}, nil
}

// ==================== 运动管理 ====================

func (s *FitnessService) ListExercises(ctx context.Context, req *pb.ListExercisesRequest) (*pb.ListExercisesReply, error) {
	page := int32(1)
	pageSize := int32(20)
	category := ""

	if req.Page != nil {
		page = *req.Page
	}
	if req.PageSize != nil {
		pageSize = *req.PageSize
	}
	if req.Category != nil {
		category = *req.Category
	}

	exercises, total, err := s.uc.ListExercises(ctx, page, pageSize, category)
	if err != nil {
		return nil, errors.InternalServer("LIST_EXERCISES_FAILED", err.Error())
	}

	pbExercises := make([]*pb.Exercise, 0, len(exercises))
	for _, exercise := range exercises {
		pbExercises = append(pbExercises, s.exerciseToProto(exercise))
	}

	return &pb.ListExercisesReply{
		Exercises: pbExercises,
		Total:     int32(total),
		Page:      page,
		PageSize:  pageSize,
	}, nil
}

func (s *FitnessService) GetExercise(ctx context.Context, req *pb.GetExerciseRequest) (*pb.GetExerciseReply, error) {
	exercise, err := s.uc.GetExercise(ctx, req.Id)
	if err != nil {
		if err == biz.ErrExerciseNotFound {
			return nil, errors.NotFound("EXERCISE_NOT_FOUND", "exercise not found")
		}
		return nil, errors.InternalServer("GET_EXERCISE_FAILED", err.Error())
	}

	return &pb.GetExerciseReply{
		Exercise: s.exerciseToProto(exercise),
	}, nil
}

func (s *FitnessService) SearchExercises(ctx context.Context, req *pb.SearchExercisesRequest) (*pb.SearchExercisesReply, error) {
	category := ""
	limit := int32(20)

	if req.Category != nil {
		category = *req.Category
	}
	if req.Limit != nil {
		limit = *req.Limit
	}

	exercises, err := s.uc.SearchExercises(ctx, req.Keyword, category, limit)
	if err != nil {
		return nil, errors.InternalServer("SEARCH_EXERCISES_FAILED", err.Error())
	}

	pbExercises := make([]*pb.Exercise, 0, len(exercises))
	for _, exercise := range exercises {
		pbExercises = append(pbExercises, s.exerciseToProto(exercise))
	}

	return &pb.SearchExercisesReply{Exercises: pbExercises}, nil
}

func (s *FitnessService) ListExerciseCategories(ctx context.Context, req *emptypb.Empty) (*pb.ListExerciseCategoriesReply, error) {
	categories, err := s.uc.ListExerciseCategories(ctx)
	if err != nil {
		return nil, errors.InternalServer("LIST_EXERCISE_CATEGORIES_FAILED", err.Error())
	}

	return &pb.ListExerciseCategoriesReply{Categories: categories}, nil
}

// ==================== 饮食记录 ====================

func (s *FitnessService) AddDietRecord(ctx context.Context, req *pb.AddDietRecordRequest) (*pb.AddDietRecordReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	recordDate, err := time.Parse("2006-01-02", req.RecordDate)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	record, err := s.uc.AddDietRecord(ctx, userID, recordDate, req.MealType, req.FoodId, req.Amount)
	if err != nil {
		return nil, errors.InternalServer("ADD_DIET_RECORD_FAILED", err.Error())
	}

	return &pb.AddDietRecordReply{
		Id:       record.ID,
		Calories: record.Calories,
		Message:  "添加成功",
	}, nil
}

func (s *FitnessService) UpdateDietRecord(ctx context.Context, req *pb.UpdateDietRecordRequest) (*pb.UpdateDietRecordReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	if req.Amount == nil {
		return nil, errors.BadRequest("INVALID_AMOUNT", "amount is required")
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	if err := s.uc.UpdateDietRecord(ctx, userID, date, req.Id, *req.Amount); err != nil {
		return nil, errors.InternalServer("UPDATE_DIET_RECORD_FAILED", err.Error())
	}

	return &pb.UpdateDietRecordReply{Message: "更新成功"}, nil
}

func (s *FitnessService) DeleteDietRecord(ctx context.Context, req *pb.DeleteDietRecordRequest) (*emptypb.Empty, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	if err := s.uc.DeleteDietRecord(ctx, userID, date, req.Id); err != nil {
		return nil, errors.InternalServer("DELETE_DIET_RECORD_FAILED", err.Error())
	}

	return &emptypb.Empty{}, nil
}

func (s *FitnessService) ListDietRecords(ctx context.Context, req *pb.ListDietRecordsRequest) (*pb.ListDietRecordsReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	records, totalCalories, err := s.uc.ListDietRecords(ctx, userID, date)
	if err != nil {
		return nil, errors.InternalServer("LIST_DIET_RECORDS_FAILED", err.Error())
	}

	pbRecords := make([]*pb.DietRecord, 0, len(records))
	for _, detail := range records {
		pbRecords = append(pbRecords, s.dietDetailToProto(userID, req.Date, detail))
	}

	return &pb.ListDietRecordsReply{
		Records:       pbRecords,
		TotalCalories: totalCalories,
	}, nil
}

// ==================== 运动记录 ====================

func (s *FitnessService) AddExerciseRecord(ctx context.Context, req *pb.AddExerciseRecordRequest) (*pb.AddExerciseRecordReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	recordDate, err := time.Parse("2006-01-02", req.RecordDate)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	durationMinutes := int32(0)
	distanceKm := 0.0
	weightKg := 0.0
	reps := int32(0)

	if req.DurationMinutes != nil {
		durationMinutes = *req.DurationMinutes
	}
	if req.DistanceKm != nil {
		distanceKm = *req.DistanceKm
	}
	if req.WeightKg != nil {
		weightKg = *req.WeightKg
	}
	if req.Reps != nil {
		reps = *req.Reps
	}

	record, err := s.uc.AddExerciseRecord(ctx, userID, recordDate, req.ExerciseId, durationMinutes, distanceKm, weightKg, reps)
	if err != nil {
		return nil, errors.InternalServer("ADD_EXERCISE_RECORD_FAILED", err.Error())
	}

	return &pb.AddExerciseRecordReply{
		Id:             record.ID,
		CaloriesBurned: record.Calories,
		Message:        "添加成功",
	}, nil
}

func (s *FitnessService) UpdateExerciseRecord(ctx context.Context, req *pb.UpdateExerciseRecordRequest) (*pb.UpdateExerciseRecordReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	durationMinutes := int32(0)
	distanceKm := 0.0
	weightKg := 0.0
	reps := int32(0)

	if req.DurationMinutes != nil {
		durationMinutes = *req.DurationMinutes
	}
	if req.DistanceKm != nil {
		distanceKm = *req.DistanceKm
	}
	if req.WeightKg != nil {
		weightKg = *req.WeightKg
	}
	if req.Reps != nil {
		reps = *req.Reps
	}

	if err := s.uc.UpdateExerciseRecord(ctx, userID, date, req.Id, durationMinutes, distanceKm, weightKg, reps); err != nil {
		return nil, errors.InternalServer("UPDATE_EXERCISE_RECORD_FAILED", err.Error())
	}

	return &pb.UpdateExerciseRecordReply{Message: "更新成功"}, nil
}

func (s *FitnessService) DeleteExerciseRecord(ctx context.Context, req *pb.DeleteExerciseRecordRequest) (*emptypb.Empty, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	if err := s.uc.DeleteExerciseRecord(ctx, userID, date, req.Id); err != nil {
		return nil, errors.InternalServer("DELETE_EXERCISE_RECORD_FAILED", err.Error())
	}

	return &emptypb.Empty{}, nil
}

func (s *FitnessService) ListExerciseRecords(ctx context.Context, req *pb.ListExerciseRecordsRequest) (*pb.ListExerciseRecordsReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	records, totalBurned, err := s.uc.ListExerciseRecords(ctx, userID, date)
	if err != nil {
		return nil, errors.InternalServer("LIST_EXERCISE_RECORDS_FAILED", err.Error())
	}

	pbRecords := make([]*pb.ExerciseRecord, 0, len(records))
	for _, detail := range records {
		pbRecords = append(pbRecords, s.exerciseDetailToProto(userID, req.Date, detail))
	}

	return &pb.ListExerciseRecordsReply{
		Records:             pbRecords,
		TotalCaloriesBurned: totalBurned,
	}, nil
}

// ==================== 每日汇总 ====================

func (s *FitnessService) GetDailySummary(ctx context.Context, req *pb.GetDailySummaryRequest) (*pb.GetDailySummaryReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format")
	}

	summary, err := s.uc.GetDailySummary(ctx, userID, date)
	if err != nil {
		return nil, errors.InternalServer("GET_DAILY_SUMMARY_FAILED", err.Error())
	}

	return &pb.GetDailySummaryReply{
		Summary: s.dailySummaryToProto(summary),
	}, nil
}

func (s *FitnessService) GetDateRangeStatistics(ctx context.Context, req *pb.GetDateRangeStatisticsRequest) (*pb.GetDateRangeStatisticsReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	startDate, err := time.Parse("2006-01-02", req.StartDate)
	if err != nil {
		return nil, errors.BadRequest("INVALID_START_DATE", "invalid start date format")
	}

	endDate, err := time.Parse("2006-01-02", req.EndDate)
	if err != nil {
		return nil, errors.BadRequest("INVALID_END_DATE", "invalid end date format")
	}

	summaries, avgIntake, avgBurned, avgBMR, avgNet, err := s.uc.GetDateRangeStatistics(ctx, userID, startDate, endDate)
	if err != nil {
		return nil, errors.InternalServer("GET_DATE_RANGE_STATISTICS_FAILED", err.Error())
	}

	pbSummaries := make([]*pb.DailySummary, 0, len(summaries))
	for _, summary := range summaries {
		pbSummaries = append(pbSummaries, s.dailySummaryToProto(summary))
	}

	return &pb.GetDateRangeStatisticsReply{
		Summaries:  pbSummaries,
		AvgIntake:  avgIntake,
		AvgBurned:  avgBurned,
		AvgBmr:     avgBMR,
		AvgNet:     avgNet,
	}, nil
}

// ==================== 食品管理（CRUD） ====================

func (s *FitnessService) CreateFood(ctx context.Context, req *pb.CreateFoodRequest) (*pb.CreateFoodReply, error) {
	// TODO: 添加管理员权限检查
	
	food := &biz.Food{
		Name:           req.Name,
		Category:       req.Category,
		KcalPer100g:    req.KcalPer_100G,
		ProteinPer100g: req.GetProteinPer_100G(),
		FatPer100g:     req.GetFatPer_100G(),
		CarbPer100g:    req.GetCarbPer_100G(),
		Description:    req.GetDescription(),
	}
	
	createdFood, err := s.uc.CreateFood(ctx, food)
	if err != nil {
		return nil, errors.InternalServer("CREATE_FOOD_FAILED", err.Error())
	}
	
	return &pb.CreateFoodReply{
		Id:      createdFood.ID,
		Message: "创建成功",
	}, nil
}

func (s *FitnessService) UpdateFood(ctx context.Context, req *pb.UpdateFoodRequest) (*pb.UpdateFoodReply, error) {
	// TODO: 添加管理员权限检查
	
	food := &biz.Food{
		ID: req.Id,
	}
	
	if req.Name != nil {
		food.Name = *req.Name
	}
	if req.Category != nil {
		food.Category = *req.Category
	}
	if req.KcalPer_100G != nil {
		food.KcalPer100g = *req.KcalPer_100G
	}
	if req.ProteinPer_100G != nil {
		food.ProteinPer100g = *req.ProteinPer_100G
	}
	if req.FatPer_100G != nil {
		food.FatPer100g = *req.FatPer_100G
	}
	if req.CarbPer_100G != nil {
		food.CarbPer100g = *req.CarbPer_100G
	}
	if req.Description != nil {
		food.Description = *req.Description
	}
	
	err := s.uc.UpdateFood(ctx, food)
	if err != nil {
		return nil, errors.InternalServer("UPDATE_FOOD_FAILED", err.Error())
	}
	
	return &pb.UpdateFoodReply{
		Message: "更新成功",
	}, nil
}

func (s *FitnessService) DeleteFood(ctx context.Context, req *pb.DeleteFoodRequest) (*emptypb.Empty, error) {
	// TODO: 添加管理员权限检查
	
	err := s.uc.DeleteFood(ctx, req.Id)
	if err != nil {
		return nil, errors.InternalServer("DELETE_FOOD_FAILED", err.Error())
	}
	
	return &emptypb.Empty{}, nil
}

// ==================== 运动管理（CRUD） ====================

func (s *FitnessService) CreateExercise(ctx context.Context, req *pb.CreateExerciseRequest) (*pb.CreateExerciseReply, error) {
	// TODO: 添加管理员权限检查
	
	exercise := &biz.Exercise{
		Name:          req.Name,
		Category:      req.Category,
		MetValue:      req.MetValue,
		UnitType:      req.UnitType,
		CanHaveWeight: req.CanHaveWeight,
		Description:   req.GetDescription(),
	}
	
	createdExercise, err := s.uc.CreateExercise(ctx, exercise)
	if err != nil {
		return nil, errors.InternalServer("CREATE_EXERCISE_FAILED", err.Error())
	}
	
	return &pb.CreateExerciseReply{
		Id:      createdExercise.ID,
		Message: "创建成功",
	}, nil
}

func (s *FitnessService) UpdateExercise(ctx context.Context, req *pb.UpdateExerciseRequest) (*pb.UpdateExerciseReply, error) {
	// TODO: 添加管理员权限检查
	
	exercise := &biz.Exercise{
		ID: req.Id,
	}
	
	if req.Name != nil {
		exercise.Name = *req.Name
	}
	if req.Category != nil {
		exercise.Category = *req.Category
	}
	if req.MetValue != nil {
		exercise.MetValue = *req.MetValue
	}
	if req.UnitType != nil {
		exercise.UnitType = *req.UnitType
	}
	if req.CanHaveWeight != nil {
		exercise.CanHaveWeight = *req.CanHaveWeight
	}
	if req.Description != nil {
		exercise.Description = *req.Description
	}
	
	err := s.uc.UpdateExercise(ctx, exercise)
	if err != nil {
		return nil, errors.InternalServer("UPDATE_EXERCISE_FAILED", err.Error())
	}
	
	return &pb.UpdateExerciseReply{
		Message: "更新成功",
	}, nil
}

func (s *FitnessService) DeleteExercise(ctx context.Context, req *pb.DeleteExerciseRequest) (*emptypb.Empty, error) {
	// TODO: 添加管理员权限检查
	
	err := s.uc.DeleteExercise(ctx, req.Id)
	if err != nil {
		return nil, errors.InternalServer("DELETE_EXERCISE_FAILED", err.Error())
	}
	
	return &emptypb.Empty{}, nil
}

// ==================== BMR计算 ====================

func (s *FitnessService) CalculateBMR(ctx context.Context, req *pb.CalculateBMRRequest) (*pb.CalculateBMRReply, error) {
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	age := int32(0)
	weight := 0.0
	height := 0.0
	gender := ""

	if req.Age != nil {
		age = *req.Age
	}
	if req.Weight != nil {
		weight = *req.Weight
	}
	if req.Height != nil {
		height = *req.Height
	}
	if req.Gender != nil {
		gender = *req.Gender
	}

	result, err := s.uc.CalculateBMR(ctx, userID, age, weight, height, gender)
	if err != nil {
		return nil, errors.InternalServer("CALCULATE_BMR_FAILED", err.Error())
	}

	return &pb.CalculateBMRReply{
		Bmr:             result.BMR,
		TdeeSedentary:   result.TDEESedentary,
		TdeeLight:       result.TDEELight,
		TdeeModerate:    result.TDEEModerate,
		TdeeActive:      result.TDEEActive,
		TdeeVeryActive:  result.TDEEVeryActive,
		FormulaUsed:     result.FormulaUsed,
	}, nil
}

// ==================== 转换方法 ====================

func (s *FitnessService) foodToProto(food *biz.Food) *pb.Food {
	pbFood := &pb.Food{
		Id:           food.ID,
		Name:         food.Name,
		Category:     food.Category,
		KcalPer_100G: food.KcalPer100g,
	}

	if food.ProteinPer100g > 0 {
		pbFood.ProteinPer_100G = &food.ProteinPer100g
	}
	if food.FatPer100g > 0 {
		pbFood.FatPer_100G = &food.FatPer100g
	}
	if food.CarbPer100g > 0 {
		pbFood.CarbPer_100G = &food.CarbPer100g
	}
	if food.Description != "" {
		pbFood.Description = &food.Description
	}

	return pbFood
}

func (s *FitnessService) exerciseToProto(exercise *biz.Exercise) *pb.Exercise {
	pbExercise := &pb.Exercise{
		Id:            exercise.ID,
		Name:          exercise.Name,
		Category:      exercise.Category,
		MetValue:      exercise.MetValue,
		UnitType:      exercise.UnitType,
		CanHaveWeight: exercise.CanHaveWeight,
	}

	if exercise.Description != "" {
		pbExercise.Description = &exercise.Description
	}

	return pbExercise
}

// dietDetailToProto 将 biz.DietDetail 转换为 proto DietRecord
func (s *FitnessService) dietDetailToProto(userID int64, dateStr string, detail biz.DietDetail) *pb.DietRecord {
	pbRecord := &pb.DietRecord{
		Id:         detail.ID,
		UserId:     userID,
		RecordDate: dateStr,
		MealType:   detail.MealType,
		FoodId:     detail.FoodID,
		FoodName:   detail.FoodName,
		Amount:     detail.Amount,
		Calories:   detail.Calories,
		CreatedAt:  time.Now().Format("2006-01-02T15:04:05Z07:00"), // 使用当前时间作为占位
	}

	if detail.Protein > 0 {
		pbRecord.Protein = &detail.Protein
	}
	if detail.Fat > 0 {
		pbRecord.Fat = &detail.Fat
	}
	if detail.Carb > 0 {
		pbRecord.Carb = &detail.Carb
	}

	return pbRecord
}

// exerciseDetailToProto 将 biz.ExerciseDetail 转换为 proto ExerciseRecord
func (s *FitnessService) exerciseDetailToProto(userID int64, dateStr string, detail biz.ExerciseDetail) *pb.ExerciseRecord {
	pbRecord := &pb.ExerciseRecord{
		Id:             detail.ID,
		UserId:         userID,
		RecordDate:     dateStr,
		ExerciseId:     detail.ExerciseID,
		ExerciseName:   detail.ExerciseName,
		CaloriesBurned: detail.Calories,
		CreatedAt:      time.Now().Format("2006-01-02T15:04:05Z07:00"), // 使用当前时间作为占位
	}

	if detail.Duration > 0 {
		pbRecord.DurationMinutes = &detail.Duration
	}
	if detail.Distance > 0 {
		pbRecord.DistanceKm = &detail.Distance
	}
	if detail.Reps > 0 {
		pbRecord.Reps = &detail.Reps
	}
	if detail.Weight > 0 {
		pbRecord.WeightKg = &detail.Weight
	}

	return pbRecord
}

func (s *FitnessService) dailySummaryToProto(summary *biz.DailySummary) *pb.DailySummary {
	pbSummary := &pb.DailySummary{
		Id:          summary.ID,
		UserId:      summary.UserID,
		SummaryDate: summary.SummaryDate.Format("2006-01-02"),
		TotalIntake: summary.TotalIntake,
		TotalBurned: summary.TotalBurned,
		Bmr:         summary.BMR,
		Tdee:        summary.TDEE,
		NetCalories: summary.NetCalories,
	}

	if summary.WeightKg > 0 {
		pbSummary.WeightKg = &summary.WeightKg
	}

	return pbSummary
}
