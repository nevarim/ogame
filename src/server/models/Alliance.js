const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Alliance = sequelize.define('Alliance', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 100],
      notEmpty: true
    }
  },
  tag: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true,
    validate: {
      len: [2, 10],
      notEmpty: true,
      isUppercase: true
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  leader_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  is_open: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  max_members: {
    type: DataTypes.INTEGER,
    defaultValue: 50,
    validate: {
      min: 1,
      max: 200
    }
  },
  required_level: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    validate: {
      min: 1
    }
  },
  total_members: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  total_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  total_military_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  diplomacy_status: {
    type: DataTypes.ENUM('neutral', 'friendly', 'hostile'),
    defaultValue: 'neutral'
  }
}, {
  tableName: 'alliances',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['leader_id']
    },
    {
      fields: ['total_points']
    },
    {
      fields: ['total_military_points']
    }
  ]
});

module.exports = Alliance;