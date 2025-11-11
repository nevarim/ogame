import { Sequelize, DataTypes } from 'sequelize';

const sequelize = new Sequelize('waynar', 'waynar_user', 'Passw0rd', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

export { sequelize, DataTypes };