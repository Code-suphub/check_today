import { useState, useEffect, useRef, useCallback } from 'react'
import { Select, Spin, Tag, Space } from 'antd'
import type { SelectProps } from 'antd'

// 防抖函数
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return function (this: any, ...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(this, args), wait)
  }
}

interface LazySelectProps extends Omit<SelectProps, 'options' | 'onSearch'> {
  fetchData: (params: {
    page: number
    pageSize: number
    keyword?: string
    category?: string
  }) => Promise<{
    data: any[]
    total: number
  }>
  renderLabel?: (item: any) => React.ReactNode
  getValue?: (item: any) => any
  pageSize?: number
  category?: string
  placeholder?: string
}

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
  metValue: number
  unitType: string
}

/**
 * 懒加载下拉选择器
 * 支持：
 * 1. 输入搜索（防抖）
 * 2. 滚动加载更多（分页）
 * 3. 自定义渲染
 */
const LazySelect: React.FC<LazySelectProps> = ({
  fetchData,
  renderLabel,
  getValue = (item) => item.id,
  pageSize = 20,
  category,
  placeholder = '搜索或选择',
  ...restProps
}) => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [total, setTotal] = useState(0)
  
  // 用于防止重复加载
  const loadingRef = useRef(false)
  const selectRef = useRef<any>(null)

  // 加载数据
  const loadData = async (page: number, searchKeyword?: string, append: boolean = false) => {
    if (loadingRef.current) return
    
    loadingRef.current = true
    setLoading(true)
    
    try {
      const result = await fetchData({
        page,
        pageSize,
        keyword: searchKeyword,
        category
      })
      
      const newData = result.data || []
      const totalCount = result.total || 0
      
      setTotal(totalCount)
      
      if (append) {
        setData(prev => [...prev, ...newData])
      } else {
        setData(newData)
      }
      
      // 判断是否还有更多数据
      setHasMore(page * pageSize < totalCount)
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setLoading(false)
      loadingRef.current = false
    }
  }

  // 初始加载
  useEffect(() => {
    loadData(1, keyword, false)
    setCurrentPage(1)
  }, [category]) // 当分类改变时重新加载

  // 搜索处理（防抖）
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      setKeyword(value)
      setCurrentPage(1)
      loadData(1, value, false)
    }, 300),
    [category]
  )

  // 处理搜索
  const handleSearch = (value: string) => {
    debouncedSearch(value)
  }

  // 处理下拉滚动
  const handlePopupScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement
    const { scrollTop, scrollHeight, clientHeight } = target
    
    // 当滚动到底部附近时（距离底部50px），加载下一页
    if (scrollHeight - scrollTop - clientHeight < 50 && hasMore && !loading) {
      const nextPage = currentPage + 1
      setCurrentPage(nextPage)
      loadData(nextPage, keyword, true)
    }
  }

  // 默认的标签渲染函数
  const defaultRenderLabel = (item: Food | Exercise) => {
    if ('kcalPer100g' in item) {
      // 食品
      const food = item as Food
      return (
        <Space size="small">
          <Tag color="blue">{food.category}</Tag>
          <span>{food.name}</span>
          <span style={{ color: '#999', fontSize: '12px' }}>
            {food.kcalPer100g} kcal/100g
          </span>
        </Space>
      )
    } else {
      // 运动
      const exercise = item as Exercise
      return (
        <Space size="small">
          <Tag color="green">{exercise.category}</Tag>
          <span>{exercise.name}</span>
          <span style={{ color: '#999', fontSize: '12px' }}>
            MET {exercise.metValue}
          </span>
        </Space>
      )
    }
  }

  // 生成选项
  const options = data.map(item => ({
    label: renderLabel ? renderLabel(item) : defaultRenderLabel(item),
    value: getValue(item),
    key: getValue(item)
  }))

  // 加载更多提示
  if (loading && data.length > 0) {
    options.push({
      label: (
        <div style={{ textAlign: 'center', padding: '8px' }}>
          <Spin size="small" /> 加载中...
        </div>
      ),
      value: '__loading__',
      key: '__loading__',
      disabled: true
    } as any)
  }

  // 没有更多数据提示
  if (!hasMore && data.length > 0 && !loading) {
    options.push({
      label: (
        <div style={{ textAlign: 'center', padding: '8px', color: '#999' }}>
          已加载全部 {total} 条数据
        </div>
      ),
      value: '__no_more__',
      key: '__no_more__',
      disabled: true
    } as any)
  }

  return (
    <Select
      ref={selectRef}
      showSearch
      placeholder={placeholder}
      filterOption={false} // 禁用前端过滤，使用后端搜索
      onSearch={handleSearch}
      onPopupScroll={handlePopupScroll}
      notFoundContent={loading ? <Spin size="small" /> : '暂无数据'}
      options={options}
      {...restProps}
    />
  )
}

export default LazySelect
