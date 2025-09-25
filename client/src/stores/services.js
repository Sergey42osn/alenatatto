// client/stores/services.js

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/services/api'

export const useServicesStore = defineStore('services', () => {
  // State
  const services = ref([])
  const loading = ref(false)
  const error = ref(null)
  const currentService = ref(null)

  // Getters
  const activeServices = computed(() => 
    services.value.filter(service => service.isActive)
  )

  const inactiveServices = computed(() => 
    services.value.filter(service => !service.isActive)
  )

  const servicesCount = computed(() => services.value.length)
  const activeServicesCount = computed(() => activeServices.value.length)

  // Actions
  const fetchServices = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/services')
      services.value = response.data
    } catch (err) {
      error.value = err.response?.data?.error || 'Ошибка загрузки услуг'
      throw error.value
    } finally {
      loading.value = false
    }
  }

  const fetchServiceById = async (id) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get(`/services/${id}`)
      currentService.value = response.data
      return response.data
    } catch (err) {
      error.value = err.response?.data?.error || 'Ошибка загрузки услуги'
      throw error.value
    } finally {
      loading.value = false
    }
  }

  const createService = async (serviceData) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/services', serviceData)
      services.value.push(response.data)
      return response.data
    } catch (err) {
      error.value = err.response?.data?.error || 'Ошибка создания услуги'
      throw error.value
    } finally {
      loading.value = false
    }
  }

  const updateService = async (id, serviceData) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.put(`/services/${id}`, serviceData)
      const index = services.value.findIndex(service => service.id === id)
      if (index !== -1) {
        services.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.response?.data?.error || 'Ошибка обновления услуги'
      throw error.value
    } finally {
      loading.value = false
    }
  }

  const deleteService = async (id) => {
    loading.value = true
    error.value = null
    try {
      await api.delete(`/services/${id}`)
      const index = services.value.findIndex(service => service.id === id)
      if (index !== -1) {
        services.value[index].isActive = false
      }
    } catch (err) {
      error.value = err.response?.data?.error || 'Ошибка удаления услуги'
      throw error.value
    } finally {
      loading.value = false
    }
  }

  const toggleServiceStatus = async (id, isActive) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.patch(`/services/${id}/status`, { isActive })
      const index = services.value.findIndex(service => service.id === id)
      if (index !== -1) {
        services.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.response?.data?.error || 'Ошибка изменения статуса'
      throw error.value
    } finally {
      loading.value = false
    }
  }

  const getServiceById = (id) => {
    return services.value.find(service => service.id === parseInt(id))
  }

  const clearError = () => {
    error.value = null
  }

  const clearCurrentService = () => {
    currentService.value = null
  }

  return {
    // State
    services,
    loading,
    error,
    currentService,

    // Getters
    activeServices,
    inactiveServices,
    servicesCount,
    activeServicesCount,

    // Actions
    fetchServices,
    fetchServiceById,
    createService,
    updateService,
    deleteService,
    toggleServiceStatus,
    getServiceById,
    clearError,
    clearCurrentService
  }
})