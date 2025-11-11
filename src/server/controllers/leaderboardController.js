import { Leaderboard, Player, sequelize } from '../models/index.js';

class LeaderboardController {
  // Ottieni la classifica generale (top 100)
  static async getGeneralLeaderboard(req, res) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const leaderboard = await Leaderboard.findAll({
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username', 'level', 'race_id'],
          include: [{
            model: sequelize.models.Race,
            as: 'race',
            attributes: ['name']
          }]
        }],
        order: [['total_points', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      // Conta il totale per la paginazione
      const totalCount = await Leaderboard.count();

      res.json({
        success: true,
        data: {
          leaderboard,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: offset + limit < totalCount,
            hasPrev: page > 1
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero della classifica generale:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Ottieni la classifica militare
  static async getMilitaryLeaderboard(req, res) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const leaderboard = await Leaderboard.findAll({
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username', 'level', 'race_id'],
          include: [{
            model: sequelize.models.Race,
            as: 'race',
            attributes: ['name']
          }]
        }],
        order: [['military_points', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const totalCount = await Leaderboard.count();

      res.json({
        success: true,
        data: {
          leaderboard,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: offset + limit < totalCount,
            hasPrev: page > 1
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero della classifica militare:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Ottieni la classifica economica
  static async getEconomicLeaderboard(req, res) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const leaderboard = await Leaderboard.findAll({
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username', 'level', 'race_id'],
          include: [{
            model: sequelize.models.Race,
            as: 'race',
            attributes: ['name']
          }]
        }],
        order: [['economic_points', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const totalCount = await Leaderboard.count();

      res.json({
        success: true,
        data: {
          leaderboard,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: offset + limit < totalCount,
            hasPrev: page > 1
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero della classifica economica:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Ottieni la classifica ricerca
  static async getResearchLeaderboard(req, res) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const leaderboard = await Leaderboard.findAll({
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username', 'level', 'race_id'],
          include: [{
            model: sequelize.models.Race,
            as: 'race',
            attributes: ['name']
          }]
        }],
        order: [['research_points', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const totalCount = await Leaderboard.count();

      res.json({
        success: true,
        data: {
          leaderboard,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            hasNext: offset + limit < totalCount,
            hasPrev: page > 1
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero della classifica ricerca:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Ottieni la posizione di un giocatore specifico
  static async getPlayerRanking(req, res) {
    try {
      const playerId = req.user.id;

      const playerLeaderboard = await Leaderboard.findOne({
        where: { player_id: playerId },
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username', 'level', 'race_id'],
          include: [{
            model: sequelize.models.Race,
            as: 'race',
            attributes: ['name']
          }]
        }]
      });

      if (!playerLeaderboard) {
        // Se il giocatore non ha ancora una entry nella classifica, creala
        await Leaderboard.updatePlayerPoints(playerId);
        await Leaderboard.updateRankings();
        
        const newPlayerLeaderboard = await Leaderboard.findOne({
          where: { player_id: playerId },
          include: [{
            model: Player,
            as: 'player',
            attributes: ['id', 'username', 'level', 'race_id'],
            include: [{
              model: sequelize.models.Race,
              as: 'race',
              attributes: ['name']
            }]
          }]
        });
        
        return res.json({
          success: true,
          data: newPlayerLeaderboard
        });
      }

      res.json({
        success: true,
        data: playerLeaderboard
      });
    } catch (error) {
      console.error('Errore nel recupero del ranking del giocatore:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Aggiorna i punteggi di un giocatore
  static async updatePlayerPoints(req, res) {
    try {
      const playerId = req.user.id;

      const updatedPoints = await Leaderboard.updatePlayerPoints(playerId);
      
      // Aggiorna anche le classifiche
      await Leaderboard.updateRankings();

      res.json({
        success: true,
        message: 'Punteggi aggiornati con successo',
        data: updatedPoints
      });
    } catch (error) {
      console.error('Errore nell\'aggiornamento dei punteggi:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Aggiorna tutte le classifiche (solo per admin)
  static async updateAllRankings(req, res) {
    try {
      // Verifica se l'utente è admin
      const player = await Player.findByPk(req.user.id);
      if (!player || !player.is_Admin) {
        return res.status(403).json({
          success: false,
          message: 'Accesso negato. Solo gli amministratori possono eseguire questa operazione.'
        });
      }

      // Aggiorna i punteggi di tutti i giocatori
      const allPlayers = await Player.findAll({ attributes: ['id'] });
      
      for (const player of allPlayers) {
        await Leaderboard.updatePlayerPoints(player.id);
      }
      
      // Aggiorna le classifiche
      await Leaderboard.updateRankings();

      res.json({
        success: true,
        message: `Classifiche aggiornate per ${allPlayers.length} giocatori`
      });
    } catch (error) {
      console.error('Errore nell\'aggiornamento di tutte le classifiche:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Ottieni statistiche generali delle classifiche
  static async getLeaderboardStats(req, res) {
    try {
      const stats = await sequelize.query(`
        SELECT 
          COUNT(*) as total_players,
          AVG(total_points) as avg_total_points,
          MAX(total_points) as max_total_points,
          AVG(military_points) as avg_military_points,
          MAX(military_points) as max_military_points,
          AVG(economic_points) as avg_economic_points,
          MAX(economic_points) as max_economic_points,
          AVG(research_points) as avg_research_points,
          MAX(research_points) as max_research_points
        FROM leaderboards
      `, {
        type: sequelize.QueryTypes.SELECT
      });

      res.json({
        success: true,
        data: stats[0]
      });
    } catch (error) {
      console.error('Errore nel recupero delle statistiche:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }

  // Cerca giocatori nella classifica
  static async searchPlayers(req, res) {
    try {
      const { username, limit = 20 } = req.query;

      if (!username || username.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Il nome utente deve contenere almeno 2 caratteri'
        });
      }

      const players = await Leaderboard.findAll({
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username', 'level', 'race_id'],
          where: {
            username: {
              [sequelize.Op.iLike]: `%${username}%`
            }
          },
          include: [{
            model: sequelize.models.Race,
            as: 'race',
            attributes: ['name']
          }]
        }],
        order: [['total_points', 'DESC']],
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: players
      });
    } catch (error) {
      console.error('Errore nella ricerca dei giocatori:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
}

export default LeaderboardController;