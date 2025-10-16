package data

import (
	"context"
	"errors"
	"time"

	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/log"
	"gorm.io/gorm"
)

// UserProfile 用户信息数据模型
type UserProfile struct {
	UserID    int64      `gorm:"primaryKey;column:user_id" json:"user_id"`
	Age       *int32     `gorm:"column:age" json:"age,omitempty"`
	Height    *float32   `gorm:"column:height" json:"height,omitempty"`
	Weight    *float32   `gorm:"column:weight" json:"weight,omitempty"`
	CreatedAt time.Time  `gorm:"column:created_at;autoCreateTime" json:"created_at"`
	UpdatedAt time.Time  `gorm:"column:updated_at;autoUpdateTime" json:"updated_at"`
}

// TableName 表名
func (UserProfile) TableName() string {
	return "user_profiles"
}

// userProfileRepo 用户信息仓库
type userProfileRepo struct {
	data *Data
	log  *log.Helper
}

// NewUserProfileRepo 创建用户信息仓库
func NewUserProfileRepo(data *Data, logger log.Logger) biz.UserProfileRepo {
	return &userProfileRepo{
		data: data,
		log:  log.NewHelper(log.With(logger, "module", "data/user_profile")),
	}
}

// GetProfile 获取用户信息
func (r *userProfileRepo) GetProfile(ctx context.Context, userID int64) (*biz.UserProfile, error) {
	var profile UserProfile
	if err := r.data.DB(ctx).Where("user_id = ?", userID).First(&profile).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrUserProfileNotFound
		}
		r.log.Errorf("get user profile error: %v", err)
		return nil, err
	}

	return &biz.UserProfile{
		UserID:    profile.UserID,
		Age:       profile.Age,
		Height:    profile.Height,
		Weight:    profile.Weight,
		CreatedAt: profile.CreatedAt,
		UpdatedAt: profile.UpdatedAt,
	}, nil
}

// UpdateProfile 更新用户信息
func (r *userProfileRepo) UpdateProfile(ctx context.Context, profile *biz.UserProfile) error {
	dataProfile := &UserProfile{
		UserID:    profile.UserID,
		Age:       profile.Age,
		Height:    profile.Height,
		Weight:    profile.Weight,
		UpdatedAt: profile.UpdatedAt,
	}

	// 使用 UPSERT 操作（如果不存在则插入，存在则更新）
	result := r.data.DB(ctx).
		Where("user_id = ?", profile.UserID).
		Assign(map[string]interface{}{
			"age":        profile.Age,
			"height":     profile.Height,
			"weight":     profile.Weight,
			"updated_at": profile.UpdatedAt,
		}).
		FirstOrCreate(dataProfile)

	if result.Error != nil {
		r.log.Errorf("update user profile error: %v", result.Error)
		return result.Error
	}

	return nil
}
