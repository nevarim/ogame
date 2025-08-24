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
    }
  },
  buildingId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'buildings',
      key: 'id'
    }
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  is_upgrading: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  upgrade_start_time: {
    type: DataTypes.DATE
  },
  upgrade_end_time: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'player_buildings',
  timestamps: true
});

export default PlayerBuilding;