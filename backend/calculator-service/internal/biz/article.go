package biz

import (
	"context"
	"errors"
	"time"

	"github.com/go-kratos/kratos/v2/log"
)

// 错误定义
var (
	ErrArticleNotFound   = errors.New("article not found")
	ErrInvalidArticle    = errors.New("invalid article data")
	ErrCategoryNotFound  = errors.New("category not found")
)

// Article 文章领域模型
type Article struct {
	ID           int64
	Title        string
	Author       string
	CoverImage   string
	Summary      string
	Content      string
	ContentHTML  string
	ContentType  string // 'html' 或 'markdown'
	Category     string
	Tags         []string
	Status       int32
	ViewCount    int32
	LikeCount    int32
	CommentCount int32
	PublishedAt  *time.Time
	CreatedAt    time.Time
	UpdatedAt    time.Time
}

// ArticleListParams 文章列表查询参数
type ArticleListParams struct {
	Page     int32
	PageSize int32
	Category string
	Keyword  string
	SortBy   string
	Status   *int32
}

// Category 分类
type Category struct {
	Name         string
	ArticleCount int32
}

// ArticleRepo 文章仓库接口
type ArticleRepo interface {
	// 文章管理
	Create(ctx context.Context, article *Article) (*Article, error)
	GetByID(ctx context.Context, id int64) (*Article, error)
	Update(ctx context.Context, article *Article) error
	Delete(ctx context.Context, id int64) error
	List(ctx context.Context, params *ArticleListParams) ([]*Article, int64, error)
	
	// 统计
	IncrementViewCount(ctx context.Context, id int64) error
	IncrementLikeCount(ctx context.Context, id int64) error
	
	// 分类
	ListCategories(ctx context.Context) ([]Category, error)
}

// ArticleUsecase 文章用例
type ArticleUsecase struct {
	repo ArticleRepo
	log  *log.Helper
}

// NewArticleUsecase 创建文章用例
func NewArticleUsecase(repo ArticleRepo, logger log.Logger) *ArticleUsecase {
	return &ArticleUsecase{
		repo: repo,
		log:  log.NewHelper(log.With(logger, "module", "biz/article")),
	}
}

// CreateArticle 创建文章
func (uc *ArticleUsecase) CreateArticle(ctx context.Context, article *Article) (*Article, error) {
	// 验证必填字段
	if article.Title == "" {
		return nil, ErrInvalidArticle
	}
	if article.Content == "" {
		return nil, ErrInvalidArticle
	}
	if article.Category == "" {
		return nil, ErrInvalidArticle
	}
	
	// 默认值
	if article.Status == 0 {
		article.Status = 1 // 草稿
	}
	
	// 如果状态是已发布且没有发布时间，设置为当前时间
	if article.Status == 2 && article.PublishedAt == nil {
		now := time.Now()
		article.PublishedAt = &now
	}
	
	// 创建文章
	created, err := uc.repo.Create(ctx, article)
	if err != nil {
		uc.log.Errorf("create article error: %v", err)
		return nil, err
	}
	
	return created, nil
}

// GetArticle 获取文章详情
func (uc *ArticleUsecase) GetArticle(ctx context.Context, id int64) (*Article, error) {
	article, err := uc.repo.GetByID(ctx, id)
	if err != nil {
		uc.log.Errorf("get article error: %v", err)
		return nil, err
	}
	
	if article == nil {
		return nil, ErrArticleNotFound
	}
	
	return article, nil
}

// UpdateArticle 更新文章
func (uc *ArticleUsecase) UpdateArticle(ctx context.Context, id int64, article *Article) error {
	// 检查文章是否存在
	existing, err := uc.repo.GetByID(ctx, id)
	if err != nil {
		uc.log.Errorf("get article error: %v", err)
		return err
	}
	
	if existing == nil {
		return ErrArticleNotFound
	}
	
	// 更新字段
	article.ID = id
	
	// 如果状态改为已发布且之前没有发布时间，设置为当前时间
	if article.Status == 2 && existing.Status != 2 && article.PublishedAt == nil {
		now := time.Now()
		article.PublishedAt = &now
	}
	
	if err := uc.repo.Update(ctx, article); err != nil {
		uc.log.Errorf("update article error: %v", err)
		return err
	}
	
	return nil
}

// DeleteArticle 删除文章
func (uc *ArticleUsecase) DeleteArticle(ctx context.Context, id int64) error {
	// 检查文章是否存在
	article, err := uc.repo.GetByID(ctx, id)
	if err != nil {
		uc.log.Errorf("get article error: %v", err)
		return err
	}
	
	if article == nil {
		return ErrArticleNotFound
	}
	
	if err := uc.repo.Delete(ctx, id); err != nil {
		uc.log.Errorf("delete article error: %v", err)
		return err
	}
	
	return nil
}

// ListArticles 获取文章列表
func (uc *ArticleUsecase) ListArticles(ctx context.Context, params *ArticleListParams) ([]*Article, int64, error) {
	// 默认值
	if params.Page == 0 {
		params.Page = 1
	}
	if params.PageSize == 0 {
		params.PageSize = 10
	}
	if params.PageSize > 100 {
		params.PageSize = 100
	}
	if params.SortBy == "" {
		params.SortBy = "latest"
	}
	
	articles, total, err := uc.repo.List(ctx, params)
	if err != nil {
		uc.log.Errorf("list articles error: %v", err)
		return nil, 0, err
	}
	
	return articles, total, nil
}

// IncrementViewCount 增加阅读量
func (uc *ArticleUsecase) IncrementViewCount(ctx context.Context, id int64) error {
	if err := uc.repo.IncrementViewCount(ctx, id); err != nil {
		uc.log.Errorf("increment view count error: %v", err)
		return err
	}
	
	return nil
}

// LikeArticle 点赞文章
func (uc *ArticleUsecase) LikeArticle(ctx context.Context, id int64) error {
	// 检查文章是否存在
	article, err := uc.repo.GetByID(ctx, id)
	if err != nil {
		return err
	}
	
	if article == nil {
		return ErrArticleNotFound
	}
	
	if err := uc.repo.IncrementLikeCount(ctx, id); err != nil {
		uc.log.Errorf("increment like count error: %v", err)
		return err
	}
	
	return nil
}

// ListCategories 获取分类列表
func (uc *ArticleUsecase) ListCategories(ctx context.Context) ([]Category, error) {
	categories, err := uc.repo.ListCategories(ctx)
	if err != nil {
		uc.log.Errorf("list categories error: %v", err)
		return nil, err
	}
	
	return categories, nil
}