package biz

import "github.com/google/wire"

// ProviderSet is biz providers.
var ProviderSet = wire.NewSet(
	NewGreeterUsecase, 
	NewUserUsecase,
	NewMenstrualUsecase,
	NewSalaryUsecase,
	NewArticleUsecase,
	NewAdminUsecase,
	NewVisitUsecase,
	NewUserProfileUsecase,
	NewFitnessUsecase,
	NewWechatClient,
	NewJWTManager,
)
