package service

import (
	"calculator-service/internal/middleware"
	"context"
	"time"

	pb "calculator-service/api/sync/v1"
	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
	"google.golang.org/protobuf/types/known/emptypb"
)

// SyncService 数据同步服务
type SyncService struct {
	pb.UnimplementedSyncServiceServer

	uc            *biz.MenstrualUsecase
	salaryUc      *biz.SalaryUsecase
	userProfileUc *biz.UserProfileUsecase
	log           *log.Helper
}

// NewSyncService 创建数据同步服务
func NewSyncService(uc *biz.MenstrualUsecase, salaryUc *biz.SalaryUsecase, userProfileUc *biz.UserProfileUsecase, logger log.Logger) *SyncService {
	return &SyncService{
		uc:            uc,
		salaryUc:      salaryUc,
		userProfileUc: userProfileUc,
		log:           log.NewHelper(log.With(logger, "module", "service/sync")),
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

	// 获取用于展示的过滤后记录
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

	// 计算每日状态（根据请求的日期范围或当前月份）
	var targetYear, targetMonth int
	if req.StartDate != nil && *req.StartDate != "" {
		// 从请求的开始日期提取年月
		if t, err := time.Parse("2006-01-02", *req.StartDate); err == nil {
			year, month, _ := t.Date()
			targetYear = year
			targetMonth = int(month)
		} else {
			// 如果解析失败，使用当前年月
			now := time.Now()
			year, month, _ := now.Date()
			targetYear = year
			targetMonth = int(month)
		}
	} else {
		// 如果没有指定日期，使用当前年月
		now := time.Now()
		year, month, _ := now.Date()
		targetYear = year
		targetMonth = int(month)
	}
	
	// 为了预测，需要获取所有历史记录（不使用日期过滤）
	allRecords, _, err := s.uc.GetRecords(ctx, userID, nil, nil, 12) // 获取最近12条记录用于预测
	if err != nil {
		s.log.Warnf("failed to get all records for prediction: %v", err)
		allRecords = records // 降级使用过滤后的记录
	}
	
	dailyStatus := s.calculateDailyStatus(allRecords, targetYear, int(targetMonth))

	return &pb.GetMenstrualRecordsReply{
		Records:     pbRecords,
		TotalCount:  int32(total),
		DailyStatus: dailyStatus,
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

// calculateDailyStatus 计算指定月份每日状态
func (s *SyncService) calculateDailyStatus(records []*biz.MenstrualRecord, year, month int) []*pb.DailyStatus {
	now := time.Now()
	
	// 从配置中获取默认值和易孕期参数
	var defaultCycleLength int32 = 28
	var defaultPeriodLength int32 = 5
	var fertileDaysBefore int32 = 5
	var fertileDaysAfter int32 = 1
	
	// 尝试从数据库配置获取
	ctx := context.Background()
	if config, err := s.salaryUc.GetMenstrualConfig(ctx); err == nil {
		defaultCycleLength = config.DefaultCycleLength
		defaultPeriodLength = config.DefaultPeriodLength
		fertileDaysBefore = config.FertileDaysBefore
		fertileDaysAfter = config.FertileDaysAfter
		s.log.Debugf("使用配置: 周期=%d天, 经期=%d天, 易孕期前=%d天, 易孕期后=%d天", 
			defaultCycleLength, defaultPeriodLength, fertileDaysBefore, fertileDaysAfter)
	} else {
		s.log.Warnf("获取经期配置失败，使用默认值: %v", err)
	}
	
	// 获取指定月份的第一天和最后一天
	firstDay := time.Date(year, time.Month(month), 1, 0, 0, 0, 0, time.Local)
	lastDay := firstDay.AddDate(0, 1, -1)
	
	// 如果是过去的月份，使用该月最后一天作为"今天"；否则使用实际今天
	currentDay := now
	if lastDay.Before(now) {
		currentDay = lastDay
	}
	
	dailyStatusMap := make(map[string]*pb.DailyStatus)
	
	// 初始化当月每一天的状态
	for d := firstDay; !d.After(lastDay); d = d.AddDate(0, 0, 1) {
		dateStr := d.Format("2006-01-02")
		dailyStatusMap[dateStr] = &pb.DailyStatus{
			Date:           dateStr,
			CanRecordStart: true,
			CanRecordEnd:   false,
			Phase:          pb.PeriodPhase_PHASE_UNKNOWN,
		}
	}
	
	// 寻找最近的完整记录用于周期计算
	var lastCompleteRecord *biz.MenstrualRecord
	var avgCycleLength int32 = defaultCycleLength  // 使用配置的默认周期
	var avgPeriodLength int32 = defaultPeriodLength // 使用配置的默认经期长度
	
	// 优先找有结束日期的完整记录
	for _, r := range records {
		if r.EndDate != nil && *r.EndDate != "" {
			lastCompleteRecord = r
			if r.CycleLength != nil {
				avgCycleLength = *r.CycleLength
			}
			if r.PeriodLength != nil {
				avgPeriodLength = *r.PeriodLength
			}
			break
		}
	}
	
	// 如果没有完整记录，使用最新的记录（可能未结束）
	if lastCompleteRecord == nil && len(records) > 0 {
		lastCompleteRecord = records[0]
		if lastCompleteRecord.CycleLength != nil {
			avgCycleLength = *lastCompleteRecord.CycleLength
		}
		if lastCompleteRecord.PeriodLength != nil {
			avgPeriodLength = *lastCompleteRecord.PeriodLength
		}
	}
	
	// 处理每条记录
	var activeRecord *biz.MenstrualRecord
	for _, r := range records {
		// 解析开始日期（支持多种格式）
		startDate, err := time.Parse("2006-01-02", r.StartDate)
		if err != nil {
			// 尝试ISO 8601格式
			startDate, err = time.Parse(time.RFC3339, r.StartDate)
			if err != nil {
				// 如果还失败，跳过这条记录
				continue
			}
		}
		
		// 如果没有结束日期（nil或空字符串），这是活跃记录
		if r.EndDate == nil || *r.EndDate == "" {
			// 只保留第一个活跃记录（最新的）
			if activeRecord == nil {
				activeRecord = r
				// 标记开始日期当天不能再记录开始
				if status, exists := dailyStatusMap[r.StartDate]; exists {
					status.CanRecordStart = false
					status.ActiveRecordId = &r.ID
					status.Phase = pb.PeriodPhase_PHASE_MENSTRUATION
				}
				
			// 从开始日期到当前日期（今天或该月最后一天），都可以记录结束
			for d := startDate; !d.After(currentDay); d = d.AddDate(0, 0, 1) {
				dateStr := d.Format("2006-01-02")
				if status, exists := dailyStatusMap[dateStr]; exists {
					status.CanRecordEnd = true
					status.CanRecordStart = false
					status.ActiveRecordId = &r.ID
					status.Phase = pb.PeriodPhase_PHASE_MENSTRUATION
				}
			}
			}
		} else {
			// 有结束日期的完整记录
			endDate, err := time.Parse("2006-01-02", *r.EndDate)
			if err != nil {
				endDate, err = time.Parse(time.RFC3339, *r.EndDate)
				if err != nil {
					// 解析失败，跳过这条记录
					continue
				}
			}
			
			// 标记经期范围内的日期不能记录开始
			for d := startDate; !d.After(endDate); d = d.AddDate(0, 0, 1) {
				dateStr := d.Format("2006-01-02")
				if status, exists := dailyStatusMap[dateStr]; exists {
					status.CanRecordStart = false
					status.Phase = pb.PeriodPhase_PHASE_MENSTRUATION
				}
			}
		}
	}
	
	// 计算周期阶段（基于最后一个完整记录）
	if lastCompleteRecord != nil {
		// 解析最早的记录开始日期
		var earliestStartDate time.Time
		if len(records) > 0 {
			earliestRecord := records[len(records)-1] // records已经按时间倒序排列
			earliestStartDate, _ = time.Parse("2006-01-02", earliestRecord.StartDate)
			if earliestStartDate.IsZero() {
				earliestStartDate, _ = time.Parse(time.RFC3339, earliestRecord.StartDate)
			}
		}
		
		// 解析最后一个完整记录的开始日期（支持多种格式）
		startDate, err := time.Parse("2006-01-02", lastCompleteRecord.StartDate)
		if err != nil {
			// 尝试ISO 8601格式
			startDate, err = time.Parse(time.RFC3339, lastCompleteRecord.StartDate)
			if err != nil {
				// 解析失败，跳过周期计算
				goto skipCycleCalculation
			}
		}
		
		for dateStr, status := range dailyStatusMap {
			if status.Phase != pb.PeriodPhase_PHASE_MENSTRUATION {
				date, _ := time.Parse("2006-01-02", dateStr)
				
				// 如果日期在第一个记录之前，不预测phase，保持UNKNOWN
				if !earliestStartDate.IsZero() && date.Before(earliestStartDate) {
					status.Phase = pb.PeriodPhase_PHASE_UNKNOWN
					continue
				}
				
				daysSinceStart := int32(date.Sub(startDate).Hours() / 24)
				
				// 计算在周期中的位置
				cycleDay := daysSinceStart % avgCycleLength
				if cycleDay < 0 {
					cycleDay += avgCycleLength
				}
				
			// 根据周期天数判断阶段
			// 标准28天周期：排卵日在第14天（周期中点）
			ovulationDay := avgCycleLength - 14
			fertileStart := ovulationDay - fertileDaysBefore  // 使用配置的易孕期前置天数
			fertileEnd := ovulationDay + fertileDaysAfter     // 使用配置的易孕期后置天数
			
			if cycleDay < avgPeriodLength {
				// 经期
				status.Phase = pb.PeriodPhase_PHASE_MENSTRUATION
			} else if cycleDay >= fertileStart && cycleDay <= fertileEnd {
				// 易孕期（排卵前N天到排卵后M天，根据配置）
				if cycleDay == ovulationDay {
					status.Phase = pb.PeriodPhase_PHASE_OVULATION
				} else {
					status.Phase = pb.PeriodPhase_PHASE_FERTILE
				}
			} else if cycleDay < fertileStart {
				// 前安全期（经期结束到易孕期开始）
				status.Phase = pb.PeriodPhase_PHASE_FOLLICULAR_SAFE
			} else {
				// 后安全期（易孕期结束到下次月经前）
				status.Phase = pb.PeriodPhase_PHASE_LUTEAL_SAFE
			}
			}
		}
	}
	
skipCycleCalculation:
	// 如果有活跃记录（未结束的记录），更新后续日期的"可记录结束"状态
	if activeRecord != nil {
		// 解析开始日期（支持多种格式）
		startDate, err := time.Parse("2006-01-02", activeRecord.StartDate)
		if err != nil {
			startDate, err = time.Parse(time.RFC3339, activeRecord.StartDate)
			if err != nil {
				// 解析失败，使用当前日期
				startDate = currentDay
			}
		}
		for d := startDate.AddDate(0, 0, 1); !d.After(currentDay); d = d.AddDate(0, 0, 1) {
			dateStr := d.Format("2006-01-02")
			if status, exists := dailyStatusMap[dateStr]; exists {
				status.CanRecordEnd = true
			}
		}
	}
	
	// ========================================================================
	// 预测未来日期的经期状态
	// ========================================================================
	// 找到最后一次记录（作为预测的基准点）
	var lastRecordStartDate time.Time
	var hasLastRecord bool
	
	if len(records) > 0 {
		lastRecord := records[0] // records已按时间倒序排列，第一个就是最新的
		lastRecordStartDate, _ = time.Parse("2006-01-02", lastRecord.StartDate)
		if lastRecordStartDate.IsZero() {
			lastRecordStartDate, _ = time.Parse(time.RFC3339, lastRecord.StartDate)
		}
		if !lastRecordStartDate.IsZero() {
			hasLastRecord = true
		}
		
		// 如果有未结束的活跃记录，预测其结束时间
		if activeRecord != nil {
			activeStartDate, _ := time.Parse("2006-01-02", activeRecord.StartDate)
			if activeStartDate.IsZero() {
				activeStartDate, _ = time.Parse(time.RFC3339, activeRecord.StartDate)
			}
			if !activeStartDate.IsZero() {
				// 预测结束日期
				predictedEndDate := activeStartDate.AddDate(0, 0, int(avgPeriodLength)-1)
				
				// 从开始日期+1到预测结束日期，标记为经期（如果在当月范围内）
				for d := activeStartDate.AddDate(0, 0, 1); !d.After(predictedEndDate) && !d.After(lastDay); d = d.AddDate(0, 0, 1) {
					if d.After(currentDay) { // 只预测未来日期
						dateStr := d.Format("2006-01-02")
						if status, exists := dailyStatusMap[dateStr]; exists {
							status.Phase = pb.PeriodPhase_PHASE_MENSTRUATION
							status.CanRecordStart = false
							status.CanRecordEnd = true
						}
					}
				}
			}
		}
	}
	
	// 为未来日期预测经期阶段
	if hasLastRecord && len(records) > 0 {
		// 使用预测算法计算未来的周期
		for dateStr, status := range dailyStatusMap {
			// 只预测phase为UNKNOWN的未来日期
			if status.Phase == pb.PeriodPhase_PHASE_UNKNOWN {
				date, _ := time.Parse("2006-01-02", dateStr)
				
				// 只预测未来日期（或当月在今天之后的日期）
				if date.After(lastRecordStartDate) {
					// 计算距离最后一次经期开始的天数
					daysSinceLastPeriod := int32(date.Sub(lastRecordStartDate).Hours() / 24)
					
					// 计算在周期中的位置（模运算）
					cycleDay := daysSinceLastPeriod % avgCycleLength
					if cycleDay < 0 {
						cycleDay += avgCycleLength
					}
					
					// 根据周期位置判断阶段
					ovulationDay := avgCycleLength - 14
					fertileStart := ovulationDay - fertileDaysBefore  // 使用配置的易孕期前置天数
					fertileEnd := ovulationDay + fertileDaysAfter     // 使用配置的易孕期后置天数
					
					if cycleDay < avgPeriodLength {
						// 预测经期
						status.Phase = pb.PeriodPhase_PHASE_MENSTRUATION
						status.CanRecordStart = false
					} else if cycleDay >= fertileStart && cycleDay <= fertileEnd {
						// 预测易孕期/排卵日（根据配置）
						if cycleDay == ovulationDay {
							status.Phase = pb.PeriodPhase_PHASE_OVULATION
						} else {
							status.Phase = pb.PeriodPhase_PHASE_FERTILE
						}
					} else if cycleDay < fertileStart {
						// 前安全期（卵泡期）
						status.Phase = pb.PeriodPhase_PHASE_FOLLICULAR_SAFE
					} else {
						// 后安全期（黄体期）
						status.Phase = pb.PeriodPhase_PHASE_LUTEAL_SAFE
					}
				}
			}
		}
	}
	
	// 转换为数组并排序
	result := make([]*pb.DailyStatus, 0, len(dailyStatusMap))
	for d := firstDay; !d.After(lastDay); d = d.AddDate(0, 0, 1) {
		dateStr := d.Format("2006-01-02")
		if status, exists := dailyStatusMap[dateStr]; exists {
			result = append(result, status)
		}
	}

	return result
}

// GetMenstrualStatistics 获取经期统计数据
func (s *SyncService) GetMenstrualStatistics(ctx context.Context, req *pb.GetMenstrualStatisticsRequest) (*pb.GetMenstrualStatisticsReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	limit := int32(12) // 默认12条
	if req.Limit != nil && *req.Limit > 0 {
		limit = *req.Limit
	}

	// 获取统计数据
	data, avgPeriodLength, avgCycleLength, err := s.uc.GetStatistics(ctx, userID, limit)
	if err != nil {
		s.log.Errorf("get menstrual statistics error: %v", err)
		return nil, errors.InternalServer("GET_STATISTICS_FAILED", err.Error())
	}

	// 转换为 proto 格式
	pbData := make([]*pb.MenstrualStatisticsData, 0, len(data))
	for _, item := range data {
		pbData = append(pbData, &pb.MenstrualStatisticsData{
			Date:         item.Date,
			PeriodLength: item.PeriodLength,
			CycleLength:  item.CycleLength,
		})
	}

	return &pb.GetMenstrualStatisticsReply{
		Data:             pbData,
		AvgPeriodLength:  avgPeriodLength,
		AvgCycleLength:   avgCycleLength,
		TotalRecords:     int32(len(data)),
	}, nil
}

// GetUserProfile 获取用户信息
func (s *SyncService) GetUserProfile(ctx context.Context, req *emptypb.Empty) (*pb.GetUserProfileReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	// 获取用户信息
	profile, err := s.userProfileUc.GetProfile(ctx, userID)
	if err != nil {
		s.log.Errorf("get user profile error: %v", err)
		return nil, errors.InternalServer("GET_PROFILE_FAILED", err.Error())
	}

	// 计算BMI
	bmi := profile.CalculateBMI()
	bmiCategory := profile.GetBMICategory()

	pbProfile := &pb.UserProfile{
		UserId:      profile.UserID,
		Age:         profile.Age,
		Height:      profile.Height,
		Weight:      profile.Weight,
		Bmi:         bmi,
		BmiCategory: &bmiCategory,
		CreatedAt:   profile.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		UpdatedAt:   profile.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}

	return &pb.GetUserProfileReply{
		Profile: pbProfile,
	}, nil
}

// UpdateUserProfile 更新用户信息
func (s *SyncService) UpdateUserProfile(ctx context.Context, req *pb.UpdateUserProfileRequest) (*pb.UpdateUserProfileReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "用户未登录")
	}

	// 更新用户信息
	profile, err := s.userProfileUc.UpdateProfile(ctx, userID, req.Age, req.Height, req.Weight)
	if err != nil {
		s.log.Errorf("update user profile error: %v", err)
		return nil, errors.InternalServer("UPDATE_PROFILE_FAILED", err.Error())
	}

	// 计算BMI
	bmi := profile.CalculateBMI()
	bmiCategory := profile.GetBMICategory()

	pbProfile := &pb.UserProfile{
		UserId:      profile.UserID,
		Age:         profile.Age,
		Height:      profile.Height,
		Weight:      profile.Weight,
		Bmi:         bmi,
		BmiCategory: &bmiCategory,
		CreatedAt:   profile.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		UpdatedAt:   profile.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}

	return &pb.UpdateUserProfileReply{
		Profile: pbProfile,
		Message: "更新成功",
	}, nil
}