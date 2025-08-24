const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

const Building = sequelize.define('Building', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'races',
      key: 'id'
    }
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  max_level: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  },
  description: {
    type: DataTypes.TEXT
  },
  resource_production: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  resource_storage: {
    type: DataTypes.JSON,
    defaultValue: {}
  },

  combat_bonus: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  build_time: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'under_construction'),
    defaultValue: 'inactive'
  },
  requirements: {
    type: DataTypes.JSON,
    defaultValue: {
      resources: {},
      buildings: []
    }
  }
}, {
  timestamps: false
});

// Definizione delle relazioni
Building.associate = (models) => {
  Building.belongsTo(models.Race, {
    foreignKey: 'race_id',
    as: 'race'
  });
  Building.hasMany(models.PlayerBuilding, {
    foreignKey: 'buildingId',
    as: 'playerBuildings'
  });
};

module.exports = Building;