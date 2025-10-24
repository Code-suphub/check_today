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
    return response.data
  },
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// Dashboard API
export const getDashboard = () => {
  return api.get('/admin/dashboard')
}

// 用户 API
export const getUserStats = () => {
  return api.get('/admin/users/stats')
}

export const getUsers = (params: any) => {
  return api.get('/admin/users', { params })
}

// 文章 API
export const getArticleStats = () => {
  return api.get('/admin/articles/stats')
}

export const getArticles = (params: any) => {
  return api.get('/articles', { params })
}

export const deleteArticle = (id: number) => {
  return api.delete(`/articles/${id}`)
}

// 系统 API
export const getSystemStats = () => {
  return api.get('/admin/system/stats')
}

// 城市税率 API
export const getCityRates = (cityCode: string) => {
  return api.get(`/calculator/city-rates/${cityCode}`)
}

// 获取所有城市费率列表
export const getAllCityRates = (year?: number) => {
  const params = year ? { year } : {}
  return api.get('/calculator/city-rates', { params })
}

export const getCityList = () => {
  return api.get('/calculator/cities')
}

export const updateCityRate = (id: number, data: any) => {
  return api.put(`/calculator/city-rates/${id}`, data)
}

export const createCityRate = (data: any) => {
  return api.post('/calculator/city-rates', data)
}

export const deleteCityRate = (id: number) => {
  return api.delete(`/calculator/city-rates/${id}`)
}

// ==================== 健身/减肥计算器 API ====================

// 食品 API
export const getFoods = (params: any) => {
  return api.get('/fitness/foods', { params })
}

export const getFood = (id: number) => {
  return api.get(`/fitness/foods/${id}`)
}

export const createFood = (data: any) => {
  return api.post('/fitness/foods', data)
}

export const updateFood = (id: number, data: any) => {
  return api.put(`/fitness/foods/${id}`, data)
}

export const deleteFood = (id: number) => {
  return api.delete(`/fitness/foods/${id}`)
}

export const getFoodCategories = () => {
  return api.get('/fitness/foods/categories')
}

export const searchFoods = (params: any) => {
  return api.get('/fitness/foods/search', { params })
}

// 运动 API
export const getExercises = (params: any) => {
  return api.get('/fitness/exercises', { params })
}

export const getExercise = (id: number) => {
  return api.get(`/fitness/exercises/${id}`)
}

export const createExercise = (data: any) => {
  return api.post('/fitness/exercises', data)
}

export const updateExercise = (id: number, data: any) => {
  return api.put(`/fitness/exercises/${id}`, data)
}

export const deleteExercise = (id: number) => {
  return api.delete(`/fitness/exercises/${id}`)
}

export const getExerciseCategories = () => {
  return api.get('/fitness/exercises/categories')
}

export const searchExercises = (params: any) => {
  return api.get('/fitness/exercises/search', { params })
}

export default api
