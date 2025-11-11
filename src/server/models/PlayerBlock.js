import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PlayerBlock = sequelize.define('PlayerBlock', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  blocker_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  blocked_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  reason: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'player_blocks',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      unique: true,
      fields: ['blocker_id', 'blocked_id']
    },
    {
      fields: ['blocker_id']
    },
    {
      fields: ['blocked_id']
    }
  ],
  validate: {
    cannotBlockSelf() {
      if (this.blocker_id === this.blocked_id) {
        throw new Error('Non puoi bloccare te stesso');
      }
    }
  }
});

// Definizione delle associazioni
PlayerBlock.associate = (models) => {
  // Un blocco ha un giocatore che blocca
  PlayerBlock.belongsTo(models.Player, {
    foreignKey: 'blocker_id',
    as: 'blocker'
  });
  
  // Un blocco ha un giocatore bloccato
  PlayerBlock.belongsTo(models.Player, {
    foreignKey: 'blocked_id',
    as: 'blocked'
  });
};

export default PlayerBlock;