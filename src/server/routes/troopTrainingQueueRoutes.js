import express from 'express';
import { verifyToken } from '../config/auth.js';
import {
  getTrainingQueue,
  addToTrainingQueue,
  removeFromTrainingQueue,
  speedupTraining,
  getBarracksCapacity,
  getTrainingProgress,
  completeTraining
} from '../controllers/troopTrainingQueueController.js';

const router = express.Router();

// Tutte le rotte richiedono autenticazione
router.use(verifyToken);

/**
 * @route GET /api/troop-training-queue
 * @desc Ottiene la coda di addestramento del giocatore
 * @access Private
 */
router.get('/', getTrainingQueue);

/**
 * @route POST /api/troop-training-queue
 * @desc Aggiunge truppe alla coda di addestramento
 * @access Private
 * @body { troopId: number, quantity: number }
 */
router.post('/', addToTrainingQueue);

/**
 * @route DELETE /api/troop-training-queue/:trainingId
 * @desc Rimuove truppe dalla coda di addestramento
 * @access Private
 * @params trainingId: number
 * @body { quantity: number, refundResources?: boolean }
 */
router.delete('/:trainingId', removeFromTrainingQueue);

/**
 * @route PUT /api/troop-training-queue/:trainingId/speedup
 * @desc Accelera l'addestramento di truppe
 * @access Private
 * @params trainingId: number
 * @body { speedupTime: number }
 */
router.put('/:trainingId/speedup', speedupTraining);

/**
 * @route GET /api/troop-training-queue/capacity
 * @desc Ottiene informazioni sulla capacità delle caserme
 * @access Private
 */
router.get('/capacity', getBarracksCapacity);

/**
 * @route GET /api/troop-training-queue/progress
 * @desc Ottiene il progresso di tutti gli addestramenti in corso
 * @access Private
 */
router.get('/progress', getTrainingProgress);

/**
 * @route PUT /api/troop-training-queue/:trainingId/complete
 * @desc Completa manualmente un addestramento (per testing o admin)
 * @access Private
 * @params trainingId: number
 */
router.put('/:trainingId/complete', completeTraining);

export default router;