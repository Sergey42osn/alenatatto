<template>
  <div class="home">
    <h1>Татуаж Алена</h1>
    <div class="blocks-container">
      <div class="block" @click="goToServices">
        <h2>Выбрать услугу</h2>
        <p>Посмотрите наши услуги и цены</p>
      </div>
      <div class="block" @click="goToTime">
        <h2>Выбрать время</h2>
        <p>Забронируйте удобное время</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Home',
  methods: {
    goToServices() {
      this.$router.push('/services')
    },
    goToTime() {
      this.$router.push('/time')
    }
  }
}
</script>

<style scoped>
.home {
  padding: 20px;
  text-align: center;
}

h1 {
  color: #333;
  margin-bottom: 40px;
}

.blocks-container {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.block {
  width: 300px;
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 15px;
  padding: 20px;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.block:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
}

.block h2 {
  margin-bottom: 10px;
  font-size: 24px;
}

.block p {
  font-size: 16px;
  opacity: 0.9;
}
</style>