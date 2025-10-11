-- ============================================
-- Calculator Backend - 初始化数据
-- ============================================
-- 创建日期: 2025-09-30
-- 用途: 插入初始数据（城市五险一金费率等）
-- ============================================

-- ============================================
-- 城市五险一金费率数据（2025年）
-- ============================================

-- 北京市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '110000', '北京市', 2025,
    6326.00, 31884.00,
    0.0800, 0.1600,
    0.0200, 0.0980,
    0.0050, 0.0050,
    0.0020,
    0.0500, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- 上海市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '310000', '上海市', 2025,
    7310.00, 36549.00,
    0.0800, 0.1600,
    0.0200, 0.0950,
    0.0050, 0.0050,
    0.0016,
    0.0500, 0.0700
) ON CONFLICT (city_code, year) DO NOTHING;

-- 广州市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '440100', '广州市', 2025,
    5284.00, 33786.00,
    0.0800, 0.1400,
    0.0200, 0.0550,
    0.0020, 0.0048,
    0.0020,
    0.0500, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- 深圳市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '440300', '深圳市', 2025,
    2360.00, 37014.00,
    0.0800, 0.1400,
    0.0200, 0.0550,
    0.0030, 0.0070,
    0.0014,
    0.0500, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- 杭州市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '330100', '杭州市', 2025,
    4172.00, 26766.00,
    0.0800, 0.1400,
    0.0200, 0.0900,
    0.0050, 0.0050,
    0.0020,
    0.0500, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- 南京市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '320100', '南京市', 2025,
    4494.00, 27888.00,
    0.0800, 0.1600,
    0.0200, 0.0900,
    0.0050, 0.0050,
    0.0020,
    0.0800, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- 成都市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '510100', '成都市', 2025,
    4246.00, 25233.00,
    0.0800, 0.1600,
    0.0200, 0.0670,
    0.0040, 0.0060,
    0.0016,
    0.0600, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- 武汉市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '420100', '武汉市', 2025,
    4077.00, 24138.00,
    0.0800, 0.1600,
    0.0200, 0.0800,
    0.0030, 0.0070,
    0.0020,
    0.0800, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- 西安市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '610100', '西安市', 2025,
    4582.00, 22910.00,
    0.0800, 0.1600,
    0.0200, 0.0800,
    0.0030, 0.0070,
    0.0020,
    0.0500, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- 重庆市
INSERT INTO city_insurance_rates (
    city_code, city_name, year,
    base_min, base_max,
    pension_personal_rate, pension_company_rate,
    medical_personal_rate, medical_company_rate,
    unemployment_personal_rate, unemployment_company_rate,
    injury_company_rate,
    housing_fund_rate_min, housing_fund_rate_max
) VALUES (
    '500000', '重庆市', 2025,
    3699.00, 23308.00,
    0.0800, 0.1600,
    0.0200, 0.0850,
    0.0050, 0.0050,
    0.0020,
    0.0500, 0.1200
) ON CONFLICT (city_code, year) DO NOTHING;

-- ============================================
-- 完成
-- ============================================
SELECT 'Initial data inserted successfully!' AS message;
SELECT COUNT(*) AS city_count FROM city_insurance_rates WHERE year = 2025;