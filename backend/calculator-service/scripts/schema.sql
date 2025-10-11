-- ============================================
-- Calculator Backend - PostgreSQL Schema
-- ============================================
-- 创建日期: 2025-09-30
-- 数据库: PostgreSQL (Supabase)
-- 版本: v1.0
-- ============================================

-- 确保使用正确的 Schema
SET search_path TO public;

-- ============================================
-- 1. 用户表 (users)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    openid VARCHAR(64) NOT NULL UNIQUE,
    unionid VARCHAR(64),
    nickname VARCHAR(64),
    avatar VARCHAR(512),
    gender SMALLINT DEFAULT 0 CHECK (gender IN (0, 1, 2)),
    phone VARCHAR(20),
    status SMALLINT NOT NULL DEFAULT 1 CHECK (status IN (1, 2)),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_users_unionid ON users(unionid);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- 注释
COMMENT ON TABLE users IS '用户表';
COMMENT ON COLUMN users.id IS '用户ID';
COMMENT ON COLUMN users.openid IS '微信OpenID';
COMMENT ON COLUMN users.unionid IS '微信UnionID';
COMMENT ON COLUMN users.nickname IS '昵称';
COMMENT ON COLUMN users.avatar IS '头像URL';
COMMENT ON COLUMN users.gender IS '性别 0-未知 1-男 2-女';
COMMENT ON COLUMN users.phone IS '手机号（加密）';
COMMENT ON COLUMN users.status IS '状态 1-正常 2-封禁';
COMMENT ON COLUMN users.created_at IS '创建时间';
COMMENT ON COLUMN users.updated_at IS '更新时间';
COMMENT ON COLUMN users.last_login_at IS '最后登录时间';

-- ============================================
-- 2. 访问记录表 (visit_records)
-- ============================================
CREATE TABLE IF NOT EXISTS visit_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    calculator_id VARCHAR(64) NOT NULL,
    visit_date DATE NOT NULL,
    visit_count INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_user_calculator_date UNIQUE (user_id, calculator_id, visit_date)
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_visit_calculator_date ON visit_records(calculator_id, visit_date);
CREATE INDEX IF NOT EXISTS idx_visit_date ON visit_records(visit_date);

-- 注释
COMMENT ON TABLE visit_records IS '访问记录表';
COMMENT ON COLUMN visit_records.id IS '记录ID';
COMMENT ON COLUMN visit_records.user_id IS '用户ID';
COMMENT ON COLUMN visit_records.calculator_id IS '计算器ID';
COMMENT ON COLUMN visit_records.visit_date IS '访问日期';
COMMENT ON COLUMN visit_records.visit_count IS '访问次数';

-- ============================================
-- 3. 月经记录表 (menstrual_records)
-- ============================================
CREATE TABLE IF NOT EXISTS menstrual_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    record_id VARCHAR(64) NOT NULL UNIQUE,
    record_type SMALLINT NOT NULL CHECK (record_type IN (1, 2)),
    start_date DATE NOT NULL,
    end_date DATE,
    period_length INTEGER,
    cycle_length INTEGER,
    predicted_cycle INTEGER,
    prediction_error INTEGER,
    note TEXT,
    deleted SMALLINT NOT NULL DEFAULT 0 CHECK (deleted IN (0, 1)),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_menstrual_user_id ON menstrual_records(user_id);
CREATE INDEX IF NOT EXISTS idx_menstrual_start_date ON menstrual_records(start_date);
CREATE INDEX IF NOT EXISTS idx_menstrual_user_start_date ON menstrual_records(user_id, start_date);

-- 注释
COMMENT ON TABLE menstrual_records IS '月经记录表';
COMMENT ON COLUMN menstrual_records.record_type IS '记录类型 1-实际记录 2-预测记录';
COMMENT ON COLUMN menstrual_records.deleted IS '是否删除 0-否 1-是';

-- ============================================
-- 4. 共享组表 (share_groups)
-- ============================================
CREATE TABLE IF NOT EXISTS share_groups (
    id BIGSERIAL PRIMARY KEY,
    group_id VARCHAR(64) NOT NULL UNIQUE,
    creator_id BIGINT NOT NULL,
    data_type VARCHAR(32) NOT NULL,
    name VARCHAR(128),
    invite_code VARCHAR(16) NOT NULL UNIQUE,
    max_members INTEGER NOT NULL DEFAULT 5,
    status SMALLINT NOT NULL DEFAULT 1 CHECK (status IN (1, 2)),
    expired_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_share_groups_creator_id ON share_groups(creator_id);

-- 注释
COMMENT ON TABLE share_groups IS '共享组表';
COMMENT ON COLUMN share_groups.status IS '状态 1-正常 2-已解散';

-- ============================================
-- 5. 共享组成员表 (share_group_members)
-- ============================================
CREATE TABLE IF NOT EXISTS share_group_members (
    id BIGSERIAL PRIMARY KEY,
    group_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role SMALLINT NOT NULL DEFAULT 2 CHECK (role IN (1, 2)),
    permission SMALLINT NOT NULL DEFAULT 2 CHECK (permission IN (1, 2)),
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP,
    status SMALLINT NOT NULL DEFAULT 1 CHECK (status IN (1, 2)),
    CONSTRAINT uk_group_user UNIQUE (group_id, user_id)
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_share_members_user_id ON share_group_members(user_id);

-- 注释
COMMENT ON TABLE share_group_members IS '共享组成员表';
COMMENT ON COLUMN share_group_members.role IS '角色 1-创建者 2-成员';
COMMENT ON COLUMN share_group_members.permission IS '权限 1-只读 2-读写';
COMMENT ON COLUMN share_group_members.status IS '状态 1-正常 2-已离开';

-- ============================================
-- 6. 薪资记录表 (salary_records)
-- ============================================
CREATE TABLE IF NOT EXISTS salary_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    city_code VARCHAR(16) NOT NULL,
    base_salary DECIMAL(10,2) NOT NULL,
    bonus DECIMAL(10,2) DEFAULT 0,
    other_income DECIMAL(10,2) DEFAULT 0,
    
    -- 五险一金（个人）
    pension_personal DECIMAL(10,2) DEFAULT 0,
    medical_personal DECIMAL(10,2) DEFAULT 0,
    unemployment_personal DECIMAL(10,2) DEFAULT 0,
    housing_fund_personal DECIMAL(10,2) DEFAULT 0,
    supplementary_fund_personal DECIMAL(10,2) DEFAULT 0,
    annuity_personal DECIMAL(10,2) DEFAULT 0,
    
    -- 五险一金（企业）
    pension_company DECIMAL(10,2) DEFAULT 0,
    medical_company DECIMAL(10,2) DEFAULT 0,
    unemployment_company DECIMAL(10,2) DEFAULT 0,
    injury_company DECIMAL(10,2) DEFAULT 0,
    housing_fund_company DECIMAL(10,2) DEFAULT 0,
    supplementary_fund_company DECIMAL(10,2) DEFAULT 0,
    annuity_company DECIMAL(10,2) DEFAULT 0,
    
    -- 个税
    personal_tax DECIMAL(10,2) DEFAULT 0,
    taxable_income DECIMAL(10,2) DEFAULT 0,
    
    -- 实发工资
    net_salary DECIMAL(10,2) DEFAULT 0,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_user_year_month UNIQUE (user_id, year, month)
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_salary_year_month ON salary_records(year, month);

-- 注释
COMMENT ON TABLE salary_records IS '薪资记录表';

-- ============================================
-- 7. 文章表 (articles)
-- ============================================
CREATE TABLE IF NOT EXISTS articles (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(256) NOT NULL,
    author VARCHAR(64),
    cover_image VARCHAR(512),
    summary VARCHAR(512),
    content TEXT NOT NULL,
    content_html TEXT,
    category VARCHAR(32) NOT NULL,
    tags VARCHAR(256),
    status SMALLINT NOT NULL DEFAULT 1 CHECK (status IN (1, 2, 3)),
    view_count INTEGER NOT NULL DEFAULT 0,
    like_count INTEGER NOT NULL DEFAULT 0,
    comment_count INTEGER NOT NULL DEFAULT 0,
    published_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_status_published ON articles(status, published_at);

-- 全文搜索索引（PostgreSQL 特有）
CREATE INDEX IF NOT EXISTS idx_articles_title_search ON articles USING gin(to_tsvector('simple', title));
CREATE INDEX IF NOT EXISTS idx_articles_content_search ON articles USING gin(to_tsvector('simple', content));

-- 注释
COMMENT ON TABLE articles IS '文章表';
COMMENT ON COLUMN articles.status IS '状态 1-草稿 2-已发布 3-已下架';

-- ============================================
-- 8. 评论表 (comments)
-- ============================================
CREATE TABLE IF NOT EXISTS comments (
    id BIGSERIAL PRIMARY KEY,
    article_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    parent_id BIGINT,
    content TEXT NOT NULL,
    status SMALLINT NOT NULL DEFAULT 1 CHECK (status IN (1, 2)),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_comments_article_id ON comments(article_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);

-- 注释
COMMENT ON TABLE comments IS '评论表';
COMMENT ON COLUMN comments.status IS '状态 1-正常 2-已删除';

-- ============================================
-- 9. 接口日志表 (api_logs)
-- ============================================
CREATE TABLE IF NOT EXISTS api_logs (
    id BIGSERIAL PRIMARY KEY,
    trace_id VARCHAR(64) NOT NULL,
    user_id BIGINT,
    api_path VARCHAR(256) NOT NULL,
    method VARCHAR(16) NOT NULL,
    status_code INTEGER NOT NULL,
    response_time INTEGER NOT NULL,
    request_body TEXT,
    response_body TEXT,
    error_msg TEXT,
    ip VARCHAR(64),
    user_agent VARCHAR(512),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_api_logs_trace_id ON api_logs(trace_id);
CREATE INDEX IF NOT EXISTS idx_api_logs_user_id ON api_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_api_logs_api_path ON api_logs(api_path);
CREATE INDEX IF NOT EXISTS idx_api_logs_created_at ON api_logs(created_at);

-- 注释
COMMENT ON TABLE api_logs IS '接口日志表';

-- ============================================
-- 10. 城市五险一金费率表 (city_insurance_rates)
-- ============================================
CREATE TABLE IF NOT EXISTS city_insurance_rates (
    id BIGSERIAL PRIMARY KEY,
    city_code VARCHAR(16) NOT NULL,
    city_name VARCHAR(64) NOT NULL,
    year INTEGER NOT NULL,
    
    -- 缴费基数
    base_min DECIMAL(10,2) NOT NULL,
    base_max DECIMAL(10,2) NOT NULL,
    
    -- 养老保险费率
    pension_personal_rate DECIMAL(5,4) NOT NULL,
    pension_company_rate DECIMAL(5,4) NOT NULL,
    
    -- 医疗保险费率
    medical_personal_rate DECIMAL(5,4) NOT NULL,
    medical_company_rate DECIMAL(5,4) NOT NULL,
    
    -- 失业保险费率
    unemployment_personal_rate DECIMAL(5,4) NOT NULL,
    unemployment_company_rate DECIMAL(5,4) NOT NULL,
    
    -- 工伤保险费率（企业）
    injury_company_rate DECIMAL(5,4) NOT NULL,
    
    -- 住房公积金费率
    housing_fund_rate_min DECIMAL(5,4) NOT NULL,
    housing_fund_rate_max DECIMAL(5,4) NOT NULL,
    
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_city_year UNIQUE (city_code, year)
);

-- 注释
COMMENT ON TABLE city_insurance_rates IS '城市五险一金费率表';

-- ============================================
-- 触发器：自动更新 updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有表添加 updated_at 触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_visit_records_updated_at BEFORE UPDATE ON visit_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_menstrual_records_updated_at BEFORE UPDATE ON menstrual_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_share_groups_updated_at BEFORE UPDATE ON share_groups FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_salary_records_updated_at BEFORE UPDATE ON salary_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON articles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_city_insurance_rates_updated_at BEFORE UPDATE ON city_insurance_rates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 完成
-- ============================================
SELECT 'Schema created successfully!' AS message;