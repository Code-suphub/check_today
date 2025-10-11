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
	ErrCityRatesNotFound = errors.New("city insurance rates not found")
	ErrInvalidYear       = errors.New("invalid year")
	ErrInvalidSalaryData = errors.New("invalid salary data")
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
}

// SalaryUsecase 薪资计算用例
type SalaryUsecase struct {
	repo SalaryRecordRepo
	log  *log.Helper
}

// NewSalaryUsecase 创建薪资计算用例
func NewSalaryUsecase(repo SalaryRecordRepo, logger log.Logger) *SalaryUsecase {
	return &SalaryUsecase{
		repo: repo,
		log:  log.NewHelper(log.With(logger, "module", "biz/salary")),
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