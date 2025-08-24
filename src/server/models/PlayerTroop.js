const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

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
  troopId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'troops',
      key: 'id'
    }
  },
  quantita: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  inAddestramento: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  tempoInizioAddestramento: {
    type: DataTypes.DATE
  },
  tempoFineAddestramento: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'player_troops',
  timestamps: true
});

module.exports = PlayerTroop;