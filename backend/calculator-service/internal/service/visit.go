package service

import (
	"calculator-service/internal/middleware"
	"context"
	"time"

	pb "calculator-service/api/visit/v1"
	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
	"google.golang.org/protobuf/types/known/emptypb"
)

// VisitService 访问统计服务
type VisitService struct {
	pb.UnimplementedVisitServiceServer

	uc  *biz.VisitUsecase
	log *log.Helper
}

// NewVisitService 创建访问统计服务
func NewVisitService(uc *biz.VisitUsecase, logger log.Logger) *VisitService {
	return &VisitService{
		uc:  uc,
		log: log.NewHelper(log.With(logger, "module", "service/visit")),
	}
}

// RecordVisit 记录访问
func (s *VisitService) RecordVisit(ctx context.Context, req *pb.RecordVisitRequest) (*emptypb.Empty, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}
	
	if req.CalculatorId == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "calculator_id is required")
	}
	
	scene := ""
	if req.Scene != nil {
		scene = *req.Scene
	}
	
	if err := s.uc.RecordVisit(ctx, userID, req.CalculatorId, req.PagePath, scene); err != nil {
		s.log.Errorf("record visit error: %v", err)
		return nil, errors.InternalServer("RECORD_FAILED", err.Error())
	}
	
	return &emptypb.Empty{}, nil
}

// GetUserVisitStats 获取用户访问统计
func (s *VisitService) GetUserVisitStats(ctx context.Context, req *pb.GetUserVisitStatsRequest) (*pb.GetUserVisitStatsReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}
	
	var startDate, endDate *time.Time
	if req.StartDate != nil && *req.StartDate != "" {
		t, err := time.Parse("2006-01-02", *req.StartDate)
		if err == nil {
			startDate = &t
		}
	}
	if req.EndDate != nil && *req.EndDate != "" {
		t, err := time.Parse("2006-01-02", *req.EndDate)
		if err == nil {
			endDate = &t
		}
	}
	
	totalVisits, calculatorVisits, err := s.uc.GetUserVisitStats(ctx, userID, startDate, endDate)
	if err != nil {
		s.log.Errorf("get user visit stats error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	pbCalculatorVisits := make([]*pb.CalculatorVisit, 0, len(calculatorVisits))
	for _, cv := range calculatorVisits {
		pbCalculatorVisits = append(pbCalculatorVisits, &pb.CalculatorVisit{
			CalculatorId: cv.CalculatorID,
			VisitCount:   cv.VisitCount,
			LastVisitAt:  cv.LastVisitAt.Format(time.RFC3339),
		})
	}
	
	return &pb.GetUserVisitStatsReply{
		TotalVisits:        totalVisits,
		UniqueCalculators:  int32(len(calculatorVisits)),
		CalculatorVisits:   pbCalculatorVisits,
	}, nil
}

// GetCalculatorStats 获取计算器统计
func (s *VisitService) GetCalculatorStats(ctx context.Context, req *pb.GetCalculatorStatsRequest) (*pb.GetCalculatorStatsReply, error) {
	if req.CalculatorId == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "calculator_id is required")
	}
	
	var startDate, endDate *time.Time
	if req.StartDate != nil {
		t, _ := time.Parse("2006-01-02", *req.StartDate)
		startDate = &t
	}
	if req.EndDate != nil {
		t, _ := time.Parse("2006-01-02", *req.EndDate)
		startDate = &t
	}
	
	totalVisits, uniqueUsers, dailyVisits, err := s.uc.GetCalculatorStats(ctx, req.CalculatorId, startDate, endDate)
	if err != nil {
		s.log.Errorf("get calculator stats error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	pbDailyVisits := make([]*pb.DailyVisit, 0, len(dailyVisits))
	for _, dv := range dailyVisits {
		pbDailyVisits = append(pbDailyVisits, &pb.DailyVisit{
			Date:   dv.Date,
			Visits: dv.Visits,
			Users:  dv.Users,
		})
	}
	
	return &pb.GetCalculatorStatsReply{
		CalculatorId: req.CalculatorId,
		TotalVisits:  totalVisits,
		UniqueUsers:  uniqueUsers,
		DailyVisits:  pbDailyVisits,
	}, nil
}

// GetDailyStats 获取每日统计
func (s *VisitService) GetDailyStats(ctx context.Context, req *pb.GetDailyStatsRequest) (*pb.GetDailyStatsReply, error) {
	date := time.Now().Format("2006-01-02")
	if req.Date != nil && *req.Date != "" {
		date = *req.Date
	}
	
	totalVisits, uniqueUsers, topCalculators, err := s.uc.GetDailyStats(ctx, date)
	if err != nil {
		s.log.Errorf("get daily stats error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	pbTopCalculators := make([]*pb.CalculatorRank, 0, len(topCalculators))
	for _, tc := range topCalculators {
		pbTopCalculators = append(pbTopCalculators, &pb.CalculatorRank{
			CalculatorId: tc.CalculatorID,
			Name:         tc.Name,
			Visits:       tc.Visits,
			Users:        tc.Users,
		})
	}
	
	return &pb.GetDailyStatsReply{
		Date:            date,
		TotalVisits:     totalVisits,
		UniqueUsers:     uniqueUsers,
		TopCalculators:  pbTopCalculators,
	}, nil
}
