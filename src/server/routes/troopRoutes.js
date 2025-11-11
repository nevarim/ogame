import express from 'express';
import { getTroopsMetadata, getPlayerTroops, getAvailableTroops, trainTroops, completeTraining, getTrainingQueue, cancelTraining, speedupTraining } from '../controllers/troopController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Endpoint protetto per ottenere i metadati delle truppe
router.get('/metadata', verifyToken, getTroopsMetadata);

// Endpoint per ottenere le truppe del giocatore
router.get('/player', verifyToken, getPlayerTroops);

// Endpoint per ottenere le truppe disponibili per la razza del giocatore
router.get('/available', verifyToken, getAvailableTroops);

// Endpoint per addestrare truppe
router.post('/train', verifyToken, trainTroops);

// Endpoint per completare l'addestramento
router.post('/complete', verifyToken, completeTraining);

// Endpoint per ottenere la coda di addestramento
router.get('/queue', verifyToken, getTrainingQueue);

// Endpoint per cancellare addestramento
router.delete('/queue/:trainingId', verifyToken, cancelTraining);

// Endpoint per accelerare addestramento
router.post('/speedup/:trainingId', verifyToken, speedupTraining);

export default router;