-- 为 daily_summaries 表添加详细数据字段
-- 用于存储每日的饮食和运动详情

-- 添加饮食详情字段（JSON格式）
ALTER TABLE daily_summaries 
ADD COLUMN IF NOT EXISTS diet_details JSONB DEFAULT '[]'::jsonb;

-- 添加运动详情字段（JSON格式）
ALTER TABLE daily_summaries 
ADD COLUMN IF NOT EXISTS exercise_details JSONB DEFAULT '[]'::jsonb;

-- 添加备注字段
ALTER TABLE daily_summaries 
ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT '';

-- 添加索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_daily_summaries_diet_details ON daily_summaries USING gin(diet_details);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_exercise_details ON daily_summaries USING gin(exercise_details);

COMMENT ON COLUMN daily_summaries.diet_details IS '饮食详情（JSON数组）：[{mealType, foodName, amount, calories}]';
COMMENT ON COLUMN daily_summaries.exercise_details IS '运动详情（JSON数组）：[{exerciseName, duration, distance, reps, weight, calories}]';
COMMENT ON COLUMN daily_summaries.notes IS '备注信息';
