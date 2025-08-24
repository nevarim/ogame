const express = require('express');
const router = express.Router();
const { getResourcesMetadata, getPlayerResources } = require('../controllers/resourceController');
const { verifyToken } = require('../config/auth');

// Endpoint protetto per ottenere i metadati delle risorse
router.get('/metadata', verifyToken, getResourcesMetadata);

// Endpoint protetto per ottenere le risorse del giocatore
router.get('/player', verifyToken, getPlayerResources);

module.exports = router;