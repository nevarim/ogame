import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const ResearchCost = sequelize.define('ResearchCost', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  research_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'researches',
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
  },
  level_multiplier: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 2.0
  }
}, {
  tableName: 'research_costs',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['research_id', 'resource_id']
    }
  ]
});

// Definizione delle relazioni
ResearchCost.associate = (models) => {
  ResearchCost.belongsTo(models.Research, {
    foreignKey: 'research_id',
    as: 'research'
  });
  
  ResearchCost.belongsTo(models.Resource, {
    foreignKey: 'resource_id',
    as: 'resource'
  });
};

export default ResearchCost;