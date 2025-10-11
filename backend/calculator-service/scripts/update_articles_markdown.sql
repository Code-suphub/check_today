-- 为 articles 表添加 markdown 字段和格式类型
ALTER TABLE articles 
ADD COLUMN IF NOT EXISTS content_type VARCHAR(20) DEFAULT 'html',  -- 'html' 或 'markdown'
ADD COLUMN IF NOT EXISTS tags TEXT[];  -- PostgreSQL 数组类型存储标签

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_articles_content_type ON articles(content_type);

-- 注释
COMMENT ON COLUMN articles.content_type IS '内容类型: html/markdown';
COMMENT ON COLUMN articles.tags IS '文章标签数组';
