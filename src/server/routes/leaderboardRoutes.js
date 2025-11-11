import express from 'express';
import LeaderboardController from '../controllers/leaderboardController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Route pubbliche per visualizzare le classifiche
router.get('/general', LeaderboardController.getGeneralLeaderboard);
router.get('/military', LeaderboardController.getMilitaryLeaderboard);
router.get('/economic', LeaderboardController.getEconomicLeaderboard);
router.get('/research', LeaderboardController.getResearchLeaderboard);
router.get('/stats', LeaderboardController.getLeaderboardStats);
router.get('/search', LeaderboardController.searchPlayers);

// Route protette che richiedono autenticazione
router.get('/my-ranking', authenticateToken, LeaderboardController.getPlayerRanking);
router.post('/update-points', authenticateToken, LeaderboardController.updatePlayerPoints);

// Route admin
router.post('/update-all', authenticateToken, LeaderboardController.updateAllRankings);

export default router;