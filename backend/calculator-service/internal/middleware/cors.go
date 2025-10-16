package middleware

import (
	"context"
	stdhttp "net/http"

	"github.com/go-kratos/kratos/v2/middleware"
	"github.com/go-kratos/kratos/v2/transport"
	"github.com/go-kratos/kratos/v2/transport/http"
)

// CORSFilter 在Filter级别处理CORS，包括OPTIONS预检请求
func CORSFilter() http.FilterFunc {
	return func(next stdhttp.Handler) stdhttp.Handler {
		return stdhttp.HandlerFunc(func(w stdhttp.ResponseWriter, r *stdhttp.Request) {
			// 设置CORS响应头
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")
			w.Header().Set("Access-Control-Max-Age", "86400")
			w.Header().Set("Access-Control-Allow-Credentials", "true")

			// 如果是OPTIONS预检请求，直接返回200
			if r.Method == "OPTIONS" {
				w.WriteHeader(stdhttp.StatusOK)
				return
			}

			// 继续处理其他请求
			next.ServeHTTP(w, r)
		})
	}
}

// CORS 跨域资源共享中间件（备用）
func CORS() middleware.Middleware {
	return func(handler middleware.Handler) middleware.Handler {
		return func(ctx context.Context, req interface{}) (interface{}, error) {
			// 从 transport 中获取请求
			if tr, ok := transport.FromServerContext(ctx); ok {
				// 设置 CORS 响应头
				tr.ReplyHeader().Set("Access-Control-Allow-Origin", "*")
				tr.ReplyHeader().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH")
				tr.ReplyHeader().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")
				tr.ReplyHeader().Set("Access-Control-Max-Age", "86400")
				tr.ReplyHeader().Set("Access-Control-Allow-Credentials", "true")

				// 如果是 OPTIONS 请求，直接返回成功
				if httpTr, ok := tr.(http.Transporter); ok {
					if httpTr.Request().Method == "OPTIONS" {
						return &struct{}{}, nil
					}
				}
			}

			return handler(ctx, req)
		}
	}
}
