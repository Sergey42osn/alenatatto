import { createRouter, createWebHistory } from 'vue-router'
import { api } from '@/services/api'
import AdminLogin from '../views/AdminLogin.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import AdminProfilePortfolio from '../views/AdminPortfolio.vue'
import AdminProfileServices from '../views/AdminProfileServices.vue'
import AdminAppointments from '../views/AdminAppointments.vue'
import AdminProfile from '../views/AdminProfile.vue'
import AdminProfileMyBooking from '../views/profile/AdminProfileMyBooking.vue'

// Экспортируем массив маршрутов отдельно
export const adminRoutes = [
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: AdminLogin,
    meta: { requiresAuth: false, title: 'Вход в панель управления' }
  },
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true, title: 'Панель управления' }
  },
  {
    path: '/admin/appointments',
    name: 'AdminAppointments',
    component: AdminAppointments,
    meta: { requiresAuth: true, title: 'Записи' }
  },
  {
    path: '/admin',
    redirect: '/admin/dashboard'
  },
  {
    path: '/dashboard',
    redirect: '/admin/dashboard'
  },
  {
    path: '/admin/profile',
    name: 'AdminProfile',
    component: AdminProfile,
    meta: { requiresAuth: true, title: 'Профиль' }
  },
  {
    path: '/admin/profile/my-bookings',
    name: 'AdminProfileMyBooking',
    component: AdminProfileMyBooking,
    meta: { requiresAuth: true, title: 'Управление моими записями' }
  },
   {
    path: '/admin/profile/portfolio',
    name: 'AdminProfilePortfolio',
    component: AdminProfilePortfolio,
    meta: { requiresAuth: true, title: 'Управление портфолио' }
  },
  {
    path: '/admin/profile/services',
    name: 'AdminProfileServices',
    component: AdminProfileServices,
    meta: { requiresAuth: true, title: 'Управление услугами' }
  }
]

// Создаем и экспортируем экземпляр роутера
const adminRouter = createRouter({
  history: createWebHistory(),
  routes: adminRoutes
})

// Функция для проверки аутентификации
const checkAuthStatus = async () => {
  const AUTH_TOKEN_KEY = 'tattoo_token'
  const token = localStorage.getItem(AUTH_TOKEN_KEY)

  if (!token) {
    console.log('❌ Токен не найден в localStorage')
    return false
  }

  try {
    const response = await api.get('/auth/verify', {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      timeout: 5000
    })

    if (response.data.valid) {
      console.log('✅ Токен валиден')
      return true
    } else {
      console.log('❌ Токен невалиден')
      localStorage.removeItem(AUTH_TOKEN_KEY)
      localStorage.removeItem('tattoo_auth')
      return false
    }
  } catch (error) {
    console.error('🚫 Ошибка при проверке токена:', error.message)

    if (error.response?.status === 401) {
      localStorage.removeItem(AUTH_TOKEN_KEY)
      localStorage.removeItem('tattoo_auth')
    }

    return false
  }
}

// Навигационный guard
adminRouter.beforeEach(async (to, from, next) => {
  console.log('🔄 Переход на:', to.path)

  // Устанавливаем заголовок страницы
  if (to.meta.title) {
    document.title = `${to.meta.title} | Tattoo Admin`
  }

  // Если маршрут не требует аутентификации, пропускаем
  if (!to.meta.requiresAuth) {
    console.log('➡️ Публичный маршрут')
    next()
    return
  }

  try {
    const isAuthenticated = await checkAuthStatus()
    console.log('🔐 Пользователь аутентифицирован:', isAuthenticated)

    if (!isAuthenticated) {
      console.log('🚫 Доступ запрещен, перенаправляем на /admin/login')

      // Сохраняем целевой путь для редиректа после входа
      if (to.path !== '/admin/login') {
        localStorage.setItem('redirectAfterLogin', to.fullPath)
      }

      next('/admin/login')
    } else {
      console.log('✅ Доступ разрешен')
      next()
    }
  } catch (error) {
    console.error('❌ Ошибка в навигационном guard:', error)
    next('/admin/login')
  }
})

/*adminRouter.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  console.log('Navigation guard:', to.path, 'isAuthenticated:', authStore.isAuthenticated)
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    console.log('Redirecting to login: not authenticated')
    next('/admin/login')
  } else if (to.meta.requiresAuth && to.meta.requiredRole && !authStore.hasAccess(to.meta.requiredRole)) {
    console.log('Redirecting: insufficient permissions')
    next('/access-denied')
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    console.log('Redirecting: already authenticated')
    next(authStore.hasAccess('admin') ? '/admin/dashboard' : '/')
  } else {
    console.log('Navigation allowed')
    next()
  }
})*/

export default adminRouter