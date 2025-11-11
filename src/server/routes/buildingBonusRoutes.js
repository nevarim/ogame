import express from 'express';
import {
  getProductionBonuses,
  getStorageBonuses,
  getBonusSummary,
  forceProductionUpdate
} from '../controllers/buildingBonusController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

/**
 * @route GET /api/building-bonus/production
 * @desc Ottiene i bonus di produzione del giocatore
 * @access Private
 */
router.get('/production', verifyToken, getProductionBonuses);

/**
 * @route GET /api/building-bonus/storage
 * @desc Ottiene i bonus di storage del giocatore
 * @access Private
 */
router.get('/storage', verifyToken, getStorageBonuses);

/**
 * @route GET /api/building-bonus/summary
 * @desc Ottiene un riepilogo completo dei bonus del giocatore
 * @access Private
 */
router.get('/summary', verifyToken, getBonusSummary);

/**
 * @route POST /api/building-bonus/update-production
 * @desc Forza l'aggiornamento della produzione (per test)
 * @access Private
 */
router.post('/update-production', verifyToken, forceProductionUpdate);

export default router;