import express from 'express';
import {
  getRegions,
  getRegionById,
  getAvailableTerritories,
  getTerritoryById,
  colonizeTerritory,
  getPlayerSettlements,
  getSettlementById,
  updateSettlement,
  conquerTerritory,
  getNearbyConquerableTerritories,
  getBattleHistory,
  fortifySettlement
} from '../controllers/territoryController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Rotte pubbliche (non richiedono autenticazione)
// Ottieni tutte le regioni
router.get('/regions', getRegions);

// Ottieni dettagli di una regione specifica
router.get('/regions/:regionId', getRegionById);

// Ottieni tutti i territori disponibili
router.get('/territories/available', getAvailableTerritories);

// Ottieni dettagli di un territorio specifico
router.get('/territories/:territoryId', getTerritoryById);

// Rotte protette (richiedono autenticazione)
// Colonizza un territorio
router.post('/territories/:territoryId/colonize', verifyToken, colonizeTerritory);

// Ottieni gli insediamenti del giocatore
router.get('/settlements', verifyToken, getPlayerSettlements);

// Ottieni dettagli di un insediamento specifico
router.get('/settlements/:settlementId', verifyToken, getSettlementById);

// Aggiorna un insediamento
router.put('/settlements/:settlementId', verifyToken, updateSettlement);

// Conquista un territorio
router.post('/territories/:territoryId/conquer', verifyToken, conquerTerritory);

// Ottieni territori conquistabili nelle vicinanze
router.get('/settlements/:settlementId/conquerable', verifyToken, getNearbyConquerableTerritories);

// Ottieni la storia delle battaglie
router.get('/battles/history', verifyToken, getBattleHistory);

// Fortifica un insediamento
router.post('/settlements/:settlementId/fortify', verifyToken, fortifySettlement);

export default router;