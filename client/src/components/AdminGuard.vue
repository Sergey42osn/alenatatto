<template>
  <div v-if="loading" class="admin-guard-loading">
    <div class="loading-spinner"></div>
    <p>Проверка доступа...</p>
  </div>
  
  <div v-else-if="!hasAccess" class="admin-guard-error">
    <div class="error-content">
      <h2>Доступ запрещен</h2>
      <p v-if="!isAuthenticated">Для доступа к этой странице необходимо войти в систему.</p>
      <p v-else>У вас недостаточно прав для доступа к этой странице.</p>
      
      <div class="action-buttons">
        <router-link v-if="!isAuthenticated" to="/admin/login" class="btn btn-primary">
          Войти
        </router-link>
        <router-link v-else to="/admin/dashboard" class="btn btn-primary">
          Вернуться в панель управления
        </router-link>
        <router-link to="/" class="btn btn-secondary">
          На главную
        </router-link>
      </div>
    </div>
  </div>
  
  <slot v-else />
</template>

<script>
import { computed, ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth1'

export default {
  name: 'AdminGuard',
  props: {
    requiredRole: {
      type: String,
      default: 'manager'
    }
  },
  setup(props) {
    const authStore = useAuthStore()
    const loading = ref(true)

    const isAuthenticated = computed(() => authStore.isAuthenticated)
    const hasAccess = computed(() => authStore.hasAccess(props.requiredRole))

    onMounted(async () => {
      // Проверяем аутентификацию
      authStore.checkAuth()
      loading.value = false
    })

    return {
      loading,
      isAuthenticated,
      hasAccess
    }
  }
}
</script>

<style scoped>
.admin-guard-loading,
.admin-guard-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  padding: 2rem;
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #ff6b6b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-content h2 {
  color: #ff4757;
  margin-bottom: 1rem;
}

.error-content p {
  margin-bottom: 2rem;
  color: #666;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #5a6268;
}
</style>