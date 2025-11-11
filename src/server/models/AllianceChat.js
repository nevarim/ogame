import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const AllianceChat = sequelize.define('AllianceChat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  alliance_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'alliances',
      key: 'id'
    }
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 2000] // Limite messaggio
    }
  },
  message_type: {
    type: DataTypes.ENUM('text', 'system', 'announcement'),
    defaultValue: 'text'
  },
  is_edited: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  edited_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'alliance_chat',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      fields: ['alliance_id', 'created_at']
    },
    {
      fields: ['player_id']
    },
    {
      fields: ['alliance_id', 'message_type']
    }
  ]
});

// Definizione delle associazioni
AllianceChat.associate = (models) => {
  // Un messaggio di chat appartiene a un'alleanza
  AllianceChat.belongsTo(models.Alliance, {
    foreignKey: 'alliance_id',
    as: 'alliance'
  });
  
  // Un messaggio di chat appartiene a un giocatore
  AllianceChat.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });
};

export default AllianceChat;