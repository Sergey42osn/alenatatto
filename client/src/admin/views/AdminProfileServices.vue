<template>
  <div class="admin-services">
    <h1>Управление услугами</h1>

    <div class="services-header">
      <button @click="fetchServices" class="btn-refresh">Обновить</button>
      <button @click="showAddForm = true" class="btn-add">Добавить услугу</button>
    </div>

    <!-- Уведомления об ошибках -->
    <div v-if="servicesStore.error" class="notification error">
      {{ servicesStore.error }}
      <button @click="servicesStore.clearError()" class="btn-close">×</button>
    </div>

    <!-- Таблица услуг -->
    <div class="services-table" v-if="servicesStore.services.length">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            <th>Описание</th>
            <th>Цена</th>
            <th>Длительность</th>
            <th>Статус</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="service in servicesStore.services" :key="service.id" :class="{ inactive: !service.isActive }">
            <td>{{ service.id }}</td>
            <td>{{ service.name }}</td>
            <td>{{ service.description || '—' }}</td>
            <td>{{ service.price ? service.price + ' ₽' : '—' }}</td>
            <td>{{ service.duration ? service.duration + ' мин' : '—' }}</td>
            <td>
              <span class="status" :class="{ active: service.isActive, inactive: !service.isActive }">
                {{ service.isActive ? 'Активна' : 'Неактивна' }}
              </span>
            </td>
            <td class="actions">
              <button @click="editService(service)" class="btn-edit">✏️</button>
              <button @click="toggleServiceStatus(service)"
                :class="['btn-toggle', service.isActive ? 'btn-deactivate' : 'btn-activate']">
                {{ service.isActive ? '❌' : '✅' }}
              </button>
              <button @click="deleteService(service)" class="btn-delete">🗑️</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Сообщение если нет услуг -->
    <div v-else class="no-services">
      <p>Услуги не найдены</p>
    </div>

    <!-- Форма добавления/редактирования -->
    <div v-if="showAddForm || editingService" class="modal-overlay">
      <div class="modal">
        <h3>{{ editingService ? 'Редактировать услугу' : 'Добавить услугу' }}</h3>
        <form @submit.prevent="saveService">
          <div class="form-group">
            <label>Название *</label>
            <input v-model="formData.name" required maxlength="100">
          </div>
          <div class="form-group">
            <label>Описание</label>
            <textarea v-model="formData.description" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label>Цена (₽)</label>
            <input v-model="formData.price" type="number" step="0.01" min="0">
          </div>
          <div class="form-group">
            <label>Длительность (минут)</label>
            <input v-model="formData.duration" type="number" min="1" max="1440">
          </div>
          <div class="form-group">
            <label>
              <input v-model="formData.isActive" type="checkbox">
              Активная услуга
            </label>
          </div>
          <div class="form-actions">
            <button type="submit" :disabled="servicesStore.loading">
              {{ servicesStore.loading ? 'Сохранение...' : 'Сохранить' }}
            </button>
            <button type="button" @click="closeModal">Отмена</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Загрузка -->
    <div v-if="servicesStore.loading" class="loading">Загрузка...</div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useServicesStore } from '@/stores/services'

export default {
  name: 'AdminProfileServices',
  setup() {
    const servicesStore = useServicesStore()
    const showAddForm = ref(false)
    const editingService = ref(null)
    const formData = ref({
      name: '',
      description: '',
      price: null,
      duration: null,
      isActive: true
    })

    onMounted(() => {
      fetchServices()
    })

    const fetchServices = async () => {
      try {
        await servicesStore.fetchServices()
      } catch (error) {
        console.error('Ошибка загрузки услуг:', error)
      }
    }

    const saveService = async () => {
      try {
        if (editingService.value) {
          await servicesStore.updateService(editingService.value.id, formData.value)
        } else {
          await servicesStore.createService(formData.value)
        }
        closeModal()
      } catch (error) {
        console.error('Ошибка сохранения услуги:', error)
      }
    }

    const toggleServiceStatus = async (service) => {
      try {
        await servicesStore.toggleServiceStatus(service.id, !service.isActive)
      } catch (error) {
        console.error('Ошибка изменения статуса:', error)
      }
    }

    const deleteService = async (service) => {
      if (!confirm('Вы уверены, что хотите удалить эту услугу?')) return
      
      try {
        await servicesStore.deleteService(service.id)
      } catch (error) {
        console.error('Ошибка удаления услуги:', error)
      }
    }

    const editService = (service) => {
      editingService.value = service
      formData.value = {
        name: service.name,
        description: service.description || '',
        price: service.price,
        duration: service.duration,
        isActive: service.isActive
      }
    }

    const closeModal = () => {
      showAddForm.value = false
      editingService.value = null
      formData.value = {
        name: '',
        description: '',
        price: null,
        duration: null,
        isActive: true
      }
    }

    return {
      servicesStore,
      showAddForm,
      editingService,
      formData,
      fetchServices,
      saveService,
      toggleServiceStatus,
      deleteService,
      editService,
      closeModal
    }
  }
}
</script>

<style scoped>
.admin-services {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.services-header {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-refresh {
  background: #4CAF50;
  color: white;
}

.btn-add {
  background: #2196F3;
  color: white;
}

.btn-edit {
  background: #FFC107;
  color: black;
}

.btn-deactivate {
  background: #f44336;
  color: white;
}

.btn-activate {
  background: #4CAF50;
  color: white;
}

.services-table table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.services-table th,
.services-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.services-table th {
  background-color: #f5f5f5;
  font-weight: bold;
}

.status.active {
  color: #4CAF50;
}

.status.inactive {
  color: #f44336;
}

.actions {
  display: flex;
  gap: 5px;
}

.inactive {
  opacity: 0.6;
  background-color: #f9f9f9;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal {
  background: white;
  padding: 20px;
  border-radius: 8px;
  width: 500px;
  max-width: 90%;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 15px;
  border-radius: 4px;
  color: white;
  z-index: 1001;
}

.notification.success {
  background: #4CAF50;
}

.notification.error {
  background: #f44336;
}

.loading {
  text-align: center;
  padding: 20px;
  font-style: italic;
  color: #666;
}

.no-services {
  text-align: center;
  padding: 40px;
  color: #666;
}
</style>