import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PrivateConversation = sequelize.define('PrivateConversation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  participant1_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  participant2_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  last_message_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  last_message_preview: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'private_conversations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['participant1_id', 'participant2_id']
    },
    {
      fields: ['participant1_id', 'last_message_at']
    },
    {
      fields: ['participant2_id', 'last_message_at']
    }
  ],
  validate: {
    participantsDifferent() {
      if (this.participant1_id === this.participant2_id) {
        throw new Error('I partecipanti devono essere diversi');
      }
    },
    participantsOrder() {
      if (this.participant1_id >= this.participant2_id) {
        throw new Error('participant1_id deve essere minore di participant2_id');
      }
    }
  }
});

// Definizione delle associazioni
PrivateConversation.associate = (models) => {
  // Una conversazione ha due partecipanti
  PrivateConversation.belongsTo(models.Player, {
    foreignKey: 'participant1_id',
    as: 'participant1'
  });
  
  PrivateConversation.belongsTo(models.Player, {
    foreignKey: 'participant2_id',
    as: 'participant2'
  });
  
  // Una conversazione ha molti messaggi
  PrivateConversation.hasMany(models.PrivateMessage, {
    foreignKey: 'conversation_id',
    as: 'messages'
  });
};

export default PrivateConversation;