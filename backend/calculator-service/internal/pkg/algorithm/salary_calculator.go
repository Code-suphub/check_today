package algorithm

import (
	"errors"
	"math"
)

// 错误定义
var (
	ErrInvalidCityCode   = errors.New("invalid city code")
	ErrInvalidSalary     = errors.New("invalid salary")
	ErrInvalidMonth      = errors.New("invalid month, must be 1-12")
	ErrRatesNotFound     = errors.New("insurance rates not found for city")
)

// InsuranceRates 城市社保费率
type InsuranceRates struct {
	CityCode   string  // 城市代码
	CityName   string  // 城市名称
	Year       int     // 年份
	
	// 缴费基数
	BaseMin    float64 // 缴费基数下限
	BaseMax    float64 // 缴费基数上限
	
	// 养老保险费率
	PensionPersonalRate float64 // 养老保险-个人费率
	PensionCompanyRate  float64 // 养老保险-企业费率
	
	// 医疗保险费率
	MedicalPersonalRate float64 // 医疗保险-个人费率
	MedicalCompanyRate  float64 // 医疗保险-企业费率
	
	// 失业保险费率
	UnemploymentPersonalRate float64 // 失业保险-个人费率
	UnemploymentCompanyRate  float64 // 失业保险-企业费率
	
	// 工伤保险费率（企业）
	InjuryCompanyRate float64 // 工伤保险-企业费率
	
	// 生育保险费率（企业，部分城市已并入医疗保险）
	MaternityCompanyRate float64 // 生育保险-企业费率
	
	// 住房公积金费率
	HousingFundRateMin float64 // 住房公积金费率下限
	HousingFundRateMax float64 // 住房公积金费率上限
}

// CalculateInput 计算输入参数
type CalculateInput struct {
	BaseSalary          float64 // 基本工资
	Bonus               float64 // 奖金
	OtherIncome         float64 // 其他收入
	Month               int     // 当前月份（1-12）
	HousingFundRate     float64 // 公积金比例（0.05-0.12）
	
	// 可选项
	HasSupplementaryFund bool    // 是否有补充公积金
	SupplementaryFundRate float64 // 补充公积金比例
	HasAnnuity            bool    // 是否有企业年金
	AnnuityRate           float64 // 企业年金比例
	
	// 年终奖计算（可选）
	YearEndBonus              float64 // 年终奖
	YearEndBonusCalculateType string  // 年终奖计税方式：separate(单独计税) 或 combined(并入综合所得)
	
	// 累计数据（用于个税累计预扣法）
	AccumulatedSalary float64 // 累计工资薪金
	AccumulatedTax    float64 // 累计已缴税额
	
	// 专项附加扣除（每月扣除额）
	ChildrenEducation     float64 // 子女教育（每月1000元/人）
	ContinuingEducation   float64 // 继续教育（每月400元或3600元/年）
	SeriousIllness        float64 // 大病医疗（年度汇算，最高80000元）
	HousingLoanInterest   float64 // 住房贷款利息（每月1000元）
	HousingRent           float64 // 住房租金（每月800-1500元）
	ElderlyCare           float64 // 赡养老人（每月2000元或3000元）
	
	// 自定义税率（如果提供则覆盖城市默认税率）
	CustomRates *InsuranceRates // 自定义税率（可选，nil表示使用城市默认税率）
}

// CalculateOutput 计算输出结果
type CalculateOutput struct {
	// 基本信息
	BaseSalary      float64 // 基本工资
	Bonus           float64 // 奖金
	TotalIncome     float64 // 总收入
	
	// 个人五险一金
	PersonalPension       float64 // 个人养老保险
	PersonalMedical       float64 // 个人医疗保险
	PersonalUnemployment  float64 // 个人失业保险
	PersonalHousingFund   float64 // 个人住房公积金
	PersonalSupplementaryFund float64 // 个人补充公积金
	PersonalAnnuity       float64 // 个人企业年金
	PersonalInsuranceTotal float64 // 个人五险一金总计
	
	// 企业五险一金
	CompanyPension       float64 // 企业养老保险
	CompanyMedical       float64 // 企业医疗保险
	CompanyUnemployment  float64 // 企业失业保险
	CompanyInjury        float64 // 企业工伤保险
	CompanyMaternity     float64 // 企业生育保险
	CompanyHousingFund   float64 // 企业住房公积金
	CompanySupplementaryFund float64 // 企业补充公积金
	CompanyAnnuity       float64 // 企业企业年金
	CompanyInsuranceTotal float64 // 企业五险一金总计
	
	// 个税
	TaxableIncome    float64 // 应纳税所得额
	PersonalTax      float64 // 本月应缴个税
	AccumulatedTax   float64 // 累计应缴个税
	
	// 实发工资
	NetSalary        float64 // 实发工资
	
	// 缴费基数
	InsuranceBase    float64 // 五险一金缴费基数
	
	// 年终奖相关（如果有）
	YearEndBonusTax  float64 // 年终奖个税
	YearEndBonusNet  float64 // 年终奖实发
	
	// 专项附加扣除
	TotalSpecialDeduction float64 // 专项附加扣除总额
}

// SalaryCalculator 五险一金计算器
type SalaryCalculator struct {
	rates *InsuranceRates
}

// NewSalaryCalculator 创建五险一金计算器
func NewSalaryCalculator(rates *InsuranceRates) *SalaryCalculator {
	return &SalaryCalculator{
		rates: rates,
	}
}

// Calculate 计算五险一金和个税
func (c *SalaryCalculator) Calculate(input *CalculateInput) (*CalculateOutput, error) {
	// 1. 验证输入
	if err := c.validateInput(input); err != nil {
		return nil, err
	}
	
	// 2. 确定使用的税率（优先使用自定义税率）
	rates := c.rates
	if input.CustomRates != nil {
		rates = input.CustomRates
	}
	
	// 3. 计算总收入（包含年终奖）
	totalIncome := input.BaseSalary + input.Bonus + input.OtherIncome
	if input.YearEndBonus > 0 {
		totalIncome += input.YearEndBonus
	}
	
	// 4. 确定缴费基数
	insuranceBase := c.getInsuranceBase(input.BaseSalary)
	
	// 5. 计算个人五险一金
	personalPension := c.round(insuranceBase * rates.PensionPersonalRate)
	personalMedical := c.round(insuranceBase * rates.MedicalPersonalRate)
	personalUnemployment := c.round(insuranceBase * rates.UnemploymentPersonalRate)
	personalHousingFund := c.round(insuranceBase * input.HousingFundRate)
	
	// 补充公积金和年金
	var personalSupplementaryFund, personalAnnuity float64
	if input.HasSupplementaryFund {
		personalSupplementaryFund = c.round(insuranceBase * input.SupplementaryFundRate)
	}
	if input.HasAnnuity {
		personalAnnuity = c.round(insuranceBase * input.AnnuityRate)
	}
	
	personalInsuranceTotal := personalPension + personalMedical + personalUnemployment + 
		personalHousingFund + personalSupplementaryFund + personalAnnuity
	
	// 6. 计算企业五险一金
	companyPension := c.round(insuranceBase * rates.PensionCompanyRate)
	companyMedical := c.round(insuranceBase * rates.MedicalCompanyRate)
	companyUnemployment := c.round(insuranceBase * rates.UnemploymentCompanyRate)
	companyInjury := c.round(insuranceBase * rates.InjuryCompanyRate)
	companyMaternity := c.round(insuranceBase * rates.MaternityCompanyRate)
	companyHousingFund := c.round(insuranceBase * input.HousingFundRate)
	
	var companySupplementaryFund, companyAnnuity float64
	if input.HasSupplementaryFund {
		companySupplementaryFund = c.round(insuranceBase * input.SupplementaryFundRate)
	}
	if input.HasAnnuity {
		// 企业年金企业部分通常是个人的 2-3 倍，这里假设 2 倍
		companyAnnuity = c.round(insuranceBase * input.AnnuityRate * 2)
	}
	
	companyInsuranceTotal := companyPension + companyMedical + companyUnemployment + 
		companyInjury + companyMaternity + companyHousingFund + 
		companySupplementaryFund + companyAnnuity
	
	// 6. 计算专项附加扣除总额
	totalSpecialDeduction := input.ChildrenEducation + input.ContinuingEducation + 
		input.SeriousIllness + input.HousingLoanInterest + input.HousingRent + input.ElderlyCare
	
	// 7. 计算应纳税所得额
	// 应纳税所得额 = 月收入 - 五险一金个人部分 - 起征点（5000元）- 专项附加扣除
	monthlyDeduction := 5000.0 // 起征点
	taxableIncome := totalIncome - personalInsuranceTotal - monthlyDeduction - totalSpecialDeduction
	
	// 8. 计算个税（累计预扣法）
	personalTax, accumulatedTax := c.calculatePersonalTax(input, taxableIncome)
	
	// 9. 计算实发工资
	netSalary := totalIncome - personalInsuranceTotal - personalTax
	
	output := &CalculateOutput{
		BaseSalary:      input.BaseSalary,
		Bonus:           input.Bonus,
		TotalIncome:     totalIncome,
		
		PersonalPension:       personalPension,
		PersonalMedical:       personalMedical,
		PersonalUnemployment:  personalUnemployment,
		PersonalHousingFund:   personalHousingFund,
		PersonalSupplementaryFund: personalSupplementaryFund,
		PersonalAnnuity:       personalAnnuity,
		PersonalInsuranceTotal: personalInsuranceTotal,
		
		CompanyPension:       companyPension,
		CompanyMedical:       companyMedical,
		CompanyUnemployment:  companyUnemployment,
		CompanyInjury:        companyInjury,
		CompanyMaternity:     companyMaternity,
		CompanyHousingFund:   companyHousingFund,
		CompanySupplementaryFund: companySupplementaryFund,
		CompanyAnnuity:       companyAnnuity,
		CompanyInsuranceTotal: companyInsuranceTotal,
		
		TaxableIncome:    taxableIncome,
		PersonalTax:      personalTax,
		AccumulatedTax:   accumulatedTax,
		
		NetSalary:        netSalary,
		InsuranceBase:    insuranceBase,
		
		TotalSpecialDeduction: totalSpecialDeduction,
	}
	
	// 9. 如果有年终奖，计算年终奖个税
	if input.YearEndBonus > 0 {
		bonusTax, bonusNet := c.calculateYearEndBonusTax(input)
		output.YearEndBonusTax = bonusTax
		output.YearEndBonusNet = bonusNet
	}
	
	return output, nil
}

// getInsuranceBase 获取缴费基数
func (c *SalaryCalculator) getInsuranceBase(baseSalary float64) float64 {
	if baseSalary < c.rates.BaseMin {
		return c.rates.BaseMin
	}
	if baseSalary > c.rates.BaseMax {
		return c.rates.BaseMax
	}
	return baseSalary
}

// calculatePersonalTax 计算个税（累计预扣法）
func (c *SalaryCalculator) calculatePersonalTax(input *CalculateInput, monthlyTaxableIncome float64) (float64, float64) {
	if monthlyTaxableIncome <= 0 {
		return 0, input.AccumulatedTax
	}
	
	// 累计应纳税所得额 = 之前累计 + 本月应纳税所得额
	accumulatedTaxableIncome := input.AccumulatedSalary + monthlyTaxableIncome
	
	// 使用七级累进税率计算累计应纳税额
	accumulatedTax := c.calculateTaxByBrackets(accumulatedTaxableIncome)
	
	// 本月应缴个税 = 累计应纳税额 - 已缴税额
	monthlyTax := accumulatedTax - input.AccumulatedTax
	if monthlyTax < 0 {
		monthlyTax = 0
	}
	
	return c.round(monthlyTax), c.round(accumulatedTax)
}

// calculateTaxByBrackets 七级累进税率计算
func (c *SalaryCalculator) calculateTaxByBrackets(taxableIncome float64) float64 {
	if taxableIncome <= 0 {
		return 0
	}
	
	// 2025年个税七级累进税率表
	brackets := []struct {
		limit      float64 // 不超过的金额
		rate       float64 // 税率
		quickDeduction float64 // 速算扣除数
	}{
		{36000, 0.03, 0},           // 3%
		{144000, 0.10, 2520},        // 10%
		{300000, 0.20, 16920},       // 20%
		{420000, 0.25, 31920},       // 25%
		{660000, 0.30, 52920},       // 30%
		{960000, 0.35, 85920},       // 35%
		{math.MaxFloat64, 0.45, 181920}, // 45%
	}
	
	for _, bracket := range brackets {
		if taxableIncome <= bracket.limit {
			return taxableIncome*bracket.rate - bracket.quickDeduction
		}
	}
	
	// 默认最高税率
	return taxableIncome*0.45 - 181920
}

// calculateYearEndBonusTax 计算年终奖个税
func (c *SalaryCalculator) calculateYearEndBonusTax(input *CalculateInput) (float64, float64) {
	if input.YearEndBonus <= 0 {
		return 0, input.YearEndBonus
	}
	
	var bonusTax float64
	
	if input.YearEndBonusCalculateType == "separate" {
		// 单独计税（2023年后可选择，更优惠）
		bonusTax = c.calculateYearEndBonusSeparate(input.YearEndBonus)
	} else {
		// 并入综合所得计税（默认）
		bonusTax = c.calculateYearEndBonusCombined(input)
	}
	
	bonusNet := input.YearEndBonus - bonusTax
	return c.round(bonusTax), c.round(bonusNet)
}

// calculateYearEndBonusSeparate 年终奖单独计税
func (c *SalaryCalculator) calculateYearEndBonusSeparate(bonus float64) float64 {
	// 将年终奖除以12，按月找适用税率
	monthlyBonus := bonus / 12
	
	// 年终奖税率表（与工资税率相同，但计算方式不同）
	brackets := []struct {
		limit      float64
		rate       float64
		quickDeduction float64
	}{
		{3000, 0.03, 0},
		{12000, 0.10, 210},
		{25000, 0.20, 1410},
		{35000, 0.25, 2660},
		{55000, 0.30, 4410},
		{80000, 0.35, 7160},
		{math.MaxFloat64, 0.45, 15160},
	}
	
	for _, bracket := range brackets {
		if monthlyBonus <= bracket.limit {
			return bonus*bracket.rate - bracket.quickDeduction
		}
	}
	
	return bonus*0.45 - 15160
}

// calculateYearEndBonusCombined 年终奖并入综合所得计税
func (c *SalaryCalculator) calculateYearEndBonusCombined(input *CalculateInput) float64 {
	// 将年终奖并入当月收入，按累计预扣法计算
	totalIncome := input.AccumulatedSalary + input.YearEndBonus
	totalTax := c.calculateTaxByBrackets(totalIncome)
	bonusTax := totalTax - input.AccumulatedTax
	if bonusTax < 0 {
		bonusTax = 0
	}
	return bonusTax
}

// validateInput 验证输入参数
func (c *SalaryCalculator) validateInput(input *CalculateInput) error {
	if input.BaseSalary < 0 {
		return ErrInvalidSalary
	}
	if input.Month < 1 || input.Month > 12 {
		return ErrInvalidMonth
	}
	if input.HousingFundRate < 0 || input.HousingFundRate > 0.12 {
		return errors.New("housing fund rate must be between 0 and 0.12")
	}
	return nil
}

// round 四舍五入到两位小数
func (c *SalaryCalculator) round(value float64) float64 {
	return math.Round(value*100) / 100
}