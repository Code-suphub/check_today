package service

import (
	"context"

	pb "calculator-service/api/calculator/v1"
	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/errors"
)

// ==================== 房贷计算 ====================

// CalculateMortgage 计算房贷
func (s *CalculatorService) CalculateMortgage(ctx context.Context, req *pb.CalculateMortgageRequest) (*pb.CalculateMortgageReply, error) {
	// 构建计算参数
	params := &biz.MortgageParams{
		CityCode:            req.CityCode,
		IsFirstHouse:        req.IsFirstHouse,
		HousePrice:          req.HousePrice,
		DownPayment:         req.DownPayment,
		ProvidentFundAmount: req.ProvidentFundAmount,
		CommercialAmount:    req.CommercialAmount,
		LoanYears:           req.LoanYears,
		RepaymentMethod:     req.RepaymentMethod,
	}
	
	// 用户自定义利率（可选）
	if req.ProvidentFundRate != nil {
		params.ProvidentFundRate = req.ProvidentFundRate
	}
	if req.CommercialRate != nil {
		params.CommercialRate = req.CommercialRate
	}
	
	// 调用业务层计算
	result, err := s.salaryUc.CalculateMortgage(ctx, params)
	if err != nil {
		return nil, errors.InternalServer("MORTGAGE_CALCULATION_FAILED", err.Error())
	}
	
	// 转换为Proto响应
	reply := &pb.CalculateMortgageReply{
		ProvidentFund: loanResultToProto(result.ProvidentFund),
		Commercial:    loanResultToProto(result.Commercial),
		Total:         loanResultToProto(result.Total),
		MonthlyDetails: monthlyDetailsToProto(result.MonthlyDetails),
		Message:       result.Message,
	}
	
	return reply, nil
}

// ==================== 配置管理 ====================

// GetMortgageConfig 获取城市房贷配置
func (s *CalculatorService) GetMortgageConfig(ctx context.Context, req *pb.GetMortgageConfigRequest) (*pb.GetMortgageConfigReply, error) {
	config, err := s.salaryUc.GetMortgageConfig(ctx, req.CityCode)
	if err != nil {
		return nil, errors.NotFound("MORTGAGE_CONFIG_NOT_FOUND", err.Error())
	}
	
	return mortgageConfigToProto(config), nil
}

// ListMortgageConfigs 获取所有城市房贷配置
func (s *CalculatorService) ListMortgageConfigs(ctx context.Context, req *pb.ListMortgageConfigsRequest) (*pb.ListMortgageConfigsReply, error) {
	page := int32(1)
	pageSize := int32(20)
	
	if req.Page != nil {
		page = *req.Page
	}
	if req.PageSize != nil {
		pageSize = *req.PageSize
	}
	
	configs, total, err := s.salaryUc.ListMortgageConfigs(ctx, page, pageSize)
	if err != nil {
		return nil, errors.InternalServer("LIST_MORTGAGE_CONFIGS_FAILED", err.Error())
	}
	
	pbConfigs := make([]*pb.GetMortgageConfigReply, 0, len(configs))
	for _, config := range configs {
		pbConfigs = append(pbConfigs, mortgageConfigToProto(config))
	}
	
	return &pb.ListMortgageConfigsReply{
		Configs: pbConfigs,
		Total:   int32(total),
	}, nil
}

// CreateMortgageConfig 创建城市房贷配置
func (s *CalculatorService) CreateMortgageConfig(ctx context.Context, req *pb.CreateMortgageConfigRequest) (*pb.CreateMortgageConfigReply, error) {
	config := &biz.MortgageConfig{
		CityName:    req.CityName,
		CityCode:    req.CityCode,
		FirstHouse:  protoToHouseTypeConfig(req.FirstHouse),
		SecondHouse: protoToHouseTypeConfig(req.SecondHouse),
	}
	
	createdConfig, err := s.salaryUc.CreateMortgageConfig(ctx, config)
	if err != nil {
		return nil, errors.InternalServer("CREATE_MORTGAGE_CONFIG_FAILED", err.Error())
	}
	
	return &pb.CreateMortgageConfigReply{
		Id:      createdConfig.ID,
		Message: "创建成功",
	}, nil
}

// UpdateMortgageConfig 更新城市房贷配置
func (s *CalculatorService) UpdateMortgageConfig(ctx context.Context, req *pb.UpdateMortgageConfigRequest) (*pb.UpdateMortgageConfigReply, error) {
	config := &biz.MortgageConfig{}
	
	if req.CityName != nil {
		config.CityName = *req.CityName
	}
	if req.CityCode != nil {
		config.CityCode = *req.CityCode
	}
	if req.FirstHouse != nil {
		config.FirstHouse = protoToHouseTypeConfig(req.FirstHouse)
	}
	if req.SecondHouse != nil {
		config.SecondHouse = protoToHouseTypeConfig(req.SecondHouse)
	}
	
	err := s.salaryUc.UpdateMortgageConfig(ctx, req.Id, config)
	if err != nil {
		return nil, errors.InternalServer("UPDATE_MORTGAGE_CONFIG_FAILED", err.Error())
	}
	
	return &pb.UpdateMortgageConfigReply{
		Message: "更新成功",
	}, nil
}

// DeleteMortgageConfig 删除城市房贷配置
func (s *CalculatorService) DeleteMortgageConfig(ctx context.Context, req *pb.DeleteMortgageConfigRequest) (*pb.DeleteMortgageConfigReply, error) {
	err := s.salaryUc.DeleteMortgageConfig(ctx, req.Id)
	if err != nil {
		return nil, errors.InternalServer("DELETE_MORTGAGE_CONFIG_FAILED", err.Error())
	}
	
	return &pb.DeleteMortgageConfigReply{
		Message: "删除成功",
	}, nil
}

// ==================== 辅助转换函数 ====================

// loanResultToProto 转换贷款结果为Proto
func loanResultToProto(result *biz.LoanResult) *pb.MortgageResult {
	if result == nil {
		return &pb.MortgageResult{}
	}
	
	return &pb.MortgageResult{
		LoanAmount:     result.LoanAmount,
		MonthlyPayment: result.MonthlyPayment,
		TotalPayment:   result.TotalPayment,
		TotalInterest:  result.TotalInterest,
		TotalPrincipal: result.TotalPrincipal,
	}
}

// monthlyDetailsToProto 转换每月还款明细为Proto
func monthlyDetailsToProto(details []*biz.MonthlyPaymentDetail) []*pb.MonthlyPayment {
	pbDetails := make([]*pb.MonthlyPayment, 0, len(details))
	for _, detail := range details {
		pbDetails = append(pbDetails, &pb.MonthlyPayment{
			Month:     detail.Month,
			Payment:   detail.Payment,
			Principal: detail.Principal,
			Interest:  detail.Interest,
			Remaining: detail.Remaining,
		})
	}
	return pbDetails
}

// mortgageConfigToProto 转换配置为Proto
func mortgageConfigToProto(config *biz.MortgageConfig) *pb.GetMortgageConfigReply {
	return &pb.GetMortgageConfigReply{
		Id:          config.ID,
		CityName:    config.CityName,
		CityCode:    config.CityCode,
		FirstHouse:  houseTypeConfigToProto(config.FirstHouse),
		SecondHouse: houseTypeConfigToProto(config.SecondHouse),
	}
}

// houseTypeConfigToProto 转换房屋类型配置为Proto
func houseTypeConfigToProto(config *biz.HouseTypeConfig) *pb.HouseTypeConfig {
	if config == nil {
		return nil
	}
	
	return &pb.HouseTypeConfig{
		ProvidentFund: loanConfigToProto(config.ProvidentFund),
		Commercial:    loanConfigToProto(config.Commercial),
	}
}

// loanConfigToProto 转换贷款配置为Proto
func loanConfigToProto(config *biz.LoanConfig) *pb.LoanConfig {
	if config == nil {
		return nil
	}
	
	return &pb.LoanConfig{
		MaxLoanAmount: config.MaxLoanAmount,
		MaxLoanRatio:  config.MaxLoanRatio,
		InterestRate:  config.InterestRate,
		Description:   config.Description,
	}
}

// protoToHouseTypeConfig Proto转换为房屋类型配置
func protoToHouseTypeConfig(pb *pb.HouseTypeConfig) *biz.HouseTypeConfig {
	if pb == nil {
		return nil
	}
	
	return &biz.HouseTypeConfig{
		ProvidentFund: protoToLoanConfig(pb.ProvidentFund),
		Commercial:    protoToLoanConfig(pb.Commercial),
	}
}

// protoToLoanConfig Proto转换为贷款配置
func protoToLoanConfig(pb *pb.LoanConfig) *biz.LoanConfig {
	if pb == nil {
		return nil
	}
	
	return &biz.LoanConfig{
		MaxLoanAmount: pb.MaxLoanAmount,
		MaxLoanRatio:  pb.MaxLoanRatio,
		InterestRate:  pb.InterestRate,
		Description:   pb.Description,
	}
}
