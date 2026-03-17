import axios from 'axios'
import router from '@/router'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
})

// Interceptor: attaches the Bearer token to every outgoing request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor: handles global HTTP error responses
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401: Token expired or invalid — clear storage and redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
      router.push('/login')
    }

    // 404: Resource not found — redirect to 404 page
    if (error.response?.status === 404) {
      router.replace('/404')
    }

    return Promise.reject(error)
  }
)
