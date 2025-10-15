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

export default api
