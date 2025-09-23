// server/models/Work.js
import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import Service from './Service.js';

const Work = sequelize.define('Work', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  image_url: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isUrl: true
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
  is_published: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_published'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'updated_at'
  }
}, {
  tableName: 'works',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['is_published'] // Обновлено на snake_case
    },
    {
      fields: ['service_id']
    },
    {
      fields: ['created_at']
    }
  ]
});

// Ассоциации
Work.belongsTo(Service, {
  foreignKey: 'service_id',
  as: 'service'
});

export default Work;