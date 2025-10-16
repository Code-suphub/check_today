-- ==================== 减肥计算器相关表 ====================

-- 1. 食品表
CREATE TABLE IF NOT EXISTS foods (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL,                  -- 食品名称
    category VARCHAR(32) NOT NULL,               -- 食品类别（主食、蔬菜、水果、肉类、饮料等）
    kcal_per_100g DECIMAL(10, 2) NOT NULL,      -- 每100g热量(kcal)
    protein_per_100g DECIMAL(10, 2),            -- 每100g蛋白质(g)
    fat_per_100g DECIMAL(10, 2),                -- 每100g脂肪(g)
    carb_per_100g DECIMAL(10, 2),               -- 每100g碳水化合物(g)
    description TEXT,                            -- 食品描述
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 为食品表创建索引
CREATE INDEX IF NOT EXISTS idx_foods_category ON foods(category);
CREATE INDEX IF NOT EXISTS idx_foods_name ON foods(name);

COMMENT ON TABLE foods IS '食品营养信息表';
COMMENT ON COLUMN foods.name IS '食品名称';
COMMENT ON COLUMN foods.category IS '食品类别';
COMMENT ON COLUMN foods.kcal_per_100g IS '每100g热量(kcal)';

-- 2. 运动表
CREATE TABLE IF NOT EXISTS exercises (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL,                  -- 运动名称
    category VARCHAR(32) NOT NULL,               -- 运动类别（有氧、力量、球类、瑜伽等）
    met_value DECIMAL(10, 2) NOT NULL,          -- MET值(代谢当量)
    unit_type VARCHAR(32) NOT NULL,              -- 计量单位类型(duration, distance, reps, duration_distance)
    can_have_weight BOOLEAN DEFAULT FALSE,       -- 是否可负重
    description TEXT,                            -- 运动描述
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 为运动表创建索引
CREATE INDEX IF NOT EXISTS idx_exercises_category ON exercises(category);
CREATE INDEX IF NOT EXISTS idx_exercises_name ON exercises(name);

COMMENT ON TABLE exercises IS '运动信息表';
COMMENT ON COLUMN exercises.name IS '运动名称';
COMMENT ON COLUMN exercises.met_value IS 'MET值(代谢当量)，用于计算消耗';
COMMENT ON COLUMN exercises.unit_type IS '计量单位类型: duration(时长), distance(距离), reps(次数), duration_distance(时长+距离)';
COMMENT ON COLUMN exercises.can_have_weight IS '是否可以负重';

-- 3. 饮食记录表
CREATE TABLE IF NOT EXISTS diet_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,                     -- 用户ID
    record_date DATE NOT NULL,                   -- 记录日期
    meal_type VARCHAR(32) NOT NULL,              -- 餐次类型(breakfast, lunch, dinner, snack1, snack2, ...)
    food_id BIGINT NOT NULL REFERENCES foods(id),
    food_name VARCHAR(128) NOT NULL,             -- 冗余存储，防止食品被删除
    amount DECIMAL(10, 2) NOT NULL,             -- 食用量(g)
    calories DECIMAL(10, 2) NOT NULL,           -- 总热量(kcal)
    protein DECIMAL(10, 2),                      -- 总蛋白质(g)
    fat DECIMAL(10, 2),                          -- 总脂肪(g)
    carb DECIMAL(10, 2),                         -- 总碳水(g)
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 为饮食记录表创建索引
CREATE INDEX IF NOT EXISTS idx_diet_records_user_date ON diet_records(user_id, record_date);
CREATE INDEX IF NOT EXISTS idx_diet_records_user_id ON diet_records(user_id);

COMMENT ON TABLE diet_records IS '饮食记录表';
COMMENT ON COLUMN diet_records.meal_type IS '餐次: breakfast(早餐), lunch(午餐), dinner(晚餐), snack(加餐)';

-- 4. 运动记录表
CREATE TABLE IF NOT EXISTS exercise_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,                     -- 用户ID
    record_date DATE NOT NULL,                   -- 记录日期
    exercise_id BIGINT NOT NULL REFERENCES exercises(id),
    exercise_name VARCHAR(128) NOT NULL,         -- 冗余存储
    duration_minutes INT,                        -- 时长(分钟)
    distance_km DECIMAL(10, 2),                 -- 距离(公里)
    reps INT,                                    -- 次数/组数
    weight_kg DECIMAL(10, 2),                   -- 负重(kg)
    calories_burned DECIMAL(10, 2) NOT NULL,    -- 消耗热量(kcal)
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 为运动记录表创建索引
CREATE INDEX IF NOT EXISTS idx_exercise_records_user_date ON exercise_records(user_id, record_date);
CREATE INDEX IF NOT EXISTS idx_exercise_records_user_id ON exercise_records(user_id);

COMMENT ON TABLE exercise_records IS '运动记录表';
COMMENT ON COLUMN exercise_records.duration_minutes IS '运动时长(分钟)';
COMMENT ON COLUMN exercise_records.distance_km IS '运动距离(公里)';
COMMENT ON COLUMN exercise_records.reps IS '次数/组数';
COMMENT ON COLUMN exercise_records.weight_kg IS '负重重量(kg)';

-- 5. 每日汇总表
CREATE TABLE IF NOT EXISTS daily_summaries (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,                     -- 用户ID
    summary_date DATE NOT NULL,                  -- 汇总日期
    total_intake DECIMAL(10, 2) DEFAULT 0,      -- 总摄入(kcal)
    total_burned DECIMAL(10, 2) DEFAULT 0,      -- 总消耗(kcal)
    bmr DECIMAL(10, 2) DEFAULT 0,               -- 基础代谢(kcal)
    tdee DECIMAL(10, 2) DEFAULT 0,              -- 总能量消耗(TDEE = BMR + 运动消耗)
    net_calories DECIMAL(10, 2) DEFAULT 0,      -- 净热量(摄入 - TDEE)
    weight_kg DECIMAL(10, 2),                    -- 当日体重(可选)
    create_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, summary_date)                -- 每天只能有一条汇总记录
);

-- 为每日汇总表创建索引
CREATE INDEX IF NOT EXISTS idx_daily_summaries_user_date ON daily_summaries(user_id, summary_date);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_user_id ON daily_summaries(user_id);

COMMENT ON TABLE daily_summaries IS '每日热量汇总表';
COMMENT ON COLUMN daily_summaries.bmr IS '基础代谢率(Basal Metabolic Rate)';
COMMENT ON COLUMN daily_summaries.tdee IS '总能量消耗(Total Daily Energy Expenditure)';
COMMENT ON COLUMN daily_summaries.net_calories IS '净热量 = 摄入 - TDEE';

-- 创建更新时间触发器函数（如果不存在）
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_proc 
        WHERE proname = 'update_updated_at_column'
    ) THEN
        CREATE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $func$
        BEGIN
            NEW.update_time = CURRENT_TIMESTAMP;
            RETURN NEW;
        END;
        $func$ LANGUAGE plpgsql;
    END IF;
END $$;

-- 为各表添加更新时间触发器
DROP TRIGGER IF EXISTS update_foods_updated_at ON foods;
CREATE TRIGGER update_foods_updated_at
    BEFORE UPDATE ON foods
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_exercises_updated_at ON exercises;
CREATE TRIGGER update_exercises_updated_at
    BEFORE UPDATE ON exercises
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_diet_records_updated_at ON diet_records;
CREATE TRIGGER update_diet_records_updated_at
    BEFORE UPDATE ON diet_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_exercise_records_updated_at ON exercise_records;
CREATE TRIGGER update_exercise_records_updated_at
    BEFORE UPDATE ON exercise_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_daily_summaries_updated_at ON daily_summaries;
CREATE TRIGGER update_daily_summaries_updated_at
    BEFORE UPDATE ON daily_summaries
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 插入示例食品数据
INSERT INTO foods (name, category, kcal_per_100g, protein_per_100g, fat_per_100g, carb_per_100g, description) VALUES
-- 主食类
('米饭', '主食', 116, 2.6, 0.3, 25.9, '蒸熟的白米饭'),
('面条', '主食', 137, 4.5, 0.5, 28.0, '煮熟的面条'),
('馒头', '主食', 221, 7.0, 1.1, 47.0, '蒸熟的白馒头'),
('全麦面包', '主食', 246, 13.0, 4.0, 41.0, '全麦面包片'),
('燕麦', '主食', 367, 15.0, 7.0, 61.0, '生燕麦片'),
('红薯', '主食', 86, 1.6, 0.2, 20.1, '蒸熟的红薯'),
('土豆', '主食', 76, 2.0, 0.2, 17.2, '蒸熟的土豆'),
('玉米', '主食', 86, 3.2, 1.2, 19.0, '煮熟的甜玉米'),

-- 蔬菜类
('西兰花', '蔬菜', 34, 2.8, 0.4, 6.6, '煮熟的西兰花'),
('白菜', '蔬菜', 17, 1.5, 0.2, 3.2, '新鲜白菜'),
('番茄', '蔬菜', 18, 0.9, 0.2, 3.9, '新鲜番茄'),
('黄瓜', '蔬菜', 15, 0.7, 0.1, 3.6, '新鲜黄瓜'),
('胡萝卜', '蔬菜', 41, 0.9, 0.2, 9.6, '新鲜胡萝卜'),
('菠菜', '蔬菜', 23, 2.9, 0.4, 3.6, '新鲜菠菜'),
('芹菜', '蔬菜', 14, 0.7, 0.2, 2.9, '新鲜芹菜'),

-- 水果类
('苹果', '水果', 52, 0.3, 0.2, 14.0, '新鲜苹果'),
('香蕉', '水果', 89, 1.1, 0.3, 23.0, '新鲜香蕉'),
('橙子', '水果', 47, 0.9, 0.1, 12.0, '新鲜橙子'),
('葡萄', '水果', 69, 0.7, 0.2, 18.0, '新鲜葡萄'),
('草莓', '水果', 32, 0.7, 0.3, 7.7, '新鲜草莓'),
('西瓜', '水果', 30, 0.6, 0.2, 7.6, '新鲜西瓜'),

-- 肉类
('鸡胸肉', '肉类', 165, 31.0, 3.6, 0.0, '去皮鸡胸肉(熟)'),
('猪瘦肉', '肉类', 143, 20.3, 6.2, 0.0, '猪里脊肉(熟)'),
('牛肉', '肉类', 250, 26.0, 15.0, 0.0, '牛里脊肉(熟)'),
('鱼肉', '肉类', 110, 20.0, 3.0, 0.0, '草鱼肉(熟)'),
('虾', '肉类', 99, 20.6, 1.2, 0.0, '煮熟的虾'),
('鸡蛋', '肉类', 147, 13.0, 9.5, 1.3, '煮熟的鸡蛋'),

-- 奶制品
('牛奶', '奶制品', 54, 3.0, 3.3, 4.8, '全脂牛奶'),
('酸奶', '奶制品', 99, 3.5, 3.3, 15.0, '原味酸奶'),
('奶酪', '奶制品', 328, 25.0, 23.0, 3.4, '切达奶酪'),

-- 零食饮料
('可乐', '饮料', 43, 0.0, 0.0, 10.6, '可口可乐'),
('薯片', '零食', 548, 5.3, 37.5, 49.0, '油炸薯片'),
('巧克力', '零食', 546, 4.9, 31.0, 59.0, '牛奶巧克力')
ON CONFLICT DO NOTHING;

-- 插入示例运动数据
INSERT INTO exercises (name, category, met_value, unit_type, can_have_weight, description) VALUES
-- 有氧运动
('跑步(8km/h)', '有氧', 8.0, 'duration_distance', false, '中速跑步'),
('快走(6km/h)', '有氧', 4.5, 'duration_distance', false, '快速步行'),
('骑自行车', '有氧', 6.8, 'duration_distance', false, '中速骑行'),
('游泳', '有氧', 8.0, 'duration', false, '自由泳'),
('跳绳', '有氧', 12.3, 'duration', false, '持续跳绳'),
('爬楼梯', '有氧', 8.0, 'duration', false, '快速爬楼梯'),
('椭圆机', '有氧', 5.0, 'duration', false, '中等强度'),

-- 力量训练
('深蹲', '力量', 5.0, 'reps', true, '深蹲训练'),
('卧推', '力量', 6.0, 'reps', true, '平板卧推'),
('硬拉', '力量', 6.0, 'reps', true, '传统硬拉'),
('引体向上', '力量', 8.0, 'reps', false, '标准引体向上'),
('俯卧撑', '力量', 3.8, 'reps', false, '标准俯卧撑'),
('仰卧起坐', '力量', 3.8, 'reps', false, '标准仰卧起坐'),
('平板支撑', '力量', 3.0, 'duration', false, '静态平板支撑'),
('哑铃弯举', '力量', 4.5, 'reps', true, '二头肌弯举'),
('哑铃推举', '力量', 5.0, 'reps', true, '肩部推举'),

-- 球类运动
('篮球', '球类', 6.5, 'duration', false, '打篮球'),
('足球', '球类', 7.0, 'duration', false, '踢足球'),
('羽毛球', '球类', 5.5, 'duration', false, '打羽毛球'),
('乒乓球', '球类', 4.0, 'duration', false, '打乒乓球'),
('网球', '球类', 7.3, 'duration', false, '打网球'),

-- 瑜伽/柔韧
('瑜伽', '瑜伽', 2.5, 'duration', false, '哈他瑜伽'),
('普拉提', '瑜伽', 3.0, 'duration', false, '普拉提课程'),
('拉伸', '瑜伽', 2.3, 'duration', false, '全身拉伸')
ON CONFLICT DO NOTHING;

-- 打印完成信息
DO $$
BEGIN
    RAISE NOTICE '✅ 减肥计算器相关表创建完成！';
    RAISE NOTICE '   - foods: 食品表';
    RAISE NOTICE '   - exercises: 运动表';
    RAISE NOTICE '   - diet_records: 饮食记录表';
    RAISE NOTICE '   - exercise_records: 运动记录表';
    RAISE NOTICE '   - daily_summaries: 每日汇总表';
    RAISE NOTICE '✅ 初始数据插入完成！';
    RAISE NOTICE '   - 食品: % 条', (SELECT COUNT(*) FROM foods);
    RAISE NOTICE '   - 运动: % 条', (SELECT COUNT(*) FROM exercises);
END $$;
