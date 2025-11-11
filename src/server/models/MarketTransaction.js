import { sequelize, DataTypes } from '../config/database.js';

const MarketTransaction = sequelize.define('MarketTransaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  offer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'market_offers',
      key: 'id'
    }
  },
  seller_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  buyer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  transaction_type: {
    type: DataTypes.ENUM('resource', 'troop', 'magical_beast'),
    allowNull: false
  },
  // Dettagli di ciò che è stato scambiato
  exchanged_items: {
    type: DataTypes.JSON,
    allowNull: false,
    comment: 'JSON contenente i dettagli degli oggetti scambiati'
  },
  // Valore totale della transazione (calcolato)
  total_value: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true,
    comment: 'Valore totale stimato della transazione'
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'cancelled'),
    defaultValue: 'pending'
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'market_transactions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Definizione delle relazioni
MarketTransaction.associate = (models) => {
  MarketTransaction.belongsTo(models.MarketOffer, {
    foreignKey: 'offer_id',
    as: 'offer'
  });
  MarketTransaction.belongsTo(models.Player, {
    foreignKey: 'seller_id',
    as: 'seller'
  });
  MarketTransaction.belongsTo(models.Player, {
    foreignKey: 'buyer_id',
    as: 'buyer'
  });
};

export default MarketTransaction;