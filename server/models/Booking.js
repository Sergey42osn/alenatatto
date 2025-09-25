// server/models/Booking.js
import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import Service from './Service.js';

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  client_name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Имя клиента обязательно'
      },
      len: {
        args: [2, 100],
        msg: 'Имя должно содержать от 2 до 100 символов'
      }
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Телефон обязателен'
      }
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isEmail: {
        msg: 'Некорректный формат email'
      }
    }
  },
  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Service,
      key: 'id'
    }
  },
  booking_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isDate: {
        msg: 'Некорректный формат даты'
      },
      isAfter: {
        args: new Date().toISOString().split('T')[0],
        msg: 'Дата записи не может быть в прошлом'
      }
    }
  },
  booking_time: {
    type: DataTypes.TIME,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Время записи обязательно'
      }
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled'),
    defaultValue: 'pending'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'bookings',
  timestamps: true,
  underscored: true, // для автоматического преобразования created_at/updated_at
  indexes: [
    {
      fields: ['booking_date', 'booking_time']
    },
    {
      fields: ['service_id']
    },
    {
      fields: ['status']
    }
  ]
});

// Ассоциации
Booking.associate = (models) => {
  Booking.belongsTo(models.Service, { 
    as: 'service', 
    foreignKey: 'service_id',
    onDelete: 'RESTRICT', // Запрещаем удаление услуги если есть записи
    onUpdate: 'CASCADE'
  });
};

Service.associate = (models) => {
  Service.hasMany(models.Booking, { 
    as: 'bookings', 
    foreignKey: 'service_id'
  });
};

// Хуки для автоматического обновления updated_at
Booking.addHook('beforeUpdate', (booking) => {
  booking.updated_at = new Date();
});

// Методы экземпляра
Booking.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  
  // Форматируем дату и время для клиента
  if (values.booking_date) {
    values.formatted_date = new Date(values.booking_date).toLocaleDateString('ru-RU');
  }
  
  if (values.booking_time) {
    values.formatted_time = values.booking_time.substring(0, 5);
  }
  
  return values;
};

export default Booking;