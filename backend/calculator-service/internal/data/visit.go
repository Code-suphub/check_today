package data

import (
	"context"
	"time"

	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/log"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// VisitRecord 访问记录模型
type VisitRecord struct {
	ID           int64     `gorm:"primaryKey;autoIncrement"`
	UserID       int64     `gorm:"index:idx_user_date"`
	CalculatorID string    `gorm:"type:varchar(64);index:idx_calculator_date"`
	PagePath     string    `gorm:"-"` // 忽略此字段，数据库表中不存在
	Scene        string    `gorm:"-"` // 忽略此字段，数据库表中不存在
	VisitDate    string    `gorm:"column:visit_date;type:date;index:idx_user_date,idx_calculator_date,idx_date"`
	VisitCount   int32     `gorm:"default:1"`
	CreatedAt    time.Time `gorm:"autoCreateTime"`
	UpdatedAt    time.Time `gorm:"autoUpdateTime"`
}

// TableName 表名
func (VisitRecord) TableName() string {
	return "visit_records"
}

// visitRepo 访问记录仓库
type visitRepo struct {
	data *Data
	log  *log.Helper
}

// NewVisitRepo 创建访问记录仓库
func NewVisitRepo(data *Data, logger log.Logger) biz.VisitRepo {
	return &visitRepo{
		data: data,
		log:  log.NewHelper(log.With(logger, "module", "data/visit")),
	}
}

// RecordVisit 记录访问（使用 ON CONFLICT 更新计数）
func (r *visitRepo) RecordVisit(ctx context.Context, record *biz.VisitRecord) error {
	po := &VisitRecord{
		UserID:       record.UserID,
		CalculatorID: record.CalculatorID,
		// PagePath 和 Scene 被忽略，因为表中不存在这些列
		VisitDate:    record.Date,
		VisitCount:   1,
	}
	
	// PostgreSQL UPSERT: 如果存在则更新计数
	err := r.data.DB(ctx).Clauses(clause.OnConflict{
		Columns:   []clause.Column{{Name: "user_id"}, {Name: "calculator_id"}, {Name: "visit_date"}},
		DoUpdates: clause.Assignments(map[string]interface{}{
			"visit_count": gorm.Expr("visit_records.visit_count + 1"),
			"updated_at":  time.Now(),
		}),
	}).Create(po).Error
	
	if err != nil {
		r.log.Errorf("record visit error: %v", err)
		return err
	}
	
	return nil
}

// GetUserVisitStats 获取用户访问统计
func (r *visitRepo) GetUserVisitStats(ctx context.Context, userID int64, startDate, endDate *time.Time) (int32, []biz.CalculatorVisit, error) {
	query := r.data.DB(ctx).Model(&VisitRecord{}).Where("user_id = ?", userID)
	
	if startDate != nil {
		query = query.Where("visit_date >= ?", startDate.Format("2006-01-02"))
	}
	if endDate != nil {
		query = query.Where("visit_date <= ?", endDate.Format("2006-01-02"))
	}
	
	// 总访问次数
	var totalVisits int32
	if err := query.Select("COALESCE(SUM(visit_count), 0)").Scan(&totalVisits).Error; err != nil {
		return 0, nil, err
	}
	
	// 各计算器访问统计
	type Result struct {
		CalculatorID string
		TotalVisits  int32
		LastVisitAt  time.Time
	}
	var results []Result
	
	err := query.Select("calculator_id, SUM(visit_count) as total_visits, MAX(updated_at) as last_visit_at").
		Group("calculator_id").
		Order("total_visits DESC").
		Find(&results).Error
	
	if err != nil {
		return 0, nil, err
	}
	
	calculatorVisits := make([]biz.CalculatorVisit, 0, len(results))
	for _, result := range results {
		calculatorVisits = append(calculatorVisits, biz.CalculatorVisit{
			CalculatorID: result.CalculatorID,
			VisitCount:   result.TotalVisits,
			LastVisitAt:  result.LastVisitAt,
		})
	}
	
	return totalVisits, calculatorVisits, nil
}

// GetCalculatorStats 获取计算器统计
func (r *visitRepo) GetCalculatorStats(ctx context.Context, calculatorID string, startDate, endDate *time.Time) (int32, int32, []biz.DailyVisit, error) {
	query := r.data.DB(ctx).Model(&VisitRecord{}).Where("calculator_id = ?", calculatorID)
	
	if startDate != nil {
		query = query.Where("visit_date >= ?", startDate.Format("2006-01-02"))
	}
	if endDate != nil {
		query = query.Where("visit_date <= ?", endDate.Format("2006-01-02"))
	}
	
	// 总访问次数
	var totalVisits int32
	if err := query.Select("COALESCE(SUM(visit_count), 0)").Scan(&totalVisits).Error; err != nil {
		return 0, 0, nil, err
	}
	
	// 独立访客数
	var uniqueUsers int32
	if err := query.Select("COUNT(DISTINCT user_id)").Scan(&uniqueUsers).Error; err != nil {
		return 0, 0, nil, err
	}
	
	// 每日访问数据
	type Result struct {
		Date       string
		TotalVisits int32
		UniqueUsers int32
	}
	var results []Result
	
	err := query.Select("visit_date as date, SUM(visit_count) as total_visits, COUNT(DISTINCT user_id) as unique_users").
		Group("visit_date").
		Order("visit_date ASC").
		Find(&results).Error
	
	if err != nil {
		return 0, 0, nil, err
	}
	
	dailyVisits := make([]biz.DailyVisit, 0, len(results))
	for _, result := range results {
		dailyVisits = append(dailyVisits, biz.DailyVisit{
			Date:   result.Date,
			Visits: result.TotalVisits,
			Users:  result.UniqueUsers,
		})
	}
	
	return totalVisits, uniqueUsers, dailyVisits, nil
}

// GetDailyStats 获取每日统计
func (r *visitRepo) GetDailyStats(ctx context.Context, date string) (int32, int32, []biz.CalculatorRank, error) {
	// 总访问次数
	var totalVisits int32
	if err := r.data.DB(ctx).Model(&VisitRecord{}).
		Where("visit_date = ?", date).
		Select("COALESCE(SUM(visit_count), 0)").
		Scan(&totalVisits).Error; err != nil {
		return 0, 0, nil, err
	}
	
	// 独立访客数
	var uniqueUsers int32
	if err := r.data.DB(ctx).Model(&VisitRecord{}).
		Where("visit_date = ?", date).
		Select("COUNT(DISTINCT user_id)").
		Scan(&uniqueUsers).Error; err != nil {
		return 0, 0, nil, err
	}
	
	// 热门计算器（Top 10）
	type Result struct {
		CalculatorID string
		TotalVisits  int32
		UniqueUsers  int32
	}
	var results []Result
	
	err := r.data.DB(ctx).Model(&VisitRecord{}).
		Where("visit_date = ?", date).
		Select("calculator_id, SUM(visit_count) as total_visits, COUNT(DISTINCT user_id) as unique_users").
		Group("calculator_id").
		Order("total_visits DESC, unique_users DESC").
		Limit(10).
		Find(&results).Error
	
	if err != nil {
		return 0, 0, nil, err
	}
	
	topCalculators := make([]biz.CalculatorRank, 0, len(results))
	for _, result := range results {
		topCalculators = append(topCalculators, biz.CalculatorRank{
			CalculatorID: result.CalculatorID,
			Name:         result.CalculatorID, // 可以从配置中获取名称
			Visits:       result.TotalVisits,
			Users:        result.UniqueUsers,
		})
	}
	
	return totalVisits, uniqueUsers, topCalculators, nil
}
