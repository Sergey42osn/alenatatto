// server/controllers/DashboardController.js
import Application from '../models/Application.js';
import Service from '../models/Service.js';
import Work from '../models/Work.js';
import Booking from '../models/Booking.js';

class DashboardController {
  // Получение статистики
  async getStats(req, res) {
    try {
      const [applicationsCount, servicesCount, worksCount, bookingsCount] = await Promise.all([
        Application.count(),
        Service.count({ where: { is_active: true } }),
        Work.count({ where: { is_published: true } }),
        Booking.count()
      ]);

      res.json({
        applications: applicationsCount,
        services: servicesCount,
        works: worksCount,
        bookings: bookingsCount
      });
    } catch (error) {
      console.error('Error getting stats:', error);
      res.status(500).json({ error: 'Ошибка при получении статистики' });
    }
  }

  // Получение последних заявок
  async getRecentApplications(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      
      const applications = await Application.findAll({
        include: [{
          model: Service,
          as: 'service',
          attributes: ['name'],
          required: false
        }],
        order: [['createdAt', 'DESC']],
        limit: limit,
        attributes: ['id', 'name', 'createdAt', 'status', 'phone', 'email']
      });

      const formattedApplications = applications.map(app => ({
        id: app.id,
        name: app.name,
        service: app.service?.name || 'Не указана',
        date: app.createdAt,
        status: app.status,
        contact: app.phone || app.email
      }));

      res.json(formattedApplications);
    } catch (error) {
      console.error('Error getting recent applications:', error);
      res.status(500).json({ error: 'Ошибка при получении заявок' });
    }
  }

  // Получение последних работ
  async getRecentWorks(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 5;
      
      const works = await Work.findAll({
        where: { is_published: true },
        order: [['completedAt', 'DESC']],
        limit: limit,
        attributes: ['id', 'title', 'description', 'image', 'completedAt']
      });

      res.json(works);
    } catch (error) {
      console.error('Error getting recent works:', error);
      res.status(500).json({ error: 'Ошибка при получении работ' });
    }
  }

  // Получение последних записей на услуги
  async getRecentBookings(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      
      const bookings = await Booking.findAll({
        include: [{
          model: Service,
          as: 'service',
          attributes: ['name', 'duration'],
          required: false
        }],
        order: [['booking_date', 'DESC'], ['booking_time', 'DESC']],
        limit: limit,
        attributes: ['id', 'client_name', 'phone', 'email', 'booking_date', 'booking_time', 'status', 'notes']
      });

      const formattedBookings = bookings.map(booking => ({
        id: booking.id,
        client_name: booking.client_name,
        service: booking.service?.name || 'Не указана',
        duration: booking.service?.duration || null,
        booking_date: booking.booking_date,
        booking_time: booking.booking_time,
        status: booking.status,
        contact: booking.phone || booking.email,
        notes: booking.notes
      }));

      res.json(formattedBookings);
    } catch (error) {
      console.error('Error getting recent bookings:', error);
      res.status(500).json({ error: 'Ошибка при получении записей' });
    }
  }

  // Получение записей на конкретную дату
  async getBookingsByDate(req, res) {
    try {
      const { date } = req.query;
      
      if (!date) {
        return res.status(400).json({ error: 'Дата обязательна' });
      }

      const bookings = await Booking.findAll({
        where: { booking_date: date },
        include: [{
          model: Service,
          as: 'service',
          attributes: ['name', 'duration', 'price'],
          required: false
        }],
        order: [['booking_time', 'ASC']],
        attributes: ['id', 'client_name', 'phone', 'email', 'booking_time', 'status', 'notes']
      });

      const formattedBookings = bookings.map(booking => ({
        id: booking.id,
        client_name: booking.client_name,
        service: booking.service?.name || 'Не указана',
        duration: booking.service?.duration || null,
        price: booking.service?.price || null,
        booking_time: booking.booking_time,
        status: booking.status,
        contact: booking.phone || booking.email,
        notes: booking.notes
      }));

      res.json(formattedBookings);
    } catch (error) {
      console.error('Error getting bookings by date:', error);
      res.status(500).json({ error: 'Ошибка при получении записей на дату' });
    }
  }

  // Получение доступного времени для записи
  async getAvailableSlots(req, res) {
    try {
      const { date, service_id } = req.query;
      
      if (!date || !service_id) {
        return res.status(400).json({ error: 'Дата и ID услуги обязательны' });
      }

      const service = await Service.findByPk(service_id);
      if (!service) {
        return res.status(404).json({ error: 'Услуга не найдена' });
      }

      const existingBookings = await Booking.findAll({
        where: {
          booking_date: date,
          service_id: service_id,
          status: ['pending', 'confirmed']
        },
        attributes: ['booking_time']
      });

      const availableSlots = this.generateTimeSlots(service.duration, existingBookings);

      res.json({
        date: date,
        service: service.name,
        duration: service.duration,
        available_slots: availableSlots
      });
    } catch (error) {
      console.error('Error getting available slots:', error);
      res.status(500).json({ error: 'Ошибка при получении доступного времени' });
    }
  }

  // Создание новой записи
  async createBooking(req, res) {
    try {
      const { client_name, phone, email, service_id, booking_date, booking_time, notes } = req.body;

      // Валидация обязательных полей
      if (!client_name || !phone || !service_id || !booking_date || !booking_time) {
        return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
      }

      // Проверяем, свободно ли время
      const existingBooking = await Booking.findOne({
        where: {
          service_id,
          booking_date,
          booking_time,
          status: ['pending', 'confirmed']
        }
      });

      if (existingBooking) {
        return res.status(400).json({ error: 'Это время уже занято' });
      }

      const newBooking = await Booking.create({
        client_name: client_name.trim(),
        phone: phone.trim(),
        email: email?.trim(),
        service_id,
        booking_date,
        booking_time,
        notes: notes?.trim(),
        status: 'pending'
      });

      // Загружаем связанные данные для ответа
      const bookingWithService = await Booking.findByPk(newBooking.id, {
        include: [{
          model: Service,
          as: 'service',
          attributes: ['name', 'duration']
        }]
      });

      res.status(201).json({
        message: 'Запись успешно создана',
        booking: bookingWithService
      });
    } catch (error) {
      console.error('Error creating booking:', error);
      
      if (error.name === 'SequelizeValidationError') {
        const messages = error.errors.map(err => err.message);
        return res.status(400).json({ error: messages.join(', ') });
      }
      
      res.status(500).json({ error: 'Ошибка при создании записи' });
    }
  }

  // Получение всех данных для дашборда
  async getDashboardData(req, res) {
    try {
      const [stats, applications, works, bookings] = await Promise.all([
        DashboardController.getStatsData(),
        DashboardController.getRecentApplicationsData(),
        DashboardController.getRecentWorksData(),
        DashboardController.getRecentBookingsData()
      ]);

      res.json({
        stats,
        recentApplications: applications,
        recentWorks: works,
        recentBookings: bookings
      });
    } catch (error) {
      console.error('Error getting dashboard data:', error);
      res.status(500).json({ error: 'Ошибка при получении данных дашборда' });
    }
  }

  // Статические вспомогательные методы для внутреннего использования
  static async getStatsData() {
    try {
      const [applicationsCount, servicesCount, worksCount, bookingsCount] = await Promise.all([
        Application.count(),
        Service.count({ where: { is_active: true } }),
        Work.count({ where: { is_published: true } }),
        Booking.count()
      ]);

      return {
        applications: applicationsCount,
        services: servicesCount,
        works: worksCount,
        bookings: bookingsCount
      };
    } catch (error) {
      console.error('Error in getStatsData:', error);
      return {
        applications: 0,
        services: 0,
        works: 0,
        bookings: 0
      };
    }
  }

  static async getRecentApplicationsData(limit = 10) {
    try {
      const applications = await Application.findAll({
        include: [{
          model: Service,
          as: 'service',
          attributes: ['name'],
          required: false
        }],
        order: [['createdAt', 'DESC']],
        limit: limit,
        attributes: ['id', 'name', 'createdAt', 'status', 'phone', 'email']
      });

      return applications.map(app => ({
        id: app.id,
        name: app.name,
        service: app.service?.name || 'Не указана',
        date: app.createdAt,
        status: app.status,
        contact: app.phone || app.email
      }));
    } catch (error) {
      console.error('Error in getRecentApplicationsData:', error);
      return [];
    }
  }

  static async getRecentWorksData(limit = 5) {
    try {
      return await Work.findAll({
        where: { is_published: true },
        order: [['completedAt', 'DESC']],
        limit: limit,
        attributes: ['id', 'title', 'description', 'image', 'completedAt']
      });
    } catch (error) {
      console.error('Error in getRecentWorksData:', error);
      return [];
    }
  }

  static async getRecentBookingsData(limit = 10) {
    try {
      const bookings = await Booking.findAll({
        include: [{
          model: Service,
          as: 'service',
          attributes: ['name', 'duration'],
          required: false
        }],
        order: [['booking_date', 'DESC'], ['booking_time', 'DESC']],
        limit: limit,
        attributes: ['id', 'client_name', 'phone', 'email', 'booking_date', 'booking_time', 'status', 'notes']
      });

      return bookings.map(booking => ({
        id: booking.id,
        client_name: booking.client_name,
        service: booking.service?.name || 'Не указана',
        date: booking.booking_date,
        time: booking.booking_time,
        status: booking.status,
        contact: booking.phone || booking.email,
        notes: booking.notes
      }));
    } catch (error) {
      console.error('Error in getRecentBookingsData:', error);
      return [];
    }
  }

  // Вспомогательный метод для генерации временных слотов
  generateTimeSlots(serviceDuration, existingBookings) {
    const slots = [];
    const startTime = 9 * 60; // 9:00 в минутах
    const endTime = 18 * 60; // 18:00 в минутах
    const duration = serviceDuration || 60;

    const bookedSlots = existingBookings.map(booking => {
      const [hours, minutes] = booking.booking_time.split(':').map(Number);
      return hours * 60 + minutes;
    });

    for (let time = startTime; time <= endTime - duration; time += 30) {
      const slotEnd = time + duration;
      
      const isAvailable = !bookedSlots.some(bookedTime => {
        return (time < bookedTime + 30 && slotEnd > bookedTime);
      });

      if (isAvailable) {
        const hours = Math.floor(time / 60);
        const minutes = time % 60;
        slots.push({
          time: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`,
          available: true
        });
      }
    }

    return slots;
  }
}

export default new DashboardController();