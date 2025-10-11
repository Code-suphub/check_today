package biz

import (
	"context"
	"time"
)

// VisitRecord 访问记录业务模型
type VisitRecord struct {
	ID             int64
	UserID         int64
	CalculatorID   string
	CalculatorName string
	PagePath       string
	VisitDate      string    // YYYY-MM-DD
	CreatedAt      time.Time
}

// CalculatorVisitStat 计算器访问统计
type CalculatorVisitStat struct {
	CalculatorID   string
	CalculatorName string
	VisitCount     int64
	UniqueUsers    int64
	LastVisitAt    time.Time
}

// DailyVisitStat 每日访问统计
type DailyVisitStat struct {
	Date        string // YYYY-MM-DD
	VisitCount  int64
	UniqueUsers int64
}

// TopUser 访问最多的用户
type TopUser struct {
	UserID      int64
	Nickname    string
	VisitCount  int64
	LastVisitAt time.Time
}

// VisitRecordRepo 访问记录仓储接口
type VisitRecordRepo interface {
	// Create 创建访问记录
	Create(ctx context.Context, record *VisitRecord) (*VisitRecord, error)
	
	// GetUserVisitStats 获取用户访问统计
	GetUserVisitStats(ctx context.Context, userID int64, startDate, endDate string, limit int) (
		totalVisits int64,
		calculators []*CalculatorVisitStat,
		dailyStats []*DailyVisitStat,
		err error,
	)
	
	// GetCalculatorStats 获取计算器访问统计
	GetCalculatorStats(ctx context.Context, calculatorID, startDate, endDate string) (
		totalVisits int64,
		uniqueUsers int64,
		dailyStats []*DailyVisitStat,
		topUsers []*TopUser,
		err error,
	)
	
	// GetDailyStats 获取每日访问统计
	GetDailyStats(ctx context.Context, startDate, endDate string) (
		totalVisits int64,
		totalUsers int64,
		dailyStats []*DailyVisitStat,
		topCalculators []*CalculatorVisitStat,
		err error,
	)
}

// VisitUsecase 访问记录用例
type VisitUsecase struct {
	repo VisitRecordRepo
}

// NewVisitUsecase 创建访问记录用例
func NewVisitUsecase(repo VisitRecordRepo) *VisitUsecase {
	return &VisitUsecase{repo: repo}
}

// RecordVisit 记录访问
func (uc *VisitUsecase) RecordVisit(ctx context.Context, userID int64, calculatorID, calculatorName, pagePath string) (*VisitRecord, error) {
	// 获取当前日期
	now := time.Now()
	visitDate := now.Format("2006-01-02")
	
	record := &VisitRecord{
		UserID:         userID,
		CalculatorID:   calculatorID,
		CalculatorName: calculatorName,
		PagePath:       pagePath,
		VisitDate:      visitDate,
	}
	
	return uc.repo.Create(ctx, record)
}

// GetUserVisitStats 获取用户访问统计
func (uc *VisitUsecase) GetUserVisitStats(ctx context.Context, userID int64, startDate, endDate string, limit int) (
	totalVisits int64,
	calculators []*CalculatorVisitStat,
	dailyStats []*DailyVisitStat,
	err error,
) {
	return uc.repo.GetUserVisitStats(ctx, userID, startDate, endDate, limit)
}

// GetCalculatorStats 获取计算器访问统计
func (uc *VisitUsecase) GetCalculatorStats(ctx context.Context, calculatorID, startDate, endDate string) (
	totalVisits int64,
	uniqueUsers int64,
	dailyStats []*DailyVisitStat,
	topUsers []*TopUser,
	err error,
) {
	return uc.repo.GetCalculatorStats(ctx, calculatorID, startDate, endDate)
}

// GetDailyStats 获取每日访问统计
func (uc *VisitUsecase) GetDailyStats(ctx context.Context, startDate, endDate string) (
	totalVisits int64,
	totalUsers int64,
	dailyStats []*DailyVisitStat,
	topCalculators []*CalculatorVisitStat,
	err error,
) {
	return uc.repo.GetDailyStats(ctx, startDate, endDate)
}