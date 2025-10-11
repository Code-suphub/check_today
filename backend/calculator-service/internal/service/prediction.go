package service

import (
	"context"
	"time"

	pb "calculator-service/api/prediction/v1"
	"calculator-service/internal/biz"
	"calculator-service/internal/pkg/algorithm"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
)

// PredictionService 经期预测服务
type PredictionService struct {
	pb.UnimplementedPredictionServiceServer

	menstrualUc *biz.MenstrualUsecase
	log         *log.Helper
}

// NewPredictionService 创建经期预测服务
func NewPredictionService(menstrualUc *biz.MenstrualUsecase, logger log.Logger) *PredictionService {
	return &PredictionService{
		menstrualUc: menstrualUc,
		log:         log.NewHelper(log.With(logger, "module", "service/prediction")),
	}
}

// PredictNextPeriod 预测下次月经
func (s *PredictionService) PredictNextPeriod(ctx context.Context, req *pb.PredictNextPeriodRequest) (*pb.PredictNextPeriodReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := ctx.Value("user_id").(int64)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 调用业务层预测
	var lastPeriodStart *string
	if req.LastPeriodStart != nil {
		lastPeriodStart = req.LastPeriodStart
	}
	
	var customCycleLength *int32
	if req.CustomCycleLength != nil {
		customCycleLength = req.CustomCycleLength
	}
	
	var age *int32
	if req.Age != nil {
		age = req.Age
	}

	result, hasEnoughData, err := s.menstrualUc.PredictNextPeriod(ctx, userID, lastPeriodStart, customCycleLength, age)
	if err != nil {
		s.log.Errorf("predict next period error: %v", err)
		if err == algorithm.ErrNotEnoughData {
			return &pb.PredictNextPeriodReply{
				HasEnoughData: false,
				Message:       "历史数据不足，至少需要3次月经记录才能进行预测",
			}, nil
		}
		if err == algorithm.ErrInvalidData {
			return nil, errors.BadRequest("INVALID_DATA", "月经记录数据无效")
		}
		return nil, errors.InternalServer("PREDICTION_FAILED", err.Error())
	}

	// 转换为 proto 响应
	prediction := &pb.NextPeriodPrediction{
		PredictedStartDate:  result.PredictedStartDate.Format("2006-01-02"),
		PredictedEndDate:    result.PredictedEndDate.Format("2006-01-02"),
		ConfidenceLevel:     int32(result.ConfidenceLevel),
		AverageCycleLength:  int32(result.AverageCycleLength),
		AveragePeriodLength: int32(result.AveragePeriodLength),
		DataPointsCount:     int32(result.DataPointsCount),
		CalculationMethod:   result.CalculationMethod,
	}

	message := s.generatePredictionMessage(result)

	return &pb.PredictNextPeriodReply{
		Prediction:    prediction,
		HasEnoughData: hasEnoughData,
		Message:       message,
	}, nil
}

// PredictOvulation 预测排卵期
func (s *PredictionService) PredictOvulation(ctx context.Context, req *pb.PredictOvulationRequest) (*pb.PredictOvulationReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := ctx.Value("user_id").(int64)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 调用业务层预测排卵期
	var lastPeriodStart *string
	if req.LastPeriodStart != nil {
		lastPeriodStart = req.LastPeriodStart
	}
	
	var cycleLength *int32
	if req.CycleLength != nil {
		cycleLength = req.CycleLength
	}

	result, hasEnoughData, err := s.menstrualUc.PredictOvulation(ctx, userID, lastPeriodStart, cycleLength)
	if err != nil {
		s.log.Errorf("predict ovulation error: %v", err)
		if err == algorithm.ErrNotEnoughData {
			return &pb.PredictOvulationReply{
				HasEnoughData: false,
				Message:       "历史数据不足，至少需要3次月经记录才能进行预测",
			}, nil
		}
		return nil, errors.InternalServer("PREDICTION_FAILED", err.Error())
	}

	// 转换为 proto 响应
	prediction := &pb.OvulationPrediction{
		OvulationDate:       result.OvulationDate.Format("2006-01-02"),
		FertileWindowStart:  result.FertileWindowStart.Format("2006-01-02"),
		FertileWindowEnd:    result.FertileWindowEnd.Format("2006-01-02"),
		ConfidenceLevel:     int32(result.ConfidenceLevel),
		Notes:               result.Notes,
	}

	return &pb.PredictOvulationReply{
		Prediction:    prediction,
		HasEnoughData: hasEnoughData,
		Message:       "排卵日为下次月经前14天，易孕期为排卵日前后5天",
	}, nil
}

// GetPredictionHistory 获取预测历史
func (s *PredictionService) GetPredictionHistory(ctx context.Context, req *pb.GetPredictionHistoryRequest) (*pb.GetPredictionHistoryReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := ctx.Value("user_id").(int64)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 调用业务层
	var predictionType *string
	if req.PredictionType != nil {
		predictionType = req.PredictionType
	}
	
	var limit int32
	if req.Limit != nil {
		limit = *req.Limit
	}

	predictions, totalCount, avgAccuracy, err := s.menstrualUc.GetPredictionHistory(ctx, userID, predictionType, limit)
	if err != nil {
		s.log.Errorf("get prediction history error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}

	// 转换为 proto 响应
	pbPredictions := make([]*pb.PredictionHistory, 0, len(predictions))
	for _, p := range predictions {
		pbPrediction := &pb.PredictionHistory{
			Id:              p.ID,
			UserId:          p.UserID,
			PredictionType:  p.PredictionType,
			PredictedDate:   p.PredictedDate.Format("2006-01-02"),
			ConfidenceLevel: int32(p.ConfidenceLevel),
			CreatedAt:       p.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
			UpdatedAt:       p.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
		}
		if p.ActualDate != nil {
			pbPrediction.ActualDate = p.ActualDate.Format("2006-01-02")
		}
		if p.AccuracyDays != nil {
			pbPrediction.AccuracyDays = *p.AccuracyDays
		}
		pbPredictions = append(pbPredictions, pbPrediction)
	}

	return &pb.GetPredictionHistoryReply{
		Predictions:     pbPredictions,
		TotalCount:      totalCount,
		AverageAccuracy: avgAccuracy,
	}, nil
}

// UpdatePredictionAccuracy 更新预测准确度
func (s *PredictionService) UpdatePredictionAccuracy(ctx context.Context, req *pb.UpdatePredictionAccuracyRequest) (*pb.UpdatePredictionAccuracyReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := ctx.Value("user_id").(int64)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 验证请求
	if req.PredictionId <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "prediction_id is required")
	}
	if req.ActualDate == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "actual_date is required")
	}

	// 解析实际日期
	actualDate, err := time.Parse("2006-01-02", req.ActualDate)
	if err != nil {
		return nil, errors.BadRequest("INVALID_DATE", "invalid date format, expected YYYY-MM-DD")
	}

	// 调用业务层更新准确度
	prediction, accuracyDays, err := s.menstrualUc.UpdatePredictionAccuracy(ctx, userID, req.PredictionId, actualDate)
	if err != nil {
		s.log.Errorf("update prediction accuracy error: %v", err)
		if err == biz.ErrRecordNotFound {
			return nil, errors.NotFound("PREDICTION_NOT_FOUND", "prediction record not found")
		}
		return nil, errors.InternalServer("UPDATE_FAILED", err.Error())
	}

	// 转换为 proto 响应
	pbPrediction := &pb.PredictionHistory{
		Id:              prediction.ID,
		UserId:          prediction.UserID,
		PredictionType:  prediction.PredictionType,
		PredictedDate:   prediction.PredictedDate.Format("2006-01-02"),
		ConfidenceLevel: int32(prediction.ConfidenceLevel),
		CreatedAt:       prediction.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		UpdatedAt:       prediction.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}
	if prediction.ActualDate != nil {
		pbPrediction.ActualDate = prediction.ActualDate.Format("2006-01-02")
	}
	if prediction.AccuracyDays != nil {
		pbPrediction.AccuracyDays = *prediction.AccuracyDays
	}

	// 生成反馈信息
	feedbackMessage := s.generateFeedbackMessage(accuracyDays)

	return &pb.UpdatePredictionAccuracyReply{
		Prediction:      pbPrediction,
		AccuracyDays:    accuracyDays,
		FeedbackMessage: feedbackMessage,
	}, nil
}

// generatePredictionMessage 生成预测提示信息
func (s *PredictionService) generatePredictionMessage(result *algorithm.PredictionResult) string {
	var message string
	
	// 基于数据点数量
	if result.DataPointsCount >= 6 {
		message = "基于最近" + string(rune(result.DataPointsCount)) + "次记录的预测"
	} else {
		message = "基于最近" + string(rune(result.DataPointsCount)) + "次记录的预测，建议增加更多历史数据以提高准确度"
	}

	// 基于置信度
	if result.ConfidenceLevel >= 90 {
		message += "，预测可靠性：非常高"
	} else if result.ConfidenceLevel >= 70 {
		message += "，预测可靠性：较高"
	} else if result.ConfidenceLevel >= 50 {
		message += "，预测可靠性：一般"
	} else {
		message += "，预测可靠性：较低，建议增加历史数据"
	}

	// 基于标准差
	if result.CycleStandardDeviation > 5 {
		message += "。您的周期不太规律，预测可能存在较大偏差"
	}

	return message
}

// generateFeedbackMessage 生成准确度反馈信息
func (s *PredictionService) generateFeedbackMessage(accuracyDays int32) string {
	absAccuracy := accuracyDays
	if absAccuracy < 0 {
		absAccuracy = -absAccuracy
	}

	if absAccuracy == 0 {
		return "预测完全准确！"
	} else if absAccuracy == 1 {
		if accuracyDays > 0 {
			return "预测提前1天，准确度非常高"
		}
		return "预测延后1天，准确度非常高"
	} else if absAccuracy <= 2 {
		if accuracyDays > 0 {
			return "预测提前" + string(rune(absAccuracy)) + "天，准确度较高"
		}
		return "预测延后" + string(rune(absAccuracy)) + "天，准确度较高"
	} else if absAccuracy <= 5 {
		if accuracyDays > 0 {
			return "预测提前" + string(rune(absAccuracy)) + "天，准确度中等"
		}
		return "预测延后" + string(rune(absAccuracy)) + "天，准确度中等"
	} else {
		return "预测偏差较大（" + string(rune(absAccuracy)) + "天），建议增加更多历史数据以提高准确度"
	}
}