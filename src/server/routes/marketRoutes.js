import express from 'express';
import MarketController from '../controllers/marketController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Tutte le rotte del mercato richiedono autenticazione
router.use(authenticateToken);

// GET /api/market/offers - Ottieni tutte le offerte attive del mercato
router.get('/offers', MarketController.getMarketOffers);

// GET /api/market/my-offers - Ottieni le proprie offerte
router.get('/my-offers', MarketController.getMyOffers);

// POST /api/market/offers - Crea una nuova offerta
router.post('/offers', MarketController.createOffer);

// POST /api/market/offers/:offerId/accept - Accetta un'offerta
router.post('/offers/:offerId/accept', MarketController.acceptOffer);

// DELETE /api/market/offers/:offerId - Cancella un'offerta
router.delete('/offers/:offerId', MarketController.cancelOffer);

// Statistiche del mercato
router.get('/statistics', MarketController.getMarketStatistics);

// Offerte compatibili per il giocatore
router.get('/compatible', MarketController.getCompatibleOffers);

// Offerte popolari
router.get('/popular', MarketController.getPopularOffers);

// Pulizia manuale delle offerte scadute (solo per admin)
router.post('/cleanup', MarketController.cleanupExpiredOffers);

export default router;