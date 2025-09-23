// router/authGuard.js
export const authGuard = (to, from, next) => {
  const authStore = useAuthStore()
  
  // Проверяем аутентификацию
  authStore.checkAuth()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    next({ name: 'unauthorized' })
  } else {
    next()
  }
}