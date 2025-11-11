import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const MagicalBeast = sequelize.define('MagicalBeast', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'races',
      key: 'id'
    }
  },
  type: {
    type: DataTypes.ENUM('terrestrial', 'flying', 'aquatic', 'ethereal'),
    allowNull: false
  },
  power_level: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  combat_stats: {
    type: DataTypes.JSON,
    defaultValue: {
      attack: 0,
      defense: 0,
      speed: 0,
      magicResistance: 0
    }
  },
  magical_abilities: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  resource_cost: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  maintenance_cost: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  summon_time: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 60
  },
  duration: {
    type: DataTypes.INTEGER
  },
  research_requirements: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  status: {
    type: DataTypes.ENUM('inactive', 'summoning', 'active'),
    defaultValue: 'inactive'
  }
}, {
  tableName: 'magical_beasts',
  timestamps: false
});

// Definizione delle relazioni
MagicalBeast.associate = (models) => {
  MagicalBeast.hasMany(models.PlayerMagicalBeast, {
    foreignKey: 'beast_id',
    as: 'player_beasts'
  });
  
  MagicalBeast.hasMany(models.MagicalBeastsResourceCost, {
    foreignKey: 'beast_id',
    as: 'resourceCosts'
  });
  
  MagicalBeast.hasMany(models.MagicalBeastsMaintenanceCost, {
    foreignKey: 'beast_id',
    as: 'maintenanceCosts'
  });
};

export default MagicalBeast;