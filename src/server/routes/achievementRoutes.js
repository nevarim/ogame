import express from 'express';
import AchievementController from '../controllers/achievementController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Tutte le route degli achievements richiedono autenticazione
router.use(verifyToken);

// GET /api/achievements - Recupera tutti gli achievements disponibili
router.get('/', AchievementController.getAllAchievements);

// GET /api/achievements/categories/:category - Recupera achievements per categoria
router.get('/categories/:category', AchievementController.getAchievementsByCategory);

// GET /api/achievements/player - Recupera gli achievements del giocatore
router.get('/player', AchievementController.getPlayerAchievements);

// GET /api/achievements/player/stats - Recupera le statistiche degli achievements del giocatore
router.get('/player/stats', AchievementController.getPlayerStats);

// GET /api/achievements/player/progress - Recupera il progresso dettagliato del giocatore
router.get('/player/progress', AchievementController.getPlayerProgress);

// POST /api/achievements/player/initialize - Inizializza gli achievements per il giocatore
router.post('/player/initialize', AchievementController.initializeAchievements);

// POST /api/achievements/:achievementId/claim - Reclama i premi di un achievement
router.post('/:achievementId/claim', AchievementController.claimRewards);

// PUT /api/achievements/:achievementName/progress - Aggiorna il progresso (test/admin)
router.put('/:achievementName/progress', AchievementController.updateProgress);

// GET /api/achievements/leaderboard - Recupera la classifica degli achievements
router.get('/leaderboard', AchievementController.getLeaderboard);

export default router;