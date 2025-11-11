import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Notification = sequelize.define('Notification', {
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
  type: {
    type: DataTypes.ENUM(
      'resource_update',
      'building_complete',
      'troop_complete',
      'research_complete',
      'attack',
      'alliance_message',
      'private_message',
      'system_announcement',
      'achievement_unlocked',
      'market_transaction',
      'territory_update',
      'building_completed',
      'training_completed',
      'combat_result',
      'resource_full',
      'attack_incoming',
      'general'
    ),
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  data: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: 'Additional data related to the notification'
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium'
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  read_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'When the notification should be automatically deleted'
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Category for filtering notifications'
  },
  action_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: 'URL to navigate when notification is clicked'
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'notifications'
});

// Definizione delle relazioni
Notification.associate = (models) => {
  Notification.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });
};

/**
 * Instance methods
 */
Notification.prototype.markAsRead = function() {
  this.is_read = true;
  this.read_at = new Date();
  return this.save();
};

Notification.prototype.isExpired = function() {
  return this.expires_at && new Date() > this.expires_at;
};

/**
 * Class methods
 */
Notification.createNotification = async function(notificationData) {
  try {
    const notification = await this.create(notificationData);
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

Notification.getUserNotifications = async function(userId, options = {}) {
  const {
    limit = 50,
    offset = 0,
    type = null,
    priority = null,
    isRead = null,
    category = null,
    includeExpired = false
  } = options;

  const whereClause = { player_id: userId };
  
  if (type) whereClause.type = type;
  if (priority) whereClause.priority = priority;
  if (isRead !== null) whereClause.is_read = isRead;
  if (category) whereClause.category = category;
  
  if (!includeExpired) {
    whereClause[sequelize.Op.or] = [
      { expires_at: null },
      { expires_at: { [sequelize.Op.gt]: new Date() } }
    ];
  }

  return await this.findAll({
    where: whereClause,
    order: [['created_at', 'DESC']],
    limit,
    offset
  });
};

Notification.getUnreadCount = async function(userId) {
  return await this.count({
    where: {
      player_id: userId,
      is_read: false,
      [sequelize.Op.or]: [
        { expires_at: null },
        { expires_at: { [sequelize.Op.gt]: new Date() } }
      ]
    }
  });
};

Notification.markAllAsRead = async function(userId) {
  return await this.update(
    { 
      is_read: true,
      read_at: new Date()
    },
    {
      where: {
        player_id: userId,
        is_read: false
      }
    }
  );
};

Notification.deleteExpired = async function() {
  return await this.destroy({
    where: {
      expires_at: {
        [sequelize.Op.lt]: new Date()
      }
    }
  });
};

Notification.deleteUserNotifications = async function(userId, notificationIds = null) {
  const whereClause = { player_id: userId };
  
  if (notificationIds && Array.isArray(notificationIds)) {
    whereClause.id = { [sequelize.Op.in]: notificationIds };
  }
  
  return await this.destroy({
    where: whereClause
  });
};

export default Notification;