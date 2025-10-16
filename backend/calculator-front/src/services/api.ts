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

// 文章API
export const getArticles = (params?: {
  page?: number
  pageSize?: number
  category?: string
  keyword?: string
  sortBy?: string
}) => {
  return api.get('/articles', { params })
}

export const getArticle = (id: number) => {
  return api.get(`/articles/${id}`)
}

export const incrementArticleView = (id: number) => {
  return api.post(`/articles/${id}/view`)
}

export const likeArticle = (id: number) => {
  return api.post(`/articles/${id}/like`)
}

export const getArticleCategories = () => {
  return api.get('/articles/categories')
}

// 减肥计算器API
export const listFoods = (params?: {page?: number, pageSize?: number, category?: string}) => {
  return api.get('/fitness/foods', { params })
}

export const searchFoods = (keyword: string, category?: string, limit?: number) => {
  return api.get('/fitness/foods/search', { params: { keyword, category, limit } })
}

export const listExercises = (params?: {page?: number, pageSize?: number, category?: string}) => {
  return api.get('/fitness/exercises', { params })
}

export const searchExercises = (keyword: string, category?: string, limit?: number) => {
  return api.get('/fitness/exercises/search', { params: { keyword, category, limit } })
}

export const getFoodCategories = () => {
  return api.get('/fitness/foods/categories')
}

export const getExerciseCategories = () => {
  return api.get('/fitness/exercises/categories')
}

export const addDietRecord = (data: {recordDate: string, mealType: string, foodId: number, amount: number}) => {
  return api.post('/fitness/diet-records', data)
}

export const listDietRecords = (date: string) => {
  return api.get('/fitness/diet-records', { params: { date } })
}

export const updateDietRecord = (id: number, date: string, amount: number) => {
  return api.put(`/fitness/diet-records/${id}`, { date, amount })
}

export const deleteDietRecord = (id: number, date: string) => {
  return api.delete(`/fitness/diet-records/${id}`, { data: { date } })
}

export const addExerciseRecord = (data: any) => {
  return api.post('/fitness/exercise-records', data)
}

export const listExerciseRecords = (date: string) => {
  return api.get('/fitness/exercise-records', { params: { date } })
}

export const updateExerciseRecord = (id: number, date: string, data: any) => {
  return api.put(`/fitness/exercise-records/${id}`, { date, ...data })
}

export const deleteExerciseRecord = (id: number, date: string) => {
  return api.delete(`/fitness/exercise-records/${id}`, { data: { date } })
}

export const getDailySummary = (date: string) => {
  return api.get('/fitness/daily-summary', { params: { date } })
}

export const getDateRangeStatistics = (startDate: string, endDate: string) => {
  return api.get('/fitness/statistics', { params: { start_date: startDate, end_date: endDate } })
}

export const calculateBMR = () => {
  return api.post('/fitness/bmr', {})
}

export default api
