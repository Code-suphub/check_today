-- ============================================
-- 修复数据库表结构
-- ============================================
-- 执行日期: 2025-10-13
-- 说明: 修复测试中发现的缺失列和表
-- ============================================

-- 1. 修复 visit_records 表 - 添加 page_path 列
ALTER TABLE visit_records ADD COLUMN IF NOT EXISTS page_path VARCHAR(255);
COMMENT ON COLUMN visit_records.page_path IS '访问页面路径';

-- 2. 修复 menstrual_records 表 - 添加 symptoms 列
ALTER TABLE menstrual_records ADD COLUMN IF NOT EXISTS symptoms TEXT;
COMMENT ON COLUMN menstrual_records.symptoms IS '症状记录（JSON格式）';

-- 3. 创建 prediction_history 表（如果不存在）
CREATE TABLE IF NOT EXISTS prediction_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    prediction_type VARCHAR(32) NOT NULL,  -- 预测类型: next_period, ovulation等
    prediction_date DATE NOT NULL,         -- 预测日期
    predicted_date DATE,                   -- 预测的目标日期
    actual_date DATE,                      -- 实际发生日期
    accuracy INTEGER,                      -- 准确度（天数差异）
    cycle_length INTEGER,                  -- 周期长度
    period_length INTEGER,                 -- 经期长度
    age INTEGER,                           -- 年龄
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_prediction_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_prediction_user_id ON prediction_history(user_id);
CREATE INDEX IF NOT EXISTS idx_prediction_date ON prediction_history(prediction_date);
CREATE INDEX IF NOT EXISTS idx_prediction_type ON prediction_history(prediction_type);

-- 注释
COMMENT ON TABLE prediction_history IS '预测历史记录表';
COMMENT ON COLUMN prediction_history.user_id IS '用户ID';
COMMENT ON COLUMN prediction_history.prediction_type IS '预测类型';
COMMENT ON COLUMN prediction_history.prediction_date IS '预测日期';
COMMENT ON COLUMN prediction_history.predicted_date IS '预测的目标日期';
COMMENT ON COLUMN prediction_history.actual_date IS '实际发生日期';
COMMENT ON COLUMN prediction_history.accuracy IS '准确度（实际日期与预测日期的天数差异）';

-- 4. 修复 visit_records 表的查询问题 - 添加 date 列的别名视图（可选）
-- 如果SQL查询中使用了 date 列，我们需要修改查询或创建视图

-- 5. 更新 users 表 - 添加 age 字段（用于用户信息更新）
ALTER TABLE users ADD COLUMN IF NOT EXISTS age INTEGER;
COMMENT ON COLUMN users.age IS '年龄';

-- 6. 更新 users 表 - 添加 avatar_url 字段（兼容性）
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(512);
COMMENT ON COLUMN users.avatar_url IS '头像URL（兼容字段）';

-- 7. 如果有旧数据，迁移 avatar 到 avatar_url
UPDATE users SET avatar_url = avatar WHERE avatar_url IS NULL AND avatar IS NOT NULL;

-- 完成提示
SELECT 'Database schema fix completed successfully!' AS status;
