package middleware

import (
	"context"
	"fmt"
	"time"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
	"github.com/go-kratos/kratos/v2/middleware"
	"github.com/redis/go-redis/v9"
)

var (
	ErrTooManyRequests = errors.TooManyRequests("RATE_LIMIT_EXCEEDED", "请求过于频繁，请稍后再试")
)

// RateLimitConfig 限流配置
type RateLimitConfig struct {
	Limit    int           // 限流次数
	Window   time.Duration // 时间窗口
	KeyFunc  func(ctx context.Context) string // 生成限流key的函数
}

// RateLimit 限流中间件（基于 Redis）
func RateLimit(rdb *redis.Client, config RateLimitConfig, logger log.Logger) middleware.Middleware {
	helper := log.NewHelper(log.With(logger, "module", "middleware/ratelimit"))

	return func(handler middleware.Handler) middleware.Handler {
		return func(ctx context.Context, req interface{}) (interface{}, error) {
			// 生成限流 key
			key := config.KeyFunc(ctx)
			if key == "" {
				// 如果无法生成 key（如未认证用户），直接放行或使用 IP
				return handler(ctx, req)
			}

			// 当前时间窗口
			now := time.Now()
			window := now.Truncate(config.Window).Unix()
			redisKey := fmt.Sprintf("ratelimit:%s:%d", key, window)

			// 原子递增
			count, err := rdb.Incr(ctx, redisKey).Result()
			if err != nil {
				helper.Errorf("failed to incr rate limit key %s: %v", redisKey, err)
				// Redis 失败时不阻止请求
				return handler(ctx, req)
			}

			// 设置过期时间（只在第一次设置）
			if count == 1 {
				rdb.Expire(ctx, redisKey, config.Window)
			}

			// 检查是否超限
			if count > int64(config.Limit) {
				helper.Warnf("rate limit exceeded for key %s: %d/%d", key, count, config.Limit)
				return nil, ErrTooManyRequests
			}

			return handler(ctx, req)
		}
	}
}

// UserRateLimitKeyFunc 基于用户ID的限流key生成函数
func UserRateLimitKeyFunc(ctx context.Context) string {
	userID, ok := GetUserID(ctx)
	if !ok {
		return ""
	}
	return fmt.Sprintf("user:%d", userID)
}

// IPRateLimitKeyFunc 基于IP的限流key生成函数（待实现）
func IPRateLimitKeyFunc(ctx context.Context) string {
	// TODO: 从 context 获取客户端 IP
	return ""
}