import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const TroopTrainingCost = sequelize.define('TroopTrainingCost', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  troop_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'troops',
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
    allowNull: false
  }
}, {
  tableName: 'troop_training_costs',
  timestamps: false
});

TroopTrainingCost.associate = (models) => {
  TroopTrainingCost.belongsTo(models.Troop, {
    foreignKey: 'troop_id',
    as: 'troop'
  });
  TroopTrainingCost.belongsTo(models.Resource, {
    foreignKey: 'resource_id',
    as: 'resource'
  });
};

export default TroopTrainingCost;