import AchievementService from '../services/achievementService.js';
import Achievement from '../models/Achievement.js';
import PlayerAchievement from '../models/PlayerAchievement.js';

class AchievementController {
  /**
   * Recupera tutti gli achievements disponibili
   */
  static async getAllAchievements(req, res) {
    try {
      const achievements = await AchievementService.getAllAchievements();
      
      res.json({
        success: true,
        data: achievements
      });
    } catch (error) {
      console.error('Errore nel recupero degli achievements:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Recupera gli achievements per categoria
   */
  static async getAchievementsByCategory(req, res) {
    try {
      const { category } = req.params;
      const achievements = await AchievementService.getAchievementsByCategory(category);
      
      res.json({
        success: true,
        data: achievements
      });
    } catch (error) {
      console.error('Errore nel recupero degli achievements per categoria:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Recupera gli achievements del giocatore
   */
  static async getPlayerAchievements(req, res) {
    try {
      const playerId = req.user.id;
      const { completed, category, limit = 50 } = req.query;
      
      const options = {
        completed: completed !== undefined ? completed === 'true' : undefined,
        category,
        limit: parseInt(limit)
      };
      
      const achievements = await AchievementService.getPlayerAchievements(playerId, options);
      
      res.json({
        success: true,
        data: achievements
      });
    } catch (error) {
      console.error('Errore nel recupero degli achievements del giocatore:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Recupera le statistiche degli achievements del giocatore
   */
  static async getPlayerStats(req, res) {
    try {
      const playerId = req.user.id;
      const stats = await AchievementService.getPlayerStats(playerId);
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Errore nel recupero delle statistiche achievements:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Recupera il progresso dettagliato degli achievements del giocatore
   */
  static async getPlayerProgress(req, res) {
    try {
      const playerId = req.user.id;
      
      // Recupera tutti gli achievements con il progresso del giocatore
      const playerAchievements = await PlayerAchievement.findAll({
        where: { player_id: playerId },
        include: [{
          model: Achievement,
          as: 'achievement'
        }],
        order: [['achievement', 'category'], ['achievement', 'points']]
      });
      
      // Raggruppa per categoria
      const progressByCategory = {};
      
      playerAchievements.forEach(pa => {
        const category = pa.achievement.category;
        if (!progressByCategory[category]) {
          progressByCategory[category] = {
            category,
            achievements: [],
            total: 0,
            completed: 0,
            total_points: 0,
            earned_points: 0
          };
        }
        
        progressByCategory[category].achievements.push({
          id: pa.achievement.id,
          name: pa.achievement.name,
          description: pa.achievement.description,
          icon: pa.achievement.icon,
          type: pa.achievement.type,
          difficulty: pa.achievement.difficulty,
          points: pa.achievement.points,
          progress: pa.progress,
          progress_percentage: pa.progress_percentage,
          is_completed: pa.is_completed,
          completed_at: pa.completed_at,
          rewards_claimed: pa.rewards_claimed,
          rewards: pa.achievement.rewards
        });
        
        progressByCategory[category].total++;
        progressByCategory[category].total_points += pa.achievement.points;
        
        if (pa.is_completed) {
          progressByCategory[category].completed++;
          progressByCategory[category].earned_points += pa.points_earned;
        }
      });
      
      res.json({
        success: true,
        data: {
          categories: Object.values(progressByCategory),
          summary: await AchievementService.getPlayerStats(playerId)
        }
      });
    } catch (error) {
      console.error('Errore nel recupero del progresso achievements:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Reclama i premi di un achievement
   */
  static async claimRewards(req, res) {
    try {
      const playerId = req.user.id;
      const { achievementId } = req.params;
      
      const playerAchievement = await AchievementService.claimRewards(playerId, parseInt(achievementId));
      
      res.json({
        success: true,
        message: 'Premi reclamati con successo',
        data: playerAchievement
      });
    } catch (error) {
      console.error('Errore nel reclamo dei premi:', error);
      
      if (error.message.includes('non trovato')) {
        res.status(404).json({
          success: false,
          error: 'Achievement non trovato'
        });
      } else if (error.message.includes('Cannot claim rewards')) {
        res.status(400).json({
          success: false,
          error: 'Non è possibile reclamare i premi per questo achievement'
        });
      } else {
        res.status(500).json({
          success: false,
          error: 'Errore interno del server'
        });
      }
    }
  }

  /**
   * Inizializza gli achievements per il giocatore (utile per nuovi giocatori)
   */
  static async initializeAchievements(req, res) {
    try {
      const playerId = req.user.id;
      const newCount = await AchievementService.initializePlayerAchievements(playerId);
      
      res.json({
        success: true,
        message: `${newCount} nuovi achievements inizializzati`,
        data: { new_achievements: newCount }
      });
    } catch (error) {
      console.error('Errore nell\'inizializzazione degli achievements:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Aggiorna manualmente il progresso di un achievement (solo per test/admin)
   */
  static async updateProgress(req, res) {
    try {
      const playerId = req.user.id;
      const { achievementName } = req.params;
      const { progressData } = req.body;
      
      const playerAchievement = await AchievementService.updateProgress(
        playerId,
        achievementName,
        progressData
      );
      
      if (!playerAchievement) {
        return res.status(404).json({
          success: false,
          error: 'Achievement non trovato'
        });
      }
      
      res.json({
        success: true,
        message: 'Progresso aggiornato con successo',
        data: playerAchievement
      });
    } catch (error) {
      console.error('Errore nell\'aggiornamento del progresso:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Recupera la classifica degli achievements (top players)
   */
  static async getLeaderboard(req, res) {
    try {
      const { limit = 10, category } = req.query;
      
      let whereClause = {};
      if (category) {
        whereClause = {
          '$achievement.category$': category
        };
      }
      
      const leaderboard = await PlayerAchievement.findAll({
        attributes: [
          'player_id',
          [PlayerAchievement.sequelize.fn('COUNT', PlayerAchievement.sequelize.col('PlayerAchievement.id')), 'completed_count'],
          [PlayerAchievement.sequelize.fn('SUM', PlayerAchievement.sequelize.col('points_earned')), 'total_points']
        ],
        include: [{
          model: Achievement,
          as: 'achievement',
          attributes: []
        }, {
          model: Player,
          as: 'player',
          attributes: ['id', 'username', 'level']
        }],
        where: {
          is_completed: true,
          ...whereClause
        },
        group: ['player_id', 'player.id'],
        order: [[PlayerAchievement.sequelize.literal('total_points'), 'DESC']],
        limit: parseInt(limit)
      });
      
      res.json({
        success: true,
        data: leaderboard
      });
    } catch (error) {
      console.error('Errore nel recupero della classifica achievements:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }
}

export default AchievementController;