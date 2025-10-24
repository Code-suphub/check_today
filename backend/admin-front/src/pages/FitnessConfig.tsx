import React, { useState, useEffect } from 'react'
import {
  Card,
  Tabs,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Space,
  Popconfirm,
  Tag,
  Collapse,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import {
  getFoods,
  createFood,
  updateFood,
  deleteFood,
  getFoodCategories,
  getExercises,
  createExercise,
  updateExercise,
  deleteExercise,
  getExerciseCategories,
} from '../services/api'

const { Panel } = Collapse

interface Food {
  id: number
  name: string
  category: string
  kcalPer100g: number
  proteinPer100g?: number
  fatPer100g?: number
  carbPer100g?: number
  description?: string
}

interface Exercise {
  id: number
  name: string
  category: string
  metValue: number
  unitType: string
  canHaveWeight: boolean
  description?: string
}

const FitnessConfig: React.FC = () => {
  const [activeTab, setActiveTab] = useState('foods')
  
  // 食品相关状态
  const [foods, setFoods] = useState<Food[]>([])
  const [foodCategories, setFoodCategories] = useState<string[]>([])
  const [foodsLoading, setFoodsLoading] = useState(false)
  const [foodModalVisible, setFoodModalVisible] = useState(false)
  const [editingFood, setEditingFood] = useState<Food | null>(null)
  const [foodForm] = Form.useForm()
  const [selectedFoodCategory, setSelectedFoodCategory] = useState<string>('')
  const [foodPage, setFoodPage] = useState(1)
  const [foodTotal, setFoodTotal] = useState(0)
  const [foodSearchKeyword, setFoodSearchKeyword] = useState('')

  // 运动相关状态
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [exerciseCategories, setExerciseCategories] = useState<string[]>([])
  const [exercisesLoading, setExercisesLoading] = useState(false)
  const [exerciseModalVisible, setExerciseModalVisible] = useState(false)
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null)
  const [exerciseForm] = Form.useForm()
  const [selectedExerciseCategory, setSelectedExerciseCategory] = useState<string>('')
  const [exercisePage, setExercisePage] = useState(1)
  const [exerciseTotal, setExerciseTotal] = useState(0)
  const [exerciseSearchKeyword, setExerciseSearchKeyword] = useState('')

  useEffect(() => {
    fetchFoodCategories()
    fetchExerciseCategories()
  }, [])

  useEffect(() => {
    if (activeTab === 'foods') {
      fetchFoods()
    } else if (activeTab === 'exercises') {
      fetchExercises()
    }
  }, [activeTab, foodPage, selectedFoodCategory, exercisePage, selectedExerciseCategory])

  // ==================== 食品管理 ====================

  const fetchFoodCategories = async () => {
    try {
      const res = await getFoodCategories()
      setFoodCategories(res.categories || [])
    } catch (error: any) {
      console.error('获取食品分类失败:', error)
    }
  }

  const fetchFoods = async () => {
    setFoodsLoading(true)
    try {
      const res = await getFoods({
        page: foodPage,
        pageSize: 20,
        category: selectedFoodCategory || undefined,
      })
      setFoods(res.foods || [])
      setFoodTotal(res.total || 0)
    } catch (error: any) {
      message.error('获取食品列表失败: ' + (error.response?.data?.message || error.message))
    } finally {
      setFoodsLoading(false)
    }
  }

  const handleAddFood = () => {
    setEditingFood(null)
    foodForm.resetFields()
    setFoodModalVisible(true)
  }

  const handleEditFood = (record: Food) => {
    setEditingFood(record)
    foodForm.setFieldsValue(record)
    setFoodModalVisible(true)
  }

  const handleDeleteFood = async (id: number) => {
    try {
      await deleteFood(id)
      message.success('删除成功')
      fetchFoods()
    } catch (error: any) {
      message.error('删除失败: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleFoodSubmit = async () => {
    try {
      const values = await foodForm.validateFields()
      if (editingFood) {
        await updateFood(editingFood.id, values)
        message.success('更新成功')
      } else {
        await createFood(values)
        message.success('创建成功')
      }
      setFoodModalVisible(false)
      fetchFoods()
    } catch (error: any) {
      if (error.errorFields) {
        // 表单验证错误
        return
      }
      message.error('保存失败: ' + (error.response?.data?.message || error.message))
    }
  }

  // ==================== 运动管理 ====================

  const fetchExerciseCategories = async () => {
    try {
      const res = await getExerciseCategories()
      setExerciseCategories(res.categories || [])
    } catch (error: any) {
      console.error('获取运动分类失败:', error)
    }
  }

  const fetchExercises = async () => {
    setExercisesLoading(true)
    try {
      const res = await getExercises({
        page: exercisePage,
        pageSize: 20,
        category: selectedExerciseCategory || undefined,
      })
      setExercises(res.exercises || [])
      setExerciseTotal(res.total || 0)
    } catch (error: any) {
      message.error('获取运动列表失败: ' + (error.response?.data?.message || error.message))
    } finally {
      setExercisesLoading(false)
    }
  }

  const handleAddExercise = () => {
    setEditingExercise(null)
    exerciseForm.resetFields()
    setExerciseModalVisible(true)
  }

  const handleEditExercise = (record: Exercise) => {
    setEditingExercise(record)
    exerciseForm.setFieldsValue(record)
    setExerciseModalVisible(true)
  }

  const handleDeleteExercise = async (id: number) => {
    try {
      await deleteExercise(id)
      message.success('删除成功')
      fetchExercises()
    } catch (error: any) {
      message.error('删除失败: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleExerciseSubmit = async () => {
    try {
      const values = await exerciseForm.validateFields()
      if (editingExercise) {
        await updateExercise(editingExercise.id, values)
        message.success('更新成功')
      } else {
        await createExercise(values)
        message.success('创建成功')
      }
      setExerciseModalVisible(false)
      fetchExercises()
    } catch (error: any) {
      if (error.errorFields) {
        return
      }
      message.error('保存失败: ' + (error.response?.data?.message || error.message))
    }
  }

  // ==================== 食品表格列 ====================

  const foodColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '食品名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category: string) => <Tag color="blue">{category}</Tag>,
    },
    {
      title: '热量(kcal/100g)',
      dataIndex: 'kcalPer100g',
      key: 'kcalPer100g',
      width: 130,
      render: (val: number) => val?.toFixed(1),
    },
    {
      title: '蛋白质(g/100g)',
      dataIndex: 'proteinPer100g',
      key: 'proteinPer100g',
      width: 130,
      render: (val: number) => val?.toFixed(1) || '-',
    },
    {
      title: '脂肪(g/100g)',
      dataIndex: 'fatPer100g',
      key: 'fatPer100g',
      width: 120,
      render: (val: number) => val?.toFixed(1) || '-',
    },
    {
      title: '碳水(g/100g)',
      dataIndex: 'carbPer100g',
      key: 'carbPer100g',
      width: 120,
      render: (val: number) => val?.toFixed(1) || '-',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: Food) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditFood(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此食品吗？"
            onConfirm={() => handleDeleteFood(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  // ==================== 运动表格列 ====================

  const exerciseColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '运动名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category: string) => <Tag color="green">{category}</Tag>,
    },
    {
      title: 'MET值',
      dataIndex: 'metValue',
      key: 'metValue',
      width: 100,
      render: (val: number) => val?.toFixed(1),
    },
    {
      title: '单位类型',
      dataIndex: 'unitType',
      key: 'unitType',
      width: 120,
      render: (type: string) => {
        const typeMap: Record<string, string> = {
          duration: '时长',
          distance: '距离',
          reps: '次数',
          duration_distance: '时长+距离',
        }
        return <Tag>{typeMap[type] || type}</Tag>
      },
    },
    {
      title: '支持负重',
      dataIndex: 'canHaveWeight',
      key: 'canHaveWeight',
      width: 100,
      render: (val: boolean) => (val ? <Tag color="success">是</Tag> : <Tag>否</Tag>),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: Exercise) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditExercise(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此运动吗？"
            onConfirm={() => handleDeleteExercise(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  // ==================== 渲染 ====================

  return (
    <div style={{ padding: '24px' }}>
      <Card title="减肥计算器配置管理">
        <Collapse defaultActiveKey={['1']} ghost>
          <Panel header="食品库管理" key="1">
            <Card
              size="small"
              extra={
                <Space>
                  <Select
                    placeholder="选择分类"
                    allowClear
                    style={{ width: 150 }}
                    value={selectedFoodCategory || undefined}
                    onChange={(val) => {
                      setSelectedFoodCategory(val || '')
                      setFoodPage(1)
                    }}
                  >
                    {foodCategories.map((cat) => (
                      <Select.Option key={cat} value={cat}>
                        {cat}
                      </Select.Option>
                    ))}
                  </Select>
                  <Button icon={<ReloadOutlined />} onClick={fetchFoods}>
                    刷新
                  </Button>
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleAddFood}>
                    添加食品
                  </Button>
                </Space>
              }
            >
              <Table
                columns={foodColumns}
                dataSource={foods}
                rowKey="id"
                loading={foodsLoading}
                scroll={{ x: 1200 }}
                pagination={{
                  current: foodPage,
                  pageSize: 20,
                  total: foodTotal,
                  showSizeChanger: false,
                  showTotal: (total) => `共 ${total} 条`,
                  onChange: (page) => setFoodPage(page),
                }}
              />
            </Card>
          </Panel>

          <Panel header="运动库管理" key="2">
            <Card
              size="small"
              extra={
                <Space>
                  <Select
                    placeholder="选择分类"
                    allowClear
                    style={{ width: 150 }}
                    value={selectedExerciseCategory || undefined}
                    onChange={(val) => {
                      setSelectedExerciseCategory(val || '')
                      setExercisePage(1)
                    }}
                  >
                    {exerciseCategories.map((cat) => (
                      <Select.Option key={cat} value={cat}>
                        {cat}
                      </Select.Option>
                    ))}
                  </Select>
                  <Button icon={<ReloadOutlined />} onClick={fetchExercises}>
                    刷新
                  </Button>
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleAddExercise}>
                    添加运动
                  </Button>
                </Space>
              }
            >
              <Table
                columns={exerciseColumns}
                dataSource={exercises}
                rowKey="id"
                loading={exercisesLoading}
                scroll={{ x: 1200 }}
                pagination={{
                  current: exercisePage,
                  pageSize: 20,
                  total: exerciseTotal,
                  showSizeChanger: false,
                  showTotal: (total) => `共 ${total} 条`,
                  onChange: (page) => setExercisePage(page),
                }}
              />
            </Card>
          </Panel>
        </Collapse>
      </Card>

      {/* 食品编辑Modal */}
      <Modal
        title={editingFood ? '编辑食品' : '添加食品'}
        open={foodModalVisible}
        onOk={handleFoodSubmit}
        onCancel={() => setFoodModalVisible(false)}
        width={600}
      >
        <Form form={foodForm} layout="vertical">
          <Form.Item
            label="食品名称"
            name="name"
            rules={[{ required: true, message: '请输入食品名称' }]}
          >
            <Input placeholder="例如：鸡胸肉" />
          </Form.Item>

          <Form.Item
            label="分类"
            name="category"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select placeholder="选择分类">
              {foodCategories.map((cat) => (
                <Select.Option key={cat} value={cat}>
                  {cat}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="热量 (kcal/100g)"
            name="kcalPer100g"
            rules={[{ required: true, message: '请输入热量' }]}
          >
            <InputNumber min={0} max={9999} precision={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="蛋白质 (g/100g)" name="proteinPer100g">
            <InputNumber min={0} max={100} precision={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="脂肪 (g/100g)" name="fatPer100g">
            <InputNumber min={0} max={100} precision={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="碳水化合物 (g/100g)" name="carbPer100g">
            <InputNumber min={0} max={100} precision={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="描述" name="description">
            <Input.TextArea rows={3} placeholder="食品描述" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 运动编辑Modal */}
      <Modal
        title={editingExercise ? '编辑运动' : '添加运动'}
        open={exerciseModalVisible}
        onOk={handleExerciseSubmit}
        onCancel={() => setExerciseModalVisible(false)}
        width={600}
      >
        <Form form={exerciseForm} layout="vertical">
          <Form.Item
            label="运动名称"
            name="name"
            rules={[{ required: true, message: '请输入运动名称' }]}
          >
            <Input placeholder="例如：跑步" />
          </Form.Item>

          <Form.Item
            label="分类"
            name="category"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select placeholder="选择分类">
              {exerciseCategories.map((cat) => (
                <Select.Option key={cat} value={cat}>
                  {cat}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="MET值（代谢当量）"
            name="metValue"
            rules={[{ required: true, message: '请输入MET值' }]}
            extra="MET值越高，消耗热量越多。静坐为1，快走约3.5，跑步约7-10"
          >
            <InputNumber min={1} max={20} precision={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="单位类型"
            name="unitType"
            rules={[{ required: true, message: '请选择单位类型' }]}
          >
            <Select placeholder="选择单位类型">
              <Select.Option value="duration">时长（分钟）</Select.Option>
              <Select.Option value="distance">距离（公里）</Select.Option>
              <Select.Option value="reps">次数</Select.Option>
              <Select.Option value="duration_distance">时长+距离</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="是否支持负重" name="canHaveWeight" valuePropName="checked">
            <Select>
              <Select.Option value={true}>是</Select.Option>
              <Select.Option value={false}>否</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="描述" name="description">
            <Input.TextArea rows={3} placeholder="运动描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default FitnessConfig
