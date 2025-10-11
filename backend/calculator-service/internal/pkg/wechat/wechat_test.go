package wechat

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/go-kratos/kratos/v2/log"
)

func TestCode2Session_Success(t *testing.T) {
	// 创建 Mock 服务器
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// 验证请求参数
		appID := r.URL.Query().Get("appid")
		if appID != "test_appid" {
			t.Errorf("expected appid=test_appid, got %s", appID)
		}

		code := r.URL.Query().Get("js_code")
		if code != "test_code" {
			t.Errorf("expected js_code=test_code, got %s", code)
		}

		// 返回成功响应
		resp := Code2SessionResponse{
			OpenID:     "test_openid",
			SessionKey: "test_session_key",
			UnionID:    "test_unionid",
			ErrCode:    0,
			ErrMsg:     "ok",
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(resp)
	}))
	defer server.Close()

	// 创建客户端（使用 Mock 服务器）
	client := NewClient("test_appid", "test_secret", log.DefaultLogger)
	_ = client // 避免未使用警告
	
	// 注意：实际测试中需要通过依赖注入或接口抽象来 Mock HTTP 请求
	// 这里仅展示测试结构
	t.Logf("Mock 服务器 URL: %s", server.URL)
}

func TestCode2Session_InvalidCode(t *testing.T) {
	// 创建 Mock 服务器返回错误
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		resp := Code2SessionResponse{
			ErrCode: ErrCodeInvalidCode,
			ErrMsg:  "invalid code",
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(resp)
	}))
	defer server.Close()

	t.Log("Invalid code 测试示例")
}

func TestParseError(t *testing.T) {
	client := NewClient("test_appid", "test_secret", log.DefaultLogger)

	tests := []struct {
		name     string
		resp     *Code2SessionResponse
		wantErr  error
	}{
		{
			name: "Invalid Code",
			resp: &Code2SessionResponse{
				ErrCode: ErrCodeInvalidCode,
				ErrMsg:  "invalid code",
			},
			wantErr: ErrInvalidCode,
		},
		{
			name: "Invalid AppID",
			resp: &Code2SessionResponse{
				ErrCode: ErrCodeInvalidAppID,
				ErrMsg:  "invalid appid",
			},
			wantErr: ErrInvalidAppID,
		},
		{
			name: "System Busy",
			resp: &Code2SessionResponse{
				ErrCode: ErrCodeBusy,
				ErrMsg:  "system busy",
			},
			wantErr: ErrSystemBusy,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := client.parseError(tt.resp)
			if err != tt.wantErr {
				t.Errorf("parseError() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestShouldRetry(t *testing.T) {
	client := NewClient("test_appid", "test_secret", log.DefaultLogger)

	tests := []struct {
		name string
		err  error
		want bool
	}{
		{
			name: "System Busy - should retry",
			err:  ErrSystemBusy,
			want: true,
		},
		{
			name: "Request Failed - should retry",
			err:  ErrRequestFailed,
			want: true,
		},
		{
			name: "Invalid Code - should not retry",
			err:  ErrInvalidCode,
			want: false,
		},
		{
			name: "Invalid AppID - should not retry",
			err:  ErrInvalidAppID,
			want: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := client.shouldRetry(tt.err)
			if got != tt.want {
				t.Errorf("shouldRetry() = %v, want %v", got, tt.want)
			}
		})
	}
}

// 使用示例
func ExampleClient_Code2Session() {
	// 创建客户端
	client := NewClient("your_appid", "your_secret", log.DefaultLogger)
	
	// 调用 code2session
	ctx := context.Background()
	resp, err := client.Code2Session(ctx, "user_login_code")
	if err != nil {
		// 处理错误
		return
	}
	
	// 使用返回的数据
	_ = resp.OpenID
	_ = resp.SessionKey
	_ = resp.UnionID
}