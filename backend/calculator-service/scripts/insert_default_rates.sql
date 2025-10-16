-- 插入默认城市费率（全国通用标准）
-- city_code='default' 作为默认费率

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
)
VALUES (
    'default',           -- 默认城市代码
    '全国通用',         -- 城市名称
    2025,                -- 年份
    3000.00,            -- 缴费基数下限（全国通用参考值）
    30000.00,           -- 缴费基数上限（全国通用参考值）
    0.0800,             -- 养老保险-个人费率 8%
    0.1600,             -- 养老保险-企业费率 16%
    0.0200,             -- 医疗保险-个人费率 2%
    0.0800,             -- 医疗保险-企业费率 8%
    0.0050,             -- 失业保险-个人费率 0.5%
    0.0050,             -- 失业保险-企业费率 0.5%
    0.0050,             -- 工伤保险-企业费率 0.5%
    0.0500,             -- 住房公积金费率下限 5%
    0.1200              -- 住房公积金费率上限 12%
)
ON CONFLICT (city_code, year) 
DO UPDATE SET
    city_name = EXCLUDED.city_name,
    base_min = EXCLUDED.base_min,
    base_max = EXCLUDED.base_max,
    pension_personal_rate = EXCLUDED.pension_personal_rate,
    pension_company_rate = EXCLUDED.pension_company_rate,
    medical_personal_rate = EXCLUDED.medical_personal_rate,
    medical_company_rate = EXCLUDED.medical_company_rate,
    unemployment_personal_rate = EXCLUDED.unemployment_personal_rate,
    unemployment_company_rate = EXCLUDED.unemployment_company_rate,
    injury_company_rate = EXCLUDED.injury_company_rate,
    housing_fund_rate_min = EXCLUDED.housing_fund_rate_min,
    housing_fund_rate_max = EXCLUDED.housing_fund_rate_max,
    updated_at = CURRENT_TIMESTAMP;
