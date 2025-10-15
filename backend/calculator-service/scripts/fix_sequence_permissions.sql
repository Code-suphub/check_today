-- ============================================
-- 修复序列权限问题
-- ============================================
-- 执行日期: 2025-10-13
-- 说明: 为calculator_user授予所有序列的USAGE和SELECT权限
-- ============================================

-- 授予所有序列的USAGE和SELECT权限
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO calculator_user;

-- 单独授予关键序列的权限（确保）
GRANT USAGE, SELECT ON SEQUENCE visit_records_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE menstrual_records_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE users_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE prediction_history_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE salary_records_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE articles_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE api_logs_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE city_insurance_rates_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE comments_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE share_group_members_id_seq TO calculator_user;
GRANT USAGE, SELECT ON SEQUENCE share_groups_id_seq TO calculator_user;

-- 设置未来创建的序列的默认权限
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO calculator_user;

-- 验证权限
SELECT 'Permissions granted successfully!' AS status;

-- 显示序列权限（用于验证）
\dp *_seq
