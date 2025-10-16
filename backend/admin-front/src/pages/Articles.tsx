import { useEffect, useState } from 'react'
import { Table, Card, Button, Tag, message, Popconfirm } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { EyeOutlined, LikeOutlined, DeleteOutlined } from '@ant-design/icons'
import { getArticles, deleteArticle } from '../services/api'
import dayjs from 'dayjs'

interface ArticleData {
  id: number
  title: string
  author: string
  category: string
  status: number
  view_count: number
  like_count: number
  comment_count: number
  published_at: string
  created_at: string
}

const statusMap: Record<number, { text: string; color: string }> = {
  1: { text: '草稿', color: 'default' },
  2: { text: '已发布', color: 'success' },
  3: { text: '已下架', color: 'error' },
}

const Articles = () => {
  const [loading, setLoading] = useState(false)
  const [articles, setArticles] = useState<ArticleData[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  useEffect(() => {
    fetchData()
  }, [page, pageSize])

  const fetchData = async () => {
    try {
      setLoading(true)
      const result: any = await getArticles({ page, page_size: pageSize })
      setArticles(result.articles || [])
      setTotal(result.total || 0)
    } catch (error) {
      message.error('获取文章列表失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteArticle(id)
      message.success('删除成功')
      fetchData()
    } catch (error) {
      message.error('删除失败')
      console.error(error)
    }
  }

  const columns: ColumnsType<ArticleData> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      width: 120,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const { text, color } = statusMap[status] || statusMap[1]
        return <Tag color={color}>{text}</Tag>
      },
    },
    {
      title: '阅读',
      dataIndex: 'view_count',
      key: 'view_count',
      width: 100,
      render: (count) => (
        <span>
          <EyeOutlined /> {count}
        </span>
      ),
    },
    {
      title: '点赞',
      dataIndex: 'like_count',
      key: 'like_count',
      width: 100,
      render: (count) => (
        <span>
          <LikeOutlined /> {count}
        </span>
      ),
    },
    {
      title: '发布时间',
      dataIndex: 'published_at',
      key: 'published_at',
      width: 180,
      render: (text) =>
        text ? dayjs(text).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Popconfirm
          title="确定删除？"
          onConfirm={() => handleDelete(record.id)}
        >
          <Button
            type="link"
            danger
            size="small"
            icon={<DeleteOutlined />}
          >
            删除
          </Button>
        </Popconfirm>
      ),
    },
  ]

  return (
    <Card title="文章管理">
      <Table
        columns={columns}
        dataSource={articles}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (page, pageSize) => {
            setPage(page)
            setPageSize(pageSize)
          },
        }}
      />
    </Card>
  )
}

export default Articles
