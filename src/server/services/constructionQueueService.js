import { Op } from 'sequelize';
import PlayerBuilding from '../models/PlayerBuilding.js';
import Building from '../models/Building.js';
import Player from '../models/Player.js';
import buildingValidationService from './buildingValidationService.js';
import PrerequisiteService from './prerequisiteService.js';

/**
 * Servizio per la gestione della coda di costruzione
 */
class ConstructionQueueService {
  
  /**
   * Ottiene la coda di costruzione di un giocatore
   * @param {number} playerId - ID del giocatore
   * @returns {Promise<Array>} - Array degli edifici in costruzione
   */
  static async getConstructionQueue(playerId) {
    try {
      const constructionQueue = await PlayerBuilding.findAll({
        where: {
          player_id: playerId,
          is_upgrading: true
        },
        include: [{
          model: Building,
          as: 'building',
          attributes: ['id', 'name', 'type', 'description', 'build_time']
        }],
        order: [['upgrade_start_time', 'ASC']]
      });

      return constructionQueue.map(item => ({
        id: item.id,
        building: {
          id: item.building.id,
          name: item.building.name,
          type: item.building.type,
          description: item.building.description
        },
        currentLevel: item.level,
        targetLevel: item.level + 1,
        constructionStart: item.upgrade_start_time,
        constructionEnd: item.upgrade_end_time,
        timeRemaining: this.getTimeRemaining(item.upgrade_end_time),
        progress: this.getConstructionProgress(item.upgrade_start_time, item.upgrade_end_time),
        position: {
          x: item.position_x,
          y: item.position_y
        }
      }));

    } catch (error) {
      console.error('Errore nel recupero della coda di costruzione:', error);
      throw error;
    }
  }

  /**
   * Aggiunge un edificio alla coda di costruzione
   * @param {number} playerId - ID del giocatore
   * @param {number} buildingId - ID dell'edificio
   * @param {Object} options - Opzioni aggiuntive (posizione, priorità)
   * @returns {Promise<Object>} - Risultato dell'operazione
   */
  static async addToQueue(playerId, buildingId, options = {}) {
    try {
      // Verifica se il giocatore ha già troppi edifici in costruzione
      const currentQueue = await this.getConstructionQueue(playerId);
      const maxConcurrentBuildings = await this.getMaxConcurrentBuildings(playerId);
      
      if (currentQueue.length >= maxConcurrentBuildings) {
        return {
          success: false,
          message: `Massimo ${maxConcurrentBuildings} edifici in costruzione contemporaneamente`,
          queueFull: true
        };
      }

      // Verifica prerequisiti
      const prerequisiteCheck = await PrerequisiteService.validateBuildingPrerequisites(
        playerId, 
        buildingId
      );
      
      if (!prerequisiteCheck.canBuild) {
        return {
          success: false,
          message: 'Prerequisiti non soddisfatti',
          missingRequirements: prerequisiteCheck.missingRequirements
        };
      }

      // Verifica risorse
      const canAfford = await buildingValidationService.canAffordBuilding(
        playerId, 
        buildingId, 
        1
      );
      
      if (!canAfford.canAfford) {
        return {
          success: false,
          message: 'Risorse insufficienti',
          missing: canAfford.missing
        };
      }

      // Calcola il tempo di costruzione
      const constructionTime = await buildingValidationService.calculateConstructionTime(
        playerId, 
        buildingId, 
        1
      );

      const now = new Date();
      const constructionEnd = new Date(now.getTime() + constructionTime * 1000);

      // Verifica se l'edificio esiste già per il giocatore
      let playerBuilding = await PlayerBuilding.findOne({
        where: {
          player_id: playerId,
          building_id: buildingId
        }
      });

      if (playerBuilding) {
        // Aggiorna edificio esistente
        if (playerBuilding.is_upgrading) {
          return {
            success: false,
            message: 'Edificio già in costruzione'
          };
        }

        await playerBuilding.update({
          is_upgrading: true,
        upgrade_start_time: now,
        upgrade_end_time: constructionEnd,
          position_x: options.positionX || playerBuilding.position_x,
          position_y: options.positionY || playerBuilding.position_y
        });
      } else {
        // Crea nuovo edificio
        playerBuilding = await PlayerBuilding.create({
          player_id: playerId,
          building_id: buildingId,
          level: 0,
          is_upgrading: true,
        upgrade_start_time: now,
        upgrade_end_time: constructionEnd,
          position_x: options.positionX || null,
          position_y: options.positionY || null
        });
      }

      // Sottrai le risorse
      await buildingValidationService.deductResources(playerId, buildingId, 1);

      return {
        success: true,
        message: 'Edificio aggiunto alla coda di costruzione',
        constructionId: playerBuilding.id,
        constructionEnd: constructionEnd,
        timeRemaining: constructionTime
      };

    } catch (error) {
      console.error('Errore nell\'aggiunta alla coda:', error);
      throw error;
    }
  }

  /**
   * Rimuove un edificio dalla coda di costruzione
   * @param {number} playerId - ID del giocatore
   * @param {number} constructionId - ID della costruzione
   * @param {boolean} refundResources - Se rimborsare le risorse
   * @returns {Promise<Object>} - Risultato dell'operazione
   */
  static async removeFromQueue(playerId, constructionId, refundResources = true) {
    try {
      const playerBuilding = await PlayerBuilding.findOne({
        where: {
          id: constructionId,
          player_id: playerId,
          is_upgrading: true
        },
        include: [{
          model: Building,
          as: 'building'
        }]
      });

      if (!playerBuilding) {
        return {
          success: false,
          message: 'Costruzione non trovata'
        };
      }

      // Calcola il rimborso parziale basato sul progresso
      let refundPercentage = 0;
      if (refundResources) {
        const progress = this.getConstructionProgress(
          playerBuilding.upgrade_start_time,
        playerBuilding.upgrade_end_time
        );
        refundPercentage = Math.max(0, 1 - progress); // Rimborso diminuisce con il progresso
      }

      // Rimborsa le risorse se richiesto
      if (refundResources && refundPercentage > 0) {
        await this.refundResources(
          playerId, 
          playerBuilding.building_id, 
          playerBuilding.level + 1, 
          refundPercentage
        );
      }

      // Se l'edificio era al livello 0, eliminalo completamente
      if (playerBuilding.level === 0) {
        await playerBuilding.destroy();
      } else {
        // Altrimenti, rimuovi solo lo stato di costruzione
        await playerBuilding.update({
          is_upgrading: false,
        upgrade_start_time: null,
        upgrade_end_time: null
        });
      }

      return {
        success: true,
        message: 'Costruzione cancellata',
        refundPercentage: Math.round(refundPercentage * 100)
      };

    } catch (error) {
      console.error('Errore nella rimozione dalla coda:', error);
      throw error;
    }
  }

  /**
   * Accelera la costruzione di un edificio
   * @param {number} playerId - ID del giocatore
   * @param {number} constructionId - ID della costruzione
   * @param {number} speedupTime - Tempo di accelerazione in secondi
   * @returns {Promise<Object>} - Risultato dell'operazione
   */
  static async speedupConstruction(playerId, constructionId, speedupTime) {
    try {
      const playerBuilding = await PlayerBuilding.findOne({
        where: {
          id: constructionId,
          player_id: playerId,
          is_upgrading: true
        }
      });

      if (!playerBuilding) {
        return {
          success: false,
          message: 'Costruzione non trovata'
        };
      }

      const now = new Date();
      const newEndTime = new Date(
        Math.max(
          now.getTime(),
          playerBuilding.upgrade_end_time.getTime() - (speedupTime * 1000)
        )
      );

      await playerBuilding.update({
        upgrade_end_time: newEndTime
      });

      return {
        success: true,
        message: 'Costruzione accelerata',
        newEndTime: newEndTime,
        timeRemaining: this.getTimeRemaining(newEndTime)
      };

    } catch (error) {
      console.error('Errore nell\'accelerazione:', error);
      throw error;
    }
  }

  /**
   * Ottiene il numero massimo di edifici che possono essere costruiti contemporaneamente
   * @param {number} playerId - ID del giocatore
   * @returns {Promise<number>} - Numero massimo di costruzioni simultanee
   */
  static async getMaxConcurrentBuildings(playerId) {
    try {
      // Base: 1 edificio
      let maxBuildings = 1;

      // Verifica se il giocatore ha una Fabbrica di Robot
      const robotFactory = await PlayerBuilding.findOne({
        where: {
          player_id: playerId
        },
        include: [{
          model: Building,
          as: 'building',
          where: {
            type: 'PRODUCTION_FACILITY'
          }
        }]
      });

      if (robotFactory && robotFactory.level > 0) {
        // Ogni livello della fabbrica di robot aggiunge 1 slot di costruzione
        maxBuildings += Math.floor(robotFactory.level / 2);
      }

      return Math.min(maxBuildings, 5); // Massimo 5 costruzioni simultanee

    } catch (error) {
      console.error('Errore nel calcolo delle costruzioni simultanee:', error);
      return 1; // Fallback a 1 costruzione
    }
  }

  /**
   * Calcola il tempo rimanente per una costruzione
   * @param {Date} endTime - Tempo di fine costruzione
   * @returns {number} - Tempo rimanente in secondi
   */
  static getTimeRemaining(endTime) {
    const now = new Date();
    const remaining = Math.max(0, Math.floor((endTime.getTime() - now.getTime()) / 1000));
    return remaining;
  }

  /**
   * Calcola il progresso di una costruzione (0-1)
   * @param {Date} startTime - Tempo di inizio costruzione
   * @param {Date} endTime - Tempo di fine costruzione
   * @returns {number} - Progresso da 0 a 1
   */
  static getConstructionProgress(startTime, endTime) {
    const now = new Date();
    const totalTime = endTime.getTime() - startTime.getTime();
    const elapsedTime = now.getTime() - startTime.getTime();
    
    if (totalTime <= 0) return 1;
    return Math.min(1, Math.max(0, elapsedTime / totalTime));
  }

  /**
   * Rimborsa le risorse per una costruzione cancellata
   * @param {number} playerId - ID del giocatore
   * @param {number} buildingId - ID dell'edificio
   * @param {number} level - Livello dell'edificio
   * @param {number} percentage - Percentuale di rimborso (0-1)
   */
  static async refundResources(playerId, buildingId, level, percentage) {
    try {
      const cost = await buildingValidationService.calculateConstructionCost(
        playerId, 
        buildingId, 
        level
      );

      // Implementa la logica di rimborso delle risorse
      // Questo dovrebbe interagire con il sistema di risorse del giocatore
      console.log(`Rimborso ${Math.round(percentage * 100)}% delle risorse per l'edificio ${buildingId}:`, cost);
      
      // TODO: Implementare il rimborso effettivo delle risorse
      
    } catch (error) {
      console.error('Errore nel rimborso delle risorse:', error);
    }
  }

  /**
   * Processa tutte le costruzioni completate
   * @returns {Promise<Array>} - Array delle costruzioni completate
   */
  static async processCompletedConstructions() {
    try {
      const now = new Date();
      
      const completedConstructions = await PlayerBuilding.findAll({
        where: {
          is_upgrading: true,
        upgrade_end_time: {
            [Op.lte]: now
          }
        },
        include: [{
          model: Building,
          as: 'building'
        }]
      });

      const completed = [];

      for (const construction of completedConstructions) {
        await construction.update({
          level: construction.level + 1,
          is_upgrading: false,
          upgrade_start_time: null,
          upgrade_end_time: null
        });

        completed.push({
          playerId: construction.player_id,
          buildingId: construction.building_id,
          buildingName: construction.building.name,
          newLevel: construction.level + 1
        });
      }

      return completed;

    } catch (error) {
      console.error('Errore nel processare le costruzioni completate:', error);
      return [];
    }
  }
}

export default ConstructionQueueService;