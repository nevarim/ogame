const express = require('express');
const router = express.Router();
const AIImageController = require('../controllers/AIImageController');
const authMiddleware = require('../middleware/auth');

// Protegge tutte le rotte con il middleware di autenticazione
router.use(authMiddleware);

// Genera una nuova immagine per una creatura
router.post('/creature/:creatureId/immagine', AIImageController.generaImmagineCreatura);

// Recupera tutte le immagini generate per una creatura
router.get('/creature/:creatureId/immagini', AIImageController.getImmaginiCreatura);

module.exports = router;