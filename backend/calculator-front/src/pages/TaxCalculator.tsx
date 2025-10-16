import { useState, useEffect } from 'react'
import { 
  Card, Form, InputNumber, Select, Button, Tabs, Table, message, 
  Row, Col, Statistic, Collapse, Divider 
} from 'antd'
import type { TabsProps } from 'antd'
import { calculateSalary, calculateAnnualSalary, getAllCityRates, getCityRates } from '../services/api'

const { Option } = Select
const { Panel } = Collapse

interface CityRate {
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

const TaxCalculator = () => {
  const [monthlyForm] = Form.useForm()
  const [annualForm] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [monthlyResult, setMonthlyResult] = useState<any>(null)
  const [annualResult, setAnnualResult] = useState<any>(null)
  const [cities, setCities] = useState<CityRate[]>([])
  const [activeTab, setActiveTab] = useState('monthly')
  // 年终奖分布状态 - 记录每个月份的年终奖金额
  const [yearEndBonusDistribution, setYearEndBonusDistribution] = useState<{[month: number]: number}>({12: 0})

  useEffect(() => {
    fetchCities()
  }, [])

  const fetchCities = async () => {
    try {
      const result: any = await getAllCityRates(2025)
      setCities(result.data?.rates || [])
    } catch (error) {
      message.error('获取城市列表失败')
      console.error(error)
    }
  }


  // 处理年终奖在月份间的移动
  const handleYearEndBonusMove = async (fromMonth: number, toMonth: number, amount: number) => {
    try {
      // 更新年终奖分布
      const newDistribution = { ...yearEndBonusDistribution }
      newDistribution[fromMonth] = 0 // 清空原月份
      newDistribution[toMonth] = (newDistribution[toMonth] || 0) + amount // 移动到新月份
      
      setYearEndBonusDistribution(newDistribution)
      
      // 重新计算年度薪资（使用新的年终奖分布）
      await recalculateAnnualSalary(newDistribution)
      
      message.success(`年终奖已从${fromMonth}月移动到${toMonth}月`)
    } catch (error) {
      message.error('年终奖移动失败')
      console.error(error)
    }
  }

  // 重新计算年度薪资（带年终奖分布）
  const recalculateAnnualSalary = async (bonusDistribution?: {[month: number]: number}) => {
    const values = annualForm.getFieldsValue()
    const distribution = bonusDistribution || yearEndBonusDistribution
    
    // 重新调用年度计算接口
    await handleAnnualCalculate({
      ...values,
      yearEndBonusDistribution: distribution
    })
  }

  // 城市选择后获取并填充默认税率
  const handleCityChange = async (cityCode: string, formInstance: any) => {
    try {
      const result: any = await getCityRates(cityCode, 2025)
      const rates = result.data?.rates  // rates是对象不是数组
      
      if (rates) {
        // 回填所有税率和比例（转换为百分比值，0-100）
        // 使用 parseFloat 和 toFixed 来避免浮点数精度问题
        const formatRate = (rate: number) => parseFloat((rate * 100).toFixed(2))
        
        formInstance.setFieldsValue({
          // 五险税率（小数转百分比）
          pensionPersonalRate: formatRate(rates.pensionPersonalRate),
          pensionCompanyRate: formatRate(rates.pensionCompanyRate),
          medicalPersonalRate: formatRate(rates.medicalPersonalRate),
          medicalCompanyRate: formatRate(rates.medicalCompanyRate),
          unemploymentPersonalRate: formatRate(rates.unemploymentPersonalRate),
          unemploymentCompanyRate: formatRate(rates.unemploymentCompanyRate),
          injuryCompanyRate: formatRate(rates.injuryCompanyRate),
          maternityCompanyRate: formatRate(rates.maternityCompanyRate || 0),
          // 公积金比例（小数转百分比）
          housingFundRate: formatRate(rates.housingFundRateMax || 0.12),
          // 补充公积金和企业年金重置为0
          supplementaryFundRate: 0,
          annuityRate: 0,
        })
      }
    } catch (error) {
      message.error('获取城市税率失败')
      console.error(error)
    }
  }

  // 月度计算
  const handleMonthlyCalculate = async (values: any) => {
    setLoading(true)
    try {
      const requestData: any = {
        city_code: values.cityCode,
        base_salary: values.baseSalary,
        bonus: values.bonus || 0,
        // 三金比例（百分比转小数）
        housing_fund_rate: (values.housingFundRate || 0) / 100,
        supplementary_fund_rate: (values.supplementaryFundRate || 0) / 100,
        annuity_rate: (values.annuityRate || 0) / 100,
        // 启用标志（当比例大于0时启用）
        has_supplementary_fund: (values.supplementaryFundRate || 0) > 0,
        has_annuity: (values.annuityRate || 0) > 0,
        // 专项附加扣除
        children_education: values.childrenEducation || 0,
        continuing_education: values.continuingEducation || 0,
        housing_loan_interest: values.housingLoanInterest || 0,
        housing_rent: values.housingRent || 0,
        elderly_care: values.elderlyCare || 0,
        // 五险税率（百分比转小数）
        custom_pension_personal_rate: (values.pensionPersonalRate || 0) / 100,
        custom_pension_company_rate: (values.pensionCompanyRate || 0) / 100,
        custom_medical_personal_rate: (values.medicalPersonalRate || 0) / 100,
        custom_medical_company_rate: (values.medicalCompanyRate || 0) / 100,
        custom_unemployment_personal_rate: (values.unemploymentPersonalRate || 0) / 100,
        custom_unemployment_company_rate: (values.unemploymentCompanyRate || 0) / 100,
        custom_injury_company_rate: (values.injuryCompanyRate || 0) / 100,
        custom_maternity_company_rate: (values.maternityCompanyRate || 0) / 100,
      }

      const res = await calculateSalary(requestData)
      setMonthlyResult(res.data.detail)
      message.success('计算成功')
    } catch (error: any) {
      message.error(error.response?.data?.message || '计算失败')
    } finally {
      setLoading(false)
    }
  }

  // 年度计算
  const handleAnnualCalculate = async (values: any) => {
    setLoading(true)
    try {
      const yearEndBonus = values.yearEndBonus || 0
      
      // 如果是第一次计算或者年终奖发生变化，初始化分布
      let currentDistribution = values.yearEndBonusDistribution || yearEndBonusDistribution
      if (!values.yearEndBonusDistribution && yearEndBonus > 0) {
        currentDistribution = { 12: yearEndBonus }
        setYearEndBonusDistribution(currentDistribution)
      }

      const requestData: any = {
        city_code: values.cityCode,
        monthly_salary: values.monthlySalary,
        year_end_bonus: yearEndBonus,
        // 三金比例（百分比转小数）
        housing_fund_rate: (values.housingFundRate || 0) / 100,
        supplementary_fund_rate: (values.supplementaryFundRate || 0) / 100,
        annuity_rate: (values.annuityRate || 0) / 100,
        // 启用标志（当比例大于0时启用）
        has_supplementary_fund: (values.supplementaryFundRate || 0) > 0,
        has_annuity: (values.annuityRate || 0) > 0,
        // 专项附加扣除
        children_education: values.childrenEducation || 0,
        continuing_education: values.continuingEducation || 0,
        housing_loan_interest: values.housingLoanInterest || 0,
        housing_rent: values.housingRent || 0,
        elderly_care: values.elderlyCare || 0,
        // 年终奖分布信息 - 告诉后端每个月的年终奖金额
        year_end_bonus_distribution: currentDistribution,
        // 年终奖发放月份（主要年终奖所在月份，用于个税计算）
        year_end_bonus_month: Object.keys(currentDistribution).find(month => currentDistribution[parseInt(month)] > 0) || 12
      }

      const res = await calculateAnnualSalary(requestData)
      
      // 将年终奖分布信息合并到结果数据中
      const resultData = { ...res.data }
      if (resultData.monthlyDetails && Array.isArray(resultData.monthlyDetails)) {
        resultData.monthlyDetails = resultData.monthlyDetails.map((month: any, index: number) => {
          const monthNumber = month.month || (index + 1)
          return {
            ...month,
            yearEndBonus: currentDistribution[monthNumber] || 0
          }
        })
      }
      
      setAnnualResult(resultData)
      if (!values.yearEndBonusDistribution) {
        message.success('年度计算成功')
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '计算失败')
    } finally {
      setLoading(false)
    }
  }

  // 年度累积显示的列定义
  const annualColumns = [
    { 
      title: '月份', 
      dataIndex: 'month', 
      key: 'month', 
      render: (val: number, _record: any, index: number) => {
        // 如果有月份数据就使用，否则使用索引+1作为月份
        const monthNumber = val || (index + 1);
        return `${monthNumber}月`;
      }
    },
    { 
      title: '收入', 
      key: 'income', 
      render: (_: any, record: any, index: number) => {
        const monthlyIncome = record.totalIncome || 0
        const dataSource = annualResult?.monthlyDetails || []
        const cumulativeIncome = dataSource.slice(0, index + 1).reduce((sum: number, item: any) => {
          const value = typeof item?.totalIncome === 'number' ? item.totalIncome : 0
          return sum + value
        }, 0)
        return (
          <div>
            <div>¥{monthlyIncome.toFixed(2)}</div>
            <div style={{ color: '#1890ff', fontSize: '12px' }}>累积: ¥{cumulativeIncome.toFixed(2)}</div>
          </div>
        )
      }
    },
    { 
      title: '年终奖', 
      key: 'yearEndBonus',
      width: 120,
      render: (_: any, record: any, index: number) => {
        const monthNumber = record.month || (index + 1)
        const yearEndBonus = record.yearEndBonus || 0
        
        return (
          <div
            className={`year-end-bonus-cell ${yearEndBonus > 0 ? 'has-bonus' : ''}`}
            draggable={yearEndBonus > 0}
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', JSON.stringify({
                fromMonth: monthNumber,
                amount: yearEndBonus
              }))
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              const data = JSON.parse(e.dataTransfer.getData('text/plain'))
              if (data.fromMonth !== monthNumber) {
                handleYearEndBonusMove(data.fromMonth, monthNumber, data.amount)
              }
            }}
            style={{
              padding: '4px',
              borderRadius: '4px',
              cursor: yearEndBonus > 0 ? 'move' : 'default',
              backgroundColor: yearEndBonus > 0 ? '#fff7e6' : 'transparent',
              border: yearEndBonus > 0 ? '1px dashed #fa8c16' : '1px dashed transparent',
              minHeight: '32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}
          >
            {yearEndBonus > 0 ? (
              <div>
                <div style={{ color: '#fa8c16', fontWeight: 'bold' }}>¥{yearEndBonus.toFixed(2)}</div>
                <div style={{ fontSize: '10px', color: '#999' }}>可拖拽</div>
              </div>
            ) : (
              <div style={{ color: '#ccc', fontSize: '12px' }}>拖拽到此</div>
            )}
          </div>
        )
      }
    },
    { 
      title: '五险一金', 
      key: 'insurance', 
      render: (_: any, record: any, index: number) => {
        const monthlyInsurance = record.personalInsurance?.total || 0
        const dataSource = annualResult?.monthlyDetails || []
        const cumulativeInsurance = dataSource.slice(0, index + 1).reduce((sum: number, item: any) => {
          const value = typeof item?.personalInsurance?.total === 'number' ? item.personalInsurance.total : 0
          return sum + value
        }, 0)
        return (
          <div>
            <div>¥{monthlyInsurance.toFixed(2)}</div>
            <div style={{ color: '#fa8c16', fontSize: '12px' }}>累积: ¥{cumulativeInsurance.toFixed(2)}</div>
          </div>
        )
      }
    },
    { 
      title: '个税', 
      key: 'tax', 
      render: (_: any, record: any, index: number) => {
        const monthlyTax = record.personalTax || 0
        const dataSource = annualResult?.monthlyDetails || []
        const cumulativeTax = dataSource.slice(0, index + 1).reduce((sum: number, item: any) => {
          const value = typeof item?.personalTax === 'number' ? item.personalTax : 0
          return sum + value
        }, 0)
        return (
          <div>
            <div>¥{monthlyTax.toFixed(2)}</div>
            <div style={{ color: '#cf1322', fontSize: '12px' }}>累积: ¥{cumulativeTax.toFixed(2)}</div>
          </div>
        )
      }
    },
    { 
      title: '实发', 
      key: 'netSalary', 
      render: (_: any, record: any, index: number) => {
        const monthlyNet = record.netSalary || 0
        const dataSource = annualResult?.monthlyDetails || []
        const cumulativeNet = dataSource.slice(0, index + 1).reduce((sum: number, item: any) => {
          const value = typeof item?.netSalary === 'number' ? item.netSalary : 0
          return sum + value
        }, 0)
        return (
          <div>
            <div>¥{monthlyNet.toFixed(2)}</div>
            <div style={{ color: '#3f8600', fontSize: '12px' }}>累积: ¥{cumulativeNet.toFixed(2)}</div>
          </div>
        )
      }
    }
  ]

  // 年度明细的扩展行组件 - 显示五险三金详情
  const expandedRowRender = (record: any) => {
    // 数据安全检查
    if (!record) return <div>暂无数据</div>
    
    // 由于每个月的五险一金金额相同，只显示月度固定金额即可
    const insuranceData = [
      { 
        key: '1', 
        item: '养老保险', 
        personal: record.personalInsurance?.pension || 0,
        company: record.companyInsurance?.pension || 0,
        total: (record.personalInsurance?.pension || 0) + (record.companyInsurance?.pension || 0)
      },
      { 
        key: '2', 
        item: '医疗保险', 
        personal: record.personalInsurance?.medical || 0,
        company: record.companyInsurance?.medical || 0,
        total: (record.personalInsurance?.medical || 0) + (record.companyInsurance?.medical || 0)
      },
      { 
        key: '3', 
        item: '失业保险', 
        personal: record.personalInsurance?.unemployment || 0,
        company: record.companyInsurance?.unemployment || 0,
        total: (record.personalInsurance?.unemployment || 0) + (record.companyInsurance?.unemployment || 0)
      },
      { 
        key: '4', 
        item: '工伤保险', 
        personal: 0, // 工伤保险个人不缴费
        company: record.companyInsurance?.injury || 0,
        total: record.companyInsurance?.injury || 0
      },
      { 
        key: '5', 
        item: '生育保险', 
        personal: 0, // 生育保险个人不缴费
        company: record.companyInsurance?.maternity || 0,
        total: record.companyInsurance?.maternity || 0
      },
      { 
        key: '6', 
        item: '住房公积金', 
        personal: record.personalInsurance?.housingFund || 0,
        company: record.companyInsurance?.housingFund || 0,
        total: (record.personalInsurance?.housingFund || 0) + (record.companyInsurance?.housingFund || 0)
      }
    ]

    // 补充公积金和企业年金始终显示，即使为0
    insuranceData.push({
      key: '7', 
      item: '补充公积金', 
      personal: record.personalInsurance?.supplementaryFund || 0,
      company: record.companyInsurance?.supplementaryFund || 0,
      total: (record.personalInsurance?.supplementaryFund || 0) + (record.companyInsurance?.supplementaryFund || 0)
    })

    insuranceData.push({
      key: '8', 
      item: '企业年金', 
      personal: record.personalInsurance?.annuity || 0,
      company: record.companyInsurance?.annuity || 0,
      total: (record.personalInsurance?.annuity || 0) + (record.companyInsurance?.annuity || 0)
    })

    const columns = [
      { title: '项目', dataIndex: 'item', key: 'item', width: 120 },
      { 
        title: '个人', 
        dataIndex: 'personal', 
        key: 'personal', 
        render: (val: number) => `¥${val?.toFixed(2) || '0.00'}`,
        width: 100
      },
      { 
        title: '公司', 
        dataIndex: 'company', 
        key: 'company', 
        render: (val: number) => `¥${val?.toFixed(2) || '0.00'}`,
        width: 100
      },
      { 
        title: '总计', 
        dataIndex: 'total', 
        key: 'total', 
        render: (val: number) => `¥${val?.toFixed(2) || '0.00'}`,
        width: 100,
        style: { fontWeight: 'bold', color: '#1890ff' }
      },
    ]

    return (
      <div style={{ backgroundColor: '#fafafa', padding: '16px', borderRadius: '6px' }}>
        <h4 style={{ margin: '0 0 12px 0', color: '#666' }}>月度五险三金明细（每月固定）</h4>
        <Table 
          size="small" 
          pagination={false} 
          dataSource={insuranceData} 
          columns={columns}
          summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0}><strong>合计</strong></Table.Summary.Cell>
              <Table.Summary.Cell index={1}>
                <strong style={{color: '#fa8c16'}}>¥{(record.personalInsurance?.total || 0).toFixed(2)}</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={2}>
                <strong style={{color: '#722ed1'}}>¥{(record.companyInsurance?.total || 0).toFixed(2)}</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={3}>
                <strong style={{color: '#1890ff'}}>¥{((record.personalInsurance?.total || 0) + (record.companyInsurance?.total || 0)).toFixed(2)}</strong>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </div>
    )
  }

  const tabItems: TabsProps['items'] = [
    {
      key: 'monthly',
      label: '月度计算',
      children: (
        <>
          <Form
            form={monthlyForm}
            layout="vertical"
            onFinish={handleMonthlyCalculate}
            initialValues={{ 
              month: new Date().getMonth() + 1,
              // 不设置公积金初始值，等待选择城市后自动填充
            }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="城市" name="cityCode" rules={[{ required: true, message: '请选择城市' }]}>
                  <Select 
                    placeholder="请选择城市（将自动填充税率）" 
                    showSearch
                    onChange={(value) => handleCityChange(value, monthlyForm)}
                    filterOption={(input, option) => 
                      String(option?.children || '').toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {cities.map((city) => (
                      <Option key={city.cityCode} value={city.cityCode}>{city.cityName}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="基本工资" name="baseSalary" rules={[{ required: true, message: '请输入基本工资' }]}>
                  <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="奖金" name="bonus">
                  <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                </Form.Item>
              </Col>
            </Row>

            <Divider>五险三金费率（可修改）</Divider>

            <Card title="五险费率" size="small" type="inner" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="养老保险(个人)" name="pensionPersonalRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="8.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="养老保险(公司)" name="pensionCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="16.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="医疗保险(个人)" name="medicalPersonalRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="2.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="医疗保险(公司)" name="medicalCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="8.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="失业保险(个人)" name="unemploymentPersonalRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="0.5"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="失业保险(公司)" name="unemploymentCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="0.5"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="工伤保险(公司)" name="injuryCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="0.5"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="生育保险(公司)" name="maternityCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="0.0"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="三金比例" size="small" type="inner" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item label="公积金比例" name="housingFundRate">
                    <InputNumber style={{ width: '100%' }} min={5} max={12} step={1}
                      addonAfter="%"
                      placeholder="12"
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="补充公积金比例" name="supplementaryFundRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={12} step={1}
                      addonAfter="%"
                      placeholder="0"
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="企业年金比例" name="annuityRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={12} step={1}
                      addonAfter="%"
                      placeholder="0"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="专项附加扣除" type="inner" size="small" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item label="子女教育" name="childrenEducation">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="1000元/人" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="继续教育" name="continuingEducation">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="400元/月" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="住房贷款利息" name="housingLoanInterest">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="1000元/月" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="住房租金" name="housingRent">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="1500元/月" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="赡养老人" name="elderlyCare">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="2000元/月" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block size="large">
                计算
              </Button>
            </Form.Item>
          </Form>

          {monthlyResult && (
            <Card title="计算结果" style={{ marginTop: 24 }}>
              <Row gutter={16}>
                <Col span={6}>
                  <Statistic title="总收入" value={monthlyResult.totalIncome} precision={2} prefix="¥" />
                </Col>
                <Col span={6}>
                  <Statistic title="个人五险一金" value={monthlyResult.personalInsurance?.total} precision={2} prefix="¥" valueStyle={{ color: '#cf1322' }} />
                </Col>
                <Col span={6}>
                  <Statistic title="个人所得税" value={monthlyResult.personalTax} precision={2} prefix="¥" valueStyle={{ color: '#cf1322' }} />
                </Col>
                <Col span={6}>
                  <Statistic title="实发工资" value={monthlyResult.netSalary} precision={2} prefix="¥" valueStyle={{ color: '#3f8600' }} />
                </Col>
              </Row>

              <Collapse style={{ marginTop: 24 }} ghost>
                <Panel header="📊 五险一金明细" key="1">
                  <Row gutter={16}>
                    <Col span={12}>
                      <h4>个人部分</h4>
                      <Table size="small" pagination={false} dataSource={[
                        { key: '1', item: '养老保险', amount: monthlyResult.personalInsurance?.pension },
                        { key: '2', item: '医疗保险', amount: monthlyResult.personalInsurance?.medical },
                        { key: '3', item: '失业保险', amount: monthlyResult.personalInsurance?.unemployment },
                        { key: '4', item: '住房公积金', amount: monthlyResult.personalInsurance?.housingFund },
                        { key: '5', item: '补充公积金', amount: monthlyResult.personalInsurance?.supplementaryFund },
                        { key: '6', item: '企业年金', amount: monthlyResult.personalInsurance?.annuity },
                      ]} columns={[
                        { title: '项目', dataIndex: 'item', key: 'item' },
                        { title: '金额', dataIndex: 'amount', key: 'amount', render: (val: number) => `¥${val?.toFixed(2) || 0}` },
                      ]} />
                    </Col>
                    <Col span={12}>
                      <h4>公司部分</h4>
                      <Table size="small" pagination={false} dataSource={[
                        { key: '1', item: '养老保险', amount: monthlyResult.companyInsurance?.pension },
                        { key: '2', item: '医疗保险', amount: monthlyResult.companyInsurance?.medical },
                        { key: '3', item: '失业保险', amount: monthlyResult.companyInsurance?.unemployment },
                        { key: '4', item: '工伤保险', amount: monthlyResult.companyInsurance?.injury },
                        { key: '5', item: '生育保险', amount: monthlyResult.companyInsurance?.maternity },
                        { key: '6', item: '住房公积金', amount: monthlyResult.companyInsurance?.housingFund },
                        { key: '7', item: '补充公积金', amount: monthlyResult.companyInsurance?.supplementaryFund },
                        { key: '8', item: '企业年金', amount: monthlyResult.companyInsurance?.annuity },
                      ]} columns={[
                        { title: '项目', dataIndex: 'item', key: 'item' },
                        { title: '金额', dataIndex: 'amount', key: 'amount', render: (val: number) => `¥${val?.toFixed(2) || 0}` },
                      ]} />
                    </Col>
                  </Row>
                </Panel>
              </Collapse>
            </Card>
          )}
        </>
      ),
    },
    {
      key: 'annual',
      label: '年度计算',
      children: (
        <>
          <Form
            form={annualForm}
            layout="vertical"
            onFinish={handleAnnualCalculate}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="城市" name="cityCode" rules={[{ required: true, message: '请选择城市' }]}>
                  <Select 
                    placeholder="请选择城市（将自动填充税率）" 
                    showSearch
                    onChange={(value) => handleCityChange(value, annualForm)}
                    filterOption={(input, option) => 
                      String(option?.children || '').toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {cities.map((city) => (
                      <Option key={city.cityCode} value={city.cityCode}>{city.cityName}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="月薪（固定）" name="monthlySalary" rules={[{ required: true, message: '请输入月薪' }]}>
                  <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="年终奖" name="yearEndBonus">
                  <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                </Form.Item>
              </Col>
            </Row>

            <Divider>五险三金费率（可修改）</Divider>

            <Card title="五险费率" size="small" type="inner" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="养老保险(个人)" name="pensionPersonalRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="8.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="养老保险(公司)" name="pensionCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="16.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="医疗保险(个人)" name="medicalPersonalRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="2.0"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="医疗保险(公司)" name="medicalCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="9.5"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="失业保险(个人)" name="unemploymentPersonalRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="0.5"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="失业保险(公司)" name="unemploymentCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="0.5"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="工伤保险(公司)" name="injuryCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="0.16"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="生育保险(公司)" name="maternityCompanyRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={100} step={0.1}
                      addonAfter="%"
                      placeholder="0.0"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="三金比例" size="small" type="inner" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item label="公积金比例" name="housingFundRate">
                    <InputNumber style={{ width: '100%' }} min={5} max={12} step={1}
                      addonAfter="%"
                      placeholder="7"
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="补充公积金比例" name="supplementaryFundRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={12} step={1}
                      addonAfter="%"
                      placeholder="0"
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="企业年金比例" name="annuityRate">
                    <InputNumber style={{ width: '100%' }} min={0} max={12} step={1}
                      addonAfter="%"
                      placeholder="0"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="专项附加扣除（每月固定）" type="inner" size="small" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item label="子女教育" name="childrenEducation">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="继续教育" name="continuingEducation">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="住房贷款利息" name="housingLoanInterest">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="住房租金" name="housingRent">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="赡养老人" name="elderlyCare">
                    <InputNumber style={{ width: '100%' }} min={0} prefix="¥" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block size="large">
                计算年度薪资
              </Button>
            </Form.Item>
          </Form>

          {annualResult && (
            <>
              <Card title="年度汇总" style={{ marginTop: 24 }}>
                <Row gutter={16}>
                  <Col span={6}>
                    <Statistic 
                      title="年度总收入" 
                      value={(() => {
                        // 尝试从汇总数据获取，如果没有则从月度明细计算
                        if (typeof annualResult.annualSummary?.totalIncome === 'number') {
                          return annualResult.annualSummary.totalIncome;
                        }
                        const monthlyDetails = annualResult.monthlyDetails || [];
                        return monthlyDetails.reduce((sum: number, item: any) => sum + (typeof item?.totalIncome === 'number' ? item.totalIncome : 0), 0);
                      })()} 
                      precision={2} 
                      prefix="¥" 
                    />
                  </Col>
                  <Col span={6}>
                    <Statistic 
                      title="年度五险一金" 
                      value={(() => {
                        // 尝试多个可能的字段名，如果都没有则从月度明细计算
                        const summary = annualResult.annualSummary;
                        if (typeof summary?.totalPersonalInsurance === 'number') return summary.totalPersonalInsurance;
                        if (typeof summary?.personalInsurance === 'number') return summary.personalInsurance;
                        if (typeof summary?.totalPersonalInsuranceAmount === 'number') return summary.totalPersonalInsuranceAmount;
                        
                        // 从月度明细计算
                        const monthlyDetails = annualResult.monthlyDetails || [];
                        return monthlyDetails.reduce((sum: number, item: any) => sum + (typeof item?.personalInsurance?.total === 'number' ? item.personalInsurance.total : 0), 0);
                      })()} 
                      precision={2} 
                      prefix="¥" 
                      valueStyle={{ color: '#fa8c16' }} 
                    />
                  </Col>
                  <Col span={6}>
                    <Statistic 
                      title="年度总个税" 
                      value={(() => {
                        // 尝试从汇总数据获取，如果没有则从月度明细计算
                        if (typeof annualResult.annualSummary?.totalPersonalTax === 'number') {
                          return annualResult.annualSummary.totalPersonalTax;
                        }
                        const monthlyDetails = annualResult.monthlyDetails || [];
                        return monthlyDetails.reduce((sum: number, item: any) => sum + (typeof item?.personalTax === 'number' ? item.personalTax : 0), 0);
                      })()} 
                      precision={2} 
                      prefix="¥" 
                      valueStyle={{ color: '#cf1322' }} 
                    />
                  </Col>
                  <Col span={6}>
                    <Statistic 
                      title="年度实发" 
                      value={(() => {
                        // 尝试从汇总数据获取，如果没有则从月度明细计算
                        if (typeof annualResult.annualSummary?.totalNetSalary === 'number') {
                          return annualResult.annualSummary.totalNetSalary;
                        }
                        const monthlyDetails = annualResult.monthlyDetails || [];
                        return monthlyDetails.reduce((sum: number, item: any) => sum + (typeof item?.netSalary === 'number' ? item.netSalary : 0), 0);
                      })()} 
                      precision={2} 
                      prefix="¥" 
                      valueStyle={{ color: '#3f8600' }} 
                    />
                  </Col>
                </Row>
                <Row gutter={16} style={{ marginTop: 16 }}>
                  <Col span={6}>
                    <Statistic 
                      title="月均实发" 
                      value={(() => {
                        // 计算月均实发
                        let totalNetSalary = 0;
                        if (typeof annualResult.annualSummary?.totalNetSalary === 'number') {
                          totalNetSalary = annualResult.annualSummary.totalNetSalary;
                        } else {
                          const monthlyDetails = annualResult.monthlyDetails || [];
                          totalNetSalary = monthlyDetails.reduce((sum: number, item: any) => sum + (typeof item?.netSalary === 'number' ? item.netSalary : 0), 0);
                        }
                        const monthCount = (annualResult.monthlyDetails || []).length || 12;
                        return totalNetSalary / monthCount;
                      })()} 
                      precision={2} 
                      prefix="¥" 
                      valueStyle={{ color: '#1890ff' }} 
                    />
                  </Col>
                  <Col span={6}>
                    <Statistic 
                      title="年度五险一金（公司）" 
                      value={(() => {
                        // 尝试多个可能的字段名，如果都没有则从月度明细计算
                        const summary = annualResult.annualSummary;
                        if (typeof summary?.totalCompanyInsurance === 'number') return summary.totalCompanyInsurance;
                        if (typeof summary?.companyInsurance === 'number') return summary.companyInsurance;
                        if (typeof summary?.totalCompanyInsuranceAmount === 'number') return summary.totalCompanyInsuranceAmount;
                        
                        // 从月度明细计算
                        const monthlyDetails = annualResult.monthlyDetails || [];
                        return monthlyDetails.reduce((sum: number, item: any) => sum + (typeof item?.companyInsurance?.total === 'number' ? item.companyInsurance.total : 0), 0);
                      })()} 
                      precision={2} 
                      prefix="¥" 
                      valueStyle={{ color: '#722ed1' }} 
                    />
                  </Col>
                  <Col span={6}>
                    <Statistic 
                      title="总用工成本" 
                      value={(() => {
                        // 总用工成本 = 年度总收入 + 公司五险一金
                        let totalIncome = 0;
                        let companyInsurance = 0;
                        
                        // 获取年度总收入
                        if (typeof annualResult.annualSummary?.totalIncome === 'number') {
                          totalIncome = annualResult.annualSummary.totalIncome;
                        } else {
                          const monthlyDetails = annualResult.monthlyDetails || [];
                          totalIncome = monthlyDetails.reduce((sum: number, item: any) => sum + (typeof item?.totalIncome === 'number' ? item.totalIncome : 0), 0);
                        }
                        
                        // 获取公司五险一金
                        const summary = annualResult.annualSummary;
                        if (typeof summary?.totalCompanyInsurance === 'number') {
                          companyInsurance = summary.totalCompanyInsurance;
                        } else if (typeof summary?.companyInsurance === 'number') {
                          companyInsurance = summary.companyInsurance;
                        } else {
                          const monthlyDetails = annualResult.monthlyDetails || [];
                          companyInsurance = monthlyDetails.reduce((sum: number, item: any) => sum + (typeof item?.companyInsurance?.total === 'number' ? item.companyInsurance.total : 0), 0);
                        }
                        
                        return totalIncome + companyInsurance;
                      })()} 
                      precision={2} 
                      prefix="¥" 
                      valueStyle={{ color: '#eb2f96' }} 
                    />
                  </Col>
                </Row>
              </Card>


              <Card title="月度明细" style={{ marginTop: 24 }}>
                <Table
                  columns={annualColumns}
                  dataSource={annualResult.monthlyDetails || []}
                  rowKey={(record: any, index?: number) => record.month || `month-${(index || 0) + 1}`}
                  pagination={false}
                  scroll={{ x: 1400 }}
                  expandable={{
                    expandedRowRender: (record: any) => expandedRowRender(record),
                    expandRowByClick: false, // 关闭行点击展开，只通过按钮控制
                    rowExpandable: () => true, // 所有行都可以展开
                    expandIcon: ({ expanded, onExpand, record }) => 
                      expanded ? (
                        <Button 
                          size="small" 
                          type="link" 
                          onClick={e => {
                            e.stopPropagation(); // 阻止事件冒泡
                            onExpand(record, e);
                          }}
                        >
                          收起详情 ▲
                        </Button>
                      ) : (
                        <Button 
                          size="small" 
                          type="link" 
                          onClick={e => {
                            e.stopPropagation(); // 阻止事件冒泡
                            onExpand(record, e);
                          }}
                        >
                          展开详情 ▼
                        </Button>
                      )
                  }}
                  size="small"
                />
              </Card>
            </>
          )}
        </>
      ),
    },
  ]

  return (
    <div>
      <Card title="个税计算器" extra={<span style={{ color: '#999' }}>选择城市后将自动填充五险税率</span>}>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
      </Card>
    </div>
  )
}

// 添加年终奖拖拽相关的CSS样式
const dragDropStyles = `
  .year-end-bonus-cell {
    transition: all 0.3s ease;
    user-select: none;
  }
  
  .year-end-bonus-cell:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  .year-end-bonus-cell.has-bonus {
    border: 1px dashed #fa8c16 !important;
    background: linear-gradient(135deg, #fff7e6 0%, #fff2d3 100%) !important;
  }
  
  .year-end-bonus-cell.has-bonus:hover {
    border: 1px solid #fa8c16 !important;
    background: linear-gradient(135deg, #fff2d3 0%, #ffe7ba 100%) !important;
  }
  
  .ant-table-tbody tr:hover .year-end-bonus-cell {
    border-color: #fa8c16 !important;
  }
  
  @keyframes bonusPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
  
  .year-end-bonus-cell.has-bonus {
    animation: bonusPulse 2s ease-in-out infinite;
  }
  
  .year-end-bonus-cell.has-bonus:hover {
    animation: none;
  }
`

// 注入样式
if (typeof document !== 'undefined') {
  const styleElement = document.getElementById('year-end-bonus-styles') || document.createElement('style')
  styleElement.id = 'year-end-bonus-styles'
  styleElement.innerHTML = dragDropStyles
  if (!document.getElementById('year-end-bonus-styles')) {
    document.head.appendChild(styleElement)
  }
}

export default TaxCalculator
