import Research from '../models/Research.js';
import { Player, PlayerResource } from '../models/index.js';
import researchData from '../config/researchData.js';
import prerequisiteService from './prerequisiteService.js';

/**
 * Servizio per la gestione delle ricerche
 */
class ResearchService {
  /**
   * Inizializza le ricerche per un giocatore
   * @param {number} playerId - ID del giocatore
   * @param {string} race - Razza del giocatore
   */
  static async initializePlayerResearches(playerId, race) {
    try {
      // Verifica se il giocatore ha già ricerche inizializzate
      const existingResearches = await Research.findOne({
        where: { player_id: playerId }
      });
      
      if (existingResearches) {
        console.log(`Ricerche già inizializzate per il giocatore ${playerId}`);
        return;
      }
      
      // Ottieni i dati delle ricerche per la razza
      const raceResearchData = researchData[race];
      if (!raceResearchData) {
        throw new Error(`Dati ricerca non trovati per la razza: ${race}`);
      }
      
      const researchesToCreate = [];
      
      // Crea ricerche per ogni categoria
      Object.entries(raceResearchData).forEach(([category, researches]) => {
        researches.forEach((researchInfo, index) => {
          researchesToCreate.push({
            name: researchInfo.name,
            race: race,
            category: category,
            level: 0,
            description: researchInfo.description,
            effects: researchInfo.effects,
            requirements: this.generateRequirements(category, index),
            researchTime: this.calculateResearchTime(category, index),
            status: 'inactive',
            player_id: playerId
          });
        });
      });
      
      // Crea tutte le ricerche in batch
      await Research.bulkCreate(researchesToCreate);
      
      console.log(`Inizializzate ${researchesToCreate.length} ricerche per il giocatore ${playerId}`);
    } catch (error) {
      console.error('Errore nell\'inizializzazione delle ricerche:', error);
      throw error;
    }
  }
  
  /**
   * Genera i requisiti per una ricerca
   * @param {string} category - Categoria della ricerca
   * @param {number} index - Indice della ricerca nella categoria
   * @returns {Object} Requisiti della ricerca
   */
  static generateRequirements(category, index) {
    const baseRequirements = {
      resources: {},
      buildings: [],
      research: []
    };
    
    // Requisiti di risorse basati su categoria e livello
    const resourceMultiplier = Math.pow(1.5, index);
    
    switch (category) {
      case 'economia':
        baseRequirements.resources = {
          oro: Math.floor(100 * resourceMultiplier),
          legno: Math.floor(50 * resourceMultiplier)
        };
        break;
      case 'militare':
        baseRequirements.resources = {
          oro: Math.floor(150 * resourceMultiplier),
          ferro: Math.floor(75 * resourceMultiplier)
        };
        break;
      case 'magia':
        baseRequirements.resources = {
          oro: Math.floor(200 * resourceMultiplier),
          cristalli: Math.floor(25 * resourceMultiplier)
        };
        break;
      case 'difesa':
        baseRequirements.resources = {
          oro: Math.floor(120 * resourceMultiplier),
          pietra: Math.floor(60 * resourceMultiplier)
        };
        break;
      case 'specializzazione':
        baseRequirements.resources = {
          oro: Math.floor(300 * resourceMultiplier),
          cristalli: Math.floor(50 * resourceMultiplier),
          ferro: Math.floor(100 * resourceMultiplier)
        };
        break;
    }
    
    // Requisiti di edifici
    if (category === 'magia') {
      baseRequirements.buildings.push('Torre del Mago');
    } else if (category === 'militare') {
      baseRequirements.buildings.push('Caserma');
    }
    
    return baseRequirements;
  }
  
  /**
   * Calcola il tempo di ricerca
   * @param {string} category - Categoria della ricerca
   * @param {number} index - Indice della ricerca nella categoria
   * @returns {number} Tempo di ricerca in secondi
   */
  static calculateResearchTime(category, index) {
    const baseTime = {
      economia: 300,      // 5 minuti
      militare: 600,      // 10 minuti
      magia: 900,         // 15 minuti
      difesa: 450,        // 7.5 minuti
      specializzazione: 1800  // 30 minuti
    };
    
    const timeMultiplier = Math.pow(1.3, index);
    return Math.floor(baseTime[category] * timeMultiplier);
  }
  
  /**
   * Verifica se una ricerca può essere avviata
   * @param {number} playerId - ID del giocatore
   * @param {number} researchId - ID della ricerca
   * @returns {Promise<Object>} Risultato della verifica
   */
  static async canStartResearch(playerId, researchId) {
    try {
      // Trova la ricerca
      const research = await Research.findOne({
        where: {
          id: researchId,
          player_id: playerId
        }
      });
      
      if (!research) {
        return {
          canStart: false,
          reason: 'Ricerca non trovata'
        };
      }
      
      if (research.status === 'completed') {
        return {
          canStart: false,
          reason: 'Ricerca già completata'
        };
      }
      
      if (research.status === 'researching') {
        return {
          canStart: false,
          reason: 'Ricerca già in corso'
        };
      }
      
      // Verifica se c'è già una ricerca in corso
      const activeResearch = await Research.findOne({
        where: {
          player_id: playerId,
          status: 'researching'
        }
      });
      
      if (activeResearch) {
        return {
          canStart: false,
          reason: 'Hai già una ricerca in corso'
        };
      }
      
      // Verifica prerequisiti di risorse
      const resourceCheck = await prerequisiteService.validateResourceRequirements(
        playerId,
        research.requirements.resources
      );
      
      if (resourceCheck.length > 0) {
        return {
          canStart: false,
          reason: 'Risorse insufficienti',
          missingResources: resourceCheck
        };
      }
      
      // Verifica prerequisiti di edifici
      const buildingCheck = await prerequisiteService.validateBuildingRequirements(
        playerId,
        research.requirements.buildings
      );
      
      if (buildingCheck.length > 0) {
        return {
          canStart: false,
          reason: 'Edifici richiesti mancanti',
          missingBuildings: buildingCheck
        };
      }
      
      // Verifica prerequisiti di ricerche
      const researchCheck = await prerequisiteService.validateResearchRequirements(
        playerId,
        research.requirements.research
      );
      
      if (researchCheck.length > 0) {
        return {
          canStart: false,
          reason: 'Ricerche prerequisite mancanti',
          missingResearches: researchCheck
        };
      }
      
      return {
        canStart: true,
        research: research
      };
    } catch (error) {
      console.error('Errore nella verifica dei prerequisiti della ricerca:', error);
      return {
        canStart: false,
        reason: 'Errore interno del server'
      };
    }
  }
  
  /**
   * Avvia una ricerca
   * @param {number} playerId - ID del giocatore
   * @param {number} researchId - ID della ricerca
   * @returns {Promise<Object>} Risultato dell'operazione
   */
  static async startResearch(playerId, researchId) {
    try {
      // Verifica se la ricerca può essere avviata
      const canStart = await this.canStartResearch(playerId, researchId);
      
      if (!canStart.canStart) {
        return {
          success: false,
          error: canStart.reason,
          details: canStart
        };
      }
      
      const research = canStart.research;
      
      // Detrarre le risorse necessarie
      await this.deductResources(playerId, research.requirements.resources);
      
      // Avvia la ricerca
      const now = new Date();
      await research.update({
        status: 'researching',
        researchStartTime: now
      });
      
      return {
        success: true,
        research: research,
        endTime: new Date(now.getTime() + (research.researchTime * 1000))
      };
    } catch (error) {
      console.error('Errore nell\'avvio della ricerca:', error);
      return {
        success: false,
        error: 'Errore interno del server'
      };
    }
  }
  
  /**
   * Detrae le risorse necessarie per una ricerca
   * @param {number} playerId - ID del giocatore
   * @param {Object} resourceCosts - Costi in risorse
   */
  static async deductResources(playerId, resourceCosts) {
    for (const [resourceType, amount] of Object.entries(resourceCosts)) {
      await PlayerResource.decrement('quantita', {
        by: amount,
        where: {
          player_id: playerId,
          tipo: resourceType
        }
      });
    }
  }
  
  /**
   * Completa automaticamente le ricerche finite
   * @param {number} playerId - ID del giocatore (opzionale)
   */
  static async completeFinishedResearches(playerId = null) {
    try {
      const whereClause = {
        status: 'researching'
      };
      
      if (playerId) {
        whereClause.player_id = playerId;
      }
      
      const activeResearches = await Research.findAll({
        where: whereClause
      });
      
      const now = new Date();
      const completedResearches = [];
      
      for (const research of activeResearches) {
        const endTime = new Date(research.researchStartTime.getTime() + (research.researchTime * 1000));
        
        if (now >= endTime) {
          await research.update({
            status: 'completed',
            level: research.level + 1
          });
          
          completedResearches.push(research);
        }
      }
      
      return completedResearches;
    } catch (error) {
      console.error('Errore nel completamento automatico delle ricerche:', error);
      return [];
    }
  }
  
  /**
   * Ottiene l'albero delle dipendenze per una ricerca
   * @param {string} race - Razza del giocatore
   * @param {string} researchName - Nome della ricerca
   * @returns {Object} Albero delle dipendenze
   */
  static getResearchDependencyTree(race, researchName) {
    const raceData = researchData[race];
    if (!raceData) return null;
    
    // Trova la ricerca in tutte le categorie
    let targetResearch = null;
    let targetCategory = null;
    
    Object.entries(raceData).forEach(([category, researches]) => {
      const found = researches.find(r => r.name === researchName);
      if (found) {
        targetResearch = found;
        targetCategory = category;
      }
    });
    
    if (!targetResearch) return null;
    
    return {
      name: targetResearch.name,
      category: targetCategory,
      description: targetResearch.description,
      effects: targetResearch.effects,
      dependencies: this.findDependencies(race, researchName, targetCategory)
    };
  }
  
  /**
   * Trova le dipendenze di una ricerca
   * @param {string} race - Razza
   * @param {string} researchName - Nome della ricerca
   * @param {string} category - Categoria della ricerca
   * @returns {Array} Lista delle dipendenze
   */
  static findDependencies(race, researchName, category) {
    // Logica semplificata: le ricerche dipendono dalle precedenti nella stessa categoria
    const raceData = researchData[race];
    const categoryResearches = raceData[category];
    
    const researchIndex = categoryResearches.findIndex(r => r.name === researchName);
    
    if (researchIndex <= 0) return [];
    
    // Dipende dalla ricerca precedente nella stessa categoria
    return [{
      name: categoryResearches[researchIndex - 1].name,
      category: category,
      level: 1
    }];
  }
}

export default ResearchService;