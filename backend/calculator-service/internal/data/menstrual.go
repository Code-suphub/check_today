package data

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"time"

	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/log"
	"gorm.io/gorm"
)

// MenstrualRecord 月经记录模型
type MenstrualRecord struct {
	ID            int64          `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID        int64          `gorm:"index:idx_user_date;not null" json:"user_id"`
	RecordID      string         `gorm:"type:varchar(64);uniqueIndex;not null" json:"record_id"`
	RecordType    int            `gorm:"type:smallint;not null;default:1" json:"record_type"` // 1-实际记录 2-预测记录
	StartDate     string         `gorm:"type:date;index:idx_user_date;not null" json:"start_date"`
	EndDate       *string        `gorm:"type:date" json:"end_date"`
	PeriodLength  *int32         `gorm:"type:int" json:"period_length"`
	CycleLength   *int32         `gorm:"type:int" json:"cycle_length"`
	Symptoms      *string        `gorm:"-" json:"symptoms"` // 忽略此字段，数据库表中不存在
	Notes         *string        `gorm:"column:note;type:text" json:"notes"` // 映射到note列
	Deleted       int            `gorm:"type:smallint;not null;default:0" json:"deleted"` // 0-未删除 1-已删除
	ShareGroupID  *int64         `gorm:"-" json:"share_group_id"` // 忽略此字段，数据库表中不存在
	CreatedAt     time.Time      `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt     time.Time      `gorm:"autoUpdateTime" json:"updated_at"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}

// TableName 表名
func (MenstrualRecord) TableName() string {
	return "menstrual_records"
}

// ShareGroup 共享组模型
type ShareGroup struct {
	ID         int64          `gorm:"primaryKey;autoIncrement" json:"id"`
	GroupType  string         `gorm:"type:varchar(50);not null" json:"group_type"`
	OwnerID    int64          `gorm:"index;not null" json:"owner_id"`
	InviteCode string         `gorm:"type:varchar(20);uniqueIndex;not null" json:"invite_code"`
	CreatedAt  time.Time      `gorm:"autoCreateTime" json:"created_at"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
}

// TableName 表名
func (ShareGroup) TableName() string {
	return "share_groups"
}

// ShareGroupMember 共享组成员模型
type ShareGroupMember struct {
	ID        int64          `gorm:"primaryKey;autoIncrement" json:"id"`
	GroupID   int64          `gorm:"index:idx_group_user;not null" json:"group_id"`
	UserID    int64          `gorm:"index:idx_group_user;not null" json:"user_id"`
	Role      string         `gorm:"type:varchar(20);not null;default:'member'" json:"role"`
	JoinedAt  time.Time      `gorm:"autoCreateTime" json:"joined_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

// TableName 表名
func (ShareGroupMember) TableName() string {
	return "share_group_members"
}

// PredictionHistory 预测历史模型
type PredictionHistory struct {
	ID              int64      `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID          int64      `gorm:"index;not null" json:"user_id"`
	PredictionType  string     `gorm:"column:prediction_type;type:varchar(32);not null" json:"prediction_type"`
	PredictionDate  string     `gorm:"column:prediction_date;type:date;not null" json:"prediction_date"`
	PredictedDate   *string    `gorm:"column:predicted_date;type:date" json:"predicted_date"`
	ActualDate      *string    `gorm:"column:actual_date;type:date" json:"actual_date"`
	Accuracy        *int32     `gorm:"column:accuracy;type:int" json:"accuracy"`
	CycleLength     int32      `gorm:"column:cycle_length;type:int" json:"cycle_length"`
	PeriodLength    int32      `gorm:"column:period_length;type:int" json:"period_length"`
	Age             int32      `gorm:"column:age;type:int" json:"age"`
	CreatedAt       time.Time  `gorm:"column:created_at;autoCreateTime" json:"created_at"`
	// DeletedAt字段不存在于数据库表中，已移除
}

// TableName 表名
func (PredictionHistory) TableName() string {
	return "prediction_history"
}

// menstrualRecordRepo 月经记录仓库
type menstrualRecordRepo struct {
	data *Data
	log  *log.Helper
}

// NewMenstrualRecordRepo 创建月经记录仓库
func NewMenstrualRecordRepo(data *Data, logger log.Logger) biz.MenstrualRecordRepo {
	return &menstrualRecordRepo{
		data: data,
		log:  log.NewHelper(log.With(logger, "module", "data/menstrual")),
	}
}

// SaveBatch 批量保存月经记录（新建或更新）
func (r *menstrualRecordRepo) SaveBatch(ctx context.Context, userID int64, records []*biz.MenstrualRecord) ([]*biz.MenstrualRecord, error) {
	var result []*biz.MenstrualRecord

	for _, record := range records {
		var saved *biz.MenstrualRecord
		var err error

		if record.ID > 0 {
			// 更新已有记录
			saved, err = r.Update(ctx, userID, record)
		} else {
			// 创建新记录
			saved, err = r.Create(ctx, userID, record)
		}

		if err != nil {
			r.log.Errorf("save record error: %v", err)
			return nil, err
		}
		result = append(result, saved)
	}

	return result, nil
}

// Create 创建月经记录
func (r *menstrualRecordRepo) Create(ctx context.Context, userID int64, record *biz.MenstrualRecord) (*biz.MenstrualRecord, error) {
	po := &MenstrualRecord{
		UserID:       userID,
		RecordID:     generateRecordID(), // 生成唯一的记录ID
		RecordType:   1,                  // 1-实际记录
		StartDate:    record.StartDate,
		EndDate:      record.EndDate,
		PeriodLength: record.PeriodLength,
		CycleLength:  record.CycleLength,
		// Symptoms和ShareGroupID被忽略，因为数据库表中不存在
		Notes:        record.Notes,
		Deleted:      0, // 0-未删除
	}

	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		r.log.Errorf("create menstrual record error: %v", err)
		return nil, err
	}

	return r.toDomain(po), nil
}

// Update 更新月经记录
func (r *menstrualRecordRepo) Update(ctx context.Context, userID int64, record *biz.MenstrualRecord) (*biz.MenstrualRecord, error) {
	var po MenstrualRecord
	if err := r.data.DB(ctx).Where("id = ? AND user_id = ?", record.ID, userID).First(&po).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrRecordNotFound
		}
		return nil, err
	}

	// 更新字段
	updates := map[string]interface{}{
		"start_date": record.StartDate,
	}
	if record.EndDate != nil {
		updates["end_date"] = *record.EndDate
	}
	if record.PeriodLength != nil {
		updates["period_length"] = *record.PeriodLength
	}
	if record.CycleLength != nil {
		updates["cycle_length"] = *record.CycleLength
	}
	// Symptoms字段被忽略，不更新
	if record.Notes != nil {
		updates["note"] = *record.Notes // 映射到note列
	}

	if err := r.data.DB(ctx).Model(&po).Updates(updates).Error; err != nil {
		r.log.Errorf("update menstrual record error: %v", err)
		return nil, err
	}

	return r.toDomain(&po), nil
}

// Delete 删除月经记录（软删除）
func (r *menstrualRecordRepo) Delete(ctx context.Context, userID int64, recordID int64) error {
	result := r.data.DB(ctx).Where("id = ? AND user_id = ?", recordID, userID).Delete(&MenstrualRecord{})
	if result.Error != nil {
		r.log.Errorf("delete menstrual record error: %v", result.Error)
		return result.Error
	}
	if result.RowsAffected == 0 {
		return biz.ErrRecordNotFound
	}
	return nil
}

// GetByUserID 获取用户的月经记录
func (r *menstrualRecordRepo) GetByUserID(ctx context.Context, userID int64, startDate, endDate *string, limit int32) ([]*biz.MenstrualRecord, int64, error) {
	var records []MenstrualRecord
	query := r.data.DB(ctx).Where("user_id = ?", userID)

	if startDate != nil {
		query = query.Where("start_date >= ?", *startDate)
	}
	if endDate != nil {
		query = query.Where("start_date <= ?", *endDate)
	}

	// 获取总数
	var total int64
	if err := query.Model(&MenstrualRecord{}).Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// 分页查询
	query = query.Order("start_date DESC")
	if limit > 0 {
		query = query.Limit(int(limit))
	}

	if err := query.Find(&records).Error; err != nil {
		r.log.Errorf("get menstrual records error: %v", err)
		return nil, 0, err
	}

	return r.toDomainList(records), total, nil
}

// GetByShareGroupID 获取共享组的月经记录
func (r *menstrualRecordRepo) GetByShareGroupID(ctx context.Context, groupID int64, startDate, endDate *string) ([]*biz.MenstrualRecord, int64, error) {
	var records []MenstrualRecord
	query := r.data.DB(ctx).Where("share_group_id = ?", groupID)

	if startDate != nil {
		query = query.Where("start_date >= ?", *startDate)
	}
	if endDate != nil {
		query = query.Where("start_date <= ?", *endDate)
	}

	// 获取总数
	var total int64
	if err := query.Model(&MenstrualRecord{}).Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// 查询
	if err := query.Order("start_date DESC").Find(&records).Error; err != nil {
		r.log.Errorf("get shared menstrual records error: %v", err)
		return nil, 0, err
	}

	return r.toDomainList(records), total, nil
}

// CreateShareGroup 创建共享组
func (r *menstrualRecordRepo) CreateShareGroup(ctx context.Context, ownerID int64, groupType string) (*biz.ShareGroup, error) {
	inviteCode := generateInviteCode()

	po := &ShareGroup{
		GroupType:  groupType,
		OwnerID:    ownerID,
		InviteCode: inviteCode,
	}

	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		r.log.Errorf("create share group error: %v", err)
		return nil, err
	}

	// 自动添加创建者为成员
	member := &ShareGroupMember{
		GroupID:  po.ID,
		UserID:   ownerID,
		Role:     "owner",
		JoinedAt: time.Now(),
	}
	if err := r.data.DB(ctx).Create(member).Error; err != nil {
		r.log.Errorf("add owner to share group error: %v", err)
		return nil, err
	}

	return r.toShareGroupDomain(po), nil
}

// GetShareGroupByInviteCode 通过邀请码获取共享组
func (r *menstrualRecordRepo) GetShareGroupByInviteCode(ctx context.Context, inviteCode string) (*biz.ShareGroup, error) {
	var po ShareGroup
	if err := r.data.DB(ctx).Where("invite_code = ?", inviteCode).First(&po).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrShareGroupNotFound
		}
		return nil, err
	}
	return r.toShareGroupDomain(&po), nil
}

// AddMemberToShareGroup 添加成员到共享组
func (r *menstrualRecordRepo) AddMemberToShareGroup(ctx context.Context, groupID, userID int64) error {
	// 检查是否已经是成员
	var count int64
	if err := r.data.DB(ctx).Model(&ShareGroupMember{}).Where("group_id = ? AND user_id = ?", groupID, userID).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return biz.ErrAlreadyMember
	}

	member := &ShareGroupMember{
		GroupID:  groupID,
		UserID:   userID,
		Role:     "member",
		JoinedAt: time.Now(),
	}

	if err := r.data.DB(ctx).Create(member).Error; err != nil {
		r.log.Errorf("add member to share group error: %v", err)
		return err
	}

	return nil
}

// RemoveMemberFromShareGroup 从共享组移除成员
func (r *menstrualRecordRepo) RemoveMemberFromShareGroup(ctx context.Context, groupID, userID int64) error {
	result := r.data.DB(ctx).Where("group_id = ? AND user_id = ?", groupID, userID).Delete(&ShareGroupMember{})
	if result.Error != nil {
		r.log.Errorf("remove member from share group error: %v", result.Error)
		return result.Error
	}
	if result.RowsAffected == 0 {
		return biz.ErrNotMember
	}
	return nil
}

// GetShareGroupMembers 获取共享组成员
func (r *menstrualRecordRepo) GetShareGroupMembers(ctx context.Context, groupID int64) ([]*biz.ShareGroupMember, error) {
	var members []ShareGroupMember
	if err := r.data.DB(ctx).Where("group_id = ?", groupID).Find(&members).Error; err != nil {
		r.log.Errorf("get share group members error: %v", err)
		return nil, err
	}

	// 获取用户信息
	var result []*biz.ShareGroupMember
	for _, member := range members {
		var user User
		if err := r.data.DB(ctx).Where("id = ?", member.UserID).First(&user).Error; err != nil {
			r.log.Warnf("get user info error: %v", err)
			continue
		}

		result = append(result, &biz.ShareGroupMember{
			ID:        member.ID,
			GroupID:   member.GroupID,
			UserID:    member.UserID,
			Role:      member.Role,
			Nickname:  user.Nickname,
			AvatarURL: user.AvatarURL,
			JoinedAt:  member.JoinedAt,
		})
	}

	return result, nil
}

// IsMember 检查用户是否是共享组成员
func (r *menstrualRecordRepo) IsMember(ctx context.Context, groupID, userID int64) (bool, error) {
	var count int64
	if err := r.data.DB(ctx).Model(&ShareGroupMember{}).Where("group_id = ? AND user_id = ?", groupID, userID).Count(&count).Error; err != nil {
		return false, err
	}
	return count > 0, nil
}

// toDomain 转换为领域模型
func (r *menstrualRecordRepo) toDomain(po *MenstrualRecord) *biz.MenstrualRecord {
	return &biz.MenstrualRecord{
		ID:           po.ID,
		UserID:       po.UserID,
		StartDate:    po.StartDate,
		EndDate:      po.EndDate,
		PeriodLength: po.PeriodLength,
		CycleLength:  po.CycleLength,
		// Symptoms和ShareGroupID被忽略，因为数据库表中不存在
		Notes:        po.Notes,
		CreatedAt:    po.CreatedAt,
		UpdatedAt:    po.UpdatedAt,
	}
}

// toDomainList 批量转换为领域模型
func (r *menstrualRecordRepo) toDomainList(pos []MenstrualRecord) []*biz.MenstrualRecord {
	result := make([]*biz.MenstrualRecord, 0, len(pos))
	for i := range pos {
		result = append(result, r.toDomain(&pos[i]))
	}
	return result
}

// toShareGroupDomain 转换为共享组领域模型
func (r *menstrualRecordRepo) toShareGroupDomain(po *ShareGroup) *biz.ShareGroup {
	return &biz.ShareGroup{
		ID:         po.ID,
		GroupType:  po.GroupType,
		OwnerID:    po.OwnerID,
		InviteCode: po.InviteCode,
		CreatedAt:  po.CreatedAt,
	}
}

// generateInviteCode 生成邀请码（6位随机字符）
func generateInviteCode() string {
	b := make([]byte, 3)
	rand.Read(b)
	return hex.EncodeToString(b)
}

// generateRecordID 生成唯一的记录ID（时间戳+随机数）
func generateRecordID() string {
	timestamp := time.Now().UnixNano()
	b := make([]byte, 4)
	rand.Read(b)
	return fmt.Sprintf("%d_%s", timestamp, hex.EncodeToString(b))
}

// SavePredictionHistory 保存预测历史
func (r *menstrualRecordRepo) SavePredictionHistory(ctx context.Context, prediction *biz.PredictionHistory) error {
	// 将time.Time转为字符串
	var predictionDate, predictedDate, actualDate *string
	if !prediction.PredictionDate.IsZero() {
		str := prediction.PredictionDate.Format("2006-01-02")
		predictionDate = &str
	}
	if !prediction.PredictedDate.IsZero() {
		str := prediction.PredictedDate.Format("2006-01-02")
		predictedDate = &str
	}
	if prediction.ActualDate != nil && !prediction.ActualDate.IsZero() {
		str := prediction.ActualDate.Format("2006-01-02")
		actualDate = &str
	}

	po := &PredictionHistory{
		UserID:         prediction.UserID,
		PredictionType: prediction.PredictionType,
		PredictionDate: *predictionDate,
		PredictedDate:  predictedDate,
		ActualDate:     actualDate,
		Accuracy:       prediction.AccuracyDays,
		CycleLength:    prediction.CycleLength,
		PeriodLength:   prediction.PeriodLength,
		Age:            prediction.Age,
	}

	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		r.log.Errorf("save prediction history error: %v", err)
		return err
	}

	prediction.ID = po.ID
	prediction.CreatedAt = po.CreatedAt

	return nil
}

// GetPredictionHistory 获取预测历史
func (r *menstrualRecordRepo) GetPredictionHistory(ctx context.Context, userID int64, predictionType *string, limit int32) ([]*biz.PredictionHistory, error) {
	var predictions []PredictionHistory
	query := r.data.DB(ctx).Where("user_id = ?", userID)

	if predictionType != nil {
		query = query.Where("prediction_type = ?", *predictionType)
	}

	if limit > 0 {
		query = query.Limit(int(limit))
	} else {
		query = query.Limit(100) // 默认限制100条
	}

	if err := query.Order("created_at DESC").Find(&predictions).Error; err != nil {
		r.log.Errorf("get prediction history error: %v", err)
		return nil, err
	}

	return r.toPredictionDomainList(predictions), nil
}

// GetPredictionByID 通过 ID 获取预测记录
func (r *menstrualRecordRepo) GetPredictionByID(ctx context.Context, predictionID int64) (*biz.PredictionHistory, error) {
	var po PredictionHistory
	if err := r.data.DB(ctx).Where("id = ?", predictionID).First(&po).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrRecordNotFound
		}
		return nil, err
	}

	return r.toPredictionDomain(&po), nil
}

// UpdatePredictionHistory 更新预测历史
func (r *menstrualRecordRepo) UpdatePredictionHistory(ctx context.Context, prediction *biz.PredictionHistory) error {
	var po PredictionHistory
	if err := r.data.DB(ctx).Where("id = ?", prediction.ID).First(&po).Error; err != nil {
		return err
	}

	// 更新字段
	updates := map[string]interface{}{}
	if prediction.ActualDate != nil {
		str := prediction.ActualDate.Format("2006-01-02")
		updates["actual_date"] = str
	}
	if prediction.AccuracyDays != nil {
		updates["accuracy"] = *prediction.AccuracyDays
	}

	if err := r.data.DB(ctx).Model(&po).Updates(updates).Error; err != nil {
		r.log.Errorf("update prediction history error: %v", err)
		return err
	}

	return nil
}

// toPredictionDomain 转换为预测历史领域模型
func (r *menstrualRecordRepo) toPredictionDomain(po *PredictionHistory) *biz.PredictionHistory {
	// 将字符串日期转为time.Time
	predictionDate, _ := time.Parse("2006-01-02", po.PredictionDate)
	var predictedDate time.Time
	var actualDate *time.Time
	if po.PredictedDate != nil {
		if t, err := time.Parse("2006-01-02", *po.PredictedDate); err == nil {
			predictedDate = t
		}
	}
	if po.ActualDate != nil {
		if t, err := time.Parse("2006-01-02", *po.ActualDate); err == nil {
			actualDate = &t
		}
	}
	
	return &biz.PredictionHistory{
		ID:             po.ID,
		UserID:         po.UserID,
		PredictionType: po.PredictionType,
		PredictionDate: predictionDate,
		PredictedDate:  predictedDate,
		ActualDate:     actualDate,
		AccuracyDays:   po.Accuracy,
		CycleLength:    po.CycleLength,
		PeriodLength:   po.PeriodLength,
		Age:            po.Age,
		CreatedAt:      po.CreatedAt,
	}
}

// toPredictionDomainList 批量转换为预测历史领域模型
func (r *menstrualRecordRepo) toPredictionDomainList(pos []PredictionHistory) []*biz.PredictionHistory {
	result := make([]*biz.PredictionHistory, 0, len(pos))
	for i := range pos {
		result = append(result, r.toPredictionDomain(&pos[i]))
	}
	return result
}