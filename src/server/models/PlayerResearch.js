import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PlayerResearch = sequelize.define('PlayerResearch', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  research_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'researches',
      key: 'id'
    }
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  is_researching: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  research_start_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  research_end_time: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'player_researches',
  timestamps: false
});

// Definizione delle relazioni
PlayerResearch.associate = (models) => {
  PlayerResearch.belongsTo(models.Research, {
    foreignKey: 'research_id',
    as: 'Research'
  });
  PlayerResearch.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'Player'
  });
};

export default PlayerResearch;