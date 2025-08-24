const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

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
  researchId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'researches',
      key: 'id'
    }
  },
  livello: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  inRicerca: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  tempoInizioRicerca: {
    type: DataTypes.DATE
  },
  tempoFineRicerca: {
    type: DataTypes.DATE
  },
  bonusAttivi: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  tableName: 'player_researches',
  timestamps: true
});

module.exports = PlayerResearch;