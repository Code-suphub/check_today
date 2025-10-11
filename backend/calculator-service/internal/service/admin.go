package service

import (
	"context"
	"time"

	pb "calculator-service/api/admin/v1"
	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
)

// AdminService 管理后台服务
type AdminService struct {
	pb.UnimplementedAdminServiceServer

	uc  *biz.AdminUsecase
	log *log.Helper
}

// NewAdminService 创建管理后台服务
func NewAdminService(uc *biz.AdminUsecase, logger log.Logger) *AdminService {
	return &AdminService{
		uc:  uc,
		log: log.NewHelper(log.With(logger, "module", "service/admin")),
	}
}

// GetDashboard 获取Dashboard数据
func (s *AdminService) GetDashboard(ctx context.Context, req *pb.GetDashboardRequest) (*pb.GetDashboardReply, error) {
	// TODO: 添加管理员权限检查
	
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
	
	metrics, err := s.uc.GetDashboard(ctx, startDate, endDate)
	if err != nil {
		s.log.Errorf("get dashboard error: %v", err)
		return nil, errors.InternalServer("GET_DASHBOARD_FAILED", err.Error())
	}
	
	// 转换为 Proto
	pbMetrics := &pb.DashboardMetrics{
		TotalUsers:            metrics.TotalUsers,
		TodayNewUsers:         metrics.TodayNewUsers,
		TotalArticles:         metrics.TotalArticles,
		PublishedArticles:     metrics.PublishedArticles,
		TotalSalaryRecords:    metrics.TotalSalaryRecords,
		TotalMenstrualRecords: metrics.TotalMenstrualRecords,
	}
	
	// 用户增长趋势
	userGrowth := &pb.UserGrowthTrend{
		DailyData: make([]*pb.TimeSeriesData, 0),
	}
	for _, d := range metrics.UserGrowth {
		userGrowth.DailyData = append(userGrowth.DailyData, &pb.TimeSeriesData{
			Date:  d.Date,
			Value: d.Value,
		})
	}
	pbMetrics.UserGrowth = userGrowth
	
	// 热门文章
	for _, a := range metrics.TopArticles {
		pbMetrics.TopArticles = append(pbMetrics.TopArticles, &pb.TopArticle{
			Id:        a.ID,
			Title:     a.Title,
			ViewCount: a.ViewCount,
			LikeCount: a.LikeCount,
		})
	}
	
	// 分类统计
	for _, c := range metrics.CategoryStats {
		pbMetrics.CategoryStats = append(pbMetrics.CategoryStats, &pb.CategoryStats{
			Category:     c.Category,
			ArticleCount: c.ArticleCount,
			TotalViews:   c.TotalViews,
		})
	}
	
	return &pb.GetDashboardReply{
		Metrics: pbMetrics,
	}, nil
}

// GetUserStats 获取用户统计
func (s *AdminService) GetUserStats(ctx context.Context, req *pb.GetUserStatsRequest) (*pb.GetUserStatsReply, error) {
	var startDate, endDate *time.Time
	if req.StartDate != nil {
		t, _ := time.Parse("2006-01-02", *req.StartDate)
		startDate = &t
	}
	if req.EndDate != nil {
		t, _ := time.Parse("2006-01-02", *req.EndDate)
		endDate = &t
	}
	
	stats, err := s.uc.GetUserStats(ctx, startDate, endDate)
	if err != nil {
		s.log.Errorf("get user stats error: %v", err)
		return nil, errors.InternalServer("GET_STATS_FAILED", err.Error())
	}
	
	pbStats := &pb.UserStats{
		TotalUsers:         stats.TotalUsers,
		ActiveUsers:        stats.ActiveUsers,
		NewUsersToday:      stats.NewUsersToday,
		NewUsersThisWeek:   stats.NewUsersThisWeek,
		NewUsersThisMonth:  stats.NewUsersThisMonth,
	}
	
	for _, d := range stats.DailyNewUsers {
		pbStats.DailyNewUsers = append(pbStats.DailyNewUsers, &pb.TimeSeriesData{
			Date:  d.Date,
			Value: d.Value,
		})
	}
	
	for _, d := range stats.DailyActiveUsers {
		pbStats.DailyActiveUsers = append(pbStats.DailyActiveUsers, &pb.TimeSeriesData{
			Date:  d.Date,
			Value: d.Value,
		})
	}
	
	return &pb.GetUserStatsReply{
		Stats: pbStats,
	}, nil
}

// ListUsers 获取用户列表
func (s *AdminService) ListUsers(ctx context.Context, req *pb.ListUsersRequest) (*pb.ListUsersReply, error) {
	page := int32(1)
	pageSize := int32(20)
	keyword := ""
	sortBy := ""
	
	if req.Page != nil {
		page = *req.Page
	}
	if req.PageSize != nil {
		pageSize = *req.PageSize
	}
	if req.Keyword != nil {
		keyword = *req.Keyword
	}
	if req.SortBy != nil {
		sortBy = *req.SortBy
	}
	
	users, total, err := s.uc.ListUsers(ctx, page, pageSize, keyword, sortBy)
	if err != nil {
		s.log.Errorf("list users error: %v", err)
		return nil, errors.InternalServer("LIST_USERS_FAILED", err.Error())
	}
	
	pbUsers := make([]*pb.UserInfo, 0, len(users))
	for _, u := range users {
		pbUser := &pb.UserInfo{
			Id:           u.ID,
			Openid:       u.OpenID,
			Nickname:     u.Nickname,
			AvatarUrl:    u.AvatarURL,
			CreatedAt:    u.CreatedAt.Format(time.RFC3339),
			ArticleCount: u.ArticleCount,
			RecordCount:  u.RecordCount,
		}
		if u.LastLoginAt != nil {
			pbUser.LastLoginAt = u.LastLoginAt.Format(time.RFC3339)
		}
		pbUsers = append(pbUsers, pbUser)
	}
	
	return &pb.ListUsersReply{
		Users:    pbUsers,
		Total:    int32(total),
		Page:     page,
		PageSize: pageSize,
	}, nil
}

// GetSystemStats 获取系统统计
func (s *AdminService) GetSystemStats(ctx context.Context, req *pb.GetSystemStatsRequest) (*pb.GetSystemStatsReply, error) {
	var startDate, endDate *time.Time
	if req.StartDate != nil {
		t, _ := time.Parse("2006-01-02", *req.StartDate)
		startDate = &t
	}
	if req.EndDate != nil {
		t, _ := time.Parse("2006-01-02", *req.EndDate)
		endDate = &t
	}
	
	stats, err := s.uc.GetSystemStats(ctx, startDate, endDate)
	if err != nil {
		s.log.Errorf("get system stats error: %v", err)
		return nil, errors.InternalServer("GET_STATS_FAILED", err.Error())
	}
	
	pbStats := &pb.SystemStats{
		TotalApiCalls:   stats.TotalAPICalls,
		TotalErrors:     stats.TotalErrors,
		ErrorRate:       stats.ErrorRate,
		AvgResponseTime: stats.AvgResponseTime,
	}
	
	for _, e := range stats.TopEndpoints {
		pbStats.TopEndpoints = append(pbStats.TopEndpoints, &pb.APIEndpointStats{
			Path:            e.Path,
			TotalCalls:      e.TotalCalls,
			AvgResponseTime: e.AvgResponseTime,
			ErrorRate:       e.ErrorRate,
		})
	}
	
	for _, d := range stats.DailyAPICalls {
		pbStats.DailyApiCalls = append(pbStats.DailyApiCalls, &pb.TimeSeriesData{
			Date:  d.Date,
			Value: d.Value,
		})
	}
	
	return &pb.GetSystemStatsReply{
		Stats: pbStats,
	}, nil
}

// GetArticleStats 获取文章统计
func (s *AdminService) GetArticleStats(ctx context.Context, req *pb.GetArticleStatsRequest) (*pb.GetArticleStatsReply, error) {
	var startDate, endDate *time.Time
	if req.StartDate != nil {
		t, _ := time.Parse("2006-01-02", *req.StartDate)
		startDate = &t
	}
	if req.EndDate != nil {
		t, _ := time.Parse("2006-01-02", *req.EndDate)
		endDate = &t
	}
	
	stats, err := s.uc.GetArticleStats(ctx, startDate, endDate)
	if err != nil {
		s.log.Errorf("get article stats error: %v", err)
		return nil, errors.InternalServer("GET_STATS_FAILED", err.Error())
	}
	
	pbStats := &pb.ArticleStats{
		TotalArticles:     stats.TotalArticles,
		PublishedArticles: stats.PublishedArticles,
		DraftArticles:     stats.DraftArticles,
		TotalViews:        stats.TotalViews,
		TotalLikes:        stats.TotalLikes,
	}
	
	for _, c := range stats.CategoryStats {
		pbStats.CategoryStats = append(pbStats.CategoryStats, &pb.CategoryStats{
			Category:     c.Category,
			ArticleCount: c.ArticleCount,
			TotalViews:   c.TotalViews,
		})
	}
	
	for _, a := range stats.TopArticles {
		pbStats.TopArticles = append(pbStats.TopArticles, &pb.TopArticle{
			Id:        a.ID,
			Title:     a.Title,
			ViewCount: a.ViewCount,
			LikeCount: a.LikeCount,
		})
	}
	
	for _, d := range stats.DailyViews {
		pbStats.DailyViews = append(pbStats.DailyViews, &pb.TimeSeriesData{
			Date:  d.Date,
			Value: d.Value,
		})
	}
	
	return &pb.GetArticleStatsReply{
		Stats: pbStats,
	}, nil
}