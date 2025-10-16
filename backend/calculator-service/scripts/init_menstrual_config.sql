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
