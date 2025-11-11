import { Op } from 'sequelize';
import Troop from '../models/Troop.js';
import Race from '../models/Race.js';
import PlayerTroop from '../models/PlayerTroop.js';
import PlayerResource from '../models/PlayerResource.js';
import PlayerBuilding from '../models/PlayerBuilding.js';
import Building from '../models/Building.js';
import Resource from '../models/Resource.js';
import TroopTrainingCost from '../models/TroopTrainingCost.js';
import { verifyToken } from '../config/auth.js';

const getTroopsMetadata = async (req, res) => {
  try {
    const troops = await Troop.findAll({
      include: [
        {
          model: Race,
          as: 'race',
          attributes: ['name']
        },
        {
          model: TroopTrainingCost,
          as: 'trainingCosts',
          include: [{
            model: Resource,
            as: 'resource',
            attributes: ['id', 'name', 'tipo']
          }],
          attributes: ['base_cost', 'level_multiplier']
        }
      ],
      attributes: [
        'id',
        'name',
        'tipo',
        'training_time',
        'statistiche',
        'abilita_speciali',
        'requisiti_ricerca',
        'requisiti_edifici'
      ]
    });

    const formattedTroops = troops.map(troop => {
      // Costruisci l'oggetto costi dalle tabelle separate
      const costoRisorse = {};
      if (troop.trainingCosts) {
        troop.trainingCosts.forEach(cost => {
          costoRisorse[cost.resource.name.toLowerCase()] = cost.base_cost;
        });
      }

      return {
        id: troop.id,
        name: troop.name,
        race: troop.race.name,
        tipo: troop.tipo,
        costo: {
          risorse: costoRisorse,
          tempo: troop.training_time || 0
        },
        statistiche: {
          attacco: troop.statistiche.attacco,
          difesa: troop.statistiche.difesa,
          velocita: troop.statistiche.velocita,
          carico: troop.statistiche.carico
        },
        abilita_speciali: troop.abilita_speciali,
        requisiti: {
          ricerca: troop.requisiti_ricerca,
          edifici: troop.requisiti_edifici
        }
      };
    });

    res.json({
      success: true,
      data: formattedTroops
    });
  } catch (error) {
    console.error('Errore nel recupero dei metadati delle truppe:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Funzione per ottenere le truppe del giocatore
const getPlayerTroops = async (req, res) => {
  try {
    const playerId = req.user.id;

    const playerTroops = await PlayerTroop.findAll({
      where: { player_id: playerId },
      include: [{
        model: Troop,
        as: 'troop',
        include: [{
          model: Race,
          as: 'race',
          attributes: ['name']
        }]
      }]
    });

    const formattedTroops = playerTroops.map(pt => ({
      id: pt.troop.id,
      name: pt.troop.name,
      race: pt.troop.race.name,
      tipo: pt.troop.tipo,
      quantity: pt.quantity,
      in_training: pt.in_training,
      training_start_time: pt.training_start_time,
      training_end_time: pt.training_end_time,
      costo: pt.troop.costo,
      statistiche: pt.troop.statistiche,
      abilita_speciali: pt.troop.abilita_speciali
    }));

    res.json({
      success: true,
      data: formattedTroops
    });
  } catch (error) {
    console.error('Errore nel recupero delle truppe del giocatore:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Funzione per addestrare truppe
const trainTroops = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { troop_id, quantity } = req.body;

  if (!troop_id || !quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'ID truppa e quantità sono richiesti'
      });
    }

    // Verifica che la truppa esista
    const troop = await Troop.findByPk(troop_id);
    if (!troop) {
      return res.status(404).json({
        success: false,
        error: 'Truppa non trovata'
      });
    }

    // Verifica prerequisiti edifici
    if (troop.requisiti_edifici && troop.requisiti_edifici.length > 0) {
      for (const requisito of troop.requisiti_edifici) {
        const playerBuilding = await PlayerBuilding.findOne({
          where: {
            player_id: playerId,
            building_id: requisito.buildingId
          },
          include: [{
            model: Building,
            as: 'building'
          }]
        });

        if (!playerBuilding || playerBuilding.livello < requisito.livello) {
          return res.status(400).json({
            success: false,
            error: `Requisito edificio non soddisfatto: ${requisito.nome} livello ${requisito.livello}`
          });
        }
      }
    }

    // Usa il servizio della coda di addestramento
    const TroopTrainingQueueService = await import('../services/troopTrainingQueueService.js');
    const result = await TroopTrainingQueueService.default.addToQueue(playerId, troop_id, quantity);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    return res.status(201).json(result);
  } catch (error) {
    console.error('Errore nell\'addestramento truppe:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Funzione per completare l'addestramento
const completeTraining = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { troop_id } = req.body;

    const playerTroop = await PlayerTroop.findOne({
      where: {
        player_id: playerId,
        troop_id: troop_id
      }
    });

    if (!playerTroop || playerTroop.in_training === 0) {
      return res.status(404).json({
        success: false,
        error: 'Nessun addestramento in corso per questa truppa'
      });
    }

    const now = new Date();
    if (now < playerTroop.training_end_time) {
      return res.status(400).json({
        success: false,
        error: 'Addestramento non ancora completato'
      });
    }

    // Sposta truppe da in_training a quantity
    await playerTroop.update({
      quantity: playerTroop.quantity + playerTroop.in_training,
      in_training: 0,
      training_start_time: null,
      training_end_time: null
    });

    res.json({
      success: true,
      message: 'Addestramento completato',
      data: {
        troop_id: troop_id,
        nuovaQuantita: playerTroop.quantity + playerTroop.in_training
      }
    });
  } catch (error) {
    console.error('Errore nel completamento addestramento:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Funzione per calcolare la capacità totale delle caserme
const getBarracksCapacity = async (playerId) => {
  try {
    // Capacità base
    let totalCapacity = 5;
    
    // Trova tutte le caserme del giocatore
    const militaryBuildings = await PlayerBuilding.findAll({
      where: {
        player_id: playerId
      },
      include: [{
        model: Building,
        as: 'building',
        where: {
          type: 'military'
        }
      }]
    });
    
    // Calcola capacità aggiuntiva basata sui livelli degli edifici militari
    militaryBuildings.forEach(building => {
      const buildingName = building.building.name;
      const level = building.level;
      
      // Caserma Tattica: +3 capacità per livello
      if (buildingName === 'Caserma Tattica') {
        totalCapacity += level * 3;
      }
      // Campo di Addestramento Avanzato: +5 capacità per livello
      else if (buildingName === 'Campo di Addestramento Avanzato') {
        totalCapacity += level * 5;
      }
      // Altri edifici militari: +2 capacità per livello
      else {
        totalCapacity += level * 2;
      }
    });
    
    return totalCapacity;
  } catch (error) {
    console.error('Errore nel calcolo capacità caserme:', error);
    return 5; // Capacità base di fallback
  }
};

// Funzione per contare le truppe attualmente in addestramento
const getCurrentTrainingCount = async (playerId) => {
  try {
    const trainingTroops = await PlayerTroop.findAll({
      where: {
        player_id: playerId,
        in_training: {
          [Op.gt]: 0
        }
      }
    });
    
    let totalTraining = 0;
    trainingTroops.forEach(troop => {
      totalTraining += troop.in_training;
    });
    
    return totalTraining;
  } catch (error) {
    console.error('Errore nel conteggio truppe in addestramento:', error);
    return 0;
  }
};

// Funzione per ottenere le truppe disponibili per la razza del giocatore
const getAvailableTroops = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    // Importa Player per ottenere la razza del giocatore
    const { default: Player } = await import('../models/Player.js');
    
    // Ottieni la razza del giocatore
    const player = await Player.findByPk(playerId, {
      attributes: ['race_id']
    });
    
    if (!player) {
      return res.status(404).json({
        success: false,
        error: 'Giocatore non trovato'
      });
    }
    
    // Se il giocatore ha race_id 12 ("Nessuna Razza"), non ha truppe disponibili
    if (player.race_id === 12) {
      return res.json({
        success: true,
        data: [],
        message: 'Seleziona una razza per vedere le truppe disponibili'
      });
    }
    
    // Ottieni le truppe per la razza del giocatore
    const troops = await Troop.findAll({
      where: {
        race_id: player.race_id
      },
      include: [
        {
          model: Race,
          as: 'race',
          attributes: ['name', 'code']
        },
        {
          model: TroopTrainingCost,
          as: 'trainingCosts',
          include: [{
            model: Resource,
            as: 'resource',
            attributes: ['id', 'name', 'type']
          }]
        }
      ],
      attributes: [
        'id',
        'name',
        'tipo',
        'statistiche',
        'abilita_speciali',
        'requisiti_ricerca',
        'requisiti_edifici',
        'tempo_addestramento'
      ]
    });
    
    const formattedTroops = troops.map(troop => {
      const troopData = troop.toJSON();
      
      // Costruisci l'oggetto costo dinamicamente
      const costoRisorse = {};
      if (troopData.trainingCosts) {
        troopData.trainingCosts.forEach(cost => {
          if (cost.resource) {
            costoRisorse[cost.resource.name.toLowerCase()] = cost.base_cost;
          }
        });
      }
      
      return {
        id: troopData.id,
        name: troopData.name,
        race: troopData.race.name,
        raceCode: troopData.race.code,
        tipo: troopData.tipo,
        costo: {
          risorse: costoRisorse,
          tempo: troopData.tempo_addestramento || 60
        },
        statistiche: {
          attacco: troopData.statistiche.attacco,
          difesa: troopData.statistiche.difesa,
          velocita: troopData.statistiche.velocita,
          carico: troopData.statistiche.carico
        },
        abilita_speciali: troopData.abilita_speciali,
        requisiti: {
          ricerca: troopData.requisiti_ricerca,
          edifici: troopData.requisiti_edifici
        }
      };
    });
    
    res.json({
      success: true,
      data: formattedTroops
    });
  } catch (error) {
    console.error('Errore nel recupero delle truppe disponibili:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Funzione per ottenere la coda di addestramento
const getTrainingQueue = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const TroopTrainingQueueService = await import('../services/troopTrainingQueueService.js');
    const queue = await TroopTrainingQueueService.default.getTrainingQueue(playerId);
    
    res.json({
      success: true,
      data: queue
    });
  } catch (error) {
    console.error('Errore nel recupero della coda di addestramento:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Funzione per cancellare addestramento
const cancelTraining = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { trainingId } = req.params;
    const { quantity, refundResources = true } = req.body;
    
    if (!trainingId) {
      return res.status(400).json({
        success: false,
        error: 'ID addestramento richiesto'
      });
    }
    
    const TroopTrainingQueueService = await import('../services/troopTrainingQueueService.js');
    const result = await TroopTrainingQueueService.default.removeFromQueue(
      playerId, 
      parseInt(trainingId), 
      quantity || 1, 
      refundResources
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    console.error('Errore nella cancellazione addestramento:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Funzione per accelerare addestramento
const speedupTraining = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { trainingId } = req.params;
    const { speedupTime } = req.body;
    
    if (!trainingId || !speedupTime) {
      return res.status(400).json({
        success: false,
        error: 'ID addestramento e tempo di accelerazione richiesti'
      });
    }
    
    const TroopTrainingQueueService = await import('../services/troopTrainingQueueService.js');
    const result = await TroopTrainingQueueService.default.speedupTraining(
      playerId, 
      parseInt(trainingId), 
      speedupTime
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    console.error('Errore nell\'accelerazione addestramento:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

export {
  getTroopsMetadata,
  getPlayerTroops,
  getAvailableTroops,
  trainTroops,
  completeTraining,
  getTrainingQueue,
  cancelTraining,
  speedupTraining
};