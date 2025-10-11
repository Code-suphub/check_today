package data

import (
	"context"
	"errors"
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
	
	// 生育保险费率（企业）
	MaternityCompanyRate float64 `gorm:"type:decimal(5,4);default:0" json:"maternity_company_rate"`
	
	// 住房公积金费率
	HousingFundRateMin float64 `gorm:"type:decimal(5,4);not null" json:"housing_fund_rate_min"`
	HousingFundRateMax float64 `gorm:"type:decimal(5,4);not null" json:"housing_fund_rate_max"`
	
	CreatedAt time.Time      `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt time.Time      `gorm:"autoUpdateTime" json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

// TableName 表名
func (CityInsuranceRate) TableName() string {
	return "city_insurance_rates"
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

// GetCityRates 获取城市费率
func (r *salaryRecordRepo) GetCityRates(ctx context.Context, cityCode string, year int) (*algorithm.InsuranceRates, error) {
	var po CityInsuranceRate
	if err := r.data.DB(ctx).
		Where("city_code = ? AND year = ?", cityCode, year).
		First(&po).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrCityRatesNotFound
		}
		return nil, err
	}
	
	return &algorithm.InsuranceRates{
		CityCode:                 po.CityCode,
		CityName:                 po.CityName,
		Year:                     po.Year,
		BaseMin:                  po.BaseMin,
		BaseMax:                  po.BaseMax,
		PensionPersonalRate:      po.PensionPersonalRate,
		PensionCompanyRate:       po.PensionCompanyRate,
		MedicalPersonalRate:      po.MedicalPersonalRate,
		MedicalCompanyRate:       po.MedicalCompanyRate,
		UnemploymentPersonalRate: po.UnemploymentPersonalRate,
		UnemploymentCompanyRate:  po.UnemploymentCompanyRate,
		InjuryCompanyRate:        po.InjuryCompanyRate,
		MaternityCompanyRate:     po.MaternityCompanyRate,
		HousingFundRateMin:       po.HousingFundRateMin,
		HousingFundRateMax:       po.HousingFundRateMax,
	}, nil
}

// ListCities 获取城市列表
func (r *salaryRecordRepo) ListCities(ctx context.Context) ([]string, error) {
	var cities []string
	if err := r.data.DB(ctx).
		Model(&CityInsuranceRate{}).
		Distinct("city_code").
		Pluck("city_code", &cities).Error; err != nil {
		return nil, err
	}
	
	return cities, nil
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