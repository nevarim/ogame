import express from 'express';
import {
  attackPlayer,
  getCombatDetails,
  getCombatHistory,
  getAttackTargets,
  simulateCombat
} from '../controllers/combatController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Tutte le rotte richiedono autenticazione
router.use(verifyToken);

// Attacca un giocatore
router.post('/attack', attackPlayer);

// Ottieni dettagli di un combattimento
router.get('/:combatId', getCombatDetails);

// Ottieni cronologia combattimenti
router.get('/history', getCombatHistory);

// Ottieni lista obiettivi attaccabili
router.get('/targets', getAttackTargets);

// Simula un combattimento
router.post('/simulate', simulateCombat);

export default router;