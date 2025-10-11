package server

import (
	adminv1 "calculator-service/api/admin/v1"
	articlev1 "calculator-service/api/article/v1"
	calculatorv1 "calculator-service/api/calculator/v1"
	v1 "calculator-service/api/helloworld/v1"
	predictionv1 "calculator-service/api/prediction/v1"
	syncv1 "calculator-service/api/sync/v1"
	userv1 "calculator-service/api/user/v1"
	visitv1 "calculator-service/api/visit/v1"
	"calculator-service/internal/conf"
	"calculator-service/internal/service"

	"github.com/go-kratos/kratos/v2/log"
	"github.com/go-kratos/kratos/v2/middleware/recovery"
	"github.com/go-kratos/kratos/v2/transport/http"
)

// NewHTTPServer new an HTTP server.
func NewHTTPServer(c *conf.Server, greeter *service.GreeterService, user *service.UserService, sync *service.SyncService, prediction *service.PredictionService, calculator *service.CalculatorService, article *service.ArticleService, admin *service.AdminService, visit *service.VisitService, logger log.Logger) *http.Server {
	var opts = []http.ServerOption{
		http.Middleware(
			recovery.Recovery(),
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
	return srv
}
