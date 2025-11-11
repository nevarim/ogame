import { sequelize, DataTypes } from '../config/database.js';

const MarketOffer = sequelize.define('MarketOffer', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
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
    allowNull: true,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  offer_type: {
    type: DataTypes.ENUM('resource', 'troop', 'magical_beast'),
    allowNull: false
  },
  // Risorse offerte
  offered_resource_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'resources',
      key: 'id'
    }
  },
  offered_quantity: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true
  },
  // Truppe offerte
  offered_troop_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'troops',
      key: 'id'
    }
  },
  offered_troop_quantity: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Bestie magiche offerte
  offered_beast_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'magical_beasts',
      key: 'id'
    }
  },
  offered_beast_quantity: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Risorse richieste
  requested_resource_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'resources',
      key: 'id'
    }
  },
  requested_quantity: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true
  },
  // Truppe richieste
  requested_troop_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'troops',
      key: 'id'
    }
  },
  requested_troop_quantity: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Bestie magiche richieste
  requested_beast_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'magical_beasts',
      key: 'id'
    }
  },
  requested_beast_quantity: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'completed', 'cancelled', 'expired'),
    defaultValue: 'active'
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'market_offers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Definizione delle relazioni
MarketOffer.associate = (models) => {
  MarketOffer.belongsTo(models.Player, {
    foreignKey: 'seller_id',
    as: 'seller'
  });
  MarketOffer.belongsTo(models.Player, {
    foreignKey: 'buyer_id',
    as: 'buyer'
  });
  MarketOffer.belongsTo(models.Resource, {
    foreignKey: 'offered_resource_id',
    as: 'offeredResource'
  });
  MarketOffer.belongsTo(models.Resource, {
    foreignKey: 'requested_resource_id',
    as: 'requestedResource'
  });
  MarketOffer.belongsTo(models.Troop, {
    foreignKey: 'offered_troop_id',
    as: 'offeredTroop'
  });
  MarketOffer.belongsTo(models.Troop, {
    foreignKey: 'requested_troop_id',
    as: 'requestedTroop'
  });
  MarketOffer.belongsTo(models.MagicalBeast, {
    foreignKey: 'offered_beast_id',
    as: 'offeredBeast'
  });
  MarketOffer.belongsTo(models.MagicalBeast, {
    foreignKey: 'requested_beast_id',
    as: 'requestedBeast'
  });
};

export default MarketOffer;