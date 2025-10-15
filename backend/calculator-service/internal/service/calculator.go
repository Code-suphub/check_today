package service

import (
	"calculator-service/internal/middleware"
	"context"
	"time"

	pb "calculator-service/api/calculator/v1"
	"calculator-service/internal/biz"
	"calculator-service/internal/pkg/algorithm"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
)

// CalculatorService 计算器服务
type CalculatorService struct {
	pb.UnimplementedCalculatorServiceServer

	salaryUc *biz.SalaryUsecase
	log      *log.Helper
}

// NewCalculatorService 创建计算器服务
func NewCalculatorService(salaryUc *biz.SalaryUsecase, logger log.Logger) *CalculatorService {
	return &CalculatorService{
		salaryUc: salaryUc,
		log:      log.NewHelper(log.With(logger, "module", "service/calculator")),
	}
}

// CalculateSalary 计算月度五险一金和个税
func (s *CalculatorService) CalculateSalary(ctx context.Context, req *pb.CalculateSalaryRequest) (*pb.CalculateSalaryReply, error) {
	// 验证请求
	if req.CityCode == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "city_code is required")
	}
	if req.BaseSalary <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "base_salary must be positive")
	}
	if req.Month < 1 || req.Month > 12 {
		return nil, errors.BadRequest("INVALID_PARAMS", "month must be 1-12")
	}
	if req.HousingFundRate < 0 || req.HousingFundRate > 0.12 {
		return nil, errors.BadRequest("INVALID_PARAMS", "housing_fund_rate must be 0-0.12")
	}
	
	// 构建计算输入
	input := &algorithm.CalculateInput{
		BaseSalary:      float64(req.BaseSalary),
		Bonus:           float64(getFloat32OrDefault(req.Bonus, 0)),
		OtherIncome:     float64(getFloat32OrDefault(req.OtherIncome, 0)),
		Month:           int(req.Month),
		HousingFundRate: float64(req.HousingFundRate),
	}
	
	// 可选项
	if req.HasSupplementaryFund != nil && *req.HasSupplementaryFund {
		input.HasSupplementaryFund = true
		if req.SupplementaryFundRate != nil {
			input.SupplementaryFundRate = float64(*req.SupplementaryFundRate)
		}
	}
	
	if req.HasAnnuity != nil && *req.HasAnnuity {
		input.HasAnnuity = true
		if req.AnnuityRate != nil {
			input.AnnuityRate = float64(*req.AnnuityRate)
		}
	}
	
	// 年终奖
	if req.YearEndBonus != nil && *req.YearEndBonus > 0 {
		input.YearEndBonus = float64(*req.YearEndBonus)
		if req.YearEndBonusType != nil {
			input.YearEndBonusCalculateType = *req.YearEndBonusType
		} else {
			input.YearEndBonusCalculateType = "separate" // 默认单独计税
		}
	}
	
	// 累计数据
	if req.AccumulatedSalary != nil {
		input.AccumulatedSalary = float64(*req.AccumulatedSalary)
	}
	if req.AccumulatedTax != nil {
		input.AccumulatedTax = float64(*req.AccumulatedTax)
	}
	
	// 调用业务层计算
	output, err := s.salaryUc.CalculateSalary(ctx, input, req.CityCode)
	if err != nil {
		s.log.Errorf("calculate salary error: %v", err)
		if err == biz.ErrCityRatesNotFound {
			return nil, errors.NotFound("CITY_RATES_NOT_FOUND", "城市费率未找到")
		}
		return nil, errors.InternalServer("CALCULATE_FAILED", err.Error())
	}
	
	// 转换为 proto 响应
	return &pb.CalculateSalaryReply{
		Detail: outputToProtoDetail(output),
	}, nil
}

// SaveSalaryRecord 保存薪资计算记录
func (s *CalculatorService) SaveSalaryRecord(ctx context.Context, req *pb.SaveSalaryRecordRequest) (*pb.SaveSalaryRecordReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}
	
	// 验证请求
	if req.CityCode == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "city_code is required")
	}
	if req.Year < 2020 || req.Year > 2100 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid year")
	}
	if req.Month < 1 || req.Month > 12 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid month")
	}
	if req.Detail == nil {
		return nil, errors.BadRequest("INVALID_PARAMS", "detail is required")
	}
	
	// 转换为算法输出格式
	output := protoDetailToOutput(req.Detail)
	
	// 保存记录
	record, err := s.salaryUc.SaveSalaryRecord(ctx, userID, req.CityCode, int(req.Year), int(req.Month), output)
	if err != nil {
		s.log.Errorf("save salary record error: %v", err)
		return nil, errors.InternalServer("SAVE_FAILED", err.Error())
	}
	
	return &pb.SaveSalaryRecordReply{
		RecordId: record.ID,
		Message:  "保存成功",
	}, nil
}

// GetSalaryRecords 获取薪资计算历史
func (s *CalculatorService) GetSalaryRecords(ctx context.Context, req *pb.GetSalaryRecordsRequest) (*pb.GetSalaryRecordsReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}
	
	// 提取年份和月份
	var year, month *int
	if req.Year != nil {
		y := int(*req.Year)
		year = &y
	}
	if req.Month != nil {
		m := int(*req.Month)
		month = &m
	}
	
	limit := int32(10) // 默认10条
	if req.Limit != nil && *req.Limit > 0 {
		limit = *req.Limit
	}
	
	// 调用业务层
	records, total, err := s.salaryUc.GetSalaryRecords(ctx, userID, year, month, limit)
	if err != nil {
		s.log.Errorf("get salary records error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	// 转换为 proto 响应
	pbRecords := make([]*pb.SalaryRecord, 0, len(records))
	for _, record := range records {
		pbRecords = append(pbRecords, &pb.SalaryRecord{
			Id:        record.ID,
			UserId:    record.UserID,
			CityCode:  record.CityCode,
			Year:      int32(record.Year),
			Month:     int32(record.Month),
			Detail:    recordToProtoDetail(record),
			CreatedAt: record.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		})
	}
	
	return &pb.GetSalaryRecordsReply{
		Records:    pbRecords,
		TotalCount: int32(total),
	}, nil
}

// GetCityRates 获取城市费率
func (s *CalculatorService) GetCityRates(ctx context.Context, req *pb.GetCityRatesRequest) (*pb.GetCityRatesReply, error) {
	if req.CityCode == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "city_code is required")
	}
	
	var year *int
	if req.Year != nil {
		y := int(*req.Year)
		year = &y
	}
	
	// 调用业务层
	rates, err := s.salaryUc.GetCityRates(ctx, req.CityCode, year)
	if err != nil {
		s.log.Errorf("get city rates error: %v", err)
		if err == biz.ErrCityRatesNotFound {
			return nil, errors.NotFound("CITY_RATES_NOT_FOUND", "城市费率未找到")
		}
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	// 转换为 proto 响应
	return &pb.GetCityRatesReply{
		Rates: &pb.CityRates{
			CityCode:                 rates.CityCode,
			CityName:                 rates.CityName,
			Year:                     int32(rates.Year),
			BaseMin:                  float32(rates.BaseMin),
			BaseMax:                  float32(rates.BaseMax),
			PensionPersonalRate:      float32(rates.PensionPersonalRate),
			PensionCompanyRate:       float32(rates.PensionCompanyRate),
			MedicalPersonalRate:      float32(rates.MedicalPersonalRate),
			MedicalCompanyRate:       float32(rates.MedicalCompanyRate),
			UnemploymentPersonalRate: float32(rates.UnemploymentPersonalRate),
			UnemploymentCompanyRate:  float32(rates.UnemploymentCompanyRate),
			InjuryCompanyRate:        float32(rates.InjuryCompanyRate),
			MaternityCompanyRate:     float32(rates.MaternityCompanyRate),
			HousingFundRateMin:       float32(rates.HousingFundRateMin),
			HousingFundRateMax:       float32(rates.HousingFundRateMax),
		},
	}, nil
}

// GetYearSummary 获取年度薪资汇总
func (s *CalculatorService) GetYearSummary(ctx context.Context, req *pb.GetYearSummaryRequest) (*pb.GetYearSummaryReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}
	
	if req.Year < 2020 || req.Year > 2100 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid year")
	}
	
	// 调用业务层
	summary, err := s.salaryUc.GetYearSummary(ctx, userID, int(req.Year))
	if err != nil {
		s.log.Errorf("get year summary error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	// 转换月度汇总
	monthlySum := make([]*pb.MonthlySummary, 0, len(summary.MonthlySummary))
	for _, ms := range summary.MonthlySummary {
		monthlySum = append(monthlySum, &pb.MonthlySummary{
			Month:             int32(ms.Month),
			Income:            float32(ms.Income),
			PersonalInsurance: float32(ms.PersonalInsurance),
			Tax:               float32(ms.Tax),
			NetSalary:         float32(ms.NetSalary),
		})
	}
	
	// 转换为 proto 响应
	return &pb.GetYearSummaryReply{
		Summary: &pb.YearSummary{
			Year:                   int32(summary.Year),
			TotalIncome:            float32(summary.TotalIncome),
			TotalPersonalInsurance: float32(summary.TotalPersonalInsurance),
			TotalCompanyInsurance:  float32(summary.TotalCompanyInsurance),
			TotalTax:               float32(summary.TotalTax),
			TotalNetSalary:         float32(summary.TotalNetSalary),
			MonthCount:             int32(summary.MonthCount),
			MonthlySummary:         monthlySum,
		},
	}, nil
}

// 辅助函数

func getFloat32OrDefault(value *float32, defaultValue float32) float32 {
	if value == nil {
		return defaultValue
	}
	return *value
}

func outputToProtoDetail(output *algorithm.CalculateOutput) *pb.SalaryDetail {
	detail := &pb.SalaryDetail{
		BaseSalary:   float32(output.BaseSalary),
		Bonus:        float32(output.Bonus),
		TotalIncome:  float32(output.TotalIncome),
		
		PersonalInsurance: &pb.InsuranceDetail{
			Pension:          float32(output.PersonalPension),
			Medical:          float32(output.PersonalMedical),
			Unemployment:     float32(output.PersonalUnemployment),
			HousingFund:      float32(output.PersonalHousingFund),
			SupplementaryFund: float32(output.PersonalSupplementaryFund),
			Annuity:          float32(output.PersonalAnnuity),
			Total:            float32(output.PersonalInsuranceTotal),
		},
		
		CompanyInsurance: &pb.InsuranceDetail{
			Pension:          float32(output.CompanyPension),
			Medical:          float32(output.CompanyMedical),
			Unemployment:     float32(output.CompanyUnemployment),
			Injury:           float32(output.CompanyInjury),
			Maternity:        float32(output.CompanyMaternity),
			HousingFund:      float32(output.CompanyHousingFund),
			SupplementaryFund: float32(output.CompanySupplementaryFund),
			Annuity:          float32(output.CompanyAnnuity),
			Total:            float32(output.CompanyInsuranceTotal),
		},
		
		TaxableIncome:  float32(output.TaxableIncome),
		PersonalTax:    float32(output.PersonalTax),
		AccumulatedTax: float32(output.AccumulatedTax),
		NetSalary:      float32(output.NetSalary),
		InsuranceBase:  float32(output.InsuranceBase),
	}
	
	if output.YearEndBonusTax > 0 {
		bonusTax := float32(output.YearEndBonusTax)
		bonusNet := float32(output.YearEndBonusNet)
		detail.YearEndBonusTax = &bonusTax
		detail.YearEndBonusNet = &bonusNet
	}
	
	return detail
}

func protoDetailToOutput(detail *pb.SalaryDetail) *algorithm.CalculateOutput {
	output := &algorithm.CalculateOutput{
		BaseSalary:   float64(detail.BaseSalary),
		Bonus:        float64(detail.Bonus),
		TotalIncome:  float64(detail.TotalIncome),
		
		PersonalPension:       float64(detail.PersonalInsurance.Pension),
		PersonalMedical:       float64(detail.PersonalInsurance.Medical),
		PersonalUnemployment:  float64(detail.PersonalInsurance.Unemployment),
		PersonalHousingFund:   float64(detail.PersonalInsurance.HousingFund),
		PersonalSupplementaryFund: float64(detail.PersonalInsurance.SupplementaryFund),
		PersonalAnnuity:       float64(detail.PersonalInsurance.Annuity),
		PersonalInsuranceTotal: float64(detail.PersonalInsurance.Total),
		
		CompanyPension:        float64(detail.CompanyInsurance.Pension),
		CompanyMedical:        float64(detail.CompanyInsurance.Medical),
		CompanyUnemployment:   float64(detail.CompanyInsurance.Unemployment),
		CompanyInjury:         float64(detail.CompanyInsurance.Injury),
		CompanyMaternity:      float64(detail.CompanyInsurance.Maternity),
		CompanyHousingFund:    float64(detail.CompanyInsurance.HousingFund),
		CompanySupplementaryFund: float64(detail.CompanyInsurance.SupplementaryFund),
		CompanyAnnuity:        float64(detail.CompanyInsurance.Annuity),
		CompanyInsuranceTotal: float64(detail.CompanyInsurance.Total),
		
		TaxableIncome:  float64(detail.TaxableIncome),
		PersonalTax:    float64(detail.PersonalTax),
		AccumulatedTax: float64(detail.AccumulatedTax),
		NetSalary:      float64(detail.NetSalary),
		InsuranceBase:  float64(detail.InsuranceBase),
	}
	
	if detail.YearEndBonusTax != nil {
		output.YearEndBonusTax = float64(*detail.YearEndBonusTax)
	}
	if detail.YearEndBonusNet != nil {
		output.YearEndBonusNet = float64(*detail.YearEndBonusNet)
	}
	
	return output
}

func recordToProtoDetail(record *biz.SalaryRecord) *pb.SalaryDetail {
	return &pb.SalaryDetail{
		BaseSalary:   float32(record.BaseSalary),
		Bonus:        float32(record.Bonus),
		TotalIncome:  float32(record.TotalIncome),
		
		PersonalInsurance: &pb.InsuranceDetail{
			Pension:          float32(record.PersonalPension),
			Medical:          float32(record.PersonalMedical),
			Unemployment:     float32(record.PersonalUnemployment),
			HousingFund:      float32(record.PersonalHousingFund),
			SupplementaryFund: float32(record.PersonalSupplementaryFund),
			Annuity:          float32(record.PersonalAnnuity),
			Total:            float32(record.PersonalInsuranceTotal),
		},
		
		CompanyInsurance: &pb.InsuranceDetail{
			Pension:          float32(record.CompanyPension),
			Medical:          float32(record.CompanyMedical),
			Unemployment:     float32(record.CompanyUnemployment),
			Injury:           float32(record.CompanyInjury),
			Maternity:        float32(record.CompanyMaternity),
			HousingFund:      float32(record.CompanyHousingFund),
			SupplementaryFund: float32(record.CompanySupplementaryFund),
			Annuity:          float32(record.CompanyAnnuity),
			Total:            float32(record.CompanyInsuranceTotal),
		},
		
		TaxableIncome:  float32(record.TaxableIncome),
		PersonalTax:    float32(record.PersonalTax),
		AccumulatedTax: float32(record.AccumulatedTax),
		NetSalary:      float32(record.NetSalary),
		InsuranceBase:  float32(record.InsuranceBase),
	}
}

// GetMultiYearComparison 获取多年度对比
func (s *CalculatorService) GetMultiYearComparison(ctx context.Context, req *pb.GetMultiYearComparisonRequest) (*pb.GetMultiYearComparisonReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}
	
	if len(req.Years) == 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "at least one year is required")
	}
	
	// 转换为 int
	years := make([]int, len(req.Years))
	for i, y := range req.Years {
		years[i] = int(y)
	}
	
	// 调用业务层
	comparisons, err := s.salaryUc.GetMultiYearComparison(ctx, userID, years)
	if err != nil {
		s.log.Errorf("get multi year comparison error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	// 转换为 proto 响应
	pbComparisons := make([]*pb.YearComparison, 0, len(comparisons))
	for _, comp := range comparisons {
		pbComparisons = append(pbComparisons, &pb.YearComparison{
			Year:                   int32(comp.Year),
			TotalIncome:            float32(comp.TotalIncome),
			TotalPersonalInsurance: float32(comp.TotalPersonalInsurance),
			TotalTax:               float32(comp.TotalTax),
			TotalNetSalary:         float32(comp.TotalNetSalary),
			AverageMonthlyIncome:   float32(comp.AverageMonthlyIncome),
			AverageMonthlyNet:      float32(comp.AverageMonthlyNet),
			RecordCount:            int32(comp.RecordCount),
		})
	}
	
	return &pb.GetMultiYearComparisonReply{
		Comparisons: pbComparisons,
	}, nil
}

// GetInsuranceBreakdown 获取五险一金明细统计
func (s *CalculatorService) GetInsuranceBreakdown(ctx context.Context, req *pb.GetInsuranceBreakdownRequest) (*pb.GetInsuranceBreakdownReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}
	
	if req.Year < 2020 || req.Year > 2100 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid year")
	}
	
	var month *int
	if req.Month != nil {
		m := int(*req.Month)
		if m < 1 || m > 12 {
			return nil, errors.BadRequest("INVALID_PARAMS", "invalid month")
		}
		month = &m
	}
	
	// 调用业务层
	breakdown, err := s.salaryUc.GetInsuranceBreakdown(ctx, userID, int(req.Year), month)
	if err != nil {
		s.log.Errorf("get insurance breakdown error: %v", err)
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	// 转换月度明细
	monthlyBreakdown := make([]*pb.MonthlyInsuranceBreakdown, 0, len(breakdown.MonthlyBreakdown))
	for _, mb := range breakdown.MonthlyBreakdown {
		monthlyBreakdown = append(monthlyBreakdown, &pb.MonthlyInsuranceBreakdown{
			Month: int32(mb.Month),
			Personal: &pb.InsuranceDetail{
				Pension:          float32(mb.Personal.Pension),
				Medical:          float32(mb.Personal.Medical),
				Unemployment:     float32(mb.Personal.Unemployment),
				HousingFund:      float32(mb.Personal.HousingFund),
				SupplementaryFund: float32(mb.Personal.SupplementaryFund),
				Annuity:          float32(mb.Personal.Annuity),
				Total:            float32(mb.Personal.Total),
			},
			Company: &pb.InsuranceDetail{
				Pension:          float32(mb.Company.Pension),
				Medical:          float32(mb.Company.Medical),
				Unemployment:     float32(mb.Company.Unemployment),
				Injury:           float32(mb.Company.Injury),
				Maternity:        float32(mb.Company.Maternity),
				HousingFund:      float32(mb.Company.HousingFund),
				SupplementaryFund: float32(mb.Company.SupplementaryFund),
				Annuity:          float32(mb.Company.Annuity),
				Total:            float32(mb.Company.Total),
			},
		})
	}
	
	// 转换为 proto 响应
	return &pb.GetInsuranceBreakdownReply{
		Breakdown: &pb.InsuranceBreakdown{
			PersonalPensionTotal:         float32(breakdown.PersonalPensionTotal),
			PersonalMedicalTotal:         float32(breakdown.PersonalMedicalTotal),
			PersonalUnemploymentTotal:    float32(breakdown.PersonalUnemploymentTotal),
			PersonalHousingFundTotal:     float32(breakdown.PersonalHousingFundTotal),
			PersonalSupplementaryFundTotal: float32(breakdown.PersonalSupplementaryFundTotal),
			PersonalAnnuityTotal:         float32(breakdown.PersonalAnnuityTotal),
			
			CompanyPensionTotal:          float32(breakdown.CompanyPensionTotal),
			CompanyMedicalTotal:          float32(breakdown.CompanyMedicalTotal),
			CompanyUnemploymentTotal:     float32(breakdown.CompanyUnemploymentTotal),
			CompanyInjuryTotal:           float32(breakdown.CompanyInjuryTotal),
			CompanyMaternityTotal:        float32(breakdown.CompanyMaternityTotal),
			CompanyHousingFundTotal:      float32(breakdown.CompanyHousingFundTotal),
			CompanySupplementaryFundTotal: float32(breakdown.CompanySupplementaryFundTotal),
			CompanyAnnuityTotal:          float32(breakdown.CompanyAnnuityTotal),
			
			MonthlyBreakdown:             monthlyBreakdown,
		},
	}, nil
}

// ExportYearData 导出年度数据
func (s *CalculatorService) ExportYearData(ctx context.Context, req *pb.ExportYearDataRequest) (*pb.ExportYearDataReply, error) {
	// 从 context 中获取用户 ID
	userID, ok := middleware.GetUserID(ctx)
	if !ok {
		return nil, errors.Unauthorized("UNAUTHORIZED", "user not authenticated")
	}
	
	if req.Year < 2020 || req.Year > 2100 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid year")
	}
	
	// 调用业务层
	downloadURL, fileName, err := s.salaryUc.GenerateExportData(ctx, userID, int(req.Year))
	if err != nil {
		s.log.Errorf("generate export data error: %v", err)
		if err.Error() == "no records found for export" {
			return nil, errors.NotFound("NO_RECORDS", "没有找到可导出的记录")
		}
		return nil, errors.InternalServer("EXPORT_FAILED", err.Error())
	}
	
	// 计算过期时间（24小时后）
	expiresAt := time.Now().Add(24 * time.Hour).Format(time.RFC3339)
	
	return &pb.ExportYearDataReply{
		DownloadUrl: downloadURL,
		FileName:    fileName,
		FileSize:    0, // 简化处理，实际应该返回文件大小
		ExpiresAt:   expiresAt,
	}, nil
}