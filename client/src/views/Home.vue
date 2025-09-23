<template>
  <div class="home">
    <section class="hero">
      <div class="hero-content">
        <h1>Alena Tattoo Studio</h1>
        <p>Искусство, которое останется с вами навсегда</p>
        <router-link to="/contact" class="cta-button">Записаться</router-link>
      </div>
    </section>

    <section class="features">
      <div class="container">
        <h2>Почему выбирают нас</h2>
        <div class="features-grid">
          <div class="feature">
            <h3>Качество</h3>
            <p>Используем только профессиональное оборудование и материалы</p>
          </div>
          <div class="feature">
            <h3>Гигиена</h3>
            <p>Строжайшие стандарты стерильности и безопасности</p>
          </div>
          <div class="feature">
            <h3>Опыт</h3>
            <p>Более 5 лет профессиональной работы в индустрии</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'Home'
}
</script>

<style scoped>
.hero {
  background: linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), 
              url('https://images.unsplash.com/photo-1605649487210-6c4c3eea4b76?ixlib=rb-4.0.3') center/cover;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: white;
}

.hero-content h1 {
  font-size: 4rem;
  margin-bottom: 1rem;
  color: #ff6b6b;
}

.hero-content p {
  font-size: 1.5rem;
  margin-bottom: 2rem;
}

.cta-button {
  background: #ff6b6b;
  color: white;
  padding: 1rem 2rem;
  text-decoration: none;
  border-radius: 5px;
  font-weight: bold;
  transition: background 0.3s;
}

.cta-button:hover {
  background: #ff5252;
}

.features {
  padding: 5rem 0;
  background: #f8f9fa;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

.feature {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.feature h3 {
  color: #ff6b6b;
  margin-bottom: 1rem;
}
</style>