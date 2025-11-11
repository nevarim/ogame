import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const TerritoryConnection = sequelize.define('TerritoryConnection', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    territory_from_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'territories',
            key: 'id'
        }
    },
    territory_to_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'territories',
            key: 'id'
        }
    },
    connection_type: {
        type: DataTypes.ENUM('road', 'river', 'mountain_pass', 'bridge', 'portal'),
        defaultValue: 'road'
    },
    travel_time: {
        type: DataTypes.INTEGER,
        defaultValue: 60,
        comment: 'Tempo di viaggio in minuti',
        validate: {
            min: 1
        }
    },
    is_blocked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    tableName: 'territory_connections',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false, // Solo created_at per questa tabella
    indexes: [
        {
            unique: true,
            fields: ['territory_from_id', 'territory_to_id']
        },
        {
            fields: ['territory_from_id']
        },
        {
            fields: ['territory_to_id']
        }
    ]
});

// Definizione delle associazioni
TerritoryConnection.associate = (models) => {
  TerritoryConnection.belongsTo(models.Territory, {
    foreignKey: 'territory_from_id',
    as: 'fromTerritory'
  });
  
  TerritoryConnection.belongsTo(models.Territory, {
    foreignKey: 'territory_to_id',
    as: 'toTerritory'
  });
};

export default TerritoryConnection;