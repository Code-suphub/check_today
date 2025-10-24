import { useState, useEffect } from 'react'
import { 
  Card, message, Row, Col, Button, DatePicker, Select, InputNumber, 
  Modal, Space, Statistic, Tabs, Tag, Alert, Divider, Spin, List 
} from 'antd'
import type { TabsProps } from 'antd'
import { PlusOutlined, LineChartOutlined, CalendarOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import ReactECharts from 'echarts-for-react'
import LazySelect from '../components/LazySelect'
import { 
  listFoods, searchFoods, listExercises, searchExercises,
  addDietRecord, listDietRecords, updateDietRecord, deleteDietRecord,
  addExerciseRecord, listExerciseRecords, updateExerciseRecord, deleteExerciseRecord,
  getDailySummary, getDateRangeStatistics,
  getFoodCategories, getExerciseCategories
} from '../services/api'

interface Food {
  id: number
  name: string
  category: string
  kcalPer100g: number
}

interface Exercise {
  id: number
  name: string
  category: string
  unitType: string
  canHaveWeight: boolean
}

interface DailySummary {
  totalIntake: number
  totalBurned: number
  bmr: number
  tdee: number
  netCalories: number
}

interface DietRecord {
  id: number
  mealType: string
  foodName: string
  amount: number
  calories: number
}

interface ExerciseRecord {
  id: number
  exerciseName: string
  durationMinutes?: number
  distanceKm?: number
  reps?: number
  weightKg?: number
  caloriesBurned: number
}

const WeightLossCalculator = () => {
  const [activeTab, setActiveTab] = useState('daily')
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs())
  const [summary, setSummary] = useState<DailySummary | null>(null)
  
  // 记录列表
  const [dietRecords, setDietRecords] = useState<DietRecord[]>([])
  const [exerciseRecords, setExerciseRecords] = useState<ExerciseRecord[]>([])
  
  // 编辑Modal
  const [editDietModalVisible, setEditDietModalVisible] = useState(false)
  const [editExerciseModalVisible, setEditExerciseModalVisible] = useState(false)
  const [editingDietRecord, setEditingDietRecord] = useState<DietRecord | null>(null)
  const [editingExerciseRecord, setEditingExerciseRecord] = useState<ExerciseRecord | null>(null)
  
  // 饮食相关
  const [dietModalVisible, setDietModalVisible] = useState(false)
  const [mealType, setMealType] = useState<string>('breakfast')
  const [foods, setFoods] = useState<Food[]>([])
  const [foodCategories, setFoodCategories] = useState<string[]>([])
  const [selectedFoodCategory, setSelectedFoodCategory] = useState<string>('')
  const [selectedFoodId, setSelectedFoodId] = useState<number | null>(null)
  const [foodAmount, setFoodAmount] = useState<number>(100)
  const [foodSearching, setFoodSearching] = useState(false)
  const [loading, setLoading] = useState(false)

  // 运动相关
  const [exerciseModalVisible, setExerciseModalVisible] = useState(false)
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [exerciseCategories, setExerciseCategories] = useState<string[]>([])
  const [selectedExerciseCategory, setSelectedExerciseCategory] = useState<string>('')
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null)
  const [selectedExerciseType, setSelectedExerciseType] = useState<string>('')
  const [canHaveWeight, setCanHaveWeight] = useState<boolean>(false)
  const [duration, setDuration] = useState<number>(30)
  const [distance, setDistance] = useState<number>(0)
  const [reps, setReps] = useState<number>(0)
  const [weight, setWeight] = useState<number>(0)
  const [exerciseSearching, setExerciseSearching] = useState(false)

  // 统计相关
  const [statistics, setStatistics] = useState<any[]>([])
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>([
    dayjs().subtract(7, 'day'),
    dayjs()
  ])

  useEffect(() => {
    if (activeTab === 'daily') {
      fetchDailySummary()
      fetchDietRecords()
      fetchExerciseRecords()
    } else if (activeTab === 'statistics') {
      fetchStatistics()
    }
  }, [activeTab, selectedDate])

  const fetchDailySummary = async () => {
    try {
      const res = await getDailySummary(selectedDate.format('YYYY-MM-DD'))
      setSummary(res.data.summary)
    } catch (error: any) {
      message.error('获取每日汇总失败: ' + (error.response?.data?.message || error.message))
    }
  }

  const fetchDietRecords = async () => {
    try {
      const res = await listDietRecords(selectedDate.format('YYYY-MM-DD'))
      setDietRecords(res.data.records || [])
    } catch (error: any) {
      console.error('获取饮食记录失败:', error)
    }
  }

  const fetchExerciseRecords = async () => {
    try {
      const res = await listExerciseRecords(selectedDate.format('YYYY-MM-DD'))
      setExerciseRecords(res.data.records || [])
    } catch (error: any) {
      console.error('获取运动记录失败:', error)
    }
  }

  const fetchStatistics = async () => {
    try {
      const res = await getDateRangeStatistics(
        dateRange[0].format('YYYY-MM-DD'),
        dateRange[1].format('YYYY-MM-DD')
      )
      setStatistics(res.data.summaries || [])
    } catch (error: any) {
      message.error('获取统计数据失败')
    }
  }

  const loadFoodCategories = async () => {
    try {
      const res = await getFoodCategories()
      setFoodCategories(res.data.categories || [])
    } catch (error) {
      console.error('加载食品分类失败')
    }
  }

  const loadExerciseCategories = async () => {
    try {
      const res = await getExerciseCategories()
      setExerciseCategories(res.data.categories || [])
    } catch (error) {
      console.error('加载运动分类失败')
    }
  }

  const loadDefaultFoods = async () => {
    setFoodSearching(true)
    try {
      const res = await listFoods({ page: 1, pageSize: 50, category: selectedFoodCategory || undefined })
      setFoods(res.data.foods || [])
    } catch (error: any) {
      message.error('加载食品列表失败')
    } finally {
      setFoodSearching(false)
    }
  }

  const loadDefaultExercises = async () => {
    setExerciseSearching(true)
    try {
      const res = await listExercises({ page: 1, pageSize: 50, category: selectedExerciseCategory || undefined })
      setExercises(res.data.exercises || [])
    } catch (error: any) {
      message.error('加载运动列表失败')
    } finally {
      setExerciseSearching(false)
    }
  }

  const handleFoodSearch = async (keyword: string) => {
    if (!keyword) {
      loadDefaultFoods()
      return
    }
    setFoodSearching(true)
    try {
      const res = await searchFoods(keyword, selectedFoodCategory || undefined, 50)
      setFoods(res.data.foods || [])
    } catch (error: any) {
      message.error('搜索食品失败')
    } finally {
      setFoodSearching(false)
    }
  }

  const handleExerciseSearch = async (keyword: string) => {
    if (!keyword) {
      loadDefaultExercises()
      return
    }
    setExerciseSearching(true)
    try {
      const res = await searchExercises(keyword, selectedExerciseCategory || undefined, 50)
      setExercises(res.data.exercises || [])
    } catch (error: any) {
      message.error('搜索运动失败')
    } finally {
      setExerciseSearching(false)
    }
  }

  const handleFoodCategoryChange = (category: string) => {
    setSelectedFoodCategory(category)
    setSelectedFoodId(null) // 切换分类时清空选择
    setFoodSearching(true)
    listFoods({ page: 1, pageSize: 50, category: category || undefined })
      .then(res => setFoods(res.data.foods || []))
      .catch(() => message.error('加载食品列表失败'))
      .finally(() => setFoodSearching(false))
  }

  const handleExerciseCategoryChange = (category: string) => {
    setSelectedExerciseCategory(category)
    setSelectedExerciseId(null) // 切换分类时清空选择
    setSelectedExerciseType('')
    setCanHaveWeight(false)
    setExerciseSearching(true)
    listExercises({ page: 1, pageSize: 50, category: category || undefined })
      .then(res => setExercises(res.data.exercises || []))
      .catch(() => message.error('加载运动列表失败'))
      .finally(() => setExerciseSearching(false))
  }

  const handleAddDietRecord = async () => {
    if (!selectedFoodId) {
      message.warning('请选择食品')
      return
    }
    if (!foodAmount || foodAmount <= 0) {
      message.warning('请输入食用量')
      return
    }
    setLoading(true)
    try {
      await addDietRecord({
        recordDate: selectedDate.format('YYYY-MM-DD'),
        mealType,
        foodId: selectedFoodId,
        amount: foodAmount
      })
      message.success('添加成功')
      setDietModalVisible(false)
      fetchDailySummary()
      fetchDietRecords() // 刷新列表
      // 重置
      setSelectedFoodId(null)
      setSelectedFoodCategory('')
      setFoods([])
      setFoodAmount(100)
    } catch (error: any) {
      message.error('添加失败: ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  const handleAddExerciseRecord = async () => {
    if (!selectedExerciseId) {
      message.warning('请选择运动')
      return
    }
    setLoading(true)
    try {
      const data: any = {
        recordDate: selectedDate.format('YYYY-MM-DD'),
        exerciseId: selectedExerciseId
      }
      
      if (selectedExerciseType.includes('duration')) {
        data.durationMinutes = duration
      }
      if (selectedExerciseType.includes('distance')) {
        data.distanceKm = distance
      }
      if (selectedExerciseType === 'reps') {
        data.reps = reps
      }
      if (canHaveWeight) {
        data.weightKg = weight
      }

      await addExerciseRecord(data)
      message.success('添加成功')
      setExerciseModalVisible(false)
      fetchDailySummary()
      fetchExerciseRecords() // 刷新列表
      // 重置
      setSelectedExerciseId(null)
      setSelectedExerciseCategory('')
      setSelectedExerciseType('')
      setCanHaveWeight(false)
      setExercises([])
    } catch (error: any) {
      message.error('添加失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDietModalOpen = () => {
    setDietModalVisible(true)
    loadFoodCategories()
    loadDefaultFoods()
  }

  const handleExerciseModalOpen = () => {
    setExerciseModalVisible(true)
    loadExerciseCategories()
    loadDefaultExercises()
  }

  const handleFoodSelect = (foodId: number) => {
    setSelectedFoodId(foodId)
    // 可以在这里显示食品详情
  }

  const handleExerciseSelect = (exerciseId: number) => {
    setSelectedExerciseId(exerciseId)
    const exercise = exercises.find(e => e.id === exerciseId)
    if (exercise) {
      setSelectedExerciseType(exercise.unitType)
      setCanHaveWeight(exercise.canHaveWeight)
    }
  }

  // 删除饮食记录
  const handleDeleteDietRecord = async (id: number) => {
    try {
      await deleteDietRecord(id, selectedDate.format('YYYY-MM-DD'))
      message.success('删除成功')
      fetchDietRecords()
      fetchDailySummary()
    } catch (error: any) {
      message.error('删除失败')
    }
  }

  // 删除运动记录
  const handleDeleteExerciseRecord = async (id: number) => {
    try {
      await deleteExerciseRecord(id, selectedDate.format('YYYY-MM-DD'))
      message.success('删除成功')
      fetchExerciseRecords()
      fetchDailySummary()
    } catch (error: any) {
      message.error('删除失败')
    }
  }

  // 编辑饮食记录
  const handleEditDietRecord = (record: DietRecord) => {
    setEditingDietRecord(record)
    setFoodAmount(record.amount)
    setEditDietModalVisible(true)
  }

  // 保存饮食记录编辑
  const handleSaveDietEdit = async () => {
    if (!editingDietRecord) return
    if (!foodAmount || foodAmount <= 0) {
      message.warning('请输入有效的食用量')
      return
    }
    setLoading(true)
    try {
      await updateDietRecord(editingDietRecord.id, selectedDate.format('YYYY-MM-DD'), foodAmount)
      message.success('更新成功')
      setEditDietModalVisible(false)
      setEditingDietRecord(null)
      fetchDietRecords()
      fetchDailySummary()
    } catch (error: any) {
      message.error('更新失败')
    } finally {
      setLoading(false)
    }
  }

  // 编辑运动记录
  const handleEditExerciseRecord = (record: ExerciseRecord) => {
    setEditingExerciseRecord(record)
    setDuration(record.durationMinutes || 30)
    setDistance(record.distanceKm || 0)
    setReps(record.reps || 0)
    setWeight(record.weightKg || 0)
    setEditExerciseModalVisible(true)
  }

  // 保存运动记录编辑
  const handleSaveExerciseEdit = async () => {
    if (!editingExerciseRecord) return
    setLoading(true)
    try {
      const data: any = {}
      if (duration) data.durationMinutes = duration
      if (distance) data.distanceKm = distance
      if (reps) data.reps = reps
      if (weight) data.weightKg = weight
      
      await updateExerciseRecord(editingExerciseRecord.id, selectedDate.format('YYYY-MM-DD'), data)
      message.success('更新成功')
      setEditExerciseModalVisible(false)
      setEditingExerciseRecord(null)
      fetchExerciseRecords()
      fetchDailySummary()
    } catch (error: any) {
      message.error('更新失败')
    } finally {
      setLoading(false)
    }
  }

  const getChartOption = () => {
    if (!statistics || statistics.length === 0) return null

    const dates = statistics.map((s: any) => dayjs(s.summaryDate).format('MM-DD'))
    const intakes = statistics.map((s: any) => s.totalIntake || 0)
    const burned = statistics.map((s: any) => s.totalBurned || 0)
    const bmrs = statistics.map((s: any) => s.bmr || 0)

    return {
      title: { text: '热量统计趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['摄入', '消耗', '基础代谢'], top: '10%' },
      grid: { left: '3%', right: '4%', bottom: '10%', top: '20%', containLabel: true },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value', name: '热量(kcal)' },
      series: [
        {
          name: '摄入',
          type: 'line',
          data: intakes,
          smooth: true,
          itemStyle: { color: '#ff4d4f' }
        },
        {
          name: '消耗',
          type: 'line',
          data: burned,
          smooth: true,
          itemStyle: { color: '#52c41a' }
        },
        {
          name: '基础代谢',
          type: 'line',
          data: bmrs,
          smooth: true,
          itemStyle: { color: '#1890ff' }
        }
      ]
    }
  }

  const mealTypes = [
    { value: 'breakfast', label: '早餐' },
    { value: 'lunch', label: '午餐' },
    { value: 'dinner', label: '晚餐' },
    { value: 'snack', label: '加餐' }
  ]

  const getMealTypeName = (type: string) => {
    return mealTypes.find(m => m.value === type)?.label || type
  }

  const tabItems: TabsProps['items'] = [
    {
      key: 'daily',
      label: <span><CalendarOutlined /> 每日记录</span>,
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={24}>
              <Card>
                <Space size="large">
                  <DatePicker
                    value={selectedDate}
                    onChange={(date) => date && setSelectedDate(date)}
                    format="YYYY-MM-DD"
                  />
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleDietModalOpen}>
                    添加饮食
                  </Button>
                  <Button type="default" icon={<PlusOutlined />} onClick={handleExerciseModalOpen}>
                    添加运动
                  </Button>
                </Space>
              </Card>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={18}>
              <Card title="今日汇总">
                {summary ? (
                  <Row gutter={16}>
                    <Col span={6}>
                      <Statistic
                        title="摄入热量"
                        value={summary.totalIntake}
                        suffix="kcal"
                        valueStyle={{ color: '#ff4d4f' }}
                      />
                    </Col>
                    <Col span={6}>
                      <Statistic
                        title="运动消耗"
                        value={summary.totalBurned}
                        suffix="kcal"
                        valueStyle={{ color: '#52c41a' }}
                      />
                    </Col>
                    <Col span={6}>
                      <Statistic
                        title="基础代谢"
                        value={summary.bmr}
                        suffix="kcal"
                        valueStyle={{ color: '#1890ff' }}
                      />
                    </Col>
                    <Col span={6}>
                      <Statistic
                        title="净热量"
                        value={summary.netCalories}
                        suffix="kcal"
                        valueStyle={{ color: summary.netCalories > 0 ? '#ff4d4f' : '#52c41a' }}
                      />
                    </Col>
                  </Row>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                    暂无数据，请添加饮食或运动记录
                  </div>
                )}
              </Card>
            </Col>

            <Col span={6}>
              <Card title="热量分析">
                {summary && (
                  <div>
                    <Divider />
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ fontWeight: 'bold' }}>总消耗 (TDEE)</div>
                      <div style={{ fontSize: 24, color: '#1890ff' }}>
                        {summary.tdee.toFixed(0)} kcal
                      </div>
                    </div>
                    <Divider />
                    {summary.netCalories > 0 ? (
                      <Alert
                        message="热量盈余"
                        description={`今日摄入超出${Math.abs(summary.netCalories).toFixed(0)} kcal，建议增加运动或减少摄入`}
                        type="warning"
                        showIcon
                      />
                    ) : (
                      <Alert
                        message="热量不足"
                        description={`今日摄入少于消耗${Math.abs(summary.netCalories).toFixed(0)} kcal，有助于减重`}
                        type="success"
                        showIcon
                      />
                    )}
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          {/* 饮食记录列表 */}
          <Row gutter={16} style={{ marginTop: 16 }}>
            <Col span={12}>
              <Card title="今日饮食记录" size="small">
                {dietRecords.length > 0 ? (
                  <List
                    dataSource={dietRecords}
                    renderItem={(record) => (
                      <List.Item
                        actions={[
                          <Button
                            type="link"
                            size="small"
                            onClick={() => handleEditDietRecord(record)}
                          >
                            编辑
                          </Button>,
                          <Button
                            type="link"
                            danger
                            size="small"
                            onClick={() => handleDeleteDietRecord(record.id)}
                          >
                            删除
                          </Button>,
                        ]}
                      >
                        <List.Item.Meta
                          title={
                            <Space>
                              <Tag color="blue">{getMealTypeName(record.mealType)}</Tag>
                              <span>{record.foodName}</span>
                            </Space>
                          }
                          description={`${record.amount}g · ${record.calories.toFixed(1)} kcal`}
                        />
                      </List.Item>
                    )}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    暂无饮食记录
                  </div>
                )}
              </Card>
            </Col>

            {/* 运动记录列表 */}
            <Col span={12}>
              <Card title="今日运动记录" size="small">
                {exerciseRecords.length > 0 ? (
                  <List
                    dataSource={exerciseRecords}
                    renderItem={(record) => (
                      <List.Item
                        actions={[
                          <Button
                            type="link"
                            size="small"
                            onClick={() => handleEditExerciseRecord(record)}
                          >
                            编辑
                          </Button>,
                          <Button
                            type="link"
                            danger
                            size="small"
                            onClick={() => handleDeleteExerciseRecord(record.id)}
                          >
                            删除
                          </Button>,
                        ]}
                      >
                        <List.Item.Meta
                          title={record.exerciseName}
                          description={
                            <Space size="small">
                              {record.durationMinutes && <span>{record.durationMinutes}分钟</span>}
                              {record.distanceKm && <span>{record.distanceKm}km</span>}
                              {record.reps && <span>{record.reps}次</span>}
                              {record.weightKg && <span>{record.weightKg}kg</span>}
                              <span>·</span>
                              <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
                                {record.caloriesBurned.toFixed(1)} kcal
                              </span>
                            </Space>
                          }
                        />
                      </List.Item>
                    )}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    暂无运动记录
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </div>
      )
    },
    {
      key: 'statistics',
      label: <span><LineChartOutlined /> 统计分析</span>,
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={24}>
              <Card>
                <Space>
                  <span>日期范围：</span>
                  <DatePicker.RangePicker
                    value={dateRange}
                    onChange={(dates) => dates && setDateRange(dates as [Dayjs, Dayjs])}
                    format="YYYY-MM-DD"
                  />
                  <Button type="primary" onClick={fetchStatistics}>
                    查询
                  </Button>
                </Space>
              </Card>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Card title="热量趋势图">
                {statistics.length > 0 ? (
                  <ReactECharts
                    option={getChartOption() || {}}
                    style={{ height: '400px' }}
                    notMerge={true}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '100px 0', color: '#999' }}>
                    暂无数据
                  </div>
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

      {/* 添加饮食Modal */}
      <Modal
        title="添加饮食记录"
        open={dietModalVisible}
        onCancel={() => {
          setDietModalVisible(false)
          setSelectedFoodId(null)
          setSelectedFoodCategory('')
          setFoods([])
        }}
        onOk={handleAddDietRecord}
        confirmLoading={loading}
        width={600}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div>
            <div style={{ marginBottom: 8 }}>餐次：</div>
            <Select
              value={mealType}
              onChange={setMealType}
              style={{ width: '100%' }}
              options={mealTypes}
            />
          </div>

          <div>
            <div style={{ marginBottom: 8 }}>食品分类（可选）：</div>
            <Select
              allowClear
              placeholder="选择分类过滤"
              value={selectedFoodCategory || undefined}
              onChange={handleFoodCategoryChange}
              style={{ width: '100%' }}
              options={foodCategories.map(cat => ({ label: cat, value: cat }))}
            />
          </div>

          <div>
            <div style={{ marginBottom: 8 }}>选择食品：</div>
            <LazySelect
              placeholder="搜索或选择食品"
              value={selectedFoodId || undefined}
              onChange={handleFoodSelect}
              category={selectedFoodCategory}
              fetchData={async (params) => {
                const res = params.keyword 
                  ? await searchFoods(params.keyword, params.category, params.pageSize)
                  : await listFoods({ page: params.page, pageSize: params.pageSize, category: params.category })
                return {
                  data: res.data.foods || [],
                  total: res.data.total || (res.data.foods?.length || 0)
                }
              }}
              style={{ width: '100%' }}
            />
          </div>

          {selectedFoodId && (
            <div>
              <div style={{ marginBottom: 8 }}>食用量 (克)：</div>
              <InputNumber
                value={foodAmount}
                onChange={(val) => setFoodAmount(val === null || val === undefined ? null as any : val)}
                min={1}
                max={5000}
                placeholder="请输入食用量"
                style={{ width: '100%' }}
              />
              {(() => {
                const food = foods.find(f => f.id === selectedFoodId)
                return food && foodAmount ? (
                  <div style={{ marginTop: 8, color: '#999' }}>
                    约 {((food.kcalPer100g * foodAmount) / 100).toFixed(1)} kcal
                  </div>
                ) : null
              })()}
            </div>
          )}
        </Space>
      </Modal>

      {/* 添加运动Modal */}
      <Modal
        title="添加运动记录"
        open={exerciseModalVisible}
        onCancel={() => {
          setExerciseModalVisible(false)
          setSelectedExerciseId(null)
          setSelectedExerciseCategory('')
          setSelectedExerciseType('')
          setCanHaveWeight(false)
          setExercises([])
        }}
        onOk={handleAddExerciseRecord}
        confirmLoading={loading}
        width={600}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div>
            <div style={{ marginBottom: 8 }}>运动分类（可选）：</div>
            <Select
              allowClear
              placeholder="选择分类过滤"
              value={selectedExerciseCategory || undefined}
              onChange={handleExerciseCategoryChange}
              style={{ width: '100%' }}
              options={exerciseCategories.map(cat => ({ label: cat, value: cat }))}
            />
          </div>

          <div>
            <div style={{ marginBottom: 8 }}>选择运动：</div>
            <LazySelect
              placeholder="搜索或选择运动"
              value={selectedExerciseId || undefined}
              onChange={handleExerciseSelect}
              category={selectedExerciseCategory}
              fetchData={async (params) => {
                const res = params.keyword
                  ? await searchExercises(params.keyword, params.category, params.pageSize)
                  : await listExercises({ page: params.page, pageSize: params.pageSize, category: params.category })
                return {
                  data: res.data.exercises || [],
                  total: res.data.total || (res.data.exercises?.length || 0)
                }
              }}
              renderLabel={(exercise) => (
                <Space>
                  <Tag color="green">{exercise.category}</Tag>
                  <span>{exercise.name}</span>
                  {exercise.canHaveWeight && <Tag color="orange">可负重</Tag>}
                </Space>
              )}
              style={{ width: '100%' }}
            />
          </div>

          {selectedExerciseId && (
            <div>
              {selectedExerciseType.includes('duration') && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ marginBottom: 8 }}>时长 (分钟)：</div>
                  <InputNumber
                    value={duration}
                    onChange={(val) => setDuration(val || 30)}
                    min={1}
                    max={480}
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              {selectedExerciseType.includes('distance') && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ marginBottom: 8 }}>距离 (公里)：</div>
                  <InputNumber
                    value={distance}
                    onChange={(val) => setDistance(val || 0)}
                    min={0}
                    max={100}
                    step={0.1}
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              {selectedExerciseType === 'reps' && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ marginBottom: 8 }}>次数/组数：</div>
                  <InputNumber
                    value={reps}
                    onChange={(val) => setReps(val || 0)}
                    min={0}
                    max={1000}
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              {canHaveWeight && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ marginBottom: 8 }}>负重 (kg)：</div>
                  <InputNumber
                    value={weight}
                    onChange={(val) => setWeight(val || 0)}
                    min={0}
                    max={500}
                    step={0.5}
                    style={{ width: '100%' }}
                  />
                </div>
              )}
            </div>
          )}
        </Space>
      </Modal>

      {/* 编辑饮食记录Modal */}
      <Modal
        title="编辑饮食记录"
        open={editDietModalVisible}
        onCancel={() => {
          setEditDietModalVisible(false)
          setEditingDietRecord(null)
        }}
        onOk={handleSaveDietEdit}
        confirmLoading={loading}
      >
        {editingDietRecord && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 8 }}>食品：</div>
              <div style={{ padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                <Space>
                  <Tag color="blue">{getMealTypeName(editingDietRecord.mealType)}</Tag>
                  <span>{editingDietRecord.foodName}</span>
                </Space>
              </div>
            </div>
            <div>
              <div style={{ marginBottom: 8 }}>食用量 (克)：</div>
              <InputNumber
                value={foodAmount}
                onChange={(val) => setFoodAmount(val === null || val === undefined ? null as any : val)}
                min={1}
                max={5000}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* 编辑运动记录Modal */}
      <Modal
        title="编辑运动记录"
        open={editExerciseModalVisible}
        onCancel={() => {
          setEditExerciseModalVisible(false)
          setEditingExerciseRecord(null)
        }}
        onOk={handleSaveExerciseEdit}
        confirmLoading={loading}
      >
        {editingExerciseRecord && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div>
              <div style={{ marginBottom: 8 }}>运动：</div>
              <div style={{ padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                {editingExerciseRecord.exerciseName}
              </div>
            </div>
            {editingExerciseRecord.durationMinutes !== undefined && (
              <div>
                <div style={{ marginBottom: 8 }}>时长 (分钟)：</div>
                <InputNumber
                  value={duration}
                  onChange={(val) => setDuration(val || 30)}
                  min={1}
                  max={480}
                  style={{ width: '100%' }}
                />
              </div>
            )}
            {editingExerciseRecord.distanceKm !== undefined && (
              <div>
                <div style={{ marginBottom: 8 }}>距离 (公里)：</div>
                <InputNumber
                  value={distance}
                  onChange={(val) => setDistance(val || 0)}
                  min={0}
                  max={100}
                  step={0.1}
                  style={{ width: '100%' }}
                />
              </div>
            )}
            {editingExerciseRecord.reps !== undefined && (
              <div>
                <div style={{ marginBottom: 8 }}>次数/组数：</div>
                <InputNumber
                  value={reps}
                  onChange={(val) => setReps(val || 0)}
                  min={0}
                  max={1000}
                  style={{ width: '100%' }}
                />
              </div>
            )}
            {editingExerciseRecord.weightKg !== undefined && (
              <div>
                <div style={{ marginBottom: 8 }}>负重 (kg)：</div>
                <InputNumber
                  value={weight}
                  onChange={(val) => setWeight(val || 0)}
                  min={0}
                  max={500}
                  step={0.5}
                  style={{ width: '100%' }}
                />
              </div>
            )}
          </Space>
        )}
      </Modal>
    </div>
  )
}

export default WeightLossCalculator
