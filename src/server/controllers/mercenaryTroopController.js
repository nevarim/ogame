import { Op } from 'sequelize';
import MercenaryTroop from '../models/MercenaryTroop.js';
import MercenaryTroopResourceCost from '../models/MercenaryTroopResourceCost.js';
import PlayerMercenaryTroop from '../models/PlayerMercenaryTroop.js';
import PlayerResource from '../models/PlayerResource.js';
import Resource from '../models/Resource.js';
import { verifyToken } from '../config/auth.js';

// Ottenere tutte le truppe mercenarie disponibili
const getAvailableMercenaryTroops = async (req, res) => {
  try {
    const mercenaryTroops = await MercenaryTroop.findAll({
      include: [{
        model: MercenaryTroopResourceCost,
        as: 'costs',
        include: [{
          model: Resource,
          as: 'resource',
          attributes: ['id', 'name', 'icon']
        }]
      }],
      attributes: [
        'id',
        'name',
        'mercenary_race',
        'tipo',
        'attack_stat',
        'defense_stat',
        'speed_stat',
        'cargo_stat',
        'special_abilities',
        'training_time',
        'description'
      ]
    });

    const formattedTroops = mercenaryTroops.map(troop => ({
      id: troop.id,
      name: troop.name,
      mercenary_race: troop.mercenary_race,
      tipo: troop.tipo,
      statistiche: {
        attacco: troop.attack_stat,
        difesa: troop.defense_stat,
        velocita: troop.speed_stat,
        carico: troop.cargo_stat
      },
      costo: {
        risorse: troop.costs.reduce((acc, cost) => {
          acc[cost.resource.name.toLowerCase()] = cost.base_cost;
          return acc;
        }, {}),
        tempo: troop.training_time
      },
      abilitaSpeciali: troop.special_abilities ? JSON.parse(troop.special_abilities) : [],
      description: troop.description
    }));

    // Raggruppa per razza mercenaria
    const groupedByRace = formattedTroops.reduce((acc, troop) => {
      if (!acc[troop.mercenary_race]) {
        acc[troop.mercenary_race] = {
          name: troop.mercenary_race.charAt(0).toUpperCase() + troop.mercenary_race.slice(1),
          troops: []
        };
      }
      acc[troop.mercenary_race].troops.push(troop);
      return acc;
    }, {});

    res.json({
      success: true,
      data: groupedByRace
    });
  } catch (error) {
    console.error('Errore nel recupero delle truppe mercenarie:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Ottenere le truppe mercenarie del giocatore
const getPlayerMercenaryTroops = async (req, res) => {
  try {
    // Il middleware verifyToken ha già verificato il token e impostato req.user
    const playerId = req.user.id;

    const playerMercenaryTroops = await PlayerMercenaryTroop.findAll({
      where: { player_id: playerId },
      include: [{
        model: MercenaryTroop,
        as: 'mercenaryTroop',
        attributes: [
          'id',
          'name',
          'mercenary_race',
          'tipo',
          'attack_stat',
          'defense_stat',
          'speed_stat',
          'cargo_stat',
          'special_abilities'
        ]
      }]
    });

    const formattedTroops = playerMercenaryTroops.map(playerTroop => ({
      id: playerTroop.mercenaryTroop.id,
      name: playerTroop.mercenaryTroop.name,
      mercenary_race: playerTroop.mercenaryTroop.mercenary_race,
      tipo: playerTroop.mercenaryTroop.tipo,
      quantity: playerTroop.quantity,
      statistiche: {
        attacco: playerTroop.mercenaryTroop.attack_stat,
        difesa: playerTroop.mercenaryTroop.defense_stat,
        velocita: playerTroop.mercenaryTroop.speed_stat,
        carico: playerTroop.mercenaryTroop.cargo_stat
      },
      abilitaSpeciali: playerTroop.mercenaryTroop.special_abilities ? 
        JSON.parse(playerTroop.mercenaryTroop.special_abilities) : []
    }));

    res.json({
      success: true,
      data: formattedTroops
    });
  } catch (error) {
    console.error('Errore nel recupero delle truppe mercenarie del giocatore:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Reclutare truppe mercenarie
const recruitMercenaryTroops = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, error: 'Token mancante' });
    }

    const decoded = verifyToken(token);
    const playerId = decoded.playerId;
    const { mercenaryTroopId, quantity } = req.body;

    if (!mercenaryTroopId || !quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'ID truppa mercenaria e quantità sono richiesti'
      });
    }

    // Verifica che la truppa mercenaria esista
    const mercenaryTroop = await MercenaryTroop.findByPk(mercenaryTroopId, {
      include: [{
        model: MercenaryTroopResourceCost,
        as: 'costs',
        include: [{
          model: Resource,
          as: 'resource'
        }]
      }]
    });

    if (!mercenaryTroop) {
      return res.status(404).json({
        success: false,
        error: 'Truppa mercenaria non trovata'
      });
    }

    // Verifica che il giocatore abbia abbastanza risorse
    const playerResources = await PlayerResource.findAll({
      where: { player_id: playerId },
      include: [{
        model: Resource,
        as: 'resource'
      }]
    });

    const resourceMap = playerResources.reduce((acc, pr) => {
      acc[pr.resource.id] = pr.quantity;
      return acc;
    }, {});

    // Calcola il costo totale
    const totalCosts = mercenaryTroop.costs.map(cost => ({
      resourceId: cost.resource_id,
      resourceName: cost.resource.name,
      totalCost: cost.base_cost * quantity
    }));

    // Verifica disponibilità risorse
    for (const cost of totalCosts) {
      const availableQuantity = resourceMap[cost.resourceId] || 0;
      if (availableQuantity < cost.totalCost) {
        return res.status(400).json({
          success: false,
          error: `Risorse insufficienti: ${cost.resourceName} (richiesto: ${cost.totalCost}, disponibile: ${availableQuantity})`
        });
      }
    }

    // Sottrai le risorse
    for (const cost of totalCosts) {
      await PlayerResource.decrement(
        'quantity',
        {
          by: cost.totalCost,
          where: {
            player_id: playerId,
            resource_id: cost.resourceId
          }
        }
      );
    }

    // Aggiungi o aggiorna le truppe mercenarie del giocatore
    const [playerMercenaryTroop, created] = await PlayerMercenaryTroop.findOrCreate({
      where: {
        player_id: playerId,
        mercenary_troop_id: mercenaryTroopId
      },
      defaults: {
        quantity: quantity
      }
    });

    if (!created) {
      await playerMercenaryTroop.increment('quantity', { by: quantity });
    }

    res.json({
      success: true,
      message: `${quantity} ${mercenaryTroop.name} reclutate con successo`,
      data: {
        troopName: mercenaryTroop.name,
        quantityRecruited: quantity,
        costsDeducted: totalCosts
      }
    });
  } catch (error) {
    console.error('Errore nel reclutamento delle truppe mercenarie:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Verificare se il giocatore può reclutare una truppa mercenaria
const canRecruitMercenaryTroop = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, error: 'Token mancante' });
    }

    const decoded = verifyToken(token);
    const playerId = decoded.playerId;
    const { mercenaryTroopId } = req.params;
    const { quantity = 1 } = req.query;

    const mercenaryTroop = await MercenaryTroop.findByPk(mercenaryTroopId, {
      include: [{
        model: MercenaryTroopResourceCost,
        as: 'costs',
        include: [{
          model: Resource,
          as: 'resource'
        }]
      }]
    });

    if (!mercenaryTroop) {
      return res.status(404).json({
        success: false,
        error: 'Truppa mercenaria non trovata'
      });
    }

    const playerResources = await PlayerResource.findAll({
      where: { player_id: playerId },
      include: [{
        model: Resource,
        as: 'resource'
      }]
    });

    const resourceMap = playerResources.reduce((acc, pr) => {
      acc[pr.resource.id] = pr.quantity;
      return acc;
    }, {});

    const canRecruit = mercenaryTroop.costs.every(cost => {
      const required = cost.base_cost * quantity;
      const available = resourceMap[cost.resource_id] || 0;
      return available >= required;
    });

    const resourceRequirements = mercenaryTroop.costs.map(cost => ({
      resource: cost.resource.name,
      required: cost.base_cost * quantity,
      available: resourceMap[cost.resource_id] || 0,
      sufficient: (resourceMap[cost.resource_id] || 0) >= (cost.base_cost * quantity)
    }));

    res.json({
      success: true,
      data: {
        canRecruit,
        resourceRequirements
      }
    });
  } catch (error) {
    console.error('Errore nella verifica del reclutamento:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

export {
  getAvailableMercenaryTroops,
  getPlayerMercenaryTroops,
  recruitMercenaryTroops,
  canRecruitMercenaryTroop
};