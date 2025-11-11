import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PlayerTroop = sequelize.define('PlayerTroop', {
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
  troop_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'troops',
      key: 'id'
    }
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  in_training: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  training_start_time: {
    type: DataTypes.DATE
  },
  training_end_time: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'player_troops',
  timestamps: false,
  // Esclude esplicitamente il campo troopId che non esiste
  defaultScope: {
    attributes: { exclude: ['troopId'] }
  }
});

// Definizione delle associazioni
PlayerTroop.associate = (models) => {
  PlayerTroop.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });
  PlayerTroop.belongsTo(models.Troop, {
    foreignKey: 'troop_id',
    as: 'troop'
  });
};

export default PlayerTroop;