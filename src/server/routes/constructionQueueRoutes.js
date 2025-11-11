import express from 'express';
import {
  getConstructionQueue,
  addToConstructionQueue,
  removeFromConstructionQueue,
  speedupConstruction,
  getQueueCapacity,
  getConstructionProgress
} from '../controllers/constructionQueueController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

/**
 * @route GET /api/construction-queue
 * @desc Ottiene la coda di costruzione del giocatore
 * @access Private
 */
router.get('/', verifyToken, getConstructionQueue);

/**
 * @route POST /api/construction-queue
 * @desc Aggiunge un edificio alla coda di costruzione
 * @access Private
 */
router.post('/', verifyToken, addToConstructionQueue);

/**
 * @route DELETE /api/construction-queue/:constructionId
 * @desc Rimuove un edificio dalla coda di costruzione
 * @access Private
 */
router.delete('/:constructionId', verifyToken, removeFromConstructionQueue);

/**
 * @route PUT /api/construction-queue/:constructionId/speedup
 * @desc Accelera una costruzione
 * @access Private
 */
router.put('/:constructionId/speedup', verifyToken, speedupConstruction);

/**
 * @route GET /api/construction-queue/capacity
 * @desc Ottiene informazioni sulla capacità della coda
 * @access Private
 */
router.get('/capacity', verifyToken, getQueueCapacity);

/**
 * @route GET /api/construction-queue/progress
 * @desc Ottiene il progresso di tutte le costruzioni
 * @access Private
 */
router.get('/progress', verifyToken, getConstructionProgress);

export default router;