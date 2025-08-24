const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Creature = sequelize.define('Creature', {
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
  raceId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'races',
      key: 'id'
    }
  },
  tipo: {
    type: DataTypes.ENUM('terrestre', 'volante', 'acquatico', 'etereo'),
    allowNull: false
  },
  livelloPotere: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  statistiche: {
    type: DataTypes.JSON,
    defaultValue: {
      attacco: 0,
      difesa: 0,
      velocita: 0,
      mana: 0
    }
  },
  abilitaMagiche: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  costiEvocazione: {
    type: DataTypes.JSON,
    defaultValue: {
      risorse: {},
      mana: 0
    }
  },
  tempoEvocazione: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 60 // secondi
  },
  durata: {
    type: DataTypes.INTEGER,
    comment: 'Durata in secondi. Null significa permanente'
  },
  requisitiRicerca: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  tableName: 'creatures',
  timestamps: true
});

// Definizione delle relazioni
Creature.associate = (models) => {
  Creature.belongsTo(models.Race, {
    foreignKey: 'raceId',
    as: 'race'
  });
  
  Creature.belongsToMany(models.Player, {
    through: 'player_creatures',
    foreignKey: 'creatureId',
    as: 'players'
  });
};

module.exports = Creature;