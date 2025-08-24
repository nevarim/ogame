const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CreatureImage = sequelize.define('CreatureImage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  creatureId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'creatures',
      key: 'id'
    }
  },
  imageUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  promptUsato: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  modelloIA: {
    type: DataTypes.STRING,
    allowNull: false
  },
  parametriGenerazione: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  dataGenerazione: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  stato: {
    type: DataTypes.ENUM('in_generazione', 'completato', 'errore'),
    defaultValue: 'in_generazione'
  },
  metadati: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  tableName: 'creature_images',
  timestamps: true
});

// Definizione delle relazioni
CreatureImage.associate = (models) => {
  CreatureImage.belongsTo(models.Creature, {
    foreignKey: 'creatureId',
    as: 'creature'
  });
};

module.exports = CreatureImage;