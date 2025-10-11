package wechat

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"

	"github.com/go-kratos/kratos/v2/log"
)

const (
	// Code2SessionURL 微信 code2session API 地址
	Code2SessionURL = "https://api.weixin.qq.com/sns/jscode2session"
	
	// DefaultTimeout 默认超时时间
	DefaultTimeout = 10 * time.Second
	
	// DefaultRetryTimes 默认重试次数
	DefaultRetryTimes = 3
)

var (
	ErrInvalidCode      = errors.New("微信登录Code无效")
	ErrInvalidAppID     = errors.New("AppID无效")
	ErrInvalidSecret    = errors.New("Secret无效")
	ErrSystemBusy       = errors.New("微信系统繁忙")
	ErrFrequencyLimit   = errors.New("调用频率超限")
	ErrRequestFailed    = errors.New("请求失败")
)

// Client 微信 API 客户端
type Client struct {
	appID      string
	appSecret  string
	httpClient *http.Client
	logger     *log.Helper
	retryTimes int
}

// NewClient 创建微信 API 客户端
func NewClient(appID, appSecret string, logger log.Logger) *Client {
	return &Client{
		appID:     appID,
		appSecret: appSecret,
		httpClient: &http.Client{
			Timeout: DefaultTimeout,
		},
		logger:     log.NewHelper(log.With(logger, "module", "wechat")),
		retryTimes: DefaultRetryTimes,
	}
}

// Code2Session 通过 code 换取 session_key
func (c *Client) Code2Session(ctx context.Context, code string) (*Code2SessionResponse, error) {
	if code == "" {
		return nil, errors.New("code 不能为空")
	}

	// 构建请求参数
	params := url.Values{}
	params.Set("appid", c.appID)
	params.Set("secret", c.appSecret)
	params.Set("js_code", code)
	params.Set("grant_type", "authorization_code")

	requestURL := fmt.Sprintf("%s?%s", Code2SessionURL, params.Encode())

	c.logger.Infof("calling wechat code2session API, code=%s", code)

	// 重试机制
	var lastErr error
	for i := 0; i < c.retryTimes; i++ {
		if i > 0 {
			c.logger.Infof("retrying wechat API, attempt %d/%d", i+1, c.retryTimes)
			time.Sleep(time.Duration(i) * time.Second) // 递增延迟
		}

		resp, err := c.doRequest(ctx, requestURL)
		if err == nil {
			return resp, nil
		}

		lastErr = err

		// 某些错误不需要重试
		if !c.shouldRetry(err) {
			break
		}
	}

	return nil, lastErr
}

// doRequest 执行 HTTP 请求
func (c *Client) doRequest(ctx context.Context, requestURL string) (*Code2SessionResponse, error) {
	// 创建请求
	req, err := http.NewRequestWithContext(ctx, "GET", requestURL, nil)
	if err != nil {
		c.logger.Errorf("failed to create request: %v", err)
		return nil, err
	}

	// 执行请求
	resp, err := c.httpClient.Do(req)
	if err != nil {
		c.logger.Errorf("failed to execute request: %v", err)
		return nil, ErrRequestFailed
	}
	defer resp.Body.Close()

	// 读取响应
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		c.logger.Errorf("failed to read response: %v", err)
		return nil, err
	}

	// 解析响应
	var result Code2SessionResponse
	if err := json.Unmarshal(body, &result); err != nil {
		c.logger.Errorf("failed to unmarshal response: %v, body: %s", err, string(body))
		return nil, err
	}

	// 记录响应
	c.logger.Infof("wechat API response: errcode=%d, errmsg=%s, has_openid=%v",
		result.ErrCode, result.ErrMsg, result.OpenID != "")

	// 检查错误码
	if !result.IsSuccess() {
		return nil, c.parseError(&result)
	}

	return &result, nil
}

// parseError 解析微信错误码
func (c *Client) parseError(resp *Code2SessionResponse) error {
	switch resp.ErrCode {
	case ErrCodeInvalidCode:
		return ErrInvalidCode
	case ErrCodeInvalidAppID:
		return ErrInvalidAppID
	case ErrCodeInvalidSecret:
		return ErrInvalidSecret
	case ErrCodeBusy:
		return ErrSystemBusy
	case ErrCodeFrequencyLimit:
		return ErrFrequencyLimit
	default:
		return &WechatError{
			ErrCode: resp.ErrCode,
			ErrMsg:  resp.ErrMsg,
		}
	}
}

// shouldRetry 判断是否应该重试
func (c *Client) shouldRetry(err error) bool {
	// 系统繁忙和请求失败可以重试
	if errors.Is(err, ErrSystemBusy) || errors.Is(err, ErrRequestFailed) {
		return true
	}
	
	// 其他错误不重试
	return false
}

// SetTimeout 设置超时时间
func (c *Client) SetTimeout(timeout time.Duration) {
	c.httpClient.Timeout = timeout
}

// SetRetryTimes 设置重试次数
func (c *Client) SetRetryTimes(times int) {
	c.retryTimes = times
}