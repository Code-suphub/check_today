import { useState, useEffect } from 'react'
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
  Popconfirm,
  Divider,
  Row,
  Col,
  Descriptions,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, HomeOutlined } from '@ant-design/icons'
import api from '../services/api'

interface LoanConfig {
  maxLoanAmount: number
  maxLoanRatio: number
  interestRate: number
  description: string
}

interface HouseTypeConfig {
  providentFund: LoanConfig
  commercial: LoanConfig
}

interface MortgageConfig {
  id: number
  cityName: string
  cityCode: string
  firstHouse: HouseTypeConfig
  secondHouse: HouseTypeConfig
}

const MortgageConfigPage = () => {
  const [configs, setConfigs] = useState<MortgageConfig[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [editingConfig, setEditingConfig] = useState<MortgageConfig | null>(null)
  const [selectedConfig, setSelectedConfig] = useState<MortgageConfig | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadConfigs()
  }, [])

  const loadConfigs = async () => {
    setLoading(true)
    try {
      const res = await api.get('/calculator/mortgage/configs')
      // admin-front的api响应拦截器已经返回了response.data，所以直接用res
      setConfigs(res.configs || [])
    } catch (error) {
      message.error('加载配置失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingConfig(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (config: MortgageConfig) => {
    setEditingConfig(config)
    form.setFieldsValue({
      cityName: config.cityName,
      cityCode: config.cityCode,
      // 首套房 - 公积金
      firstHouse_pf_maxAmount: config.firstHouse.providentFund.maxLoanAmount,
      firstHouse_pf_maxRatio: config.firstHouse.providentFund.maxLoanRatio * 100,
      firstHouse_pf_rate: config.firstHouse.providentFund.interestRate * 100,
      firstHouse_pf_desc: config.firstHouse.providentFund.description,
      // 首套房 - 商业
      firstHouse_cm_maxRatio: config.firstHouse.commercial.maxLoanRatio * 100,
      firstHouse_cm_rate: config.firstHouse.commercial.interestRate * 100,
      firstHouse_cm_desc: config.firstHouse.commercial.description,
      // 二套房 - 公积金
      secondHouse_pf_maxAmount: config.secondHouse.providentFund.maxLoanAmount,
      secondHouse_pf_maxRatio: config.secondHouse.providentFund.maxLoanRatio * 100,
      secondHouse_pf_rate: config.secondHouse.providentFund.interestRate * 100,
      secondHouse_pf_desc: config.secondHouse.providentFund.description,
      // 二套房 - 商业
      secondHouse_cm_maxRatio: config.secondHouse.commercial.maxLoanRatio * 100,
      secondHouse_cm_rate: config.secondHouse.commercial.interestRate * 100,
      secondHouse_cm_desc: config.secondHouse.commercial.description,
    })
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/calculator/mortgage/configs/${id}`)
      message.success('删除成功')
      loadConfigs()
    } catch (error) {
      message.error('删除失败')
      console.error(error)
    }
  }

  const handleViewDetail = (config: MortgageConfig) => {
    setSelectedConfig(config)
    setDetailVisible(true)
  }

  const handleSubmit = async (values: any) => {
    try {
      const data = {
        cityName: values.cityName,
        cityCode: values.cityCode,
        firstHouse: {
          providentFund: {
            maxLoanAmount: values.firstHouse_pf_maxAmount,
            maxLoanRatio: values.firstHouse_pf_maxRatio / 100,
            interestRate: values.firstHouse_pf_rate / 100,
            description: values.firstHouse_pf_desc,
          },
          commercial: {
            maxLoanAmount: 0,
            maxLoanRatio: values.firstHouse_cm_maxRatio / 100,
            interestRate: values.firstHouse_cm_rate / 100,
            description: values.firstHouse_cm_desc,
          },
        },
        secondHouse: {
          providentFund: {
            maxLoanAmount: values.secondHouse_pf_maxAmount,
            maxLoanRatio: values.secondHouse_pf_maxRatio / 100,
            interestRate: values.secondHouse_pf_rate / 100,
            description: values.secondHouse_pf_desc,
          },
          commercial: {
            maxLoanAmount: 0,
            maxLoanRatio: values.secondHouse_cm_maxRatio / 100,
            interestRate: values.secondHouse_cm_rate / 100,
            description: values.secondHouse_cm_desc,
          },
        },
      }

      if (editingConfig) {
        await api.put(`/calculator/mortgage/configs/${editingConfig.id}`, data)
        message.success('更新成功')
      } else {
        await api.post('/calculator/mortgage/configs', data)
        message.success('创建成功')
      }

      setModalVisible(false)
      loadConfigs()
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败')
      console.error(error)
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '城市名称', dataIndex: 'cityName', key: 'cityName' },
    { title: '城市代码', dataIndex: 'cityCode', key: 'cityCode' },
    {
      title: '首套公积金利率',
      key: 'firstPfRate',
      render: (record: MortgageConfig) => `${(record.firstHouse.providentFund.interestRate * 100).toFixed(2)}%`,
    },
    {
      title: '首套商贷利率',
      key: 'firstCmRate',
      render: (record: MortgageConfig) => `${(record.firstHouse.commercial.interestRate * 100).toFixed(2)}%`,
    },
    {
      title: '二套公积金利率',
      key: 'secondPfRate',
      render: (record: MortgageConfig) => `${(record.secondHouse.providentFund.interestRate * 100).toFixed(2)}%`,
    },
    {
      title: '二套商贷利率',
      key: 'secondCmRate',
      render: (record: MortgageConfig) => `${(record.secondHouse.commercial.interestRate * 100).toFixed(2)}%`,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (record: MortgageConfig) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleViewDetail(record)}>
            查看
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <Card
        title={
          <Space>
            <HomeOutlined />
            房贷配置管理
          </Space>
        }
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新增配置
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={configs}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 编辑/创建弹窗 */}
      <Modal
        title={editingConfig ? '编辑配置' : '新增配置'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={900}
        destroyOnClose={true}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="城市名称"
                name="cityName"
                rules={[{ required: true, message: '请输入城市名称' }]}
              >
                <Input placeholder="例如: 北京" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="城市代码"
                name="cityCode"
                rules={[{ required: true, message: '请输入城市代码' }]}
              >
                <Input placeholder="例如: beijing" disabled={!!editingConfig} />
              </Form.Item>
            </Col>
          </Row>

          <Divider>首套房配置</Divider>

          <Card size="small" title="公积金贷款" style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="最高额度（万元）"
                  name="firstHouse_pf_maxAmount"
                  rules={[{ required: true }]}
                >
                  <InputNumber style={{ width: '100%' }} min={0} addonAfter="万元" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="最高比例（%）"
                  name="firstHouse_pf_maxRatio"
                  rules={[{ required: true }]}
                >
                  <InputNumber style={{ width: '100%' }} min={0} max={100} addonAfter="%" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="年利率（%）" name="firstHouse_pf_rate" rules={[{ required: true }]}>
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    max={100}
                    step={0.01}
                    addonAfter="%"
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item label="说明" name="firstHouse_pf_desc">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Card>

          <Card size="small" title="商业贷款" style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="最高比例（%）"
                  name="firstHouse_cm_maxRatio"
                  rules={[{ required: true }]}
                >
                  <InputNumber style={{ width: '100%' }} min={0} max={100} addonAfter="%" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="年利率（%）" name="firstHouse_cm_rate" rules={[{ required: true }]}>
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    max={100}
                    step={0.01}
                    addonAfter="%"
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item label="说明" name="firstHouse_cm_desc">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Card>

          <Divider>二套房配置</Divider>

          <Card size="small" title="公积金贷款" style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="最高额度（万元）"
                  name="secondHouse_pf_maxAmount"
                  rules={[{ required: true }]}
                >
                  <InputNumber style={{ width: '100%' }} min={0} addonAfter="万元" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="最高比例（%）"
                  name="secondHouse_pf_maxRatio"
                  rules={[{ required: true }]}
                >
                  <InputNumber style={{ width: '100%' }} min={0} max={100} addonAfter="%" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="年利率（%）" name="secondHouse_pf_rate" rules={[{ required: true }]}>
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    max={100}
                    step={0.01}
                    addonAfter="%"
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item label="说明" name="secondHouse_pf_desc">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Card>

          <Card size="small" title="商业贷款">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="最高比例（%）"
                  name="secondHouse_cm_maxRatio"
                  rules={[{ required: true }]}
                >
                  <InputNumber style={{ width: '100%' }} min={0} max={100} addonAfter="%" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="年利率（%）" name="secondHouse_cm_rate" rules={[{ required: true }]}>
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    max={100}
                    step={0.01}
                    addonAfter="%"
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item label="说明" name="secondHouse_cm_desc">
              <Input.TextArea rows={2} />
            </Form.Item>
          </Card>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="配置详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {selectedConfig && (
          <>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="城市名称">{selectedConfig.cityName}</Descriptions.Item>
              <Descriptions.Item label="城市代码">{selectedConfig.cityCode}</Descriptions.Item>
            </Descriptions>

            <Divider>首套房配置</Divider>
            <Row gutter={16}>
              <Col span={12}>
                <Card title="公积金贷款" size="small">
                  <p>最高额度: {selectedConfig.firstHouse.providentFund.maxLoanAmount}万元</p>
                  <p>
                    最高比例: {(selectedConfig.firstHouse.providentFund.maxLoanRatio * 100).toFixed(0)}%
                  </p>
                  <p>
                    年利率: {(selectedConfig.firstHouse.providentFund.interestRate * 100).toFixed(2)}%
                  </p>
                  <p>说明: {selectedConfig.firstHouse.providentFund.description}</p>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="商业贷款" size="small">
                  <p>
                    最高比例: {(selectedConfig.firstHouse.commercial.maxLoanRatio * 100).toFixed(0)}%
                  </p>
                  <p>年利率: {(selectedConfig.firstHouse.commercial.interestRate * 100).toFixed(2)}%</p>
                  <p>说明: {selectedConfig.firstHouse.commercial.description}</p>
                </Card>
              </Col>
            </Row>

            <Divider>二套房配置</Divider>
            <Row gutter={16}>
              <Col span={12}>
                <Card title="公积金贷款" size="small">
                  <p>最高额度: {selectedConfig.secondHouse.providentFund.maxLoanAmount}万元</p>
                  <p>
                    最高比例: {(selectedConfig.secondHouse.providentFund.maxLoanRatio * 100).toFixed(0)}%
                  </p>
                  <p>
                    年利率: {(selectedConfig.secondHouse.providentFund.interestRate * 100).toFixed(2)}%
                  </p>
                  <p>说明: {selectedConfig.secondHouse.providentFund.description}</p>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="商业贷款" size="small">
                  <p>
                    最高比例: {(selectedConfig.secondHouse.commercial.maxLoanRatio * 100).toFixed(0)}%
                  </p>
                  <p>
                    年利率: {(selectedConfig.secondHouse.commercial.interestRate * 100).toFixed(2)}%
                  </p>
                  <p>说明: {selectedConfig.secondHouse.commercial.description}</p>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Modal>
    </div>
  )
}

export default MortgageConfigPage
