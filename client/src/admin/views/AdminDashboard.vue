<template>
  <div class="admin-dashboard">

    <!-- Загрузка -->
    <div v-if="dashboardStore.loading" class="loading">
      <div class="spinner"></div>
      <p>Загрузка данных...</p>
    </div>

    <!-- Основной контент -->
    <div v-else>
      <!-- Статистика -->
      <div class="stats-grid">
        <!--<div class="stat-card">
          <h3>Заявки</h3>
          <p class="stat-number">{{ dashboardStore.stats.applications }}</p>
          <span class="stat-label">активных</span>
        </div>-->
        <!-- Карточка услуг -->
        <div class="stat-card" @click="goToServices">
          <div class="stat-icon">🔧</div>
          <h3>Услуги</h3>
          <p class="stat-number">{{ dashboardStore.stats.services }}</p>
          <span class="stat-label">доступно</span>
          <div class="stat-link">Перейти →</div>
        </div>

        <!-- Карточка работ -->
        <div class="stat-card" @click="goToWorks">
          <div class="stat-icon">📁</div>
          <h3>Работы</h3>
          <p class="stat-number">{{ dashboardStore.stats.works }}</p>
          <span class="stat-label">выполнено</span>
          <div class="stat-link">Перейти →</div>
        </div>

        <!-- Карточка записей -->
        <div class="stat-card" @click="goToBookings">
          <div class="stat-icon">📅</div>
          <h3>Записи</h3>
          <p class="stat-number">{{ dashboardStore.stats.bookings }}</p>
          <span class="stat-label">всего</span>
          <div class="stat-link">Перейти →</div>
        </div>

        <!-- Карточка записей на сегодня -->
        <div class="stat-card" @click="goToTodayBookings">
          <div class="stat-icon">⭐</div>
          <h3>Сегодня</h3>
          <p class="stat-number">{{ todayBookingsCount }}</p>
          <span class="stat-label">записей</span>
          <div class="stat-link">Перейти →</div>
        </div>
      </div>

      <!-- Записи на сегодня -->
      <div class="today-bookings">
        <div class="activity-header">
          <h2>Записи на сегодня</h2>
          <span class="today-date">{{ formatCurrentDate() }}</span>
          <button @click="refreshData" class="refresh-btn" :disabled="dashboardStore.loading">
            {{ dashboardStore.loading ? 'Обновление...' : 'Обновить' }}
          </button>
        </div>
        <div class="activity-list">
          <div v-if="todayBookings.length === 0" class="empty-state">
            На сегодня записей нет
          </div>
          <div v-else v-for="booking in todayBookings" :key="booking.id" class="activity-item booking-item">
            <div class="booking-time">
              <span class="time-badge">{{ formatTime(booking.booking_time) }}</span>
            </div>
            <div class="activity-info">
              <strong>{{ booking.client_name }}</strong>
              <span>{{ booking.service }}</span>
              <small v-if="booking.status" :class="`status status-${booking.status}`">
                {{ getBookingStatusText(booking.status) }}
              </small>
              <div class="contact-info">{{ booking.contact }}</div>
              <div v-if="booking.notes" class="booking-notes">{{ booking.notes }}</div>
            </div>
            <div class="booking-actions">
              <button class="btn-small btn-confirm" @click="confirmBooking(booking.id)">Подтвердить</button>
              <button class="btn-small btn-cancel" @click="cancelBooking(booking.id)">Отменить</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Ближайшие записи (после текущего времени) -->
      <div class="upcoming-bookings" v-if="upcomingBookings.length > 0">
        <div class="activity-header">
          <h2>Ближайшие записи</h2>
        </div>
        <div class="activity-list">
          <div v-for="booking in upcomingBookings" :key="booking.id" class="activity-item booking-item">
            <div class="booking-time">
              <span class="time-badge">{{ formatTime(booking.booking_time) }}</span>
              <small class="booking-date">{{ formatDate(booking.booking_date) }}</small>
            </div>
            <div class="activity-info">
              <strong>{{ booking.client_name }}</strong>
              <span>{{ booking.service }}</span>
              <small v-if="booking.status" :class="`status status-${booking.status}`">
                {{ getBookingStatusText(booking.status) }}
              </small>
              <div class="contact-info">{{ booking.contact }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Последние заявки -->
      <!--<div class="recent-activity">
        <div class="activity-header">
          <h2>Последние заявки</h2>
          <button @click="refreshData" class="refresh-btn" :disabled="dashboardStore.loading">
            {{ dashboardStore.loading ? 'Обновление...' : 'Обновить' }}
          </button>
        </div>
        <div class="activity-list">
          <div v-if="dashboardStore.recentApplications.length === 0" class="empty-state">
            Нет активных заявок
          </div>
          <div v-else v-for="application in dashboardStore.recentApplications" :key="application.id" class="activity-item">
            <div class="activity-info">
              <strong>{{ application.name }}</strong>
              <span>{{ application.service }}</span>
              <small v-if="application.status" :class="`status status-${application.status}`">
                {{ getStatusText(application.status) }}
              </small>
              <div class="contact-info">{{ application.contact }}</div>
            </div>
            <div class="activity-date">{{ formatDate(application.date) }}</div>
          </div>
        </div>
      </div>-->

      <!-- Последние работы -->
      <div class="recent-works">
        <div class="works-header">
          <h2>Последние работы</h2>
        </div>
        <div class="works-grid">
          <div v-if="dashboardStore.recentWorks.length === 0" class="empty-state">
            Нет выполненных работ
          </div>
          <div v-else v-for="work in dashboardStore.recentWorks" :key="work.id" class="work-card">
            <div v-if="work.image" class="work-image">
              <img :src="work.image" :alt="work.title" />
            </div>
            <div class="work-info">
              <h4>{{ work.title }}</h4>
              <p class="work-description">{{ work.description }}</p>
              <span class="work-date">{{ formatDate(work.completedAt) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useDashboardStore } from '@/stores/dashboard'

export default {
  name: 'AdminDashboard'
}
</script>

<script setup>
import { computed } from 'vue'

const router = useRouter()
const authStore = useAuthStore()
const dashboardStore = useDashboardStore()

// Методы для навигации
const goToServices = () => {
  router.push('/adminprofile/services')
}

const goToWorks = () => {
  router.push('/admin/profile/works')
}

const goToBookings = () => {
  router.push('/admin/profile/my-bookings')
}

const goToTodayBookings = () => {
  // Можно передать параметр для фильтрации по дате
  router.push({ 
    path: '/admin/profile/bookings',
    query: { date: new Date().toISOString().split('T')[0] }
  })
}

// Вычисляемые свойства для записей
const todayBookings = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  const now = new Date()
  const currentTime = now.getHours() * 60 + now.getMinutes() // текущее время в минутах

  return dashboardStore.recentBookings.filter(booking => {
    if (booking.booking_date !== today) return false

    // Фильтруем только записи не позднее текущего времени + 1 час (чтобы видеть ближайшие)
    const bookingTime = booking.booking_time.split(':').map(Number)
    const bookingMinutes = bookingTime[0] * 60 + bookingTime[1]

    return bookingMinutes >= currentTime - 60 // показываем записи за последний час и будущие
  }).sort((a, b) => {
    // Сортируем по времени
    const timeA = a.booking_time.split(':').map(Number)
    const timeB = b.booking_time.split(':').map(Number)
    return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1])
  })
})

const upcomingBookings = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]

  return dashboardStore.recentBookings.filter(booking => {
    return booking.booking_date === tomorrowStr
  }).sort((a, b) => {
    const timeA = a.booking_time.split(':').map(Number)
    const timeB = b.booking_time.split(':').map(Number)
    return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1])
  }).slice(0, 5) // ограничиваем 5 записями
})

const todayBookingsCount = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return dashboardStore.recentBookings.filter(booking => booking.booking_date === today).length
})

// Проверка авторизации и загрузка данных
onMounted(async () => {

  if (authStore.isAuthenticated) {
    // Дополнительная проверка прав
    if (authStore.isAdmin || authStore.hasAnyRole(['admin'])) {
      router.push('/admin/dashboard')
    } else {
      // Если нет прав админа, выходим
      await authStore.logout()
    }
    return
  }

  // Попробуем восстановить сессию
  try {
    const isAuthenticated = await authStore.checkAuth()
    if (!isAuthenticated || !authStore.isAdmin || authStore.hasAnyRole(['admin'])) {
      router.push('/admin/login')
    }
  } catch (err) {
    console.log(err)
  }
})

const loadDashboardData = async () => {
  try {
    await dashboardStore.fetchDashboardData()
  } catch (error) {
    console.error('Error loading dashboard data:', error)
  }
}

const refreshData = async () => {
  await loadDashboardData()
}

const confirmBooking = async (bookingId) => {
  try {
    // Здесь будет логика подтверждения записи
    console.log('Confirm booking:', bookingId)
    // await dashboardStore.confirmBooking(bookingId)
  } catch (error) {
    console.error('Error confirming booking:', error)
  }
}

const cancelBooking = async (bookingId) => {
  try {
    // Здесь будет логика отмены записи
    console.log('Cancel booking:', bookingId)
    // await dashboardStore.cancelBooking(bookingId)
  } catch (error) {
    console.error('Error canceling booking:', error)
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

const formatCurrentDate = () => {
  return new Date().toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const formatTime = (time) => {
  return time.substring(0, 5) // обрезаем секунды если есть
}

const getStatusText = (status) => {
  const statusMap = {
    'pending': 'В ожидании',
    'in_progress': 'В работе',
    'completed': 'Завершено',
    'cancelled': 'Отменено'
  }
  return statusMap[status] || status
}

const getBookingStatusText = (status) => {
  const statusMap = {
    'pending': 'Ожидает',
    'confirmed': 'Подтверждена',
    'completed': 'Выполнена',
    'cancelled': 'Отменена',
    'no_show': 'Не явился'
  }
  return statusMap[status] || status
}
</script>

<style scoped>
.admin-dashboard {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  min-height: 100vh;
}

.loading {
  text-align: center;
  padding: 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #ff6b6b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  transition: transform 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-number {
  font-size: 2.5rem;
  font-weight: bold;
  color: #ff6b6b;
  margin: 0.5rem 0;
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
}

.today-bookings,
.upcoming-bookings,
.recent-activity,
.recent-works {
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin: 2rem 0;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.today-date {
  color: #666;
  font-size: 1.1rem;
  font-weight: 500;
}

.refresh-btn {
  background: #4ecdc4;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.refresh-btn:hover:not(:disabled) {
  background: #3db8af;
}

.refresh-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #eee;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.activity-item:hover {
  background: #f9f9f9;
}

.booking-item {
  align-items: flex-start;
  gap: 1rem;
}

.booking-time {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 80px;
}

.time-badge {
  background: #ff6b6b;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: bold;
  font-size: 0.9rem;
}

.booking-date {
  color: #666;
  font-size: 0.8rem;
  margin-top: 0.25rem;
}

.activity-info {
  flex: 1;
}

.activity-info strong {
  display: block;
  margin-bottom: 0.25rem;
}

.activity-info span {
  color: #666;
  font-size: 0.9rem;
}

.contact-info {
  color: #888;
  font-size: 0.8rem;
  margin-top: 0.25rem;
}

.booking-notes {
  background: #f8f9fa;
  padding: 0.5rem;
  border-radius: 4px;
  margin-top: 0.5rem;
  font-size: 0.8rem;
  color: #666;
}

.status {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  margin-top: 0.25rem;
  display: inline-block;
}

.status-pending {
  background: #fff3cd;
  color: #856404;
}

.status-confirmed {
  background: #d1ecf1;
  color: #0c5460;
}

.status-completed {
  background: #d4edda;
  color: #155724;
}

.status-cancelled {
  background: #f8d7da;
  color: #721c24;
}

.booking-actions {
  display: flex;
  gap: 0.5rem;
  flex-direction: column;
}

.btn-small {
  padding: 0.25rem 0.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  transition: background 0.2s ease;
}

.btn-confirm {
  background: #28a745;
  color: white;
}

.btn-confirm:hover {
  background: #218838;
}

.btn-cancel {
  background: #dc3545;
  color: white;
}

.btn-cancel:hover {
  background: #c82333;
}

.activity-date {
  color: #666;
  font-size: 0.9rem;
  min-width: 120px;
  text-align: right;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #666;
  font-style: italic;
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}

.work-card {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

.work-image img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.work-info {
  padding: 1rem;
}

.work-info h4 {
  margin-bottom: 0.5rem;
}

.work-description {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.work-date {
  color: #888;
  font-size: 0.8rem;
}

@media (max-width: 768px) {
  .admin-dashboard {
    padding: 1rem;
  }

  .stats-grid {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
  }

  .activity-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .booking-item {
    flex-direction: column;
    gap: 1rem;
  }

  .booking-time {
    flex-direction: row;
    gap: 1rem;
    align-items: center;
  }

  .booking-actions {
    flex-direction: row;
    width: 100%;
    justify-content: flex-end;
  }
}
</style>