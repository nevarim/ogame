import express from 'express';
import { getPlayableRaces, updatePlayerRace } from '../controllers/raceController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// GET /api/races/playable - Ottieni tutte le razze giocabili
router.get('/playable', getPlayableRaces);

// PUT /api/races/player - Aggiorna la razza del giocatore (protetto)
router.put('/player', verifyToken, updatePlayerRace);

export default router;