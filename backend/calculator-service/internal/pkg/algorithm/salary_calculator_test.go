package algorithm

import (
	"math"
	"testing"
)

// 获取北京市的测试费率（2025年）
func getBeijingRates() *InsuranceRates {
	return &InsuranceRates{
		CityCode:                 "110000",
		CityName:                 "北京市",
		Year:                     2025,
		BaseMin:                  6326.00,
		BaseMax:                  33891.00,
		PensionPersonalRate:      0.08,
		PensionCompanyRate:       0.16,
		MedicalPersonalRate:      0.02,
		MedicalCompanyRate:       0.10,
		UnemploymentPersonalRate: 0.002,
		UnemploymentCompanyRate:  0.008,
		InjuryCompanyRate:        0.002,
		MaternityCompanyRate:     0.008,
		HousingFundRateMin:       0.05,
		HousingFundRateMax:       0.12,
	}
}

// TestCalculate_BasicSalary 测试基本工资计算
func TestCalculate_BasicSalary(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:      10000,
		Bonus:           0,
		OtherIncome:     0,
		Month:           1,
		HousingFundRate: 0.12,
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证缴费基数
	if output.InsuranceBase != 10000 {
		t.Errorf("Expected insurance base 10000, got %.2f", output.InsuranceBase)
	}
	
	// 验证个人养老保险 = 10000 * 0.08 = 800
	if output.PersonalPension != 800 {
		t.Errorf("Expected personal pension 800, got %.2f", output.PersonalPension)
	}
	
	// 验证企业养老保险 = 10000 * 0.16 = 1600
	if output.CompanyPension != 1600 {
		t.Errorf("Expected company pension 1600, got %.2f", output.CompanyPension)
	}
	
	// 验证个人医疗保险 = 10000 * 0.02 = 200
	if output.PersonalMedical != 200 {
		t.Errorf("Expected personal medical 200, got %.2f", output.PersonalMedical)
	}
	
	// 验证个人公积金 = 10000 * 0.12 = 1200
	if output.PersonalHousingFund != 1200 {
		t.Errorf("Expected personal housing fund 1200, got %.2f", output.PersonalHousingFund)
	}
	
	// 验证个人五险一金总计 = 800 + 200 + 20 + 1200 = 2220
	expectedPersonalTotal := 800.0 + 200.0 + 20.0 + 1200.0
	if output.PersonalInsuranceTotal != expectedPersonalTotal {
		t.Errorf("Expected personal insurance total %.2f, got %.2f", 
			expectedPersonalTotal, output.PersonalInsuranceTotal)
	}
	
	// 验证应纳税所得额 = 10000 - 2220 - 5000 = 2780
	expectedTaxableIncome := 10000 - expectedPersonalTotal - 5000
	if output.TaxableIncome != expectedTaxableIncome {
		t.Errorf("Expected taxable income %.2f, got %.2f", 
			expectedTaxableIncome, output.TaxableIncome)
	}
	
	// 验证个税 = 2780 * 0.03 = 83.40
	expectedTax := 2780 * 0.03
	if math.Abs(output.PersonalTax-expectedTax) > 0.01 {
		t.Errorf("Expected personal tax %.2f, got %.2f", expectedTax, output.PersonalTax)
	}
	
	// 验证实发工资
	expectedNetSalary := 10000 - expectedPersonalTotal - output.PersonalTax
	if math.Abs(output.NetSalary-expectedNetSalary) > 0.01 {
		t.Errorf("Expected net salary %.2f, got %.2f", expectedNetSalary, output.NetSalary)
	}
}

// TestCalculate_LowSalary 测试低于缴费基数下限的工资
func TestCalculate_LowSalary(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:      5000, // 低于北京最低基数 6326
		Bonus:           0,
		OtherIncome:     0,
		Month:           1,
		HousingFundRate: 0.12,
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证缴费基数应该是最低基数
	if output.InsuranceBase != 6326 {
		t.Errorf("Expected insurance base 6326, got %.2f", output.InsuranceBase)
	}
	
	// 验证个人养老保险 = 6326 * 0.08
	expectedPension := 6326 * 0.08
	if math.Abs(output.PersonalPension-expectedPension) > 0.01 {
		t.Errorf("Expected personal pension %.2f, got %.2f", expectedPension, output.PersonalPension)
	}
}

// TestCalculate_HighSalary 测试高于缴费基数上限的工资
func TestCalculate_HighSalary(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:      50000, // 高于北京最高基数 33891
		Bonus:           0,
		OtherIncome:     0,
		Month:           1,
		HousingFundRate: 0.12,
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证缴费基数应该是最高基数
	if output.InsuranceBase != 33891 {
		t.Errorf("Expected insurance base 33891, got %.2f", output.InsuranceBase)
	}
	
	// 验证个人养老保险 = 33891 * 0.08
	expectedPension := math.Round(33891 * 0.08 * 100) / 100
	if output.PersonalPension != expectedPension {
		t.Errorf("Expected personal pension %.2f, got %.2f", expectedPension, output.PersonalPension)
	}
}

// TestCalculate_WithBonus 测试包含奖金的计算
func TestCalculate_WithBonus(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:      10000,
		Bonus:           3000,
		OtherIncome:     0,
		Month:           1,
		HousingFundRate: 0.12,
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证总收入 = 10000 + 3000 = 13000
	if output.TotalIncome != 13000 {
		t.Errorf("Expected total income 13000, got %.2f", output.TotalIncome)
	}
	
	// 应纳税所得额应该基于总收入
	expectedTaxableIncome := 13000 - output.PersonalInsuranceTotal - 5000
	if output.TaxableIncome != expectedTaxableIncome {
		t.Errorf("Expected taxable income %.2f, got %.2f", 
			expectedTaxableIncome, output.TaxableIncome)
	}
}

// TestCalculate_AccumulatedTax 测试累计预扣法
func TestCalculate_AccumulatedTax(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	// 第一个月
	input1 := &CalculateInput{
		BaseSalary:      10000,
		Bonus:           0,
		OtherIncome:     0,
		Month:           1,
		HousingFundRate: 0.12,
		AccumulatedSalary: 0,
		AccumulatedTax:    0,
	}
	
	output1, err := calculator.Calculate(input1)
	if err != nil {
		t.Fatalf("Calculate month 1 failed: %v", err)
	}
	
	// 第二个月，累计上月数据
	input2 := &CalculateInput{
		BaseSalary:      10000,
		Bonus:           0,
		OtherIncome:     0,
		Month:           2,
		HousingFundRate: 0.12,
		AccumulatedSalary: output1.TaxableIncome,
		AccumulatedTax:    output1.AccumulatedTax,
	}
	
	output2, err := calculator.Calculate(input2)
	if err != nil {
		t.Fatalf("Calculate month 2 failed: %v", err)
	}
	
	// 验证累计税额增加
	if output2.AccumulatedTax <= output1.AccumulatedTax {
		t.Errorf("Expected accumulated tax to increase")
	}
	
	// 验证本月税额 = 累计税额 - 上月累计税额
	expectedMonthlyTax := output2.AccumulatedTax - output1.AccumulatedTax
	if math.Abs(output2.PersonalTax-expectedMonthlyTax) > 0.01 {
		t.Errorf("Expected monthly tax %.2f, got %.2f", expectedMonthlyTax, output2.PersonalTax)
	}
}

// TestCalculate_SupplementaryFund 测试补充公积金
func TestCalculate_SupplementaryFund(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:            10000,
		Bonus:                 0,
		OtherIncome:           0,
		Month:                 1,
		HousingFundRate:       0.12,
		HasSupplementaryFund:  true,
		SupplementaryFundRate: 0.08,
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证补充公积金 = 10000 * 0.08 = 800
	if output.PersonalSupplementaryFund != 800 {
		t.Errorf("Expected supplementary fund 800, got %.2f", output.PersonalSupplementaryFund)
	}
	
	if output.CompanySupplementaryFund != 800 {
		t.Errorf("Expected company supplementary fund 800, got %.2f", output.CompanySupplementaryFund)
	}
	
	// 验证个人五险一金总计包含补充公积金
	expectedTotal := output.PersonalPension + output.PersonalMedical + 
		output.PersonalUnemployment + output.PersonalHousingFund + 
		output.PersonalSupplementaryFund
	if output.PersonalInsuranceTotal != expectedTotal {
		t.Errorf("Expected personal insurance total %.2f, got %.2f", 
			expectedTotal, output.PersonalInsuranceTotal)
	}
}

// TestCalculate_Annuity 测试企业年金
func TestCalculate_Annuity(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:  10000,
		Bonus:       0,
		OtherIncome: 0,
		Month:       1,
		HousingFundRate: 0.12,
		HasAnnuity:      true,
		AnnuityRate:     0.04,
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证个人年金 = 10000 * 0.04 = 400
	if output.PersonalAnnuity != 400 {
		t.Errorf("Expected personal annuity 400, got %.2f", output.PersonalAnnuity)
	}
	
	// 验证企业年金 = 10000 * 0.04 * 2 = 800（企业通常是个人的2倍）
	if output.CompanyAnnuity != 800 {
		t.Errorf("Expected company annuity 800, got %.2f", output.CompanyAnnuity)
	}
}

// TestCalculate_YearEndBonusSeparate 测试年终奖单独计税
func TestCalculate_YearEndBonusSeparate(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:                10000,
		Bonus:                     0,
		OtherIncome:               0,
		Month:                     12,
		HousingFundRate:           0.12,
		YearEndBonus:              36000,
		YearEndBonusCalculateType: "separate",
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证年终奖税额
	// 36000 / 12 = 3000，适用税率 3%
	// 税额 = 36000 * 0.03 - 0 = 1080
	expectedBonusTax := 36000*0.03 - 0
	if math.Abs(output.YearEndBonusTax-expectedBonusTax) > 0.01 {
		t.Errorf("Expected year end bonus tax %.2f, got %.2f", 
			expectedBonusTax, output.YearEndBonusTax)
	}
	
	// 验证年终奖实发 = 36000 - 1080 = 34920
	expectedBonusNet := 36000 - expectedBonusTax
	if math.Abs(output.YearEndBonusNet-expectedBonusNet) > 0.01 {
		t.Errorf("Expected year end bonus net %.2f, got %.2f", 
			expectedBonusNet, output.YearEndBonusNet)
	}
}

// TestCalculate_InvalidInput 测试无效输入
func TestCalculate_InvalidInput(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	tests := []struct {
		name  string
		input *CalculateInput
		errExpected bool
	}{
		{
			name: "Negative salary",
			input: &CalculateInput{
				BaseSalary:      -1000,
				Month:           1,
				HousingFundRate: 0.12,
			},
			errExpected: true,
		},
		{
			name: "Invalid month",
			input: &CalculateInput{
				BaseSalary:      10000,
				Month:           13,
				HousingFundRate: 0.12,
			},
			errExpected: true,
		},
		{
			name: "Invalid housing fund rate",
			input: &CalculateInput{
				BaseSalary:      10000,
				Month:           1,
				HousingFundRate: 0.15, // 超过最大值 0.12
			},
			errExpected: true,
		},
	}
	
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := calculator.Calculate(tt.input)
			if (err != nil) != tt.errExpected {
				t.Errorf("Expected error: %v, got: %v", tt.errExpected, err)
			}
		})
	}
}

// TestCalculateTaxByBrackets 测试七级税率计算
func TestCalculateTaxByBrackets(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	tests := []struct {
		name           string
		taxableIncome  float64
		expectedTax    float64
	}{
		{"Zero income", 0, 0},
		{"Negative income", -1000, 0},
		{"Bracket 1: 3%", 10000, 300},
		{"Bracket 2: 10%", 50000, 2480},      // 50000*0.1 - 2520 = 2480
		{"Bracket 3: 20%", 200000, 23080},    // 200000*0.2 - 16920 = 23080
		{"Bracket 4: 25%", 400000, 68080},    // 400000*0.25 - 31920 = 68080
	}
	
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			tax := calculator.calculateTaxByBrackets(tt.taxableIncome)
			if math.Abs(tax-tt.expectedTax) > 0.01 {
				t.Errorf("Expected tax %.2f, got %.2f", tt.expectedTax, tax)
			}
		})
	}
}

// TestGetInsuranceBase 测试缴费基数计算
func TestGetInsuranceBase(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	tests := []struct {
		name          string
		salary        float64
		expectedBase  float64
	}{
		{"Below minimum", 5000, 6326},
		{"Within range", 10000, 10000},
		{"Above maximum", 50000, 33891},
		{"At minimum", 6326, 6326},
		{"At maximum", 33891, 33891},
	}
	
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			base := calculator.getInsuranceBase(tt.salary)
			if base != tt.expectedBase {
				t.Errorf("Expected base %.2f, got %.2f", tt.expectedBase, base)
			}
		})
	}
}

// TestRound 测试四舍五入
func TestRound(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	tests := []struct {
		name     string
		value    float64
		expected float64
	}{
		{"Round down", 123.444, 123.44},
		{"Round up", 123.445, 123.45},
		{"Exact value", 123.00, 123.00},
		{"Negative round down", -123.444, -123.44},
		{"Negative round up", -123.445, -123.45},
	}
	
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rounded := calculator.round(tt.value)
			if rounded != tt.expected {
				t.Errorf("Expected %.2f, got %.2f", tt.expected, rounded)
			}
		})
	}
}

// TestCalculate_HighIncome 测试高收入个税计算
func TestCalculate_HighIncome(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:      50000,
		Bonus:           20000,
		OtherIncome:     0,
		Month:           1,
		HousingFundRate: 0.12,
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 高收入应该适用更高的税率
	if output.PersonalTax <= 0 {
		t.Error("Expected personal tax > 0 for high income")
	}
	
	// 验证实发工资 < 总收入
	if output.NetSalary >= output.TotalIncome {
		t.Error("Expected net salary < total income")
	}
}

// TestCalculate_MultipleMonths 测试多月累计
func TestCalculate_MultipleMonths(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	var accumulatedSalary, accumulatedTax float64
	
	for month := 1; month <= 12; month++ {
		input := &CalculateInput{
			BaseSalary:        10000,
			Bonus:             1000,
			OtherIncome:       0,
			Month:             month,
			HousingFundRate:   0.12,
			AccumulatedSalary: accumulatedSalary,
			AccumulatedTax:    accumulatedTax,
		}
		
		output, err := calculator.Calculate(input)
		if err != nil {
			t.Fatalf("Calculate month %d failed: %v", month, err)
		}
		
		// 验证累计税额随月份递增（每个月都应该增加）
		if month > 1 && output.AccumulatedTax <= accumulatedTax {
			t.Errorf("Month %d: expected accumulated tax %.2f to be > previous %.2f", 
				month, output.AccumulatedTax, accumulatedTax)
		}
		
		// 更新累计值
		accumulatedSalary += output.TaxableIncome
		accumulatedTax = output.AccumulatedTax
	}
	
	// 验证12个月后的累计税额
	if accumulatedTax <= 0 {
		t.Error("Expected accumulated tax > 0 after 12 months")
	}
}

// TestCalculate_YearEndBonusCombined 测试年终奖并入综合所得计税
func TestCalculate_YearEndBonusCombined(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:                10000,
		Bonus:                     0,
		OtherIncome:               0,
		Month:                     12,
		HousingFundRate:           0.12,
		YearEndBonus:              36000,
		YearEndBonusCalculateType: "combined", // 并入综合所得
		AccumulatedSalary:         30000,      // 假设累计应纳税所得额
		AccumulatedTax:            900,        // 假设累计已缴税额
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证年终奖税额计算
	// 年终奖并入后，总应纳税所得额 = 30000 + 36000 = 66000
	// 累计税额基于 66000 计算
	if output.YearEndBonusTax <= 0 {
		t.Error("Expected year end bonus tax > 0 for combined method")
	}
	
	// 验证年终奖实发
	expectedBonusNet := 36000 - output.YearEndBonusTax
	if math.Abs(output.YearEndBonusNet-expectedBonusNet) > 0.01 {
		t.Errorf("Expected year end bonus net %.2f, got %.2f", 
			expectedBonusNet, output.YearEndBonusNet)
	}
}

// TestCalculate_ZeroYearEndBonus 测试无年终奖情况
func TestCalculate_ZeroYearEndBonus(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:      10000,
		Bonus:           0,
		OtherIncome:     0,
		Month:           1,
		HousingFundRate: 0.12,
		YearEndBonus:    0,
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 验证没有年终奖税额
	if output.YearEndBonusTax != 0 {
		t.Errorf("Expected year end bonus tax 0, got %.2f", output.YearEndBonusTax)
	}
	
	if output.YearEndBonusNet != 0 {
		t.Errorf("Expected year end bonus net 0, got %.2f", output.YearEndBonusNet)
	}
}

// TestCalculate_AllTaxBrackets 测试所有税率区间
func TestCalculate_AllTaxBrackets(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	tests := []struct {
		name     string
		taxableIncome float64
		expectedTax   float64
	}{
		{"Bracket 5: 30%", 500000, 97080},   // 500000*0.3 - 52920 = 97080
		{"Bracket 6: 35%", 800000, 194080},  // 800000*0.35 - 85920 = 194080
		{"Bracket 7: 45%", 1000000, 268080}, // 1000000*0.45 - 181920 = 268080
	}
	
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			tax := calculator.calculateTaxByBrackets(tt.taxableIncome)
			if math.Abs(tax-tt.expectedTax) > 0.01 { // 允许0.01元的误差
				t.Errorf("Expected tax %.2f, got %.2f", tt.expectedTax, tax)
			}
		})
	}
}

// TestCalculate_YearEndBonusHighAmount 测试高额年终奖
func TestCalculate_YearEndBonusHighAmount(t *testing.T) {
	calculator := NewSalaryCalculator(getBeijingRates())
	
	input := &CalculateInput{
		BaseSalary:                10000,
		Bonus:                     0,
		OtherIncome:               0,
		Month:                     12,
		HousingFundRate:           0.12,
		YearEndBonus:              360000, // 高额年终奖
		YearEndBonusCalculateType: "separate",
	}
	
	output, err := calculator.Calculate(input)
	if err != nil {
		t.Fatalf("Calculate failed: %v", err)
	}
	
	// 360000 / 12 = 30000，适用税率 20%
	// 税额 = 360000 * 0.20 - 1410 = 70590
	// 验证使用了正确的税率区间
	if output.YearEndBonusTax < 60000 {
		t.Error("Expected high year end bonus tax for high amount")
	}
}

// Benchmark 性能测试
func BenchmarkCalculate(b *testing.B) {
	calculator := NewSalaryCalculator(getBeijingRates())
	input := &CalculateInput{
		BaseSalary:      10000,
		Bonus:           0,
		OtherIncome:     0,
		Month:           1,
		HousingFundRate: 0.12,
	}
	
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_, _ = calculator.Calculate(input)
	}
}