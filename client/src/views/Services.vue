<template>
  <div class="services">
    <h1>Выбор услуги</h1>
    <div class="services-list">
      <div v-for="service in services" :key="service.id" class="service-item">
        <h3>{{ service.name }}</h3>
        <p>{{ service.description }}</p>
        <span class="price">{{ service.price }} руб.</span>
      </div>
    </div>
    <button @click="goBack" class="back-btn">Назад</button>
  </div>
</template>

<script>
export default {
  name: 'Services',
  data() {
    return {
      services: []
    }
  },
  async mounted() {
    try {
      const response = await fetch('http://localhost:3000/api/services')
      this.services = await response.json()
    } catch (error) {
      console.error('Ошибка загрузки услуг:', error)
    }
  },
  methods: {
    goBack() {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.services {
  padding: 20px;
  text-align: center;
}

.services-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin: 40px 0;
}

.service-item {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  border-left: 4px solid #667eea;
}

.service-item h3 {
  color: #333;
  margin-bottom: 10px;
}

.service-item p {
  color: #666;
  margin-bottom: 10px;
}

.price {
  font-weight: bold;
  color: #667eea;
  font-size: 18px;
}

.back-btn {
  background: #667eea;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

.back-btn:hover {
  background: #5a67d8;
}
</style>