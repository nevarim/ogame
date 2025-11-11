import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const MercenaryTroop = sequelize.define('MercenaryTroop', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  mercenary_race: {
    type: DataTypes.ENUM('tengu', 'hobgoblin', 'tiefling'),
    allowNull: false
  },
  tipo: {
    type: DataTypes.ENUM('fanteria', 'arcieri', 'cavalleria', 'assedio', 'magico', 'volante'),
    allowNull: false
  },
  attack_stat: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  defense_stat: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  speed_stat: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  cargo_stat: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  special_abilities: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array di abilità speciali in formato JSON'
  },
  training_time: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Tempo di addestramento in minuti'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'mercenary_troops',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Definizione delle associazioni
MercenaryTroop.associate = (models) => {
  // Relazione con i costi delle risorse
  MercenaryTroop.hasMany(models.MercenaryTroopResourceCost, {
    foreignKey: 'mercenary_troop_id',
    as: 'costs'
  });

  // Relazione con le truppe mercenarie dei giocatori
  MercenaryTroop.hasMany(models.PlayerMercenaryTroop, {
    foreignKey: 'mercenary_troop_id',
    as: 'playerTroops'
  });
};

export default MercenaryTroop;