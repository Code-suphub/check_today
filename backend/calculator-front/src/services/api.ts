import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

// 添加请求拦截器，自动添加token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || 'test-token-for-development-only-do-not-use-in-production'
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 个税计算API
export const calculateSalary = (data: any) => {
  return api.post('/calculator/salary', data)
}

export const calculateAnnualSalary = (data: any) => {
  return api.post('/calculator/salary/annual', data)
}

export const getYearSummary = (year: number) => {
  return api.get(`/calculator/salary/year-summary?year=${year}`)
}

export const getAllCityRates = (year?: number) => {
  const params = year ? { year } : {}
  return api.get('/calculator/city-rates', { params })
}

export const getCityRates = (cityCode: string, year?: number) => {
  const params = year ? { year } : {}
  return api.get(`/calculator/city-rates/${cityCode}`, { params })
}

// 经期管理API (使用正确的sync API路径)
export const saveMenstrualRecord = (data: any) => {
  return api.post('/sync/menstrual/upload', { records: [data] })
}

export const getMenstrualRecords = (date?: string) => {
  const params = date ? { start_date: date } : {}
  return api.get('/sync/menstrual/records', { params })
}

export const predictNextPeriod = () => {
  return api.post('/prediction/menstrual/predict')
}

// 经期统计API
export const getMenstrualStatistics = (limit?: number) => {
  const params = limit ? { limit } : {}
  return api.get('/sync/menstrual/statistics', { params })
}

// 用户信息API
export const getUserProfile = () => {
  return api.get('/sync/user/profile')
}

export const updateUserProfile = (data: {age?: number, height?: number, weight?: number}) => {
  return api.put('/sync/user/profile', data)
}

export default api
