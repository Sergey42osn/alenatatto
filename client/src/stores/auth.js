// stores/auth.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  // State
  const isAuthenticated = ref(false)
  const user = ref(null)
  const isLoading = ref(false)
  const authError = ref(null)

  // Constants
  const SESSION_TIMEOUT = 24 * 60 * 60 * 1000 // 24 часа
  const AUTH_STORAGE_KEY = 'tattoo_auth'
  const AUTH_TOKEN_KEY = 'tattoo_token'

  // Computed
  const currentUser = computed(() => user.value)
  const userRole = computed(() => user.value?.role || 'user')
  const userName = computed(() => user.value?.name || user.value?.username || 'Пользователь')
  const userId = computed(() => user.value?.id || '')
  const isAdmin = computed(() => user.value?.is_admin || userRole.value === 'admin')
  const userEmail = computed(() => user.value?.email || '')

  // Permissions system
  const permissions = {
    admin: ['read', 'write', 'delete', 'manage_users', 'manage_settings'],
    moderator: ['read', 'write', 'manage_content'],
    artist: ['read', 'write', 'manage_portfolio'],
    user: ['read', 'book_appointments']
  }

  // Methods
  const login = async (username, password) => {
    isLoading.value = true
    authError.value = null

    try {
      const response = await api.post('/auth/login', {
        username,
        password
      })

      if (response.data.success) {
        const { user: userData, token } = response.data

        await setAuthData(userData, token)
        
        return { 
          success: true, 
          user: userData,
          message: 'Вход выполнен успешно'
        }
      } else {
        authError.value = response.data.message || 'Неверные учетные данные'
        return { 
          success: false, 
          error: authError.value 
        }
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error)
      authError.value = errorMessage
      
      return { 
        success: false, 
        error: errorMessage 
      }
    } finally {
      isLoading.value = false
    }
  }

  const setAuthData = (userData, token) => {
    isAuthenticated.value = true
    user.value = userData

    // Сохраняем в localStorage
    localStorage.setItem(AUTH_TOKEN_KEY, token)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
      isAuthenticated: true,
      user: userData,
      timestamp: Date.now()
    }))

    // Устанавливаем заголовок авторизации для всех запросов
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  }

  const logout = (isManualLogout = true) => {
    // Если выход не ручной (например, истекла сессия), не пытаемся делать запрос
    if (isManualLogout) {
      api.post('/auth/logout').catch((error) => {
        console.warn('Ошибка при выходе на сервере:', error)
      })
    }

    // Сбрасываем состояние
    isAuthenticated.value = false
    user.value = null
    authError.value = null

    // Очищаем хранилище
    localStorage.removeItem(AUTH_TOKEN_KEY)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    delete api.defaults.headers.common['Authorization']
  }

  const checkAuth = async () => {
    console.log('auth checkAuth')
    const authData = localStorage.getItem(AUTH_STORAGE_KEY)
    const token = localStorage.getItem(AUTH_TOKEN_KEY)

    if (!authData || !token) {
      logout(false)
      return false
    }

    console.log('auth authData')

    try {
      const parsedData = JSON.parse(authData)
      const { isAuthenticated: auth, user: userData, timestamp } = parsedData

      // Проверяем валидность сессии
      const isSessionValid = timestamp && (Date.now() - timestamp) < SESSION_TIMEOUT

      if (!isSessionValid || !auth || !userData || !token) {
        logout(false)
        return false
      }

      console.log(token)

      // Проверяем токен на сервере
      const response = await api.get('/auth/verify', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.data.valid) {
        // Обновляем timestamp сессии
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
          isAuthenticated: true,
          user: userData,
          timestamp: Date.now()
        }))

        isAuthenticated.value = true
        user.value = userData
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        
        return true
      } else {
        logout(false)
        return false
      }
    } catch (error) {
      console.error('Ошибка при проверке аутентификации:', error)
      logout(false)
      return false
    }
  }

  const refreshAuth = async () => {
    try {
      const response = await api.post('/auth/refresh')
      if (response.data.success) {
        const { user: userData, token } = response.data
        setAuthData(userData, token)
        return true
      }
    } catch (error) {
      console.error('Ошибка обновления токена:', error)
      logout(false)
      return false
    }
  }

  const initAuth = () => {
    const authData = localStorage.getItem(AUTH_STORAGE_KEY)
    const token = localStorage.getItem(AUTH_TOKEN_KEY)

    if (authData && token) {
      try {
        const parsedData = JSON.parse(authData)
        const { isAuthenticated: auth, user: userData, timestamp } = parsedData

        const isSessionValid = timestamp && (Date.now() - timestamp) < SESSION_TIMEOUT

        if (isSessionValid && auth && userData) {
          isAuthenticated.value = true
          user.value = userData
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
          logout(false)
        }
      } catch (error) {
        console.error('Ошибка инициализации аутентификации:', error)
        logout(false)
      }
    }
  }

  // Permission methods
  const hasPermission = (requiredPermission) => {
    if (!user.value) return false

    // Админы имеют все права
    if (isAdmin.value) return true

    // Проверяем права по роли
    const userPermissions = permissions[userRole.value] || []
    return userPermissions.includes(requiredPermission)
  }

  const hasAnyPermission = (requiredPermissions) => {
    return requiredPermissions.some(permission => hasPermission(permission))
  }

  const hasAllPermissions = (requiredPermissions) => {
    return requiredPermissions.every(permission => hasPermission(permission))
  }

  const hasRole = (requiredRole) => {
    return userRole.value === requiredRole
  }

  const hasAnyRole = (requiredRoles) => {
    return requiredRoles.includes(userRole.value)
  }

  // Utility methods
  const getErrorMessage = (error) => {
    if (error.response?.status === 401) {
      return 'Неверные учетные данные'
    } else if (error.response?.status === 403) {
      return 'Доступ запрещен'
    } else if (error.response?.status >= 500) {
      return 'Ошибка сервера. Попробуйте позже'
    } else if (error.code === 'NETWORK_ERROR') {
      return 'Ошибка сети. Проверьте подключение'
    }
    
    return error.response?.data?.message || error.message || 'Произошла ошибка'
  }

  const clearError = () => {
    authError.value = null
  }

  const updateUserProfile = (profileData) => {
    if (user.value) {
      user.value = { ...user.value, ...profileData }
      
      // Обновляем в localStorage
      const authData = localStorage.getItem(AUTH_STORAGE_KEY)
      if (authData) {
        const parsedData = JSON.parse(authData)
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
          ...parsedData,
          user: { ...parsedData.user, ...profileData }
        }))
      }
    }
  }

  return {
    // State
    isAuthenticated,
    user: currentUser,
    isLoading,
    authError,
    
    // Computed
    userRole,
    userName,
    userId,
    isAdmin,
    userEmail,
    
    // Methods
    login,
    logout,
    checkAuth,
    refreshAuth,
    initAuth,
    clearError,
    updateUserProfile,
    
    // Permission methods
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    hasAnyRole
  }
})