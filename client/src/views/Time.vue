<template>
  <div class="time">
    <h1>Выбор времени</h1>
    <div class="calendar">
      <h3>Выберите дату и время</h3>
      <input type="datetime-local" v-model="selectedDateTime" />
      <button @click="bookTime" class="book-btn">Забронировать</button>
    </div>
    <button @click="goBack" class="back-btn">Назад</button>
  </div>
</template>

<script>
export default {
  name: 'Time',
  data() {
    return {
      selectedDateTime: ''
    }
  },
  methods: {
    async bookTime() {
      if (!this.selectedDateTime) {
        alert('Пожалуйста, выберите дату и время')
        return
      }

      try {
        const response = await fetch('http://localhost:3000/api/appointments', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            datetime: this.selectedDateTime
          })
        })

        if (response.ok) {
          alert('Время успешно забронировано!')
          this.selectedDateTime = ''
        } else {
          alert('Ошибка при бронировании')
        }
      } catch (error) {
        console.error('Ошибка:', error)
        alert('Ошибка при бронировании')
      }
    },
    goBack() {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.time {
  padding: 20px;
  text-align: center;
}

.calendar {
  background: #f8f9fa;
  padding: 30px;
  border-radius: 10px;
  margin: 40px auto;
  max-width: 400px;
}

.calendar h3 {
  margin-bottom: 20px;
  color: #333;
}

input[type="datetime-local"] {
  width: 100%;
  padding: 10px;
  margin-bottom: 20px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 16px;
}

.book-btn {
  background: #48bb78;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

.book-btn:hover {
  background: #38a169;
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