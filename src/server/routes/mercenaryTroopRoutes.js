import express from 'express';
import {
  getAvailableMercenaryTroops,
  getPlayerMercenaryTroops,
  recruitMercenaryTroops,
  canRecruitMercenaryTroop
} from '../controllers/mercenaryTroopController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Middleware per verificare il token su tutte le rotte
router.use(verifyToken);

/**
 * @route GET /api/mercenary-troops/available
 * @desc Ottiene tutte le truppe mercenarie disponibili
 * @access Private
 */
router.get('/available', getAvailableMercenaryTroops);

/**
 * @route GET /api/mercenary-troops/player
 * @desc Ottiene le truppe mercenarie del giocatore
 * @access Private
 */
router.get('/player', getPlayerMercenaryTroops);

/**
 * @route POST /api/mercenary-troops/recruit
 * @desc Recluta truppe mercenarie
 * @access Private
 * @body { mercenaryTroopId: number, quantity: number }
 */
router.post('/recruit', recruitMercenaryTroops);

/**
 * @route GET /api/mercenary-troops/can-recruit/:mercenaryTroopId
 * @desc Verifica se si può reclutare una truppa mercenaria
 * @access Private
 * @params mercenaryTroopId: number
 */
router.get('/can-recruit/:mercenaryTroopId', canRecruitMercenaryTroop);

export default router;