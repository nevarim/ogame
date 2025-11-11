import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Race = sequelize.define('Race', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  code: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  playable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  traits: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '{}',
    get() {
      try {
        const rawValue = this.getDataValue('traits');
        return rawValue ? JSON.parse(rawValue) : {};
      } catch (error) {
        console.error('Errore durante il parsing dei tratti:', error);
        return {};
      }
    },
    set(value) {
      try {
        const validatedValue = typeof value === 'string' ? JSON.parse(value) : value;
        if (!validatedValue || typeof validatedValue !== 'object') {
          throw new Error('I tratti devono essere un oggetto valido');
        }
        this.setDataValue('traits', JSON.stringify(validatedValue));
      } catch (error) {
        throw new Error('Errore durante la validazione dei tratti: ' + error.message);
      }
    }
  }
}, {
  tableName: 'races',
  timestamps: false
});

export default Race;