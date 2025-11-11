import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Player from './Player.js';
import Achievement from './Achievement.js';

const PlayerAchievement = sequelize.define('PlayerAchievement', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Player,
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  achievement_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Achievement,
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  progress: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Current progress towards achievement completion'
  },
  progress_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 100
    }
  },
  is_completed: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  points_earned: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  rewards_claimed: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  rewards_claimed_at: {
    type: DataTypes.DATE,
    allowNull: true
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
  tableName: 'player_achievements',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['player_id']
    },
    {
      fields: ['achievement_id']
    },
    {
      fields: ['player_id', 'achievement_id'],
      unique: true
    },
    {
      fields: ['is_completed']
    },
    {
      fields: ['completed_at']
    }
  ]
});

// Instance methods
PlayerAchievement.prototype.updateProgress = async function(newProgress) {
  this.progress = newProgress;
  
  // Calculate progress percentage based on achievement requirements
  const achievement = await Achievement.findByPk(this.achievement_id);
  if (achievement && achievement.requirements) {
    const percentage = this.calculateProgressPercentage(achievement.requirements, newProgress);
    this.progress_percentage = Math.min(100, Math.max(0, percentage));
    
    // Check if achievement is completed
    if (this.progress_percentage >= 100 && !this.is_completed) {
      this.is_completed = true;
      this.completed_at = new Date();
      this.points_earned = achievement.points;
    }
  }
  
  await this.save();
  return this;
};

PlayerAchievement.prototype.calculateProgressPercentage = function(requirements, progress) {
  if (!requirements || !progress) return 0;
  
  // Handle different types of requirements
  if (requirements.type === 'single_value') {
    const current = progress.value || 0;
    const target = requirements.target || 1;
    return (current / target) * 100;
  }
  
  if (requirements.type === 'multiple_conditions') {
    const conditions = requirements.conditions || [];
    let completedConditions = 0;
    
    conditions.forEach(condition => {
      const currentValue = progress[condition.key] || 0;
      if (currentValue >= condition.target) {
        completedConditions++;
      }
    });
    
    return (completedConditions / conditions.length) * 100;
  }
  
  return 0;
};

PlayerAchievement.prototype.claimRewards = async function() {
  if (!this.is_completed || this.rewards_claimed) {
    throw new Error('Cannot claim rewards: achievement not completed or already claimed');
  }
  
  this.rewards_claimed = true;
  this.rewards_claimed_at = new Date();
  await this.save();
  
  return this;
};

// Class methods
PlayerAchievement.getPlayerAchievements = async function(playerId, options = {}) {
  const whereClause = { player_id: playerId };
  
  if (options.completed !== undefined) {
    whereClause.is_completed = options.completed;
  }
  
  return await this.findAll({
    where: whereClause,
    include: [{
      model: Achievement,
      as: 'achievement'
    }],
    order: options.orderBy || [['completed_at', 'DESC'], ['created_at', 'DESC']]
  });
};

PlayerAchievement.getPlayerStats = async function(playerId) {
  const [total, completed, totalPoints] = await Promise.all([
    this.count({ where: { player_id: playerId } }),
    this.count({ where: { player_id: playerId, is_completed: true } }),
    this.sum('points_earned', { where: { player_id: playerId, is_completed: true } })
  ]);
  
  return {
    total_achievements: total,
    completed_achievements: completed,
    completion_rate: total > 0 ? (completed / total) * 100 : 0,
    total_points: totalPoints || 0
  };
};

PlayerAchievement.initializePlayerAchievements = async function(playerId) {
  const achievements = await Achievement.getActiveAchievements();
  const existingAchievements = await this.findAll({
    where: { player_id: playerId },
    attributes: ['achievement_id']
  });
  
  const existingIds = existingAchievements.map(pa => pa.achievement_id);
  const newAchievements = achievements.filter(a => !existingIds.includes(a.id));
  
  if (newAchievements.length > 0) {
    const playerAchievements = newAchievements.map(achievement => ({
      player_id: playerId,
      achievement_id: achievement.id,
      progress: {},
      progress_percentage: 0
    }));
    
    await this.bulkCreate(playerAchievements);
  }
  
  return newAchievements.length;
};

// Define associations
PlayerAchievement.belongsTo(Player, {
  foreignKey: 'player_id',
  as: 'player'
});

PlayerAchievement.belongsTo(Achievement, {
  foreignKey: 'achievement_id',
  as: 'achievement'
});

Player.hasMany(PlayerAchievement, {
  foreignKey: 'player_id',
  as: 'achievements'
});

Achievement.hasMany(PlayerAchievement, {
  foreignKey: 'achievement_id',
  as: 'player_achievements'
});

export default PlayerAchievement;