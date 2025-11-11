import Achievement from '../models/Achievement.js';
import PlayerAchievement from '../models/PlayerAchievement.js';
import Player from '../models/Player.js';
import NotificationService from './notificationService.js';
import websocketServer from '../websocket/websocketServer.js';

class AchievementService {
  /**
   * Inizializza gli achievements per un nuovo giocatore
   * @param {number} playerId - ID del giocatore
   */
  static async initializePlayerAchievements(playerId) {
    try {
      const newCount = await PlayerAchievement.initializePlayerAchievements(playerId);
      console.log(`Inizializzati ${newCount} nuovi achievements per il giocatore ${playerId}`);
      return newCount;
    } catch (error) {
      console.error('Errore nell\'inizializzazione degli achievements:', error);
      throw error;
    }
  }

  /**
   * Aggiorna il progresso di un achievement
   * @param {number} playerId - ID del giocatore
   * @param {string} achievementName - Nome dell'achievement
   * @param {object} progressData - Dati di progresso
   */
  static async updateProgress(playerId, achievementName, progressData) {
    try {
      const achievement = await Achievement.findOne({ where: { name: achievementName } });
      if (!achievement) {
        console.warn(`Achievement '${achievementName}' non trovato`);
        return null;
      }

      let playerAchievement = await PlayerAchievement.findOne({
        where: {
          player_id: playerId,
          achievement_id: achievement.id
        }
      });

      if (!playerAchievement) {
        // Crea il player achievement se non esiste
        playerAchievement = await PlayerAchievement.create({
          player_id: playerId,
          achievement_id: achievement.id,
          progress: progressData,
          progress_percentage: 0
        });
      }

      const wasCompleted = playerAchievement.is_completed;
      await playerAchievement.updateProgress(progressData);

      // Se l'achievement è stato appena completato, invia notifica
      if (!wasCompleted && playerAchievement.is_completed) {
        await this.notifyAchievementCompleted(playerId, achievement, playerAchievement);
      }

      return playerAchievement;
    } catch (error) {
      console.error('Errore nell\'aggiornamento del progresso achievement:', error);
      throw error;
    }
  }

  /**
   * Controlla e aggiorna gli achievements basati su edifici
   * @param {number} playerId - ID del giocatore
   * @param {string} buildingType - Tipo di edificio
   * @param {number} level - Livello raggiunto
   */
  static async checkBuildingAchievements(playerId, buildingType, level) {
    const achievements = [
      // Achievement per livelli specifici di edifici
      { name: 'first_mine', building: 'metal_mine', level: 1 },
      { name: 'advanced_miner', building: 'metal_mine', level: 10 },
      { name: 'master_miner', building: 'metal_mine', level: 20 },
      { name: 'first_crystal', building: 'crystal_mine', level: 1 },
      { name: 'crystal_expert', building: 'crystal_mine', level: 15 },
      { name: 'first_deuterium', building: 'deuterium_synthesizer', level: 1 },
      { name: 'energy_master', building: 'solar_plant', level: 15 },
      { name: 'fortress_builder', building: 'shipyard', level: 5 }
    ];

    for (const ach of achievements) {
      if (ach.building === buildingType && level >= ach.level) {
        await this.updateProgress(playerId, ach.name, {
          type: 'building_level',
          building: buildingType,
          level: level,
          value: level
        });
      }
    }
  }

  /**
   * Controlla e aggiorna gli achievements basati su ricerca
   * @param {number} playerId - ID del giocatore
   * @param {string} researchType - Tipo di ricerca
   * @param {number} level - Livello raggiunto
   */
  static async checkResearchAchievements(playerId, researchType, level) {
    const achievements = [
      { name: 'first_research', research: 'energy_technology', level: 1 },
      { name: 'tech_pioneer', research: 'computer_technology', level: 5 },
      { name: 'weapons_expert', research: 'weapons_technology', level: 10 },
      { name: 'shield_master', research: 'shielding_technology', level: 8 },
      { name: 'armor_specialist', research: 'armor_technology', level: 8 }
    ];

    for (const ach of achievements) {
      if (ach.research === researchType && level >= ach.level) {
        await this.updateProgress(playerId, ach.name, {
          type: 'research_level',
          research: researchType,
          level: level,
          value: level
        });
      }
    }
  }

  /**
   * Controlla e aggiorna gli achievements basati su risorse
   * @param {number} playerId - ID del giocatore
   * @param {object} resources - Risorse attuali
   */
  static async checkResourceAchievements(playerId, resources) {
    const achievements = [
      { name: 'first_thousand', resource: 'metal', amount: 1000 },
      { name: 'metal_hoarder', resource: 'metal', amount: 100000 },
      { name: 'crystal_collector', resource: 'crystal', amount: 50000 },
      { name: 'deuterium_stockpiler', resource: 'deuterium', amount: 25000 },
      { name: 'resource_master', total: 500000 }
    ];

    const totalResources = (resources.metal || 0) + (resources.crystal || 0) + (resources.deuterium || 0);

    for (const ach of achievements) {
      if (ach.total && totalResources >= ach.total) {
        await this.updateProgress(playerId, ach.name, {
          type: 'total_resources',
          total: totalResources,
          value: totalResources
        });
      } else if (ach.resource && resources[ach.resource] >= ach.amount) {
        await this.updateProgress(playerId, ach.name, {
          type: 'resource_amount',
          resource: ach.resource,
          amount: resources[ach.resource],
          value: resources[ach.resource]
        });
      }
    }
  }

  /**
   * Controlla e aggiorna gli achievements basati su flotta
   * @param {number} playerId - ID del giocatore
   * @param {string} shipType - Tipo di nave
   * @param {number} quantity - Quantità
   */
  static async checkFleetAchievements(playerId, shipType, quantity) {
    const achievements = [
      { name: 'first_ship', ship: 'light_fighter', quantity: 1 },
      { name: 'fighter_squadron', ship: 'light_fighter', quantity: 10 },
      { name: 'heavy_squadron', ship: 'heavy_fighter', quantity: 5 },
      { name: 'cruiser_captain', ship: 'cruiser', quantity: 3 },
      { name: 'battleship_commander', ship: 'battleship', quantity: 1 }
    ];

    for (const ach of achievements) {
      if (ach.ship === shipType && quantity >= ach.quantity) {
        await this.updateProgress(playerId, ach.name, {
          type: 'fleet_quantity',
          ship: shipType,
          quantity: quantity,
          value: quantity
        });
      }
    }
  }

  /**
   * Controlla e aggiorna gli achievements basati su combattimento
   * @param {number} playerId - ID del giocatore
   * @param {string} result - Risultato del combattimento
   * @param {object} details - Dettagli del combattimento
   */
  static async checkCombatAchievements(playerId, result, details) {
    if (result === 'victory') {
      // Incrementa il contatore delle vittorie
      const playerAchievement = await PlayerAchievement.findOne({
        include: [{
          model: Achievement,
          as: 'achievement',
          where: { name: 'first_victory' }
        }],
        where: { player_id: playerId }
      });

      if (playerAchievement) {
        const currentWins = playerAchievement.progress?.wins || 0;
        await this.updateProgress(playerId, 'first_victory', {
          type: 'combat_wins',
          wins: currentWins + 1,
          value: currentWins + 1
        });
      }

      // Achievement per vittorie multiple
      const achievements = [
        { name: 'warrior', wins: 10 },
        { name: 'conqueror', wins: 50 },
        { name: 'warlord', wins: 100 }
      ];

      for (const ach of achievements) {
        const pa = await PlayerAchievement.findOne({
          include: [{
            model: Achievement,
            as: 'achievement',
            where: { name: ach.name }
          }],
          where: { player_id: playerId }
        });

        if (pa) {
          const currentWins = pa.progress?.wins || 0;
          if (currentWins + 1 >= ach.wins) {
            await this.updateProgress(playerId, ach.name, {
              type: 'combat_wins',
              wins: currentWins + 1,
              value: currentWins + 1
            });
          }
        }
      }
    }
  }

  /**
   * Recupera gli achievements di un giocatore
   * @param {number} playerId - ID del giocatore
   * @param {object} options - Opzioni di filtro
   */
  static async getPlayerAchievements(playerId, options = {}) {
    try {
      return await PlayerAchievement.getPlayerAchievements(playerId, options);
    } catch (error) {
      console.error('Errore nel recupero degli achievements del giocatore:', error);
      throw error;
    }
  }

  /**
   * Recupera le statistiche degli achievements di un giocatore
   * @param {number} playerId - ID del giocatore
   */
  static async getPlayerStats(playerId) {
    try {
      return await PlayerAchievement.getPlayerStats(playerId);
    } catch (error) {
      console.error('Errore nel recupero delle statistiche achievements:', error);
      throw error;
    }
  }

  /**
   * Reclama i premi di un achievement
   * @param {number} playerId - ID del giocatore
   * @param {number} achievementId - ID dell'achievement
   */
  static async claimRewards(playerId, achievementId) {
    try {
      const playerAchievement = await PlayerAchievement.findOne({
        where: {
          player_id: playerId,
          achievement_id: achievementId
        },
        include: [{
          model: Achievement,
          as: 'achievement'
        }]
      });

      if (!playerAchievement) {
        throw new Error('Achievement non trovato');
      }

      await playerAchievement.claimRewards();

      // Applica i premi se definiti
      if (playerAchievement.achievement.rewards) {
        await this.applyRewards(playerId, playerAchievement.achievement.rewards);
      }

      return playerAchievement;
    } catch (error) {
      console.error('Errore nel reclamo dei premi achievement:', error);
      throw error;
    }
  }

  /**
   * Applica i premi di un achievement
   * @param {number} playerId - ID del giocatore
   * @param {object} rewards - Premi da applicare
   */
  static async applyRewards(playerId, rewards) {
    try {
      const player = await Player.findByPk(playerId);
      if (!player) return;

      // Applica premi in risorse
      if (rewards.resources) {
        if (rewards.resources.metal) {
          player.metal = (player.metal || 0) + rewards.resources.metal;
        }
        if (rewards.resources.crystal) {
          player.crystal = (player.crystal || 0) + rewards.resources.crystal;
        }
        if (rewards.resources.deuterium) {
          player.deuterium = (player.deuterium || 0) + rewards.resources.deuterium;
        }
      }

      // Applica altri tipi di premi (da implementare)
      if (rewards.experience) {
        // Implementare sistema esperienza
      }

      await player.save();
    } catch (error) {
      console.error('Errore nell\'applicazione dei premi:', error);
      throw error;
    }
  }

  /**
   * Invia notifica per achievement completato
   * @param {number} playerId - ID del giocatore
   * @param {object} achievement - Achievement completato
   * @param {object} playerAchievement - PlayerAchievement
   */
  static async notifyAchievementCompleted(playerId, achievement, playerAchievement) {
    try {
      // Crea notifica
      await NotificationService.createNotification(
        playerId,
        'achievement_completed',
        '🏆 Achievement Sbloccato!',
        `Hai completato l'achievement "${achievement.name}" e guadagnato ${achievement.points} punti!`,
        {
          achievement_id: achievement.id,
          achievement_name: achievement.name,
          points: achievement.points,
          category: achievement.category
        }
      );

      // Invia notifica WebSocket
      if (websocketServer.wsServer) {
        websocketServer.sendAchievementNotification(playerId, {
          type: 'achievement_completed',
          achievement: {
            id: achievement.id,
            name: achievement.name,
            description: achievement.description,
            icon: achievement.icon,
            category: achievement.category,
            points: achievement.points
          },
          player_achievement: {
            completed_at: playerAchievement.completed_at,
            points_earned: playerAchievement.points_earned
          }
        });
      }

      console.log(`Achievement '${achievement.name}' completato dal giocatore ${playerId}`);
    } catch (error) {
      console.error('Errore nella notifica achievement completato:', error);
    }
  }

  /**
   * Recupera tutti gli achievements disponibili
   */
  static async getAllAchievements() {
    try {
      return await Achievement.getActiveAchievements();
    } catch (error) {
      console.error('Errore nel recupero di tutti gli achievements:', error);
      throw error;
    }
  }

  /**
   * Recupera gli achievements per categoria
   * @param {string} category - Categoria
   */
  static async getAchievementsByCategory(category) {
    try {
      return await Achievement.getByCategory(category);
    } catch (error) {
      console.error('Errore nel recupero degli achievements per categoria:', error);
      throw error;
    }
  }
}

export default AchievementService;