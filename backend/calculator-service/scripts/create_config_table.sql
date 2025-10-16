-- 创建统一配置表
CREATE TABLE IF NOT EXISTS config (
    id BIGSERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL, -- 大类，如：tax_calculation, insurance_calculation
    calculator VARCHAR(50) NOT NULL, -- 计算器名称，如：personal_income_tax, city_rates
    config_data JSONB NOT NULL, -- 配置信息JSON数据
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    delete_at TIMESTAMP WITH TIME ZONE NULL -- 软删除时间
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_config_category_calculator ON config(category, calculator);
CREATE INDEX IF NOT EXISTS idx_config_delete_at ON config(delete_at);
CREATE INDEX IF NOT EXISTS idx_config_create_time ON config(create_time);

-- 创建更新时间触发器（如果不存在）
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
        CREATE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $func$
        BEGIN
            NEW.update_time = CURRENT_TIMESTAMP;
            RETURN NEW;
        END;
        $func$ language 'plpgsql';
    END IF;
END
$$;

-- 删除已存在的触发器
DROP TRIGGER IF EXISTS update_config_updated_at ON config;

-- 创建触发器
CREATE TRIGGER update_config_updated_at 
BEFORE UPDATE ON config 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 插入默认个税阶梯配置数据
INSERT INTO config (category, calculator, config_data) VALUES 
('tax_calculation', 'personal_income_tax', '{
    "id": 1,
    "category": "tax_calculation",
    "sub_category": "personal_income_tax",
    "name": "第一级",
    "bracket_order": 1,
    "min_income": 0,
    "max_income": 36000,
    "tax_rate": 0.03,
    "quick_deduction": 0,
    "description": "不超过36000元的部分",
    "year": 2025,
    "status": "active"
}'),
('tax_calculation', 'personal_income_tax', '{
    "id": 2,
    "category": "tax_calculation",
    "sub_category": "personal_income_tax",
    "name": "第二级",
    "bracket_order": 2,
    "min_income": 36000,
    "max_income": 144000,
    "tax_rate": 0.1,
    "quick_deduction": 2520,
    "description": "超过36000元至144000元的部分",
    "year": 2025,
    "status": "active"
}'),
('tax_calculation', 'personal_income_tax', '{
    "id": 3,
    "category": "tax_calculation",
    "sub_category": "personal_income_tax",
    "name": "第三级",
    "bracket_order": 3,
    "min_income": 144000,
    "max_income": 300000,
    "tax_rate": 0.2,
    "quick_deduction": 16920,
    "description": "超过144000元至300000元的部分",
    "year": 2025,
    "status": "active"
}'),
('tax_calculation', 'personal_income_tax', '{
    "id": 4,
    "category": "tax_calculation",
    "sub_category": "personal_income_tax",
    "name": "第四级",
    "bracket_order": 4,
    "min_income": 300000,
    "max_income": 420000,
    "tax_rate": 0.25,
    "quick_deduction": 31920,
    "description": "超过300000元至420000元的部分",
    "year": 2025,
    "status": "active"
}'),
('tax_calculation', 'personal_income_tax', '{
    "id": 5,
    "category": "tax_calculation",
    "sub_category": "personal_income_tax",
    "name": "第五级",
    "bracket_order": 5,
    "min_income": 420000,
    "max_income": 660000,
    "tax_rate": 0.3,
    "quick_deduction": 52920,
    "description": "超过420000元至660000元的部分",
    "year": 2025,
    "status": "active"
}'),
('tax_calculation', 'personal_income_tax', '{
    "id": 6,
    "category": "tax_calculation",
    "sub_category": "personal_income_tax",
    "name": "第六级",
    "bracket_order": 6,
    "min_income": 660000,
    "max_income": 960000,
    "tax_rate": 0.35,
    "quick_deduction": 85920,
    "description": "超过660000元至960000元的部分",
    "year": 2025,
    "status": "active"
}'),
('tax_calculation', 'personal_income_tax', '{
    "id": 7,
    "category": "tax_calculation",
    "sub_category": "personal_income_tax",
    "name": "第七级",
    "bracket_order": 7,
    "min_income": 960000,
    "max_income": -1,
    "tax_rate": 0.45,
    "quick_deduction": 181920,
    "description": "超过960000元的部分",
    "year": 2025,
    "status": "active"
}');

-- 插入默认城市税率配置
INSERT INTO config (category, calculator, config_data) VALUES 
('insurance_calculation', 'city_rates', '{
    "id": 1,
    "city_code": "BJ",
    "city_name": "北京",
    "year": 2025,
    "base_min": 7000,
    "base_max": 35000,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.095,
    "unemployment_personal_rate": 0.005,
    "unemployment_company_rate": 0.005,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0.008,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}'),
('insurance_calculation', 'city_rates', '{
    "id": 2,
    "city_code": "SH",
    "city_name": "上海",
    "year": 2025,
    "base_min": 7310,
    "base_max": 36549,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.095,
    "unemployment_personal_rate": 0.005,
    "unemployment_company_rate": 0.005,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0.008,
    "housing_fund_rate_min": 0.07,
    "housing_fund_rate_max": 0.12
}'),
('insurance_calculation', 'city_rates', '{
    "id": 3,
    "city_code": "GZ",
    "city_name": "广州",
    "year": 2025,
    "base_min": 4588,
    "base_max": 35692,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.14,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.065,
    "unemployment_personal_rate": 0.002,
    "unemployment_company_rate": 0.006,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0.0085,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}'),
('insurance_calculation', 'city_rates', '{
    "id": 4,
    "city_code": "SZ",
    "city_name": "深圳",
    "year": 2025,
    "base_min": 2360,
    "base_max": 37446,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.13,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.045,
    "unemployment_personal_rate": 0.003,
    "unemployment_company_rate": 0.007,
    "injury_company_rate": 0.0014,
    "maternity_company_rate": 0.0045,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');

-- ==================== 经期预测配置 ====================
-- 插入默认的经期预测配置
INSERT INTO config (category, calculator, config_data) VALUES
('menstrual_prediction', 'menstrual_config', '{
    "default_period_length": 5,
    "default_cycle_length": 28,
    "fertile_days_before": 5,
    "fertile_days_after": 1,
    "safe_period_ratio_before": 40,
    "safe_period_ratio_after": 60,
    "description": "经期预测默认配置：经期5天，周期28天，排卵日前5天后1天为易孕期，前安全期占40%，后安全期占60%"
}')
ON CONFLICT DO NOTHING;