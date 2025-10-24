import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// ==================== 健身/减肥计算器 API ====================

// 食品 API
export const listFoods = (params: { page?: number; pageSize?: number; category?: string }) => {
  return api.get('/fitness/foods', { params })
}

export const searchFoods = (keyword: string, category?: string, limit?: number) => {
  return api.get('/fitness/foods/search', {
    params: { keyword, category, limit }
  })
}

export const getFoodCategories = () => {
  return api.get('/fitness/foods/categories')
}

// 运动 API
export const listExercises = (params: { page?: number; pageSize?: number; category?: string }) => {
  return api.get('/fitness/exercises', { params })
}

export const searchExercises = (keyword: string, category?: string, limit?: number) => {
  return api.get('/fitness/exercises/search', {
    params: { keyword, category, limit }
  })
}

export const getExerciseCategories = () => {
  return api.get('/fitness/exercises/categories')
}

// 饮食记录 API
export const addDietRecord = (data: any) => {
  return api.post('/fitness/diet-records', data)
}

export const listDietRecords = (date: string) => {
  return api.get('/fitness/diet-records', { params: { date } })
}

export const updateDietRecord = (id: number, date: string, data: any) => {
  return api.put(`/fitness/diet-records/${id}`, { date, ...data })
}

export const deleteDietRecord = (id: number, date: string) => {
  return api.delete(`/fitness/diet-records/${id}`, { data: { date } })
}

// 运动记录 API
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

// 每日汇总 API
export const getDailySummary = (date: string) => {
  return api.get('/fitness/daily-summary', { params: { date } })
}

export const getDateRangeStatistics = (startDate: string, endDate: string) => {
  return api.get('/fitness/date-range-statistics', {
    params: { startDate, endDate }
  })
}

export default api
