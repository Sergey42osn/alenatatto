<template>
  <nav class="admin-navbar">
    <div class="nav-brand">
      <h2>Admin Panel</h2>
    </div>
    <div class="nav-links">
      <router-link to="/admin/dashboard">Дашборд</router-link>
      <router-link to="/admin/applications">Заявки</router-link>
      <router-link to="/admin/services">Услуги</router-link>
      <router-link to="/admin/portfolio">Работы</router-link>
    </div>
    <div class="nav-user">
      <span>Привет, {{ authStore.user?.name }}</span>
      <button @click="handleLogout">Выйти</button>
    </div>
  </nav>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const handleLogout = async () => {
  await authStore.logout()
  router.push('/admin/login')
}
</script>

<style scoped>
.admin-navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.nav-links {
  display: flex;
  gap: 2rem;
}

.nav-links a {
  text-decoration: none;
  color: #333;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  transition: background-color 0.2s ease;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  background-color: #f8f9fa;
  color: #ff6b6b;
}

.nav-user {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-user button {
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
}
</style>