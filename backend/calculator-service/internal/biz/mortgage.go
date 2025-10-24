package biz

import (
	"context"
	"fmt"
	"math"
)

// ==================== 房贷计算相关结构 ====================

// MortgageParams 房贷计算参数
type MortgageParams struct {
	CityCode            string
	IsFirstHouse        bool
	HousePrice          float64
	DownPayment         float64
	ProvidentFundAmount float64
	CommercialAmount    float64
	ProvidentFundRate   *float64 // 可选，用户可调整
	CommercialRate      *float64 // 可选，用户可调整
	LoanYears           int32
	RepaymentMethod     string // equal_principal（等额本金）, equal_installment（等额本息）
}

// MortgageCalculationResult 房贷计算结果
type MortgageCalculationResult struct {
	ProvidentFund  *LoanResult
	Commercial     *LoanResult
	Total          *LoanResult
	MonthlyDetails []*MonthlyPaymentDetail
	Message        string
}

// LoanResult 单个贷款结果
type LoanResult struct {
	LoanAmount     float64 // 贷款金额
	MonthlyPayment float64 // 月还款额
	TotalPayment   float64 // 总还款额
	TotalInterest  float64 // 总利息
	TotalPrincipal float64 // 总本金
}

// MonthlyPaymentDetail 每月还款明细
type MonthlyPaymentDetail struct {
	Month     int32   // 第几月
	Payment   float64 // 还款额
	Principal float64 // 本金
	Interest  float64 // 利息
	Remaining float64 // 剩余本金
}

// MortgageConfig 房贷配置
type MortgageConfig struct {
	ID          int64                   `json:"id"`
	CityName    string                  `json:"cityName"`
	CityCode    string                  `json:"cityCode"`
	FirstHouse  *HouseTypeConfig        `json:"firstHouse"`
	SecondHouse *HouseTypeConfig        `json:"secondHouse"`
}

// HouseTypeConfig 房屋类型配置
type HouseTypeConfig struct {
	ProvidentFund *LoanConfig `json:"providentFund"`
	Commercial    *LoanConfig `json:"commercial"`
}

// LoanConfig 贷款配置
type LoanConfig struct {
	MaxLoanAmount float64 `json:"maxLoanAmount"`
	MaxLoanRatio  float64 `json:"maxLoanRatio"`
	InterestRate  float64 `json:"interestRate"`
	Description   string  `json:"description"`
}

// MortgageRepo 房贷仓库接口
type MortgageRepo interface {
	GetMortgageConfig(ctx context.Context, cityCode string) (*MortgageConfig, error)
	ListMortgageConfigs(ctx context.Context, page, pageSize int32) ([]*MortgageConfig, int64, error)
	CreateMortgageConfig(ctx context.Context, config *MortgageConfig) (*MortgageConfig, error)
	UpdateMortgageConfig(ctx context.Context, id int64, config *MortgageConfig) error
	DeleteMortgageConfig(ctx context.Context, id int64) error
}

// ==================== 房贷计算业务逻辑 ====================

// CalculateMortgage 计算房贷
func (uc *SalaryUsecase) CalculateMortgage(ctx context.Context, params *MortgageParams) (*MortgageCalculationResult, error) {
	// 1. 获取城市配置
	config, err := uc.mortgageRepo.GetMortgageConfig(ctx, params.CityCode)
	if err != nil {
		return nil, fmt.Errorf("获取城市配置失败: %w", err)
	}

	// 2. 选择首套房或二套房配置
	var houseConfig *HouseTypeConfig
	if params.IsFirstHouse {
		houseConfig = config.FirstHouse
	} else {
		houseConfig = config.SecondHouse
	}

	// 3. 使用用户指定的利率，或使用配置的默认利率
	pfRate := houseConfig.ProvidentFund.InterestRate
	if params.ProvidentFundRate != nil {
		pfRate = *params.ProvidentFundRate
	}

	cmRate := houseConfig.Commercial.InterestRate
	if params.CommercialRate != nil {
		cmRate = *params.CommercialRate
	}

	// 4. 计算公积金贷款
	var pfResult *LoanResult
	if params.ProvidentFundAmount > 0 {
		if params.RepaymentMethod == "equal_principal" {
			pfResult = CalculateEqualPrincipal(params.ProvidentFundAmount, pfRate, params.LoanYears)
		} else {
			pfResult = CalculateEqualInstallment(params.ProvidentFundAmount, pfRate, params.LoanYears)
		}
	} else {
		pfResult = &LoanResult{}
	}

	// 5. 计算商业贷款
	var cmResult *LoanResult
	if params.CommercialAmount > 0 {
		if params.RepaymentMethod == "equal_principal" {
			cmResult = CalculateEqualPrincipal(params.CommercialAmount, cmRate, params.LoanYears)
		} else {
			cmResult = CalculateEqualInstallment(params.CommercialAmount, cmRate, params.LoanYears)
		}
	} else {
		cmResult = &LoanResult{}
	}

	// 6. 合并结果
	totalResult := MergeLoanResults(pfResult, cmResult)

	// 7. 生成每月还款明细（前12个月）
	monthlyDetails := GenerateMonthlyDetails(
		params.ProvidentFundAmount, pfRate,
		params.CommercialAmount, cmRate,
		params.LoanYears, params.RepaymentMethod,
	)

	return &MortgageCalculationResult{
		ProvidentFund:  pfResult,
		Commercial:     cmResult,
		Total:          totalResult,
		MonthlyDetails: monthlyDetails[:min(12, len(monthlyDetails))], // 只返回前12个月
		Message:        "计算成功",
	}, nil
}

// ==================== 计算算法 ====================

// CalculateEqualInstallment 等额本息计算
func CalculateEqualInstallment(principal, annualRate float64, years int32) *LoanResult {
	if principal <= 0 {
		return &LoanResult{}
	}

	months := int(years * 12)
	monthlyRate := annualRate / 12

	// 月还款额 = 本金 × [月利率 × (1+月利率)^月数] / [(1+月利率)^月数 - 1]
	monthlyPayment := principal * (monthlyRate * math.Pow(1+monthlyRate, float64(months))) /
		(math.Pow(1+monthlyRate, float64(months)) - 1)

	totalPayment := monthlyPayment * float64(months)
	totalInterest := totalPayment - principal

	return &LoanResult{
		LoanAmount:     principal,
		MonthlyPayment: monthlyPayment,
		TotalPayment:   totalPayment,
		TotalInterest:  totalInterest,
		TotalPrincipal: principal,
	}
}

// CalculateEqualPrincipal 等额本金计算
func CalculateEqualPrincipal(principal, annualRate float64, years int32) *LoanResult {
	if principal <= 0 {
		return &LoanResult{}
	}

	months := int(years * 12)
	monthlyRate := annualRate / 12
	monthlyPrincipal := principal / float64(months)

	totalPayment := 0.0
	remainingPrincipal := principal

	for i := 0; i < months; i++ {
		monthlyInterest := remainingPrincipal * monthlyRate
		monthlyPayment := monthlyPrincipal + monthlyInterest
		totalPayment += monthlyPayment
		remainingPrincipal -= monthlyPrincipal
	}

	totalInterest := totalPayment - principal

	// 第一月还款额（最高）
	firstMonthPayment := monthlyPrincipal + (principal * monthlyRate)

	return &LoanResult{
		LoanAmount:     principal,
		MonthlyPayment: firstMonthPayment,
		TotalPayment:   totalPayment,
		TotalInterest:  totalInterest,
		TotalPrincipal: principal,
	}
}

// MergeLoanResults 合并贷款结果
func MergeLoanResults(pf, cm *LoanResult) *LoanResult {
	return &LoanResult{
		LoanAmount:     pf.LoanAmount + cm.LoanAmount,
		MonthlyPayment: pf.MonthlyPayment + cm.MonthlyPayment,
		TotalPayment:   pf.TotalPayment + cm.TotalPayment,
		TotalInterest:  pf.TotalInterest + cm.TotalInterest,
		TotalPrincipal: pf.TotalPrincipal + cm.TotalPrincipal,
	}
}

// GenerateMonthlyDetails 生成每月还款明细
func GenerateMonthlyDetails(pfAmount, pfRate, cmAmount, cmRate float64, years int32, method string) []*MonthlyPaymentDetail {
	months := int(years * 12)
	details := make([]*MonthlyPaymentDetail, 0, months)

	pfMonthlyRate := pfRate / 12
	cmMonthlyRate := cmRate / 12

	pfRemaining := pfAmount
	cmRemaining := cmAmount

	// 计算月还款额（等额本息）或月本金（等额本金）
	var pfMonthlyPayment, cmMonthlyPayment float64
	var pfMonthlyPrincipal, cmMonthlyPrincipal float64

	if method == "equal_installment" {
		// 等额本息
		if pfAmount > 0 {
			pfMonthlyPayment = pfAmount * (pfMonthlyRate * math.Pow(1+pfMonthlyRate, float64(months))) /
				(math.Pow(1+pfMonthlyRate, float64(months)) - 1)
		}
		if cmAmount > 0 {
			cmMonthlyPayment = cmAmount * (cmMonthlyRate * math.Pow(1+cmMonthlyRate, float64(months))) /
				(math.Pow(1+cmMonthlyRate, float64(months)) - 1)
		}
	} else {
		// 等额本金
		if pfAmount > 0 {
			pfMonthlyPrincipal = pfAmount / float64(months)
		}
		if cmAmount > 0 {
			cmMonthlyPrincipal = cmAmount / float64(months)
		}
	}

	for i := 1; i <= months; i++ {
		var pfInterest, pfPrincipal, cmInterest, cmPrincipal float64

		if method == "equal_installment" {
			// 等额本息
			if pfAmount > 0 {
				pfInterest = pfRemaining * pfMonthlyRate
				pfPrincipal = pfMonthlyPayment - pfInterest
				pfRemaining -= pfPrincipal
			}
			if cmAmount > 0 {
				cmInterest = cmRemaining * cmMonthlyRate
				cmPrincipal = cmMonthlyPayment - cmInterest
				cmRemaining -= cmPrincipal
			}
		} else {
			// 等额本金
			if pfAmount > 0 {
				pfInterest = pfRemaining * pfMonthlyRate
				pfPrincipal = pfMonthlyPrincipal
				pfRemaining -= pfPrincipal
			}
			if cmAmount > 0 {
				cmInterest = cmRemaining * cmMonthlyRate
				cmPrincipal = cmMonthlyPrincipal
				cmRemaining -= cmPrincipal
			}
		}

		totalPrincipal := pfPrincipal + cmPrincipal
		totalInterest := pfInterest + cmInterest
		totalPayment := totalPrincipal + totalInterest
		totalRemaining := pfRemaining + cmRemaining

		details = append(details, &MonthlyPaymentDetail{
			Month:     int32(i),
			Payment:   totalPayment,
			Principal: totalPrincipal,
			Interest:  totalInterest,
			Remaining: totalRemaining,
		})
	}

	return details
}

// ==================== 配置管理业务逻辑 ====================

// GetMortgageConfig 获取房贷配置
func (uc *SalaryUsecase) GetMortgageConfig(ctx context.Context, cityCode string) (*MortgageConfig, error) {
	return uc.mortgageRepo.GetMortgageConfig(ctx, cityCode)
}

// ListMortgageConfigs 获取房贷配置列表
func (uc *SalaryUsecase) ListMortgageConfigs(ctx context.Context, page, pageSize int32) ([]*MortgageConfig, int64, error) {
	if page <= 0 {
		page = 1
	}
	if pageSize <= 0 || pageSize > 100 {
		pageSize = 20
	}
	return uc.mortgageRepo.ListMortgageConfigs(ctx, page, pageSize)
}

// CreateMortgageConfig 创建房贷配置
func (uc *SalaryUsecase) CreateMortgageConfig(ctx context.Context, config *MortgageConfig) (*MortgageConfig, error) {
	return uc.mortgageRepo.CreateMortgageConfig(ctx, config)
}

// UpdateMortgageConfig 更新房贷配置
func (uc *SalaryUsecase) UpdateMortgageConfig(ctx context.Context, id int64, config *MortgageConfig) error {
	return uc.mortgageRepo.UpdateMortgageConfig(ctx, id, config)
}

// DeleteMortgageConfig 删除房贷配置
func (uc *SalaryUsecase) DeleteMortgageConfig(ctx context.Context, id int64) error {
	return uc.mortgageRepo.DeleteMortgageConfig(ctx, id)
}

// min 返回两个整数的最小值
func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
