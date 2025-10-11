package data

import (
	"context"
	"errors"
	"strings"
	"time"

	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/log"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

// Article 文章模型
type Article struct {
	ID           int64          `gorm:"primaryKey;autoIncrement" json:"id"`
	Title        string         `gorm:"type:varchar(256);not null" json:"title"`
	Author       string         `gorm:"type:varchar(64)" json:"author"`
	CoverImage   string         `gorm:"type:varchar(512)" json:"cover_image"`
	Summary      string         `gorm:"type:varchar(512)" json:"summary"`
	Content      string         `gorm:"type:text;not null" json:"content"`
	ContentHTML  string         `gorm:"type:text" json:"content_html"`
	ContentType  string         `gorm:"type:varchar(20);default:'markdown';index:idx_content_type" json:"content_type"`
	Category     string         `gorm:"type:varchar(32);not null;index:idx_category" json:"category"`
	Tags         pq.StringArray `gorm:"type:text[]" json:"tags"` // PostgreSQL text array
	Status       int32          `gorm:"type:smallint;not null;default:1;index:idx_status_published" json:"status"`
	ViewCount    int32          `gorm:"type:int;not null;default:0" json:"view_count"`
	LikeCount    int32          `gorm:"type:int;not null;default:0" json:"like_count"`
	CommentCount int32          `gorm:"type:int;not null;default:0" json:"comment_count"`
	PublishedAt  *time.Time     `gorm:"index:idx_status_published" json:"published_at"`
	CreatedAt    time.Time      `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt    time.Time      `gorm:"autoUpdateTime" json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
}

// TableName 表名
func (Article) TableName() string {
	return "articles"
}

// articleRepo 文章仓库
type articleRepo struct {
	data *Data
	log  *log.Helper
}

// NewArticleRepo 创建文章仓库
func NewArticleRepo(data *Data, logger log.Logger) biz.ArticleRepo {
	return &articleRepo{
		data: data,
		log:  log.NewHelper(log.With(logger, "module", "data/article")),
	}
}

// Create 创建文章
func (r *articleRepo) Create(ctx context.Context, article *biz.Article) (*biz.Article, error) {
	contentType := article.ContentType
	if contentType == "" {
		contentType = "markdown" // 默认使用 markdown
	}
	
	po := &Article{
		Title:       article.Title,
		Author:      article.Author,
		CoverImage:  article.CoverImage,
		Summary:     article.Summary,
		Content:     article.Content,
		ContentHTML: article.ContentHTML,
		Category:    article.Category,
		Tags:        article.Tags,
		Status:      article.Status,
		ContentType: contentType,
		PublishedAt: article.PublishedAt,
	}
	
	if err := r.data.DB(ctx).Create(po).Error; err != nil {
		r.log.Errorf("create article error: %v", err)
		return nil, err
	}
	
	return r.toDomain(po), nil
}

// GetByID 通过 ID 获取文章
func (r *articleRepo) GetByID(ctx context.Context, id int64) (*biz.Article, error) {
	var po Article
	if err := r.data.DB(ctx).Where("id = ?", id).First(&po).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, biz.ErrArticleNotFound
		}
		return nil, err
	}
	
	return r.toDomain(&po), nil
}

// Update 更新文章
func (r *articleRepo) Update(ctx context.Context, article *biz.Article) error {
	updates := make(map[string]interface{})
	
	if article.Title != "" {
		updates["title"] = article.Title
	}
	if article.Author != "" {
		updates["author"] = article.Author
	}
	if article.CoverImage != "" {
		updates["cover_image"] = article.CoverImage
	}
	if article.Summary != "" {
		updates["summary"] = article.Summary
	}
	if article.Content != "" {
		updates["content"] = article.Content
	}
	if article.ContentHTML != "" {
		updates["content_html"] = article.ContentHTML
	}
	if article.ContentType != "" {
		updates["content_type"] = article.ContentType
	}
	if article.Category != "" {
		updates["category"] = article.Category
	}
	if len(article.Tags) > 0 {
		updates["tags"] = pq.StringArray(article.Tags)
	}
	if article.Status > 0 {
		updates["status"] = article.Status
	}
	if article.PublishedAt != nil {
		updates["published_at"] = article.PublishedAt
	}
	
	if err := r.data.DB(ctx).Model(&Article{}).Where("id = ?", article.ID).Updates(updates).Error; err != nil {
		r.log.Errorf("update article error: %v", err)
		return err
	}
	
	return nil
}

// Delete 删除文章（软删除）
func (r *articleRepo) Delete(ctx context.Context, id int64) error {
	if err := r.data.DB(ctx).Where("id = ?", id).Delete(&Article{}).Error; err != nil {
		r.log.Errorf("delete article error: %v", err)
		return err
	}
	
	return nil
}

// List 获取文章列表
func (r *articleRepo) List(ctx context.Context, params *biz.ArticleListParams) ([]*biz.Article, int64, error) {
	var articles []Article
	var total int64
	
	query := r.data.DB(ctx).Model(&Article{})
	
	// 分类筛选
	if params.Category != "" {
		query = query.Where("category = ?", params.Category)
	}
	
	// 状态筛选
	if params.Status != nil {
		query = query.Where("status = ?", *params.Status)
	} else {
		// 默认只显示已发布的文章
		query = query.Where("status = ?", 2)
	}
	
	// 关键词搜索（使用 PostgreSQL 的 to_tsvector 全文搜索）
	if params.Keyword != "" {
		// PostgreSQL 全文搜索
		keyword := strings.TrimSpace(params.Keyword)
		query = query.Where("to_tsvector('simple', title || ' ' || content) @@ plainto_tsquery('simple', ?)", keyword)
	}
	
	// 计算总数
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	
	// 排序
	switch params.SortBy {
	case "hot":
		query = query.Order("view_count DESC, like_count DESC")
	default: // latest
		query = query.Order("published_at DESC, created_at DESC")
	}
	
	// 分页
	offset := (params.Page - 1) * params.PageSize
	query = query.Limit(int(params.PageSize)).Offset(int(offset))
	
	if err := query.Find(&articles).Error; err != nil {
		r.log.Errorf("list articles error: %v", err)
		return nil, 0, err
	}
	
	return r.toDomainList(articles), total, nil
}

// IncrementViewCount 增加阅读量
func (r *articleRepo) IncrementViewCount(ctx context.Context, id int64) error {
	if err := r.data.DB(ctx).Model(&Article{}).Where("id = ?", id).Update("view_count", gorm.Expr("view_count + 1")).Error; err != nil {
		r.log.Errorf("increment view count error: %v", err)
		return err
	}
	
	return nil
}

// IncrementLikeCount 增加点赞数
func (r *articleRepo) IncrementLikeCount(ctx context.Context, id int64) error {
	if err := r.data.DB(ctx).Model(&Article{}).Where("id = ?", id).Update("like_count", gorm.Expr("like_count + 1")).Error; err != nil {
		r.log.Errorf("increment like count error: %v", err)
		return err
	}
	
	return nil
}

// ListCategories 获取分类列表
func (r *articleRepo) ListCategories(ctx context.Context) ([]biz.Category, error) {
	type categoryResult struct {
		Category     string
		ArticleCount int32
	}
	
	var results []categoryResult
	if err := r.data.DB(ctx).Model(&Article{}).
		Select("category, COUNT(*) as article_count").
		Where("status = ?", 2). // 只统计已发布的文章
		Group("category").
		Find(&results).Error; err != nil {
		r.log.Errorf("list categories error: %v", err)
		return nil, err
	}
	
	categories := make([]biz.Category, 0, len(results))
	for _, result := range results {
		categories = append(categories, biz.Category{
			Name:         result.Category,
			ArticleCount: result.ArticleCount,
		})
	}
	
	return categories, nil
}

// toDomain 转换为领域模型
func (r *articleRepo) toDomain(po *Article) *biz.Article {
	return &biz.Article{
		ID:           po.ID,
		Title:        po.Title,
		Author:       po.Author,
		CoverImage:   po.CoverImage,
		Summary:      po.Summary,
		Content:      po.Content,
		ContentHTML:  po.ContentHTML,
		ContentType:  po.ContentType,
		Category:     po.Category,
		Tags:         po.Tags,
		Status:       po.Status,
		ViewCount:    po.ViewCount,
		LikeCount:    po.LikeCount,
		CommentCount: po.CommentCount,
		PublishedAt:  po.PublishedAt,
		CreatedAt:    po.CreatedAt,
		UpdatedAt:    po.UpdatedAt,
	}
}

// toDomainList 批量转换为领域模型
func (r *articleRepo) toDomainList(pos []Article) []*biz.Article {
	result := make([]*biz.Article, 0, len(pos))
	for i := range pos {
		result = append(result, r.toDomain(&pos[i]))
	}
	return result
}