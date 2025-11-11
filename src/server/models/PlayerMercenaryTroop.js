import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PlayerMercenaryTroop = sequelize.define('PlayerMercenaryTroop', {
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
    },
    onDelete: 'CASCADE'
  },
  mercenary_troop_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'mercenary_troops',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  recruited_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'player_mercenary_troops',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['player_id', 'mercenary_troop_id']
    },
    {
      fields: ['player_id']
    },
    {
      fields: ['mercenary_troop_id']
    }
  ]
});

// Definizione delle associazioni
PlayerMercenaryTroop.associate = (models) => {
  // Relazione con i giocatori
  PlayerMercenaryTroop.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });

  // Relazione con le truppe mercenarie
  PlayerMercenaryTroop.belongsTo(models.MercenaryTroop, {
    foreignKey: 'mercenary_troop_id',
    as: 'mercenaryTroop'
  });
};

export default PlayerMercenaryTroop;