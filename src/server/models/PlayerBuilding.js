import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PlayerBuilding = sequelize.define('PlayerBuilding', {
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
  building_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'buildings',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  level: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  is_upgrading: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  upgrade_start_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  upgrade_end_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  position_x: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Posizione X dell\'edificio nella griglia della base'
  },
  position_y: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Posizione Y dell\'edificio nella griglia della base'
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
  tableName: 'player_buildings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['player_id', 'building_id'],
      name: 'unique_player_building'
    },
    {
      fields: ['player_id'],
      name: 'idx_player_buildings_player_id'
    },
    {
      fields: ['building_id'],
      name: 'idx_player_buildings_building_id'
    },
    {
      fields: ['is_upgrading'],
      name: 'idx_player_buildings_upgrading'
    },
    {
      fields: ['upgrade_end_time'],
      name: 'idx_player_buildings_upgrade_end'
    }
  ]
});

// Metodi di istanza
PlayerBuilding.prototype.isUpgradeComplete = function() {
  if (!this.is_upgrading || !this.upgrade_end_time) {
    return true;
  }
  return new Date() >= this.upgrade_end_time;
};

PlayerBuilding.prototype.getTimeRemaining = function() {
  if (!this.is_upgrading || !this.upgrade_end_time) {
    return 0;
  }
  const remaining = this.upgrade_end_time.getTime() - new Date().getTime();
  return Math.max(0, remaining);
};

PlayerBuilding.prototype.getUpgradeProgress = function() {
  if (!this.is_upgrading || !this.upgrade_start_time || !this.upgrade_end_time) {
    return 0;
  }
  
  const now = new Date();
  const totalTime = this.upgrade_end_time.getTime() - this.upgrade_start_time.getTime();
  const elapsedTime = now.getTime() - this.upgrade_start_time.getTime();
  
  if (elapsedTime <= 0) return 0;
  if (elapsedTime >= totalTime) return 100;
  
  return Math.round((elapsedTime / totalTime) * 100);
};

// Metodi statici
PlayerBuilding.findByPlayerAndBuilding = async function(playerId, buildingId) {
  return await this.findOne({
    where: {
      player_id: playerId,
      building_id: buildingId
    }
  });
};

PlayerBuilding.findUpgradingByPlayer = async function(playerId) {
  return await this.findAll({
    where: {
      player_id: playerId,
      is_upgrading: true
    },
    order: [['upgrade_end_time', 'ASC']]
  });
};

PlayerBuilding.findCompletedUpgrades = async function() {
  const now = new Date();
  return await this.findAll({
    where: {
      is_upgrading: true,
      upgrade_end_time: {
        [sequelize.Sequelize.Op.lte]: now
      }
    }
  });
};

// Definizione delle relazioni
PlayerBuilding.associate = (models) => {
  PlayerBuilding.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });
  PlayerBuilding.belongsTo(models.Building, {
    foreignKey: 'building_id',
    as: 'building'
  });
};

export default PlayerBuilding;