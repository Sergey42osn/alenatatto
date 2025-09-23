// server/routes/dashboardRoutes.js
import express from 'express';
import { dashboardController} from '../controllers/dashboardController.js';
import { auth } from '../middleware/auth.js';
import { admin } from '../middleware/admin.js';

const router = express.Router();

// Все маршруты требуют аутентификации и прав администратора
router.use(auth);
router.use(admin);

// Получение статистики
router.get('/stats', dashboardController.getStats);

// Получение последних заявок
router.get('/recent-applications', dashboardController.getRecentApplications);

// Получение последних работ
router.get('/recent-works', dashboardController.getRecentWorks);

// Получение всех данных дашборда
router.get('/data', dashboardController.getDashboardData);

export default router;