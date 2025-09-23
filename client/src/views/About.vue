<template>
  <div class="about">
    <div class="container">
      <div class="about-content">
        <div class="about-text">
          <h1>Обо мне</h1>
          <p>Привет! Меня зовут Алена, и я профессиональный тату-мастер с более чем 5-летним опытом работы.</p>
          
          <div class="about-details">
            <div class="detail">
              <h3>Мой подход</h3>
              <p>Я создаю уникальные татуировки, которые отражают индивидуальность каждого клиента. Каждая работа - это произведение искусства, которое останется с вами на всю жизнь.</p>
            </div>
            
            <div class="detail">
              <h3>Безопасность</h3>
              <p>Я строго соблюдаю все нормы гигиены и безопасности. Использую только одноразовые иглы и профессиональные пигменты высшего качества.</p>
            </div>
            
            <div class="detail">
              <h3>Консультация</h3>
              <p>Перед каждой работой я провожу подробную консультацию, чтобы понять ваши пожелания и создать идеальный дизайн.</p>
            </div>
          </div>
        </div>
        
        <div class="about-image">
          <img src="https://images.unsplash.com/photo-1596452793123-4c2fb5bd2e2a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Alena Tattoo Artist" class="profile-image">
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'About'
}
</script>

<style scoped>
.about {
  padding: 2rem 0;
}

.about-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 4rem;
  align-items: center;
}

.about-text h1 {
  color: #ff6b6b;
  margin-bottom: 2rem;
  font-size: 2.5rem;
}

.about-text > p {
  font-size: 1.2rem;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.about-details {
  display: grid;
  gap: 2rem;
}

.detail h3 {
  color: #ff6b6b;
  margin-bottom: 1rem;
}

.detail p {
  line-height: 1.6;
}

.profile-image {
  width: 100%;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

@media (max-width: 768px) {
  .about-content {
    grid-template-columns: 1fr;
    gap: 2rem;
    text-align: center;
  }
  
  .about-text h1 {
    font-size: 2rem;
  }
}
</style>