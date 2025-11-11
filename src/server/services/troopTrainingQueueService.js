import { Op } from 'sequelize';
import PlayerTroop from '../models/PlayerTroop.js';
import Troop from '../models/Troop.js';
import Player from '../models/Player.js';
import TroopTrainingCost from '../models/TroopTrainingCost.js';
import Resource from '../models/Resource.js';
import PlayerResource from '../models/PlayerResource.js';

/**
 * Servizio per la gestione della coda di addestramento truppe
 */
class TroopTrainingQueueService {
  
  /**
   * Ottiene la coda di addestramento di un giocatore
   * @param {number} playerId - ID del giocatore
   * @returns {Promise<Array>} - Array delle truppe in addestramento
   */
  static async getTrainingQueue(playerId) {
    try {
      const trainingQueue = await PlayerTroop.findAll({
        where: {
          player_id: playerId,
          in_training: {
            [Op.gt]: 0
          }
        },
        include: [{
          model: Troop,
          as: 'troop',
          attributes: ['id', 'name', 'tipo', 'tempo_addestramento']
        }],
        order: [['training_start_time', 'ASC']]
      });

      return trainingQueue.map(item => ({
        id: item.id,
        troop: {
          id: item.troop.id,
          name: item.troop.name,
          tipo: item.troop.tipo,
          tempo_addestramento: item.troop.tempo_addestramento
        },
        quantity: item.in_training,
        trainingStart: item.training_start_time,
        trainingEnd: item.training_end_time,
        timeRemaining: this.getTimeRemaining(item.training_end_time),
        progress: this.getTrainingProgress(item.training_start_time, item.training_end_time)
      }));

    } catch (error) {
      console.error('Errore nel recupero della coda di addestramento:', error);
      throw error;
    }
  }

  /**
   * Aggiunge truppe alla coda di addestramento
   * @param {number} playerId - ID del giocatore
   * @param {number} troopId - ID della truppa
   * @param {number} quantity - Quantità da addestrare
   * @returns {Promise<Object>} - Risultato dell'operazione
   */
  static async addToQueue(playerId, troopId, quantity) {
    try {
      // Verifica capacità caserme
      const barracksCapacity = await this.getBarracksCapacity(playerId);
      const currentTraining = await this.getCurrentTrainingCount(playerId);
      
      if (currentTraining + quantity > barracksCapacity) {
        return {
          success: false,
          message: `Capacità caserme insufficiente. Capacità: ${barracksCapacity}, In addestramento: ${currentTraining}, Richiesto: ${quantity}`,
          capacityExceeded: true
        };
      }

      // Ottieni informazioni sulla truppa
      const troop = await Troop.findByPk(troopId);
      if (!troop) {
        return {
          success: false,
          message: 'Truppa non trovata'
        };
      }

      // Calcola costi
      const troopCosts = await TroopTrainingCost.findAll({
        where: { troop_id: troopId },
        include: [{ model: Resource }]
      });

      const totalCosts = {};
      troopCosts.forEach(tc => {
        totalCosts[tc.Resource.name] = tc.base_cost * quantity;
      });

      // Verifica risorse disponibili
      const canAfford = await this.canAffordTraining(playerId, totalCosts);
      if (!canAfford.canAfford) {
        return {
          success: false,
          message: 'Risorse insufficienti',
          missing: canAfford.missing
        };
      }

      // Calcola tempo di addestramento
      const trainingTime = troop.training_time * quantity; // secondi
      const now = new Date();
      const trainingEnd = new Date(now.getTime() + trainingTime * 1000);

      // Trova o crea record PlayerTroop
      let playerTroop = await PlayerTroop.findOne({
        where: {
          player_id: playerId,
          troop_id: troopId
        }
      });

      if (playerTroop) {
        // Se già in addestramento, aggiungi alla coda
        if (playerTroop.in_training > 0) {
          // Estendi il tempo di addestramento
          const currentEndTime = new Date(playerTroop.training_end_time);
          const newEndTime = new Date(currentEndTime.getTime() + trainingTime * 1000);
          
          await playerTroop.update({
            in_training: playerTroop.in_training + quantity,
            training_end_time: newEndTime
          });
        } else {
          // Inizia nuovo addestramento
          await playerTroop.update({
            in_training: quantity,
            training_start_time: now,
            training_end_time: trainingEnd
          });
        }
      } else {
        // Crea nuovo record
        playerTroop = await PlayerTroop.create({
          player_id: playerId,
          troop_id: troopId,
          quantity: 0,
          in_training: quantity,
          training_start_time: now,
          training_end_time: trainingEnd
        });
      }

      // Sottrai le risorse
      await this.deductResources(playerId, totalCosts);

      return {
        success: true,
        message: `Addestramento di ${quantity} ${troop.name} iniziato`,
        trainingId: playerTroop.id,
        trainingEnd: trainingEnd,
        timeRemaining: trainingTime,
        costs: totalCosts
      };

    } catch (error) {
      console.error('Errore nell\'aggiunta alla coda di addestramento:', error);
      throw error;
    }
  }

  /**
   * Rimuove truppe dalla coda di addestramento
   * @param {number} playerId - ID del giocatore
   * @param {number} trainingId - ID dell'addestramento
   * @param {number} quantity - Quantità da rimuovere
   * @param {boolean} refundResources - Se rimborsare le risorse
   * @returns {Promise<Object>} - Risultato dell'operazione
   */
  static async removeFromQueue(playerId, trainingId, quantity, refundResources = true) {
    try {
      const playerTroop = await PlayerTroop.findOne({
        where: {
          id: trainingId,
          player_id: playerId,
          in_training: {
            [Op.gt]: 0
          }
        },
        include: [{ model: Troop, as: 'troop' }]
      });

      if (!playerTroop) {
        return {
          success: false,
          message: 'Addestramento non trovato'
        };
      }

      if (quantity > playerTroop.in_training) {
        return {
          success: false,
          message: 'Quantità superiore a quella in addestramento'
        };
      }

      // Calcola rimborso parziale basato sul progresso
      let refundPercentage = 0;
      if (refundResources) {
        const progress = this.getTrainingProgress(
          playerTroop.training_start_time,
          playerTroop.training_end_time
        );
        refundPercentage = Math.max(0, 1 - progress); // Rimborso diminuisce con il progresso
      }

      // Aggiorna quantità in addestramento
      const newInTraining = playerTroop.in_training - quantity;
      
      if (newInTraining === 0) {
        // Rimuovi completamente l'addestramento
        await playerTroop.update({
          in_training: 0,
          training_start_time: null,
          training_end_time: null
        });
      } else {
        // Riduci la quantità e aggiusta il tempo
        const remainingTime = this.getTimeRemaining(playerTroop.training_end_time);
        const timePerUnit = remainingTime / playerTroop.in_training;
        const newEndTime = new Date(Date.now() + (timePerUnit * newInTraining * 1000));
        
        await playerTroop.update({
          in_training: newInTraining,
          training_end_time: newEndTime
        });
      }

      // Rimborsa le risorse se richiesto
      if (refundResources && refundPercentage > 0) {
        await this.refundResources(playerId, playerTroop.troop_id, quantity, refundPercentage);
      }

      return {
        success: true,
        message: `${quantity} ${playerTroop.troop.name} rimossi dalla coda`,
        refundPercentage: refundPercentage
      };

    } catch (error) {
      console.error('Errore nella rimozione dalla coda:', error);
      throw error;
    }
  }

  /**
   * Accelera l'addestramento di truppe
   * @param {number} playerId - ID del giocatore
   * @param {number} trainingId - ID dell'addestramento
   * @param {number} speedupTime - Tempo di accelerazione in secondi
   * @returns {Promise<Object>} - Risultato dell'operazione
   */
  static async speedupTraining(playerId, trainingId, speedupTime) {
    try {
      const playerTroop = await PlayerTroop.findOne({
        where: {
          id: trainingId,
          player_id: playerId,
          in_training: {
            [Op.gt]: 0
          }
        }
      });

      if (!playerTroop) {
        return {
          success: false,
          message: 'Addestramento non trovato'
        };
      }

      const now = new Date();
      const newEndTime = new Date(
        Math.max(
          now.getTime(),
          playerTroop.training_end_time.getTime() - (speedupTime * 1000)
        )
      );

      await playerTroop.update({
        training_end_time: newEndTime
      });

      return {
        success: true,
        message: 'Addestramento accelerato',
        newEndTime: newEndTime,
        timeRemaining: this.getTimeRemaining(newEndTime)
      };

    } catch (error) {
      console.error('Errore nell\'accelerazione:', error);
      throw error;
    }
  }

  /**
   * Processa tutti gli addestramenti completati
   * @returns {Promise<Array>} - Array degli addestramenti completati
   */
  static async processCompletedTraining() {
    try {
      const now = new Date();
      
      const completedTraining = await PlayerTroop.findAll({
        where: {
          in_training: {
            [Op.gt]: 0
          },
          training_end_time: {
            [Op.lte]: now
          }
        },
        include: [{ model: Troop, as: 'troop' }]
      });

      const completed = [];

      for (const training of completedTraining) {
        await training.update({
          quantity: training.quantity + training.in_training,
          in_training: 0,
          training_start_time: null,
          training_end_time: null
        });

        completed.push({
          playerId: training.player_id,
          troopId: training.troop_id,
          troopName: training.troop.name,
          quantity: training.in_training
        });
      }

      return completed;

    } catch (error) {
      console.error('Errore nel processare gli addestramenti completati:', error);
      return [];
    }
  }

  // Metodi di utilità
  static async getBarracksCapacity(playerId) {
    // Implementazione già presente nel troopController
    // Qui la riutilizziamo
    return 5; // Placeholder - dovrebbe essere implementata la logica completa
  }

  static async getCurrentTrainingCount(playerId) {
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
  }

  static async canAffordTraining(playerId, costs) {
    try {
      const playerResources = await PlayerResource.findAll({
        where: { player_id: playerId },
        include: [{ model: Resource }]
      });

      const resourceMap = {};
      playerResources.forEach(pr => {
        resourceMap[pr.Resource.name] = pr.quantita;
      });

      const missing = {};
      let canAfford = true;

      for (const [resourceName, requiredAmount] of Object.entries(costs)) {
        const available = resourceMap[resourceName] || 0;
        if (available < requiredAmount) {
          missing[resourceName] = requiredAmount - available;
          canAfford = false;
        }
      }

      return { canAfford, missing };
    } catch (error) {
      console.error('Errore nella verifica risorse:', error);
      return { canAfford: false, missing: {} };
    }
  }

  static async deductResources(playerId, costs) {
    try {
      for (const [resourceName, amount] of Object.entries(costs)) {
        const playerResource = await PlayerResource.findOne({
          where: { player_id: playerId },
          include: [{
            model: Resource,
            where: { name: resourceName }
          }]
        });

        if (playerResource) {
          await playerResource.update({
            quantita: playerResource.quantita - amount
          });
        }
      }
    } catch (error) {
      console.error('Errore nella sottrazione risorse:', error);
      throw error;
    }
  }

  static async refundResources(playerId, troopId, quantity, refundPercentage) {
    try {
      const troopCosts = await TroopTrainingCost.findAll({
        where: { troop_id: troopId },
        include: [{ model: Resource }]
      });

      for (const tc of troopCosts) {
        const refundAmount = Math.floor(tc.base_cost * quantity * refundPercentage);
        
        const playerResource = await PlayerResource.findOne({
          where: { player_id: playerId },
          include: [{
            model: Resource,
            where: { name: tc.Resource.name }
          }]
        });

        if (playerResource && refundAmount > 0) {
          await playerResource.update({
            quantita: playerResource.quantita + refundAmount
          });
        }
      }
    } catch (error) {
      console.error('Errore nel rimborso risorse:', error);
      throw error;
    }
  }

  static getTimeRemaining(endTime) {
    const now = new Date();
    const remaining = Math.max(0, Math.floor((endTime.getTime() - now.getTime()) / 1000));
    return remaining;
  }

  static getTrainingProgress(startTime, endTime) {
    const now = new Date();
    const totalTime = endTime.getTime() - startTime.getTime();
    const elapsedTime = now.getTime() - startTime.getTime();
    
    if (totalTime <= 0) return 1;
    return Math.min(1, Math.max(0, elapsedTime / totalTime));
  }
}

export default TroopTrainingQueueService;