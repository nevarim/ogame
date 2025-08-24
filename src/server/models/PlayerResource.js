import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PlayerResource = sequelize.define('PlayerResource', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  resource_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  quantita: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  produzione_oraria: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  capacita_massima: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  bonus_produzione: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  ultimo_aggiornamento: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'player_resources',
  timestamps: false
});

PlayerResource.associate = (models) => {
  PlayerResource.belongsTo(models.Resource, {
    foreignKey: 'resource_id'
  });
};

export default PlayerResource;