import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Resource = sequelize.define('Resource', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  type: {
    type: DataTypes.ENUM(
      'legname_incantato',
      'minerale_runico', 
      'cristalli_magici',
      'monete_oro',
      'viveri_esotici',
      'conoscenza_arcana',
      'influsso_astrale',
      'essenza_spirituale'
    ),
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  imageUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  baseProduction: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    comment: 'Produzione base per ora'
  },
  productionMultiplier: {
    type: DataTypes.FLOAT,
    defaultValue: 1.0,
    comment: 'Moltiplicatore per calcolare incremento produzione'
  },
  stored: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    comment: 'Quantità attualmente immagazzinata'
  },
  capacity: {
    type: DataTypes.FLOAT,
    defaultValue: 1000,
    comment: 'Capacità massima di immagazzinamento'
  }
});

export default Resource;