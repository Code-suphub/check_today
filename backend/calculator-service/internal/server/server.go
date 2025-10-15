package server

import (
	"calculator-service/internal/conf"
	"github.com/google/wire"
)

// ProviderSet is server providers.
var ProviderSet = wire.NewSet(NewGRPCServer, NewHTTPServer, NewJWTConfig)

// NewJWTConfig 从 Data 配置中提取 JWT 配置
func NewJWTConfig(data *conf.Data) *conf.Data_JWT {
	return data.Jwt
}
