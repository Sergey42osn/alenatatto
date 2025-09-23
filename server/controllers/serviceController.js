// server/controllers/serviceController.js
import Service from '../models/Service.js';

class ServiceController {
  // Получить все услуги
  async getServices(req, res) {
    try {
      const services = await Service.findAll({
        order: [['id', 'ASC']]
      });
      res.json(services);
    } catch (error) {
      console.error('Ошибка получения услуг:', error);
      res.status(500).json({ error: 'Ошибка получения услуг' });
    }
  }

  // Получить услугу по ID
  async getServiceById(req, res) {
    try {
      const { id } = req.params;
      const service = await Service.findByPk(id);
      
      if (!service) {
        return res.status(404).json({ error: 'Услуга не найдена' });
      }
      
      res.json(service);
    } catch (error) {
      console.error('Ошибка получения услуги:', error);
      res.status(500).json({ error: 'Ошибка получения услуги' });
    }
  }

  // Создать новую услугу
  async createService(req, res) {
    try {
      const { name, description, price, duration, is_active } = req.body;
      
      // Валидация
      if (!name || name.length < 2) {
        return res.status(400).json({ error: 'Название услуги должно содержать минимум 2 символа' });
      }

      const service = await Service.create({
        name,
        description: description || null,
        price: price ? parseFloat(price) : null,
        duration: duration ? parseInt(duration) : null,
        is_active: is_active !== undefined ? Boolean(is_active) : true
      });
      
      res.status(201).json(service);
    } catch (error) {
      console.error('Ошибка создания услуги:', error);
      
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({ error: 'Услуга с таким названием уже существует' });
      }
      
      res.status(500).json({ error: 'Ошибка создания услуги' });
    }
  }

  // Обновить услугу
  async updateService(req, res) {
    try {
      const { id } = req.params;
      const { name, description, price, duration, is_active } = req.body;
      
      const service = await Service.findByPk(id);
      if (!service) {
        return res.status(404).json({ error: 'Услуга не найдена' });
      }

      // Валидация
      if (name && name.length < 2) {
        return res.status(400).json({ error: 'Название услуги должно содержать минимум 2 символа' });
      }

      await service.update({
        name: name || service.name,
        description: description !== undefined ? description : service.description,
        price: price !== undefined ? parseFloat(price) : service.price,
        duration: duration !== undefined ? parseInt(duration) : service.duration,
        is_active: is_active !== undefined ? Boolean(is_active) : service.is_active
      });
      
      res.json(service);
    } catch (error) {
      console.error('Ошибка обновления услуги:', error);
      
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({ error: 'Услуга с таким названием уже существует' });
      }
      
      res.status(500).json({ error: 'Ошибка обновления услуги' });
    }
  }

  // Удалить услугу (мягкое удаление)
  async deleteService(req, res) {
    try {
      const { id } = req.params;
      
      const service = await Service.findByPk(id);
      if (!service) {
        return res.status(404).json({ error: 'Услуга не найдена' });
      }

      // Мягкое удаление - устанавливаем isActive в false
      await service.update({ isActive: false });
      
      res.json({ message: 'Услуга деактивирована' });
    } catch (error) {
      console.error('Ошибка удаления услуги:', error);
      res.status(500).json({ error: 'Ошибка удаления услуги' });
    }
  }

  // Изменить статус услуги
  async toggleServiceStatus(req, res) {
    try {
      const { id } = req.params;
      const { is_active } = req.body;
      
      const service = await Service.findByPk(id);
      if (!service) {
        return res.status(404).json({ error: 'Услуга не найдена' });
      }

      await service.update({ is_active: Boolean(is_active) });
      res.json(service);
    } catch (error) {
      console.error('Ошибка изменения статуса услуги:', error);
      res.status(500).json({ error: 'Ошибка изменения статуса услуги' });
    }
  }
}

export default new ServiceController();