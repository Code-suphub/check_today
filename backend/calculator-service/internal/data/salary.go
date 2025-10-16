package data

import (
	"context"
	"encoding/json"
	"errors"
	"sort"
	"time"

	"calculator-service/internal/biz"
	"calculator-service/internal/pkg/algorithm"

	"github.com/go-kratos/kratos/v2/log"
	"gorm.io/gorm"
)

// SalaryRecord 薪资记录模型
type SalaryRecord struct {
	ID        int64          `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID    int64          `gorm:"index:idx_user_year_month;not null" json:"user_id"`
	CityCode  string         `gorm:"type:varchar(16);not null" json:"city_code"`
	Year      int            `gorm:"index:idx_user_year_month;not null" json:"year"`
	Month     int            `gorm:"index:idx_user_year_month;not null" json:"month"`
	
	// 薪资详情
	BaseSalary             float64 `gorm:"type:decimal(10,2);not null" json:"base_salary"`
	Bonus                  float64 `gorm:"type:decimal(10,2);default:0" json:"bonus"`
	TotalIncome            float64 `gorm:"type:decimal(10,2);not null" json:"total_income"`
	
	PersonalPension        float64 `gorm:"type:decimal(10,2);not null" json:"personal_pension"`
	PersonalMedical        float64 `gorm:"type:decimal(10,2);not null" json:"personal_medical"`
	PersonalUnemployment   float64 `gorm:"type:decimal(10,2);not null" json:"personal_unemployment"`
	PersonalHousingFund    float64 `gorm:"type:decimal(10,2);not null" json:"personal_housing_fund"`
	PersonalSupplementaryFund float64 `gorm:"type:decimal(10,2);default:0" json:"personal_supplementary_fund"`
	PersonalAnnuity        float64 `gorm:"type:decimal(10,2);default:0" json:"personal_annuity"`
	PersonalInsuranceTotal float64 `gorm:"type:decimal(10,2);not null" json:"personal_insurance_total"`
	
	CompanyPension         float64 `gorm:"type:decimal(10,2);not null" json:"company_pension"`
	CompanyMedical         float64 `gorm:"type:decimal(10,2);not null" json:"company_medical"`
	CompanyUnemployment    float64 `gorm:"type:decimal(10,2);not null" json:"company_unemployment"`
	CompanyInjury          float64 `gorm:"type:decimal(10,2);not null" json:"company_injury"`
	CompanyMaternity       float64 `gorm:"type:decimal(10,2);not null" json:"company_maternity"`
	CompanyHousingFund     float64 `gorm:"type:decimal(10,2);not null" json:"company_housing_fund"`
	CompanySupplementaryFund float64 `gorm:"type:decimal(10,2);default:0" json:"company_supplementary_fund"`
	CompanyAnnuity         float64 `gorm:"type:decimal(10,2);default:0" json:"company_annuity"`
	CompanyInsuranceTotal  float64 `gorm:"type:decimal(10,2);not null" json:"company_insurance_total"`
	
	TaxableIncome          float64 `gorm:"type:decimal(10,2);not null" json:"taxable_income"`
	PersonalTax            float64 `gorm:"type:decimal(10,2);not null" json:"personal_tax"`
	AccumulatedTax         float64 `gorm:"type:decimal(10,2);not null" json:"accumulated_tax"`
	
	NetSalary              float64 `gorm:"type:decimal(10,2);not null" json:"net_salary"`
	InsuranceBase          float64 `gorm:"type:decimal(10,2);not null" json:"insurance_base"`
	
	YearEndBonusTax        float64 `gorm:"type:decimal(10,2);default:0" json:"year_end_bonus_tax"`
	YearEndBonusNet        float64 `gorm:"type:decimal(10,2);default:0" json:"year_end_bonus_net"`
	
	CreatedAt              time.Time      `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt              time.Time      `gorm:"autoUpdateTime" json:"updated_at"`
	DeletedAt              gorm.DeletedAt `gorm:"index" json:"-"`
}

// TableName 表名
func (SalaryRecord) TableName() string {
	return "salary_records"
}

// CityInsuranceRate 城市费率模型
type CityInsuranceRate struct {
	ID        int64          `gorm:"primaryKey;autoIncrement" json:"id"`
	CityCode  string         `gorm:"type:varchar(16);uniqueIndex:uk_city_year;not null" json:"city_code"`
	CityName  string         `gorm:"type:varchar(64);not null" json:"city_name"`
	Year      int            `gorm:"uniqueIndex:uk_city_year;not null" json:"year"`
	
	// 缴费基数
	BaseMin   float64 `gorm:"type:decimal(10,2);not null" json:"base_min"`
	BaseMax   float64 `gorm:"type:decimal(10,2);not null" json:"base_max"`
	
	// 养老保险费率
	PensionPersonalRate float64 `gorm:"type:decimal(5,4);not null" json:"pension_personal_rate"`
	PensionCompanyRate  float64 `gorm:"type:decimal(5,4);not null" json:"pension_company_rate"`
	
	// 医疗保险费率
	MedicalPersonalRate float64 `gorm:"type:decimal(5,4);not null" json:"medical_personal_rate"`
	MedicalCompanyRate  float64 `gorm:"type:decimal(5,4);not null" json:"medical_company_rate"`
	
	// 失业保险费率
	UnemploymentPersonalRate float64 `gorm:"type:decimal(5,4);not null" json:"unemployment_personal_rate"`
	UnemploymentCompanyRate  float64 `gorm:"type:decimal(5,4);not null" json:"unemployment_company_rate"`
	
	// 工伤保险费率（企业）
	InjuryCompanyRate float64 `gorm:"type:decimal(5,4);not null" json:"injury_company_rate"`
	
	// 生育保险费率（企业）- 数据库表中不存在此字段，已忽略
	// MaternityCompanyRate float64 `gorm:"type:decimal(5,4);default:0" json:"maternity_company_rate"`
	
	// 住房公积金费率
	HousingFundRateMin float64 `gorm:"type:decimal(5,4);not null" json:"housing_fund_rate_min"`
	HousingFundRateMax float64 `gorm:"type:decimal(5,4);not null" json:"housing_fund_rate_max"`
	
	CreatedAt time.Time `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt time.Time `gorm:"autoUpdateTime" json:"updated_at"`
	// DeletedAt字段已移除，数据库表中不存在
}

// TableName 表名
func (CityInsuranceRate) TableName() string {
	return "city_insurance_rates"
}

// Config 统一配置表模型
type Config struct {
	ID         int64          `gorm:"primaryKey;autoIncrement" json:"id"`
	Category   string         `gorm:"type:varchar(50);not null;index:idx_category_calculator" json:"category"`
	Calculator string         `gorm:"type:varchar(50);not null;index:idx_category_calculator" json:"calculator"`
	ConfigData json.RawMessage `gorm:"type:jsonb;not null;column:config_data" json:"config_data"`
	CreateTime time.Time      `gorm:"type:timestamp with time zone;default:CURRENT_TIMESTAMP;column:create_time" json:"create_time"`
	UpdateTime time.Time      `gorm:"type:timestamp with time zone;default:CURRENT_TIMESTAMP;column:update_time" json:"update_time"`
	DeleteAt   *time.Time     `gorm:"type:timestamp with time zone;index;column:delete_at" json:"delete_at,omitempty"`
}

// TableName 表名
func (Config) TableName() string {
	return "config"
}

// CityRateConfig 城市税率配置结构（存储在config_data中）
type CityRateConfig struct {
	ID                       int64   `json:"id"`
	CityCode                 string  `json:"city_code"`
	CityName                 string  `json:"city_name"`
	Year                     int     `json:"year"`
	BaseMin                  float64 `json:"base_min"`
	BaseMax                  float64 `json:"base_max"`
	PensionPersonalRate      float64 `json:"pension_personal_rate"`
	PensionCompanyRate       float64 `json:"pension_company_rate"`
	MedicalPersonalRate      float64 `json:"medical_personal_rate"`
	MedicalCompanyRate       float64 `json:"medical_company_rate"`
	UnemploymentPersonalRate float64 `json:"unemployment_personal_rate"`
	UnemploymentCompanyRate  float64 `json:"unemployment_company_rate"`
	InjuryCompanyRate        float64 `json:"injury_company_rate"`
	MaternityCompanyRate     float64 `json:"maternity_company_rate"`
	HousingFundRateMin       float64 `json:"housing_fund_rate_min"`
	HousingFundRateMax       float64 `json:"housing_fund_rate_max"`
}

// TaxBracketConfig 个税阶梯配置结构（存储在config_data中）
type TaxBracketConfig struct {
	ID             int64   `json:"id"`
	Category       string  `json:"category"`
	SubCategory    string  `json:"sub_category"`
	Name           string  `json:"name"`
	BracketOrder   int     `json:"bracket_order"`
	MinIncome      float64 `json:"min_income"`
	MaxIncome      float64 `json:"max_income"`
	TaxRate        float64 `json:"tax_rate"`
	QuickDeduction float64 `json:"quick_deduction"`
	Description    *string `json:"description,omitempty"`
	Year           int     `json:"year"`
	Status         *string `json:"status,omitempty"`
}

// MenstrualConfigData 经期预测配置结构（存储在config_data中）
type MenstrualConfigData struct {
	DefaultPeriodLength    int32  `json:"default_period_length"`     // 默认经期长度（天）
	DefaultCycleLength     int32  `json:"default_cycle_length"`      // 默认周期长度（天）
	FertileDaysBefore      int32  `json:"fertile_days_before"`       // 排卵日前的易孕期天数
	FertileDaysAfter       int32  `json:"fertile_days_after"`        // 排卵日后的易孕期天数
	SafePeriodRatioBefore  int32  `json:"safe_period_ratio_before"`  // 前安全期占比（百分比）
	SafePeriodRatioAfter   int32  `json:"safe_period_ratio_after"`   // 后安全期占比（百分比）
	Description            string `json:"description"`               // 配置说明
}

// salaryRecordRepo 薪资记录仓库
type salaryRecordRepo struct {
	data *Data
	log  *log.Helper
}

// NewSalaryRecordRepo 创建薪资记录仓库
func NewSalaryRecordRepo(data *Data, logger log.Logger) biz.SalaryRecordRepo {
	return &salaryRecordRepo{
		data: data,
		log:  log.NewHelper(log.With(logger, "module", "data/salary")),
	}
}

// Create 创建薪资记录
func (r *salaryRecordRepo) Create(ctx context.Context, record *biz.SalaryRecord) (*biz.SalaryRecord, error) {
	po := &SalaryRecord{
		UserID:    record.UserID,
		CityCode:  record.CityCode,
		Year:      record.Year,
		Month:     record.Month,
		
		BaseSalary:             record.BaseSalary,
		Bonus:                  record.Bonus,
		TotalIncome:            record.TotalIncome,
		
		PersonalPension:        record.PersonalPension,
		PersonalMedical:        record.PersonalMedical,
		PersonalUnemployment:   record.PersonalUnemployment,
		PersonalHousingFund:    record.PersonalHousingFund,
		PersonalSupplementaryFund: record.PersonalSupplementaryFund,
		PersonalAnnuity:        record.PersonalAnnuity,
		PersonalInsuranceTotal: record.PersonalInsuranceTotal,
		
		CompanyPension:         record.CompanyPension,
		CompanyMedical:         record.CompanyMedical,
		CompanyUnemployment:    record.CompanyUnemployment,
		CompanyInjury:          record.CompanyInjury,
		CompanyMaternity:       record.CompanyMaternity,
		CompanyHousingFund:     record.CompanyHousingFund,
		CompanySupplementaryFund: record.CompanySupplementaryFund,
		CompanyAnnuity:         record.CompanyAnnuity,
		CompanyInsuranceTotal:  record.CompanyInsuranceTotal,
		
		TaxableIncome:          record.TaxableIncome,
		PersonalTax:            record.PersonalTax,
		AccumulatedTax:         record.AccumulatedTax,
		
		NetSalary:              record.NetSalary,
		InsuranceBase:          record.InsuranceBase,
		
		YearEndBonusTax:        record.YearEndBonusTax,
		YearEndBonusNet:        record.YearEndBonusNet,
	}
	
	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		r.log.Errorf("create salary record error: %v", err)
		return nil, err
	}
	
	return r.toDomain(po), nil
}

// GetByID 通过 ID 获取薪资记录
func (r *salaryRecordRepo) GetByID(ctx context.Context, userID, recordID int64) (*biz.SalaryRecord, error) {
	var po SalaryRecord
	if err := r.data.DB(ctx).
		Where("id = ? AND user_id = ?", recordID, userID).
		First(&po).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrRecordNotFound
		}
		return nil, err
	}
	
	return r.toDomain(&po), nil
}

// GetByUserID 获取用户的薪资记录
func (r *salaryRecordRepo) GetByUserID(ctx context.Context, userID int64, year, month *int, limit int32) ([]*biz.SalaryRecord, int64, error) {
	var records []SalaryRecord
	var total int64
	
	query := r.data.DB(ctx).Model(&SalaryRecord{}).Where("user_id = ?", userID)
	
	if year != nil {
		query = query.Where("year = ?", *year)
	}
	if month != nil {
		query = query.Where("month = ?", *month)
	}
	
	// 计算总数
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	
	// 获取记录
	query = query.Order("year DESC, month DESC")
	if limit > 0 {
		query = query.Limit(int(limit))
	}
	
	if err := query.Find(&records).Error; err != nil {
		r.log.Errorf("get salary records error: %v", err)
		return nil, 0, err
	}
	
	return r.toDomainList(records), total, nil
}

// GetYearSummary 获取年度汇总
func (r *salaryRecordRepo) GetYearSummary(ctx context.Context, userID int64, year int) (*biz.YearSummary, error) {
	var records []SalaryRecord
	if err := r.data.DB(ctx).
		Where("user_id = ? AND year = ?", userID, year).
		Order("month ASC").
		Find(&records).Error; err != nil {
		r.log.Errorf("get year summary error: %v", err)
		return nil, err
	}
	
	if len(records) == 0 {
		return &biz.YearSummary{
			Year:           year,
			MonthCount:     0,
			MonthlySummary: []biz.MonthlySummary{},
		}, nil
	}
	
	// 计算汇总
	summary := &biz.YearSummary{
		Year:           year,
		MonthCount:     len(records),
		MonthlySummary: make([]biz.MonthlySummary, 0, len(records)),
	}
	
	for _, record := range records {
		summary.TotalIncome += record.TotalIncome
		summary.TotalPersonalInsurance += record.PersonalInsuranceTotal
		summary.TotalCompanyInsurance += record.CompanyInsuranceTotal
		summary.TotalTax += record.PersonalTax
		summary.TotalNetSalary += record.NetSalary
		
		summary.MonthlySummary = append(summary.MonthlySummary, biz.MonthlySummary{
			Month:             record.Month,
			Income:            record.TotalIncome,
			PersonalInsurance: record.PersonalInsuranceTotal,
			Tax:               record.PersonalTax,
			NetSalary:         record.NetSalary,
		})
	}
	
	return summary, nil
}

// GetCityRates 获取城市费率（从config表读取）
func (r *salaryRecordRepo) GetCityRates(ctx context.Context, cityCode string, year int) (*algorithm.InsuranceRates, error) {
	// 从config表查询城市费率配置
	var configs []Config
	if err := r.data.DB(ctx).
		Where("category = ? AND calculator = ? AND delete_at IS NULL", 
			"insurance_calculation", "city_rates").
		Find(&configs).Error; err != nil {
		r.log.Errorf("get city rates from config error: %v", err)
		return nil, err
	}
	
	// 解析配置并查找匹配的城市费率
	for _, config := range configs {
		var configData CityRateConfig
		if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
			r.log.Errorf("unmarshal city rate config error: %v", err)
			continue
		}
		
		// 检查城市代码和年份是否匹配
		if configData.CityCode == cityCode && configData.Year == year {
			return &algorithm.InsuranceRates{
				CityCode:                 configData.CityCode,
				CityName:                 configData.CityName,
				Year:                     configData.Year,
				BaseMin:                  configData.BaseMin,
				BaseMax:                  configData.BaseMax,
				PensionPersonalRate:      configData.PensionPersonalRate,
				PensionCompanyRate:       configData.PensionCompanyRate,
				MedicalPersonalRate:      configData.MedicalPersonalRate,
				MedicalCompanyRate:       configData.MedicalCompanyRate,
				UnemploymentPersonalRate: configData.UnemploymentPersonalRate,
				UnemploymentCompanyRate:  configData.UnemploymentCompanyRate,
				InjuryCompanyRate:        configData.InjuryCompanyRate,
				MaternityCompanyRate:     configData.MaternityCompanyRate,
				HousingFundRateMin:       configData.HousingFundRateMin,
				HousingFundRateMax:       configData.HousingFundRateMax,
			}, nil
		}
	}
	
	// 如果找不到指定城市的费率，尝试获取默认费率
	for _, config := range configs {
		var configData CityRateConfig
		if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
			continue
		}
		
		if configData.CityCode == "default" && configData.Year == year {
			return &algorithm.InsuranceRates{
				CityCode:                 configData.CityCode,
				CityName:                 configData.CityName,
				Year:                     configData.Year,
				BaseMin:                  configData.BaseMin,
				BaseMax:                  configData.BaseMax,
				PensionPersonalRate:      configData.PensionPersonalRate,
				PensionCompanyRate:       configData.PensionCompanyRate,
				MedicalPersonalRate:      configData.MedicalPersonalRate,
				MedicalCompanyRate:       configData.MedicalCompanyRate,
				UnemploymentPersonalRate: configData.UnemploymentPersonalRate,
				UnemploymentCompanyRate:  configData.UnemploymentCompanyRate,
				InjuryCompanyRate:        configData.InjuryCompanyRate,
				MaternityCompanyRate:     configData.MaternityCompanyRate,
				HousingFundRateMin:       configData.HousingFundRateMin,
				HousingFundRateMax:       configData.HousingFundRateMax,
			}, nil
		}
	}
	
	return nil, biz.ErrCityRatesNotFound
}

// ListCities 获取城市列表（从config表读取）
func (r *salaryRecordRepo) ListCities(ctx context.Context) ([]string, error) {
	// 从config表查询城市费率配置
	var configs []Config
	if err := r.data.DB(ctx).
		Where("category = ? AND calculator = ? AND delete_at IS NULL", 
			"insurance_calculation", "city_rates").
		Find(&configs).Error; err != nil {
		return nil, err
	}
	
	// 解析配置并提取城市代码（去重）
	citySet := make(map[string]bool)
	for _, config := range configs {
		var configData CityRateConfig
		if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
			r.log.Errorf("unmarshal city rate config error: %v", err)
			continue
		}
		citySet[configData.CityCode] = true
	}
	
	cities := make([]string, 0, len(citySet))
	for city := range citySet {
		cities = append(cities, city)
	}
	
	return cities, nil
}

// ListAllCityRates 获取所有城市费率（从config表读取）
func (r *salaryRecordRepo) ListAllCityRates(ctx context.Context, year int) ([]*algorithm.InsuranceRates, error) {
	// 从config表查询城市费率配置
	var configs []Config
	if err := r.data.DB(ctx).
		Where("category = ? AND calculator = ? AND delete_at IS NULL", 
			"insurance_calculation", "city_rates").
		Order("id ASC").
		Find(&configs).Error; err != nil {
		return nil, err
	}
	
	// 解析配置并过滤指定年份的数据
	rates := make([]*algorithm.InsuranceRates, 0)
	for _, config := range configs {
		var configData CityRateConfig
		if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
			r.log.Errorf("unmarshal city rate config error: %v", err)
			continue
		}
		
		// 只返回指定年份的数据
		if configData.Year == year {
			rates = append(rates, &algorithm.InsuranceRates{
				CityCode:                 configData.CityCode,
				CityName:                 configData.CityName,
				Year:                     configData.Year,
				BaseMin:                  configData.BaseMin,
				BaseMax:                  configData.BaseMax,
				PensionPersonalRate:      configData.PensionPersonalRate,
				PensionCompanyRate:       configData.PensionCompanyRate,
				MedicalPersonalRate:      configData.MedicalPersonalRate,
				MedicalCompanyRate:       configData.MedicalCompanyRate,
				UnemploymentPersonalRate: configData.UnemploymentPersonalRate,
				UnemploymentCompanyRate:  configData.UnemploymentCompanyRate,
				InjuryCompanyRate:        configData.InjuryCompanyRate,
				MaternityCompanyRate:     configData.MaternityCompanyRate,
				HousingFundRateMin:       configData.HousingFundRateMin,
				HousingFundRateMax:       configData.HousingFundRateMax,
			})
		}
	}
	
	return rates, nil
}

// ListAllCityRatesWithID 获取所有城市费率（带ID，用于管理）
func (r *salaryRecordRepo) ListAllCityRatesWithID(ctx context.Context, year int) ([]*biz.CityRates, error) {
	// 从config表查询城市费率配置
	var configs []Config
	if err := r.data.DB(ctx).
		Where("category = ? AND calculator = ? AND delete_at IS NULL", 
			"insurance_calculation", "city_rates").
		Order("id ASC").
		Find(&configs).Error; err != nil {
		return nil, err
	}
	
	// 解析配置并过滤指定年份的数据
	rates := make([]*biz.CityRates, 0)
	for _, config := range configs {
		var configData CityRateConfig
		if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
			r.log.Errorf("unmarshal city rate config error: %v", err)
			continue
		}
		
		// 只返回指定年份的数据
		if configData.Year == year {
			rates = append(rates, &biz.CityRates{
				ID:                       config.ID,
				CityCode:                 configData.CityCode,
				CityName:                 configData.CityName,
				Year:                     configData.Year,
				BaseMin:                  configData.BaseMin,
				BaseMax:                  configData.BaseMax,
				PensionPersonalRate:      configData.PensionPersonalRate,
				PensionCompanyRate:       configData.PensionCompanyRate,
				MedicalPersonalRate:      configData.MedicalPersonalRate,
				MedicalCompanyRate:       configData.MedicalCompanyRate,
				UnemploymentPersonalRate: configData.UnemploymentPersonalRate,
				UnemploymentCompanyRate:  configData.UnemploymentCompanyRate,
				InjuryCompanyRate:        configData.InjuryCompanyRate,
				MaternityCompanyRate:     configData.MaternityCompanyRate,
				HousingFundRateMin:       configData.HousingFundRateMin,
				HousingFundRateMax:       configData.HousingFundRateMax,
				CreatedAt:                config.CreateTime,
				UpdatedAt:                config.UpdateTime,
			})
		}
	}
	
	return rates, nil
}

// GetInsuranceBreakdown 获取五险一金明细
func (r *salaryRecordRepo) GetInsuranceBreakdown(ctx context.Context, userID int64, year int, month *int) (*biz.InsuranceBreakdown, error) {
	var records []SalaryRecord
	query := r.data.DB(ctx).Where("user_id = ? AND year = ?", userID, year)
	
	if month != nil {
		query = query.Where("month = ?", *month)
	}
	
	if err := query.Order("month ASC").Find(&records).Error; err != nil {
		r.log.Errorf("get insurance breakdown error: %v", err)
		return nil, err
	}
	
	if len(records) == 0 {
		return &biz.InsuranceBreakdown{
			MonthlyBreakdown: []biz.MonthlyInsuranceBreakdown{},
		}, nil
	}
	
	// 计算汇总
	breakdown := &biz.InsuranceBreakdown{
		MonthlyBreakdown: make([]biz.MonthlyInsuranceBreakdown, 0, len(records)),
	}
	
	for _, record := range records {
		// 累加各项
		breakdown.PersonalPensionTotal += record.PersonalPension
		breakdown.PersonalMedicalTotal += record.PersonalMedical
		breakdown.PersonalUnemploymentTotal += record.PersonalUnemployment
		breakdown.PersonalHousingFundTotal += record.PersonalHousingFund
		breakdown.PersonalSupplementaryFundTotal += record.PersonalSupplementaryFund
		breakdown.PersonalAnnuityTotal += record.PersonalAnnuity
		
		breakdown.CompanyPensionTotal += record.CompanyPension
		breakdown.CompanyMedicalTotal += record.CompanyMedical
		breakdown.CompanyUnemploymentTotal += record.CompanyUnemployment
		breakdown.CompanyInjuryTotal += record.CompanyInjury
		breakdown.CompanyMaternityTotal += record.CompanyMaternity
		breakdown.CompanyHousingFundTotal += record.CompanyHousingFund
		breakdown.CompanySupplementaryFundTotal += record.CompanySupplementaryFund
		breakdown.CompanyAnnuityTotal += record.CompanyAnnuity
		
		// 月度明细
		breakdown.MonthlyBreakdown = append(breakdown.MonthlyBreakdown, biz.MonthlyInsuranceBreakdown{
			Month: record.Month,
			Personal: biz.InsuranceDetail{
				Pension:          record.PersonalPension,
				Medical:          record.PersonalMedical,
				Unemployment:     record.PersonalUnemployment,
				HousingFund:      record.PersonalHousingFund,
				SupplementaryFund: record.PersonalSupplementaryFund,
				Annuity:          record.PersonalAnnuity,
				Total:            record.PersonalInsuranceTotal,
			},
			Company: biz.InsuranceDetail{
				Pension:          record.CompanyPension,
				Medical:          record.CompanyMedical,
				Unemployment:     record.CompanyUnemployment,
				Injury:           record.CompanyInjury,
				Maternity:        record.CompanyMaternity,
				HousingFund:      record.CompanyHousingFund,
				SupplementaryFund: record.CompanySupplementaryFund,
				Annuity:          record.CompanyAnnuity,
				Total:            record.CompanyInsuranceTotal,
			},
		})
	}
	
	return breakdown, nil
}

// toDomain 转换为领域模型
func (r *salaryRecordRepo) toDomain(po *SalaryRecord) *biz.SalaryRecord {
	return &biz.SalaryRecord{
		ID:        po.ID,
		UserID:    po.UserID,
		CityCode:  po.CityCode,
		Year:      po.Year,
		Month:     po.Month,
		
		BaseSalary:             po.BaseSalary,
		Bonus:                  po.Bonus,
		TotalIncome:            po.TotalIncome,
		
		PersonalPension:        po.PersonalPension,
		PersonalMedical:        po.PersonalMedical,
		PersonalUnemployment:   po.PersonalUnemployment,
		PersonalHousingFund:    po.PersonalHousingFund,
		PersonalSupplementaryFund: po.PersonalSupplementaryFund,
		PersonalAnnuity:        po.PersonalAnnuity,
		PersonalInsuranceTotal: po.PersonalInsuranceTotal,
		
		CompanyPension:         po.CompanyPension,
		CompanyMedical:         po.CompanyMedical,
		CompanyUnemployment:    po.CompanyUnemployment,
		CompanyInjury:          po.CompanyInjury,
		CompanyMaternity:       po.CompanyMaternity,
		CompanyHousingFund:     po.CompanyHousingFund,
		CompanySupplementaryFund: po.CompanySupplementaryFund,
		CompanyAnnuity:         po.CompanyAnnuity,
		CompanyInsuranceTotal:  po.CompanyInsuranceTotal,
		
		TaxableIncome:          po.TaxableIncome,
		PersonalTax:            po.PersonalTax,
		AccumulatedTax:         po.AccumulatedTax,
		
		NetSalary:              po.NetSalary,
		InsuranceBase:          po.InsuranceBase,
		
		YearEndBonusTax:        po.YearEndBonusTax,
		YearEndBonusNet:        po.YearEndBonusNet,
		
		CreatedAt:              po.CreatedAt,
		UpdatedAt:              po.UpdatedAt,
	}
}

// toDomainList 批量转换为领域模型
func (r *salaryRecordRepo) toDomainList(pos []SalaryRecord) []*biz.SalaryRecord {
	result := make([]*biz.SalaryRecord, 0, len(pos))
	for i := range pos {
		result = append(result, r.toDomain(&pos[i]))
	}
	return result
}

// CityRates CRUD 数据层实现

// CreateCityRate 创建城市税率
func (r *salaryRecordRepo) CreateCityRate(ctx context.Context, cityRate *biz.CityRates) (int64, error) {
	// 将城市税率数据序列化为JSON
	configData := CityRateConfig{
		ID:                       cityRate.ID,
		CityCode:                 cityRate.CityCode,
		CityName:                 cityRate.CityName,
		Year:                     cityRate.Year,
		BaseMin:                  cityRate.BaseMin,
		BaseMax:                  cityRate.BaseMax,
		PensionPersonalRate:      cityRate.PensionPersonalRate,
		PensionCompanyRate:       cityRate.PensionCompanyRate,
		MedicalPersonalRate:      cityRate.MedicalPersonalRate,
		MedicalCompanyRate:       cityRate.MedicalCompanyRate,
		UnemploymentPersonalRate: cityRate.UnemploymentPersonalRate,
		UnemploymentCompanyRate:  cityRate.UnemploymentCompanyRate,
		InjuryCompanyRate:        cityRate.InjuryCompanyRate,
		MaternityCompanyRate:     cityRate.MaternityCompanyRate,
		HousingFundRateMin:       cityRate.HousingFundRateMin,
		HousingFundRateMax:       cityRate.HousingFundRateMax,
	}
	
	configDataBytes, err := json.Marshal(configData)
	if err != nil {
		r.log.Errorf("marshal city rate config error: %v", err)
		return 0, err
	}
	
	// 创建配置记录
	config := &Config{
		Category:   "insurance_calculation",
		Calculator: "city_rates",
		ConfigData: configDataBytes,
		CreateTime: time.Now(),
		UpdateTime: time.Now(),
	}
	
	if err := r.data.DB(ctx).Create(config).Error; err != nil {
		r.log.Errorf("create city rate config error: %v", err)
		return 0, err
	}
	
	// 更新配置数据中的ID
	configData.ID = config.ID
	configDataBytes, _ = json.Marshal(configData)
	config.ConfigData = configDataBytes
	if err := r.data.DB(ctx).Save(config).Error; err != nil {
		r.log.Errorf("update city rate config id error: %v", err)
		return 0, err
	}
	
	return config.ID, nil
}

// UpdateCityRate 更新城市税率
func (r *salaryRecordRepo) UpdateCityRate(ctx context.Context, cityRate *biz.CityRates) error {
	// 查找配置记录
	var config Config
	if err := r.data.DB(ctx).
		Where("id = ? AND category = ? AND calculator = ? AND delete_at IS NULL", 
			cityRate.ID, "insurance_calculation", "city_rates").
		First(&config).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return biz.ErrCityRatesNotFound
		}
		return err
	}
	
	// 更新配置数据
	configData := CityRateConfig{
		ID:                       cityRate.ID,
		CityCode:                 cityRate.CityCode,
		CityName:                 cityRate.CityName,
		Year:                     cityRate.Year,
		BaseMin:                  cityRate.BaseMin,
		BaseMax:                  cityRate.BaseMax,
		PensionPersonalRate:      cityRate.PensionPersonalRate,
		PensionCompanyRate:       cityRate.PensionCompanyRate,
		MedicalPersonalRate:      cityRate.MedicalPersonalRate,
		MedicalCompanyRate:       cityRate.MedicalCompanyRate,
		UnemploymentPersonalRate: cityRate.UnemploymentPersonalRate,
		UnemploymentCompanyRate:  cityRate.UnemploymentCompanyRate,
		InjuryCompanyRate:        cityRate.InjuryCompanyRate,
		MaternityCompanyRate:     cityRate.MaternityCompanyRate,
		HousingFundRateMin:       cityRate.HousingFundRateMin,
		HousingFundRateMax:       cityRate.HousingFundRateMax,
	}
	
	configDataBytes, err := json.Marshal(configData)
	if err != nil {
		r.log.Errorf("marshal city rate config error: %v", err)
		return err
	}
	
	config.ConfigData = configDataBytes
	config.UpdateTime = time.Now()
	
	if err := r.data.DB(ctx).Save(&config).Error; err != nil {
		r.log.Errorf("update city rate config error: %v", err)
		return err
	}
	
	return nil
}

// DeleteCityRate 删除城市税率（软删除）
func (r *salaryRecordRepo) DeleteCityRate(ctx context.Context, id int64) error {
	now := time.Now()
	result := r.data.DB(ctx).
		Model(&Config{}).
		Where("id = ? AND category = ? AND calculator = ? AND delete_at IS NULL", 
			id, "insurance_calculation", "city_rates").
		Update("delete_at", &now)
	
	if result.Error != nil {
		r.log.Errorf("delete city rate config error: %v", result.Error)
		return result.Error
	}
	
	if result.RowsAffected == 0 {
		return biz.ErrCityRatesNotFound
	}
	
	return nil
}

// GetCityRateByID 根据ID获取城市税率
func (r *salaryRecordRepo) GetCityRateByID(ctx context.Context, id int64) (*biz.CityRates, error) {
	var config Config
	if err := r.data.DB(ctx).
		Where("id = ? AND category = ? AND calculator = ? AND delete_at IS NULL", 
			id, "insurance_calculation", "city_rates").
		First(&config).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrCityRatesNotFound
		}
		return nil, err
	}
	
	// 解析配置数据
	var configData CityRateConfig
	if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
		r.log.Errorf("unmarshal city rate config error: %v", err)
		return nil, err
	}
	
	return &biz.CityRates{
		ID:                       config.ID,
		CityCode:                 configData.CityCode,
		CityName:                 configData.CityName,
		Year:                     configData.Year,
		BaseMin:                  configData.BaseMin,
		BaseMax:                  configData.BaseMax,
		PensionPersonalRate:      configData.PensionPersonalRate,
		PensionCompanyRate:       configData.PensionCompanyRate,
		MedicalPersonalRate:      configData.MedicalPersonalRate,
		MedicalCompanyRate:       configData.MedicalCompanyRate,
		UnemploymentPersonalRate: configData.UnemploymentPersonalRate,
		UnemploymentCompanyRate:  configData.UnemploymentCompanyRate,
		InjuryCompanyRate:        configData.InjuryCompanyRate,
		MaternityCompanyRate:     configData.MaternityCompanyRate,
		HousingFundRateMin:       configData.HousingFundRateMin,
		HousingFundRateMax:       configData.HousingFundRateMax,
		CreatedAt:                config.CreateTime,
		UpdatedAt:                config.UpdateTime,
	}, nil
}

// TaxBracket CRUD 数据层实现

// GetTaxBrackets 获取个税阶梯配置
func (r *salaryRecordRepo) GetTaxBrackets(ctx context.Context, category, subCategory *string, year *int32, status *string) ([]*biz.TaxBracket, error) {
	// 查询配置记录
	query := r.data.DB(ctx).
		Where("category = ? AND calculator = ? AND delete_at IS NULL", 
			"tax_calculation", "personal_income_tax")
	
	var configs []Config
	if err := query.Order("id ASC").Find(&configs).Error; err != nil {
		r.log.Errorf("get tax brackets error: %v", err)
		return nil, err
	}
	
	// 解析配置数据并过滤
	brackets := make([]*biz.TaxBracket, 0)
	for _, config := range configs {
		var configData TaxBracketConfig
		if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
			r.log.Errorf("unmarshal tax bracket config error: %v", err)
			continue
		}
		
		// 应用过滤条件
		if category != nil && configData.Category != *category {
			continue
		}
		if subCategory != nil && configData.SubCategory != *subCategory {
			continue
		}
		if year != nil && configData.Year != int(*year) {
			continue
		}
		if status != nil && (configData.Status == nil || *configData.Status != *status) {
			continue
		}
		
		brackets = append(brackets, &biz.TaxBracket{
			ID:             config.ID,
			Category:       configData.Category,
			SubCategory:    configData.SubCategory,
			Name:           configData.Name,
			BracketOrder:   configData.BracketOrder,
			MinIncome:      configData.MinIncome,
			MaxIncome:      configData.MaxIncome,
			TaxRate:        configData.TaxRate,
			QuickDeduction: configData.QuickDeduction,
			Description:    configData.Description,
			Year:           configData.Year,
			Status:         configData.Status,
			CreatedAt:      config.CreateTime,
			UpdatedAt:      config.UpdateTime,
		})
	}
	
	// 按照bracket_order排序
	sort.Slice(brackets, func(i, j int) bool {
		return brackets[i].BracketOrder < brackets[j].BracketOrder
	})
	
	return brackets, nil
}

// CreateTaxBracket 创建个税阶梯配置
func (r *salaryRecordRepo) CreateTaxBracket(ctx context.Context, bracket *biz.TaxBracket) (int64, error) {
	// 将个税阶梯数据序列化为JSON
	configData := TaxBracketConfig{
		ID:             bracket.ID,
		Category:       bracket.Category,
		SubCategory:    bracket.SubCategory,
		Name:           bracket.Name,
		BracketOrder:   bracket.BracketOrder,
		MinIncome:      bracket.MinIncome,
		MaxIncome:      bracket.MaxIncome,
		TaxRate:        bracket.TaxRate,
		QuickDeduction: bracket.QuickDeduction,
		Description:    bracket.Description,
		Year:           bracket.Year,
		Status:         bracket.Status,
	}
	
	configDataBytes, err := json.Marshal(configData)
	if err != nil {
		r.log.Errorf("marshal tax bracket config error: %v", err)
		return 0, err
	}
	
	// 创建配置记录
	config := &Config{
		Category:   "tax_calculation",
		Calculator: "personal_income_tax",
		ConfigData: configDataBytes,
		CreateTime: time.Now(),
		UpdateTime: time.Now(),
	}
	
	if err := r.data.DB(ctx).Create(config).Error; err != nil {
		r.log.Errorf("create tax bracket config error: %v", err)
		return 0, err
	}
	
	// 更新配置数据中的ID
	configData.ID = config.ID
	configDataBytes, _ = json.Marshal(configData)
	config.ConfigData = configDataBytes
	if err := r.data.DB(ctx).Save(config).Error; err != nil {
		r.log.Errorf("update tax bracket config id error: %v", err)
		return 0, err
	}
	
	return config.ID, nil
}

// UpdateTaxBracket 更新个税阶梯配置
func (r *salaryRecordRepo) UpdateTaxBracket(ctx context.Context, bracket *biz.TaxBracket) error {
	// 查找配置记录
	var config Config
	if err := r.data.DB(ctx).
		Where("id = ? AND category = ? AND calculator = ? AND delete_at IS NULL", 
			bracket.ID, "tax_calculation", "personal_income_tax").
		First(&config).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return biz.ErrTaxBracketNotFound
		}
		return err
	}
	
	// 更新配置数据
	configData := TaxBracketConfig{
		ID:             bracket.ID,
		Category:       bracket.Category,
		SubCategory:    bracket.SubCategory,
		Name:           bracket.Name,
		BracketOrder:   bracket.BracketOrder,
		MinIncome:      bracket.MinIncome,
		MaxIncome:      bracket.MaxIncome,
		TaxRate:        bracket.TaxRate,
		QuickDeduction: bracket.QuickDeduction,
		Description:    bracket.Description,
		Year:           bracket.Year,
		Status:         bracket.Status,
	}
	
	configDataBytes, err := json.Marshal(configData)
	if err != nil {
		r.log.Errorf("marshal tax bracket config error: %v", err)
		return err
	}
	
	config.ConfigData = configDataBytes
	config.UpdateTime = time.Now()
	
	if err := r.data.DB(ctx).Save(&config).Error; err != nil {
		r.log.Errorf("update tax bracket config error: %v", err)
		return err
	}
	
	return nil
}

// DeleteTaxBracket 删除个税阶梯配置（软删除）
func (r *salaryRecordRepo) DeleteTaxBracket(ctx context.Context, id int64) error {
	now := time.Now()
	result := r.data.DB(ctx).
		Model(&Config{}).
		Where("id = ? AND category = ? AND calculator = ? AND delete_at IS NULL", 
			id, "tax_calculation", "personal_income_tax").
		Update("delete_at", &now)
	
	if result.Error != nil {
		r.log.Errorf("delete tax bracket config error: %v", result.Error)
		return result.Error
	}
	
	if result.RowsAffected == 0 {
		return biz.ErrTaxBracketNotFound
	}
	
	return nil
}

// GetTaxBracketByID 根据ID获取个税阶梯配置
func (r *salaryRecordRepo) GetTaxBracketByID(ctx context.Context, id int64) (*biz.TaxBracket, error) {
	var config Config
	if err := r.data.DB(ctx).
		Where("id = ? AND category = ? AND calculator = ? AND delete_at IS NULL", 
			id, "tax_calculation", "personal_income_tax").
		First(&config).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrTaxBracketNotFound
		}
		return nil, err
	}
	
	// 解析配置数据
	var configData TaxBracketConfig
	if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
		r.log.Errorf("unmarshal tax bracket config error: %v", err)
		return nil, err
	}
	
	return &biz.TaxBracket{
		ID:             config.ID,
		Category:       configData.Category,
		SubCategory:    configData.SubCategory,
		Name:           configData.Name,
		BracketOrder:   configData.BracketOrder,
		MinIncome:      configData.MinIncome,
		MaxIncome:      configData.MaxIncome,
		TaxRate:        configData.TaxRate,
		QuickDeduction: configData.QuickDeduction,
		Description:    configData.Description,
		Year:           configData.Year,
		Status:         configData.Status,
		CreatedAt:      config.CreateTime,
		UpdatedAt:      config.UpdateTime,
	}, nil
}

// ==================== 经期预测配置相关 ====================

// GetMenstrualConfig 获取经期预测配置
func (r *salaryRecordRepo) GetMenstrualConfig(ctx context.Context) (*biz.MenstrualConfig, error) {
	var config Config
	if err := r.data.DB(ctx).
		Where("category = ? AND calculator = ? AND delete_at IS NULL",
			"menstrual_prediction", "menstrual_config").
		First(&config).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrMenstrualConfigNotFound
		}
		r.log.Errorf("get menstrual config error: %v", err)
		return nil, err
	}

	// 解析配置数据
	var configData MenstrualConfigData
	if err := json.Unmarshal(config.ConfigData, &configData); err != nil {
		r.log.Errorf("unmarshal menstrual config error: %v", err)
		return nil, err
	}

	return &biz.MenstrualConfig{
		ID:                    config.ID,
		DefaultPeriodLength:   configData.DefaultPeriodLength,
		DefaultCycleLength:    configData.DefaultCycleLength,
		FertileDaysBefore:     configData.FertileDaysBefore,
		FertileDaysAfter:      configData.FertileDaysAfter,
		SafePeriodRatioBefore: configData.SafePeriodRatioBefore,
		SafePeriodRatioAfter:  configData.SafePeriodRatioAfter,
		Description:           configData.Description,
		CreatedAt:             config.CreateTime,
		UpdatedAt:             config.UpdateTime,
	}, nil
}

// UpdateMenstrualConfig 更新经期预测配置
func (r *salaryRecordRepo) UpdateMenstrualConfig(ctx context.Context, config *biz.MenstrualConfig) error {
	// 查找现有配置
	var existingConfig Config
	if err := r.data.DB(ctx).
		Where("category = ? AND calculator = ? AND delete_at IS NULL",
			"menstrual_prediction", "menstrual_config").
		First(&existingConfig).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return biz.ErrMenstrualConfigNotFound
		}
		r.log.Errorf("get menstrual config error: %v", err)
		return err
	}

	// 构建新的配置数据
	configData := MenstrualConfigData{
		DefaultPeriodLength:   config.DefaultPeriodLength,
		DefaultCycleLength:    config.DefaultCycleLength,
		FertileDaysBefore:     config.FertileDaysBefore,
		FertileDaysAfter:      config.FertileDaysAfter,
		SafePeriodRatioBefore: config.SafePeriodRatioBefore,
		SafePeriodRatioAfter:  config.SafePeriodRatioAfter,
		Description:           config.Description,
	}

	// 序列化配置数据
	configJSON, err := json.Marshal(configData)
	if err != nil {
		r.log.Errorf("marshal menstrual config error: %v", err)
		return err
	}

	// 更新数据库
	existingConfig.ConfigData = configJSON
	if err := r.data.DB(ctx).Save(&existingConfig).Error; err != nil {
		r.log.Errorf("update menstrual config error: %v", err)
		return err
	}

	return nil
}