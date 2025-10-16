import { useEffect, useState } from 'react'
import { Table, Card, Input, message, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { getUsers } from '../services/api'
import dayjs from 'dayjs'

interface UserData {
  id: number
  openid: string
  nickname: string
  avatar_url: string
  created_at: string
  last_login_at: string
  record_count: number
}

const Users = () => {
  const [loading, setLoading] = useState(false)
  const [users, setUsers] = useState<UserData[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [keyword, setKeyword] = useState('')

  useEffect(() => {
    fetchData()
  }, [page, pageSize])

  const fetchData = async () => {
    try {
      setLoading(true)
      const result: any = await getUsers({ page, page_size: pageSize, keyword })
      setUsers(result.users || [])
      setTotal(result.total || 0)
    } catch (error) {
      message.error('获取用户列表失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const columns: ColumnsType<UserData> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
      key: 'nickname',
    },
    {
      title: 'OpenID',
      dataIndex: 'openid',
      key: 'openid',
      ellipsis: true,
      render: (text) => <span style={{ fontSize: 12 }}>{text}</span>,
    },
    {
      title: '记录数',
      dataIndex: 'record_count',
      key: 'record_count',
      width: 100,
      render: (count) => <Tag color="blue">{count}</Tag>,
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (text) =>
        text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
    {
      title: '最后登录',
      dataIndex: 'last_login_at',
      key: 'last_login_at',
      width: 180,
      render: (text) =>
        text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
  ]

  return (
    <Card title="用户管理">
      <div style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="搜索昵称或OpenID"
          onSearch={(value) => {
            setKeyword(value)
            setPage(1)
            fetchData()
          }}
          style={{ width: 300 }}
          allowClear
        />
      </div>
      <Table
        columns={columns}
        dataSource={users}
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

export default Users
