import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Services from '../views/Services.vue'
import Time from '../views/Time.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/services',
    name: 'Services',
    component: Services
  },
  {
    path: '/time',
    name: 'Time',
    component: Time
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router