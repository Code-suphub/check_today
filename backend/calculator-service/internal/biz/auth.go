package biz

import (
	"calculator-service/internal/conf"
	"calculator-service/internal/pkg/jwt"
	"calculator-service/internal/pkg/wechat"

	"github.com/go-kratos/kratos/v2/log"
)

// NewWechatClient 创建微信客户端
func NewWechatClient(c *conf.Data, logger log.Logger) *wechat.Client {
	return wechat.NewClient(c.Wechat.AppId, c.Wechat.AppSecret, logger)
}

// NewJWTManager 创建 JWT 管理器
func NewJWTManager(c *conf.Data, logger log.Logger) *jwt.JWTManager {
	return jwt.NewJWTManager(c.Jwt.Secret, int(c.Jwt.ExpireHours))
}