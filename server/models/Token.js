// models/Token.js
import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Token = sequelize.define('Token', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id' // явно указываем имя поля в БД
  },
  token: {
    type: DataTypes.STRING,
    allowNull: false
  },
  type: {
    type: DataTypes.STRING,
    allowNull: true
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'expires_at'
  },
  is_revoked: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_revoked'
  },
  user_agent: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'user_agent'
  },
  ip_address: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'ip_address'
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
  tableName: 'tokens',
  timestamps: false, // отключаем автоматические createdAt/updatedAt
  underscored: true, // используем snake_case для автоматического преобразования
  hooks: {
    beforeUpdate: (token) => {
      token.updated_at = new Date();
    }
  }
});

export default Token;