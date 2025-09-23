<template>
  <div class="portfolio">
    <div class="container">
      <h1>Наше Портфолио</h1>
      <p>Лучшие работы из нашей студии</p>
      
      <div class="portfolio-grid">
        <div v-for="(item, index) in portfolioItems" :key="index" class="portfolio-item">
          <img :src="item.image" :alt="item.title" class="portfolio-image">
          <div class="portfolio-overlay">
            <h3>{{ item.title }}</h3>
            <p>{{ item.category }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Portfolio',
  data() {
    return {
      portfolioItems: [
        {
          image: 'https://images.unsplash.com/photo-1618886487324-cc333ce286aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
          title: 'Цветочная композиция',
          category: 'Реализм'
        },
        {
          image: 'https://images.unsplash.com/photo-1618886487324-cc333ce286aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
          title: 'Геометрический узор',
          category: 'Геометрия'
        },
        {
          image: 'https://images.unsplash.com/photo-1618886487324-cc333ce286aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
          title: 'Портрет',
          category: 'Портреты'
        },
        {
          image: 'https://images.unsplash.com/photo-1618886487324-cc333ce286aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
          title: 'Надпись',
          category: 'Шрифты'
        },
        {
          image: 'https://images.unsplash.com/photo-1618886487324-cc333ce286aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
          title: 'Животное',
          category: 'Реализм'
        },
        {
          image: 'https://images.unsplash.com/photo-1618886487324-cc333ce286aa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
          title: 'Абстракция',
          category: 'Абстракция'
        }
      ]
    }
  }
}
</script>

<style scoped>
.portfolio {
  padding: 2rem 0;
}

.portfolio-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

.portfolio-item {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s;
  height: 300px;
}

.portfolio-item:hover {
  transform: scale(1.05);
}

.portfolio-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.portfolio-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  color: white;
  padding: 2rem 1rem 1rem;
  opacity: 0;
  transition: opacity 0.3s;
}

.portfolio-item:hover .portfolio-overlay {
  opacity: 1;
}

.portfolio-overlay h3 {
  margin-bottom: 0.5rem;
  color: #ff6b6b;
}

@media (max-width: 768px) {
  .portfolio-grid {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
  }
  
  .portfolio-item {
    height: 250px;
  }
}
</style>