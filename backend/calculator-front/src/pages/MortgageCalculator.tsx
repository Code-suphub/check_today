import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Row,
  Col,
  Form,
  Input,
  InputNumber,
  Button,
  Select,
  Radio,
  Table,
  Statistic,
  Divider,
  Space,
  message,
  Spin,
  Alert,
  Tabs,
} from 'antd'
import {
  HomeOutlined,
  CalculatorOutlined,
  DollarOutlined,
  PercentageOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import api from '../services/api'

const { TabPane } = Tabs
const { Option } = Select

interface MortgageConfig {
  id: number
  cityName: string
  cityCode: string
  firstHouse: HouseTypeConfig
  secondHouse: HouseTypeConfig
}

interface HouseTypeConfig {
  providentFund: LoanConfig
  commercial: LoanConfig
}

interface LoanConfig {
  maxLoanAmount: number
  maxLoanRatio: number
  interestRate: number
  description: string
}

interface MortgageResult {
  loanAmount: number
  monthlyPayment: number
  totalPayment: number
  totalInterest: number
  totalPrincipal: number
}

interface MonthlyPayment {
  month: number
  payment: number
  principal: number
  interest: number
  remaining: number
}

interface CalculationResult {
  providentFund: MortgageResult
  commercial: MortgageResult
  total: MortgageResult
  monthlyDetails: MonthlyPayment[]
  message: string
}

const MortgageCalculator = () => {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [cityConfigs, setCityConfigs] = useState<MortgageConfig[]>([])
  const [selectedConfig, setSelectedConfig] = useState<MortgageConfig | null>(null)
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [isFirstHouse, setIsFirstHouse] = useState(true)

  // 加载城市配置列表
  useEffect(() => {
    loadCityConfigs()
  }, [])

  const loadCityConfigs = async () => {
    try {
      const res = await api.get('/calculator/mortgage/configs')
      setCityConfigs(res.data.configs || [])
      if (res.data.configs && res.data.configs.length > 0) {
        // 默认选择第一个城市
        handleCityChange(res.data.configs[0].cityCode)
      }
    } catch (error) {
      message.error('加载城市配置失败')
      console.error(error)
    }
  }

  const handleCityChange = async (cityCode: string) => {
    try {
      const res = await api.get(`/calculator/mortgage/config/${cityCode}`)
      setSelectedConfig(res.data)
      
      // 自动填充利率
      const config = res.data
      const houseConfig = isFirstHouse ? config.firstHouse : config.secondHouse
      form.setFieldsValue({
        providentFundRate: houseConfig.providentFund.interestRate,
        commercialRate: houseConfig.commercial.interestRate,
      })
    } catch (error) {
      message.error('加载城市配置失败')
      console.error(error)
    }
  }

  const handleHouseTypeChange = (value: boolean) => {
    setIsFirstHouse(value)
    if (selectedConfig) {
      const houseConfig = value ? selectedConfig.firstHouse : selectedConfig.secondHouse
      form.setFieldsValue({
        providentFundRate: houseConfig.providentFund.interestRate,
        commercialRate: houseConfig.commercial.interestRate,
      })
    }
  }

  const handleCalculate = async (values: any) => {
    if (!selectedConfig) {
      message.error('请先选择城市')
      return
    }

    setLoading(true)
    try {
      const res = await api.post('/calculator/mortgage', {
        cityCode: selectedConfig.cityCode,
        isFirstHouse: isFirstHouse,
        housePrice: values.housePrice,
        downPayment: values.downPayment,
        providentFundAmount: values.providentFundAmount || 0,
        commercialAmount: values.commercialAmount || 0,
        providentFundRate: values.providentFundRate,
        commercialRate: values.commercialRate,
        loanYears: values.loanYears,
        repaymentMethod: values.repaymentMethod,
      })
      
      setResult(res.data)
      message.success('计算成功')
    } catch (error: any) {
      message.error(error.response?.data?.message || '计算失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const monthlyColumns = [
    { title: '期数', dataIndex: 'month', key: 'month', width: 80 },
    {
      title: '月还款额',
      dataIndex: 'payment',
      key: 'payment',
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: '本金',
      dataIndex: 'principal',
      key: 'principal',
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: '利息',
      dataIndex: 'interest',
      key: 'interest',
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: '剩余本金',
      dataIndex: 'remaining',
      key: 'remaining',
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <Alert
        message="房贷政策与使用指南"
        description={
          <span>
            查看最新房贷政策、了解各城市贷款配置、学习计算器使用方法。
            <Button 
              type="link" 
              icon={<FileTextOutlined />}
              onClick={() => navigate('/mortgage/articles')}
            >
              查看相关文章
            </Button>
          </span>
        }
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        closable
      />
      
      <Card
        title={
          <Space>
            <HomeOutlined />
            房贷计算器
          </Space>
        }
        extra={
          <Space>
            <Button 
              icon={<FileTextOutlined />} 
              onClick={() => navigate('/mortgage/articles')}
            >
              相关文章
            </Button>
            <Button type="primary" icon={<CalculatorOutlined />} onClick={() => form.submit()}>
              计算
            </Button>
          </Space>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCalculate}
          initialValues={{
            loanYears: 30,
            repaymentMethod: 'equal_installment',
            providentFundRate: 0.031,
            commercialRate: 0.042,
          }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="城市"
                name="cityCode"
                rules={[{ required: true, message: '请选择城市' }]}
              >
                <Select placeholder="选择城市" onChange={handleCityChange}>
                  {cityConfigs.map((config) => (
                    <Option key={config.cityCode} value={config.cityCode}>
                      {config.cityName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item label="房屋类型" name="isFirstHouse">
                <Radio.Group
                  value={isFirstHouse}
                  onChange={(e) => handleHouseTypeChange(e.target.value)}
                  buttonStyle="solid"
                >
                  <Radio.Button value={true}>首套房</Radio.Button>
                  <Radio.Button value={false}>二套房</Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                label="还款方式"
                name="repaymentMethod"
                rules={[{ required: true, message: '请选择还款方式' }]}
              >
                <Select>
                  <Option value="equal_installment">等额本息</Option>
                  <Option value="equal_principal">等额本金</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider>房屋信息</Divider>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="房价（万元）"
                name="housePrice"
                rules={[{ required: true, message: '请输入房价' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  placeholder="输入房价"
                  addonAfter="万元"
                />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                label="首付（万元）"
                name="downPayment"
                rules={[{ required: true, message: '请输入首付' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  placeholder="输入首付"
                  addonAfter="万元"
                />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                label="贷款年限"
                name="loanYears"
                rules={[{ required: true, message: '请输入贷款年限' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={1}
                  max={30}
                  placeholder="输入贷款年限"
                  addonAfter="年"
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider>贷款信息</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Card size="small" title="公积金贷款">
                <Form.Item
                  label="贷款金额（万元）"
                  name="providentFundAmount"
                  rules={[{ required: false }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    placeholder="输入贷款金额"
                    addonAfter="万元"
                  />
                </Form.Item>

                <Form.Item
                  label="年利率（%）"
                  name="providentFundRate"
                  rules={[{ required: false }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    max={1}
                    step={0.001}
                    placeholder="输入年利率"
                    addonAfter="%"
                    formatter={(value) => `${(Number(value) * 100).toFixed(2)}`}
                    parser={(value) => (Number(value?.replace('%', '')) / 100) as any}
                  />
                </Form.Item>

                {selectedConfig && (
                  <Alert
                    message={`当前政策: ${
                      (isFirstHouse
                        ? selectedConfig.firstHouse
                        : selectedConfig.secondHouse
                      ).providentFund.description
                    }`}
                    type="info"
                    showIcon
                    style={{ marginTop: 8 }}
                  />
                )}
              </Card>
            </Col>

            <Col span={12}>
              <Card size="small" title="商业贷款">
                <Form.Item
                  label="贷款金额（万元）"
                  name="commercialAmount"
                  rules={[{ required: false }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    placeholder="输入贷款金额"
                    addonAfter="万元"
                  />
                </Form.Item>

                <Form.Item
                  label="年利率（%）"
                  name="commercialRate"
                  rules={[{ required: false }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    max={1}
                    step={0.001}
                    placeholder="输入年利率"
                    addonAfter="%"
                    formatter={(value) => `${(Number(value) * 100).toFixed(2)}`}
                    parser={(value) => (Number(value?.replace('%', '')) / 100) as any}
                  />
                </Form.Item>

                {selectedConfig && (
                  <Alert
                    message={`当前政策: ${
                      (isFirstHouse
                        ? selectedConfig.firstHouse
                        : selectedConfig.secondHouse
                      ).commercial.description
                    }`}
                    type="info"
                    showIcon
                    style={{ marginTop: 8 }}
                  />
                )}
              </Card>
            </Col>
          </Row>
        </Form>

        {loading && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" tip="计算中..." />
          </div>
        )}

        {result && !loading && (
          <>
            <Divider>计算结果</Divider>

            <Tabs defaultActiveKey="summary">
              <TabPane tab="汇总信息" key="summary">
                <Row gutter={16} style={{ marginTop: 24 }}>
                  <Col span={8}>
                    <Card>
                      <Statistic
                        title="公积金贷款"
                        value={result.providentFund.loanAmount}
                        prefix="¥"
                        precision={2}
                        valueStyle={{ color: '#3f8600' }}
                      />
                      <div style={{ marginTop: 16 }}>
                        <p>月还款: ¥{result.providentFund.monthlyPayment.toFixed(2)}</p>
                        <p>总利息: ¥{result.providentFund.totalInterest.toFixed(2)}</p>
                        <p>总还款: ¥{result.providentFund.totalPayment.toFixed(2)}</p>
                      </div>
                    </Card>
                  </Col>

                  <Col span={8}>
                    <Card>
                      <Statistic
                        title="商业贷款"
                        value={result.commercial.loanAmount}
                        prefix="¥"
                        precision={2}
                        valueStyle={{ color: '#1890ff' }}
                      />
                      <div style={{ marginTop: 16 }}>
                        <p>月还款: ¥{result.commercial.monthlyPayment.toFixed(2)}</p>
                        <p>总利息: ¥{result.commercial.totalInterest.toFixed(2)}</p>
                        <p>总还款: ¥{result.commercial.totalPayment.toFixed(2)}</p>
                      </div>
                    </Card>
                  </Col>

                  <Col span={8}>
                    <Card>
                      <Statistic
                        title="总贷款"
                        value={result.total.loanAmount}
                        prefix="¥"
                        precision={2}
                        valueStyle={{ color: '#cf1322' }}
                      />
                      <div style={{ marginTop: 16 }}>
                        <p><strong>月还款: ¥{result.total.monthlyPayment.toFixed(2)}</strong></p>
                        <p>总利息: ¥{result.total.totalInterest.toFixed(2)}</p>
                        <p><strong>总还款: ¥{result.total.totalPayment.toFixed(2)}</strong></p>
                      </div>
                    </Card>
                  </Col>
                </Row>
              </TabPane>

              <TabPane tab="前12个月明细" key="details">
                <Table
                  columns={monthlyColumns}
                  dataSource={result.monthlyDetails}
                  rowKey="month"
                  pagination={false}
                  size="small"
                  scroll={{ y: 400 }}
                  style={{ marginTop: 16 }}
                />
              </TabPane>
            </Tabs>
          </>
        )}
      </Card>
    </div>
  )
}

export default MortgageCalculator
