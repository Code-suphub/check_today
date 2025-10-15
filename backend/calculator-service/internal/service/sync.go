package service

import (
	"calculator-service/internal/middleware"
	"context"

	pb "calculator-service/api/sync/v1"
	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
	"google.golang.org/protobuf/types/known/emptypb"
)

// SyncService 数据同步服务
type SyncService struct {
	pb.UnimplementedSyncServiceServer

	uc  *biz.MenstrualUsecase
	log *log.Helper
}

// NewSyncService 创建数据同步服务
func NewSyncService(uc *biz.MenstrualUsecase, logger log.Logger) *SyncService {
	return &SyncService{
		uc:  uc,
		log: log.NewHelper(log.With(logger, "module", "service/sync")),
	}
}

// UploadMenstrualRecords 上传月经记录
func (s *SyncService) UploadMenstrualRecords(ctx context.Context, req *pb.UploadMenstrualRecordsRequest) (*pb.UploadMenstrualRecordsReply, error) {
	// 从 context 中获取用户 ID（由 JWT 中间件注入）
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 验证请求
	if len(req.Records) == 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "records is required")
	}
	if len(req.Records) > 100 {
		return nil, errors.BadRequest("INVALID_PARAMS", "too many records (max 100)")
	}

	// 转换为领域模型
	records := make([]*biz.MenstrualRecord, 0, len(req.Records))
	for _, r := range req.Records {
		record := &biz.MenstrualRecord{
			StartDate: r.StartDate,
		}
		if r.Id != nil {
			record.ID = *r.Id
		}
		if r.EndDate != nil {
			record.EndDate = r.EndDate
		}
		if r.PeriodLength != nil {
			record.PeriodLength = r.PeriodLength
		}
		if r.CycleLength != nil {
			record.CycleLength = r.CycleLength
		}
		if r.Symptoms != nil {
			record.Symptoms = r.Symptoms
		}
		if r.Notes != nil {
			record.Notes = r.Notes
		}
		records = append(records, record)
	}

	// 调用业务层
	saved, createdCount, updatedCount, err := s.uc.UploadRecords(ctx, userID, records)
	if err != nil {
		s.log.Errorf("upload records error: %v", err)
		return nil, errors.InternalServer("UPLOAD_FAILED", err.Error())
	}

	// 转换为 proto 响应
	pbRecords := make([]*pb.MenstrualRecord, 0, len(saved))
	for _, r := range saved {
		pbRecord := &pb.MenstrualRecord{
			Id:          r.ID,
			UserId:      r.UserID,
			StartDate:   r.StartDate,
			CreatedAt:   r.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
			UpdatedAt:   r.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
		}
		if r.EndDate != nil {
			pbRecord.EndDate = *r.EndDate
		}
		if r.PeriodLength != nil {
			pbRecord.PeriodLength = *r.PeriodLength
		}
		if r.CycleLength != nil {
			pbRecord.CycleLength = *r.CycleLength
		}
		if r.Symptoms != nil {
			pbRecord.Symptoms = *r.Symptoms
		}
		if r.Notes != nil {
			pbRecord.Notes = *r.Notes
		}
		if r.ShareGroupID != nil {
			pbRecord.ShareGroupId = r.ShareGroupID
		}
		pbRecords = append(pbRecords, pbRecord)
	}

	return &pb.UploadMenstrualRecordsReply{
		CreatedCount: createdCount,
		UpdatedCount: updatedCount,
		Records:      pbRecords,
	}, nil
}

// GetMenstrualRecords 获取月经记录
func (s *SyncService) GetMenstrualRecords(ctx context.Context, req *pb.GetMenstrualRecordsRequest) (*pb.GetMenstrualRecordsReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 调用业务层
	var limit int32
	if req.Limit != nil {
		limit = *req.Limit
	}
	records, total, err := s.uc.GetRecords(ctx, userID, req.StartDate, req.EndDate, limit)
	if err != nil {
		s.log.Errorf("get records error: %v", err)
		if err == biz.ErrInvalidDateRange {
			return nil, errors.BadRequest("INVALID_DATE_RANGE", "invalid date range")
		}
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}

	// 转换为 proto 响应
	pbRecords := make([]*pb.MenstrualRecord, 0, len(records))
	for _, r := range records {
		pbRecord := &pb.MenstrualRecord{
			Id:          r.ID,
			UserId:      r.UserID,
			StartDate:   r.StartDate,
			CreatedAt:   r.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
			UpdatedAt:   r.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
		}
		if r.EndDate != nil {
			pbRecord.EndDate = *r.EndDate
		}
		if r.PeriodLength != nil {
			pbRecord.PeriodLength = *r.PeriodLength
		}
		if r.CycleLength != nil {
			pbRecord.CycleLength = *r.CycleLength
		}
		if r.Symptoms != nil {
			pbRecord.Symptoms = *r.Symptoms
		}
		if r.Notes != nil {
			pbRecord.Notes = *r.Notes
		}
		if r.ShareGroupID != nil {
			pbRecord.ShareGroupId = r.ShareGroupID
		}
		pbRecords = append(pbRecords, pbRecord)
	}

	return &pb.GetMenstrualRecordsReply{
		Records:    pbRecords,
		TotalCount: int32(total),
	}, nil
}

// DeleteMenstrualRecord 删除月经记录
func (s *SyncService) DeleteMenstrualRecord(ctx context.Context, req *pb.DeleteMenstrualRecordRequest) (*emptypb.Empty, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 验证请求
	if req.RecordId <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "record_id is required")
	}

	// 调用业务层
	if err := s.uc.DeleteRecord(ctx, userID, req.RecordId); err != nil {
		s.log.Errorf("delete record error: %v", err)
		if err == biz.ErrRecordNotFound {
			return nil, errors.NotFound("RECORD_NOT_FOUND", "record not found")
		}
		return nil, errors.InternalServer("DELETE_FAILED", err.Error())
	}

	return &emptypb.Empty{}, nil
}

// CreateShareGroup 创建共享组
func (s *SyncService) CreateShareGroup(ctx context.Context, req *pb.CreateShareGroupRequest) (*pb.CreateShareGroupReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 验证请求
	if req.GroupType == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "group_type is required")
	}

	// 调用业务层
	group, err := s.uc.CreateShareGroup(ctx, userID, req.GroupType)
	if err != nil {
		s.log.Errorf("create share group error: %v", err)
		if err == biz.ErrInvalidGroupType {
			return nil, errors.BadRequest("INVALID_GROUP_TYPE", "invalid group type")
		}
		return nil, errors.InternalServer("CREATE_FAILED", err.Error())
	}

	// 转换为 proto 响应
	return &pb.CreateShareGroupReply{
		Group: &pb.ShareGroup{
			Id:          group.ID,
			GroupType:   group.GroupType,
			OwnerId:     group.OwnerID,
			InviteCode:  group.InviteCode,
			CreatedAt:   group.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
			MemberCount: group.MemberCount,
		},
	}, nil
}

// JoinShareGroup 加入共享组
func (s *SyncService) JoinShareGroup(ctx context.Context, req *pb.JoinShareGroupRequest) (*pb.JoinShareGroupReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 验证请求
	if req.InviteCode == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "invite_code is required")
	}

	// 调用业务层
	group, err := s.uc.JoinShareGroup(ctx, userID, req.InviteCode)
	if err != nil {
		s.log.Errorf("join share group error: %v", err)
		if err == biz.ErrShareGroupNotFound {
			return nil, errors.NotFound("GROUP_NOT_FOUND", "share group not found")
		}
		if err == biz.ErrAlreadyMember {
			return nil, errors.BadRequest("ALREADY_MEMBER", "already a member of the group")
		}
		return nil, errors.InternalServer("JOIN_FAILED", err.Error())
	}

	// 转换为 proto 响应
	return &pb.JoinShareGroupReply{
		Group: &pb.ShareGroup{
			Id:          group.ID,
			GroupType:   group.GroupType,
			OwnerId:     group.OwnerID,
			InviteCode:  group.InviteCode,
			CreatedAt:   group.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
			MemberCount: group.MemberCount,
		},
		Success: true,
	}, nil
}

// LeaveShareGroup 离开共享组
func (s *SyncService) LeaveShareGroup(ctx context.Context, req *pb.LeaveShareGroupRequest) (*emptypb.Empty, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 验证请求
	if req.GroupId <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "group_id is required")
	}

	// 调用业务层
	if err := s.uc.LeaveShareGroup(ctx, userID, req.GroupId); err != nil {
		s.log.Errorf("leave share group error: %v", err)
		if err == biz.ErrNotMember {
			return nil, errors.NotFound("NOT_MEMBER", "not a member of the group")
		}
		return nil, errors.InternalServer("LEAVE_FAILED", err.Error())
	}

	return &emptypb.Empty{}, nil
}

// GetShareGroupMembers 获取共享组成员
func (s *SyncService) GetShareGroupMembers(ctx context.Context, req *pb.GetShareGroupMembersRequest) (*pb.GetShareGroupMembersReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 验证请求
	if req.GroupId <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "group_id is required")
	}

	// 调用业务层
	members, err := s.uc.GetShareGroupMembers(ctx, userID, req.GroupId)
	if err != nil {
		s.log.Errorf("get share group members error: %v", err)
		if err == biz.ErrNotMember {
			return nil, errors.Forbidden("NOT_MEMBER", "not a member of the group")
		}
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}

	// 转换为 proto 响应
	pbMembers := make([]*pb.ShareGroupMember, 0, len(members))
	for _, m := range members {
		pbMembers = append(pbMembers, &pb.ShareGroupMember{
			Id:        m.ID,
			GroupId:   m.GroupID,
			UserId:    m.UserID,
			Role:      m.Role,
			Nickname:  m.Nickname,
			AvatarUrl: m.AvatarURL,
			JoinedAt:  m.JoinedAt.Format("2006-01-02T15:04:05Z07:00"),
		})
	}

	return &pb.GetShareGroupMembersReply{
		Members: pbMembers,
	}, nil
}

// GetSharedMenstrualRecords 获取共享的月经记录
func (s *SyncService) GetSharedMenstrualRecords(ctx context.Context, req *pb.GetSharedMenstrualRecordsRequest) (*pb.GetSharedMenstrualRecordsReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}

	// 验证请求
	if req.GroupId <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "group_id is required")
	}

	// 调用业务层
	records, total, err := s.uc.GetSharedRecords(ctx, userID, req.GroupId, req.StartDate, req.EndDate)
	if err != nil {
		s.log.Errorf("get shared records error: %v", err)
		if err == biz.ErrNotMember {
			return nil, errors.Forbidden("NOT_MEMBER", "not a member of the group")
		}
		if err == biz.ErrInvalidDateRange {
			return nil, errors.BadRequest("INVALID_DATE_RANGE", "invalid date range")
		}
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}

	// 转换为 proto 响应
	pbRecords := make([]*pb.MenstrualRecord, 0, len(records))
	for _, r := range records {
		pbRecord := &pb.MenstrualRecord{
			Id:          r.ID,
			UserId:      r.UserID,
			StartDate:   r.StartDate,
			CreatedAt:   r.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
			UpdatedAt:   r.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
		}
		if r.EndDate != nil {
			pbRecord.EndDate = *r.EndDate
		}
		if r.PeriodLength != nil {
			pbRecord.PeriodLength = *r.PeriodLength
		}
		if r.CycleLength != nil {
			pbRecord.CycleLength = *r.CycleLength
		}
		if r.Symptoms != nil {
			pbRecord.Symptoms = *r.Symptoms
		}
		if r.Notes != nil {
			pbRecord.Notes = *r.Notes
		}
		if r.ShareGroupID != nil {
			pbRecord.ShareGroupId = r.ShareGroupID
		}
		pbRecords = append(pbRecords, pbRecord)
	}

	return &pb.GetSharedMenstrualRecordsReply{
		Records:    pbRecords,
		TotalCount: int32(total),
	}, nil
}