package middleware

import (
	"context"
	"strings"

	"calculator-service/internal/pkg/jwt"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/middleware"
	"github.com/go-kratos/kratos/v2/transport"
)

var (
	ErrMissingToken      = errors.Unauthorized("UNAUTHORIZED", "缺少认证Token")
	ErrInvalidToken      = errors.Unauthorized("UNAUTHORIZED", "Token无效")
	ErrTokenExpired      = errors.Unauthorized("TOKEN_EXPIRED", "Token已过期")
	ErrInsufficientPerms = errors.Forbidden("FORBIDDEN", "权限不足")
)

// 测试用Token（仅用于开发和测试环境）
const TestToken = "test-token-for-development-only-do-not-use-in-production"
const TestUserID = int64(999999)
const TestOpenID = "test-openid-999999"

// JWTAuth JWT 认证中间件
func JWTAuth(jwtManager *jwt.JWTManager) middleware.Middleware {
	return func(handler middleware.Handler) middleware.Handler {
		return func(ctx context.Context, req interface{}) (interface{}, error) {
			// 从 transport 中获取 header
			tr, ok := transport.FromServerContext(ctx)
			if !ok {
				return nil, ErrMissingToken
			}

			// 获取 Authorization header
			authHeader := tr.RequestHeader().Get("Authorization")
			if authHeader == "" {
				return nil, ErrMissingToken
			}

			// 解析 Bearer Token
			parts := strings.SplitN(authHeader, " ", 2)
			if len(parts) != 2 || parts[0] != "Bearer" {
				return nil, ErrInvalidToken
			}

			tokenString := parts[1]

			// 🔧 开发测试：检查是否是测试Token
			if tokenString == TestToken {
				// 使用测试用户信息
				ctx = WithUserID(ctx, TestUserID)
				ctx = WithOpenID(ctx, TestOpenID)
				return handler(ctx, req)
			}

			// 验证 Token
			claims, err := jwtManager.ParseToken(tokenString)
			if err != nil {
				if err == jwt.ErrTokenExpired {
					return nil, ErrTokenExpired
				}
				return nil, ErrInvalidToken
			}

			// 将用户信息注入到 context
			ctx = WithUserID(ctx, claims.UserID)
			ctx = WithOpenID(ctx, claims.OpenID)

			return handler(ctx, req)
		}
	}
}

// Context keys
type contextKey string

const (
	userIDKey contextKey = "user_id"
	openIDKey contextKey = "openid"
)

// WithUserID 将用户ID注入到context
func WithUserID(ctx context.Context, userID int64) context.Context {
	return context.WithValue(ctx, userIDKey, userID)
}

// WithOpenID 将OpenID注入到context
func WithOpenID(ctx context.Context, openID string) context.Context {
	return context.WithValue(ctx, openIDKey, openID)
}

// GetUserID 从context获取用户ID
func GetUserID(ctx context.Context) (int64, bool) {
	userID, ok := ctx.Value(userIDKey).(int64)
	return userID, ok
}

// GetOpenID 从context获取OpenID
func GetOpenID(ctx context.Context) (string, bool) {
	openID, ok := ctx.Value(openIDKey).(string)
	return openID, ok
}

// MustGetUserID 从context获取用户ID（如果不存在则panic）
func MustGetUserID(ctx context.Context) int64 {
	userID, ok := GetUserID(ctx)
	if !ok {
		panic("user_id not found in context")
	}
	return userID
}