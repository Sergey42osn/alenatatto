// server/routes/serviceRoutes.js
import express from 'express';
import serviceController from '../controllers/serviceController.js';
import { auth } from '../middleware/auth.js';
import { admin } from '../middleware/admin.js';

const router = express.Router();

// Все маршруты требуют аутентификации и прав администратора
router.use(auth);
router.use(admin);

// Получить все услуги
router.get('/', serviceController.getServices);

// Получить услугу по ID
router.get('/:id', serviceController.getServiceById);

// Создать новую услугу
router.post('/', serviceController.createService);

// Обновить услугу
router.put('/:id', serviceController.updateService);

// Удалить услугу (мягкое удаление)
router.delete('/:id', serviceController.deleteService);

// Изменить статус услуги
router.patch('/:id/status', serviceController.toggleServiceStatus);

export default router;