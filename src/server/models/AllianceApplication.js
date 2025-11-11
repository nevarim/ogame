const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AllianceApplication = sequelize.define('AllianceApplication', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  alliance_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'alliances',
      key: 'id'
    }
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'declined'),
    defaultValue: 'pending'
  },
  reviewed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  reviewed_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'players',
      key: 'id'
    }
  }
}, {
  tableName: 'alliance_applications',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      fields: ['player_id', 'status']
    },
    {
      fields: ['alliance_id', 'status']
    },
    {
      unique: true,
      fields: ['alliance_id', 'player_id', 'status'],
      where: {
        status: 'pending'
      }
    }
  ]
});

module.exports = AllianceApplication;