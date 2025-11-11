import express from 'express';
import { verifyAdmin } from '../config/auth.js';
import {
  getGameStats,
  getAllPlayers,
  updatePlayerAdminStatus,
  generateTroopImage,
  generateMagicalBeastImage,
  getGameConfig,
  updateRaceConfig,
  updateBuildingConfig,
  updateTroopConfig
} from '../controllers/adminController.js';

const router = express.Router();

// Applica il middleware di verifica admin a tutte le route
router.use(verifyAdmin);

// Route per statistiche del gioco
router.get('/stats', getGameStats);

// Route per gestione giocatori
router.get('/players', getAllPlayers);
router.put('/players/:playerId/admin', updatePlayerAdminStatus);

// Route per generazione immagini AI
router.post('/generate/troop-image', generateTroopImage);
router.post('/generate/beast-image', generateMagicalBeastImage);

// Route per configurazione del gioco
router.get('/config', getGameConfig);
router.put('/config/races/:raceId', updateRaceConfig);
router.put('/config/buildings/:buildingId', updateBuildingConfig);
router.put('/config/troops/:troopId', updateTroopConfig);

export default router;