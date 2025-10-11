package service

import (
	"context"
	"time"

	pb "calculator-service/api/article/v1"
	"calculator-service/internal/biz"

	"github.com/go-kratos/kratos/v2/errors"
	"github.com/go-kratos/kratos/v2/log"
	"google.golang.org/protobuf/types/known/emptypb"
)

// ArticleService 文章服务
type ArticleService struct {
	pb.UnimplementedArticleServiceServer

	uc  *biz.ArticleUsecase
	log *log.Helper
}

// NewArticleService 创建文章服务
func NewArticleService(uc *biz.ArticleUsecase, logger log.Logger) *ArticleService {
	return &ArticleService{
		uc:  uc,
		log: log.NewHelper(log.With(logger, "module", "service/article")),
	}
}

// ListArticles 获取文章列表
func (s *ArticleService) ListArticles(ctx context.Context, req *pb.ListArticlesRequest) (*pb.ListArticlesReply, error) {
	params := &biz.ArticleListParams{
		Page:     1,
		PageSize: 10,
	}
	
	if req.Page != nil {
		params.Page = *req.Page
	}
	if req.PageSize != nil {
		params.PageSize = *req.PageSize
	}
	if req.Category != nil {
		params.Category = *req.Category
	}
	if req.Keyword != nil {
		params.Keyword = *req.Keyword
	}
	if req.SortBy != nil {
		params.SortBy = *req.SortBy
	}
	if req.Status != nil {
		params.Status = req.Status
	}
	
	articles, total, err := s.uc.ListArticles(ctx, params)
	if err != nil {
		s.log.Errorf("list articles error: %v", err)
		return nil, errors.InternalServer("LIST_FAILED", err.Error())
	}
	
	pbArticles := make([]*pb.Article, 0, len(articles))
	for _, article := range articles {
		pbArticles = append(pbArticles, s.toPBArticle(article))
	}
	
	return &pb.ListArticlesReply{
		Articles: pbArticles,
		Total:    int32(total),
		Page:     params.Page,
		PageSize: params.PageSize,
	}, nil
}

// GetArticle 获取文章详情
func (s *ArticleService) GetArticle(ctx context.Context, req *pb.GetArticleRequest) (*pb.GetArticleReply, error) {
	article, err := s.uc.GetArticle(ctx, req.Id)
	if err != nil {
		s.log.Errorf("get article error: %v", err)
		if err == biz.ErrArticleNotFound {
			return nil, errors.NotFound("ARTICLE_NOT_FOUND", "文章不存在")
		}
		return nil, errors.InternalServer("GET_FAILED", err.Error())
	}
	
	return &pb.GetArticleReply{
		Article: s.toPBArticleDetail(article),
	}, nil
}

// CreateArticle 创建文章（管理员）
func (s *ArticleService) CreateArticle(ctx context.Context, req *pb.CreateArticleRequest) (*pb.CreateArticleReply, error) {
	// TODO: 添加管理员权限检查
	
	// 验证必填字段
	if req.Title == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "title is required")
	}
	if req.Content == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "content is required")
	}
	if req.Category == "" {
		return nil, errors.BadRequest("INVALID_PARAMS", "category is required")
	}
	
	article := &biz.Article{
		Title:       req.Title,
		Author:      req.Author,
		Content:     req.Content,
		Category:    req.Category,
		Tags:        req.Tags,
	}
	
	if req.CoverImage != nil {
		article.CoverImage = *req.CoverImage
	}
	if req.Summary != nil {
		article.Summary = *req.Summary
	}
	if req.ContentHtml != nil {
		article.ContentHTML = *req.ContentHtml
	}
	if req.Status != nil {
		article.Status = *req.Status
	}
	if req.PublishedAt != nil {
		publishedAt, err := time.Parse(time.RFC3339, *req.PublishedAt)
		if err == nil {
			article.PublishedAt = &publishedAt
		}
	}
	
	created, err := s.uc.CreateArticle(ctx, article)
	if err != nil {
		s.log.Errorf("create article error: %v", err)
		return nil, errors.InternalServer("CREATE_FAILED", err.Error())
	}
	
	return &pb.CreateArticleReply{
		Id:      created.ID,
		Message: "创建成功",
	}, nil
}

// UpdateArticle 更新文章（管理员）
func (s *ArticleService) UpdateArticle(ctx context.Context, req *pb.UpdateArticleRequest) (*pb.UpdateArticleReply, error) {
	// TODO: 添加管理员权限检查
	
	if req.Id <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid article id")
	}
	
	article := &biz.Article{
		ID: req.Id,
	}
	
	if req.Title != nil {
		article.Title = *req.Title
	}
	if req.Author != nil {
		article.Author = *req.Author
	}
	if req.CoverImage != nil {
		article.CoverImage = *req.CoverImage
	}
	if req.Summary != nil {
		article.Summary = *req.Summary
	}
	if req.Content != nil {
		article.Content = *req.Content
	}
	if req.ContentHtml != nil {
		article.ContentHTML = *req.ContentHtml
		// 如果提供了 HTML，自动设置类型为 html
		if article.ContentType == "" {
			article.ContentType = "html"
		}
	}
	if req.Category != nil {
		article.Category = *req.Category
	}
	if len(req.Tags) > 0 {
		article.Tags = req.Tags
	}
	if req.Status != nil {
		article.Status = *req.Status
	}
	if req.PublishedAt != nil {
		publishedAt, err := time.Parse(time.RFC3339, *req.PublishedAt)
		if err == nil {
			article.PublishedAt = &publishedAt
		}
	}
	
	if err := s.uc.UpdateArticle(ctx, req.Id, article); err != nil {
		s.log.Errorf("update article error: %v", err)
		if err == biz.ErrArticleNotFound {
			return nil, errors.NotFound("ARTICLE_NOT_FOUND", "文章不存在")
		}
		return nil, errors.InternalServer("UPDATE_FAILED", err.Error())
	}
	
	return &pb.UpdateArticleReply{
		Message: "更新成功",
	}, nil
}

// DeleteArticle 删除文章（管理员）
func (s *ArticleService) DeleteArticle(ctx context.Context, req *pb.DeleteArticleRequest) (*emptypb.Empty, error) {
	// TODO: 添加管理员权限检查
	
	if req.Id <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid article id")
	}
	
	if err := s.uc.DeleteArticle(ctx, req.Id); err != nil {
		s.log.Errorf("delete article error: %v", err)
		if err == biz.ErrArticleNotFound {
			return nil, errors.NotFound("ARTICLE_NOT_FOUND", "文章不存在")
		}
		return nil, errors.InternalServer("DELETE_FAILED", err.Error())
	}
	
	return &emptypb.Empty{}, nil
}

// IncrementViewCount 增加阅读量
func (s *ArticleService) IncrementViewCount(ctx context.Context, req *pb.IncrementViewCountRequest) (*emptypb.Empty, error) {
	if req.Id <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid article id")
	}
	
	if err := s.uc.IncrementViewCount(ctx, req.Id); err != nil {
		s.log.Errorf("increment view count error: %v", err)
		return nil, errors.InternalServer("INCREMENT_FAILED", err.Error())
	}
	
	return &emptypb.Empty{}, nil
}

// LikeArticle 点赞文章
func (s *ArticleService) LikeArticle(ctx context.Context, req *pb.LikeArticleRequest) (*emptypb.Empty, error) {
	if req.Id <= 0 {
		return nil, errors.BadRequest("INVALID_PARAMS", "invalid article id")
	}
	
	if err := s.uc.LikeArticle(ctx, req.Id); err != nil {
		s.log.Errorf("like article error: %v", err)
		if err == biz.ErrArticleNotFound {
			return nil, errors.NotFound("ARTICLE_NOT_FOUND", "文章不存在")
		}
		return nil, errors.InternalServer("LIKE_FAILED", err.Error())
	}
	
	return &emptypb.Empty{}, nil
}

// ListCategories 获取分类列表
func (s *ArticleService) ListCategories(ctx context.Context, req *pb.ListCategoriesRequest) (*pb.ListCategoriesReply, error) {
	categories, err := s.uc.ListCategories(ctx)
	if err != nil {
		s.log.Errorf("list categories error: %v", err)
		return nil, errors.InternalServer("LIST_FAILED", err.Error())
	}
	
	pbCategories := make([]*pb.Category, 0, len(categories))
	for _, category := range categories {
		pbCategories = append(pbCategories, &pb.Category{
			Name:         category.Name,
			ArticleCount: category.ArticleCount,
		})
	}
	
	return &pb.ListCategoriesReply{
		Categories: pbCategories,
	}, nil
}

// 辅助函数

func (s *ArticleService) toPBArticle(article *biz.Article) *pb.Article {
	pbArticle := &pb.Article{
		Id:           article.ID,
		Title:        article.Title,
		Author:       article.Author,
		CoverImage:   article.CoverImage,
		Summary:      article.Summary,
		Category:     article.Category,
		Tags:         article.Tags,
		Status:       article.Status,
		ViewCount:    article.ViewCount,
		LikeCount:    article.LikeCount,
		CommentCount: article.CommentCount,
		CreatedAt:    article.CreatedAt.Format(time.RFC3339),
		UpdatedAt:    article.UpdatedAt.Format(time.RFC3339),
	}
	
	if article.PublishedAt != nil {
		pbArticle.PublishedAt = article.PublishedAt.Format(time.RFC3339)
	}
	
	return pbArticle
}

func (s *ArticleService) toPBArticleDetail(article *biz.Article) *pb.ArticleDetail {
	pbArticle := &pb.ArticleDetail{
		Id:           article.ID,
		Title:        article.Title,
		Author:       article.Author,
		CoverImage:   article.CoverImage,
		Summary:      article.Summary,
		Content:      article.Content,
		ContentHtml:  article.ContentHTML,
		Category:     article.Category,
		Tags:         article.Tags,
		Status:       article.Status,
		ViewCount:    article.ViewCount,
		LikeCount:    article.LikeCount,
		CommentCount: article.CommentCount,
		CreatedAt:    article.CreatedAt.Format(time.RFC3339),
		UpdatedAt:    article.UpdatedAt.Format(time.RFC3339),
	}
	
	if article.PublishedAt != nil {
		pbArticle.PublishedAt = article.PublishedAt.Format(time.RFC3339)
	}
	
	return pbArticle
}