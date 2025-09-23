// models/index.js
import { sequelize } from '../config/database.js';
import { User } from './User.js';
import Token from './Token.js';
import Application from './Application.js';
import Service from './Service.js';
import Work from './Work.js';

// Инициализация ассоциаций
const initAssociations = () => {
  try {
    // User имеет много Token
    User.hasMany(Token, {
      foreignKey: 'user_id',
      as: 'tokens',
      onDelete: 'CASCADE'
    });

    // Token принадлежит User
    Token.belongsTo(User, {
      foreignKey: 'user_id',
      as: 'user',
      onDelete: 'CASCADE'
    });

    // User имеет много Application (если нужно отслеживать кто обработал заявку)
    User.hasMany(Application, {
      foreignKey: 'processedById',
      as: 'processedApplications',
      onDelete: 'SET NULL'
    });

    // Application принадлежит User (обработчик заявки)
    Application.belongsTo(User, {
      foreignKey: 'processedById',
      as: 'processedBy',
      onDelete: 'SET NULL'
    });

    // Service имеет много Application
    Service.hasMany(Application, {
      foreignKey: 'service_id',
      as: 'applications',
      onDelete: 'RESTRICT'
    });

    // Application принадлежит Service
    Application.belongsTo(Service, {
      foreignKey: 'service_id',
      as: 'service',
      onDelete: 'RESTRICT'
    });

    // User имеет много Work (если нужно отслеживать кто выполнил работу)
    User.hasMany(Work, {
      foreignKey: 'completedById',
      as: 'completedWorks',
      onDelete: 'SET NULL'
    });

    // Work принадлежит User (исполнитель работы)
    Work.belongsTo(User, {
      foreignKey: 'completedById',
      as: 'completedBy',
      onDelete: 'SET NULL'
    });

    console.log('✅ All model associations initialized successfully.');
  } catch (error) {
    console.error('❌ Error initializing associations:', error);
    throw error;
  }
};

// Проверка подключения и синхронизации
const initDatabase = async (options = {}) => {
  const {
    force = false,
    alter = true,
    logging = false
  } = options;

  try {
    // Проверка подключения
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Инициализация ассоциаций
    initAssociations();

    // Синхронизация моделей с базой данных
    const syncOptions = {
      force,
      alter: force ? false : alter,
      logging
    };

    await sequelize.sync(syncOptions);
    console.log(`✅ Database synchronized successfully. Mode: ${force ? 'force' : alter ? 'alter' : 'safe'}`);

    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    throw error;
  }
};

// Функция для закрытия соединения
const closeDatabase = async () => {
  try {
    await sequelize.close();
    console.log('✅ Database connection closed successfully.');
  } catch (error) {
    console.error('❌ Error closing database connection:', error);
    throw error;
  }
};

// Функция для сброса базы данных
const resetDatabase = async () => {
  try {
    await initDatabase({ force: true });
    console.log('✅ Database reset successfully.');
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    throw error;
  }
};

// Экспорты
export {
  sequelize,
  User,
  Token,
  Application,
  Service,
  Work,
  initDatabase,
  closeDatabase,
  resetDatabase,
  initAssociations
};