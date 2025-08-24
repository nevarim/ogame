const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Research = sequelize.define('Research', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  race: {
    type: DataTypes.ENUM('umani', 'elfi', 'nani', 'halfling', 'gnomi', 'mezzelfi', 'mezzorchi'),
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM('economia', 'militare', 'magia', 'difesa', 'specializzazione'),
    allowNull: false
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    max: 10
  },
  description: {
    type: DataTypes.TEXT
  },
  effects: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  requirements: {
    type: DataTypes.JSON,
    defaultValue: {
      resources: {},
      buildings: [],
      research: []
    }
  },
  researchTime: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('inactive', 'researching', 'completed'),
    defaultValue: 'inactive'
  },
  researchStartTime: {
    type: DataTypes.DATE
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Players',
      key: 'id'
    }
  }
}, {
  tableName: 'researches',
  timestamps: true
});

// Definizione delle relazioni
Research.associate = (models) => {
  Research.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'owner'
  });
};

module.exports = Research;