import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import Player from './Player.js';
import PlayerTroop from './PlayerTroop.js';

const Combat = sequelize.define('Combat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  attacker_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Player,
      key: 'id'
    }
  },
  defender_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Player,
      key: 'id'
    }
  },
  attacker_troops: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'Truppe dell\'attaccante con quantità'
  },
  defender_troops: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'Truppe del difensore con quantità'
  },
  battle_result: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Risultato della battaglia con perdite e bottino'
  },
  winner: {
    type: DataTypes.ENUM('attacker', 'defender', 'draw'),
    allowNull: true
  },
  loot: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Risorse saccheggiate dall\'attaccante'
  },
  status: {
    type: DataTypes.ENUM('pending', 'in_progress', 'completed'),
    defaultValue: 'pending'
  },
  started_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'combats',
  timestamps: true,
  indexes: [
    {
      fields: ['attacker_id']
    },
    {
      fields: ['defender_id']
    },
    {
      fields: ['status']
    }
  ]
});

// Associazioni
Combat.belongsTo(Player, { as: 'attacker', foreignKey: 'attacker_id' });
Combat.belongsTo(Player, { as: 'defender', foreignKey: 'defender_id' });

export default Combat;