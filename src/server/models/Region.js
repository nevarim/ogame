import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Region = sequelize.define('Region', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    biome_type: {
        type: DataTypes.ENUM('forest', 'mountain', 'desert', 'plains', 'swamp', 'tundra', 'coastal'),
        defaultValue: 'plains'
    },
    climate: {
        type: DataTypes.ENUM('temperate', 'cold', 'hot', 'tropical', 'arctic'),
        defaultValue: 'temperate'
    },
    danger_level: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        validate: {
            min: 1,
            max: 10
        }
    },
    max_territories: {
        type: DataTypes.INTEGER,
        defaultValue: 50
    }
}, {
    tableName: 'regions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Definizione delle associazioni
Region.associate = (models) => {
  Region.hasMany(models.Territory, {
    foreignKey: 'region_id',
    as: 'territories'
  });
};

export default Region;