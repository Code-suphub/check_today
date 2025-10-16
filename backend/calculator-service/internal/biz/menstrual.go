package biz

import (
	"context"
	"errors"
	"time"

	"github.com/go-kratos/kratos/v2/log"
)

// 错误定义
var (
	ErrRecordNotFound      = errors.New("menstrual record not found")
	ErrShareGroupNotFound  = errors.New("share group not found")
	ErrAlreadyMember       = errors.New("already a member of the share group")
	ErrNotMember           = errors.New("not a member of the share group")
	ErrInvalidDateRange    = errors.New("invalid date range")
	ErrInvalidGroupType    = errors.New("invalid group type")
)

// MenstrualRecord 月经记录领域模型
type MenstrualRecord struct {
	ID           int64
	UserID       int64
	StartDate    string
	EndDate      *string
	PeriodLength *int32
	CycleLength  *int32
	Symptoms     *string
	Notes        *string
	ShareGroupID *int64
	CreatedAt    time.Time
	UpdatedAt    time.Time
}

// ShareGroup 共享组领域模型
type ShareGroup struct {
	ID          int64
	GroupType   string
	OwnerID     int64
	InviteCode  string
	CreatedAt   time.Time
	MemberCount int32
}

// ShareGroupMember 共享组成员领域模型
type ShareGroupMember struct {
	ID        int64
	GroupID   int64
	UserID    int64
	Role      string
	Nickname  string
	AvatarURL string
	JoinedAt  time.Time
}

// PredictionHistory 预测历史记录
type PredictionHistory struct {
	ID             int64
	UserID         int64
	PredictionType string // "next_period" 或 "ovulation"
	PredictionDate time.Time
	PredictedDate  time.Time
	ActualDate     *time.Time
	AccuracyDays   *int32
	CycleLength    int32
	PeriodLength   int32
	Age            int32
	CreatedAt      time.Time
}

// OvulationPrediction 排卵期预测结果
type OvulationPrediction struct {
	OvulationDate      time.Time
	FertileWindowStart time.Time
	FertileWindowEnd   time.Time
	ConfidenceLevel    int
	Notes              string
}

// MenstrualRecordRepo 月经记录仓库接口
type MenstrualRecordRepo interface {
	// 月经记录管理
	SaveBatch(ctx context.Context, userID int64, records []*MenstrualRecord) ([]*MenstrualRecord, error)
	Create(ctx context.Context, userID int64, record *MenstrualRecord) (*MenstrualRecord, error)
	Update(ctx context.Context, userID int64, record *MenstrualRecord) (*MenstrualRecord, error)
	Delete(ctx context.Context, userID int64, recordID int64) error
	GetByUserID(ctx context.Context, userID int64, startDate, endDate *string, limit int32) ([]*MenstrualRecord, int64, error)
	GetByShareGroupID(ctx context.Context, groupID int64, startDate, endDate *string) ([]*MenstrualRecord, int64, error)

	// 共享组管理
	CreateShareGroup(ctx context.Context, ownerID int64, groupType string) (*ShareGroup, error)
	GetShareGroupByInviteCode(ctx context.Context, inviteCode string) (*ShareGroup, error)
	AddMemberToShareGroup(ctx context.Context, groupID, userID int64) error
	RemoveMemberFromShareGroup(ctx context.Context, groupID, userID int64) error
	GetShareGroupMembers(ctx context.Context, groupID int64) ([]*ShareGroupMember, error)
	IsMember(ctx context.Context, groupID, userID int64) (bool, error)

	// 预测历史管理
	SavePredictionHistory(ctx context.Context, prediction *PredictionHistory) error
	GetPredictionHistory(ctx context.Context, userID int64, predictionType *string, limit int32) ([]*PredictionHistory, error)
	GetPredictionByID(ctx context.Context, predictionID int64) (*PredictionHistory, error)
	UpdatePredictionHistory(ctx context.Context, prediction *PredictionHistory) error
}

// MenstrualUsecase 月经记录用例
type MenstrualUsecase struct {
	repo MenstrualRecordRepo
	log  *log.Helper
}

// NewMenstrualUsecase 创建月经记录用例
func NewMenstrualUsecase(repo MenstrualRecordRepo, logger log.Logger) *MenstrualUsecase {
	return &MenstrualUsecase{
		repo: repo,
		log:  log.NewHelper(log.With(logger, "module", "biz/menstrual")),
	}
}

// UploadRecords 上传月经记录（批量新建或更新）
func (uc *MenstrualUsecase) UploadRecords(ctx context.Context, userID int64, records []*MenstrualRecord) ([]*MenstrualRecord, int32, int32, error) {
	if len(records) == 0 {
		return nil, 0, 0, nil
	}

	// 验证记录
	for _, record := range records {
		if err := uc.validateRecord(record); err != nil {
			return nil, 0, 0, err
		}
	}

	// 统计新建和更新数量
	var createdCount, updatedCount int32
	for _, record := range records {
		if record.ID > 0 {
			updatedCount++
		} else {
			createdCount++
		}
	}

	// 批量保存
	saved, err := uc.repo.SaveBatch(ctx, userID, records)
	if err != nil {
		uc.log.Errorf("upload records error: %v", err)
		return nil, 0, 0, err
	}

	return saved, createdCount, updatedCount, nil
}

// GetRecords 获取月经记录
func (uc *MenstrualUsecase) GetRecords(ctx context.Context, userID int64, startDate, endDate *string, limit int32) ([]*MenstrualRecord, int64, error) {
	// 验证日期范围
	if startDate != nil && endDate != nil {
		if *startDate > *endDate {
			return nil, 0, ErrInvalidDateRange
		}
	}

	return uc.repo.GetByUserID(ctx, userID, startDate, endDate, limit)
}

// DeleteRecord 删除月经记录
func (uc *MenstrualUsecase) DeleteRecord(ctx context.Context, userID int64, recordID int64) error {
	return uc.repo.Delete(ctx, userID, recordID)
}

// CreateShareGroup 创建共享组
func (uc *MenstrualUsecase) CreateShareGroup(ctx context.Context, userID int64, groupType string) (*ShareGroup, error) {
	// 验证组类型
	if groupType != "menstrual_cycle" {
		return nil, ErrInvalidGroupType
	}

	group, err := uc.repo.CreateShareGroup(ctx, userID, groupType)
	if err != nil {
		uc.log.Errorf("create share group error: %v", err)
		return nil, err
	}

	// 设置成员数量为 1（创建者）
	group.MemberCount = 1

	return group, nil
}

// JoinShareGroup 加入共享组
func (uc *MenstrualUsecase) JoinShareGroup(ctx context.Context, userID int64, inviteCode string) (*ShareGroup, error) {
	// 获取共享组
	group, err := uc.repo.GetShareGroupByInviteCode(ctx, inviteCode)
	if err != nil {
		uc.log.Errorf("get share group error: %v", err)
		return nil, err
	}

	// 检查是否已经是成员
	isMember, err := uc.repo.IsMember(ctx, group.ID, userID)
	if err != nil {
		return nil, err
	}
	if isMember {
		return nil, ErrAlreadyMember
	}

	// 添加成员
	if err := uc.repo.AddMemberToShareGroup(ctx, group.ID, userID); err != nil {
		uc.log.Errorf("add member error: %v", err)
		return nil, err
	}

	// 获取成员数量
	members, err := uc.repo.GetShareGroupMembers(ctx, group.ID)
	if err == nil {
		group.MemberCount = int32(len(members))
	}

	return group, nil
}

// LeaveShareGroup 离开共享组
func (uc *MenstrualUsecase) LeaveShareGroup(ctx context.Context, userID int64, groupID int64) error {
	return uc.repo.RemoveMemberFromShareGroup(ctx, groupID, userID)
}

// GetShareGroupMembers 获取共享组成员
func (uc *MenstrualUsecase) GetShareGroupMembers(ctx context.Context, userID int64, groupID int64) ([]*ShareGroupMember, error) {
	// 验证是否是成员
	isMember, err := uc.repo.IsMember(ctx, groupID, userID)
	if err != nil {
		return nil, err
	}
	if !isMember {
		return nil, ErrNotMember
	}

	return uc.repo.GetShareGroupMembers(ctx, groupID)
}

// GetSharedRecords 获取共享的月经记录
func (uc *MenstrualUsecase) GetSharedRecords(ctx context.Context, userID int64, groupID int64, startDate, endDate *string) ([]*MenstrualRecord, int64, error) {
	// 验证是否是成员
	isMember, err := uc.repo.IsMember(ctx, groupID, userID)
	if err != nil {
		return nil, 0, err
	}
	if !isMember {
		return nil, 0, ErrNotMember
	}

	// 验证日期范围
	if startDate != nil && endDate != nil {
		if *startDate > *endDate {
			return nil, 0, ErrInvalidDateRange
		}
	}

	return uc.repo.GetByShareGroupID(ctx, groupID, startDate, endDate)
}

// validateRecord 验证月经记录
func (uc *MenstrualUsecase) validateRecord(record *MenstrualRecord) error {
	if record.StartDate == "" {
		return errors.New("start_date is required")
	}

	// 验证日期范围
	if record.EndDate != nil && record.StartDate > *record.EndDate {
		return ErrInvalidDateRange
	}

	// 验证经期长度
	if record.PeriodLength != nil && *record.PeriodLength <= 0 {
		return errors.New("period_length must be positive")
	}

	// 验证周期长度
	if record.CycleLength != nil && *record.CycleLength <= 0 {
		return errors.New("cycle_length must be positive")
	}

	return nil
}

// MenstrualStatisticsData 经期统计数据点
type MenstrualStatisticsData struct {
	Date         string
	PeriodLength int32
	CycleLength  int32
}

// GetStatistics 获取经期统计数据
func (uc *MenstrualUsecase) GetStatistics(ctx context.Context, userID int64, limit int32) ([]MenstrualStatisticsData, float32, float32, error) {
	if limit <= 0 {
		limit = 12 // 默认返回最近12条记录
	}

	// 获取记录（按时间倒序）
	records, _, err := uc.repo.GetByUserID(ctx, userID, nil, nil, limit)
	if err != nil {
		return nil, 0, 0, err
	}

	if len(records) == 0 {
		return []MenstrualStatisticsData{}, 0, 0, nil
	}

	// 构建统计数据
	var data []MenstrualStatisticsData
	var totalPeriodLength float32
	var totalCycleLength float32
	var periodCount int32
	var cycleCount int32

	// 逆序遍历，让最早的记录在前面
	for i := len(records) - 1; i >= 0; i-- {
		record := records[i]
		
		// 只统计有效的完整记录
		if record.PeriodLength != nil && *record.PeriodLength > 0 {
			item := MenstrualStatisticsData{
				Date:         record.StartDate,
				PeriodLength: *record.PeriodLength,
			}
			
			if record.CycleLength != nil && *record.CycleLength > 0 {
				item.CycleLength = *record.CycleLength
				totalCycleLength += float32(*record.CycleLength)
				cycleCount++
			}
			
			data = append(data, item)
			totalPeriodLength += float32(*record.PeriodLength)
			periodCount++
		}
	}

	// 计算平均值
	var avgPeriodLength float32
	var avgCycleLength float32
	
	if periodCount > 0 {
		avgPeriodLength = totalPeriodLength / float32(periodCount)
	}
	
	if cycleCount > 0 {
		avgCycleLength = totalCycleLength / float32(cycleCount)
	}

	return data, avgPeriodLength, avgCycleLength, nil
}