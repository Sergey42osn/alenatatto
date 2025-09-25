// src/stores/booking.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/services/api'

export const useBookingStore = defineStore('booking', {
  state: () => ({
    bookings: [],
    loading: false,
    error: null
  }),
  
  actions: {
    async fetchAdminBookings() {
      this.loading = true
      this.error = null
      try {
        const response = await api.get('/admin/bookings')
        this.bookings = response.data
      } catch (error) {
        this.error = error.response?.data?.message || 'Ошибка загрузки записей'
        throw error
      } finally {
        this.loading = false
      }
    },

    async updateBookingStatus(bookingId, status) {
      try {
        const response = await api.put(`/admin/bookings/${bookingId}/status`, { status })
        // Обновляем локально
        const booking = this.bookings.find(b => b.id === bookingId)
        if (booking) {
          booking.status = status
        }
        return response.data
      } catch (error) {
        throw error.response?.data?.message || 'Ошибка обновления статуса'
      }
    }
  }
})