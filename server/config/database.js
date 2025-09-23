import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';

// Определяем путь к .env файлу в server директории
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

// Отладочная информация
console.log('Текущая рабочая директория:', process.cwd());
console.log('Путь к .env файлу:', envPath);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? 'УСТАНОВЛЕН' : 'НЕ УСТАНОВЛЕН');

// Проверяем обязательные переменные
const requiredEnvVars = ['DB_NAME', 'DB_USER', 'DB_PASSWORD', 'DB_HOST'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Отсутствуют переменные окружения:', missingVars.join(', '));
  console.log('Доступные DB переменные:', 
    Object.keys(process.env).filter(key => key.includes('DB_'))
  );
  process.exit(1);
}

// Создаем экземпляр Sequelize
const sequelize = new Sequelize({
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT) || 5432,
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  
  pool: {
    max: 10,
    min: 2,
    acquire: 30000,
    idle: 10000
  },
  
  dialectOptions: {
    ssl: process.env.DB_SSL === 'true' ? {
      require: true,
      rejectUnauthorized: false
    } : false
  },
  
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  }
});

// Тестируем подключение
export const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Подключение к PostgreSQL установлено успешно');
    return true;
  } catch (error) {
    console.error('❌ Ошибка подключения к PostgreSQL:', error.message);
    return false;
  }
};

export { sequelize };