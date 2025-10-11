package biz

import (
	"context"
	"errors"
	"time"
)

var (
	// ErrInvalidUserData 无效的用户数据
	ErrInvalidUserData = errors.New("invalid user data")
)

// User 用户业务模型
type User struct {
	ID          int64
	OpenID      string
	UnionID     string
	SessionKey  string
	Nickname    string
	AvatarURL   string
	Gender      int       // 0-未知, 1-男, 2-女
	Age         int
	Phone       string
	CreatedAt   time.Time
	LastLoginAt time.Time
}

// UserRepo 用户仓储接口
type UserRepo interface {
	// GetByID 根据 ID 获取用户
	GetByID(ctx context.Context, id int64) (*User, error)
	
	// GetByOpenID 根据 OpenID 获取用户
	GetByOpenID(ctx context.Context, openID string) (*User, error)
	
	// Create 创建用户
	Create(ctx context.Context, user *User) (*User, error)
	
	// Update 更新用户
	Update(ctx context.Context, user *User) (*User, error)
	
	// UpdateLastLogin 更新最后登录时间
	UpdateLastLogin(ctx context.Context, id int64) error
	
	// GetOrCreate 获取或创建用户（如果不存在则创建）
	// 返回：(用户, 是否是新用户, 错误)
	GetOrCreate(ctx context.Context, openID, sessionKey, unionID string) (*User, bool, error)
}

// UserUsecase 用户用例
type UserUsecase struct {
	repo UserRepo
}

// NewUserUsecase 创建用户用例
func NewUserUsecase(repo UserRepo) *UserUsecase {
	return &UserUsecase{repo: repo}
}

// GetByID 根据 ID 获取用户
func (uc *UserUsecase) GetByID(ctx context.Context, id int64) (*User, error) {
	return uc.repo.GetByID(ctx, id)
}

// GetByOpenID 根据 OpenID 获取用户
func (uc *UserUsecase) GetByOpenID(ctx context.Context, openID string) (*User, error) {
	return uc.repo.GetByOpenID(ctx, openID)
}

// UpdateUserInfo 更新用户信息
func (uc *UserUsecase) UpdateUserInfo(ctx context.Context, user *User) (*User, error) {
	if user.ID == 0 {
		return nil, ErrInvalidUserData
	}
	
	return uc.repo.Update(ctx, user)
}

// GetOrCreateByWechat 通过微信信息获取或创建用户
func (uc *UserUsecase) GetOrCreateByWechat(ctx context.Context, openID, sessionKey, unionID string) (*User, bool, error) {
	if openID == "" {
		return nil, false, ErrInvalidUserData
	}
	
	return uc.repo.GetOrCreate(ctx, openID, sessionKey, unionID)
}