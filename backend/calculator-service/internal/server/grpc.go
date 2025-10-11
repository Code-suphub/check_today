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
	"github.com/go-kratos/kratos/v2/transport/grpc"
)

// NewGRPCServer new a gRPC server.
func NewGRPCServer(c *conf.Server, greeter *service.GreeterService, user *service.UserService, sync *service.SyncService, prediction *service.PredictionService, calculator *service.CalculatorService, article *service.ArticleService, admin *service.AdminService, visit *service.VisitService, logger log.Logger) *grpc.Server {
	var opts = []grpc.ServerOption{
		grpc.Middleware(
			recovery.Recovery(),
		),
	}
	if c.Grpc.Network != "" {
		opts = append(opts, grpc.Network(c.Grpc.Network))
	}
	if c.Grpc.Addr != "" {
		opts = append(opts, grpc.Address(c.Grpc.Addr))
	}
	if c.Grpc.Timeout != nil {
		opts = append(opts, grpc.Timeout(c.Grpc.Timeout.AsDuration()))
	}
	srv := grpc.NewServer(opts...)
	v1.RegisterGreeterServer(srv, greeter)
	userv1.RegisterUserServiceServer(srv, user)
	syncv1.RegisterSyncServiceServer(srv, sync)
	predictionv1.RegisterPredictionServiceServer(srv, prediction)
	calculatorv1.RegisterCalculatorServiceServer(srv, calculator)
	articlev1.RegisterArticleServiceServer(srv, article)
	adminv1.RegisterAdminServiceServer(srv, admin)
	visitv1.RegisterVisitServiceServer(srv, visit)
	return srv
}
