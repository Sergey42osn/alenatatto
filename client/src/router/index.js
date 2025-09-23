import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Portfolio from '../views/Portfolio.vue'
import Services from '../views/Services.vue'
import About from '../views/About.vue'
import Contact from '../views/Contact.vue'
import { adminRoutes } from '../admin/router'
import { useAuthStore } from '../stores/auth'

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
  ...adminRoutes
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    return { top: 0 }
  }
})

/*router.beforeEach((to, from, next) => {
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

export default router