import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Portfolio from '../views/Portfolio.vue'
import Services from '../views/Services.vue'
import About from '../views/About.vue'
import Contact from '../views/Contact.vue'
import NotFound from '../views/NotFound.vue' // Импорт компонента 404
import { adminRoutes } from '../admin/router'
import { useAuthStore } from '../stores/auth1'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/portfolio',
    name: 'Portfolio',
    component: Portfolio
  },
  {
    path: '/services',
    name: 'Services',
    component: Services
  },
  {
    path: '/about',
    name: 'About',
    component: About
  },
  {
    path: '/contact',
    name: 'Contact',
    component: Contact
  },
  ...adminRoutes,
  
  // Обработка 404 - должен быть последним маршрутом
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Возвращаемся к сохраненной позиции или наверх
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  }
})

// Глобальная навигационная охрана
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  console.log('Navigation guard:', {
    to: to.path,
    from: from.path,
    isAuthenticated: authStore.isAuthenticated,
    requiresAuth: to.meta?.requiresAuth,
    requiredRole: to.meta?.requiredRole
  })
  
  // Если маршрут требует аутентификации
  if (to.meta?.requiresAuth) {
    if (!authStore.isAuthenticated) {
      console.log('Redirecting to login: not authenticated')
      next({
        path: '/admin/login',
        query: { redirect: to.fullPath } // Сохраняем URL для редиректа после логина
      })
      return
    }
    
    // Если требуется определенная роль
    if (to.meta.requiredRole && !authStore.hasAccess(to.meta.requiredRole)) {
      console.log('Redirecting: insufficient permissions')
      next('/access-denied')
      return
    }
  }
  
  // Если маршрут для гостей (логин, регистрация)
  if (to.meta?.requiresGuest && authStore.isAuthenticated) {
    console.log('Redirecting: already authenticated')
    
    // Редирект в зависимости от роли
    if (authStore.hasAccess('admin')) {
      next('/admin/dashboard')
    } else {
      next('/')
    }
    return
  }
  
  console.log('Navigation allowed')
  next()
})

// Обработка ошибок навигации
router.onError((error) => {
  console.error('Router error:', error)
})

export default router