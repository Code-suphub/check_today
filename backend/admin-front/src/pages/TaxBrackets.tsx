import { useEffect, useState } from 'react'
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  message,
  Space,
  Tag,
  Select,
  Popconfirm,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import api from '../services/api'

const { Option } = Select

interface TaxBracket {
  id: number
  name: string
  bracketOrder: number
  minIncome: number
  maxIncome: number
  taxRate: number
  quickDeduction: number
  description?: string
  year: number
  status: string
  createdAt: string
  updatedAt: string
}

const TaxBrackets = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<TaxBracket[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingBracket, setEditingBracket] = useState<TaxBracket | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const result: any = await api.get('/calculator/tax-brackets')
      console.log('Tax brackets response:', result)
      if (result && result.brackets) {
        setData(result.brackets)
      }
    } catch (error) {
      console.error('获取个税阶梯数据失败:', error)
      message.error('获取个税阶梯数据失败')
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingBracket(null)
    form.resetFields()
    form.setFieldsValue({
      year: new Date().getFullYear(),
      status: 'active'
    })
    setModalVisible(true)
  }

  const handleEdit = (record: TaxBracket) => {
    setEditingBracket(record)
    form.setFieldsValue({
      ...record,
      taxRate: record.taxRate * 100, // 转换为百分比显示
    })
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/calculator/tax-brackets/${id}`)
      message.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除失败:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      
      // 将百分比转换为小数，并固定添加大类小类字段
      const bracketData = {
        ...values,
        category: 'tax_calculation',
        subCategory: 'personal_income_tax',
        taxRate: values.taxRate / 100,
      }

      if (editingBracket) {
        await api.put(`/calculator/tax-brackets/${editingBracket.id}`, bracketData)
        message.success('更新成功')
      } else {
        await api.post('/calculator/tax-brackets', bracketData)
        message.success('创建成功')
      }

      setModalVisible(false)
      fetchData()
    } catch (error) {
      console.error('操作失败:', error)
      message.error('操作失败')
    }
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '阶梯名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '序号',
      dataIndex: 'bracketOrder',
      key: 'bracketOrder',
      width: 60,
      sorter: (a: TaxBracket, b: TaxBracket) => a.bracketOrder - b.bracketOrder,
    },
    {
      title: '最低收入',
      dataIndex: 'minIncome',
      key: 'minIncome',
      width: 100,
      render: (value: number) => `¥${value.toLocaleString()}`,
    },
    {
      title: '最高收入',
      dataIndex: 'maxIncome',
      key: 'maxIncome',
      width: 100,
      render: (value: number) => value === -1 ? '无上限' : `¥${value.toLocaleString()}`,
    },
    {
      title: '税率',
      dataIndex: 'taxRate',
      key: 'taxRate',
      width: 80,
      render: (value: number) => `${(value * 100).toFixed(2)}%`,
    },
    {
      title: '速算扣除数',
      dataIndex: 'quickDeduction',
      key: 'quickDeduction',
      width: 100,
      render: (value: number) => `¥${value.toLocaleString()}`,
    },
    {
      title: '年份',
      dataIndex: 'year',
      key: 'year',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '说明',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: TaxBracket) => (
        <Space>
          <Button 
            type="link" 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="确定要删除这个个税阶梯配置吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button 
              type="link" 
              size="small" 
              icon={<DeleteOutlined />}
              danger
            />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title="个税阶梯配置管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增配置
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1500 }}
          pagination={{
            total: data.length,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条/共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingBracket ? '编辑个税阶梯配置' : '新增个税阶梯配置'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={800}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            year: new Date().getFullYear(),
            status: 'active'
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Form.Item
              label="阶梯名称"
              name="name"
              rules={[{ required: true, message: '请输入阶梯名称' }]}
            >
              <Input placeholder="如：第一级、第二级等" />
            </Form.Item>

            <Form.Item
              label="阶梯序号"
              name="bracketOrder"
              rules={[{ required: true, message: '请输入阶梯序号' }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} placeholder="序号，用于排序" />
            </Form.Item>

            <Form.Item
              label="最低收入"
              name="minIncome"
              rules={[{ required: true, message: '请输入最低收入' }]}
            >
              <InputNumber min={0} style={{ width: '100%' }} placeholder="最低收入金额" />
            </Form.Item>

            <Form.Item
              label="最高收入"
              name="maxIncome"
              rules={[{ required: true, message: '请输入最高收入' }]}
            >
              <InputNumber min={-1} style={{ width: '100%' }} placeholder="-1表示无上限" />
            </Form.Item>

            <Form.Item
              label="税率(%)"
              name="taxRate"
              rules={[{ required: true, message: '请输入税率' }]}
            >
              <InputNumber min={0} max={100} precision={4} style={{ width: '100%' }} placeholder="税率百分比" />
            </Form.Item>

            <Form.Item
              label="速算扣除数"
              name="quickDeduction"
              rules={[{ required: true, message: '请输入速算扣除数' }]}
            >
              <InputNumber min={0} style={{ width: '100%' }} placeholder="速算扣除数" />
            </Form.Item>

            <Form.Item
              label="年份"
              name="year"
              rules={[{ required: true, message: '请输入适用年份' }]}
            >
              <InputNumber min={2020} max={2100} style={{ width: '100%' }} placeholder="适用年份" />
            </Form.Item>

            <Form.Item
              label="状态"
              name="status"
            >
              <Select>
                <Option value="active">启用</Option>
                <Option value="inactive">禁用</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            label="说明"
            name="description"
          >
            <Input.TextArea rows={3} placeholder="可选：配置说明或备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default TaxBrackets