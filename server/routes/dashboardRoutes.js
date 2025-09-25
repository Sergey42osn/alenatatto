// server/routes/dashboardRoutes.js
import express from 'express'
import DashboardController from '../controllers/DashboardController.js'

const router = express.Router()

// Маршруты для дашборда
router.get('/', DashboardController.getDashboardData)
router.get('/stats', DashboardController.getStats)
router.get('/applications/recent', DashboardController.getRecentApplications) // Добавлено /recent
router.get('/works/recent', DashboardController.getRecentWorks) // Добавлено /recent

// Маршруты для записей
router.get('/bookings/recent', DashboardController.getRecentBookings)
router.get('/bookings/date', DashboardController.getBookingsByDate)
router.get('/bookings/slots', DashboardController.getAvailableSlots)
router.post('/bookings', DashboardController.createBooking)

export default router