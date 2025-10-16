import { useState, useEffect } from 'react'
import { Card, Form, InputNumber, Button, message, Statistic, Row, Col, Alert, Divider, Space } from 'antd'
import { UserOutlined, SaveOutlined, FireOutlined } from '@ant-design/icons'
import { getUserProfile, updateUserProfile, calculateBMR } from '../services/api'

interface UserProfile {
  userId: string
  age?: number
  height?: number
  weight?: number
  bmi?: number
  bmiCategory?: string
  createdAt: string
  updatedAt: string
}

const UserSettings = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [bmi, setBmi] = useState<number | null>(null)
  const [bmiCategory, setBmiCategory] = useState<string>('未知')
  const [bmr, setBmr] = useState<number | null>(null)
  const [tdee, setTdee] = useState<any>(null)

  useEffect(() => {
    fetchProfile()
    fetchBMR()
  }, [])

  // 实时计算BMI
  useEffect(() => {
    const height = form.getFieldValue('height')
    const weight = form.getFieldValue('weight')
    if (height && weight && height > 0 && weight > 0) {
      const heightInMeters = height / 100
      const calculatedBmi = weight / (heightInMeters * heightInMeters)
      setBmi(Math.round(calculatedBmi * 100) / 100)
      setBmiCategory(getBMICategory(calculatedBmi))
    } else {
      setBmi(null)
      setBmiCategory('未知')
    }
  }, [form.getFieldValue('height'), form.getFieldValue('weight')])

  const fetchProfile = async () => {
    try {
      const res = await getUserProfile()
      const profileData = res.data.profile
      setProfile(profileData)
      
      form.setFieldsValue({
        age: profileData.age,
        height: profileData.height,
        weight: profileData.weight,
      })

      if (profileData.bmi) {
        setBmi(profileData.bmi)
        setBmiCategory(profileData.bmiCategory || '未知')
      }
    } catch (error: any) {
      message.error('获取用户信息失败: ' + (error.response?.data?.message || error.message))
    }
  }

  const fetchBMR = async () => {
    try {
      const res = await calculateBMR()
      const bmrData = res.data
      setBmr(bmrData.bmr)
      setTdee({
        sedentary: bmrData.tdeeSedentary,
        light: bmrData.tdeeLight,
        moderate: bmrData.tdeeModerate,
        active: bmrData.tdeeActive,
        veryActive: bmrData.tdeeVeryActive
      })
    } catch (error: any) {
      console.error('获取BMR失败:', error)
    }
  }

  const handleSubmit = async (values: any) => {
    setLoading(true)
    try {
      const res = await updateUserProfile(values)
      message.success('保存成功')
      const updatedProfile = res.data.profile
      setProfile(updatedProfile)
      
      if (updatedProfile.bmi) {
        setBmi(updatedProfile.bmi)
        setBmiCategory(updatedProfile.bmiCategory || '未知')
      }
      
      // 更新BMR
      await fetchBMR()
    } catch (error: any) {
      message.error('保存失败: ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  const getBMICategory = (bmiValue: number): string => {
    if (bmiValue < 18.5) return '偏瘦'
    if (bmiValue < 24) return '正常'
    if (bmiValue < 28) return '偏胖'
    return '肥胖'
  }

  const getBMIColor = (category: string): string => {
    switch (category) {
      case '偏瘦': return '#faad14'
      case '正常': return '#52c41a'
      case '偏胖': return '#fa8c16'
      case '肥胖': return '#f5222d'
      default: return '#d9d9d9'
    }
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Row gutter={16}>
        <Col span={16}>
          <Card title={<><UserOutlined /> 个人信息设置</>}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              onValuesChange={() => {
                // 触发useEffect重新计算BMI
                const height = form.getFieldValue('height')
                const weight = form.getFieldValue('weight')
                if (height && weight && height > 0 && weight > 0) {
                  const heightInMeters = height / 100
                  const calculatedBmi = weight / (heightInMeters * heightInMeters)
                  setBmi(Math.round(calculatedBmi * 100) / 100)
                  setBmiCategory(getBMICategory(calculatedBmi))
                }
              }}
            >
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    label="年龄"
                    name="age"
                    rules={[
                      { required: true, message: '请输入年龄' },
                      { type: 'number', min: 1, max: 150, message: '年龄必须在1-150之间' }
                    ]}
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={1}
                      max={150}
                      placeholder="请输入年龄"
                      suffix="岁"
                    />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item
                    label="身高"
                    name="height"
                    rules={[
                      { required: true, message: '请输入身高' },
                      { type: 'number', min: 50, max: 300, message: '身高必须在50-300cm之间' }
                    ]}
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={50}
                      max={300}
                      step={0.1}
                      precision={1}
                      placeholder="请输入身高"
                      suffix="cm"
                    />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item
                    label="体重"
                    name="weight"
                    rules={[
                      { required: true, message: '请输入体重' },
                      { type: 'number', min: 20, max: 500, message: '体重必须在20-500kg之间' }
                    ]}
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      min={20}
                      max={500}
                      step={0.1}
                      precision={1}
                      placeholder="请输入体重"
                      suffix="kg"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SaveOutlined />}
                  loading={loading}
                  size="large"
                  block
                >
                  保存设置
                </Button>
              </Form.Item>
            </Form>

            <Divider />

            <Alert
              message="使用说明"
              description={
                <div>
                  <p>• 完善个人信息有助于更准确的健康建议</p>
                  <p>• 您的信息将被安全加密保存</p>
                  <p>• BMI（身体质量指数）= 体重(kg) / 身高²(m²)</p>
                </div>
              }
              type="info"
              showIcon
            />
          </Card>
        </Col>

        <Col span={8}>
          <Card title="BMI 指数">
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              {bmi !== null ? (
                <>
                  <Statistic
                    title="您的BMI"
                    value={bmi}
                    precision={2}
                    valueStyle={{ 
                      color: getBMIColor(bmiCategory),
                      fontSize: '48px',
                      fontWeight: 'bold'
                    }}
                  />
                  <div style={{ 
                    marginTop: '20px',
                    padding: '10px 20px',
                    background: getBMIColor(bmiCategory),
                    color: '#fff',
                    borderRadius: '20px',
                    fontSize: '20px',
                    fontWeight: 'bold'
                  }}>
                    {bmiCategory}
                  </div>
                </>
              ) : (
                <div style={{ color: '#999', padding: '40px 0' }}>
                  <p>请输入身高和体重</p>
                  <p>系统将自动计算BMI</p>
                </div>
              )}
            </div>

            <Divider />

            <div>
              <h4>BMI 分类标准：</h4>
              <div style={{ lineHeight: '2' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>偏瘦：</span>
                  <span style={{ color: '#faad14' }}>{'< 18.5'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>正常：</span>
                  <span style={{ color: '#52c41a' }}>18.5 - 23.9</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>偏胖：</span>
                  <span style={{ color: '#fa8c16' }}>24.0 - 27.9</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>肥胖：</span>
                  <span style={{ color: '#f5222d' }}>≥ 28.0</span>
                </div>
              </div>
            </div>

            {bmiCategory !== '正常' && bmi !== null && (
              <>
                <Divider />
                <Alert
                  message="健康建议"
                  description={
                    <div>
                      {bmiCategory === '偏瘦' && (
                        <p>建议适当增加营养摄入，保持规律运动</p>
                      )}
                      {bmiCategory === '偏胖' && (
                        <p>建议适当控制饮食，增加有氧运动</p>
                      )}
                      {bmiCategory === '肥胖' && (
                        <p>建议咨询医生或营养师，制定科学的减重计划</p>
                      )}
                    </div>
                  }
                  type="warning"
                  showIcon
                />
              </>
            )}
          </Card>

          <Card title={<><FireOutlined /> 基础代谢 (BMR)</>} style={{ marginTop: 16 }}>
            {bmr !== null ? (
              <>
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <Statistic
                    title="您的基础代谢率"
                    value={bmr}
                    suffix="kcal/天"
                    precision={0}
                    valueStyle={{ 
                      color: '#1890ff',
                      fontSize: '36px',
                      fontWeight: 'bold'
                    }}
                  />
                </div>
                <Divider />
                {tdee && (
                  <div>
                    <h4>每日总能量消耗 (TDEE)</h4>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>久坐不动：</span>
                        <span style={{ fontWeight: 'bold' }}>{Math.round(tdee.sedentary)} kcal</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>轻度活动：</span>
                        <span style={{ fontWeight: 'bold' }}>{Math.round(tdee.light)} kcal</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>中度活动：</span>
                        <span style={{ fontWeight: 'bold' }}>{Math.round(tdee.moderate)} kcal</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>高度活动：</span>
                        <span style={{ fontWeight: 'bold' }}>{Math.round(tdee.active)} kcal</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>极度活动：</span>
                        <span style={{ fontWeight: 'bold' }}>{Math.round(tdee.veryActive)} kcal</span>
                      </div>
                    </Space>
                  </div>
                )}
                <Divider />
                <Alert
                  message="说明"
                  description="基础代谢率(BMR)是您的身体在完全休息状态下维持生命所需的最低热量。TDEE是您每日的总能量消耗，包括基础代谢和日常活动。"
                  type="info"
                  showIcon
                  style={{ fontSize: '12px' }}
                />
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                <p>请完善个人信息</p>
                <p>系统将自动计算基础代谢率</p>
              </div>
            )}
          </Card>

          {profile && (
            <Card title="更新记录" style={{ marginTop: 16 }} size="small">
              <p style={{ margin: 0, color: '#999', fontSize: '12px' }}>
                创建时间：{new Date(profile.createdAt).toLocaleString('zh-CN')}
              </p>
              <p style={{ margin: 0, color: '#999', fontSize: '12px' }}>
                更新时间：{new Date(profile.updatedAt).toLocaleString('zh-CN')}
              </p>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  )
}

export default UserSettings
