-- 插入所有城市税率配置到config表

-- 1. 北京市 (110000)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "110000",
    "city_name": "北京市",
    "year": 2025,
    "base_min": 6326,
    "base_max": 31884,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.098,
    "unemployment_personal_rate": 0.005,
    "unemployment_company_rate": 0.005,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');

-- 2. 上海市 (310000)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "310000",
    "city_name": "上海市",
    "year": 2025,
    "base_min": 7310,
    "base_max": 36549,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.095,
    "unemployment_personal_rate": 0.005,
    "unemployment_company_rate": 0.005,
    "injury_company_rate": 0.0016,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.07
}');

-- 3. 南京市 (320100)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "320100",
    "city_name": "南京市",
    "year": 2025,
    "base_min": 4494,
    "base_max": 27888,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.09,
    "unemployment_personal_rate": 0.005,
    "unemployment_company_rate": 0.005,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.08,
    "housing_fund_rate_max": 0.12
}');

-- 4. 杭州市 (330100)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "330100",
    "city_name": "杭州市",
    "year": 2025,
    "base_min": 4172,
    "base_max": 26766,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.14,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.09,
    "unemployment_personal_rate": 0.005,
    "unemployment_company_rate": 0.005,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');

-- 5. 武汉市 (420100)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "420100",
    "city_name": "武汉市",
    "year": 2025,
    "base_min": 4077,
    "base_max": 24138,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.08,
    "unemployment_personal_rate": 0.003,
    "unemployment_company_rate": 0.007,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.08,
    "housing_fund_rate_max": 0.12
}');

-- 6. 广州市 (440100)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "440100",
    "city_name": "广州市",
    "year": 2025,
    "base_min": 5284,
    "base_max": 33786,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.14,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.055,
    "unemployment_personal_rate": 0.002,
    "unemployment_company_rate": 0.0048,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');

-- 7. 深圳市 (440300)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "440300",
    "city_name": "深圳市",
    "year": 2025,
    "base_min": 2360,
    "base_max": 37014,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.14,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.055,
    "unemployment_personal_rate": 0.003,
    "unemployment_company_rate": 0.007,
    "injury_company_rate": 0.0014,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');

-- 8. 重庆市 (500000)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "500000",
    "city_name": "重庆市",
    "year": 2025,
    "base_min": 3699,
    "base_max": 23308,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.085,
    "unemployment_personal_rate": 0.005,
    "unemployment_company_rate": 0.005,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');

-- 9. 成都市 (510100)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "510100",
    "city_name": "成都市",
    "year": 2025,
    "base_min": 4246,
    "base_max": 25233,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.067,
    "unemployment_personal_rate": 0.004,
    "unemployment_company_rate": 0.006,
    "injury_company_rate": 0.0016,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.06,
    "housing_fund_rate_max": 0.12
}');

-- 10. 西安市 (610100)
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "610100",
    "city_name": "西安市",
    "year": 2025,
    "base_min": 4582,
    "base_max": 22910,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.08,
    "unemployment_personal_rate": 0.003,
    "unemployment_company_rate": 0.007,
    "injury_company_rate": 0.002,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');

-- 11. 北京 (beijing) - 兼容老版本
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "beijing",
    "city_name": "北京",
    "year": 2025,
    "base_min": 6326,
    "base_max": 33891,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.098,
    "unemployment_personal_rate": 0.002,
    "unemployment_company_rate": 0.008,
    "injury_company_rate": 0.005,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');

-- 12. 全国通用 (default) - 默认税率
INSERT INTO config (category, calculator, config_data) VALUES
('insurance_calculation', 'city_rates', '{
    "city_code": "default",
    "city_name": "全国通用",
    "year": 2025,
    "base_min": 3000,
    "base_max": 30000,
    "pension_personal_rate": 0.08,
    "pension_company_rate": 0.16,
    "medical_personal_rate": 0.02,
    "medical_company_rate": 0.08,
    "unemployment_personal_rate": 0.005,
    "unemployment_company_rate": 0.005,
    "injury_company_rate": 0.005,
    "maternity_company_rate": 0,
    "housing_fund_rate_min": 0.05,
    "housing_fund_rate_max": 0.12
}');
