import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, message } from 'antd'
import {
  UserOutlined,
  FileTextOutlined,
  DollarOutlined,
  HeartOutlined,
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { getDashboard } from '../services/api'

interface DashboardData {
  metrics: {
    total_users: number
    today_new_users: number
    total_articles: number
    published_articles: number
    total_salary_records: number
    total_menstrual_records: number
    user_growth: {
      daily_data: Array<{ date: string; value: number }>
    }
    top_articles: Array<{
      id: number
      title: string
      view_count: number
      like_count: number
    }>
    category_stats: Array<{
      category: string
      article_count: number
      total_views: number
    }>
  }
}

const Dashboard = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const result = await getDashboard()
      setData(result)
    } catch (error) {
      message.error('获取数据失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  // 用户增长趋势图配置
  const getUserGrowthOption = () => {
    const dates = data?.metrics.user_growth.daily_data.map((d) => d.date) || []
    const values = data?.metrics.user_growth.daily_data.map((d) => d.value) || []

    return {
      title: { text: '用户增长趋势（最近7天）' },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: dates,
      },
      yAxis: { type: 'value' },
      series: [
        {
          data: values,
          type: 'line',
          smooth: true,
          areaStyle: {},
        },
      ],
    }
  }

  // 分类统计饼图配置
  const getCategoryOption = () => {
    const data2 =
      data?.metrics.category_stats.map((c) => ({
        value: c.article_count,
        name: c.category,
      })) || []

    return {
      title: { text: '文章分类统计' },
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', left: 'left' },
      series: [
        {
          type: 'pie',
          radius: '50%',
          data: data2,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    }
  }

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="总用户数"
              value={data?.metrics.total_users || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="今日新增"
              value={data?.metrics.today_new_users || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="文章总数"
              value={data?.metrics.total_articles || 0}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="已发布"
              value={data?.metrics.published_articles || 0}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="薪资记录"
              value={data?.metrics.total_salary_records || 0}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="月经记录"
              value={data?.metrics.total_menstrual_records || 0}
              prefix={<HeartOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card loading={loading}>
            {data && (
              <ReactECharts
                option={getUserGrowthOption()}
                style={{ height: '400px' }}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card loading={loading}>
            {data && (
              <ReactECharts
                option={getCategoryOption()}
                style={{ height: '400px' }}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card title="热门文章 Top 5" loading={loading}>
            {data?.metrics.top_articles.map((article, index) => (
              <div
                key={article.id}
                style={{
                  padding: '12px 0',
                  borderBottom:
                    index < data.metrics.top_articles.length - 1
                      ? '1px solid #f0f0f0'
                      : 'none',
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
                  {index + 1}. {article.title}
                </div>
                <div style={{ color: '#999', fontSize: 12 }}>
                  阅读量: {article.view_count} | 点赞: {article.like_count}
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
