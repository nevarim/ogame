import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Territory = sequelize.define('Territory', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    region_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'regions',
            key: 'id'
        }
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    position_x: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    position_y: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    territory_type: {
        type: DataTypes.ENUM('plains', 'hills', 'forest', 'mountain', 'river', 'lake', 'ruins'),
        defaultValue: 'plains'
    },
    size: {
        type: DataTypes.ENUM('small', 'medium', 'large', 'huge'),
        defaultValue: 'medium'
    },
    controlling_race_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'races',
            key: 'id'
        }
    },
    controlling_player_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'players',
            key: 'id'
        }
    },
    is_neutral: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    metal_abundance: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 1.0
    },
    crystal_abundance: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 1.0
    },
    deuterium_abundance: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 1.0
    },
    has_special_resource: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    special_resource_type: {
        type: DataTypes.STRING(50),
        allowNull: true
    }
}, {
    tableName: 'territories',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            unique: true,
            fields: ['region_id', 'position_x', 'position_y']
        },
        {
            fields: ['controlling_player_id']
        },
        {
            fields: ['controlling_race_id']
        }
    ]
});

// Definizione delle associazioni
Territory.associate = (models) => {
  Territory.belongsTo(models.Region, {
    foreignKey: 'region_id',
    as: 'region'
  });
  
  Territory.hasMany(models.Settlement, {
    foreignKey: 'territory_id',
    as: 'settlements'
  });
  
  Territory.hasMany(models.TerritoryConnection, {
    foreignKey: 'territory_from_id',
    as: 'connectionsFrom'
  });
  
  Territory.hasMany(models.TerritoryConnection, {
    foreignKey: 'territory_to_id',
    as: 'connectionsTo'
  });
  
  Territory.hasMany(models.Expedition, {
    foreignKey: 'target_territory_id',
    as: 'expeditions'
  });
};

export default Territory;