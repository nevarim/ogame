import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Leaderboard = sequelize.define('Leaderboard', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  player_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'players',
      key: 'id'
    }
  },
  // Punteggio totale (somma di tutti i punteggi)
  total_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  // Punteggio militare (basato su truppe e creature)
  military_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  // Punteggio economico (basato su risorse e edifici)
  economic_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  // Punteggio ricerca (basato su ricerche completate)
  research_points: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  // Posizione nella classifica generale
  rank_total: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Posizione nella classifica militare
  rank_military: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Posizione nella classifica economica
  rank_economic: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Posizione nella classifica ricerca
  rank_research: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  // Timestamp ultimo aggiornamento
  last_updated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'leaderboards',
  timestamps: true,
  indexes: [
    {
      fields: ['player_id'],
      unique: true
    },
    {
      fields: ['total_points'],
      name: 'idx_total_points'
    },
    {
      fields: ['military_points'],
      name: 'idx_military_points'
    },
    {
      fields: ['economic_points'],
      name: 'idx_economic_points'
    },
    {
      fields: ['research_points'],
      name: 'idx_research_points'
    },
    {
      fields: ['rank_total'],
      name: 'idx_rank_total'
    },
    {
      fields: ['rank_military'],
      name: 'idx_rank_military'
    },
    {
      fields: ['rank_economic'],
      name: 'idx_rank_economic'
    },
    {
      fields: ['rank_research'],
      name: 'idx_rank_research'
    }
  ]
});

// Associazioni
Leaderboard.associate = (models) => {
  // Un record di classifica appartiene a un giocatore
  Leaderboard.belongsTo(models.Player, {
    foreignKey: 'player_id',
    as: 'player'
  });
};

// Metodi statici per calcolare i punteggi
Leaderboard.calculateMilitaryPoints = async (playerId) => {
  const { Player, PlayerTroop, PlayerMagicalBeast, PlayerMercenaryTroop } = sequelize.models;
  
  let militaryPoints = 0;
  
  try {
    // Calcola punti dalle truppe normali
    const troops = await PlayerTroop.findAll({
      where: { player_id: playerId },
      include: [{
        model: sequelize.models.Troop,
        as: 'troop'
      }]
    });
    
    for (const playerTroop of troops) {
      if (playerTroop.troop) {
        // Punti basati su attack_stat * quantità
        militaryPoints += (playerTroop.troop.attack_stat || 1) * playerTroop.quantity;
      }
    }
    
    // Calcola punti dalle creature magiche
    const beasts = await PlayerMagicalBeast.findAll({
      where: { player_id: playerId },
      include: [{
        model: sequelize.models.MagicalBeast,
        as: 'magicalBeast'
      }]
    });
    
    for (const playerBeast of beasts) {
      if (playerBeast.magicalBeast) {
        // Punti basati su attack_stat * quantità * 2 (le creature sono più potenti)
        militaryPoints += (playerBeast.magicalBeast.attack_stat || 1) * playerBeast.quantity * 2;
      }
    }
    
    // Calcola punti dai mercenari
    const mercenaries = await PlayerMercenaryTroop.findAll({
      where: { player_id: playerId },
      include: [{
        model: sequelize.models.MercenaryTroop,
        as: 'mercenaryTroop'
      }]
    });
    
    for (const playerMerc of mercenaries) {
      if (playerMerc.mercenaryTroop) {
        // Punti basati su attack_stat * quantità * 1.5 (i mercenari sono costosi)
        militaryPoints += Math.floor((playerMerc.mercenaryTroop.attack_stat || 1) * playerMerc.quantity * 1.5);
      }
    }
    
  } catch (error) {
    console.error('Errore nel calcolo dei punti militari:', error);
  }
  
  return militaryPoints;
};

Leaderboard.calculateEconomicPoints = async (playerId) => {
  const { PlayerResource, PlayerBuilding } = sequelize.models;
  
  let economicPoints = 0;
  
  try {
    // Calcola punti dalle risorse
    const resources = await PlayerResource.findAll({
      where: { player_id: playerId }
    });
    
    for (const resource of resources) {
      // Punti basati sulla quantità di risorse (diviso per 1000 per evitare numeri troppo grandi)
      economicPoints += Math.floor(resource.quantity / 1000);
    }
    
    // Calcola punti dagli edifici
    const buildings = await PlayerBuilding.findAll({
      where: { player_id: playerId },
      include: [{
        model: sequelize.models.Building,
        as: 'building'
      }]
    });
    
    for (const playerBuilding of buildings) {
      if (playerBuilding.building) {
        // Punti basati sul livello dell'edificio * moltiplicatore base
        const basePoints = playerBuilding.building.base_cost_gold || 100;
        economicPoints += playerBuilding.level * Math.floor(basePoints / 10);
      }
    }
    
  } catch (error) {
    console.error('Errore nel calcolo dei punti economici:', error);
  }
  
  return economicPoints;
};

Leaderboard.calculateResearchPoints = async (playerId) => {
  const { PlayerResearch } = sequelize.models;
  
  let researchPoints = 0;
  
  try {
    // Calcola punti dalle ricerche
    const researches = await PlayerResearch.findAll({
      where: { player_id: playerId },
      include: [{
        model: sequelize.models.Research,
        as: 'research'
      }]
    });
    
    for (const playerResearch of researches) {
      if (playerResearch.research) {
        // Punti basati sul livello della ricerca * costo base
        const basePoints = playerResearch.research.base_cost_gold || 50;
        researchPoints += playerResearch.level * Math.floor(basePoints / 5);
      }
    }
    
  } catch (error) {
    console.error('Errore nel calcolo dei punti ricerca:', error);
  }
  
  return researchPoints;
};

// Metodo per aggiornare tutti i punteggi di un giocatore
Leaderboard.updatePlayerPoints = async (playerId) => {
  try {
    const militaryPoints = await Leaderboard.calculateMilitaryPoints(playerId);
    const economicPoints = await Leaderboard.calculateEconomicPoints(playerId);
    const researchPoints = await Leaderboard.calculateResearchPoints(playerId);
    const totalPoints = militaryPoints + economicPoints + researchPoints;
    
    await Leaderboard.upsert({
      player_id: playerId,
      military_points: militaryPoints,
      economic_points: economicPoints,
      research_points: researchPoints,
      total_points: totalPoints,
      last_updated: new Date()
    });
    
    return {
      military_points: militaryPoints,
      economic_points: economicPoints,
      research_points: researchPoints,
      total_points: totalPoints
    };
  } catch (error) {
    console.error('Errore nell\'aggiornamento dei punti del giocatore:', error);
    throw error;
  }
};

// Metodo per aggiornare le classifiche
Leaderboard.updateRankings = async () => {
  try {
    // Aggiorna ranking totale
    await sequelize.query(`
      UPDATE leaderboards l1 
      SET rank_total = (
        SELECT COUNT(*) + 1 
        FROM leaderboards l2 
        WHERE l2.total_points > l1.total_points
      )
    `);
    
    // Aggiorna ranking militare
    await sequelize.query(`
      UPDATE leaderboards l1 
      SET rank_military = (
        SELECT COUNT(*) + 1 
        FROM leaderboards l2 
        WHERE l2.military_points > l1.military_points
      )
    `);
    
    // Aggiorna ranking economico
    await sequelize.query(`
      UPDATE leaderboards l1 
      SET rank_economic = (
        SELECT COUNT(*) + 1 
        FROM leaderboards l2 
        WHERE l2.economic_points > l1.economic_points
      )
    `);
    
    // Aggiorna ranking ricerca
    await sequelize.query(`
      UPDATE leaderboards l1 
      SET rank_research = (
        SELECT COUNT(*) + 1 
        FROM leaderboards l2 
        WHERE l2.research_points > l1.research_points
      )
    `);
    
  } catch (error) {
    console.error('Errore nell\'aggiornamento delle classifiche:', error);
    throw error;
  }
};

export default Leaderboard;