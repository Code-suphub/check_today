package server

import (
	"context"
	
	adminv1 "calculator-service/api/admin/v1"
	articlev1 "calculator-service/api/article/v1"
	calculatorv1 "calculator-service/api/calculator/v1"
	fitnessv1 "calculator-service/api/fitness/v1"
	v1 "calculator-service/api/helloworld/v1"
	predictionv1 "calculator-service/api/prediction/v1"
	syncv1 "calculator-service/api/sync/v1"
	userv1 "calculator-service/api/user/v1"
	visitv1 "calculator-service/api/visit/v1"
	"calculator-service/internal/conf"
	"calculator-service/internal/middleware"
	"calculator-service/internal/pkg/jwt"
	"calculator-service/internal/service"

	"github.com/go-kratos/kratos/v2/log"
	"github.com/go-kratos/kratos/v2/middleware/recovery"
	"github.com/go-kratos/kratos/v2/middleware/selector"
	"github.com/go-kratos/kratos/v2/transport/http"
)

// NewHTTPServer new an HTTP server.
func NewHTTPServer(c *conf.Server, jwtConf *conf.Data_JWT, greeter *service.GreeterService, user *service.UserService, sync *service.SyncService, prediction *service.PredictionService, calculator *service.CalculatorService, article *service.ArticleService, admin *service.AdminService, visit *service.VisitService, fitness *service.FitnessService, logger log.Logger) *http.Server {
	// 创建 JWT 管理器
	jwtManager := jwt.NewJWTManager(jwtConf.Secret, int(jwtConf.ExpireHours))
	
	// 定义不需要认证的路径（白名单）- 使用精确的operation匹配
	noAuthOps := map[string]bool{
		"/api.user.v1.UserService/WechatLogin":    true, // 微信登录
		"/api.user.v1.UserService/RefreshToken":   true, // 刷新token
		"/api.article.v1.ArticleService/ListArticles": true, // 文章列表
		"/api.article.v1.ArticleService/GetArticle": true,   // 文章详情
		"/api.article.v1.ArticleService/ViewArticle": true,  // 浏览文章
		"/api.article.v1.ArticleService/LikeArticle": true,  // 点赞文章
		"/api.admin.v1.AdminService/GetDashboard": true,     // 仪表板
		"/api.admin.v1.AdminService/ListUsers": true,        // 用户列表
		"/api.admin.v1.AdminService/GetUser": true,          // 用户详情
		"/api.admin.v1.AdminService/ListArticles": true,     // 文章管理列表
		"/api.admin.v1.AdminService/GetAPILogs": true,       // API日志
		"/api.admin.v1.AdminService/GetAPIPerformance": true, // API性能统计
		"/api.visit.v1.VisitService/GetDailyStats": true,    // 每日访问统计
		"/api.helloworld.v1.Greeter/SayHello": true,         // 测试接口
	}
	
	var opts = []http.ServerOption{
		http.Filter(middleware.CORSFilter()), // 在Filter级别添加CORS处理
		http.Middleware(
			recovery.Recovery(),
			// 使用 selector 为特定路径添加 JWT 认证
			selector.Server(
				middleware.JWTAuth(jwtManager),
			).Match(func(ctx context.Context, operation string) bool {
				// 检查operation是否在白名单中
				if noAuthOps[operation] {
					return false // 不需要认证
				}
				return true // 需要认证
			}).Build(),
		),
	}
	if c.Http.Network != "" {
		opts = append(opts, http.Network(c.Http.Network))
	}
	if c.Http.Addr != "" {
		opts = append(opts, http.Address(c.Http.Addr))
	}
	if c.Http.Timeout != nil {
		opts = append(opts, http.Timeout(c.Http.Timeout.AsDuration()))
	}
	srv := http.NewServer(opts...)
	v1.RegisterGreeterHTTPServer(srv, greeter)
	userv1.RegisterUserServiceHTTPServer(srv, user)
	syncv1.RegisterSyncServiceHTTPServer(srv, sync)
	predictionv1.RegisterPredictionServiceHTTPServer(srv, prediction)
	calculatorv1.RegisterCalculatorServiceHTTPServer(srv, calculator)
	articlev1.RegisterArticleServiceHTTPServer(srv, article)
	adminv1.RegisterAdminServiceHTTPServer(srv, admin)
	visitv1.RegisterVisitServiceHTTPServer(srv, visit)
	fitnessv1.RegisterFitnessServiceHTTPServer(srv, fitness)
	return srv
}
