import React, { useEffect, useState } from 'react';
import { Card, List, Tag, Space, Typography, Spin, message, Breadcrumb } from 'antd';
import { EyeOutlined, LikeOutlined, CalendarOutlined, HomeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const { Title, Paragraph } = Typography;

interface Article {
  id: number;
  title: string;
  summary?: string;
  category: string;
  tags: string;
  author: string;
  viewCount: number;
  likeCount: number;
  publishedAt: string;
  createdAt: string;
}

const MortgageArticles: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    setLoading(true);
    try {
      // 获取房贷相关文章
      const response = await api.get('/articles', {
        params: {
          page: 1,
          pageSize: 20,
          category: '房贷政策,使用指南'
        }
      });
      setArticles(response.data.list || []);
    } catch (error) {
      console.error('加载文章失败:', error);
      message.error('加载文章失败');
    } finally {
      setLoading(false);
    }
  };

  const handleArticleClick = (id: number) => {
    navigate(`/mortgage-article/${id}`);
  };

  const parseTags = (tags: string): string[] => {
    if (!tags) return [];
    // 处理PostgreSQL数组格式 {tag1,tag2} 或逗号分隔的字符串
    if (tags.startsWith('{') && tags.endsWith('}')) {
      return tags.slice(1, -1).split(',');
    }
    return tags.split(',');
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      <Breadcrumb style={{ marginBottom: 24 }}>
        <Breadcrumb.Item>
          <HomeOutlined />
        </Breadcrumb.Item>
        <Breadcrumb.Item onClick={() => navigate('/mortgage')}>
          房贷计算器
        </Breadcrumb.Item>
        <Breadcrumb.Item>相关文章</Breadcrumb.Item>
      </Breadcrumb>

      <Title level={2}>房贷政策与使用指南</Title>
      <Paragraph type="secondary">
        了解最新房贷政策，掌握计算器使用方法，轻松规划购房预算
      </Paragraph>

      <Spin spinning={loading}>
        <List
          grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2, xl: 2, xxl: 3 }}
          dataSource={articles}
          renderItem={(article) => (
            <List.Item>
              <Card
                hoverable
                onClick={() => handleArticleClick(article.id)}
                style={{ height: '100%' }}
              >
                <Title level={4} style={{ marginBottom: 12 }}>
                  {article.title}
                </Title>
                
                <Paragraph 
                  ellipsis={{ rows: 2 }} 
                  type="secondary"
                  style={{ minHeight: 44, marginBottom: 16 }}
                >
                  {article.summary || '点击查看详情...'}
                </Paragraph>

                <div style={{ marginBottom: 12 }}>
                  {parseTags(article.tags).map((tag, index) => (
                    <Tag key={index} color="blue" style={{ marginBottom: 4 }}>
                      {tag}
                    </Tag>
                  ))}
                </div>

                <Space split="|" style={{ color: '#999', fontSize: 12 }}>
                  <span>
                    <CalendarOutlined /> {new Date(article.publishedAt || article.createdAt).toLocaleDateString()}
                  </span>
                  <span>
                    <EyeOutlined /> {article.viewCount}
                  </span>
                  <span>
                    <LikeOutlined /> {article.likeCount}
                  </span>
                </Space>
              </Card>
            </List.Item>
          )}
        />
      </Spin>
    </div>
  );
};

export default MortgageArticles;
