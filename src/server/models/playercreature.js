const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Player = require('./Player');
const MagicalBeast = require('./MagicalBeast');

const PlayerCreature = sequelize.define('PlayerCreature', {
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
  beast_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'magical_beasts',
      key: 'id'
    }
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  in_summoning: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  summoning_start_time: {
    type: DataTypes.DATE
  },
  summoning_end_time: {
    type: DataTypes.DATE
  },
  livello_potenziamento: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  bonus_attivi: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  tableName: 'player_magical_beasts',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['player_id', 'beast_id']
    }
  ]
});

PlayerCreature.associate = (models) => {
  PlayerCreature.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });
  PlayerCreature.belongsTo(models.MagicalBeast, {
    foreignKey: 'beast_id',
    as: 'beast'
  });
};

module.exports = PlayerCreature;