import ConstructionQueueService from '../services/constructionQueueService.js';

/**
 * Controller per la gestione della coda di costruzione
 */

/**
 * Ottiene la coda di costruzione di un giocatore
 */
export const getConstructionQueue = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const queue = await ConstructionQueueService.getConstructionQueue(playerId);
    
    res.json({
      success: true,
      data: {
        queue: queue,
        maxConcurrent: await ConstructionQueueService.getMaxConcurrentBuildings(playerId),
        currentCount: queue.length
      }
    });
    
  } catch (error) {
    console.error('Errore nel recupero della coda di costruzione:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Aggiunge un edificio alla coda di costruzione
 */
export const addToConstructionQueue = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { buildingId, positionX, positionY } = req.body;
    
    if (!buildingId) {
      return res.status(400).json({
        success: false,
        message: 'ID edificio richiesto'
      });
    }
    
    const result = await ConstructionQueueService.addToQueue(
      playerId, 
      parseInt(buildingId),
      {
        positionX: positionX ? parseInt(positionX) : null,
        positionY: positionY ? parseInt(positionY) : null
      }
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.status(201).json(result);
    
  } catch (error) {
    console.error('Errore nell\'aggiunta alla coda:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Rimuove un edificio dalla coda di costruzione
 */
export const removeFromConstructionQueue = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { constructionId } = req.params;
    const { refundResources = true } = req.body;
    
    if (!constructionId) {
      return res.status(400).json({
        success: false,
        message: 'ID costruzione richiesto'
      });
    }
    
    const result = await ConstructionQueueService.removeFromQueue(
      playerId, 
      parseInt(constructionId),
      refundResources
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
    
  } catch (error) {
    console.error('Errore nella rimozione dalla coda:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Accelera una costruzione
 */
export const speedupConstruction = async (req, res) => {
  try {
    const playerId = req.user.id;
    const { constructionId } = req.params;
    const { speedupTime } = req.body;
    
    if (!constructionId || !speedupTime) {
      return res.status(400).json({
        success: false,
        message: 'ID costruzione e tempo di accelerazione richiesti'
      });
    }
    
    if (speedupTime <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Il tempo di accelerazione deve essere positivo'
      });
    }
    
    const result = await ConstructionQueueService.speedupConstruction(
      playerId, 
      parseInt(constructionId),
      parseInt(speedupTime)
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
    
  } catch (error) {
    console.error('Errore nell\'accelerazione:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene informazioni sulla capacità della coda di costruzione
 */
export const getQueueCapacity = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const currentQueue = await ConstructionQueueService.getConstructionQueue(playerId);
    const maxConcurrent = await ConstructionQueueService.getMaxConcurrentBuildings(playerId);
    
    res.json({
      success: true,
      data: {
        maxConcurrent: maxConcurrent,
        currentCount: currentQueue.length,
        availableSlots: maxConcurrent - currentQueue.length,
        queueFull: currentQueue.length >= maxConcurrent
      }
    });
    
  } catch (error) {
    console.error('Errore nel recupero della capacità:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

/**
 * Ottiene il progresso di tutte le costruzioni in corso
 */
export const getConstructionProgress = async (req, res) => {
  try {
    const playerId = req.user.id;
    
    const queue = await ConstructionQueueService.getConstructionQueue(playerId);
    
    const progress = queue.map(item => ({
      constructionId: item.id,
      buildingName: item.building.name,
      progress: item.progress,
      timeRemaining: item.timeRemaining,
      estimatedCompletion: item.constructionEnd
    }));
    
    res.json({
      success: true,
      data: {
        constructions: progress,
        totalActive: progress.length
      }
    });
    
  } catch (error) {
    console.error('Errore nel recupero del progresso:', error);
    res.status(500).json({
      success: false,
      message: 'Errore interno del server'
    });
  }
};

export default {
  getConstructionQueue,
  addToConstructionQueue,
  removeFromConstructionQueue,
  speedupConstruction,
  getQueueCapacity,
  getConstructionProgress
};