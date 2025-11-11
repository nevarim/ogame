import { sequelize, DataTypes } from '../config/database.js';

const Player = sequelize.define('Player', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  password_hash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  race_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    references: {
      model: 'races',
      key: 'id'
    }
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  experience_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('online', 'offline', 'in_battaglia'),
    defaultValue: 'offline'
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  is_Admin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'players',
  timestamps: false
});

// Definizione delle relazioni
Player.associate = (models) => {
  Player.belongsTo(models.Race, {
    foreignKey: 'race_id',
    as: 'race'
  });
  Player.hasMany(models.PlayerBuilding, {
    foreignKey: 'player_id',
    as: 'buildings'
  });
  Player.hasMany(models.PlayerResearch, {
    foreignKey: 'player_id',
    as: 'researches'
  });
  Player.hasMany(models.PlayerMagicalBeast, {
    foreignKey: 'player_id',
    as: 'magical_beasts'
  });
  Player.hasMany(models.PlayerResource, {
    foreignKey: 'player_id',
    as: 'resources'
  });
  Player.hasMany(models.PlayerTroop, {
    foreignKey: 'player_id',
    as: 'troops'
  });
  Player.hasOne(models.Leaderboard, {
    foreignKey: 'player_id',
    as: 'leaderboard'
  });
};

export default Player;