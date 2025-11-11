import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const City = sequelize.define('City', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('città', 'colonia', 'raccolta_risorse'),
    defaultValue: 'città'
  },
  coord_x: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  coord_y: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  is_capital: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  population: {
    type: DataTypes.INTEGER,
    defaultValue: 1000
  },
  max_population: {
    type: DataTypes.INTEGER,
    defaultValue: 5000
  }
}, {
  tableName: 'player_cities',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['coord_x', 'coord_y']
    },
    {
      fields: ['player_id']
    }
  ]
});

export default City;