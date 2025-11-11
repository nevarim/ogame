import express from 'express';
import { 
  getAvailableResearches, 
  getPlayerResearches, 
  startResearch, 
  completeResearch, 
  getResearchProgress,
  calculateResearchCost,
  canStartResearch,
  cancelResearch,
  getResearchDependencies,
  checkPrerequisites
} from '../controllers/researchController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

/**
 * @route GET /api/research/available
 * @desc Ottiene tutte le ricerche disponibili per la razza del giocatore
 * @access Private
 */
router.get('/available', verifyToken, getAvailableResearches);

/**
 * @route GET /api/research/player
 * @desc Ottiene le ricerche del giocatore con i loro livelli
 * @access Private
 */
router.get('/player', verifyToken, getPlayerResearches);

/**
 * @route GET /api/research/progress
 * @desc Ottiene il progresso delle ricerche in corso
 * @access Private
 */
router.get('/progress', verifyToken, getResearchProgress);

/**
 * @route GET /api/research/can-start/:researchId
 * @desc Verifica se una ricerca può essere avviata
 * @access Private
 */
router.get('/can-start/:researchId', verifyToken, canStartResearch);

/**
 * @route GET /api/research/:researchId/cost/:level
 * @desc Calcola il costo di una ricerca per un livello specifico
 * @access Private
 */
router.get('/:researchId/cost/:level', verifyToken, calculateResearchCost);

/**
 * @route GET /api/research/dependencies/:raceId
 * @desc Ottiene l'albero delle dipendenze delle ricerche per una razza
 * @access Private
 */
router.get('/dependencies/:raceId', verifyToken, getResearchDependencies);

/**
 * @route GET /api/research/prerequisites/:researchId
 * @desc Verifica i prerequisiti di una ricerca specifica
 * @access Private
 */
router.get('/prerequisites/:researchId', verifyToken, checkPrerequisites);

/**
 * @route POST /api/research/start
 * @desc Avvia una ricerca
 * @access Private
 * @body { researchId: number }
 */
router.post('/start', verifyToken, startResearch);

/**
 * @route POST /api/research/complete
 * @desc Completa una ricerca
 * @access Private
 * @body { researchId: number }
 */
router.post('/complete', verifyToken, completeResearch);

/**
 * @route DELETE /api/research/:researchId
 * @desc Cancella una ricerca in corso
 * @access Private
 * @params researchId: number
 */
router.delete('/:researchId', verifyToken, cancelResearch);

export default router;