import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const MercenaryTroopResourceCost = sequelize.define('MercenaryTroopResourceCost', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  mercenary_troop_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'mercenary_troops',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  resource_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'resources',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  base_cost: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  }
}, {
  tableName: 'mercenary_troops_resource_cost',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['mercenary_troop_id', 'resource_id']
    },
    {
      fields: ['mercenary_troop_id']
    },
    {
      fields: ['resource_id']
    }
  ]
});

// Definizione delle associazioni
MercenaryTroopResourceCost.associate = (models) => {
  // Relazione con le truppe mercenarie
  MercenaryTroopResourceCost.belongsTo(models.MercenaryTroop, {
    foreignKey: 'mercenary_troop_id',
    as: 'mercenaryTroop'
  });

  // Relazione con le risorse
  MercenaryTroopResourceCost.belongsTo(models.Resource, {
    foreignKey: 'resource_id',
    as: 'resource'
  });
};

export default MercenaryTroopResourceCost;