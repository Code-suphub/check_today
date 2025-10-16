import { useState, useEffect } from 'react'
import { 
  Card, message, Row, Col, Alert, Calendar, Badge, Modal, Space, Statistic, Button, Tabs, List, Tag, Empty 
} from 'antd'
import type { CalendarProps, BadgeProps, TabsProps } from 'antd'
import { ClockCircleOutlined, LineChartOutlined, CalendarOutlined, ReadOutlined, EyeOutlined, LikeOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import isBetween from 'dayjs/plugin/isBetween'
import ReactECharts from 'echarts-for-react'
import { saveMenstrualRecord, getMenstrualRecords, getMenstrualStatistics, getArticles, getArticle, incrementArticleView, likeArticle } from '../services/api'

dayjs.extend(isBetween)

interface MenstrualRecord {
  id: number
  startDate: string
  endDate?: string
  periodLength: number
  cycleLength: number
}

interface DailyStatus {
  date: string
  canRecordStart: boolean
  canRecordEnd: boolean
  activeRecordId?: number
  phase: string
}

interface PredictionResult {
  predictedStartDate: string
  predictedEndDate: string
  ovulationDate: string
  fertileWindowStart: string
  fertileWindowEnd: string
}

interface StatisticsData {
  date: string
  periodLength: number
  cycleLength: number
}

interface Article {
  id: number
  title: string
  author: string
  coverImage?: string
  summary: string
  category: string
  tags: string[]
  viewCount: number
  likeCount: number
  publishedAt: string
}

interface ArticleDetail extends Article {
  content: string
  contentHtml?: string
}

const MenstrualCalculator = () => {
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<MenstrualRecord[]>([])
  const [dailyStatus, setDailyStatus] = useState<DailyStatus[]>([])
  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs())
  const [modalVisible, setModalVisible] = useState(false)
  const [modalDate, setModalDate] = useState<Dayjs | null>(null)
  const [currentPeriodStart, setCurrentPeriodStart] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('calendar')
  const [statistics, setStatistics] = useState<{
    data: StatisticsData[]
    avgPeriodLength: number
    avgCycleLength: number
    totalRecords: number
  } | null>(null)
  const [articles, setArticles] = useState<Article[]>([])
  const [articleDetail, setArticleDetail] = useState<ArticleDetail | null>(null)
  const [articleModalVisible, setArticleModalVisible] = useState(false)
  const [articleLoading, setArticleLoading] = useState(false)

  // 当选择的日期变化时，重新获取该月份的数据
  useEffect(() => {
    fetchRecords(selectedDate.format('YYYY-MM-DD'))
  }, [selectedDate])

  useEffect(() => {
    if (records.length > 0) {
      handlePredict()
    }
  }, [records])

  useEffect(() => {
    if (activeTab === 'statistics') {
      fetchStatistics()
    } else if (activeTab === 'articles') {
      fetchArticles()
    }
  }, [activeTab])

  const fetchRecords = async (date?: string) => {
    try {
      const res = await getMenstrualRecords(date)
      const recordsList = res.data.records || []
      const statusList = res.data.dailyStatus || []
      setRecords(recordsList)
      setDailyStatus(statusList)
      
      // 检查是否有未结束的经期
      const ongoingPeriod = recordsList.find((r: MenstrualRecord) => !r.endDate)
      if (ongoingPeriod) {
        setCurrentPeriodStart(ongoingPeriod.startDate)
      }
    } catch (error) {
      console.error('获取记录失败', error)
    }
  }

  const fetchStatistics = async () => {
    try {
      const res = await getMenstrualStatistics(12)
      setStatistics(res.data)
    } catch (error: any) {
      message.error('获取统计数据失败: ' + (error.response?.data?.message || error.message))
    }
  }

  const fetchArticles = async () => {
    setArticleLoading(true)
    try {
      const res = await getArticles({ category: 'menstrual', pageSize: 20 })
      setArticles(res.data.articles || [])
    } catch (error: any) {
      message.error('获取文章失败: ' + (error.response?.data?.message || error.message))
    } finally {
      setArticleLoading(false)
    }
  }

  const handleArticleClick = async (id: number) => {
    setArticleLoading(true)
    try {
      const res = await getArticle(id)
      setArticleDetail(res.data.article)
      setArticleModalVisible(true)
      // 增加阅读量
      await incrementArticleView(id)
      // 刷新列表以更新阅读量
      fetchArticles()
    } catch (error: any) {
      message.error('获取文章详情失败: ' + (error.response?.data?.message || error.message))
    } finally {
      setArticleLoading(false)
    }
  }

  const handleArticleLike = async (id: number) => {
    try {
      await likeArticle(id)
      message.success('点赞成功')
      // 刷新列表
      fetchArticles()
      // 如果详情已打开，也刷新详情
      if (articleDetail && articleDetail.id === id) {
        const res = await getArticle(id)
        setArticleDetail(res.data.article)
      }
    } catch (error: any) {
      message.error('点赞失败: ' + (error.response?.data?.message || error.message))
    }
  }

  // 智能预测算法
  const handlePredict = () => {
    if (records.length === 0) return

    try {
      // 单次记录预测
      if (records.length === 1) {
        const record = records[0]
        const startDate = dayjs(record.startDate)
        const cycleLength = record.cycleLength || 28
        const periodLength = record.periodLength || 5

        const predictedStart = startDate.add(cycleLength, 'day')
        const predictedEnd = predictedStart.add(periodLength - 1, 'day')
        const ovulation = predictedStart.subtract(14, 'day')

        setPrediction({
          predictedStartDate: predictedStart.format('YYYY-MM-DD'),
          predictedEndDate: predictedEnd.format('YYYY-MM-DD'),
          ovulationDate: ovulation.format('YYYY-MM-DD'),
          fertileWindowStart: ovulation.subtract(3, 'day').format('YYYY-MM-DD'),
          fertileWindowEnd: ovulation.add(1, 'day').format('YYYY-MM-DD'),
        })
        return
      }

      // 多次记录均值预测
      const completedRecords = records.filter(r => r.endDate)
      if (completedRecords.length > 0) {
        const avgCycle = completedRecords.reduce((sum, r) => {
          const start = dayjs(r.startDate)
          const nextRecord = completedRecords.find(nr => dayjs(nr.startDate).isAfter(start))
          if (nextRecord) {
            return sum + dayjs(nextRecord.startDate).diff(start, 'day')
          }
          return sum + (r.cycleLength || 28)
        }, 0) / completedRecords.length

        const avgPeriod = completedRecords.reduce((sum, r) => 
          sum + (r.periodLength || dayjs(r.endDate).diff(dayjs(r.startDate), 'day') + 1), 0
        ) / completedRecords.length

        const lastRecord = records[records.length - 1]
        const lastStart = dayjs(lastRecord.startDate)

        const predictedStart = lastStart.add(Math.round(avgCycle), 'day')
        const predictedEnd = predictedStart.add(Math.round(avgPeriod) - 1, 'day')
        const ovulation = predictedStart.subtract(14, 'day')

        setPrediction({
          predictedStartDate: predictedStart.format('YYYY-MM-DD'),
          predictedEndDate: predictedEnd.format('YYYY-MM-DD'),
          ovulationDate: ovulation.format('YYYY-MM-DD'),
          fertileWindowStart: ovulation.subtract(3, 'day').format('YYYY-MM-DD'),
          fertileWindowEnd: ovulation.add(1, 'day').format('YYYY-MM-DD'),
        })
      }
    } catch (error) {
      console.error('预测失败', error)
    }
  }

  // 点击日历日期
  const handleDateClick = (date: Dayjs) => {
    // 禁止选择未来日期
    if (date.isAfter(dayjs(), 'day')) {
      message.warning('不能选择未来日期')
      return
    }
    setModalDate(date)
    setModalVisible(true)
  }

  // 标记经期开始
  const handleMarkStart = async () => {
    if (!modalDate) return
    
    setLoading(true)
    try {
      await saveMenstrualRecord({
        start_date: modalDate.format('YYYY-MM-DD'),
        period_length: 5,
        cycle_length: 28,
      })
      message.success('已标记经期开始')
      setCurrentPeriodStart(modalDate.format('YYYY-MM-DD'))
      setModalVisible(false)
      fetchRecords(selectedDate.format('YYYY-MM-DD'))
    } catch (error: any) {
      message.error(error.response?.data?.message || '标记失败')
    } finally {
      setLoading(false)
    }
  }

  // 标记经期结束
  const handleMarkEnd = async () => {
    if (!modalDate || !currentPeriodStart) return
    
    const startDate = dayjs(currentPeriodStart)
    const endDate = modalDate
    const periodLength = endDate.diff(startDate, 'day') + 1
    
    if (periodLength < 1 || periodLength > 10) {
      message.error('经期天数应在1-10天之间')
      return
    }
    
    setLoading(true)
    try {
      // 更新当前未结束的记录
      const ongoingRecord = records.find(r => !r.endDate && r.startDate === currentPeriodStart)
      if (ongoingRecord) {
        await saveMenstrualRecord({
          start_date: currentPeriodStart,
          end_date: modalDate.format('YYYY-MM-DD'),
          period_length: periodLength,
          cycle_length: 28,
        })
      }
      
      message.success(`已标记经期结束（共${periodLength}天）`)
      setCurrentPeriodStart(null)
      setModalVisible(false)
      fetchRecords(selectedDate.format('YYYY-MM-DD'))
    } catch (error: any) {
      message.error(error.response?.data?.message || '标记失败')
    } finally {
      setLoading(false)
    }
  }

  // 获取日期状态
  const getDateStatus = (date: Dayjs): { type: BadgeProps['status'], text: string } | null => {
    const dateStr = date.format('YYYY-MM-DD')

    // 使用后端返回的每日状态
    const status = dailyStatus.find(s => s.date === dateStr)
    if (status) {
      switch (status.phase) {
        case 'PHASE_MENSTRUATION':
          return { type: 'error', text: '经期' }
        case 'PHASE_OVULATION':
          return { type: 'success', text: '排卵日' }
        case 'PHASE_FERTILE':
          return { type: 'processing', text: '易孕期' }
        case 'PHASE_FOLLICULAR_SAFE':
          return { type: 'default', text: '前安全期' }
        case 'PHASE_LUTEAL_SAFE':
          return { type: 'default', text: '后安全期' }
        default:
          return null
      }
    }

    // 如果没有后端状态，使用预测逻辑（兜底）
    if (!prediction) return null

    // 预测经期
    const predStart = dayjs(prediction.predictedStartDate)
    const predEnd = dayjs(prediction.predictedEndDate)
    if (date.isBetween(predStart, predEnd, 'day', '[]')) {
      return { type: 'warning', text: '预测经期' }
    }

    return null
  }

  // 日历单元格渲染
  const dateCellRender: CalendarProps<Dayjs>['cellRender'] = (current, info) => {
    if (info.type !== 'date') return info.originNode

    const isFuture = current.isAfter(dayjs(), 'day')
    const status = getDateStatus(current)
    
    if (status) {
      return (
        <div 
          style={{ 
            position: 'relative', 
            height: '100%',
            opacity: isFuture ? 0.4 : 1,
            cursor: isFuture ? 'not-allowed' : 'pointer'
          }} 
          onClick={() => handleDateClick(current)}
        >
          <Badge status={status.type} text={status.text} style={{ fontSize: 11 }} />
        </div>
      )
    }
    return (
      <div 
        style={{ 
          opacity: isFuture ? 0.4 : 1,
          cursor: isFuture ? 'not-allowed' : 'pointer'
        }}
        onClick={() => handleDateClick(current)}
      >
        {info.originNode}
      </div>
    )
  }

  const modalDateStatus = modalDate ? getDateStatus(modalDate) : null

  // 图表配置
  const getChartOption = () => {
    if (!statistics || statistics.data.length === 0) {
      return null
    }

    const dates = statistics.data.map(d => dayjs(d.date).format('MM-DD'))
    const periodLengths = statistics.data.map(d => d.periodLength)
    const cycleLengths = statistics.data.map(d => d.cycleLength)

    return {
      title: {
        text: '经期统计趋势',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross'
        }
      },
      legend: {
        data: ['经期长度（天）', '周期长度（天）'],
        top: '10%'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%',
        top: '20%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dates,
        name: '日期'
      },
      yAxis: {
        type: 'value',
        name: '天数'
      },
      series: [
        {
          name: '经期长度（天）',
          type: 'line',
          data: periodLengths,
          smooth: true,
          itemStyle: {
            color: '#ff4d4f'
          },
          markLine: {
            data: [
              {
                type: 'average',
                name: '平均值',
                label: {
                  formatter: `平均: ${statistics.avgPeriodLength.toFixed(1)}天`
                }
              }
            ]
          }
        },
        {
          name: '周期长度（天）',
          type: 'line',
          data: cycleLengths,
          smooth: true,
          itemStyle: {
            color: '#1890ff'
          },
          markLine: {
            data: [
              {
                type: 'average',
                name: '平均值',
                label: {
                  formatter: `平均: ${statistics.avgCycleLength.toFixed(1)}天`
                }
              }
            ]
          }
        }
      ]
    }
  }

  const tabItems: TabsProps['items'] = [
    {
      key: 'calendar',
      label: (
        <span>
          <CalendarOutlined />
          日历视图
        </span>
      ),
      children: (
        <>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={24}>
              <Alert
                message="使用说明"
                description={
                  <div>
                    <p>• <strong>点击日期</strong>可标记经期开始或结束</p>
                    <p>• <strong>经期开始</strong>：点击第一天标记开始</p>
                    <p>• <strong>经期结束</strong>：点击最后一天标记结束</p>
                    <p>• 自动计算经期天数并进行预测</p>
                  </div>
                }
                type="info"
                showIcon
                icon={<ClockCircleOutlined />}
              />
            </Col>
          </Row>

          <Row gutter={16}>
        <Col span={18}>
          <Card title="月经周期日历">
            <Calendar 
              cellRender={dateCellRender}
              value={selectedDate}
              onSelect={setSelectedDate}
            />
            
            <Alert
              message="颜色说明"
              description={
                <Space direction="vertical" size="small">
                  <div><Badge status="error" text="🔴 红色 - 已记录经期" /></div>
                  <div><Badge status="warning" text="🟠 橙色 - 预测经期" /></div>
                  <div><Badge status="success" text="🟢 绿色 - 排卵日" /></div>
                  <div><Badge status="processing" text="🔵 蓝色 - 易孕期" /></div>
                  <div><Badge status="default" text="⚪ 灰色 - 安全期" /></div>
                </Space>
              }
              type="info"
              showIcon
              style={{ marginTop: 16 }}
            />
          </Card>
        </Col>

        <Col span={6}>
          <Card title="记录统计">
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <Statistic 
                title="记录次数" 
                value={records.length} 
                suffix="次"
                valueStyle={{ color: records.length >= 3 ? '#3f8600' : '#cf1322' }}
              />
              
              {currentPeriodStart && (
                <Alert
                  message="当前经期进行中"
                  description={`开始于 ${dayjs(currentPeriodStart).format('MM月DD日')}`}
                  type="warning"
                  showIcon
                />
              )}

              {prediction && (
                <Alert
                  message="下次预测"
                  description={
                    <div>
                      <p>开始：{dayjs(prediction.predictedStartDate).format('MM月DD日')}</p>
                      <p>排卵：{dayjs(prediction.ovulationDate).format('MM月DD日')}</p>
                    </div>
                  }
                  type="info"
                  showIcon
                />
              )}
            </Space>
          </Card>

          <Card title="历史记录" style={{ marginTop: 16 }}>
            <Space direction="vertical" style={{ width: '100%' }} size="small">
              {records.slice(0, 5).map((record) => (
                <div key={record.id} style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div><strong>{dayjs(record.startDate).format('MM月DD日')}</strong></div>
                  <div style={{ fontSize: 12, color: '#999' }}>
                    {record.endDate ? `至 ${dayjs(record.endDate).format('MM月DD日')}` : '进行中...'}
                  </div>
                </div>
              ))}
              {records.length === 0 && (
                <div style={{ color: '#999', textAlign: 'center', padding: '20px 0' }}>
                  暂无记录<br/>点击日历标记经期
                </div>
              )}
            </Space>
          </Card>
        </Col>
      </Row>
        </>
      )
    },
    {
      key: 'statistics',
      label: (
        <span>
          <LineChartOutlined />
          统计分析
        </span>
      ),
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={24}>
              <Alert
                message="数据说明"
                description="展示最近12次经期记录的持续时间和间隔时间趋势，帮助您了解自己的月经规律"
                type="info"
                showIcon
              />
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={18}>
              <Card title="经期趋势图">
                {statistics && statistics.data.length > 0 ? (
                  <ReactECharts
                    option={getChartOption() || {}}
                    style={{ height: '400px' }}
                    notMerge={true}
                    lazyUpdate={true}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '100px 0', color: '#999' }}>
                    <p>暂无数据</p>
                    <p>请先记录至少一次完整的经期数据</p>
                  </div>
                )}
              </Card>
            </Col>

            <Col span={6}>
              <Card title="统计数据">
                <Space direction="vertical" style={{ width: '100%' }} size="large">
                  <Statistic
                    title="平均经期长度"
                    value={statistics?.avgPeriodLength.toFixed(1) || 0}
                    suffix="天"
                    precision={1}
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                  <Statistic
                    title="平均周期长度"
                    value={statistics?.avgCycleLength.toFixed(1) || 0}
                    suffix="天"
                    precision={1}
                    valueStyle={{ color: '#1890ff' }}
                  />
                  <Statistic
                    title="记录总数"
                    value={statistics?.totalRecords || 0}
                    suffix="次"
                    valueStyle={{ color: '#52c41a' }}
                  />

                  {statistics && statistics.totalRecords > 0 && (
                    <Alert
                      message="健康提示"
                      description={
                        <div>
                          {statistics.avgCycleLength < 21 && <p>⚠️ 周期偏短，建议咨询医生</p>}
                          {statistics.avgCycleLength > 35 && <p>⚠️ 周期偏长，建议咨询医生</p>}
                          {statistics.avgCycleLength >= 21 && statistics.avgCycleLength <= 35 && <p>✅ 周期正常</p>}
                        </div>
                      }
                      type={statistics.avgCycleLength >= 21 && statistics.avgCycleLength <= 35 ? 'success' : 'warning'}
                      showIcon
                    />
                  )}
                </Space>
              </Card>
            </Col>
          </Row>
        </div>
      )
    },
    {
      key: 'articles',
      label: (
        <span>
          <ReadOutlined />
          经期科普
        </span>
      ),
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={24}>
              <Alert
                message="健康知识"
                description="这里为您提供专业的经期健康知识、保健建议和常见问题解答"
                type="info"
                showIcon
              />
            </Col>
          </Row>

          <Row>
            <Col span={24}>
              <Card>
                {articles.length === 0 && !articleLoading ? (
                  <Empty description="暂无文章" />
                ) : (
                  <List
                    loading={articleLoading}
                    dataSource={articles}
                    renderItem={(article) => (
                      <List.Item
                        key={article.id}
                        actions={[
                          <Space key="stats">
                            <EyeOutlined /> {article.viewCount}
                          </Space>,
                          <Button
                            key="like"
                            type="text"
                            icon={<LikeOutlined />}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleArticleLike(article.id)
                            }}
                          >
                            {article.likeCount}
                          </Button>,
                        ]}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleArticleClick(article.id)}
                      >
                        <List.Item.Meta
                          title={
                            <Space>
                              <span>{article.title}</span>
                              {article.tags.map((tag) => (
                                <Tag key={tag} color="blue">
                                  {tag}
                                </Tag>
                              ))}
                            </Space>
                          }
                          description={
                            <div>
                              <div>{article.summary}</div>
                              <div style={{ marginTop: 8, color: '#999', fontSize: '12px' }}>
                                作者：{article.author} | 发布时间：
                                {dayjs(article.publishedAt).format('YYYY-MM-DD')}
                              </div>
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                )}
              </Card>
            </Col>
          </Row>
        </div>
      )
    }
  ]

  return (
    <div>
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab} 
        items={tabItems}
        size="large"
        style={{ marginBottom: 16 }}
      />

      {/* 日期标记弹窗 */}
      <Modal
        title={`标记 ${modalDate?.format('YYYY年MM月DD日')}`}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        {modalDateStatus && (
          <Alert
            message={`当前阶段：${modalDateStatus.text}`}
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          {(() => {
            const dateStr = modalDate?.format('YYYY-MM-DD')
            const status = dailyStatus.find(s => s.date === dateStr)
            
            return (
              <>
                <Button 
                  type="primary" 
                  block 
                  size="large"
                  loading={loading}
                  onClick={handleMarkStart}
                  disabled={!status?.canRecordStart}
                >
                  标记为经期开始
                  {status && !status.canRecordStart && ' (不可用)'}
                </Button>
                
                <Button 
                  type="primary" 
                  danger
                  block 
                  size="large"
                  loading={loading}
                  onClick={handleMarkEnd}
                  disabled={!status?.canRecordEnd}
                >
                  标记为经期结束
                  {status && !status.canRecordEnd && ' (不可用)'}
                </Button>
                
                {status?.activeRecordId && (
                  <Alert
                    message="提示"
                    description={`当前有进行中的经期记录 (ID: ${status.activeRecordId})`}
                    type="info"
                    showIcon
                  />
                )}
              </>
            )
          })()}
        </Space>
      </Modal>

      {/* 文章详情Modal */}
      <Modal
        title={articleDetail?.title}
        open={articleModalVisible}
        onCancel={() => setArticleModalVisible(false)}
        footer={[
          <Button
            key="like"
            type="primary"
            icon={<LikeOutlined />}
            onClick={() => articleDetail && handleArticleLike(articleDetail.id)}
          >
            点赞 ({articleDetail?.likeCount || 0})
          </Button>,
          <Button key="close" onClick={() => setArticleModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {articleDetail && (
          <div>
            <div style={{ marginBottom: 16, color: '#999', fontSize: '12px' }}>
              <Space>
                <span>作者：{articleDetail.author}</span>
                <span>发布时间：{dayjs(articleDetail.publishedAt).format('YYYY-MM-DD HH:mm')}</span>
                <span><EyeOutlined /> {articleDetail.viewCount}</span>
              </Space>
            </div>
            {articleDetail.tags.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                {articleDetail.tags.map((tag) => (
                  <Tag key={tag} color="blue">
                    {tag}
                  </Tag>
                ))}
              </div>
            )}
            <div
              style={{
                minHeight: '300px',
                padding: '16px',
                background: '#f5f5f5',
                borderRadius: '4px',
                lineHeight: '1.8',
              }}
              dangerouslySetInnerHTML={{
                __html: articleDetail.contentHtml || articleDetail.content,
              }}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

export default MenstrualCalculator
