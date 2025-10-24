import React, { useEffect, useState } from 'react';
import { Card, Typography, Tag, Space, Spin, message, Breadcrumb, Button, Divider } from 'antd';
import { EyeOutlined, LikeOutlined, CalendarOutlined, HomeOutlined, LeftOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '../services/api';
import '../styles/markdown.css';

const { Title, Paragraph } = Typography;

interface Article {
  id: number;
  title: string;
  content: string;
  category: string;
  tags: string;
  author: string;
  viewCount: number;
  likeCount: number;
  publishedAt: string;
  createdAt: string;
}

const MortgageArticleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadArticle(parseInt(id));
    }
  }, [id]);

  const loadArticle = async (articleId: number) => {
    setLoading(true);
    try {
      const response = await api.get(`/articles/${articleId}`);
      setArticle(response.data);
    } catch (error) {
      console.error('加载文章失败:', error);
      message.error('加载文章失败');
    } finally {
      setLoading(false);
    }
  };

  const parseTags = (tags: string): string[] => {
    if (!tags) return [];
    if (tags.startsWith('{') && tags.endsWith('}')) {
      return tags.slice(1, -1).split(',');
    }
    return tags.split(',');
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!article) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Paragraph>文章不存在</Paragraph>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: 900, margin: '0 auto' }}>
      <Breadcrumb style={{ marginBottom: 24 }}>
        <Breadcrumb.Item>
          <HomeOutlined />
        </Breadcrumb.Item>
        <Breadcrumb.Item onClick={() => navigate('/mortgage')}>
          房贷计算器
        </Breadcrumb.Item>
        <Breadcrumb.Item onClick={() => navigate('/mortgage/articles')}>
          相关文章
        </Breadcrumb.Item>
        <Breadcrumb.Item>{article.title}</Breadcrumb.Item>
      </Breadcrumb>

      <Button 
        icon={<LeftOutlined />} 
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        返回
      </Button>

      <Card>
        <Title level={2}>{article.title}</Title>

        <Space split="|" style={{ marginBottom: 24, color: '#999' }}>
          <span>分类: {article.category}</span>
          <span>作者: {article.author}</span>
          <span>
            <CalendarOutlined /> {new Date(article.publishedAt || article.createdAt).toLocaleString()}
          </span>
          <span>
            <EyeOutlined /> {article.viewCount}
          </span>
          <span>
            <LikeOutlined /> {article.likeCount}
          </span>
        </Space>

        <div style={{ marginBottom: 24 }}>
          {parseTags(article.tags).map((tag, index) => (
            <Tag key={index} color="blue" style={{ marginRight: 8 }}>
              {tag}
            </Tag>
          ))}
        </div>

        <Divider />

        <div 
          style={{ 
            lineHeight: '1.8',
            fontSize: '16px'
          }}
          className="markdown-content"
        >
          <ReactMarkdown>{article.content}</ReactMarkdown>
        </div>

        <Divider />

        <div style={{ textAlign: 'center' }}>
          <Button 
            type="primary" 
            size="large"
            onClick={() => navigate('/mortgage')}
          >
            前往房贷计算器
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default MortgageArticleDetail;
