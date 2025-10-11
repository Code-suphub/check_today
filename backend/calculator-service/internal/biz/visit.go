package biz

import (
	"context"
	"time"

	"github.com/go-kratos/kratos/v2/log"
)

// VisitRecord 访问记录
type VisitRecord struct {
	ID           int64
	UserID       int64
	CalculatorID string
	PagePath     string
	Scene        string
	Date         string
	VisitCount   int32
	CreatedAt    time.Time
	UpdatedAt    time.Time
}

// CalculatorVisit 计算器访问统计
type CalculatorVisit struct {
	CalculatorID string
	VisitCount   int32
	LastVisitAt  time.Time
}

// DailyVisit 每日访问统计
type DailyVisit struct {
	Date   string
	Visits int32
	Users  int32
}

// CalculatorRank 计算器排行
type CalculatorRank struct {
	CalculatorID string
	Name         string
	Visits       int32
	Users        int32
}

// VisitRepo 访问记录仓库接口
type VisitRepo interface {
	// 记录访问
	RecordVisit(ctx context.Context, record *VisitRecord) error
	
	// 用户统计
	GetUserVisitStats(ctx context.Context, userID int64, startDate, endDate *time.Time) (int32, []CalculatorVisit, error)
	
	// 计算器统计
	GetCalculatorStats(ctx context.Context, calculatorID string, startDate, endDate *time.Time) (int32, int32, []DailyVisit, error)
	
	// 每日统计
	GetDailyStats(ctx context.Context, date string) (int32, int32, []CalculatorRank, error)
}

// VisitUsecase 访问用例
type VisitUsecase struct {
	repo VisitRepo
	log  *log.Helper
}

// NewVisitUsecase 创建访问用例
func NewVisitUsecase(repo VisitRepo, logger log.Logger) *VisitUsecase {
	return &VisitUsecase{
		repo: repo,
		log:  log.NewHelper(log.With(logger, "module", "biz/visit")),
	}
}

// RecordVisit 记录访问
func (uc *VisitUsecase) RecordVisit(ctx context.Context, userID int64, calculatorID, pagePath, scene string) error {
	record := &VisitRecord{
		UserID:       userID,
		CalculatorID: calculatorID,
		PagePath:     pagePath,
		Scene:        scene,
		Date:         time.Now().Format("2006-01-02"),
		VisitCount:   1,
	}
	
	if err := uc.repo.RecordVisit(ctx, record); err != nil {
		uc.log.Errorf("record visit error: %v", err)
		return err
	}
	
	return nil
}

// GetUserVisitStats 获取用户访问统计
func (uc *VisitUsecase) GetUserVisitStats(ctx context.Context, userID int64, startDate, endDate *time.Time) (int32, []CalculatorVisit, error) {
	totalVisits, calculatorVisits, err := uc.repo.GetUserVisitStats(ctx, userID, startDate, endDate)
	if err != nil {
		uc.log.Errorf("get user visit stats error: %v", err)
		return 0, nil, err
	}
	
	return totalVisits, calculatorVisits, nil
}

// GetCalculatorStats 获取计算器统计
func (uc *VisitUsecase) GetCalculatorStats(ctx context.Context, calculatorID string, startDate, endDate *time.Time) (int32, int32, []DailyVisit, error) {
	totalVisits, uniqueUsers, dailyVisits, err := uc.repo.GetCalculatorStats(ctx, calculatorID, startDate, endDate)
	if err != nil {
		uc.log.Errorf("get calculator stats error: %v", err)
		return 0, 0, nil, err
	}
	
	return totalVisits, uniqueUsers, dailyVisits, nil
}

// GetDailyStats 获取每日统计
func (uc *VisitUsecase) GetDailyStats(ctx context.Context, date string) (int32, int32, []CalculatorRank, error) {
	if date == "" {
		date = time.Now().Format("2006-01-02")
	}
	
	totalVisits, uniqueUsers, topCalculators, err := uc.repo.GetDailyStats(ctx, date)
	if err != nil {
		uc.log.Errorf("get daily stats error: %v", err)
		return 0, 0, nil, err
	}
	
	return totalVisits, uniqueUsers, topCalculators, nil
}
