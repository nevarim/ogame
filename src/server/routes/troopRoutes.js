const express = require('express');
const router = express.Router();
const { getTroopsMetadata } = require('../controllers/troopController');
const authMiddleware = require('../middleware/authMiddleware');

// Endpoint protetto per ottenere i metadati delle truppe
router.get('/metadata', authMiddleware, getTroopsMetadata);

module.exports = router;