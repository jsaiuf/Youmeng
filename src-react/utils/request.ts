import axios from 'axios'

/** 开发环境走 Vite 代理 /api → 后端，同源无 CORS；生产可配 VITE_API_BASE_URL */
const baseURL = import.meta.env.DEV
  ? '/api'
  : (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8080'

const request = axios.create({
  baseURL,
  timeout: 10000,
})

/**
 * 请求拦截器
 */
request.interceptors.request.use(config => {
  const token = localStorage.getItem('youmeng-token')

  if (token) {
    config.headers.Authorization = token
  }

  return config
})

/**
 * 响应拦截器
 */
request.interceptors.response.use(

  response => {
    return response.data
  },

  error => {
    console.log(error)
    return Promise.reject(error)
  }
)

export default request