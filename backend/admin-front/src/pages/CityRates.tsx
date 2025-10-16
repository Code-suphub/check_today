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
  Popconfirm,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { getAllCityRates, updateCityRate, createCityRate, deleteCityRate } from '../services/api'

interface CityRate {
  id: number
  cityCode: string
  cityName: string
  year: number
  baseMin: number
  baseMax: number
  pensionPersonalRate: number
  pensionCompanyRate: number
  medicalPersonalRate: number
  medicalCompanyRate: number
  unemploymentPersonalRate: number
  unemploymentCompanyRate: number
  injuryCompanyRate: number
  maternityCompanyRate: number
  housingFundRateMin: number
  housingFundRateMax: number
}

const CityRates = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<CityRate[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRate, setEditingRate] = useState<CityRate | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      // 使用新的批量查询接口
      const result: any = await getAllCityRates(2025)
      const rates = (result.rates || []).map((rate: any) => ({
        id: Number(rate.id) || rate.id, // 使用后端返回的真实ID
        cityCode: rate.cityCode,
        cityName: rate.cityName,
        year: rate.year,
        baseMin: rate.baseMin,
        baseMax: rate.baseMax,
        pensionPersonalRate: rate.pensionPersonalRate,
        pensionCompanyRate: rate.pensionCompanyRate,
        medicalPersonalRate: rate.medicalPersonalRate,
        medicalCompanyRate: rate.medicalCompanyRate,
        unemploymentPersonalRate: rate.unemploymentPersonalRate,
        unemploymentCompanyRate: rate.unemploymentCompanyRate,
        injuryCompanyRate: rate.injuryCompanyRate,
        maternityCompanyRate: rate.maternityCompanyRate || 0,
        housingFundRateMin: rate.housingFundRateMin,
        housingFundRateMax: rate.housingFundRateMax,
      }))
      
      setData(rates)
    } catch (error) {
      message.error('获取数据失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingRate(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: CityRate) => {
    setEditingRate(record)
    form.setFieldsValue({
      ...record,
      pensionPersonalRate: record.pensionPersonalRate * 100,
      pensionCompanyRate: record.pensionCompanyRate * 100,
      medicalPersonalRate: record.medicalPersonalRate * 100,
      medicalCompanyRate: record.medicalCompanyRate * 100,
      unemploymentPersonalRate: record.unemploymentPersonalRate * 100,
      unemploymentCompanyRate: record.unemploymentCompanyRate * 100,
      injuryCompanyRate: record.injuryCompanyRate * 100,
      maternityCompanyRate: record.maternityCompanyRate * 100,
      housingFundRateMin: record.housingFundRateMin * 100,
      housingFundRateMax: record.housingFundRateMax * 100,
    })
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteCityRate(id)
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
      
      // 将百分比转换为小数
      const rateData = {
        ...values,
        pensionPersonalRate: values.pensionPersonalRate / 100,
        pensionCompanyRate: values.pensionCompanyRate / 100,
        medicalPersonalRate: values.medicalPersonalRate / 100,
        medicalCompanyRate: values.medicalCompanyRate / 100,
        unemploymentPersonalRate: values.unemploymentPersonalRate / 100,
        unemploymentCompanyRate: values.unemploymentCompanyRate / 100,
        injuryCompanyRate: values.injuryCompanyRate / 100,
        maternityCompanyRate: values.maternityCompanyRate / 100,
        housingFundRateMin: values.housingFundRateMin / 100,
        housingFundRateMax: values.housingFundRateMax / 100,
      }

      if (editingRate) {
        await updateCityRate(editingRate.id, rateData)
        message.success('更新成功')
      } else {
        await createCityRate(rateData)
        message.success('添加成功')
      }

      setModalVisible(false)
      fetchData()
    } catch (error) {
      message.error('操作失败')
      console.error(error)
    }
  }

  const columns = [
    {
      title: '城市代码',
      dataIndex: 'cityCode',
      key: 'cityCode',
      width: 120,
    },
    {
      title: '城市名称',
      dataIndex: 'cityName',
      key: 'cityName',
      width: 100,
    },
    {
      title: '年份',
      dataIndex: 'year',
      key: 'year',
      width: 80,
      render: (year: number) => <Tag color="blue">{year}</Tag>,
    },
    {
      title: '缴费基数',
      key: 'base',
      width: 200,
      render: (_: any, record: CityRate) => (
        <Space>
          <Tag color="green">最低: ¥{record.baseMin}</Tag>
          <Tag color="orange">最高: ¥{record.baseMax}</Tag>
        </Space>
      ),
    },
    {
      title: '养老保险',
      key: 'pension',
      width: 180,
      render: (_: any, record: CityRate) => (
        <div>
          <div>个人: {(record.pensionPersonalRate * 100).toFixed(1)}%</div>
          <div>企业: {(record.pensionCompanyRate * 100).toFixed(1)}%</div>
        </div>
      ),
    },
    {
      title: '医疗保险',
      key: 'medical',
      width: 180,
      render: (_: any, record: CityRate) => (
        <div>
          <div>个人: {(record.medicalPersonalRate * 100).toFixed(1)}%</div>
          <div>企业: {(record.medicalCompanyRate * 100).toFixed(1)}%</div>
        </div>
      ),
    },
    {
      title: '失业保险',
      key: 'unemployment',
      width: 180,
      render: (_: any, record: CityRate) => (
        <div>
          <div>个人: {(record.unemploymentPersonalRate * 100).toFixed(2)}%</div>
          <div>企业: {(record.unemploymentCompanyRate * 100).toFixed(2)}%</div>
        </div>
      ),
    },
    {
      title: '工伤保险',
      dataIndex: 'injuryCompanyRate',
      key: 'injuryCompanyRate',
      width: 120,
      render: (rate: number) => `${(rate * 100).toFixed(2)}%`,
    },
    {
      title: '生育保险',
      dataIndex: 'maternityCompanyRate',
      key: 'maternityCompanyRate',
      width: 120,
      render: (rate: number) => `${(rate * 100).toFixed(2)}%`,
    },
    {
      title: '公积金比例',
      key: 'housingFund',
      width: 180,
      render: (_: any, record: CityRate) => (
        <Space>
          <Tag>{(record.housingFundRateMin * 100).toFixed(0)}%</Tag>
          <span>-</span>
          <Tag>{(record.housingFundRateMax * 100).toFixed(0)}%</Tag>
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: CityRate) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个城市税率配置吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              icon={<DeleteOutlined />}
              danger
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="城市税率配置管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加城市配置
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1500 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingRate ? '编辑城市税率配置' : '添加城市税率配置'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={800}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="cityCode"
            label="城市代码"
            rules={[{ required: true, message: '请输入城市代码' }]}
          >
            <Input placeholder="例如：110000" disabled={!!editingRate} />
          </Form.Item>

          <Form.Item
            name="cityName"
            label="城市名称"
            rules={[{ required: true, message: '请输入城市名称' }]}
          >
            <Input placeholder="例如：北京市" />
          </Form.Item>

          <Form.Item
            name="year"
            label="年份"
            rules={[{ required: true, message: '请输入年份' }]}
          >
            <InputNumber style={{ width: '100%' }} min={2020} max={2030} />
          </Form.Item>

          <Form.Item label="缴费基数">
            <Space>
              <Form.Item
                name="baseMin"
                rules={[{ required: true, message: '请输入最低基数' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="最低基数"
                  min={0}
                  addonBefore="最低"
                  addonAfter="元"
                />
              </Form.Item>
              <Form.Item
                name="baseMax"
                rules={[{ required: true, message: '请输入最高基数' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="最高基数"
                  min={0}
                  addonBefore="最高"
                  addonAfter="元"
                />
              </Form.Item>
            </Space>
          </Form.Item>

          <Form.Item label="养老保险比例（%）">
            <Space>
              <Form.Item
                name="pensionPersonalRate"
                rules={[{ required: true, message: '请输入个人比例' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="个人"
                  min={0}
                  max={100}
                  step={0.1}
                  addonBefore="个人"
                  addonAfter="%"
                />
              </Form.Item>
              <Form.Item
                name="pensionCompanyRate"
                rules={[{ required: true, message: '请输入企业比例' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="企业"
                  min={0}
                  max={100}
                  step={0.1}
                  addonBefore="企业"
                  addonAfter="%"
                />
              </Form.Item>
            </Space>
          </Form.Item>

          <Form.Item label="医疗保险比例（%）">
            <Space>
              <Form.Item
                name="medicalPersonalRate"
                rules={[{ required: true, message: '请输入个人比例' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="个人"
                  min={0}
                  max={100}
                  step={0.1}
                  addonBefore="个人"
                  addonAfter="%"
                />
              </Form.Item>
              <Form.Item
                name="medicalCompanyRate"
                rules={[{ required: true, message: '请输入企业比例' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="企业"
                  min={0}
                  max={100}
                  step={0.1}
                  addonBefore="企业"
                  addonAfter="%"
                />
              </Form.Item>
            </Space>
          </Form.Item>

          <Form.Item label="失业保险比例（%）">
            <Space>
              <Form.Item
                name="unemploymentPersonalRate"
                rules={[{ required: true, message: '请输入个人比例' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="个人"
                  min={0}
                  max={100}
                  step={0.01}
                  addonBefore="个人"
                  addonAfter="%"
                />
              </Form.Item>
              <Form.Item
                name="unemploymentCompanyRate"
                rules={[{ required: true, message: '请输入企业比例' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="企业"
                  min={0}
                  max={100}
                  step={0.01}
                  addonBefore="企业"
                  addonAfter="%"
                />
              </Form.Item>
            </Space>
          </Form.Item>

          <Form.Item
            name="injuryCompanyRate"
            label="工伤保险比例（%，企业承担）"
            rules={[{ required: true, message: '请输入工伤保险比例' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="企业工伤保险比例"
              min={0}
              max={100}
              step={0.01}
              addonAfter="%"
            />
          </Form.Item>

          <Form.Item
            name="maternityCompanyRate"
            label="生育保险比例（%，企业承担）"
            rules={[{ required: true, message: '请输入生育保险比例' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="企业生育保险比例"
              min={0}
              max={100}
              step={0.01}
              addonAfter="%"
            />
          </Form.Item>

          <Form.Item label="公积金比例（%）">
            <Space>
              <Form.Item
                name="housingFundRateMin"
                rules={[{ required: true, message: '请输入最低比例' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="最低"
                  min={0}
                  max={100}
                  step={1}
                  addonBefore="最低"
                  addonAfter="%"
                />
              </Form.Item>
              <Form.Item
                name="housingFundRateMax"
                rules={[{ required: true, message: '请输入最高比例' }]}
                noStyle
              >
                <InputNumber
                  style={{ width: 180 }}
                  placeholder="最高"
                  min={0}
                  max={100}
                  step={1}
                  addonBefore="最高"
                  addonAfter="%"
                />
              </Form.Item>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default CityRates
