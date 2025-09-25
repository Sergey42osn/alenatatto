//stores/auth.js

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const isAuthenticated = ref(false)
  const user = ref(null)
  const isLoading = ref(false)
  const authError = ref(null)

  const SESSION_TIMEOUT = 24 * 60 * 60 * 1000
  const AUTH_STORAGE_KEY = 'tattoo_auth'
  const AUTH_TOKEN_KEY = 'tattoo_token'

  const currentUser = computed(() => user.value)
  const userRole = computed(() => user.value?.role || '')
  const userName = computed(() => user.value?.name || '')
  const userId = computed(() => user.value?.id || '')

  const login = async (username, password) => {
    isLoading.value = true
    authError.value = null

    try {
      const response = await api.post('/auth/login', {
        username,
        password
      })

      console.log(response);

      if (response.data.success) {
        const { user: userData, token } = response.data

        isAuthenticated.value = true
        user.value = userData

        localStorage.setItem(AUTH_TOKEN_KEY, token)
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
          isAuthenticated: true,
          user: userData,
          timestamp: Date.now()
        }))

        api.defaults.headers.common['Authorization'] = `Bearer ${token}`

        return { success: true, user: userData }
      } else {
        authError.value = response.data.message || 'Неверные учетные данные'
        return { success: false, error: authError.value }
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message ||
        error.message ||
        'Ошибка при входе в систему'

      authError.value = errorMessage
      return { success: false, error: errorMessage }
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    // Убедитесь, что эта функция вызывается только при явном выходе пользователя
    // а не при ошибках авторизации
    api.post('/auth/logout').catch(() => { })

    isAuthenticated.value = false
    user.value = null
    authError.value = null

    localStorage.removeItem(AUTH_TOKEN_KEY)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    delete api.defaults.headers.common['Authorization']
  }

  const checkAuth = async () => {
    try {
      const authData = localStorage.getItem(AUTH_STORAGE_KEY)
      const token = localStorage.getItem(AUTH_TOKEN_KEY)

      if (!authData || !token) {
        logout()
        return false
      }

      const parsedData = JSON.parse(authData)
      const { isAuthenticated: auth, user: userData, timestamp } = parsedData

      const isSessionValid = timestamp && (Date.now() - timestamp) < SESSION_TIMEOUT

      if (isSessionValid && auth && userData && token) {
        try {
          const response = await api.get('/auth/verify', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })

          if (response.data.valid) {
            isAuthenticated.value = true
            user.value = userData
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`
            return true
          } else {
            logout()
            return false
          }
        } catch (error) {
          console.error('Ошибка верификации токена:', error)
          logout()
          return false
        }
      } else {
        logout()
        return false
      }
    } catch (error) {
      console.error('Ошибка при проверке аутентификации:', error)
      logout()
      return false
    }
  }

  // Инициализация состояния аутентификации при создании хранилища
  const initAuth = () => {
    const authData = localStorage.getItem(AUTH_STORAGE_KEY)
    const token = localStorage.getItem(AUTH_TOKEN_KEY)

    console.log(authData)

    console.log(token)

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
          logout()
        }
      } catch (error) {
        console.error('Ошибка инициализации аутентификации:', error)
        logout()
      }
    }
  }

  const permissions = {
    admin: ['read', 'write', 'delete', 'manage_users'],
    moderator: ['read', 'write'],
    user: ['read']
  }

  const hasAccess = (requiredPermission) => {

    if (!user.value) return false

    // Админы имеют все права
    if (user.value.is_admin) return true

    // Для остальных проверяем роль
    if (!user.value.role) return false

    const userPermissions = permissions[user.value.role] || []
    return userPermissions.includes(requiredPermission)
  }

  const hasRole = (requiredRole) => {
    return user.value?.role === requiredRole
  }

  return {
    isAuthenticated,
    user: currentUser,
    isLoading,
    authError,
    userRole,
    userName,
    userId,
    login,
    logout,
    checkAuth,
    initAuth,
    hasAccess,
    hasRole
  }
})