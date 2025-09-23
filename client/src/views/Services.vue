<template>
  <div class="services">
    <div class="container">
      <h1>Наши Услуги</h1>
      
      <div class="services-grid">
        <div v-for="(service, index) in services" :key="index" class="service-card">
          <div class="service-icon">🎨</div>
          <h3>{{ service.title }}</h3>
          <p>{{ service.description }}</p>
          <div class="service-price">
            от {{ service.price }} ₽
          </div>
          <router-link :to="'/contact?service=' + service.title" class="btn btn-primary">
            Записаться
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Services',
  data() {
    return {
      services: [
        {
          id: 1,
          title: 'Контурное тату',
          description: 'Профессиональное нанесение контурного татуирования',
          price: 3000
        },
        {
          id: 2,
          title: 'Цветное тату',
          description: 'Яркие и насыщенные цветные татуировки',
          price: 5000
        },
        {
          id: 3,
          title: 'Перекрытие старого тату',
          description: 'Качественное перекрытие старых работ',
          price: 6000
        },
        {
          id: 4,
          title: 'Мини-тату',
          description: 'Небольшие изящные татуировки',
          price: 2000
        },
        {
          id: 5,
          title: 'Консультация',
          description: 'Профессиональная консультация по дизайну',
          price: 1000
        },
        {
          id: 6,
          title: 'Коррекция',
          description: 'Коррекция и доработка существующих тату',
          price: 2500
        }
      ]
    }
  }
}
</script>

<style scoped>
.services {
  padding: 2rem 0;
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

.service-card {
  background: white;
  padding: 2rem;
  border-radius: 15px;
  text-align: center;
  box-shadow: 0 5px 20px rgba(0,0,0,0.1);
  transition: transform 0.3s;
}

.service-card:hover {
  transform: translateY(-5px);
}

.service-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.service-card h3 {
  color: #ff6b6b;
  margin-bottom: 1rem;
}

.service-price {
  font-size: 1.5rem;
  font-weight: bold;
  color: #ff6b6b;
  margin: 1rem 0;
}

@media (max-width: 768px) {
  .services-grid {
    grid-template-columns: 1fr;
  }
  
  .service-card {
    padding: 1.5rem;
  }
}
</style>