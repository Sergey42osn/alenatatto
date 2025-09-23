<template>
  <header class="header">
    <div class="container">
      <div class="logo">
        <router-link to="/">
          <h1>Alena Tattoo</h1>
        </router-link>
      </div>
      <nav class="nav">
        <router-link to="/portfolio">Портфолио</router-link>
        <router-link to="/services">Услуги</router-link>
        <router-link to="/about">Обо мне</router-link>
        <router-link to="/contact">Контакты</router-link>
      </nav>
      <HeaderProfile />
    </div>
  </header>
</template>

<script>

import HeaderProfile from '../components/HeaderProfile.vue'


export default {
  name: 'Header',
  components: {
    HeaderProfile
  }
}
</script>

<style scoped>
.header {
  background: #000;
  color: white;
  padding: 1rem 0;
  position: fixed;
  width: 100%;
  top: 0;
  z-index: 1000;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 2rem;
}

.logo h1 {
  margin: 0;
  color: #ff6b6b;
  font-size: 1.8rem;
}

.nav {
  display: flex;
  gap: 2rem;
}

.nav a {
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
}

.nav a:hover,
.nav a.router-link-active {
  color: #ff6b6b;
}

.admin-link {
  color: #ff6b6b !important;
  font-weight: bold;
}

.admin-link:hover {
  color: #ff5252 !important;
}
</style>