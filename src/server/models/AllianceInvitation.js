const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AllianceInvitation = sequelize.define('AllianceInvitation', {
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
  invited_by: {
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
    type: DataTypes.ENUM('pending', 'accepted', 'declined', 'expired'),
    defaultValue: 'pending'
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: () => {
      const date = new Date();
      date.setDate(date.getDate() + 7); // Scade dopo 7 giorni
      return date;
    }
  },
  responded_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'alliance_invitations',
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

module.exports = AllianceInvitation;