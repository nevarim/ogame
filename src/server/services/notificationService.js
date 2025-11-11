import Notification from '../models/Notification.js';
import Player from '../models/Player.js';
import { Op } from 'sequelize';

class NotificationService {
  /**
   * Crea una nuova notifica
   * @param {number} playerId - ID del giocatore
   * @param {string} type - Tipo di notifica
   * @param {string} title - Titolo della notifica
   * @param {string} message - Messaggio della notifica
   * @param {object} data - Dati aggiuntivi
   * @returns {Promise<object>} - Notifica creata
   */
  static async createNotification(playerId, type, title, message, data = {}) {
    try {
      const notification = await Notification.create({
        player_id: playerId,
        type,
        title,
        message,
        data
      });

      return notification;
    } catch (error) {
      console.error('Errore nella creazione della notifica:', error);
      throw error;
    }
  }

  /**
   * Recupera le notifiche di un giocatore
   * @param {number} playerId - ID del giocatore
   * @param {number} limit - Limite di notifiche da recuperare
   * @param {boolean} unreadOnly - Solo notifiche non lette
   * @returns {Promise<Array>} - Array di notifiche
   */
  static async getPlayerNotifications(playerId, limit = 50, unreadOnly = false) {
    try {
      const whereClause = { player_id: playerId };
      
      if (unreadOnly) {
        whereClause.is_read = false;
      }

      const notifications = await Notification.findAll({
        where: whereClause,
        order: [['created_at', 'DESC']],
        limit
      });

      return notifications;
    } catch (error) {
      console.error('Errore nel recupero delle notifiche:', error);
      throw error;
    }
  }

  /**
   * Marca una notifica come letta
   * @param {number} notificationId - ID della notifica
   * @param {number} playerId - ID del giocatore (per sicurezza)
   * @returns {Promise<boolean>} - Successo dell'operazione
   */
  static async markAsRead(notificationId, playerId) {
    try {
      const [updatedRows] = await Notification.update(
        { is_read: true },
        { 
          where: { 
            id: notificationId,
            player_id: playerId
          }
        }
      );

      return updatedRows > 0;
    } catch (error) {
      console.error('Errore nel marcare la notifica come letta:', error);
      throw error;
    }
  }

  /**
   * Marca tutte le notifiche di un giocatore come lette
   * @param {number} playerId - ID del giocatore
   * @returns {Promise<number>} - Numero di notifiche aggiornate
   */
  static async markAllAsRead(playerId) {
    try {
      const [updatedRows] = await Notification.update(
        { is_read: true },
        { 
          where: { 
            player_id: playerId,
            is_read: false
          }
        }
      );

      return updatedRows;
    } catch (error) {
      console.error('Errore nel marcare tutte le notifiche come lette:', error);
      throw error;
    }
  }

  /**
   * Elimina le notifiche vecchie (più di 30 giorni)
   * @returns {Promise<number>} - Numero di notifiche eliminate
   */
  static async cleanupOldNotifications() {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const deletedRows = await Notification.destroy({
        where: {
          created_at: {
            [Op.lt]: thirtyDaysAgo
          }
        }
      });

      return deletedRows;
    } catch (error) {
      console.error('Errore nella pulizia delle notifiche vecchie:', error);
      throw error;
    }
  }

  /**
   * Conta le notifiche non lette di un giocatore
   * @param {number} playerId - ID del giocatore
   * @returns {Promise<number>} - Numero di notifiche non lette
   */
  static async getUnreadCount(playerId) {
    try {
      const count = await Notification.count({
        where: {
          player_id: playerId,
          is_read: false
        }
      });

      return count;
    } catch (error) {
      console.error('Errore nel conteggio delle notifiche non lette:', error);
      throw error;
    }
  }

  /**
   * Notifica completamento costruzione
   * @param {number} playerId - ID del giocatore
   * @param {string} buildingName - Nome dell'edificio
   * @param {number} level - Livello raggiunto
   */
  static async notifyBuildingCompleted(playerId, buildingName, level) {
    await this.createNotification(
      playerId,
      'building_completed',
      'Costruzione Completata',
      `${buildingName} è stato aggiornato al livello ${level}!`,
      { buildingName, level }
    );
  }

  /**
   * Notifica completamento addestramento
   * @param {number} playerId - ID del giocatore
   * @param {string} troopName - Nome della truppa
   * @param {number} quantity - Quantità addestrata
   */
  static async notifyTrainingCompleted(playerId, troopName, quantity) {
    await this.createNotification(
      playerId,
      'training_completed',
      'Addestramento Completato',
      `${quantity} ${troopName} sono stati addestrati con successo!`,
      { troopName, quantity }
    );
  }

  /**
   * Notifica completamento ricerca
   * @param {number} playerId - ID del giocatore
   * @param {string} researchName - Nome della ricerca
   */
  static async notifyResearchCompleted(playerId, researchName) {
    await this.createNotification(
      playerId,
      'research_completed',
      'Ricerca Completata',
      `La ricerca "${researchName}" è stata completata!`,
      { researchName }
    );
  }

  /**
   * Notifica risultato combattimento
   * @param {number} playerId - ID del giocatore
   * @param {string} result - Risultato del combattimento
   * @param {object} details - Dettagli del combattimento
   */
  static async notifyCombatResult(playerId, result, details) {
    try {
      const title = result === 'victory' ? 'Vittoria!' : 'Sconfitta';
      const message = result === 'victory' 
        ? 'Hai vinto il combattimento e ottenuto del bottino!'
        : 'Hai perso il combattimento.';

      await this.createNotification(
        playerId,
        'combat_result',
        title,
        message,
        { result, ...details }
      );
    } catch (error) {
      console.error('Errore nella notifica del risultato del combattimento:', error);
      throw error;
    }
  }

  /**
   * Elimina una notifica specifica
   * @param {number} playerId - ID del giocatore
   * @param {number} notificationId - ID della notifica
   * @returns {Promise<boolean>} - True se eliminata, false se non trovata
   */
  static async deleteNotification(playerId, notificationId) {
    try {
      const result = await Notification.destroy({
        where: {
          id: notificationId,
          player_id: playerId
        }
      });

      return result > 0;
    } catch (error) {
      console.error('Errore nell\'eliminazione della notifica:', error);
      throw error;
    }
  }

  /**
   * Elimina tutte le notifiche di un giocatore
   * @param {number} playerId - ID del giocatore
   * @returns {Promise<number>} - Numero di notifiche eliminate
   */
  static async clearAllNotifications(playerId) {
    try {
      const result = await Notification.destroy({
        where: {
          player_id: playerId
        }
      });

      return result;
    } catch (error) {
      console.error('Errore nell\'eliminazione di tutte le notifiche:', error);
      throw error;
    }
  }

  /**
   * Invia notifica di aggiornamento risorse
   * @param {number} playerId - ID del giocatore
   * @param {object} resources - Risorse aggiornate
   */
  static async notifyResourceUpdate(playerId, resources) {
    try {
      await this.createNotification(
        playerId,
        'resource_update',
        'Risorse Aggiornate',
        'Le tue risorse sono state aggiornate',
        { resources }
      );
    } catch (error) {
      console.error('Errore nella notifica di aggiornamento risorse:', error);
      throw error;
    }
  }

  /**
   * Invia notifica di attacco
   * @param {number} playerId - ID del giocatore
   * @param {object} attackData - Dati dell'attacco
   */
  static async notifyAttack(playerId, attackData) {
    try {
      await this.createNotification(
        playerId,
        'attack',
        'Attacco in Corso!',
        `Sei sotto attacco da ${attackData.attackerName}`,
        attackData
      );
    } catch (error) {
      console.error('Errore nella notifica di attacco:', error);
      throw error;
    }
  }

  /**
   * Invia notifica di messaggio alleanza
   * @param {number} playerId - ID del giocatore
   * @param {object} messageData - Dati del messaggio
   */
  static async notifyAllianceMessage(playerId, messageData) {
    try {
      await this.createNotification(
        playerId,
        'alliance_message',
        'Nuovo Messaggio Alleanza',
        `Nuovo messaggio da ${messageData.senderName}`,
        messageData
      );
    } catch (error) {
      console.error('Errore nella notifica di messaggio alleanza:', error);
      throw error;
    }
  }

  /**
   * Invia notifica di messaggio privato
   * @param {number} playerId - ID del giocatore
   * @param {object} messageData - Dati del messaggio
   */
  static async notifyPrivateMessage(playerId, messageData) {
    try {
      await this.createNotification(
        playerId,
        'private_message',
        'Nuovo Messaggio Privato',
        `Nuovo messaggio da ${messageData.senderName}`,
        messageData
      );
    } catch (error) {
      console.error('Errore nella notifica di messaggio privato:', error);
      throw error;
    }
  }

  /**
   * Invia annuncio di sistema
   * @param {string} title - Titolo dell'annuncio
   * @param {string} message - Messaggio dell'annuncio
   * @param {object} data - Dati aggiuntivi
   */
  static async notifySystemAnnouncement(title, message, data = {}) {
    try {
      // Invia a tutti i giocatori attivi
      const players = await Player.findAll({
        where: {
          last_login: {
            [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Ultimi 7 giorni
          }
        }
      });

      const notifications = players.map(player => ({
        player_id: player.id,
        type: 'system_announcement',
        title,
        message,
        data
      }));

      await Notification.bulkCreate(notifications);
    } catch (error) {
      console.error('Errore nella notifica di annuncio di sistema:', error);
      throw error;
    }
  }
}

export default NotificationService;