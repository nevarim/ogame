import Research from '../models/Research.js';
import Player from '../models/Player.js';
import PlayerResearch from '../models/PlayerResearch.js';
import ResearchCost from '../models/ResearchCost.js';
import Resource from '../models/Resource.js';
import PlayerResource from '../models/PlayerResource.js';
import PlayerBuilding from '../models/PlayerBuilding.js';
import Building from '../models/Building.js';
import researchData from '../config/researchData.js';

// Mappatura degli ID delle razze ai nomi usati in researchData
const raceIdToName = {
  1: 'umani',
  2: 'elfi', 
  3: 'nani',
  4: 'halfling',
  5: 'gnomi',
  6: 'mezzelfi',
  7: 'mezzorchi'
};

/**
 * Calcola il costo di una ricerca per un livello specifico
 * @route GET /api/research/:researchId/cost/:level
 * @access Private
 */
export const calculateResearchCost = async (req, res) => {
  try {
    const { researchId, level } = req.params;
    
    const costs = await ResearchCost.findAll({
      where: { research_id: researchId },
      include: [{
        model: Resource,
        as: 'resource'
      }]
    });
    
    if (costs.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Costi ricerca non trovati'
      });
    }
    
    const calculatedCosts = costs.map(cost => ({
      resource: cost.resource,
      amount: Math.floor(cost.base_cost * Math.pow(cost.level_multiplier, level - 1))
    }));
    
    res.json({
      success: true,
      data: calculatedCosts
    });
  } catch (error) {
    console.error('Errore nel calcolo del costo della ricerca:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene tutte le ricerche disponibili per la razza del giocatore
 * @route GET /api/research/available
 * @access Private
 */
export const getAvailableResearches = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    // Ottieni il giocatore con la sua razza
    const player = await Player.findByPk(playerId, {
      attributes: ['id', 'race_id']
    });
    
    if (!player) {
      return res.status(404).json({
        success: false,
        error: 'Giocatore non trovato'
      });
    }
    
    // Ottieni le ricerche disponibili per la razza del giocatore
    const availableResearches = await Research.findAll({
      where: {
        race_id: player.race_id
      },
      include: [
        {
          model: ResearchCost,
          as: 'costs',
          include: [{
            model: Resource,
            as: 'resource'
          }]
        }
      ],
      order: [['name', 'ASC']]
    });
    
    // Ottieni i dati delle ricerche dal file di configurazione
    const raceName = raceIdToName[player.race_id];
    const raceResearchData = researchData[raceName];
    
    if (!raceResearchData) {
      return res.status(404).json({
        success: false,
        error: 'Dati ricerca non trovati per questa razza'
      });
    }
    
    // Organizza le ricerche per categoria
    const researchesByCategory = {};
    
    Object.keys(raceResearchData).forEach(category => {
      researchesByCategory[category] = raceResearchData[category].map(researchInfo => {
        // Trova la ricerca corrispondente nel database
        const dbResearch = availableResearches.find(r => r.name === researchInfo.name);
        
        return {
          id: dbResearch ? dbResearch.id : null,
          name: researchInfo.name,
          description: researchInfo.description,
          effects: researchInfo.effects,
          category: category,
          race_id: player.race_id,
          prerequisites: dbResearch ? dbResearch.prerequisites : null,
          costs: dbResearch ? dbResearch.costs : []
        };
      });
    });

    
    res.json({
      success: true,
      data: researchesByCategory
    });
  } catch (error) {
    console.error('Errore nel recupero delle ricerche disponibili:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene le ricerche del giocatore con i loro livelli
 * @route GET /api/research/player
 * @access Private
 */
export const getPlayerResearches = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const playerResearches = await PlayerResearch.findAll({
      where: {
        player_id: playerId
      },
      include: [
        {
          model: Research,
          as: 'research',
          include: [
            {
              model: ResearchCost,
              as: 'costs',
              include: [{
                model: Resource,
                as: 'resource'
              }]
            }
          ]
        }
      ]
    });
    
    // Ottieni anche i dati dal file di configurazione per informazioni aggiuntive
    const player = await Player.findByPk(playerId, {
      attributes: ['race_id']
    });
    
    const raceName = raceIdToName[player.race_id];
    const raceResearchData = researchData[raceName];
    
    // Arricchisci i dati con le informazioni dal file di configurazione
    const enrichedResearches = playerResearches.map(pr => {
      let researchInfo = null;
      
      // Cerca nelle categorie
      if (raceResearchData) {
        Object.keys(raceResearchData).forEach(category => {
          const found = raceResearchData[category].find(r => r.name === pr.research.name);
          if (found) {
            researchInfo = { ...found, category };
          }
        });
      }
      
      return {
        id: pr.id,
        research_id: pr.research_id,
        level: pr.level,
        is_researching: pr.is_researching,
        research_start_time: pr.research_start_time,
        research_end_time: pr.research_end_time,
        research: {
          ...pr.research.toJSON(),
          description: researchInfo ? researchInfo.description : pr.research.description,
          effects: researchInfo ? researchInfo.effects : {},
          category: researchInfo ? researchInfo.category : 'unknown'
        }
      };
    });
    
    res.json({
      success: true,
      data: enrichedResearches
    });
  } catch (error) {
    console.error('Errore nel recupero delle ricerche del giocatore:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Avvia una ricerca
 * @route POST /api/research/start
 * @access Private
 */
export const startResearch = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { researchId } = req.body;
    
    if (!researchId) {
      return res.status(400).json({
        success: false,
        error: 'ID ricerca richiesto'
      });
    }
    
    // Verifica se il giocatore ha già una ricerca in corso
    const activeResearch = await PlayerResearch.findOne({
      where: {
        player_id: playerId,
        is_researching: true
      }
    });
    
    if (activeResearch) {
      return res.status(400).json({
        success: false,
        error: 'Hai già una ricerca in corso'
      });
    }
    
    // Ottieni o crea il record PlayerResearch
    let playerResearch = await PlayerResearch.findOne({
      where: {
        player_id: playerId,
        research_id: researchId
      }
    });
    
    if (!playerResearch) {
      playerResearch = await PlayerResearch.create({
        player_id: playerId,
        research_id: researchId,
        level: 0
      });
    }
    
    const nextLevel = playerResearch.level + 1;
    
    // Calcola i costi per il prossimo livello
    const costs = await ResearchCost.findAll({
      where: { research_id: researchId },
      include: [{
        model: Resource,
        as: 'resource'
      }]
    });
    
    // Verifica se il giocatore ha abbastanza risorse
    const playerResources = await PlayerResource.findAll({
      where: { player_id: playerId }
    });
    
    const resourceMap = {};
    playerResources.forEach(pr => {
      resourceMap[pr.resource_id] = pr.quantita;
    });
    
    const insufficientResources = [];
    for (const cost of costs) {
      const requiredAmount = Math.floor(cost.base_cost * Math.pow(cost.level_multiplier, nextLevel - 1));
      const availableAmount = resourceMap[cost.resource_id] || 0;
      
      if (availableAmount < requiredAmount) {
        insufficientResources.push({
          resource: cost.resource.name,
          required: requiredAmount,
          available: availableAmount
        });
      }
    }
    
    if (insufficientResources.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Risorse insufficienti',
        insufficientResources
      });
    }
    
    // Sottrai le risorse
    for (const cost of costs) {
      const requiredAmount = Math.floor(cost.base_cost * Math.pow(cost.level_multiplier, nextLevel - 1));
      
      await PlayerResource.decrement('quantita', {
        by: requiredAmount,
        where: {
          player_id: playerId,
          resource_id: cost.resource_id
        }
      });
    }
    
    // Calcola il tempo di ricerca (base: 1 ora per livello)
    const researchTime = nextLevel * 60 * 60 * 1000; // in millisecondi
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + researchTime);
    
    // Avvia la ricerca
    await playerResearch.update({
      is_researching: true,
      research_start_time: startTime,
      research_end_time: endTime
    });
    
    res.json({
      success: true,
      message: 'Ricerca avviata con successo',
      data: {
        playerResearch,
        endTime
      }
    });
  } catch (error) {
    console.error('Errore nell\'avvio della ricerca:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Completa una ricerca
 * @route POST /api/research/complete
 * @access Private
 */
export const completeResearch = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { researchId } = req.body;
    
    const playerResearch = await PlayerResearch.findOne({
      where: {
        player_id: playerId,
        research_id: researchId,
        is_researching: true
      }
    });
    
    if (!playerResearch) {
      return res.status(404).json({
        success: false,
        error: 'Ricerca non trovata o non in corso'
      });
    }
    
    // Verifica se la ricerca è completata
    const now = new Date();
    if (playerResearch.research_end_time > now) {
      return res.status(400).json({
        success: false,
        error: 'La ricerca non è ancora completata'
      });
    }
    
    // Completa la ricerca
    await playerResearch.update({
      level: playerResearch.level + 1,
      is_researching: false,
      research_start_time: null,
      research_end_time: null
    });
    
    res.json({
      success: true,
      message: 'Ricerca completata con successo',
      data: playerResearch
    });
  } catch (error) {
    console.error('Errore nel completamento della ricerca:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene il progresso delle ricerche in corso
 * @route GET /api/research/progress
 * @access Private
 */
export const getResearchProgress = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const activeResearches = await PlayerResearch.findAll({
      where: {
        player_id: playerId,
        is_researching: true
      },
      include: [
        {
          model: Research,
          as: 'research'
        }
      ]
    });
    
    const now = new Date();
    const progressData = activeResearches.map(pr => {
      const totalTime = pr.research_end_time - pr.research_start_time;
      const elapsedTime = now - pr.research_start_time;
      const progress = Math.min(100, Math.max(0, (elapsedTime / totalTime) * 100));
      
      return {
        id: pr.id,
        research: pr.research,
        startTime: pr.research_start_time,
        endTime: pr.research_end_time,
        progress: Math.round(progress),
        isCompleted: now >= pr.research_end_time
      };
    });
    
    res.json({
      success: true,
      data: progressData
    });
  } catch (error) {
    console.error('Errore nel recupero del progresso delle ricerche:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Verifica se una ricerca può essere avviata
 * @route GET /api/research/can-start/:researchId
 * @access Private
 */
export const canStartResearch = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { researchId } = req.params;
    
    // Verifica se il giocatore ha già una ricerca in corso
    const activeResearch = await PlayerResearch.findOne({
      where: {
        player_id: playerId,
        is_researching: true
      }
    });
    
    if (activeResearch) {
      return res.json({
        success: true,
        canStart: false,
        reason: 'Ricerca già in corso'
      });
    }
    
    // Ottieni la ricerca e verifica i prerequisiti
    const research = await Research.findByPk(researchId);
    if (!research) {
      return res.status(404).json({
        success: false,
        error: 'Ricerca non trovata'
      });
    }
    
    // Verifica prerequisiti
    const prerequisiteCheck = await checkResearchPrerequisites(playerId, research);
    if (!prerequisiteCheck.canStart) {
      return res.json({
        success: true,
        canStart: false,
        reason: prerequisiteCheck.reason,
        missingPrerequisites: prerequisiteCheck.missingPrerequisites
      });
    }
    
    res.json({
      success: true,
      canStart: true
    });
  } catch (error) {
    console.error('Errore nella verifica della ricerca:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Cancella una ricerca in corso
 * @route POST /api/research/cancel
 * @access Private
 */
export const cancelResearch = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    // Trova la ricerca in corso
    const activeResearch = await PlayerResearch.findOne({
      where: {
        player_id: playerId,
        is_researching: true
      }
    });
    
    if (!activeResearch) {
      return res.status(400).json({
        success: false,
        error: 'Nessuna ricerca in corso da cancellare'
      });
    }
    
    // Cancella la ricerca
    await activeResearch.update({
      is_researching: false,
      research_start_time: null,
      research_end_time: null
    });
    
    res.json({
      success: true,
      message: 'Ricerca cancellata con successo'
    });
  } catch (error) {
    console.error('Errore nella cancellazione della ricerca:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene l'albero delle dipendenze delle ricerche
 * @route GET /api/research/dependencies/:raceId
 * @access Private
 */
export const getResearchDependencies = async (req, res) => {
  try {
    const { raceId } = req.params;
    
    // Ottieni tutte le ricerche per la razza
    const researches = await Research.findAll({
      where: { race_id: raceId },
      include: [{
        model: ResearchCost,
        as: 'costs',
        include: [{
          model: Resource,
          as: 'resource'
        }]
      }]
    });
    
    // Costruisci l'albero delle dipendenze
    const dependencyTree = buildDependencyTree(researches);
    
    res.json({
      success: true,
      data: dependencyTree
    });
  } catch (error) {
    console.error('Errore nel recupero delle dipendenze:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

/**
 * Verifica i prerequisiti per una ricerca specifica
 * @route GET /api/research/prerequisites/:researchId
 * @access Private
 */
export const checkPrerequisites = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { researchId } = req.params;
    
    const research = await Research.findByPk(researchId);
    if (!research) {
      return res.status(404).json({
        success: false,
        error: 'Ricerca non trovata'
      });
    }
    
    const prerequisiteCheck = await checkResearchPrerequisites(playerId, research);
    
    res.json({
      success: true,
      data: prerequisiteCheck
    });
  } catch (error) {
    console.error('Errore nella verifica dei prerequisiti:', error);
    res.status(500).json({
      success: false,
      error: 'Errore interno del server'
    });
  }
};

// Helper functions

/**
 * Verifica i prerequisiti per una ricerca
 * @param {number} playerId - ID del giocatore
 * @param {Object} research - Oggetto ricerca
 * @returns {Object} Risultato della verifica
 */
async function checkResearchPrerequisites(playerId, research) {
  try {
    // Se non ci sono prerequisiti, la ricerca può essere avviata
    if (!research.prerequisites || Object.keys(research.prerequisites).length === 0) {
      return {
        canStart: true,
        reason: null,
        missingPrerequisites: []
      };
    }
    
    const missingPrerequisites = [];
    
    // Verifica prerequisiti di ricerca
    if (research.prerequisites.researches && research.prerequisites.researches.length > 0) {
      const playerResearches = await PlayerResearch.findAll({
        where: { player_id: playerId },
        include: [{
          model: Research,
          as: 'Research'
        }]
      });
      
      for (const prereqResearch of research.prerequisites.researches) {
        const playerResearch = playerResearches.find(pr => 
          pr.Research.name === prereqResearch.name && pr.level >= (prereqResearch.level || 1)
        );
        
        if (!playerResearch) {
          missingPrerequisites.push({
            type: 'research',
            name: prereqResearch.name,
            requiredLevel: prereqResearch.level || 1
          });
        }
      }
    }
    
    // Verifica prerequisiti di edifici
    if (research.prerequisites.buildings && research.prerequisites.buildings.length > 0) {
      const playerBuildings = await PlayerBuilding.findAll({
        where: { player_id: playerId },
        include: [{
          model: Building,
          as: 'building'
        }]
      });
      
      for (const prereqBuilding of research.prerequisites.buildings) {
        const playerBuilding = playerBuildings.find(pb => 
          pb.building.name === prereqBuilding.name && pb.level >= (prereqBuilding.level || 1)
        );
        
        if (!playerBuilding) {
          missingPrerequisites.push({
            type: 'building',
            name: prereqBuilding.name,
            requiredLevel: prereqBuilding.level || 1
          });
        }
      }
    }
    
    return {
      canStart: missingPrerequisites.length === 0,
      reason: missingPrerequisites.length > 0 ? 'Prerequisiti mancanti' : null,
      missingPrerequisites
    };
  } catch (error) {
    console.error('Errore nella verifica dei prerequisiti:', error);
    return {
      canStart: false,
      reason: 'Errore nella verifica dei prerequisiti',
      missingPrerequisites: []
    };
  }
}

/**
 * Costruisce l'albero delle dipendenze delle ricerche
 * @param {Array} researches - Array delle ricerche
 * @returns {Object} Albero delle dipendenze
 */
function buildDependencyTree(researches) {
  const tree = {};
  
  researches.forEach(research => {
    tree[research.id] = {
      id: research.id,
      name: research.name,
      description: research.description,
      prerequisites: research.prerequisites || {},
      costs: research.costs || [],
      dependents: [] // Ricerche che dipendono da questa
    };
  });
  
  // Trova le dipendenze inverse (chi dipende da chi)
  researches.forEach(research => {
    if (research.prerequisites && research.prerequisites.researches) {
      research.prerequisites.researches.forEach(prereq => {
        const prereqResearch = researches.find(r => r.name === prereq.name);
        if (prereqResearch && tree[prereqResearch.id]) {
          tree[prereqResearch.id].dependents.push({
            id: research.id,
            name: research.name,
            requiredLevel: prereq.level || 1
          });
        }
      });
    }
  });
  
  return tree;
}