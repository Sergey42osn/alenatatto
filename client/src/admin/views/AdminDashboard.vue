<template>
  <div class="admin-dashboard">
    
    <div v-if="loading" class="loading">Загрузка...</div>
    
    <div v-else>
      <div class="stats-grid">
        <div class="stat-card">
          <h3>Заявки</h3>
          <p class="stat-number">{{ stats.applications }}</p>
        </div>
        <div class="stat-card">
          <h3>Услуги</h3>
          <p class="stat-number">{{ stats.services }}</p>
        </div>
        <div class="stat-card">
          <h3>Работы</h3>
          <p class="stat-number">{{ stats.works }}</p>
        </div>
      </div>

      <div class="recent-activity">
        <h2>Последние заявки</h2>
        <div class="activity-list">
          <div v-for="item in recentActivities" :key="item.id" class="activity-item">
            <div class="activity-info">
              <strong>{{ item.name }}</strong>
              <span>{{ item.service }}</span>
            </div>
            <div class="activity-date">{{ item.date }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'AdminDashboard'
}
</script>

<script setup>
const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const stats = ref({
  applications: 24,
  services: 6,
  works: 45
})

// Проверка авторизации при загрузке компонента
onMounted(async () => {
  try {
    // Проверяем, авторизован ли пользователь
    if (!authStore.isAuthenticated) {
      console.log('Not authenticated, redirecting to login...')
      router.push('/admin/login')
      return
    }

    console.log(authStore);

    console.log(authStore.hasAccess('admin'));

    //return;

    // Проверяем, является ли пользователь администратором
    if (!authStore.hasAccess('admin')) {
      console.log('Not admin, redirecting...')
      router.push('/access-denied')
      return
    }

    // Загружаем данные с сервера
    await loadDashboardData()
    
    loading.value = false
    
  } catch (error) {
    console.error('Dashboard error:', error)
    router.push('/admin/login')
  }
})

const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push('/admin/login')
  } catch (error) {
    console.error('Logout error:', error)
  }
}

// Функция для загрузки данных с сервера
const loadDashboardData = async () => {
  try {
    const response = await fetch('/api/admin/dashboard', {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    })
    
    if (response.ok) {
      const data = await response.json()
      // обновляем данные на основе ответа от сервера
      stats.value = data.stats
      recentActivities.value = data.recentActivities
    }
  } catch (error) {
    console.error('Error loading dashboard data:', error)
    // Оставляем mock данные при ошибке
  }
}
</script>

<style scoped>
.admin-dashboard {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.logout-btn {
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.9rem;
}

.logout-btn:hover {
  background: #ff5252;
}

.loading {
  text-align: center;
  padding: 2rem;
  font-size: 1.2rem;
  color: #666;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  text-align: center;
  transition: transform 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  color: #ff6b6b;
  margin: 0.5rem 0 0 0;
}

.recent-activity {
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-top: 2rem;
}

.activity-list {
  margin-top: 1rem;
}

.activity-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #eee;
  transition: background-color 0.2s ease;
}

.activity-item:hover {
  background-color: #f8f9fa;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-info {
  display: flex;
  flex-direction: column;
}

.activity-info strong {
  color: #333;
  margin-bottom: 0.25rem;
}

.activity-info span {
  color: #666;
  font-size: 0.9rem;
}

.activity-date {
  color: #666;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .admin-dashboard {
    padding: 1rem;
  }
  
  .dashboard-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .activity-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>