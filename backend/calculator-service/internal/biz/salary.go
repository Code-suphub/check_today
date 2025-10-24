package biz

import (
	"context"
	"errors"
	"fmt"
	"time"

	"calculator-service/internal/pkg/algorithm"

	"github.com/go-kratos/kratos/v2/log"
)

// 错误定义
var (
	ErrCityRatesNotFound       = errors.New("city insurance rates not found")
	ErrInvalidYear             = errors.New("invalid year")
	ErrInvalidSalaryData       = errors.New("invalid salary data")
	ErrTaxBracketNotFound      = errors.New("tax bracket not found")
	ErrMenstrualConfigNotFound = errors.New("menstrual config not found")
)

// SalaryRecord 薪资记录领域模型
type SalaryRecord struct {
	ID        int64
	UserID    int64
	CityCode  string
	Year      int
	Month     int
	
	// 薪资详情（JSON存储）
	BaseSalary             float64
	Bonus                  float64
	TotalIncome            float64
	
	PersonalPension        float64
	PersonalMedical        float64
	PersonalUnemployment   float64
	PersonalHousingFund    float64
	PersonalSupplementaryFund float64
	PersonalAnnuity        float64
	PersonalInsuranceTotal float64
	
	CompanyPension         float64
	CompanyMedical         float64
	CompanyUnemployment    float64
	CompanyInjury          float64
	CompanyMaternity       float64
	CompanyHousingFund     float64
	CompanySupplementaryFund float64
	CompanyAnnuity         float64
	CompanyInsuranceTotal  float64
	
	TaxableIncome          float64
	PersonalTax            float64
	AccumulatedTax         float64
	
	NetSalary              float64
	InsuranceBase          float64
	
	YearEndBonusTax        float64
	YearEndBonusNet        float64
	
	CreatedAt              time.Time
	UpdatedAt              time.Time
}

// YearSummary 年度汇总
type YearSummary struct {
	Year                   int
	TotalIncome            float64
	TotalPersonalInsurance float64
	TotalCompanyInsurance  float64
	TotalTax               float64
	TotalNetSalary         float64
	MonthCount             int
	MonthlySummary         []MonthlySummary
}

// MonthlySummary 月度汇总
type MonthlySummary struct {
	Month             int
	Income            float64
	PersonalInsurance float64
	Tax               float64
	NetSalary         float64
}

// YearComparison 年度对比数据
type YearComparison struct {
	Year                 int
	TotalIncome          float64
	TotalPersonalInsurance float64
	TotalTax             float64
	TotalNetSalary       float64
	AverageMonthlyIncome float64
	AverageMonthlyNet    float64
	RecordCount          int
}

// InsuranceBreakdown 五险一金明细
type InsuranceBreakdown struct {
	// 个人部分
	PersonalPensionTotal        float64
	PersonalMedicalTotal        float64
	PersonalUnemploymentTotal   float64
	PersonalHousingFundTotal    float64
	PersonalSupplementaryFundTotal float64
	PersonalAnnuityTotal        float64
	
	// 企业部分
	CompanyPensionTotal         float64
	CompanyMedicalTotal         float64
	CompanyUnemploymentTotal    float64
	CompanyInjuryTotal          float64
	CompanyMaternityTotal       float64
	CompanyHousingFundTotal     float64
	CompanySupplementaryFundTotal float64
	CompanyAnnuityTotal         float64
	
	// 月度明细
	MonthlyBreakdown            []MonthlyInsuranceBreakdown
}

// MonthlyInsuranceBreakdown 月度五险一金明细
type MonthlyInsuranceBreakdown struct {
	Month   int
	Personal InsuranceDetail
	Company  InsuranceDetail
}

// InsuranceDetail 保险明细
type InsuranceDetail struct {
	Pension          float64
	Medical          float64
	Unemployment     float64
	Injury           float64
	Maternity        float64
	HousingFund      float64
	SupplementaryFund float64
	Annuity          float64
	Total            float64
}

// CityRates 城市税率领域模型
type CityRates struct {
	ID                       int64
	CityCode                 string
	CityName                 string
	Year                     int
	BaseMin                  float64
	BaseMax                  float64
	PensionPersonalRate      float64
	PensionCompanyRate       float64
	MedicalPersonalRate      float64
	MedicalCompanyRate       float64
	UnemploymentPersonalRate float64
	UnemploymentCompanyRate  float64
	InjuryCompanyRate        float64
	MaternityCompanyRate     float64
	HousingFundRateMin       float64
	HousingFundRateMax       float64
	CreatedAt                time.Time
	UpdatedAt                time.Time
}

// TaxBracket 个税阶梯配置领域模型
type TaxBracket struct {
	ID             int64
	Category       string     // 大类（如：tax_calculation）
	SubCategory    string     // 小类（如：personal_income_tax）
	Name           string     // 阶梯名称
	BracketOrder   int        // 阶梯序号
	MinIncome      float64    // 最低收入
	MaxIncome      float64    // 最高收入（-1表示无上限）
	TaxRate        float64    // 税率
	QuickDeduction float64    // 速算扣除数
	Description    *string    // 说明（可选）
	Year           int        // 适用年份
	Status         *string    // 状态（active/inactive）
	CreatedAt      time.Time  // 创建时间
	UpdatedAt      time.Time  // 更新时间
}

// MenstrualConfig 经期预测配置领域模型
type MenstrualConfig struct {
	ID                    int64      // 配置ID
	DefaultPeriodLength   int32      // 默认经期长度（天）
	DefaultCycleLength    int32      // 默认周期长度（天）
	FertileDaysBefore     int32      // 排卵日前的易孕期天数
	FertileDaysAfter      int32      // 排卵日后的易孕期天数
	SafePeriodRatioBefore int32      // 前安全期占比（百分比）
	SafePeriodRatioAfter  int32      // 后安全期占比（百分比）
	Description           string     // 配置说明
	CreatedAt             time.Time  // 创建时间
	UpdatedAt             time.Time  // 更新时间
}

// SalaryRecordRepo 薪资记录仓库接口
type SalaryRecordRepo interface {
	// 薪资记录管理
	Create(ctx context.Context, record *SalaryRecord) (*SalaryRecord, error)
	GetByID(ctx context.Context, userID, recordID int64) (*SalaryRecord, error)
	GetByUserID(ctx context.Context, userID int64, year, month *int, limit int32) ([]*SalaryRecord, int64, error)
	GetYearSummary(ctx context.Context, userID int64, year int) (*YearSummary, error)
	GetInsuranceBreakdown(ctx context.Context, userID int64, year int, month *int) (*InsuranceBreakdown, error)
	
	// 城市费率管理
	GetCityRates(ctx context.Context, cityCode string, year int) (*algorithm.InsuranceRates, error)
	ListCities(ctx context.Context) ([]string, error)
	ListAllCityRates(ctx context.Context, year int) ([]*algorithm.InsuranceRates, error)
	ListAllCityRatesWithID(ctx context.Context, year int) ([]*CityRates, error) // 返回带ID的完整数据，用于管理
	
	// 城市税率CRUD
	CreateCityRate(ctx context.Context, cityRate *CityRates) (int64, error)
	UpdateCityRate(ctx context.Context, cityRate *CityRates) error
	DeleteCityRate(ctx context.Context, id int64) error
	GetCityRateByID(ctx context.Context, id int64) (*CityRates, error)
	
	// 个税阶梯配置CRUD
	GetTaxBrackets(ctx context.Context, category, subCategory *string, year *int32, status *string) ([]*TaxBracket, error)
	CreateTaxBracket(ctx context.Context, bracket *TaxBracket) (int64, error)
	UpdateTaxBracket(ctx context.Context, bracket *TaxBracket) error
	DeleteTaxBracket(ctx context.Context, id int64) error
	GetTaxBracketByID(ctx context.Context, id int64) (*TaxBracket, error)
	
	// 经期预测配置管理
	GetMenstrualConfig(ctx context.Context) (*MenstrualConfig, error)
	UpdateMenstrualConfig(ctx context.Context, config *MenstrualConfig) error
}

// SalaryUsecase 薪资计算用例
type SalaryUsecase struct {
	repo         SalaryRecordRepo
	mortgageRepo MortgageRepo
	log          *log.Helper
}

// NewSalaryUsecase 创建薪资计算用例
func NewSalaryUsecase(repo SalaryRecordRepo, mortgageRepo MortgageRepo, logger log.Logger) *SalaryUsecase {
	return &SalaryUsecase{
		repo:         repo,
		mortgageRepo: mortgageRepo,
		log:          log.NewHelper(log.With(logger, "module", "biz/salary")),
	}
}

// CalculateSalary 计算薪资
func (uc *SalaryUsecase) CalculateSalary(ctx context.Context, input *algorithm.CalculateInput, cityCode string) (*algorithm.CalculateOutput, error) {
	// 1. 获取城市费率
	currentYear := time.Now().Year()
	rates, err := uc.repo.GetCityRates(ctx, cityCode, currentYear)
	if err != nil {
		uc.log.Errorf("get city rates error: %v", err)
		return nil, ErrCityRatesNotFound
	}
	
	// 2. 创建计算器
	calculator := algorithm.NewSalaryCalculator(rates)
	
	// 3. 计算
	output, err := calculator.Calculate(input)
	if err != nil {
		uc.log.Errorf("calculate salary error: %v", err)
		return nil, err
	}
	
	return output, nil
}

// SaveSalaryRecord 保存薪资记录
func (uc *SalaryUsecase) SaveSalaryRecord(ctx context.Context, userID int64, cityCode string, year, month int, output *algorithm.CalculateOutput) (*SalaryRecord, error) {
	// 验证年份和月份
	if year < 2020 || year > 2100 {
		return nil, ErrInvalidYear
	}
	if month < 1 || month > 12 {
		return nil, errors.New("invalid month")
	}
	
	// 创建记录
	record := &SalaryRecord{
		UserID:    userID,
		CityCode:  cityCode,
		Year:      year,
		Month:     month,
		
		BaseSalary:             output.BaseSalary,
		Bonus:                  output.Bonus,
		TotalIncome:            output.TotalIncome,
		
		PersonalPension:        output.PersonalPension,
		PersonalMedical:        output.PersonalMedical,
		PersonalUnemployment:   output.PersonalUnemployment,
		PersonalHousingFund:    output.PersonalHousingFund,
		PersonalSupplementaryFund: output.PersonalSupplementaryFund,
		PersonalAnnuity:        output.PersonalAnnuity,
		PersonalInsuranceTotal: output.PersonalInsuranceTotal,
		
		CompanyPension:         output.CompanyPension,
		CompanyMedical:         output.CompanyMedical,
		CompanyUnemployment:    output.CompanyUnemployment,
		CompanyInjury:          output.CompanyInjury,
		CompanyMaternity:       output.CompanyMaternity,
		CompanyHousingFund:     output.CompanyHousingFund,
		CompanySupplementaryFund: output.CompanySupplementaryFund,
		CompanyAnnuity:         output.CompanyAnnuity,
		CompanyInsuranceTotal:  output.CompanyInsuranceTotal,
		
		TaxableIncome:          output.TaxableIncome,
		PersonalTax:            output.PersonalTax,
		AccumulatedTax:         output.AccumulatedTax,
		
		NetSalary:              output.NetSalary,
		InsuranceBase:          output.InsuranceBase,
		
		YearEndBonusTax:        output.YearEndBonusTax,
		YearEndBonusNet:        output.YearEndBonusNet,
	}
	
	// 保存到数据库
	savedRecord, err := uc.repo.Create(ctx, record)
	if err != nil {
		uc.log.Errorf("save salary record error: %v", err)
		return nil, err
	}
	
	return savedRecord, nil
}

// GetSalaryRecords 获取薪资记录
func (uc *SalaryUsecase) GetSalaryRecords(ctx context.Context, userID int64, year, month *int, limit int32) ([]*SalaryRecord, int64, error) {
	return uc.repo.GetByUserID(ctx, userID, year, month, limit)
}

// GetCityRates 获取城市费率
func (uc *SalaryUsecase) GetCityRates(ctx context.Context, cityCode string, year *int) (*algorithm.InsuranceRates, error) {
	currentYear := time.Now().Year()
	if year == nil {
		year = &currentYear
	}
	
	rates, err := uc.repo.GetCityRates(ctx, cityCode, *year)
	if err != nil {
		uc.log.Errorf("get city rates error: %v", err)
		return nil, ErrCityRatesNotFound
	}
	
	return rates, nil
}

// ListAllCityRates 获取所有城市费率列表
func (uc *SalaryUsecase) ListAllCityRates(ctx context.Context, year *int) ([]*algorithm.InsuranceRates, error) {
	currentYear := time.Now().Year()
	if year == nil {
		year = &currentYear
	}
	
	rates, err := uc.repo.ListAllCityRates(ctx, *year)
	if err != nil {
		uc.log.Errorf("list all city rates error: %v", err)
		return nil, err
	}
	
	return rates, nil
}

// ListAllCityRatesWithID 获取所有城市费率列表（带ID，用于管理）
func (uc *SalaryUsecase) ListAllCityRatesWithID(ctx context.Context, year *int) ([]*CityRates, error) {
	currentYear := time.Now().Year()
	if year == nil {
		year = &currentYear
	}
	
	rates, err := uc.repo.ListAllCityRatesWithID(ctx, *year)
	if err != nil {
		uc.log.Errorf("list all city rates with id error: %v", err)
		return nil, err
	}
	
	return rates, nil
}

// GetYearSummary 获取年度汇总
func (uc *SalaryUsecase) GetYearSummary(ctx context.Context, userID int64, year int) (*YearSummary, error) {
	if year < 2020 || year > 2100 {
		return nil, ErrInvalidYear
	}
	
	summary, err := uc.repo.GetYearSummary(ctx, userID, year)
	if err != nil {
		uc.log.Errorf("get year summary error: %v", err)
		return nil, err
	}
	
	return summary, nil
}

// GetMultiYearComparison 获取多年度对比
func (uc *SalaryUsecase) GetMultiYearComparison(ctx context.Context, userID int64, years []int) ([]YearComparison, error) {
	if len(years) == 0 {
		return nil, errors.New("at least one year is required")
	}
	if len(years) > 5 {
		return nil, errors.New("maximum 5 years allowed")
	}
	
	// 验证年份
	for _, year := range years {
		if year < 2020 || year > 2100 {
			return nil, ErrInvalidYear
		}
	}
	
	comparisons := make([]YearComparison, 0, len(years))
	for _, year := range years {
		summary, err := uc.repo.GetYearSummary(ctx, userID, year)
		if err != nil {
			uc.log.Errorf("get year summary error for year %d: %v", year, err)
			continue // 跳过没有数据的年份
		}
		
		comparison := YearComparison{
			Year:                 year,
			TotalIncome:          summary.TotalIncome,
			TotalPersonalInsurance: summary.TotalPersonalInsurance,
			TotalTax:             summary.TotalTax,
			TotalNetSalary:       summary.TotalNetSalary,
			RecordCount:          summary.MonthCount,
		}
		
		// 计算月均值
		if summary.MonthCount > 0 {
			comparison.AverageMonthlyIncome = summary.TotalIncome / float64(summary.MonthCount)
			comparison.AverageMonthlyNet = summary.TotalNetSalary / float64(summary.MonthCount)
		}
		
		comparisons = append(comparisons, comparison)
	}
	
	return comparisons, nil
}

// GetInsuranceBreakdown 获取五险一金明细
func (uc *SalaryUsecase) GetInsuranceBreakdown(ctx context.Context, userID int64, year int, month *int) (*InsuranceBreakdown, error) {
	if year < 2020 || year > 2100 {
		return nil, ErrInvalidYear
	}
	
	breakdown, err := uc.repo.GetInsuranceBreakdown(ctx, userID, year, month)
	if err != nil {
		uc.log.Errorf("get insurance breakdown error: %v", err)
		return nil, err
	}
	
	return breakdown, nil
}

// GenerateExportData 生成导出数据
func (uc *SalaryUsecase) GenerateExportData(ctx context.Context, userID int64, year int) (string, string, error) {
	if year < 2020 || year > 2100 {
		return "", "", ErrInvalidYear
	}
	
	// 获取年度数据
	records, _, err := uc.repo.GetByUserID(ctx, userID, &year, nil, 0)
	if err != nil {
		uc.log.Errorf("get records for export error: %v", err)
		return "", "", err
	}
	
	if len(records) == 0 {
		return "", "", errors.New("no records found for export")
	}
	
	// 生成文件名
	fileName := uc.generateExportFileName(userID, year)
	
	// 生成下载 URL（这里简化处理，实际应该上传到对象存储）
	downloadURL := "/api/v1/calculator/salary/download/" + fileName
	
	return downloadURL, fileName, nil
}

func (uc *SalaryUsecase) generateExportFileName(userID int64, year int) string {
	return fmt.Sprintf("salary_report_%d_%d.xlsx", userID, year)
}

// CityRates CRUD 业务方法

// CreateCityRate 创建城市税率
func (uc *SalaryUsecase) CreateCityRate(ctx context.Context, cityRate *CityRates) (int64, error) {
	// 验证数据
	if cityRate.CityCode == "" || cityRate.CityName == "" {
		return 0, errors.New("city code and name are required")
	}
	if cityRate.Year < 2020 || cityRate.Year > 2100 {
		return 0, ErrInvalidYear
	}
	
	// 设置创建时间
	now := time.Now()
	cityRate.CreatedAt = now
	cityRate.UpdatedAt = now
	
	return uc.repo.CreateCityRate(ctx, cityRate)
}

// UpdateCityRate 更新城市税率
func (uc *SalaryUsecase) UpdateCityRate(ctx context.Context, cityRate *CityRates) error {
	// 验证数据
	if cityRate.ID <= 0 {
		return errors.New("invalid city rate ID")
	}
	if cityRate.CityCode == "" || cityRate.CityName == "" {
		return errors.New("city code and name are required")
	}
	if cityRate.Year < 2020 || cityRate.Year > 2100 {
		return ErrInvalidYear
	}
	
	// 设置更新时间
	cityRate.UpdatedAt = time.Now()
	
	return uc.repo.UpdateCityRate(ctx, cityRate)
}

// DeleteCityRate 删除城市税率
func (uc *SalaryUsecase) DeleteCityRate(ctx context.Context, id int64) error {
	if id <= 0 {
		return errors.New("invalid city rate ID")
	}
	
	return uc.repo.DeleteCityRate(ctx, id)
}

// TaxBracket CRUD 业务方法

// GetTaxBrackets 获取个税阶梯配置
func (uc *SalaryUsecase) GetTaxBrackets(ctx context.Context, category, subCategory *string, year *int32, status *string) ([]*TaxBracket, error) {
	return uc.repo.GetTaxBrackets(ctx, category, subCategory, year, status)
}

// CreateTaxBracket 创建个税阶梯配置
func (uc *SalaryUsecase) CreateTaxBracket(ctx context.Context, bracket *TaxBracket) (int64, error) {
	// 验证数据
	if bracket.Category == "" || bracket.SubCategory == "" || bracket.Name == "" {
		return 0, errors.New("category, sub_category and name are required")
	}
	if bracket.Year < 2020 || bracket.Year > 2100 {
		return 0, ErrInvalidYear
	}
	
	// 设置创建时间
	now := time.Now()
	bracket.CreatedAt = now
	bracket.UpdatedAt = now
	
	// 设置默认状态
	if bracket.Status == nil {
		defaultStatus := "active"
		bracket.Status = &defaultStatus
	}
	
	return uc.repo.CreateTaxBracket(ctx, bracket)
}

// UpdateTaxBracket 更新个税阶梯配置
func (uc *SalaryUsecase) UpdateTaxBracket(ctx context.Context, bracket *TaxBracket) error {
	// 验证数据
	if bracket.ID <= 0 {
		return errors.New("invalid tax bracket ID")
	}
	if bracket.Category == "" || bracket.SubCategory == "" || bracket.Name == "" {
		return errors.New("category, sub_category and name are required")
	}
	if bracket.Year < 2020 || bracket.Year > 2100 {
		return ErrInvalidYear
	}
	
	// 设置更新时间
	bracket.UpdatedAt = time.Now()
	
	return uc.repo.UpdateTaxBracket(ctx, bracket)
}

// DeleteTaxBracket 删除个税阶梯配置
func (uc *SalaryUsecase) DeleteTaxBracket(ctx context.Context, id int64) error {
	if id <= 0 {
		return errors.New("invalid tax bracket ID")
	}
	
	return uc.repo.DeleteTaxBracket(ctx, id)
}

// ==================== 经期预测配置相关 ====================

// GetMenstrualConfig 获取经期预测配置
func (uc *SalaryUsecase) GetMenstrualConfig(ctx context.Context) (*MenstrualConfig, error) {
	return uc.repo.GetMenstrualConfig(ctx)
}

// UpdateMenstrualConfig 更新经期预测配置
func (uc *SalaryUsecase) UpdateMenstrualConfig(ctx context.Context, config *MenstrualConfig) error {
	// 验证数据
	if config.DefaultPeriodLength <= 0 || config.DefaultPeriodLength > 15 {
		return errors.New("default period length must be between 1 and 15 days")
	}
	if config.DefaultCycleLength < 21 || config.DefaultCycleLength > 45 {
		return errors.New("default cycle length must be between 21 and 45 days")
	}
	if config.FertileDaysBefore < 0 || config.FertileDaysBefore > 10 {
		return errors.New("fertile days before must be between 0 and 10")
	}
	if config.FertileDaysAfter < 0 || config.FertileDaysAfter > 5 {
		return errors.New("fertile days after must be between 0 and 5")
	}
	if config.SafePeriodRatioBefore+config.SafePeriodRatioAfter != 100 {
		return errors.New("safe period ratios must sum to 100")
	}
	
	// 设置更新时间
	config.UpdatedAt = time.Now()
	
	return uc.repo.UpdateMenstrualConfig(ctx, config)
}