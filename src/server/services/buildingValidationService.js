import PlayerBuilding from '../models/PlayerBuilding.js';
import Building from '../models/Building.js';
import PlayerResource from '../models/PlayerResource.js';
import Resource from '../models/Resource.js';

/**
 * Valida se un giocatore può costruire o aggiornare un edificio
 * @param {number} playerId - ID del giocatore
 * @param {Object} building - Oggetto edificio dal database
 * @param {number} targetLevel - Livello target dell'edificio
 * @returns {Object} - Risultato della validazione
 */
export const validateBuildingRequirements = async (playerId, building, targetLevel) => {
  try {
    // Verifica se l'edificio ha prerequisiti
    const requirements = building.requirements || {};
    
    if (!requirements || Object.keys(requirements).length === 0) {
      return {
        valid: true,
        message: 'Nessun prerequisito richiesto'
      };
    }

    // Ottieni tutti gli edifici del giocatore
    const playerBuildings = await PlayerBuilding.findAll({
      where: {
        player_id: playerId
      },
      include: [{
        model: Building,
        as: 'building',
        attributes: ['id', 'name', 'type']
      }]
    });

    // Verifica i prerequisiti degli edifici
    if (requirements.buildings) {
      for (const [buildingType, requiredLevel] of Object.entries(requirements.buildings)) {
        const playerBuilding = playerBuildings.find(
          pb => pb.building && pb.building.type === buildingType
        );

        if (!playerBuilding) {
          return {
            valid: false,
            message: `Prerequisito mancante: ${buildingType} livello ${requiredLevel}`
          };
        }

        if (playerBuilding.level < requiredLevel) {
          return {
            valid: false,
            message: `Prerequisito insufficiente: ${buildingType} livello ${playerBuilding.level}/${requiredLevel}`
          };
        }
      }
    }

    // Verifica i prerequisiti delle ricerche (se implementate in futuro)
    if (requirements.research) {
      // TODO: Implementare quando il sistema di ricerca sarà disponibile
      console.log('Prerequisiti di ricerca non ancora implementati');
    }

    // Verifica i prerequisiti delle risorse (per edifici speciali)
    if (requirements.resources) {
      const playerResources = await PlayerResource.findAll({
        where: { player_id: playerId },
        include: [{
          model: Resource,
          as: 'resource',
          attributes: ['type']
        }]
      });

      for (const [resourceType, requiredAmount] of Object.entries(requirements.resources)) {
        const playerResource = playerResources.find(
          pr => pr.resource && pr.resource.type === resourceType.toUpperCase()
        );

        if (!playerResource || playerResource.quantita < requiredAmount) {
          return {
            valid: false,
            message: `Risorse insufficienti: ${resourceType} (richiesto: ${requiredAmount}, disponibile: ${playerResource ? playerResource.quantita : 0})`
          };
        }
      }
    }

    // Verifica prerequisiti di livello (alcuni edifici richiedono altri edifici a livelli specifici)
    if (requirements.level_requirements) {
      for (const [buildingId, requiredLevel] of Object.entries(requirements.level_requirements)) {
        const playerBuilding = playerBuildings.find(
          pb => pb.building_id === parseInt(buildingId)
        );

        if (!playerBuilding || playerBuilding.level < requiredLevel) {
          const buildingInfo = await Building.findByPk(buildingId, {
            attributes: ['name']
          });
          
          return {
            valid: false,
            message: `Prerequisito mancante: ${buildingInfo ? buildingInfo.name : 'Edificio'} livello ${requiredLevel}`
          };
        }
      }
    }

    return {
      valid: true,
      message: 'Tutti i prerequisiti soddisfatti'
    };

  } catch (error) {
    console.error('Errore nella validazione dei prerequisiti:', error);
    return {
      valid: false,
      message: 'Errore nella validazione dei prerequisiti'
    };
  }
};

/**
 * Calcola il costo di costruzione/upgrade di un edificio
 * @param {Object} building - Oggetto edificio dal database
 * @param {number} currentLevel - Livello attuale dell'edificio
 * @param {number} targetLevel - Livello target dell'edificio
 * @returns {Object} - Costo calcolato
 */
export const calculateBuildingCost = (building, currentLevel = 0, targetLevel = 1) => {
  const baseCost = building.build_cost || {};
  const cost = {};
  
  // Il costo aumenta del 50% per ogni livello
  const multiplier = Math.pow(1.5, currentLevel);
  
  for (const [resourceType, baseCostValue] of Object.entries(baseCost)) {
    cost[resourceType] = Math.floor(baseCostValue * multiplier);
  }
  
  return cost;
};

/**
 * Calcola il tempo di costruzione/upgrade di un edificio
 * @param {Object} building - Oggetto edificio dal database
 * @param {number} currentLevel - Livello attuale dell'edificio
 * @param {number} targetLevel - Livello target dell'edificio
 * @returns {number} - Tempo in secondi
 */
export const calculateBuildingTime = (building, currentLevel = 0, targetLevel = 1) => {
  const baseBuildTime = building.build_time || 300; // 5 minuti di default
  
  // Il tempo aumenta del 25% per ogni livello
  const multiplier = Math.pow(1.25, currentLevel);
  
  return Math.floor(baseBuildTime * multiplier);
};

/**
 * Verifica se un giocatore può permettersi un edificio
 * @param {number} playerId - ID del giocatore
 * @param {Object} cost - Costo dell'edificio
 * @returns {Object} - Risultato della verifica
 */
export const canAffordBuilding = async (playerId, cost) => {
  try {
    const playerResources = await PlayerResource.findAll({
      where: { player_id: playerId },
      include: [{
        model: Resource,
        as: 'resource',
        attributes: ['type']
      }]
    });

    const missingResources = [];

    for (const [resourceType, requiredAmount] of Object.entries(cost)) {
      const playerResource = playerResources.find(
        pr => pr.resource && pr.resource.type === resourceType.toUpperCase()
      );

      const available = playerResource ? playerResource.quantita : 0;
      
      if (available < requiredAmount) {
        missingResources.push({
          type: resourceType,
          required: requiredAmount,
          available: available,
          missing: requiredAmount - available
        });
      }
    }

    return {
      canAfford: missingResources.length === 0,
      missingResources: missingResources
    };

  } catch (error) {
    console.error('Errore nella verifica delle risorse:', error);
    return {
      canAfford: false,
      missingResources: [],
      error: 'Errore nella verifica delle risorse'
    };
  }
};

/**
 * Verifica se un giocatore ha edifici in costruzione
 * @param {number} playerId - ID del giocatore
 * @returns {Object} - Informazioni sulle costruzioni in corso
 */
export const getConstructionStatus = async (playerId) => {
  try {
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
    const constructions = constructingBuildings.map(pb => ({
      id: pb.id,
      building: pb.building,
      currentLevel: pb.level,
      targetLevel: pb.level === 0 ? 1 : pb.level + 1,
      constructionStart: pb.upgrade_start_time,
        constructionEnd: pb.upgrade_end_time,
        timeRemaining: Math.max(0, pb.upgrade_end_time - now),
        isCompleted: now >= pb.upgrade_end_time,
      progress: pb.getConstructionProgress()
    }));

    return {
      hasConstructions: constructions.length > 0,
      constructions: constructions,
      queueLength: constructions.length
    };

  } catch (error) {
    console.error('Errore nel recupero dello stato delle costruzioni:', error);
    return {
      hasConstructions: false,
      constructions: [],
      queueLength: 0,
      error: 'Errore nel recupero dello stato delle costruzioni'
    };
  }
};

export default {
  validateBuildingRequirements,
  calculateBuildingCost,
  calculateBuildingTime,
  canAffordBuilding,
  getConstructionStatus
};