<template>
  <div class="contact">
    <div class="container">
      <h1>Контакты</h1>
      
      <div class="contact-content">
        <div class="contact-info">
          <h2>Свяжитесь со мной</h2>
          
          <div class="info-item">
            <h3>📞 Телефон</h3>
            <p>+7 (999) 999-99-99</p>
          </div>
          
          <div class="info-item">
            <h3>📧 Email</h3>
            <p>alena@tattoo.com</p>
          </div>
          
          <div class="info-item">
            <h3>📍 Адрес</h3>
            <p>г. Москва, ул. Татуировочная, д. 13</p>
          </div>
          
          <div class="info-item">
            <h3>🕒 Часы работы</h3>
            <p>Пн-Пт: 10:00 - 20:00</p>
            <p>Сб-Вс: 11:00 - 18:00</p>
          </div>
        </div>
        
        <div class="contact-form">
          <h2>Записаться на сеанс</h2>
          <form @submit.prevent="submitForm">
            <div class="form-group">
              <label class="form-label">Имя *</label>
              <input type="text" class="form-input" v-model="form.name" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Телефон *</label>
              <input type="tel" class="form-input" v-model="form.phone" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" class="form-input" v-model="form.email">
            </div>
            
            <div class="form-group">
              <label class="form-label">Услуга</label>
              <select class="form-input" v-model="form.service">
                <option value="">Выберите услугу</option>
                <option v-for="service in services" :key="service" :value="service">
                  {{ service }}
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="form-label">Сообщение</label>
              <textarea class="form-textarea" v-model="form.message"></textarea>
            </div>
            
            <button type="submit" class="btn btn-primary">Отправить заявку</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Contact',
  data() {
    return {
      form: {
        name: '',
        phone: '',
        email: '',
        service: '',
        message: ''
      },
      services: [
        'Контурное тату',
        'Цветное тату',
        'Перекрытие старого тату',
        'Мини-тату',
        'Консультация',
        'Коррекция'
      ]
    }
  },
  methods: {
    submitForm() {
      console.log('Форма отправлена:', this.form)
      alert('Ваша заявка отправлена! Мы свяжемся с вами в ближайшее время.')
      this.form = {
        name: '',
        phone: '',
        email: '',
        service: '',
        message: ''
      }
    }
  }
}
</script>

<style scoped>
.contact {
  padding: 2rem 0;
}

.contact-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  margin-top: 3rem;
}

.contact-info h2,
.contact-form h2 {
  color: #ff6b6b;
  margin-bottom: 2rem;
}

.info-item {
  margin-bottom: 2rem;
}

.info-item h3 {
  margin-bottom: 0.5rem;
  color: #333;
}

.info-item p {
  margin: 0.25rem 0;
}

.contact-form {
  background: white;
  padding: 2rem;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0,0,0,0.1);
}

@media (max-width: 768px) {
  .contact-content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  
  .contact-form {
    padding: 1.5rem;
  }
}
</style>