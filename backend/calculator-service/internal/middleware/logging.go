package middleware

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/go-kratos/kratos/v2/log"
	"github.com/go-kratos/kratos/v2/middleware"
	"github.com/go-kratos/kratos/v2/transport"
	"gorm.io/gorm"
)

// APILog 接口日志模型
type APILog struct {
	ID           int64     `gorm:"column:id;primaryKey;autoIncrement"`
	TraceID      string    `gorm:"column:trace_id;type:varchar(64);not null;index"`
	UserID       *int64    `gorm:"column:user_id;index"`
	APIPath      string    `gorm:"column:api_path;type:varchar(256);not null;index"`
	Method       string    `gorm:"column:method;type:varchar(16);not null"`
	StatusCode   int       `gorm:"column:status_code;not null"`
	ResponseTime int       `gorm:"column:response_time;not null"` // 毫秒
	RequestBody  string    `gorm:"column:request_body;type:text"`
	ResponseBody string    `gorm:"column:response_body;type:text"`
	ErrorMsg     string    `gorm:"column:error_msg;type:text"`
	IP           string    `gorm:"column:ip;type:varchar(64)"`
	UserAgent    string    `gorm:"column:user_agent;type:varchar(512)"`
	CreatedAt    time.Time `gorm:"column:created_at;autoCreateTime"`
}

func (APILog) TableName() string {
	return "api_logs"
}

// Logging 日志中间件
func Logging(db *gorm.DB, logger log.Logger) middleware.Middleware {
	helper := log.NewHelper(log.With(logger, "module", "middleware/logging"))

	return func(handler middleware.Handler) middleware.Handler {
		return func(ctx context.Context, req interface{}) (interface{}, error) {
			startTime := time.Now()

			// 获取 transport 信息
			var apiPath, method, traceID, ip, userAgent string
			if tr, ok := transport.FromServerContext(ctx); ok {
				apiPath = tr.Operation()
				method = "HTTP" // 默认
				traceID = generateTraceID()
				
				// 尝试获取 HTTP 特定信息
				if header := tr.RequestHeader(); header != nil {
					userAgent = header.Get("User-Agent")
					ip = header.Get("X-Real-IP")
					if ip == "" {
						ip = header.Get("X-Forwarded-For")
					}
				}
			}

			// 获取用户ID（如果已认证）
			var userID *int64
			if uid, ok := GetUserID(ctx); ok {
				userID = &uid
			}

			// 记录请求
			helper.Infof("Request: method=%s path=%s trace_id=%s user_id=%v", 
				method, apiPath, traceID, userID)

			// 执行请求
			reply, err := handler(ctx, req)

			// 计算响应时间
			duration := time.Since(startTime)
			responseTime := int(duration.Milliseconds())

			// 确定状态码
			statusCode := 200
			var errorMsg string
			if err != nil {
				statusCode = 500
				errorMsg = err.Error()
				
				// 尝试从 Kratos 错误中获取状态码
				if se, ok := err.(interface{ Code() int }); ok {
					statusCode = se.Code()
				}
			}

			// 记录响应
			helper.Infof("Response: path=%s duration=%dms status=%d error=%v",
				apiPath, responseTime, statusCode, err)

			// 异步记录到数据库
			go func() {
				apiLog := &APILog{
					TraceID:      traceID,
					UserID:       userID,
					APIPath:      apiPath,
					Method:       method,
					StatusCode:   statusCode,
					ResponseTime: responseTime,
					ErrorMsg:     errorMsg,
					IP:           ip,
					UserAgent:    userAgent,
				}

				// 序列化请求体（可选，避免过大）
				if reqBytes, err := json.Marshal(req); err == nil && len(reqBytes) < 10000 {
					apiLog.RequestBody = string(reqBytes)
				}

				// 序列化响应体（可选，避免过大）
				if reply != nil {
					if respBytes, err := json.Marshal(reply); err == nil && len(respBytes) < 10000 {
						apiLog.ResponseBody = string(respBytes)
					}
				}

				// 插入数据库
				if err := db.Create(apiLog).Error; err != nil {
					helper.Errorf("failed to save api log: %v", err)
				}
			}()

			return reply, err
		}
	}
}

// generateTraceID 生成追踪ID
func generateTraceID() string {
	return fmt.Sprintf("%d_%d", time.Now().UnixNano(), randInt())
}

func randInt() int64 {
	return time.Now().UnixNano() % 1000000
}