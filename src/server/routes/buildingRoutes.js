import express from 'express';
import {
  getAvailableBuildings,
  getPlayerBuildings,
  buildBuilding,
  upgradeBuilding,
  completeConstruction,
  getConstructionStatus,
  getBuildingPrerequisites,
  canBuildBuilding
} from '../controllers/buildingController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Middleware per verificare il token su tutte le rotte
router.use(verifyToken);

/**
 * @route GET /api/buildings/available
 * @desc Ottiene tutti gli edifici disponibili per la razza del giocatore
 * @access Private
 */
router.get('/available', getAvailableBuildings);

/**
 * @route GET /api/buildings/player
 * @desc Ottiene gli edifici del giocatore
 * @access Private
 */
router.get('/player', getPlayerBuildings);

/**
 * @route POST /api/buildings/build
 * @desc Costruisce un nuovo edificio
 * @access Private
 * @body { buildingId: number }
 */
router.post('/build', buildBuilding);

/**
 * @route POST /api/buildings/upgrade
 * @desc Aggiorna un edificio esistente
 * @access Private
 * @body { playerBuildingId: number }
 */
router.post('/upgrade', upgradeBuilding);

/**
 * @route POST /api/buildings/complete
 * @desc Completa la costruzione di un edificio
 * @access Private
 * @body { playerBuildingId: number }
 */
router.post('/complete', completeConstruction);

/**
 * @route GET /api/buildings/construction-status
 * @desc Ottiene lo stato delle costruzioni in corso
 * @access Private
 */
router.get('/construction-status', getConstructionStatus);

/**
 * @route GET /api/buildings/:buildingId/prerequisites
 * @desc Ottiene i prerequisiti di un edificio
 * @access Private
 */
router.get('/:buildingId/prerequisites', getBuildingPrerequisites);

/**
 * @route GET /api/buildings/:buildingId/can-build
 * @desc Verifica se un giocatore può costruire un edificio
 * @access Private
 */
router.get('/:buildingId/can-build', canBuildBuilding);

export default router;