import express from 'express';
import Building from '../models/Building.js';
import PlayerBuilding from '../models/PlayerBuilding.js';
import PlayerResource from '../models/PlayerResource.js';
import Resource from '../models/Resource.js';
import { verifyToken } from '../config/auth.js';
import { validateBuildingRequirements } from '../services/buildingValidationService.js';
import PrerequisiteService from '../services/prerequisiteService.js';

/**
 * Ottiene tutti gli edifici disponibili per la razza del giocatore
 */
export const getAvailableBuildings = async (req, res) => {
  try {
    const playerId = req.user.id;
    const raceId = req.user.race_id;

    const buildings = await Building.findAll({
      where: {
        race_id: raceId
      },
      attributes: [
        'id', 'name', 'type', 'description', 'max_level',
        'resource_production', 'resource_storage', 'combat_bonus',
        'build_time', 'requirements'
      ]
    });

    // Parse JSON fields to ensure they are objects
    const parsedBuildings = buildings.map(building => {
      const buildingData = building.toJSON();
      return {
        ...buildingData,
        resource_production: typeof buildingData.resource_production === 'string' 
          ? JSON.parse(buildingData.resource_production) 
          : buildingData.resource_production || {},
        resource_storage: typeof buildingData.resource_storage === 'string' 
          ? JSON.parse(buildingData.resource_storage) 
          : buildingData.resource_storage || {},
        combat_bonus: typeof buildingData.combat_bonus === 'string' 
          ? JSON.parse(buildingData.combat_bonus) 
          : buildingData.combat_bonus || {},
        requirements: typeof buildingData.requirements === 'string' 
          ? JSON.parse(buildingData.requirements) 
          : buildingData.requirements || { resources: {}, buildings: [] }
      };
    });

    res.json({
      success: true,
      data: parsedBuildings
    });
  } catch (error) {
    console.error('Errore nel recupero degli edifici disponibili:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nel recupero degli edifici'
    });
  }
};

/**
 * Ottiene gli edifici del giocatore
 */
export const getPlayerBuildings = async (req, res) => {
  try {
    const playerId = req.user.id;

    const playerBuildings = await PlayerBuilding.findAll({
      where: {
        player_id: playerId
      },
      include: [{
        model: Building,
        as: 'building',
        attributes: [
          'id', 'name', 'type', 'description', 'max_level',
          'resource_production', 'resource_storage', 'combat_bonus',
          'build_time'
        ]
      }],
      order: [['created_at', 'ASC']]
    });

    // Parse JSON fields in building data
    const parsedPlayerBuildings = playerBuildings.map(playerBuilding => {
      const playerBuildingData = playerBuilding.toJSON();
      if (playerBuildingData.building) {
        playerBuildingData.building = {
          ...playerBuildingData.building,
          resource_production: typeof playerBuildingData.building.resource_production === 'string' 
            ? JSON.parse(playerBuildingData.building.resource_production) 
            : playerBuildingData.building.resource_production || {},
          resource_storage: typeof playerBuildingData.building.resource_storage === 'string' 
            ? JSON.parse(playerBuildingData.building.resource_storage) 
            : playerBuildingData.building.resource_storage || {},
          combat_bonus: typeof playerBuildingData.building.combat_bonus === 'string' 
            ? JSON.parse(playerBuildingData.building.combat_bonus) 
            : playerBuildingData.building.combat_bonus || {}
        };
      }
      return playerBuildingData;
    });

    res.json({
      success: true,
      data: parsedPlayerBuildings
    });
  } catch (error) {
    console.error('Errore nel recupero degli edifici del giocatore:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nel recupero degli edifici del giocatore'
    });
  }
};

/**
 * Costruisce un nuovo edificio
 */
export const buildBuilding = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { buildingId } = req.body;

    if (!buildingId) {
      return res.status(400).json({
        success: false,
        message: 'ID edificio richiesto'
      });
    }

    // Verifica che l'edificio esista e sia disponibile per la razza del giocatore
    const building = await Building.findOne({
      where: {
        id: buildingId,
        race_id: req.user.race_id
      }
    });

    if (!building) {
      return res.status(404).json({
        success: false,
        message: 'Edificio non trovato o non disponibile per la tua razza'
      });
    }

    // Verifica se il giocatore ha già questo edificio
    const existingBuilding = await PlayerBuilding.findOne({
      where: {
        player_id: playerId,
        building_id: buildingId
      }
    });

    if (existingBuilding) {
      return res.status(400).json({
        success: false,
        message: 'Edificio già costruito. Usa l\'upgrade per migliorarlo.'
      });
    }

    // Verifica prerequisiti
    const prerequisiteCheck = await PrerequisiteService.validateBuildingPrerequisites(
      playerId, 
      buildingId
    );
    
    if (!prerequisiteCheck.canBuild) {
      return res.status(400).json({
        success: false,
        message: 'Prerequisiti non soddisfatti',
        missingRequirements: prerequisiteCheck.missingRequirements
      });
    }

    // Valida i prerequisiti
    const validationResult = await validateBuildingRequirements(
      playerId, 
      building, 
      1 // livello 1 per nuova costruzione
    );

    if (!validationResult.valid) {
      return res.status(400).json({
        success: false,
        message: validationResult.message
      });
    }

    // Verifica e sottrai le risorse necessarie
    const buildCost = building.build_cost || {};
    const playerResources = await PlayerResource.findAll({
      where: { player_id: playerId },
      include: [{
        model: Resource,
        as: 'resource',
        attributes: ['type']
      }]
    });

    // Controlla se il giocatore ha abbastanza risorse
    for (const [resourceType, cost] of Object.entries(buildCost)) {
      const playerResource = playerResources.find(
        pr => pr.resource && pr.resource.type === resourceType.toUpperCase()
      );

      if (!playerResource || playerResource.quantita < cost) {
        return res.status(400).json({
          success: false,
          message: `Risorse insufficienti: ${resourceType} (richiesto: ${cost}, disponibile: ${playerResource ? playerResource.quantita : 0})`
        });
      }
    }

    // Sottrai le risorse
    for (const [resourceType, cost] of Object.entries(buildCost)) {
      const playerResource = playerResources.find(
        pr => pr.resource && pr.resource.type === resourceType.toUpperCase()
      );
      
      if (playerResource) {
        playerResource.quantita -= cost;
        await playerResource.save();
      }
    }

    // Calcola il tempo di completamento
    const buildTime = building.build_time || 300; // 5 minuti di default
    const completionTime = new Date(Date.now() + buildTime * 1000);

    // Crea l'edificio del giocatore
    const playerBuilding = await PlayerBuilding.create({
      player_id: playerId,
      building_id: buildingId,
      level: 1,
      is_upgrading: true,
        upgrade_start_time: new Date(),
        upgrade_end_time: completionTime
    });

    res.status(201).json({
      success: true,
      message: 'Costruzione iniziata con successo',
      data: {
        playerBuilding,
        completionTime,
        buildTime
      }
    });
  } catch (error) {
    console.error('Errore nella costruzione dell\'edificio:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nella costruzione dell\'edificio'
    });
  }
};

/**
 * Aggiorna un edificio esistente
 */
export const upgradeBuilding = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { playerBuildingId } = req.body;

    if (!playerBuildingId) {
      return res.status(400).json({
        success: false,
        message: 'ID edificio del giocatore richiesto'
      });
    }

    // Trova l'edificio del giocatore
    const playerBuilding = await PlayerBuilding.findOne({
      where: {
        id: playerBuildingId,
        player_id: playerId
      },
      include: [{
        model: Building,
        as: 'building'
      }]
    });

    if (!playerBuilding) {
      return res.status(404).json({
        success: false,
        message: 'Edificio del giocatore non trovato'
      });
    }

    // Verifica se l'edificio è già in costruzione
    if (playerBuilding.is_upgrading) {
      return res.status(400).json({
        success: false,
        message: 'Edificio già in costruzione'
      });
    }

    // Verifica se l'edificio può essere aggiornato
    const currentLevel = playerBuilding.level;
    const maxLevel = playerBuilding.building.max_level;

    if (currentLevel >= maxLevel) {
      return res.status(400).json({
        success: false,
        message: 'Edificio già al livello massimo'
      });
    }

    const nextLevel = currentLevel + 1;

    // Verifica se l'edificio può essere aggiornato
    const upgradeCheck = await PrerequisiteService.canUpgradeBuilding(
      playerId, 
      playerBuilding.building_id
    );
    
    if (!upgradeCheck.canUpgrade) {
      return res.status(400).json({
        success: false,
        message: upgradeCheck.reason
      });
    }

    // Valida i prerequisiti per il prossimo livello
    const validationResult = await validateBuildingRequirements(
      playerId, 
      playerBuilding.building, 
      nextLevel
    );

    if (!validationResult.valid) {
      return res.status(400).json({
        success: false,
        message: validationResult.message
      });
    }

    // Calcola il costo per il prossimo livello
    const baseCost = playerBuilding.building.build_cost || {};
    const upgradeCost = {};
    
    // Il costo aumenta del 50% per ogni livello
    for (const [resourceType, baseCostValue] of Object.entries(baseCost)) {
      upgradeCost[resourceType] = Math.floor(baseCostValue * Math.pow(1.5, currentLevel));
    }

    // Verifica e sottrai le risorse necessarie
    const playerResources = await PlayerResource.findAll({
      where: { player_id: playerId },
      include: [{
        model: Resource,
        as: 'resource',
        attributes: ['type']
      }]
    });

    // Controlla se il giocatore ha abbastanza risorse
    for (const [resourceType, cost] of Object.entries(upgradeCost)) {
      const playerResource = playerResources.find(
        pr => pr.resource && pr.resource.type === resourceType.toUpperCase()
      );

      if (!playerResource || playerResource.quantita < cost) {
        return res.status(400).json({
          success: false,
          message: `Risorse insufficienti per l'upgrade: ${resourceType} (richiesto: ${cost}, disponibile: ${playerResource ? playerResource.quantita : 0})`
        });
      }
    }

    // Sottrai le risorse
    for (const [resourceType, cost] of Object.entries(upgradeCost)) {
      const playerResource = playerResources.find(
        pr => pr.resource && pr.resource.type === resourceType.toUpperCase()
      );
      
      if (playerResource) {
        playerResource.quantita -= cost;
        await playerResource.save();
      }
    }

    // Calcola il tempo di upgrade (aumenta del 25% per ogni livello)
    const baseBuildTime = playerBuilding.building.build_time || 300;
    const upgradeTime = Math.floor(baseBuildTime * Math.pow(1.25, currentLevel));
    const completionTime = new Date(Date.now() + upgradeTime * 1000);

    // Aggiorna l'edificio del giocatore
    playerBuilding.is_upgrading = true;
    playerBuilding.upgrade_start_time = new Date();
    playerBuilding.upgrade_end_time = completionTime;
    await playerBuilding.save();

    res.json({
      success: true,
      message: 'Upgrade iniziato con successo',
      data: {
        playerBuilding,
        nextLevel,
        upgradeCost,
        completionTime,
        upgradeTime
      }
    });
  } catch (error) {
    console.error('Errore nell\'upgrade dell\'edificio:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nell\'upgrade dell\'edificio'
    });
  }
};

/**
 * Completa la costruzione di un edificio (chiamata automatica o manuale)
 */
export const completeConstruction = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { playerBuildingId } = req.body;

    const playerBuilding = await PlayerBuilding.findOne({
      where: {
        id: playerBuildingId,
        player_id: playerId,
        is_upgrading: true
      }
    });

    if (!playerBuilding) {
      return res.status(404).json({
        success: false,
        message: 'Edificio in costruzione non trovato'
      });
    }

    // Verifica se la costruzione è completata
    const now = new Date();
    if (now < playerBuilding.upgrade_end_time) {
      return res.status(400).json({
        success: false,
        message: 'Costruzione non ancora completata',
        timeRemaining: playerBuilding.upgrade_end_time - now
      });
    }

    // Completa la costruzione
    if (playerBuilding.level === 0) {
      // Nuova costruzione
      playerBuilding.level = 1;
    } else {
      // Upgrade
      playerBuilding.level += 1;
    }
    
    playerBuilding.is_upgrading = false;
    playerBuilding.upgrade_start_time = null;
    playerBuilding.upgrade_end_time = null;
    await playerBuilding.save();

    res.json({
      success: true,
      message: 'Costruzione completata con successo',
      data: playerBuilding
    });
  } catch (error) {
    console.error('Errore nel completamento della costruzione:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nel completamento della costruzione'
    });
  }
};

/**
 * Ottiene lo stato delle costruzioni in corso
 */
export const getConstructionStatus = async (req, res) => {
  try {
    const playerId = req.user.id;

    const constructingBuildings = await PlayerBuilding.findAll({
      where: {
        player_id: playerId,
        is_upgrading: true
      },
      include: [{
        model: Building,
        as: 'building',
        attributes: ['name', 'type']
      }],
      order: [['upgrade_end_time', 'ASC']]
    });

    const now = new Date();
    const constructionQueue = constructingBuildings.map(pb => ({
      id: pb.id,
      building: pb.building,
      currentLevel: pb.level,
      targetLevel: pb.level === 0 ? 1 : pb.level + 1,
      constructionStart: pb.upgrade_start_time,
        constructionEnd: pb.upgrade_end_time,
        timeRemaining: Math.max(0, pb.upgrade_end_time - now),
        isCompleted: now >= pb.upgrade_end_time
    }));

    res.json({
      success: true,
      data: constructionQueue
    });
  } catch (error) {
    console.error('Errore nel recupero dello stato delle costruzioni:', error);
    res.status(500).json({
      success: false,
      message: 'Errore del server nel recupero dello stato delle costruzioni'
    });
  }
};

/**
 * Ottiene i prerequisiti di un edificio
 */
export const getBuildingPrerequisites = async (req, res) => {
  try {
    const { buildingId } = req.params;
    
    if (!buildingId) {
      return res.status(400).json({
        success: false,
        message: 'ID edificio richiesto'
      });
    }
    
    const prerequisites = await PrerequisiteService.getBuildingPrerequisites(
      parseInt(buildingId)
    );
    
    if (prerequisites.error) {
      return res.status(404).json({
        success: false,
        message: prerequisites.error
      });
    }
    
    res.json({
      success: true,
      data: prerequisites
    });
    
  } catch (error) {
    console.error('Errore nel recupero dei prerequisiti:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Verifica se un giocatore può costruire un edificio
 */
export const canBuildBuilding = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { buildingId } = req.params;
    
    if (!buildingId) {
      return res.status(400).json({
        success: false,
        message: 'ID edificio richiesto'
      });
    }
    
    // Verifica prerequisiti
    const prerequisiteCheck = await PrerequisiteService.validateBuildingPrerequisites(
      playerId, 
      parseInt(buildingId)
    );
    
    // Verifica risorse
    const canAfford = await validateBuildingRequirements(
      playerId, 
      { id: parseInt(buildingId) }, 
      1
    );
    
    res.json({
      success: true,
      data: {
        canBuild: prerequisiteCheck.canBuild && canAfford.valid,
        prerequisites: {
          satisfied: prerequisiteCheck.canBuild,
          missing: prerequisiteCheck.missingRequirements
        },
        resources: {
          affordable: canAfford.valid,
          message: canAfford.message
        }
      }
    });
    
  } catch (error) {
    console.error('Errore nella verifica costruibilità:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

export default {
  getAvailableBuildings,
  getPlayerBuildings,
  buildBuilding,
  upgradeBuilding,
  completeConstruction,
  getConstructionStatus,
  getBuildingPrerequisites,
  canBuildBuilding
};