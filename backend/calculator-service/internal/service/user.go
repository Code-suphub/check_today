package service

import (
	"context"
	"time"

	pb "calculator-service/api/user/v1"
	"calculator-service/internal/biz"
	"calculator-service/internal/middleware"
	"calculator-service/internal/pkg/jwt"
	"calculator-service/internal/pkg/wechat"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
	"google.golang.org/protobuf/types/known/emptypb"
)

var (
	ErrUnauthorized      = errors.Unauthorized("UNAUTHORIZED", "未授权访问")
	ErrInvalidCode       = errors.BadRequest("INVALID_CODE", "无效的登录凭证")
	ErrWechatLoginFailed = errors.InternalServer("WECHAT_LOGIN_FAILED", "微信登录失败")
)

// UserService 用户服务
type UserService struct {
	pb.UnimplementedUserServiceServer

	userUC        *biz.UserUsecase
	wechatClient  *wechat.Client
	jwtManager    *jwt.JWTManager
	log           *log.Helper
}

// NewUserService 创建用户服务
func NewUserService(
	userUC *biz.UserUsecase,
	wechatClient *wechat.Client,
	jwtManager *jwt.JWTManager,
	logger log.Logger,
) *UserService {
	return &UserService{
		userUC:       userUC,
		wechatClient: wechatClient,
		jwtManager:   jwtManager,
		log:          log.NewHelper(log.With(logger, "module", "service/user")),
	}
}

// WechatLogin 微信登录
func (s *UserService) WechatLogin(ctx context.Context, req *pb.WechatLoginRequest) (*pb.WechatLoginReply, error) {
	s.log.Infof("WechatLogin: code=%s", req.Code)

	// 1. 验证请求
	if req.Code == "" {
		return nil, ErrInvalidCode
	}

	// 2. 调用微信 code2session API
	wechatResp, err := s.wechatClient.Code2Session(ctx, req.Code)
	if err != nil {
		s.log.Errorf("wechat code2session failed: %v", err)
		if err == wechat.ErrInvalidCode {
			return nil, ErrInvalidCode
		}
		return nil, ErrWechatLoginFailed
	}

	openID := wechatResp.OpenID
	sessionKey := wechatResp.SessionKey
	unionID := wechatResp.UnionID

	s.log.Infof("wechat code2session success: openid=%s, has_unionid=%v", openID, unionID != "")

	// 3. 获取或创建用户
	user, isNewUser, err := s.userUC.GetOrCreateByWechat(ctx, openID, sessionKey, unionID)
	if err != nil {
		s.log.Errorf("failed to get or create user: %v", err)
		return nil, errors.InternalServer("USER_CREATE_FAILED", "用户创建失败")
	}

	// 4. 生成 JWT Token
	token, err := s.jwtManager.GenerateToken(user.ID, user.OpenID)
	if err != nil {
		s.log.Errorf("failed to generate token: %v", err)
		return nil, errors.InternalServer("TOKEN_GENERATE_FAILED", "Token生成失败")
	}

	s.log.Infof("user logged in: user_id=%d, is_new=%v", user.ID, isNewUser)

	// 5. 返回响应
	return &pb.WechatLoginReply{
		Token:     token,
		TokenType: "Bearer",
		ExpiresIn: int64(s.jwtManager.GetExpireTime().Seconds()),
		User:      s.toBizUserInfo(user),
		IsNewUser: isNewUser,
	}, nil
}

// RefreshToken 刷新 Token
func (s *UserService) RefreshToken(ctx context.Context, req *pb.RefreshTokenRequest) (*pb.RefreshTokenReply, error) {
	// 从请求中获取旧 Token（也可以从 Header 中获取）
	oldToken := req.RefreshToken
	if oldToken == "" {
		// 尝试从 context 中获取（由中间件注入）
		// 这里简化处理，实际应该从 Header 中获取
		return nil, ErrUnauthorized
	}

	// 刷新 Token
	newToken, err := s.jwtManager.RefreshToken(oldToken)
	if err != nil {
		s.log.Errorf("failed to refresh token: %v", err)
		if err == jwt.ErrTokenExpired {
			return nil, errors.Unauthorized("TOKEN_EXPIRED", "Token已过期")
		}
		return nil, errors.Unauthorized("INVALID_TOKEN", "Token无效")
	}

	return &pb.RefreshTokenReply{
		Token:     newToken,
		TokenType: "Bearer",
		ExpiresIn: int64(s.jwtManager.GetExpireTime().Seconds()),
	}, nil
}

// GetUserInfo 获取当前用户信息（需要认证）
func (s *UserService) GetUserInfo(ctx context.Context, req *emptypb.Empty) (*pb.UserInfoReply, error) {
	// 从 context 获取用户 ID（由 JWT 中间件注入）
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, ErrUnauthorized
	}

	// 查询用户信息
	user, err := s.userUC.GetByID(ctx, userID)
	if err != nil {
		s.log.Errorf("failed to get user: %v", err)
		if err == biz.ErrUserNotFound {
			return nil, errors.NotFound("USER_NOT_FOUND", "用户不存在")
		}
		return nil, errors.InternalServer("USER_QUERY_FAILED", "用户查询失败")
	}

	return &pb.UserInfoReply{
		User: s.toBizUserInfo(user),
	}, nil
}

// UpdateUserInfo 更新用户信息（需要认证）
func (s *UserService) UpdateUserInfo(ctx context.Context, req *pb.UpdateUserInfoRequest) (*pb.UserInfoReply, error) {
	// 从 context 获取用户 ID（由 JWT 中间件注入）
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, ErrUnauthorized
	}

	// 构建更新数据
	updateUser := &biz.User{
		ID: userID,
	}

	// 只更新提供的字段
	if req.Nickname != nil {
		updateUser.Nickname = *req.Nickname
	}
	if req.AvatarUrl != nil {
		updateUser.AvatarURL = *req.AvatarUrl
	}
	if req.Gender != nil {
		updateUser.Gender = int(*req.Gender)
	}
	if req.Age != nil {
		updateUser.Age = int(*req.Age)
	}
	if req.Phone != nil {
		updateUser.Phone = *req.Phone
	}

	// 更新用户信息
	updated, err := s.userUC.UpdateUserInfo(ctx, updateUser)
	if err != nil {
		s.log.Errorf("failed to update user: %v", err)
		return nil, errors.InternalServer("USER_UPDATE_FAILED", "用户更新失败")
	}

	s.log.Infof("user updated: user_id=%d", userID)

	return &pb.UserInfoReply{
		User: s.toBizUserInfo(updated),
	}, nil
}

// toBizUserInfo 转换为 Proto UserInfo
func (s *UserService) toBizUserInfo(user *biz.User) *pb.UserInfo {
	return &pb.UserInfo{
		Id:          user.ID,
		Openid:      user.OpenID,
		Nickname:    user.Nickname,
		AvatarUrl:   user.AvatarURL,
		Gender:      int32(user.Gender),
		Age:         int32(user.Age),
		Phone:       user.Phone,
		CreatedAt:   user.CreatedAt.Format(time.RFC3339),
		LastLoginAt: user.LastLoginAt.Format(time.RFC3339),
	}
}