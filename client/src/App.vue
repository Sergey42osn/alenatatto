<template>
  <div id="app">
    <Header />
    <main>
      <router-view />
    </main>
    <Footer />
  </div>
</template>

<script>
import Header from './components/Header.vue'
import Footer from './components/Footer.vue'

import { useAuthStore } from '@/stores/auth'
import { onMounted } from 'vue'

export default {
  name: 'App',
  components: {
    Header,
    Footer
  },
   setup() {
    const authStore = useAuthStore()

    onMounted(() => {
      // Инициализируем аутентификацию при загрузке приложения
      console.log('🔄 Инициализация аутентификации...')
      authStore.initAuth()
    })

    // Не забываем возвращать то, что нужно в template
    return {}
  }
}
</script>