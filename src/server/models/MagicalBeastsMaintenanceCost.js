import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const MagicalBeastsMaintenanceCost = sequelize.define('MagicalBeastsMaintenanceCost', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  beast_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'magical_beasts',
      key: 'id'
    }
  },
  resource_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'resources',
      key: 'id'
    }
  },
  base_cost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  }
}, {
  tableName: 'magical_beasts_maintenance_cost',
  timestamps: false
});

// Definizione delle relazioni
MagicalBeastsMaintenanceCost.associate = (models) => {
  MagicalBeastsMaintenanceCost.belongsTo(models.MagicalBeast, {
    foreignKey: 'beast_id',
    as: 'magicalBeast'
  });
  
  MagicalBeastsMaintenanceCost.belongsTo(models.Resource, {
    foreignKey: 'resource_id',
    as: 'resource'
  });
};

export default MagicalBeastsMaintenanceCost;