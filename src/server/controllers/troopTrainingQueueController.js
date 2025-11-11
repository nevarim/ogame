import TroopTrainingQueueService from '../services/troopTrainingQueueService.js';
import PlayerTroop from '../models/PlayerTroop.js';
import Troop from '../models/Troop.js';
import { Op } from 'sequelize';

/**
 * Controller per la gestione della coda di addestramento truppe
 */

/**
 * Ottiene la coda di addestramento di un giocatore
 */
export const getTrainingQueue = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const queue = await TroopTrainingQueueService.getTrainingQueue(playerId);
    const barracksCapacity = await TroopTrainingQueueService.getBarracksCapacity(playerId);
    const currentTraining = await TroopTrainingQueueService.getCurrentTrainingCount(playerId);
    
    res.json({
      success: true,
      data: {
        queue: queue,
        barracksCapacity: barracksCapacity,
        currentTraining: currentTraining,
        availableCapacity: barracksCapacity - currentTraining
      }
    });
    
  } catch (error) {
    console.error('Errore nel recupero della coda di addestramento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Aggiunge truppe alla coda di addestramento
 */
export const addToTrainingQueue = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { troopId, quantity } = req.body;
    
    if (!troopId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'ID truppa e quantità richiesti'
      });
    }
    
    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'La quantità deve essere positiva'
      });
    }
    
    const result = await TroopTrainingQueueService.addToQueue(
      playerId, 
      parseInt(troopId),
      parseInt(quantity)
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.status(201).json(result);
    
  } catch (error) {
    console.error('Errore nell\'aggiunta alla coda di addestramento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Rimuove truppe dalla coda di addestramento
 */
export const removeFromTrainingQueue = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { trainingId } = req.params;
    const { quantity, refundResources = true } = req.body;
    
    if (!trainingId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'ID addestramento e quantità richiesti'
      });
    }
    
    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'La quantità deve essere positiva'
      });
    }
    
    const result = await TroopTrainingQueueService.removeFromQueue(
      playerId, 
      parseInt(trainingId),
      parseInt(quantity),
      refundResources
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
    
  } catch (error) {
    console.error('Errore nella rimozione dalla coda di addestramento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Accelera l'addestramento di truppe
 */
export const speedupTraining = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { trainingId } = req.params;
    const { speedupTime } = req.body;
    
    if (!trainingId || !speedupTime) {
      return res.status(400).json({
        success: false,
        message: 'ID addestramento e tempo di accelerazione richiesti'
      });
    }
    
    if (speedupTime <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Il tempo di accelerazione deve essere positivo'
      });
    }
    
    const result = await TroopTrainingQueueService.speedupTraining(
      playerId, 
      parseInt(trainingId),
      parseInt(speedupTime)
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
    
  } catch (error) {
    console.error('Errore nell\'accelerazione addestramento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene informazioni sulla capacità delle caserme
 */
export const getBarracksCapacity = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const barracksCapacity = await TroopTrainingQueueService.getBarracksCapacity(playerId);
    const currentTraining = await TroopTrainingQueueService.getCurrentTrainingCount(playerId);
    
    res.json({
      success: true,
      data: {
        barracksCapacity: barracksCapacity,
        currentTraining: currentTraining,
        availableCapacity: barracksCapacity - currentTraining,
        capacityFull: currentTraining >= barracksCapacity
      }
    });
    
  } catch (error) {
    console.error('Errore nel recupero della capacità caserme:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene il progresso di tutti gli addestramenti in corso
 */
export const getTrainingProgress = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const queue = await TroopTrainingQueueService.getTrainingQueue(playerId);
    
    const progress = queue.map(item => ({
      trainingId: item.id,
      troopName: item.troop.name,
      quantity: item.quantity,
      progress: item.progress,
      timeRemaining: item.timeRemaining,
      estimatedCompletion: item.trainingEnd
    }));
    
    res.json({
      success: true,
      data: {
        trainings: progress,
        totalActive: progress.length
      }
    });
    
  } catch (error) {
    console.error('Errore nel recupero del progresso addestramento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Completa manualmente un addestramento (per testing o admin)
 */
export const completeTraining = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { trainingId } = req.params;
    
    if (!trainingId) {
      return res.status(400).json({
        success: false,
        message: 'ID addestramento richiesto'
      });
    }
    
    // Trova l'addestramento
    const playerTroop = await PlayerTroop.findOne({
      where: {
        id: parseInt(trainingId),
        player_id: playerId,
        in_training: {
          [Op.gt]: 0
        }
      },
      include: [{ model: Troop, as: 'troop' }]
    });
    
    if (!playerTroop) {
      return res.status(404).json({
        success: false,
        message: 'Addestramento non trovato'
      });
    }
    
    // Completa l'addestramento
    await playerTroop.update({
      quantity: playerTroop.quantity + playerTroop.in_training,
      in_training: 0,
      training_start_time: null,
      training_end_time: null
    });
    
    res.json({
      success: true,
      message: `Addestramento di ${playerTroop.in_training} ${playerTroop.troop.name} completato`,
      data: {
        troopName: playerTroop.troop.name,
        quantity: playerTroop.in_training,
        newTotal: playerTroop.quantity + playerTroop.in_training
      }
    });
    
  } catch (error) {
    console.error('Errore nel completamento addestramento:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

export default {
  getTrainingQueue,
  addToTrainingQueue,
  removeFromTrainingQueue,
  speedupTraining,
  getBarracksCapacity,
  getTrainingProgress,
  completeTraining
};