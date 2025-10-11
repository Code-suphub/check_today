package middleware

// 本文件展示中间件的使用示例

/*
// 在 server HTTP 初始化时使用中间件

import (
	"calculator-service/internal/conf"
	"calculator-service/internal/middleware"
	"calculator-service/internal/pkg/jwt"
	
	"github.com/go-kratos/kratos/v2/log"
	"github.com/go-kratos/kratos/v2/transport/http"
	"github.com/redis/go-redis/v9"
	"gorm.io/gorm"
)

func NewHTTPServer(c *conf.Server, jwtConf *conf.Data_JWT, db *gorm.DB, rdb *redis.Client, logger log.Logger) *http.Server {
	// 创建 JWT 管理器
	jwtManager := jwt.NewJWTManager(jwtConf.Secret, int(jwtConf.ExpireHours))
	
	var opts = []http.ServerOption{
		http.Middleware(
			// 日志中间件（记录所有请求）
			middleware.Logging(db, logger),
			
			// 限流中间件（每用户每分钟60次）
			middleware.RateLimit(rdb, middleware.RateLimitConfig{
				Limit:   60,
				Window:  time.Minute,
				KeyFunc: middleware.UserRateLimitKeyFunc,
			}, logger),
		),
	}
	
	// HTTP 服务配置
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
	
	// 注册需要认证的路由
	// 这些路由会自动应用 JWT 认证中间件
	authGroup := srv.Route("/api/v1", 
		http.Middleware(middleware.JWTAuth(jwtManager)),
	)
	
	// 示例：用户信息路由（需要认证）
	authGroup.GET("/user/profile", func(ctx http.Context) error {
		// 获取当前用户ID
		userID := middleware.MustGetUserID(ctx)
		
		return ctx.Result(200, map[string]interface{}{
			"user_id": userID,
			"message": "获取用户信息成功",
		})
	})
	
	// 不需要认证的路由
	srv.Route("/api/v1").POST("/auth/login", loginHandler)
	
	return srv
}

// 在业务逻辑中使用 Context 中的用户信息

func GetCurrentUserProfile(ctx context.Context) (*UserProfile, error) {
	// 方式1：安全获取（检查是否存在）
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.New("未认证用户")
	}
	
	// 方式2：直接获取（如果不存在会 panic，适用于已确定有认证的场景）
	userID := middleware.MustGetUserID(ctx)
	
	// 使用 userID 查询数据库
	// ...
	
	return profile, nil
}

// JWT Token 的生成和验证

func LoginHandler(ctx http.Context) error {
	// 验证用户名密码...
	userID := int64(12345)
	openID := "oxxxxxxxxxxxxx"
	
	// 生成 Token
	token, err := jwtManager.GenerateToken(userID, openID)
	if err != nil {
		return err
	}
	
	return ctx.Result(200, map[string]interface{}{
		"token":      token,
		"token_type": "Bearer",
		"expires_in": jwtManager.GetExpireTime().Seconds(),
	})
}

// 刷新 Token

func RefreshTokenHandler(ctx http.Context, jwtManager *jwt.JWTManager) error {
	// 从请求中获取旧 Token
	oldToken := ctx.Header().Get("Authorization")[7:] // 去掉 "Bearer "
	
	// 刷新 Token
	newToken, err := jwtManager.RefreshToken(oldToken)
	if err != nil {
		return errors.Unauthorized("刷新Token失败", err.Error())
	}
	
	return ctx.Result(200, map[string]interface{}{
		"token":      newToken,
		"token_type": "Bearer",
		"expires_in": jwtManager.GetExpireTime().Seconds(),
	})
}

// 限流配置示例

// 1. 基于用户的限流（每用户每分钟60次）
rateLimitConfig := middleware.RateLimitConfig{
	Limit:   60,
	Window:  time.Minute,
	KeyFunc: middleware.UserRateLimitKeyFunc,
}

// 2. 基于IP的限流（需要实现 IPRateLimitKeyFunc）
rateLimitConfig := middleware.RateLimitConfig{
	Limit:   100,
	Window:  time.Minute,
	KeyFunc: middleware.IPRateLimitKeyFunc,
}

// 3. 自定义限流key
rateLimitConfig := middleware.RateLimitConfig{
	Limit:  10,
	Window: time.Hour,
	KeyFunc: func(ctx context.Context) string {
		// 例如：基于 API 路径的限流
		if tr, ok := transport.FromServerContext(ctx); ok {
			return fmt.Sprintf("api:%s", tr.Operation())
		}
		return ""
	},
}

*/