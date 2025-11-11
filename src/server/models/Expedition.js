import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Expedition = sequelize.define('Expedition', {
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
    from_settlement_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'settlements',
            key: 'id'
        }
    },
    target_territory_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'territories',
            key: 'id'
        }
    },
    target_settlement_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'settlements',
            key: 'id'
        }
    },
    expedition_type: {
        type: DataTypes.ENUM('explore', 'trade', 'attack', 'colonize', 'raid'),
        allowNull: false
    },
    army_composition: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Composizione dell\'esercito in formato JSON'
    },
    resources_carried: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Risorse trasportate in formato JSON'
    },
    departure_time: {
        type: DataTypes.DATE,
        allowNull: true
    },
    arrival_time: {
        type: DataTypes.DATE,
        allowNull: true
    },
    return_time: {
        type: DataTypes.DATE,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('preparing', 'traveling', 'arrived', 'returning', 'completed', 'failed'),
        defaultValue: 'preparing'
    },
    battle_result: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Risultato della battaglia se applicabile'
    },
    loot_gained: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Bottino ottenuto dalla spedizione'
    }
}, {
    tableName: 'expeditions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            fields: ['player_id']
        },
        {
            fields: ['status', 'arrival_time', 'return_time']
        },
        {
            fields: ['target_territory_id']
        }
    ]
});

// Definizione delle associazioni
Expedition.associate = (models) => {
  Expedition.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });
  
  Expedition.belongsTo(models.Settlement, {
    foreignKey: 'from_settlement_id',
    as: 'fromSettlement'
  });
  
  Expedition.belongsTo(models.Territory, {
    foreignKey: 'target_territory_id',
    as: 'targetTerritory'
  });
  
  Expedition.belongsTo(models.Settlement, {
    foreignKey: 'target_settlement_id',
    as: 'targetSettlement'
  });
};

export default Expedition;