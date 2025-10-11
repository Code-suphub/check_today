package wechat

// Code2SessionRequest code2session 请求参数
type Code2SessionRequest struct {
	AppID      string `json:"appid"`
	Secret     string `json:"secret"`
	Code       string `json:"js_code"`
	GrantType  string `json:"grant_type"`
}

// Code2SessionResponse code2session 响应
type Code2SessionResponse struct {
	OpenID     string `json:"openid"`      // 用户唯一标识
	SessionKey string `json:"session_key"` // 会话密钥
	UnionID    string `json:"unionid"`     // 用户在开放平台的唯一标识符（需满足UnionID下发条件）
	ErrCode    int    `json:"errcode"`     // 错误码
	ErrMsg     string `json:"errmsg"`      // 错误信息
}

// IsSuccess 判断是否成功
func (r *Code2SessionResponse) IsSuccess() bool {
	return r.ErrCode == 0
}

// 微信错误码常量
const (
	// ErrCodeSuccess 成功
	ErrCodeSuccess = 0
	
	// ErrCodeBusy 系统繁忙
	ErrCodeBusy = -1
	
	// ErrCodeInvalidCode Code无效
	ErrCodeInvalidCode = 40029
	
	// ErrCodeFrequencyLimit 调用频率限制
	ErrCodeFrequencyLimit = 45011
	
	// ErrCodeInvalidAppID AppID无效
	ErrCodeInvalidAppID = 40013
	
	// ErrCodeInvalidSecret Secret无效
	ErrCodeInvalidSecret = 40125
)

// WechatError 微信错误
type WechatError struct {
	ErrCode int
	ErrMsg  string
}

func (e *WechatError) Error() string {
	return e.ErrMsg
}