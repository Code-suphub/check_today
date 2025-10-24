package data

import (
	"context"
	"encoding/json"
	"fmt"

	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/log"
	"gorm.io/gorm"
)

type mortgageRepo struct {
	data *Data
	log  *log.Helper
}

// NewMortgageRepo 创建房贷仓库
func NewMortgageRepo(data *Data, logger log.Logger) biz.MortgageRepo {
	return &mortgageRepo{
		data: data,
		log:  log.NewHelper(logger),
	}
}

// GetMortgageConfig 获取城市房贷配置
func (r *mortgageRepo) GetMortgageConfig(ctx context.Context, cityCode string) (*biz.MortgageConfig, error) {
	calculator := fmt.Sprintf("mortgage_config_%s", cityCode)
	
	var config Config
	err := r.data.DB(ctx).
		Where("category = ? AND calculator = ?", "mortgage_calculation", calculator).
		Where("delete_at IS NULL").
		First(&config).Error
	
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, fmt.Errorf("城市 %s 的房贷配置不存在", cityCode)
		}
		return nil, err
	}
	
	// 解析JSON数据
	var mortgageConfig biz.MortgageConfig
	if err := json.Unmarshal([]byte(config.ConfigData), &mortgageConfig); err != nil {
		return nil, fmt.Errorf("解析配置数据失败: %w", err)
	}
	
	mortgageConfig.ID = config.ID
	
	return &mortgageConfig, nil
}

// ListMortgageConfigs 获取所有城市房贷配置
func (r *mortgageRepo) ListMortgageConfigs(ctx context.Context, page, pageSize int32) ([]*biz.MortgageConfig, int64, error) {
	var configs []Config
	var total int64
	
	db := r.data.DB(ctx).Model(&Config{}).
		Where("category = ?", "mortgage_calculation").
		Where("delete_at IS NULL")
	
	// 获取总数
	if err := db.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	
	// 分页查询
	offset := (page - 1) * pageSize
	if err := db.Offset(int(offset)).Limit(int(pageSize)).
		Order("id ASC").
		Find(&configs).Error; err != nil {
		return nil, 0, err
	}
	
	// 转换为业务对象
	result := make([]*biz.MortgageConfig, 0, len(configs))
	for _, config := range configs {
		var mortgageConfig biz.MortgageConfig
		if err := json.Unmarshal([]byte(config.ConfigData), &mortgageConfig); err != nil {
			r.log.Warnf("解析配置 %d 失败: %v", config.ID, err)
			continue
		}
		mortgageConfig.ID = config.ID
		result = append(result, &mortgageConfig)
	}
	
	return result, total, nil
}

// CreateMortgageConfig 创建城市房贷配置
func (r *mortgageRepo) CreateMortgageConfig(ctx context.Context, config *biz.MortgageConfig) (*biz.MortgageConfig, error) {
	// 序列化为JSON
	configData, err := json.Marshal(config)
	if err != nil {
		return nil, fmt.Errorf("序列化配置数据失败: %w", err)
	}
	
	calculator := fmt.Sprintf("mortgage_config_%s", config.CityCode)
	
	// 检查是否已存在
	var existingConfig Config
	err = r.data.DB(ctx).
		Where("category = ? AND calculator = ?", "mortgage_calculation", calculator).
		Where("delete_at IS NULL").
		First(&existingConfig).Error
	
	if err == nil {
		return nil, fmt.Errorf("城市 %s 的配置已存在", config.CityCode)
	}
	if err != gorm.ErrRecordNotFound {
		return nil, err
	}
	
	// 创建新配置
	newConfig := Config{
		Category:   "mortgage_calculation",
		Calculator: calculator,
		ConfigData: configData,
	}
	
	if err := r.data.DB(ctx).Create(&newConfig).Error; err != nil {
		return nil, err
	}
	
	config.ID = newConfig.ID
	return config, nil
}

// UpdateMortgageConfig 更新城市房贷配置
func (r *mortgageRepo) UpdateMortgageConfig(ctx context.Context, id int64, config *biz.MortgageConfig) error {
	// 查询现有配置
	var existingConfig Config
	if err := r.data.DB(ctx).Where("id = ? AND delete_at IS NULL", id).First(&existingConfig).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return fmt.Errorf("配置不存在")
		}
		return err
	}
	
	// 解析现有配置
	var existingData biz.MortgageConfig
	if err := json.Unmarshal([]byte(existingConfig.ConfigData), &existingData); err != nil {
		return fmt.Errorf("解析现有配置失败: %w", err)
	}
	
	// 合并更新（只更新非零值字段）
	if config.CityName != "" {
		existingData.CityName = config.CityName
	}
	if config.CityCode != "" {
		existingData.CityCode = config.CityCode
	}
	if config.FirstHouse != nil {
		existingData.FirstHouse = config.FirstHouse
	}
	if config.SecondHouse != nil {
		existingData.SecondHouse = config.SecondHouse
	}
	
	// 序列化更新后的配置
	configData, err := json.Marshal(existingData)
	if err != nil {
		return fmt.Errorf("序列化配置数据失败: %w", err)
	}
	
	// 更新数据库
	updates := map[string]interface{}{
		"config_data": configData,
	}
	
	if err := r.data.DB(ctx).Model(&Config{}).Where("id = ?", id).Updates(updates).Error; err != nil {
		return err
	}
	
	return nil
}

// DeleteMortgageConfig 删除城市房贷配置（软删除）
func (r *mortgageRepo) DeleteMortgageConfig(ctx context.Context, id int64) error {
	// 检查配置是否存在
	var config Config
	if err := r.data.DB(ctx).Where("id = ? AND delete_at IS NULL", id).First(&config).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return fmt.Errorf("配置不存在")
		}
		return err
	}
	
	// 软删除
	if err := r.data.DB(ctx).Model(&Config{}).Where("id = ?", id).Update("delete_at", gorm.Expr("NOW()")).Error; err != nil {
		return err
	}
	
	return nil
}
