package data

import (
	"context"
	"time"

	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/log"
)

// adminRepo 管理后台仓库
type adminRepo struct {
	data *Data
	log  *log.Helper
}

// NewAdminRepo 创建管理后台仓库
func NewAdminRepo(data *Data, logger log.Logger) biz.AdminRepo {
	return &adminRepo{
		data: data,
		log:  log.NewHelper(log.With(logger, "module", "data/admin")),
	}
}

// GetDashboardMetrics 获取 Dashboard 指标
func (r *adminRepo) GetDashboardMetrics(ctx context.Context, startDate, endDate *time.Time) (*biz.DashboardMetrics, error) {
	metrics := &biz.DashboardMetrics{}
	
	// 1. 总用户数
	var totalUsers int64
	if err := r.data.DB(ctx).Model(&User{}).Count(&totalUsers).Error; err != nil {
		r.log.Errorf("count total users error: %v", err)
	}
	metrics.TotalUsers = int32(totalUsers)
	
	// 2. 今日新增用户
	today := time.Now().Format("2006-01-02")
	var todayNewUsers int64
	if err := r.data.DB(ctx).Model(&User{}).
		Where("DATE(created_at) = ?", today).
		Count(&todayNewUsers).Error; err != nil {
		r.log.Errorf("count today new users error: %v", err)
	}
	metrics.TodayNewUsers = int32(todayNewUsers)
	
	// 3. 总文章数和已发布文章数
	var totalArticles, publishedArticles int64
	r.data.DB(ctx).Model(&Article{}).Count(&totalArticles)
	r.data.DB(ctx).Model(&Article{}).Where("status = ?", 2).Count(&publishedArticles)
	metrics.TotalArticles = int32(totalArticles)
	metrics.PublishedArticles = int32(publishedArticles)
	
	// 4. 薪资记录数
	var totalSalaryRecords int64
	r.data.DB(ctx).Model(&SalaryRecord{}).Count(&totalSalaryRecords)
	metrics.TotalSalaryRecords = int32(totalSalaryRecords)
	
	// 5. 月经记录数
	var totalMenstrualRecords int64
	r.data.DB(ctx).Model(&MenstrualRecord{}).Count(&totalMenstrualRecords)
	metrics.TotalMenstrualRecords = int32(totalMenstrualRecords)
	
	// 6. 用户增长趋势（最近7天）
	userGrowth := make([]biz.TimeSeriesData, 0)
	for i := 6; i >= 0; i-- {
		date := time.Now().AddDate(0, 0, -i).Format("2006-01-02")
		var count int64
		r.data.DB(ctx).Model(&User{}).
			Where("DATE(created_at) = ?", date).
			Count(&count)
		userGrowth = append(userGrowth, biz.TimeSeriesData{
			Date:  date,
			Value: int32(count),
		})
	}
	metrics.UserGrowth = userGrowth
	
	// 7. 热门文章（Top 5）
	type ArticleResult struct {
		ID        int64
		Title     string
		ViewCount int32
		LikeCount int32
	}
	var topArticles []ArticleResult
	r.data.DB(ctx).Model(&Article{}).
		Select("id, title, view_count, like_count").
		Where("status = ?", 2).
		Order("view_count DESC, like_count DESC").
		Limit(5).
		Find(&topArticles)
	
	for _, a := range topArticles {
		metrics.TopArticles = append(metrics.TopArticles, biz.TopArticle{
			ID:        a.ID,
			Title:     a.Title,
			ViewCount: a.ViewCount,
			LikeCount: a.LikeCount,
		})
	}
	
	// 8. 分类统计
	type CategoryResult struct {
		Category     string
		ArticleCount int32
		TotalViews   int32
	}
	var categoryResults []CategoryResult
	r.data.DB(ctx).Model(&Article{}).
		Select("category, COUNT(*) as article_count, SUM(view_count) as total_views").
		Where("status = ?", 2).
		Group("category").
		Find(&categoryResults)
	
	for _, c := range categoryResults {
		metrics.CategoryStats = append(metrics.CategoryStats, biz.CategoryStat{
			Category:     c.Category,
			ArticleCount: c.ArticleCount,
			TotalViews:   c.TotalViews,
		})
	}
	
	return metrics, nil
}

// GetUserStats 获取用户统计
func (r *adminRepo) GetUserStats(ctx context.Context, startDate, endDate *time.Time) (*biz.UserStats, error) {
	stats := &biz.UserStats{}
	
	// 1. 总用户数
	var totalUsers int64
	r.data.DB(ctx).Model(&User{}).Count(&totalUsers)
	stats.TotalUsers = int32(totalUsers)
	
	// 2. 活跃用户数（30天内有登录）
	thirtyDaysAgo := time.Now().AddDate(0, 0, -30)
	var activeUsers int64
	r.data.DB(ctx).Model(&User{}).
		Where("last_login_at >= ?", thirtyDaysAgo).
		Count(&activeUsers)
	stats.ActiveUsers = int32(activeUsers)
	
	// 3. 今日新增
	today := time.Now().Format("2006-01-02")
	var newUsersToday int64
	r.data.DB(ctx).Model(&User{}).
		Where("DATE(created_at) = ?", today).
		Count(&newUsersToday)
	stats.NewUsersToday = int32(newUsersToday)
	
	// 4. 本周新增
	weekAgo := time.Now().AddDate(0, 0, -7)
	var newUsersThisWeek int64
	r.data.DB(ctx).Model(&User{}).
		Where("created_at >= ?", weekAgo).
		Count(&newUsersThisWeek)
	stats.NewUsersThisWeek = int32(newUsersThisWeek)
	
	// 5. 本月新增
	monthAgo := time.Now().AddDate(0, -1, 0)
	var newUsersThisMonth int64
	r.data.DB(ctx).Model(&User{}).
		Where("created_at >= ?", monthAgo).
		Count(&newUsersThisMonth)
	stats.NewUsersThisMonth = int32(newUsersThisMonth)
	
	// 6. 每日新增趋势（最近30天）
	dailyNewUsers := make([]biz.TimeSeriesData, 0)
	for i := 29; i >= 0; i-- {
		date := time.Now().AddDate(0, 0, -i).Format("2006-01-02")
		var count int64
		r.data.DB(ctx).Model(&User{}).
			Where("DATE(created_at) = ?", date).
			Count(&count)
		dailyNewUsers = append(dailyNewUsers, biz.TimeSeriesData{
			Date:  date,
			Value: int32(count),
		})
	}
	stats.DailyNewUsers = dailyNewUsers
	
	// 7. 每日活跃用户趋势（简化实现，使用登录时间）
	dailyActiveUsers := make([]biz.TimeSeriesData, 0)
	for i := 29; i >= 0; i-- {
		date := time.Now().AddDate(0, 0, -i).Format("2006-01-02")
		var count int64
		r.data.DB(ctx).Model(&User{}).
			Where("DATE(last_login_at) = ?", date).
			Count(&count)
		dailyActiveUsers = append(dailyActiveUsers, biz.TimeSeriesData{
			Date:  date,
			Value: int32(count),
		})
	}
	stats.DailyActiveUsers = dailyActiveUsers
	
	return stats, nil
}

// ListUsers 获取用户列表
func (r *adminRepo) ListUsers(ctx context.Context, page, pageSize int32, keyword, sortBy string) ([]*biz.UserInfo, int64, error) {
	var users []User
	var total int64
	
	query := r.data.DB(ctx).Model(&User{})
	
	// 关键词搜索
	if keyword != "" {
		query = query.Where("nickname LIKE ? OR openid LIKE ?", "%"+keyword+"%", "%"+keyword+"%")
	}
	
	// 计算总数
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	
	// 排序
	switch sortBy {
	case "created_at_desc":
		query = query.Order("created_at DESC")
	case "created_at_asc":
		query = query.Order("created_at ASC")
	default:
		query = query.Order("id DESC")
	}
	
	// 分页
	offset := (page - 1) * pageSize
	if err := query.Limit(int(pageSize)).Offset(int(offset)).Find(&users).Error; err != nil {
		return nil, 0, err
	}
	
	// 转换为业务对象
	result := make([]*biz.UserInfo, 0, len(users))
	for _, u := range users {
		userInfo := &biz.UserInfo{
			ID:        u.ID,
			OpenID:    u.OpenID,
			Nickname:  u.Nickname,
			AvatarURL: u.AvatarURL,
			CreatedAt: u.CreatedAt,
			// TODO: 统计用户的文章数和记录数
		}
		// LastLoginAt 转换为指针
		if !u.LastLoginAt.IsZero() {
			userInfo.LastLoginAt = &u.LastLoginAt
		}
		result = append(result, userInfo)
	}
	
	return result, total, nil
}

// GetSystemStats 获取系统统计
func (r *adminRepo) GetSystemStats(ctx context.Context, startDate, endDate *time.Time) (*biz.SystemStats, error) {
	stats := &biz.SystemStats{
		// 简化实现：返回模拟数据或基于现有数据的统计
		TotalAPICalls:   0,     // 需要 api_logs 表
		TotalErrors:     0,
		ErrorRate:       0.0,
		AvgResponseTime: 0.0,
		TopEndpoints:    []biz.APIEndpointStat{},
		DailyAPICalls:   []biz.TimeSeriesData{},
	}
	
	return stats, nil
}

// GetArticleStats 获取文章统计
func (r *adminRepo) GetArticleStats(ctx context.Context, startDate, endDate *time.Time) (*biz.ArticleStats, error) {
	stats := &biz.ArticleStats{}
	
	// 1. 总文章数
	var totalArticles int64
	r.data.DB(ctx).Model(&Article{}).Count(&totalArticles)
	stats.TotalArticles = int32(totalArticles)
	
	// 2. 已发布文章数
	var publishedArticles int64
	r.data.DB(ctx).Model(&Article{}).Where("status = ?", 2).Count(&publishedArticles)
	stats.PublishedArticles = int32(publishedArticles)
	
	// 3. 草稿文章数
	var draftArticles int64
	r.data.DB(ctx).Model(&Article{}).Where("status = ?", 1).Count(&draftArticles)
	stats.DraftArticles = int32(draftArticles)
	
	// 4. 总阅读量和点赞数
	type SumResult struct {
		TotalViews int64
		TotalLikes int64
	}
	var sumResult SumResult
	r.data.DB(ctx).Model(&Article{}).
		Select("SUM(view_count) as total_views, SUM(like_count) as total_likes").
		Where("status = ?", 2).
		Scan(&sumResult)
	stats.TotalViews = sumResult.TotalViews
	stats.TotalLikes = sumResult.TotalLikes
	
	// 5. 分类统计
	type CategoryResult struct {
		Category     string
		ArticleCount int32
		TotalViews   int32
	}
	var categoryResults []CategoryResult
	r.data.DB(ctx).Model(&Article{}).
		Select("category, COUNT(*) as article_count, SUM(view_count) as total_views").
		Where("status = ?", 2).
		Group("category").
		Find(&categoryResults)
	
	for _, c := range categoryResults {
		stats.CategoryStats = append(stats.CategoryStats, biz.CategoryStat{
			Category:     c.Category,
			ArticleCount: c.ArticleCount,
			TotalViews:   c.TotalViews,
		})
	}
	
	// 6. 热门文章（Top 10）
	type ArticleResult struct {
		ID        int64
		Title     string
		ViewCount int32
		LikeCount int32
	}
	var topArticles []ArticleResult
	r.data.DB(ctx).Model(&Article{}).
		Select("id, title, view_count, like_count").
		Where("status = ?", 2).
		Order("view_count DESC, like_count DESC").
		Limit(10).
		Find(&topArticles)
	
	for _, a := range topArticles {
		stats.TopArticles = append(stats.TopArticles, biz.TopArticle{
			ID:        a.ID,
			Title:     a.Title,
			ViewCount: a.ViewCount,
			LikeCount: a.LikeCount,
		})
	}
	
	// 7. 每日阅读量趋势（简化实现，返回空数组）
	stats.DailyViews = []biz.TimeSeriesData{}
	
	return stats, nil
}