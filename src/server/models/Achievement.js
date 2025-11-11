import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Achievement = sequelize.define('Achievement', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  icon: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  category: {
    type: DataTypes.ENUM(
      'buildings',
      'military',
      'research',
      'resources',
      'exploration',
      'combat',
      'economy',
      'social',
      'special'
    ),
    allowNull: false,
    defaultValue: 'special'
  },
  type: {
    type: DataTypes.ENUM(
      'milestone',
      'progressive',
      'hidden',
      'rare',
      'legendary'
    ),
    allowNull: false,
    defaultValue: 'milestone'
  },
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard', 'extreme'),
    allowNull: false,
    defaultValue: 'medium'
  },
  points: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 10
  },
  requirements: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'JSON object defining achievement requirements'
  },
  rewards: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'JSON object defining achievement rewards'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  is_hidden: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  unlock_condition: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Conditions to unlock this achievement for viewing'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'achievements',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['category']
    },
    {
      fields: ['type']
    },
    {
      fields: ['difficulty']
    },
    {
      fields: ['is_active']
    }
  ]
});

// Class methods
Achievement.getByCategory = async function(category) {
  return await this.findAll({
    where: {
      category,
      is_active: true
    },
    order: [['points', 'ASC']]
  });
};

Achievement.getActiveAchievements = async function() {
  return await this.findAll({
    where: {
      is_active: true
    },
    order: [['category', 'ASC'], ['points', 'ASC']]
  });
};

Achievement.getVisibleAchievements = async function(playerLevel = 1) {
  return await this.findAll({
    where: {
      is_active: true,
      is_hidden: false
    },
    order: [['category', 'ASC'], ['points', 'ASC']]
  });
};

export default Achievement;