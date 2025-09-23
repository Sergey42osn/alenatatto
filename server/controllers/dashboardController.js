import Application from '../models/Application.js';
import Service from '../models/Service.js';
import Work from '../models/Work.js';

class DashboardController {
  // Получение статистики
  async getStats(req, res) {
    try {
      const [applicationsCount, servicesCount, worksCount] = await Promise.all([
        Application.count(),
        Service.count({ where: { isActive: true } }),
        Work.count({ where: { is_published: true } })
      ]);

      res.json({
        applications: applicationsCount,
        services: servicesCount,
        works: worksCount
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
          attributes: ['name'],
          required: true
        }],
        order: [['createdAt', 'DESC']],
        limit: limit,
        attributes: ['id', 'name', 'createdAt', 'status', 'phone', 'email']
      });

      const formattedApplications = applications.map(app => ({
        id: app.id,
        name: app.name,
        service: app.Service?.name || 'Не указана',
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
        where: { isPublished: true },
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

  // Получение всех данных для дашборда
  async getDashboardData(req, res) {
    try {
      const [stats, applications, works] = await Promise.all([
        this.getStatsData(),
        this.getRecentApplicationsData(),
        this.getRecentWorksData()
      ]);

      res.json({
        stats,
        recentApplications: applications,
        recentWorks: works
      });
    } catch (error) {
      console.error('Error getting dashboard data:', error);
      res.status(500).json({ error: 'Ошибка при получении данных дашборда' });
    }
  }

  // Вспомогательные методы для внутреннего использования
  async getStatsData() {
    const [applicationsCount, servicesCount, worksCount] = await Promise.all([
      Application.count(),
      Service.count({ where: { isActive: true } }),
      Work.count({ where: { isPublished: true } })
    ]);

    return {
      applications: applicationsCount,
      services: servicesCount,
      works: worksCount
    };
  }

  async getRecentApplicationsData(limit = 10) {
    const applications = await Application.findAll({
      include: [{
        model: Service,
        attributes: ['name'],
        required: true
      }],
      order: [['createdAt', 'DESC']],
      limit: limit,
      attributes: ['id', 'name', 'createdAt', 'status', 'phone', 'email']
    });

    return applications.map(app => ({
      id: app.id,
      name: app.name,
      service: app.Service?.name || 'Не указана',
      date: app.createdAt,
      status: app.status,
      contact: app.phone || app.email
    }));
  }

  async getRecentWorksData(limit = 5) {
    return await Work.findAll({
      where: { isPublished: true },
      order: [['completedAt', 'DESC']],
      limit: limit,
      attributes: ['id', 'title', 'description', 'image', 'completedAt']
    });
  }
}

export default new DashboardController();