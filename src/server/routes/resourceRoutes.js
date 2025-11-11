import express from 'express';
import { getResourcesMetadata, getPlayerResources } from '../controllers/resourceController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Endpoint protetto per ottenere i metadati delle risorse
router.get('/metadata', verifyToken, getResourcesMetadata);

// Endpoint protetto per ottenere le risorse del giocatore
router.get('/player', verifyToken, getPlayerResources);

export default router;