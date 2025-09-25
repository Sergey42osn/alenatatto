// client/services/api.js
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Интерцептор запросов для добавления токена
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tattoo_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Интерцептор для обработки ошибок - УБРАТЬ автоматический logout при 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // НЕ вызываем logout автоматически при ошибках 401
    // Оставляем обработку ошибок на уровне компонентов
    return Promise.reject(error)
  }
)

export { api }