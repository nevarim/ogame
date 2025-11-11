import express from 'express';
import MagicalBeast from '../models/MagicalBeast.js';
import PlayerMagicalBeast from '../models/PlayerMagicalBeast.js';
import MagicalBeastsResourceCost from '../models/MagicalBeastsResourceCost.js';
import MagicalBeastsMaintenanceCost from '../models/MagicalBeastsMaintenanceCost.js';
import Resource from '../models/Resource.js';
import { verifyToken } from '../config/auth.js';

/**
 * Ottiene tutti i magical beasts disponibili per la razza del giocatore
 */
export const getAvailableMagicalBeasts = async (req, res) => {
  try {
    const playerId = req.user.id;
    const raceId = req.user.race_id;

    const magicalBeasts = await MagicalBeast.findAll({
      where: {
        race_id: raceId
      },
      attributes: [
        'id', 'name', 'description', 'type', 'power_level',
        'combat_stats', 'magical_abilities', 'summon_time', 'duration', 'research_requirements'
      ],
      include: [
        {
          model: MagicalBeastsResourceCost,
          as: 'resourceCosts',
          include: [{
            model: Resource,
            as: 'resource',
            attributes: ['id', 'name', 'type']
          }]
        },
        {
          model: MagicalBeastsMaintenanceCost,
          as: 'maintenanceCosts',
          include: [{
            model: Resource,
            as: 'resource',
            attributes: ['id', 'name', 'type']
          }]
        }
      ]
    });

    // Costruisci gli oggetti costo dinamicamente
    const magicalBeastsWithCosts = magicalBeasts.map(beast => {
      const beastData = beast.toJSON();
      
      // Costruisci resource_cost
      const resource_cost = {};
      if (beastData.resourceCosts) {
        beastData.resourceCosts.forEach(cost => {
          if (cost.resource) {
            resource_cost[cost.resource.name] = cost.amount;
          }
        });
      }
      
      // Costruisci maintenance_cost
      const maintenance_cost = {};
      if (beastData.maintenanceCosts) {
        beastData.maintenanceCosts.forEach(cost => {
          if (cost.resource) {
            maintenance_cost[cost.resource.name] = cost.amount;
          }
        });
      }
      
      // Rimuovi le associazioni e aggiungi i costi costruiti
      delete beastData.resourceCosts;
      delete beastData.maintenanceCosts;
      beastData.resource_cost = resource_cost;
      beastData.maintenance_cost = maintenance_cost;
      
      return beastData;
    });

    res.json({
      success: true,
      data: magicalBeastsWithCosts
    });
  } catch (error) {
    console.error('Errore nel recupero dei magical beasts disponibili:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nel recupero dei magical beasts'
    });
  }
};

/**
 * Ottiene i magical beasts del giocatore
 */
export const getPlayerMagicalBeasts = async (req, res) => {
  try {
    const playerId = req.user.id;

    const playerMagicalBeasts = await PlayerMagicalBeast.findAll({
      where: {
        player_id: playerId
      },
      include: [{
        model: MagicalBeast,
        as: 'magicalBeast',
        attributes: [
          'id', 'name', 'description', 'type', 'power_level',
          'combat_stats', 'magical_abilities', 'summon_time', 'duration'
        ],
        include: [
          {
            model: MagicalBeastsResourceCost,
            as: 'resourceCosts',
            include: [{
              model: Resource,
              as: 'resource',
              attributes: ['id', 'name', 'type']
            }]
          },
          {
            model: MagicalBeastsMaintenanceCost,
            as: 'maintenanceCosts',
            include: [{
              model: Resource,
              as: 'resource',
              attributes: ['id', 'name', 'type']
            }]
          }
        ]
      }],
      order: [['created_at', 'ASC']]
    });

    // Costruisci gli oggetti costo dinamicamente per i magical beasts del giocatore
    const playerMagicalBeastsWithCosts = playerMagicalBeasts.map(playerBeast => {
      const playerBeastData = playerBeast.toJSON();
      
      if (playerBeastData.magicalBeast) {
        const beastData = playerBeastData.magicalBeast;
        
        // Costruisci resource_cost
        const resource_cost = {};
        if (beastData.resourceCosts) {
          beastData.resourceCosts.forEach(cost => {
            if (cost.resource) {
              resource_cost[cost.resource.name] = cost.amount;
            }
          });
        }
        
        // Costruisci maintenance_cost
        const maintenance_cost = {};
        if (beastData.maintenanceCosts) {
          beastData.maintenanceCosts.forEach(cost => {
            if (cost.resource) {
              maintenance_cost[cost.resource.name] = cost.amount;
            }
          });
        }
        
        // Rimuovi le associazioni e aggiungi i costi costruiti
        delete beastData.resourceCosts;
        delete beastData.maintenanceCosts;
        beastData.resource_cost = resource_cost;
        beastData.maintenance_cost = maintenance_cost;
      }
      
      return playerBeastData;
    });

    res.json({
      success: true,
      data: playerMagicalBeastsWithCosts
    });
  } catch (error) {
    console.error('Errore nel recupero dei magical beasts del giocatore:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nel recupero dei magical beasts del giocatore'
    });
  }
};

/**
 * Evoca un nuovo magical beast
 */
export const summonMagicalBeast = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { beastId, quantity = 1 } = req.body;

    if (!beastId) {
      return res.status(400).json({
        success: false,
        message: 'ID magical beast richiesto'
      });
    }

    // Verifica che il magical beast esista e sia disponibile per la razza del giocatore
    const magicalBeast = await MagicalBeast.findOne({
      where: {
        id: beastId,
        race_id: req.user.race_id
      }
    });

    if (!magicalBeast) {
      return res.status(404).json({
        success: false,
        message: 'Magical beast non trovato o non disponibile per la tua razza'
      });
    }

    // Verifica se il giocatore ha già questo magical beast
    let playerMagicalBeast = await PlayerMagicalBeast.findOne({
      where: {
        player_id: playerId,
        beast_id: beastId
      }
    });

    if (playerMagicalBeast) {
      // Aggiorna la quantità esistente
      playerMagicalBeast.quantity += quantity;
      await playerMagicalBeast.save();
    } else {
      // Crea nuovo record
      playerMagicalBeast = await PlayerMagicalBeast.create({
        player_id: playerId,
        beast_id: beastId,
        quantity: quantity,
        in_summoning: false
      });
    }

    // Ricarica con le associazioni
    const result = await PlayerMagicalBeast.findByPk(playerMagicalBeast.id, {
      include: [{
        model: MagicalBeast,
        as: 'magicalBeast'
      }]
    });

    res.json({
      success: true,
      message: 'Magical beast evocato con successo',
      data: result
    });
  } catch (error) {
    console.error('Errore nell\'evocazione del magical beast:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nell\'evocazione del magical beast'
    });
  }
};

/**
 * Ottiene i metadati di tutti i magical beasts per una razza specifica
 */
export const getMagicalBeastsMetadata = async (req, res) => {
  try {
    const raceId = req.user.race_id;

    const magicalBeasts = await MagicalBeast.findAll({
      where: {
        race_id: raceId
      },
      attributes: [
        'id', 'name', 'description', 'type', 'power_level',
        'combat_stats', 'magical_abilities', 'summon_time', 'duration', 'research_requirements'
      ],
      include: [
        {
          model: MagicalBeastsResourceCost,
          as: 'resourceCosts',
          include: [{
            model: Resource,
            as: 'resource',
            attributes: ['id', 'name', 'type']
          }]
        },
        {
          model: MagicalBeastsMaintenanceCost,
          as: 'maintenanceCosts',
          include: [{
            model: Resource,
            as: 'resource',
            attributes: ['id', 'name', 'type']
          }]
        }
      ],
      order: [['power_level', 'ASC'], ['name', 'ASC']]
    });

    // Costruisci gli oggetti costo dinamicamente per i metadati
    const magicalBeastsWithCosts = magicalBeasts.map(beast => {
      const beastData = beast.toJSON();
      
      // Costruisci resource_cost
      const resource_cost = {};
      if (beastData.resourceCosts) {
        beastData.resourceCosts.forEach(cost => {
          if (cost.resource) {
            resource_cost[cost.resource.name] = cost.amount;
          }
        });
      }
      
      // Costruisci maintenance_cost
      const maintenance_cost = {};
      if (beastData.maintenanceCosts) {
        beastData.maintenanceCosts.forEach(cost => {
          if (cost.resource) {
            maintenance_cost[cost.resource.name] = cost.amount;
          }
        });
      }
      
      // Rimuovi le associazioni e aggiungi i costi costruiti
      delete beastData.resourceCosts;
      delete beastData.maintenanceCosts;
      beastData.resource_cost = resource_cost;
      beastData.maintenance_cost = maintenance_cost;
      
      return beastData;
    });

    res.json({
      success: true,
      data: magicalBeastsWithCosts
    });
  } catch (error) {
    console.error('Errore nel recupero dei metadati dei magical beasts:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nel recupero dei metadati dei magical beasts'
    });
  }
};