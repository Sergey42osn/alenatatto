<template>
  <div class="admin-profile-my-booking">
    <div class="header">
      <h1>Управление записями</h1>
      <button @click="loadBookingData" class="refresh-btn" :disabled="loading">
        {{ loading ? 'Загрузка...' : 'Обновить' }}
      </button>
    </div>

    <!-- Статистика с кликабельными карточками -->
    <div class="stats">
      <div class="stat-card" @click="goToAllBookings" :class="{ active: statusFilter === 'all' }">
        <div class="stat-icon">📊</div>
        <h3>Всего записей</h3>
        <p class="count">{{ bookings.length }}</p>
        <span class="stat-link">Посмотреть все →</span>
      </div>
      
      <div class="stat-card" @click="setFilter('pending')" :class="{ active: statusFilter === 'pending' }">
        <div class="stat-icon">⏳</div>
        <h3>Ожидают</h3>
        <p class="count pending">{{ pendingBookings.length }}</p>
        <span class="stat-link">Показать →</span>
      </div>
      
      <div class="stat-card" @click="setFilter('confirmed')" :class="{ active: statusFilter === 'confirmed' }">
        <div class="stat-icon">✅</div>
        <h3>Подтвержденные</h3>
        <p class="count confirmed">{{ confirmedBookings.length }}</p>
        <span class="stat-link">Показать →</span>
      </div>
      
      <div class="stat-card" @click="setFilter('completed')" :class="{ active: statusFilter === 'completed' }">
        <div class="stat-icon">🏁</div>
        <h3>Завершенные</h3>
        <p class="count completed">{{ completedBookings.length }}</p>
        <span class="stat-link">Показать →</span>
      </div>
    </div>

    <!-- Быстрые действия -->
    <div class="quick-actions" v-if="!loading && !error">
      <button @click="exportBookings" class="action-btn export-btn">
        📥 Экспорт в CSV
      </button>
      <button @click="showTodayBookings" class="action-btn today-btn">
        📅 Сегодня ({{ todayBookingsCount }})
      </button>
      <button @click="showTomorrowBookings" class="action-btn tomorrow-btn">
        📆 Завтра ({{ tomorrowBookingsCount }})
      </button>
    </div>

    <!-- Состояние загрузки -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Загрузка записей...</p>
    </div>

    <!-- Сообщение об ошибке -->
    <div v-else-if="error" class="error-state">
      <p>Ошибка: {{ error }}</p>
      <button @click="loadBookingData" class="retry-btn">Попробовать снова</button>
    </div>

    <!-- Список записей -->
    <div v-else class="bookings-content">
      <div class="filters-section">
        <div class="filters">
          <select v-model="statusFilter" class="filter-select">
            <option value="all">Все статусы</option>
            <option value="pending">Ожидание</option>
            <option value="confirmed">Подтвержденные</option>
            <option value="completed">Завершенные</option>
            <option value="cancelled">Отмененные</option>
          </select>

          <select v-model="dateFilter" class="filter-select">
            <option value="all">Все даты</option>
            <option value="today">Сегодня</option>
            <option value="tomorrow">Завтра</option>
            <option value="week">Эта неделя</option>
            <option value="future">Будущие</option>
            <option value="past">Прошедшие</option>
          </select>

          <div class="search-box">
            <input v-model="searchQuery" type="text" placeholder="Поиск по имени или телефону..." class="search-input">
            <span class="search-icon">🔍</span>
          </div>
        </div>

        <div class="results-info">
          Найдено записей: <strong>{{ filteredBookings.length }}</strong>
          <span v-if="statusFilter !== 'all'" class="filter-hint">
            (фильтр: {{ getStatusText(statusFilter) }})
          </span>
        </div>
      </div>

      <div v-if="filteredBookings.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <p>Записей не найдено</p>
        <button @click="clearFilters" class="clear-filters-btn">Сбросить фильтры</button>
      </div>

      <div v-else class="bookings-list">
        <div v-for="booking in filteredBookings" :key="booking.id" 
             class="booking-card" :class="[booking.status, { urgent: isUrgent(booking) }]">
          <div class="booking-header">
            <div class="booking-title">
              <h3>Запись #{{ booking.id }}</h3>
              <span class="client-name">{{ booking.client_name }}</span>
              <span v-if="isToday(booking.booking_date)" class="today-badge">Сегодня</span>
              <span v-if="isTomorrow(booking.booking_date)" class="tomorrow-badge">Завтра</span>
            </div>
            <div class="header-right">
              <span class="status-badge" :class="booking.status">
                {{ getStatusText(booking.status) }}
              </span>
              <span class="booking-date">{{ formatDisplayDate(booking.booking_date) }}</span>
            </div>
          </div>

          <div class="booking-info">
            <div class="info-grid">
              <div class="info-item">
                <span class="label">📞 Телефон:</span>
                <span class="value">{{ formatPhone(booking.phone) }}</span>
              </div>
              <div v-if="booking.email" class="info-item">
                <span class="label">📧 Email:</span>
                <span class="value">{{ booking.email }}</span>
              </div>
              <div class="info-item">
                <span class="label">🕒 Время:</span>
                <span class="value">{{ booking.formatted_time }}</span>
              </div>
              <div class="info-item">
                <span class="label">🔧 Услуга:</span>
                <span class="value service-name">{{ booking.service?.name || 'Не указана' }}</span>
              </div>
              <div v-if="booking.notes" class="info-item full-width">
                <span class="label">📝 Заметки:</span>
                <span class="value notes">{{ booking.notes }}</span>
              </div>
              <div class="info-item">
                <span class="label">📅 Создана:</span>
                <span class="value">{{ formatDateTime(booking.created_at) }}</span>
              </div>
            </div>
          </div>

          <div class="booking-actions">
            <button v-if="booking.status === 'pending'" 
                    @click="confirmBooking(booking.id)" 
                    class="btn btn-confirm"
                    :disabled="actionLoading">
              ✅ Подтвердить
            </button>

            <button v-if="booking.status === 'confirmed'" 
                    @click="completeBooking(booking.id)" 
                    class="btn btn-complete"
                    :disabled="actionLoading">
              🏁 Завершить
            </button>

            <button v-if="booking.status !== 'completed' && booking.status !== 'cancelled'"
                    @click="cancelBooking(booking.id)" 
                    class="btn btn-cancel"
                    :disabled="actionLoading">
              ❌ Отменить
            </button>

            <button @click="viewBookingDetails(booking.id)" class="btn btn-details">
              👁️ Подробнее
            </button>

            <button @click="copyBookingInfo(booking)" class="btn btn-copy" title="Скопировать информацию">
              📋
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useBookingStore } from '@/stores/booking'

export default {
  name: 'AdminProfileMyBooking',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    const bookingStore = useBookingStore()

    const loading = ref(false)
    const actionLoading = ref(false)
    const error = ref(null)
    const statusFilter = ref('all')
    const dateFilter = ref('all')
    const searchQuery = ref('')

    // Загрузка данных записей
    const loadBookingData = async () => {
      loading.value = true
      error.value = null

      try {
        await bookingStore.fetchAdminBookings()
      } catch (err) {
        console.error('Ошибка загрузки записей:', err)
        error.value = err.message || 'Не удалось загрузить записи'
      } finally {
        loading.value = false
      }
    }

    // Навигация по карточкам статистики
    const setFilter = (filter) => {
      statusFilter.value = filter
      // Прокрутка к списку записей
      setTimeout(() => {
        const element = document.querySelector('.bookings-content')
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      }, 100)
    }

    const goToAllBookings = () => {
      statusFilter.value = 'all'
      searchQuery.value = ''
      dateFilter.value = 'all'
    }

    const showTodayBookings = () => {
      dateFilter.value = 'today'
      statusFilter.value = 'all'
    }

    const showTomorrowBookings = () => {
      dateFilter.value = 'tomorrow'
      statusFilter.value = 'all'
    }

    const clearFilters = () => {
      statusFilter.value = 'all'
      dateFilter.value = 'all'
      searchQuery.value = ''
    }

    const exportBookings = () => {
      // Логика экспорта
      const csvContent = generateCSV()
      downloadCSV(csvContent, 'bookings.csv')
    }

    const generateCSV = () => {
      const headers = ['ID', 'Имя', 'Телефон', 'Email', 'Дата', 'Время', 'Услуга', 'Статус', 'Заметки']
      const rows = filteredBookings.value.map(booking => [
        booking.id,
        booking.client_name,
        booking.phone,
        booking.email || '',
        booking.booking_date,
        booking.booking_time,
        booking.service?.name || '',
        getStatusText(booking.status),
        booking.notes || ''
      ])
      
      return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n')
    }

    const downloadCSV = (content, filename) => {
      const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = filename
      link.click()
    }

    const copyBookingInfo = async (booking) => {
      const text = `Запись #${booking.id}
Клиент: ${booking.client_name}
Телефон: ${booking.phone}
Дата: ${booking.formatted_date}
Время: ${booking.formatted_time}
Услуга: ${booking.service?.name || 'Не указана'}
Статус: ${getStatusText(booking.status)}`
      
      try {
        await navigator.clipboard.writeText(text)
        // Можно добавить toast-уведомление
        alert('Информация скопирована в буфер обмена')
      } catch (err) {
        console.error('Ошибка копирования:', err)
      }
    }

    // Действия с записями
    const confirmBooking = async (bookingId) => {
      await updateBookingStatus(bookingId, 'confirmed', 'подтвердить')
    }

    const completeBooking = async (bookingId) => {
      await updateBookingStatus(bookingId, 'completed', 'завершить')
    }

    const cancelBooking = async (bookingId) => {
      if (!confirm('Вы уверены, что хотите отменить эту запись?')) return
      await updateBookingStatus(bookingId, 'cancelled', 'отменить')
    }

    const updateBookingStatus = async (bookingId, status, actionName) => {
      actionLoading.value = true
      try {
        await bookingStore.updateBookingStatus(bookingId, status)
        // Можно добавить уведомление об успехе
        console.log(`Запись успешно ${actionName}а`)
      } catch (err) {
        console.error(`Ошибка ${actionName} записи:`, err)
        error.value = `Не удалось ${actionName} запись`
      } finally {
        actionLoading.value = false
      }
    }

    const viewBookingDetails = (bookingId) => {
      router.push(`/admin/bookings/${bookingId}`)
    }

    // Вычисляемые свойства
    const bookings = computed(() => {
      return bookingStore.bookings || []
    })

    const todayBookingsCount = computed(() => {
      const today = new Date().toISOString().split('T')[0]
      return bookings.value.filter(booking => booking.booking_date === today).length
    })

    const tomorrowBookingsCount = computed(() => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const tomorrowStr = tomorrow.toISOString().split('T')[0]
      return bookings.value.filter(booking => booking.booking_date === tomorrowStr).length
    })

    const filteredBookings = computed(() => {
      let filtered = bookings.value

      // Фильтр по статусу
      if (statusFilter.value !== 'all') {
        filtered = filtered.filter(booking => booking.status === statusFilter.value)
      }

      // Фильтр по дате
      const today = new Date().toISOString().split('T')[0]
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const tomorrowStr = tomorrow.toISOString().split('T')[0]

      switch (dateFilter.value) {
        case 'today':
          filtered = filtered.filter(booking => booking.booking_date === today)
          break
        case 'tomorrow':
          filtered = filtered.filter(booking => booking.booking_date === tomorrowStr)
          break
        case 'week':
          const weekStart = new Date()
          const weekEnd = new Date()
          weekEnd.setDate(weekEnd.getDate() + 7)
          filtered = filtered.filter(booking => {
            const bookingDate = new Date(booking.booking_date)
            return bookingDate >= weekStart && bookingDate <= weekEnd
          })
          break
        case 'future':
          filtered = filtered.filter(booking => new Date(booking.booking_date) >= new Date())
          break
        case 'past':
          filtered = filtered.filter(booking => new Date(booking.booking_date) < new Date())
          break
      }

      // Поиск по имени и телефону
      if (searchQuery.value.trim()) {
        const query = searchQuery.value.toLowerCase().trim()
        filtered = filtered.filter(booking =>
          booking.client_name.toLowerCase().includes(query) ||
          booking.phone.includes(query)
        )
      }

      // Сортировка по дате и времени
      return filtered.sort((a, b) => {
        const dateCompare = new Date(a.booking_date) - new Date(b.booking_date)
        if (dateCompare !== 0) return dateCompare
        return a.booking_time.localeCompare(b.booking_time)
      })
    })

    const pendingBookings = computed(() =>
      bookings.value.filter(booking => booking.status === 'pending')
    )

    const confirmedBookings = computed(() =>
      bookings.value.filter(booking => booking.status === 'confirmed')
    )

    const completedBookings = computed(() =>
      bookings.value.filter(booking => booking.status === 'completed')
    )

    // Вспомогательные функции
    const getStatusText = (status) => {
      const statusMap = {
        'pending': 'Ожидание',
        'confirmed': 'Подтверждено',
        'completed': 'Завершено',
        'cancelled': 'Отменено',
        'all': 'Все'
      }
      return statusMap[status] || status
    }

    const formatDateTime = (dateString) => {
      return new Date(dateString).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const formatDisplayDate = (dateString) => {
      const today = new Date().toISOString().split('T')[0]
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const tomorrowStr = tomorrow.toISOString().split('T')[0]

      if (dateString === today) return 'Сегодня'
      if (dateString === tomorrowStr) return 'Завтра'
      
      return new Date(dateString).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit'
      })
    }

    const formatPhone = (phone) => {
      // Простое форматирование телефона
      return phone.replace(/(\d{1})(\d{3})(\d{3})(\d{2})(\d{2})/, '+$1 ($2) $3-$4-$5')
    }

    const isToday = (dateString) => {
      return dateString === new Date().toISOString().split('T')[0]
    }

    const isTomorrow = (dateString) => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      return dateString === tomorrow.toISOString().split('T')[0]
    }

    const isUrgent = (booking) => {
      // Помечаем как срочные сегодняшние записи со статусом "ожидание"
      return booking.status === 'pending' && isToday(booking.booking_date)
    }

    onMounted(async () => {
      // Исправленная логика авторизации
      try {
        const isAuthenticated = await authStore.checkAuth()
        
        if (!isAuthenticated) {
          router.push('/admin/login')
          return
        }
        
        // Проверяем права администратора
        if (!authStore.isAdmin && !authStore.hasAnyRole(['admin'])) {
          await authStore.logout()
          router.push('/admin/login')
          return
        }
        
        await loadBookingData()
        
      } catch (error) {
        console.error('Auth check failed:', error)
        router.push('/admin/login')
      }
    })

    return {
      loading,
      actionLoading,
      error,
      statusFilter,
      dateFilter,
      searchQuery,
      bookings,
      filteredBookings,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      todayBookingsCount,
      tomorrowBookingsCount,
      loadBookingData,
      setFilter,
      goToAllBookings,
      showTodayBookings,
      showTomorrowBookings,
      clearFilters,
      exportBookings,
      copyBookingInfo,
      confirmBooking,
      completeBooking,
      cancelBooking,
      viewBookingDetails,
      getStatusText,
      formatDateTime,
      formatDisplayDate,
      formatPhone,
      isToday,
      isTomorrow,
      isUrgent
    }
  }
}
</script>

<style scoped>
.admin-profile-my-booking {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.header h1 {
  margin: 0;
  color: #333;
  font-size: 28px;
}

.refresh-btn {
  padding: 10px 20px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s ease;
}

.refresh-btn:hover:not(:disabled) {
  background: #0056b3;
}

.refresh-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* Стили для карточек статистики */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  position: relative;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.15);
  border-color: #007bff;
}

.stat-card.active {
  border-color: #007bff;
  background: #f8f9ff;
}

.stat-icon {
  font-size: 32px;
  margin-bottom: 10px;
  opacity: 0.8;
}

.stat-card h3 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #666;
  font-weight: normal;
}

.count {
  font-size: 32px;
  font-weight: bold;
  margin: 10px 0;
  transition: color 0.3s ease;
}

.count.pending {
  color: #ff9800;
}

.count.confirmed {
  color: #4caf50;
}

.count.completed {
  color: #2196f3;
}

.stat-link {
  color: #007bff;
  font-size: 12px;
  font-weight: 500;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.3s ease;
}

.stat-card:hover .stat-link {
  opacity: 1;
  transform: translateY(0);
}

/* Быстрые действия */
.quick-actions {
  display: flex;
  gap: 15px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.action-btn {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.export-btn {
  background: #28a745;
  color: white;
}

.today-btn {
  background: #ffc107;
  color: #212529;
}

.tomorrow-btn {
  background: #17a2b8;
  color: white;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

/* Остальные стили остаются практически без изменений, но добавлю несколько улучшений */

.loading-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 8px;
  margin: 20px 0;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.filters-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.filters {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
  align-items: center;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 250px;
}

.search-input {
  padding: 10px 40px 10px 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 14px;
  width: 100%;
}

.search-icon {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  opacity: 0.5;
}

.results-info {
  color: #666;
  font-size: 14px;
}

.filter-hint {
  color: #007bff;
  margin-left: 10px;
}

/* Улучшенные стили для карточек записей */
.booking-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #ddd;
  margin-bottom: 16px;
  transition: all 0.3s ease;
}

.booking-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-1px);
}

.booking-card.urgent {
  animation: pulse 2s infinite;
  border-left-color: #ff4444;
}

@keyframes pulse {
  0% { box-shadow: 0 2px 8px rgba(255, 68, 68, 0.1); }
  50% { box-shadow: 0 2px 12px rgba(255, 68, 68, 0.3); }
  100% { box-shadow: 0 2px 8px rgba(255, 68, 68, 0.1); }
}

.booking-card.pending {
  border-left-color: #ff9800;
}

.booking-card.confirmed {
  border-left-color: #4caf50;
}

.booking-card.completed {
  border-left-color: #2196f3;
}

.booking-card.cancelled {
  border-left-color: #9e9e9e;
}

.booking-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 10px;
}

.booking-title h3 {
  margin: 0 0 4px 0;
  color: #333;
  font-size: 18px;
}

.client-name {
  color: #666;
  font-size: 14px;
  margin-right: 10px;
}

.today-badge, .tomorrow-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: bold;
  color: white;
}

.today-badge {
  background: #ff4444;
}

.tomorrow-badge {
  background: #ff9800;
}

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}

.booking-date {
  color: #666;
  font-size: 12px;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  color: white;
}

.status-badge.pending {
  background: #ff9800;
}

.status-badge.confirmed {
  background: #4caf50;
}

.status-badge.completed {
  background: #2196f3;
}

.status-badge.cancelled {
  background: #9e9e9e;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-item.full-width {
  grid-column: 1 / -1;
}

.label {
  font-weight: bold;
  color: #333;
  min-width: 80px;
  font-size: 13px;
}

.value {
  color: #666;
  font-size: 13px;
}

.value.notes {
  font-style: italic;
  background: #f5f5f5;
  padding: 8px;
  border-radius: 4px;
  line-height: 1.4;
}

.service-name {
  font-weight: 500;
  color: #007bff;
}

.booking-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-confirm {
  background: #4caf50;
  color: white;
}

.btn-complete {
  background: #2196f3;
  color: white;
}

.btn-cancel {
  background: #f44336;
  color: white;
}

.btn-details {
  background: #607d8b;
  color: white;
}

.btn-copy {
  background: #6c757d;
  color: white;
  padding: 8px 12px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 8px;
  margin: 20px 0;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.clear-filters-btn {
  margin-top: 15px;
  padding: 10px 20px;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

@media (max-width: 768px) {
  .admin-profile-my-booking {
    padding: 10px;
  }

  .header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }

  .stats {
    grid-template-columns: 1fr 1fr;
    gap: 15px;
  }

  .quick-actions {
    flex-direction: column;
  }

  .filters {
    flex-direction: column;
    align-items: stretch;
  }

  .search-box {
    min-width: auto;
  }

  .booking-header {
    flex-direction: column;
    gap: 10px;
  }

  .header-right {
    align-items: flex-start;
  }

  .booking-actions {
    flex-direction: column;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .stats {
    grid-template-columns: 1fr;
  }
  
  .stat-card {
    padding: 15px;
  }
  
  .count {
    font-size: 28px;
  }
}
</style>