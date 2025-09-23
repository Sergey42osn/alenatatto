<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-section">
          <h3>Alena Tattoo</h3>
          <p>Профессиональное тату искусство</p>
        </div>
        <div class="footer-section">
          <h4>Контакты</h4>
          <p>Email: alena@tattoo.com</p>
          <p>Телефон: +7 (999) 999-99-99</p>
        </div>
        <div class="footer-section">
          <h4>Часы работы</h4>
          <p>Пн-Пт: 10:00 - 20:00</p>
          <p>Сб-Вс: 11:00 - 18:00</p>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2024 Alena Tattoo. Все права защищены.</p>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'Footer'
}
</script>

<style scoped>
.footer {
  background: #000;
  color: white;
  padding: 3rem 0 1rem;
  margin-top: auto;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.footer-section h3,
.footer-section h4 {
  color: #ff6b6b;
  margin-bottom: 1rem;
}

.footer-section p {
  margin: 0.5rem 0;
}

.footer-bottom {
  border-top: 1px solid #333;
  padding-top: 1rem;
  text-align: center;
}
</style>