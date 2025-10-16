package biz

import (
	"context"
	"errors"
	"math"
	"time"

	"github.com/go-kratos/kratos/v2/log"
)

// 错误定义
var (
	ErrUserProfileNotFound = errors.New("user profile not found")
)

// UserProfile 用户信息领域模型
type UserProfile struct {
	UserID    int64
	Age       *int32
	Height    *float32 // cm
	Weight    *float32 // kg
	CreatedAt time.Time
	UpdatedAt time.Time
}

// CalculateBMI 计算BMI
func (u *UserProfile) CalculateBMI() *float32 {
	if u.Height == nil || u.Weight == nil || *u.Height <= 0 || *u.Weight <= 0 {
		return nil
	}
	// BMI = weight(kg) / (height(m))^2
	heightInMeters := float64(*u.Height) / 100.0
	bmi := float64(*u.Weight) / (heightInMeters * heightInMeters)
	bmiFloat32 := float32(math.Round(bmi*100) / 100) // 保留2位小数
	return &bmiFloat32
}

// GetBMICategory 获取BMI分类
func (u *UserProfile) GetBMICategory() string {
	bmi := u.CalculateBMI()
	if bmi == nil {
		return "未知"
	}
	
	switch {
	case *bmi < 18.5:
		return "偏瘦"
	case *bmi < 24:
		return "正常"
	case *bmi < 28:
		return "偏胖"
	default:
		return "肥胖"
	}
}

// UserProfileRepo 用户信息仓库接口
type UserProfileRepo interface {
	GetProfile(ctx context.Context, userID int64) (*UserProfile, error)
	UpdateProfile(ctx context.Context, profile *UserProfile) error
}

// UserProfileUsecase 用户信息用例
type UserProfileUsecase struct {
	repo UserProfileRepo
	log  *log.Helper
}

// NewUserProfileUsecase 创建用户信息用例
func NewUserProfileUsecase(repo UserProfileRepo, logger log.Logger) *UserProfileUsecase {
	return &UserProfileUsecase{
		repo: repo,
		log:  log.NewHelper(log.With(logger, "module", "usecase/user_profile")),
	}
}

// GetProfile 获取用户信息
func (uc *UserProfileUsecase) GetProfile(ctx context.Context, userID int64) (*UserProfile, error) {
	profile, err := uc.repo.GetProfile(ctx, userID)
	if err != nil {
		if errors.Is(err, ErrUserProfileNotFound) {
			// 如果用户信息不存在，返回空的用户信息
			return &UserProfile{
				UserID:    userID,
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			}, nil
		}
		return nil, err
	}
	return profile, nil
}

// UpdateProfile 更新用户信息
func (uc *UserProfileUsecase) UpdateProfile(ctx context.Context, userID int64, age *int32, height, weight *float32) (*UserProfile, error) {
	// 验证数据
	if age != nil && (*age < 0 || *age > 150) {
		return nil, errors.New("年龄必须在0-150之间")
	}
	if height != nil && (*height < 50 || *height > 300) {
		return nil, errors.New("身高必须在50-300cm之间")
	}
	if weight != nil && (*weight < 20 || *weight > 500) {
		return nil, errors.New("体重必须在20-500kg之间")
	}

	profile := &UserProfile{
		UserID:    userID,
		Age:       age,
		Height:    height,
		Weight:    weight,
		UpdatedAt: time.Now(),
	}

	if err := uc.repo.UpdateProfile(ctx, profile); err != nil {
		return nil, err
	}

	// 重新获取完整信息
	return uc.GetProfile(ctx, userID)
}
