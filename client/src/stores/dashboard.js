// client/src/stores/dashboard.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/services/api'

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref({
    applications: 0,
    services: 0,
    works: 0,
    bookings: 0 // Добавляем записи в статистику
  })
  
  const recentApplications = ref([])
  const recentWorks = ref([])
  const recentBookings = ref([]) // Добавляем для записей
  const loading = ref(false)
  const error = ref(null)
  const lastFetchTime = ref(null)
  const notFound = ref(false)

  // Computed свойства
  const hasData = computed(() => recentApplications.value.length > 0 || recentWorks.value.length > 0 || recentBookings.value.length > 0)
  const isLoading = computed(() => loading.value)
  const hasError = computed(() => error.value !== null)
  const isNotFound = computed(() => notFound.value)
  const isDataStale = computed(() => {
    if (!lastFetchTime.value) return true
    return Date.now() - lastFetchTime.value > 5 * 60 * 1000
  })

  // Computed для фильтрации записей
  const todayBookings = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    const now = new Date()
    const currentTime = now.getHours() * 60 + now.getMinutes()
    
    return recentBookings.value.filter(booking => {
      if (booking.booking_date !== today) return false
      
      const bookingTime = booking.booking_time.split(':').map(Number)
      const bookingMinutes = bookingTime[0] * 60 + bookingTime[1]
      
      return bookingMinutes >= currentTime - 60
    }).sort((a, b) => {
      const timeA = a.booking_time.split(':').map(Number)
      const timeB = b.booking_time.split(':').map(Number)
      return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1])
    })
  })

  const upcomingBookings = computed(() => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowStr = tomorrow.toISOString().split('T')[0]
    
    return recentBookings.value.filter(booking => {
      return booking.booking_date === tomorrowStr
    }).sort((a, b) => {
      const timeA = a.booking_time.split(':').map(Number)
      const timeB = b.booking_time.split(':').map(Number)
      return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1])
    }).slice(0, 5)
  })

  const todayBookingsCount = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return recentBookings.value.filter(booking => booking.booking_date === today).length
  })

  const fetchDashboardData = async (forceRefresh = false) => {
    // Сбрасываем флаги перед запросом
    notFound.value = false
    error.value = null
    
    // Не загружаем повторно, если данные свежие
    if (!forceRefresh && !isDataStale.value && hasData.value) {
      return { 
        stats: stats.value, 
        recentApplications: recentApplications.value,
        recentWorks: recentWorks.value,
        recentBookings: recentBookings.value
      }
    }

    loading.value = true
    
    try {
      const response = await api.get('/dashboard')
      const data = response.data
      
      // Обновляем данные в store
      stats.value = data.stats || {}
      recentApplications.value = data.recentApplications || []
      recentWorks.value = data.recentWorks || []
      recentBookings.value = data.recentBookings || []
      
      lastFetchTime.value = Date.now()
      
      return data
    } catch (err) {
      handleApiError(err)
      
      if (err.response?.status === 404) {
        notFound.value = true
      }
      
      throw err
    } finally {
      loading.value = false
    }
  }

  // Отдельные методы для получения конкретных данных
  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/stats')
      stats.value = response.data
      return response.data
    } catch (err) {
      handleApiError(err)
      throw err
    }
  }

  const fetchRecentApplications = async (limit = 10) => {
    try {
      const response = await api.get('/dashboard/applications/recent', {
        params: { limit }
      })
      recentApplications.value = response.data
      return response.data
    } catch (err) {
      handleApiError(err)
      throw err
    }
  }

  const fetchRecentWorks = async (limit = 5) => {
    try {
      const response = await api.get('/dashboard/works/recent', {
        params: { limit }
      })
      recentWorks.value = response.data
      return response.data
    } catch (err) {
      handleApiError(err)
      throw err
    }
  }

  // Методы для работы с записями
  const fetchRecentBookings = async (limit = 10) => {
    try {
      const response = await api.get('/dashboard/bookings/recent', {
        params: { limit }
      })
      recentBookings.value = response.data
      return response.data
    } catch (err) {
      handleApiError(err)
      throw err
    }
  }

  const fetchBookingsByDate = async (date) => {
    try {
      const response = await api.get('/dashboard/bookings/date', {
        params: { date }
      })
      return response.data
    } catch (err) {
      handleApiError(err)
      throw err
    }
  }

  const fetchAvailableSlots = async (date, serviceId) => {
    try {
      const response = await api.get('/dashboard/bookings/slots', {
        params: { date, service_id: serviceId }
      })
      return response.data
    } catch (err) {
      handleApiError(err)
      throw err
    }
  }

  const createBooking = async (bookingData) => {
    try {
      const response = await api.post('/dashboard/bookings', bookingData)
      
      // Обновляем локальные данные
      if (response.data.booking) {
        recentBookings.value.unshift(response.data.booking)
        stats.value.bookings += 1
      }
      
      return response.data
    } catch (err) {
      handleApiError(err)
      throw err
    }
  }

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const response = await api.patch(`/dashboard/bookings/${bookingId}`, { status })
      
      // Обновляем локальные данные
      const bookingIndex = recentBookings.value.findIndex(b => b.id === bookingId)
      if (bookingIndex !== -1) {
        recentBookings.value[bookingIndex].status = status
      }
      
      return response.data
    } catch (err) {
      handleApiError(err)
      throw err
    }
  }

  const confirmBooking = async (bookingId) => {
    return await updateBookingStatus(bookingId, 'confirmed')
  }

  const cancelBooking = async (bookingId) => {
    return await updateBookingStatus(bookingId, 'cancelled')
  }

  // Вспомогательная функция для обработки ошибок API
  const handleApiError = (err) => {
    if (err.response) {
      const status = err.response.status
      const message = err.response.data?.message || err.response.data?.error
      
      switch (status) {
        case 401:
          error.value = message || 'Ошибка авторизации'
          break
        case 403:
          error.value = message || 'Доступ запрещен'
          break
        case 404:
          error.value = message || 'Маршрут не найден. Проверьте endpoint.'
          notFound.value = true
          break
        case 500:
          error.value = message || 'Внутренняя ошибка сервера'
          break
        default:
          error.value = message || `Ошибка сервера: ${status}`
      }
      
      console.error('API Error:', status, message, err.response.data)
    } else if (err.request) {
      error.value = 'Ошибка сети. Проверьте подключение к интернету.'
      console.error('Network Error:', err.request)
    } else {
      error.value = err.message || 'Неизвестная ошибка'
      console.error('Request Error:', err.message)
    }
  }

  const clearError = () => {
    error.value = null
    notFound.value = false
  }

  const reset = () => {
    stats.value = { applications: 0, services: 0, works: 0, bookings: 0 }
    recentApplications.value = []
    recentWorks.value = []
    recentBookings.value = []
    error.value = null
    loading.value = false
    lastFetchTime.value = null
    notFound.value = false
  }

  return {
    // State
    stats,
    recentApplications,
    recentWorks,
    recentBookings,
    loading,
    error,
    notFound,
    
    // Computed
    hasData,
    isLoading,
    hasError,
    isNotFound,
    isDataStale,
    todayBookings,
    upcomingBookings,
    todayBookingsCount,
    
    // Actions
    fetchDashboardData,
    fetchStats,
    fetchRecentApplications,
    fetchRecentWorks,
    fetchRecentBookings,
    fetchBookingsByDate,
    fetchAvailableSlots,
    createBooking,
    updateBookingStatus,
    confirmBooking,
    cancelBooking,
    clearError,
    reset
  }
})