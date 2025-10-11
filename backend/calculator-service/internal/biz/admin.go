package biz

import (
	"context"
	"time"

	"github.com/go-kratos/kratos/v2/log"
)

// DashboardMetrics Dashboard 指标
type DashboardMetrics struct {
	TotalUsers            int32
	TodayNewUsers         int32
	TotalArticles         int32
	PublishedArticles     int32
	TotalSalaryRecords    int32
	TotalMenstrualRecords int32
	UserGrowth            []TimeSeriesData
	TopArticles           []TopArticle
	CategoryStats         []CategoryStat
}

// UserStats 用户统计
type UserStats struct {
	TotalUsers         int32
	ActiveUsers        int32
	NewUsersToday      int32
	NewUsersThisWeek   int32
	NewUsersThisMonth  int32
	DailyNewUsers      []TimeSeriesData
	DailyActiveUsers   []TimeSeriesData
}

// SystemStats 系统统计
type SystemStats struct {
	TotalAPICalls     int64
	TotalErrors       int64
	ErrorRate         float64
	AvgResponseTime   float64
	TopEndpoints      []APIEndpointStat
	DailyAPICalls     []TimeSeriesData
}

// ArticleStats 文章统计
type ArticleStats struct {
	TotalArticles     int32
	PublishedArticles int32
	DraftArticles     int32
	TotalViews        int64
	TotalLikes        int64
	CategoryStats     []CategoryStat
	TopArticles       []TopArticle
	DailyViews        []TimeSeriesData
}

// TimeSeriesData 时间序列数据
type TimeSeriesData struct {
	Date  string
	Value int32
}

// TopArticle 热门文章
type TopArticle struct {
	ID        int64
	Title     string
	ViewCount int32
	LikeCount int32
}

// CategoryStat 分类统计
type CategoryStat struct {
	Category     string
	ArticleCount int32
	TotalViews   int32
}

// UserInfo 用户信息
type UserInfo struct {
	ID          int64
	OpenID      string
	Nickname    string
	AvatarURL   string
	CreatedAt   time.Time
	LastLoginAt *time.Time
	ArticleCount int32
	RecordCount  int32
}

// APIEndpointStat API 接口统计
type APIEndpointStat struct {
	Path            string
	TotalCalls      int64
	AvgResponseTime float64
	ErrorRate       float64
}

// AdminRepo 管理后台仓库接口
type AdminRepo interface {
	// Dashboard
	GetDashboardMetrics(ctx context.Context, startDate, endDate *time.Time) (*DashboardMetrics, error)
	
	// 用户统计
	GetUserStats(ctx context.Context, startDate, endDate *time.Time) (*UserStats, error)
	ListUsers(ctx context.Context, page, pageSize int32, keyword, sortBy string) ([]*UserInfo, int64, error)
	
	// 系统统计
	GetSystemStats(ctx context.Context, startDate, endDate *time.Time) (*SystemStats, error)
	
	// 文章统计
	GetArticleStats(ctx context.Context, startDate, endDate *time.Time) (*ArticleStats, error)
}

// AdminUsecase 管理后台用例
type AdminUsecase struct {
	repo AdminRepo
	log  *log.Helper
}

// NewAdminUsecase 创建管理后台用例
func NewAdminUsecase(repo AdminRepo, logger log.Logger) *AdminUsecase {
	return &AdminUsecase{
		repo: repo,
		log:  log.NewHelper(log.With(logger, "module", "biz/admin")),
	}
}

// GetDashboard 获取 Dashboard 数据
func (uc *AdminUsecase) GetDashboard(ctx context.Context, startDate, endDate *time.Time) (*DashboardMetrics, error) {
	metrics, err := uc.repo.GetDashboardMetrics(ctx, startDate, endDate)
	if err != nil {
		uc.log.Errorf("get dashboard metrics error: %v", err)
		return nil, err
	}
	
	return metrics, nil
}

// GetUserStats 获取用户统计
func (uc *AdminUsecase) GetUserStats(ctx context.Context, startDate, endDate *time.Time) (*UserStats, error) {
	stats, err := uc.repo.GetUserStats(ctx, startDate, endDate)
	if err != nil {
		uc.log.Errorf("get user stats error: %v", err)
		return nil, err
	}
	
	return stats, nil
}

// ListUsers 获取用户列表
func (uc *AdminUsecase) ListUsers(ctx context.Context, page, pageSize int32, keyword, sortBy string) ([]*UserInfo, int64, error) {
	// 默认值
	if page == 0 {
		page = 1
	}
	if pageSize == 0 {
		pageSize = 20
	}
	if pageSize > 100 {
		pageSize = 100
	}
	
	users, total, err := uc.repo.ListUsers(ctx, page, pageSize, keyword, sortBy)
	if err != nil {
		uc.log.Errorf("list users error: %v", err)
		return nil, 0, err
	}
	
	return users, total, nil
}

// GetSystemStats 获取系统统计
func (uc *AdminUsecase) GetSystemStats(ctx context.Context, startDate, endDate *time.Time) (*SystemStats, error) {
	stats, err := uc.repo.GetSystemStats(ctx, startDate, endDate)
	if err != nil {
		uc.log.Errorf("get system stats error: %v", err)
		return nil, err
	}
	
	return stats, nil
}

// GetArticleStats 获取文章统计
func (uc *AdminUsecase) GetArticleStats(ctx context.Context, startDate, endDate *time.Time) (*ArticleStats, error) {
	stats, err := uc.repo.GetArticleStats(ctx, startDate, endDate)
	if err != nil {
		uc.log.Errorf("get article stats error: %v", err)
		return nil, err
	}
	
	return stats, nil
}