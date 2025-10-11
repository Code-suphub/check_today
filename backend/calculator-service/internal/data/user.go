package data

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/log"
	"gorm.io/gorm"
)

// User 用户模型
type User struct {
	ID          int64     `gorm:"column:id;primaryKey;autoIncrement"`
	OpenID      string    `gorm:"column:openid;type:varchar(128);uniqueIndex;not null"`
	UnionID     string    `gorm:"column:unionid;type:varchar(128);index"`
	SessionKey  string    `gorm:"column:session_key;type:varchar(128)"`
	Nickname    string    `gorm:"column:nickname;type:varchar(100)"`
	AvatarURL   string    `gorm:"column:avatar_url;type:varchar(512)"`
	Gender      int       `gorm:"column:gender;type:smallint;default:0"` // 0-未知, 1-男, 2-女
	Age         int       `gorm:"column:age;type:smallint"`
	Phone       string    `gorm:"column:phone;type:varchar(20);index"`
	LastLoginAt time.Time `gorm:"column:last_login_at"`
	CreatedAt   time.Time `gorm:"column:created_at;autoCreateTime"`
	UpdatedAt   time.Time `gorm:"column:updated_at;autoUpdateTime"`
}

func (User) TableName() string {
	return "users"
}

// UserRepository 用户仓储接口
type userRepo struct {
	data *Data
	log  *log.Helper
}

// NewUserRepo 创建用户仓储
func NewUserRepo(data *Data, logger log.Logger) biz.UserRepo {
	return &userRepo{
		data: data,
		log:  log.NewHelper(log.With(logger, "module", "data/user")),
	}
}

// GetByID 根据 ID 获取用户
func (r *userRepo) GetByID(ctx context.Context, id int64) (*biz.User, error) {
	// 先尝试从缓存获取
	cacheKey := fmt.Sprintf("user:id:%d", id)
	var user User
	if err := r.data.Cache.Get(ctx, cacheKey, &user); err == nil {
		r.log.Debugf("cache hit: %s", cacheKey)
		return r.toBizUser(&user), nil
	}

	// 缓存未命中，从数据库查询
	if err := r.data.DB(ctx).Where("id = ?", id).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, biz.ErrUserNotFound
		}
		r.log.Errorf("failed to get user by id %d: %v", id, err)
		return nil, err
	}

	// 写入缓存（5分钟）
	if err := r.data.Cache.Set(ctx, cacheKey, &user, 5*time.Minute); err != nil {
		r.log.Warnf("failed to cache user: %v", err)
	}

	return r.toBizUser(&user), nil
}

// GetByOpenID 根据 OpenID 获取用户
func (r *userRepo) GetByOpenID(ctx context.Context, openID string) (*biz.User, error) {
	// 先尝试从缓存获取
	cacheKey := fmt.Sprintf("user:openid:%s", openID)
	var user User
	if err := r.data.Cache.Get(ctx, cacheKey, &user); err == nil {
		r.log.Debugf("cache hit: %s", cacheKey)
		return r.toBizUser(&user), nil
	}

	// 缓存未命中，从数据库查询
	if err := r.data.DB(ctx).Where("openid = ?", openID).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, biz.ErrUserNotFound
		}
		r.log.Errorf("failed to get user by openid %s: %v", openID, err)
		return nil, err
	}

	// 写入缓存（5分钟）
	if err := r.data.Cache.Set(ctx, cacheKey, &user, 5*time.Minute); err != nil {
		r.log.Warnf("failed to cache user: %v", err)
	}

	return r.toBizUser(&user), nil
}

// Create 创建用户
func (r *userRepo) Create(ctx context.Context, user *biz.User) (*biz.User, error) {
	dataUser := &User{
		OpenID:      user.OpenID,
		UnionID:     user.UnionID,
		SessionKey:  user.SessionKey,
		Nickname:    user.Nickname,
		AvatarURL:   user.AvatarURL,
		Gender:      user.Gender,
		Age:         user.Age,
		Phone:       user.Phone,
		LastLoginAt: time.Now(),
	}

	if err := r.data.DB(ctx).Create(dataUser).Error; err != nil {
		r.log.Errorf("failed to create user: %v", err)
		return nil, err
	}

	r.log.Infof("user created: id=%d, openid=%s", dataUser.ID, dataUser.OpenID)

	// 清除缓存（如果有的话）
	r.invalidateCache(ctx, dataUser.ID, dataUser.OpenID)

	return r.toBizUser(dataUser), nil
}

// Update 更新用户
func (r *userRepo) Update(ctx context.Context, user *biz.User) (*biz.User, error) {
	updates := map[string]interface{}{}

	// 只更新非空字段
	if user.Nickname != "" {
		updates["nickname"] = user.Nickname
	}
	if user.AvatarURL != "" {
		updates["avatar_url"] = user.AvatarURL
	}
	if user.Gender >= 0 {
		updates["gender"] = user.Gender
	}
	if user.Age > 0 {
		updates["age"] = user.Age
	}
	if user.Phone != "" {
		updates["phone"] = user.Phone
	}
	if user.SessionKey != "" {
		updates["session_key"] = user.SessionKey
	}
	if user.UnionID != "" {
		updates["unionid"] = user.UnionID
	}

	if len(updates) == 0 {
		r.log.Warn("no fields to update")
		return r.GetByID(ctx, user.ID)
	}

	if err := r.data.DB(ctx).Model(&User{}).Where("id = ?", user.ID).Updates(updates).Error; err != nil {
		r.log.Errorf("failed to update user %d: %v", user.ID, err)
		return nil, err
	}

	r.log.Infof("user updated: id=%d, fields=%v", user.ID, updates)

	// 清除缓存
	r.invalidateCache(ctx, user.ID, user.OpenID)

	// 重新查询返回
	return r.GetByID(ctx, user.ID)
}

// UpdateLastLogin 更新最后登录时间
func (r *userRepo) UpdateLastLogin(ctx context.Context, id int64) error {
	if err := r.data.DB(ctx).Model(&User{}).Where("id = ?", id).Update("last_login_at", time.Now()).Error; err != nil {
		r.log.Errorf("failed to update last login for user %d: %v", id, err)
		return err
	}

	// 清除缓存
	r.invalidateCache(ctx, id, "")

	return nil
}

// GetOrCreate 获取或创建用户（原子操作）
func (r *userRepo) GetOrCreate(ctx context.Context, openID, sessionKey, unionID string) (*biz.User, bool, error) {
	// 先尝试获取
	user, err := r.GetByOpenID(ctx, openID)
	if err == nil {
		// 用户已存在，更新 session_key 和 last_login_at
		user.SessionKey = sessionKey
		if unionID != "" {
			user.UnionID = unionID
		}
		if _, err := r.Update(ctx, user); err != nil {
			return nil, false, err
		}
		if err := r.UpdateLastLogin(ctx, user.ID); err != nil {
			r.log.Warnf("failed to update last login: %v", err)
		}
		return user, false, nil
	}

	if err != biz.ErrUserNotFound {
		return nil, false, err
	}

	// 用户不存在，创建新用户
	newUser := &biz.User{
		OpenID:     openID,
		SessionKey: sessionKey,
		UnionID:    unionID,
	}

	created, err := r.Create(ctx, newUser)
	if err != nil {
		return nil, false, err
	}

	return created, true, nil
}

// invalidateCache 清除缓存
func (r *userRepo) invalidateCache(ctx context.Context, id int64, openID string) {
	keys := []string{}
	if id > 0 {
		keys = append(keys, fmt.Sprintf("user:id:%d", id))
	}
	if openID != "" {
		keys = append(keys, fmt.Sprintf("user:openid:%s", openID))
	}

	if len(keys) > 0 {
		if err := r.data.Cache.Delete(ctx, keys...); err != nil {
			r.log.Warnf("failed to invalidate cache: %v", err)
		}
	}
}

// toBizUser 转换为业务层用户
func (r *userRepo) toBizUser(user *User) *biz.User {
	return &biz.User{
		ID:          user.ID,
		OpenID:      user.OpenID,
		UnionID:     user.UnionID,
		SessionKey:  user.SessionKey,
		Nickname:    user.Nickname,
		AvatarURL:   user.AvatarURL,
		Gender:      user.Gender,
		Age:         user.Age,
		Phone:       user.Phone,
		CreatedAt:   user.CreatedAt,
		LastLoginAt: user.LastLoginAt,
	}
}

// MarshalBinary 实现 encoding.BinaryMarshaler 接口（用于 Redis 缓存）
func (u *User) MarshalBinary() ([]byte, error) {
	return json.Marshal(u)
}

// UnmarshalBinary 实现 encoding.BinaryUnmarshaler 接口（用于 Redis 缓存）
func (u *User) UnmarshalBinary(data []byte) error {
	return json.Unmarshal(data, u)
}