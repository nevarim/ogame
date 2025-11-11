import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Settlement = sequelize.define('Settlement', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    territory_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'territories',
            key: 'id'
        }
    },
    player_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'players',
            key: 'id'
        }
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    settlement_type: {
        type: DataTypes.ENUM('village', 'town', 'city', 'fortress', 'outpost', 'capital'),
        defaultValue: 'village'
    },
    level: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        validate: {
            min: 1
        }
    },
    population: {
        type: DataTypes.INTEGER,
        defaultValue: 100,
        validate: {
            min: 0
        }
    },
    max_population: {
        type: DataTypes.INTEGER,
        defaultValue: 1000,
        validate: {
            min: 100
        }
    },
    walls_level: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    garrison_size: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    is_capital: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    is_under_siege: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    tableName: 'settlements',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            fields: ['territory_id']
        },
        {
            fields: ['player_id']
        },
        {
            fields: ['settlement_type']
        }
    ]
});

// Definizione delle associazioni
Settlement.associate = (models) => {
  Settlement.belongsTo(models.Territory, {
    foreignKey: 'territory_id',
    as: 'territory'
  });
  
  Settlement.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });
  
  Settlement.hasMany(models.Expedition, {
    foreignKey: 'from_settlement_id',
    as: 'expeditionsFrom'
  });
  
  Settlement.hasMany(models.Expedition, {
    foreignKey: 'target_settlement_id',
    as: 'expeditionsTo'
  });
};

export default Settlement;