import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PrivateMessage = sequelize.define('PrivateMessage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  conversation_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'private_conversations',
      key: 'id'
    }
  },
  sender_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  receiver_id: {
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
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  read_at: {
    type: DataTypes.DATE,
    allowNull: true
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
  tableName: 'private_messages',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      fields: ['conversation_id', 'created_at']
    },
    {
      fields: ['sender_id']
    },
    {
      fields: ['receiver_id', 'is_read']
    },
    {
      fields: ['receiver_id', 'is_read', 'created_at']
    }
  ]
});

// Definizione delle associazioni
PrivateMessage.associate = (models) => {
  // Un messaggio appartiene a una conversazione
  PrivateMessage.belongsTo(models.PrivateConversation, {
    foreignKey: 'conversation_id',
    as: 'conversation'
  });
  
  // Un messaggio ha un mittente
  PrivateMessage.belongsTo(models.Player, {
    foreignKey: 'sender_id',
    as: 'sender'
  });
  
  // Un messaggio ha un destinatario
  PrivateMessage.belongsTo(models.Player, {
    foreignKey: 'receiver_id',
    as: 'receiver'
  });
};

export default PrivateMessage;