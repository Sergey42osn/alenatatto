<template>
  <div class="not-found-page">
    <div class="not-found-container">
      <div class="not-found-content">
        <h1>404</h1>
        <h2>Страница не найдена</h2>
        <p>Извините, запрашиваемая страница не существует или была перемещена.</p>
        <div class="not-found-actions">
          <button @click="goBack" class="back-btn">
            ← Назад
          </button>
          <button @click="goHome" class="home-btn">
            На главную
          </button>
        </div>
        <div class="not-found-links">
          <router-link to="/">Главная</router-link>
          <router-link to="/portfolio">Портфолио</router-link>
          <router-link to="/services">Услуги</router-link>
          <router-link to="/about">Обо мне</router-link>
          <router-link to="/contact">Контакты</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/')
  }
}

const goHome = () => {
  router.push('/')
}
</script>

<style scoped>
.not-found-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.not-found-container {
  background: white;
  border-radius: 20px;
  padding: 3rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
  max-width: 500px;
  width: 100%;
}

.not-found-content h1 {
  font-size: 8rem;
  font-weight: bold;
  color: #ff6b6b;
  margin: 0;
  line-height: 1;
}

.not-found-content h2 {
  font-size: 2rem;
  color: #333;
  margin: 1rem 0 0.5rem;
}

.not-found-content p {
  color: #666;
  font-size: 1.1rem;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.not-found-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
}

.back-btn, .home-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
}

.back-btn {
  background: #f8f9fa;
  color: #333;
  border: 2px solid #e9ecef;
}

.back-btn:hover {
  background: #e9ecef;
  transform: translateY(-2px);
}

.home-btn {
  background: #4ecdc4;
  color: white;
}

.home-btn:hover {
  background: #3db8af;
  transform: translateY(-2px);
}

.not-found-links {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: center;
}

.not-found-links a {
  color: #4ecdc4;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.not-found-links a:hover {
  color: #3db8af;
  text-decoration: underline;
}

@media (max-width: 768px) {
  .not-found-container {
    padding: 2rem;
    margin: 1rem;
  }
  
  .not-found-content h1 {
    font-size: 6rem;
  }
  
  .not-found-content h2 {
    font-size: 1.5rem;
  }
  
  .not-found-actions {
    flex-direction: column;
  }
  
  .not-found-links {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>