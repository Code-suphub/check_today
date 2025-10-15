-- ============================================
-- 插入北京市2025年社保和公积金费率配置
-- ============================================

INSERT INTO city_insurance_rates (
    city_code, 
    city_name, 
    year, 
    base_min, 
    base_max, 
    pension_personal_rate, 
    pension_company_rate, 
    medical_personal_rate, 
    medical_company_rate, 
    unemployment_personal_rate, 
    unemployment_company_rate, 
    injury_company_rate, 
    housing_fund_rate_min, 
    housing_fund_rate_max
) VALUES (
    'beijing',    -- 城市代码
    '北京',        -- 城市名称
    2025,          -- 年份
    6326.00,       -- 最低基数
    33891.00,      -- 最高基数
    0.0800,        -- 养老保险个人比例 8%
    0.1600,        -- 养老保险企业比例 16%
    0.0200,        -- 医疗保险个人比例 2%
    0.0980,        -- 医疗保险企业比例 9.8%
    0.0020,        -- 失业保险个人比例 0.2%
    0.0080,        -- 失业保险企业比例 0.8%
    0.0050,        -- 工伤保险企业比例 0.5%
    0.0500,        -- 公积金最低比例 5%
    0.1200         -- 公积金最高比例 12%
);

-- 验证插入
SELECT * FROM city_insurance_rates WHERE city_code = 'beijing' AND year = 2025;
