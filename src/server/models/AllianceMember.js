const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AllianceMember = sequelize.define('AllianceMember', {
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
    unique: true, // Un giocatore può essere solo in un'alleanza
    references: {
      model: 'players',
      key: 'id'
    }
  },
  role: {
    type: DataTypes.ENUM('leader', 'officer', 'member', 'recruit'),
    defaultValue: 'member'
  },
  can_invite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  can_kick: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  can_manage_diplomacy: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  can_access_treasury: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  contribution_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  military_contribution: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  joined_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  last_active: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'alliance_members',
  timestamps: false,
  indexes: [
    {
      fields: ['alliance_id']
    },
    {
      fields: ['alliance_id', 'role']
    },
    {
      fields: ['alliance_id', 'contribution_points']
    }
  ]
});

module.exports = AllianceMember;