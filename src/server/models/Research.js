import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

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
  description: {
    type: DataTypes.TEXT
  },
  prerequisites: {
    type: DataTypes.JSON
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'races',
      key: 'id'
    }
  }
}, {
  tableName: 'researches',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Definizione delle relazioni
Research.associate = (models) => {
  Research.belongsTo(models.Race, {
    foreignKey: 'race_id',
    as: 'race'
  });
  Research.hasMany(models.PlayerResearch, {
    foreignKey: 'research_id',
    as: 'playerResearches'
  });
  Research.hasMany(models.ResearchCost, {
    foreignKey: 'research_id',
    as: 'costs'
  });
};

export default Research;