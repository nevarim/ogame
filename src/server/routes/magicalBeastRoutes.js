import express from 'express';
import {
  getAvailableMagicalBeasts,
  getPlayerMagicalBeasts,
  summonMagicalBeast,
  getMagicalBeastsMetadata
} from '../controllers/magicalBeastController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Middleware per verificare il token su tutte le rotte
router.use(verifyToken);

/**
 * @route GET /api/magical-beasts/available
 * @desc Ottiene tutti i magical beasts disponibili per la razza del giocatore
 * @access Private
 */
router.get('/available', getAvailableMagicalBeasts);

/**
 * @route GET /api/magical-beasts/player
 * @desc Ottiene i magical beasts del giocatore
 * @access Private
 */
router.get('/player', getPlayerMagicalBeasts);

/**
 * @route GET /api/magical-beasts/metadata
 * @desc Ottiene i metadati di tutti i magical beasts per la razza del giocatore
 * @access Private
 */
router.get('/metadata', getMagicalBeastsMetadata);

/**
 * @route POST /api/magical-beasts/summon
 * @desc Evoca un nuovo magical beast
 * @access Private
 * @body { beastId: number, quantity?: number }
 */
router.post('/summon', summonMagicalBeast);

export default router;