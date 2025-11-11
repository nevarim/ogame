import NotificationService from '../services/notificationService.js';
import websocketServer from '../websocket/websocketServer.js';
import Notification from '../models/Notification.js';

class NotificationController {
  /**
   * Recupera le notifiche del giocatore
   */
  static async getNotifications(req, res) {
    try {
      const playerId = req.user.id;
      const { limit = 50, unread_only = false } = req.query;

      const notifications = await NotificationService.getPlayerNotifications(
        playerId,
        parseInt(limit),
        unread_only === 'true'
      );

      res.json({
        success: true,
        data: notifications
      });
    } catch (error) {
      console.error('Errore nel recupero delle notifiche:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Conta le notifiche non lette
   */
  static async getUnreadCount(req, res) {
    try {
      const playerId = req.user.id;

      const count = await NotificationService.getUnreadCount(playerId);

      res.json({
        success: true,
        data: { unread_count: count }
      });
    } catch (error) {
      console.error('Errore nel conteggio delle notifiche non lette:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Marca una notifica come letta
   */
  static async markAsRead(req, res) {
    try {
      const playerId = req.user.id;
      const { id } = req.params;

      const success = await NotificationService.markAsRead(
        parseInt(id),
        playerId
      );

      if (success) {
        res.json({
          success: true,
          message: 'Notifica marcata come letta'
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Notifica non trovata'
        });
      }
    } catch (error) {
      console.error('Errore nel marcare la notifica come letta:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Marca tutte le notifiche come lette
   */
  static async markAllAsRead(req, res) {
    try {
      const playerId = req.user.id;

      const updatedCount = await NotificationService.markAllAsRead(playerId);

      res.json({
        success: true,
        message: `${updatedCount} notifiche marcate come lette`
      });
    } catch (error) {
      console.error('Errore nel marcare tutte le notifiche come lette:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Elimina una notifica specifica
   */
  static async deleteNotification(req, res) {
    try {
      const playerId = req.user.id;
      const notificationId = req.params.id;

      const deleted = await NotificationService.deleteNotification(playerId, notificationId);

      if (deleted) {
        res.json({
          success: true,
          message: 'Notifica eliminata con successo'
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Notifica non trovata'
        });
      }
    } catch (error) {
      console.error('Errore nell\'eliminazione della notifica:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Elimina tutte le notifiche dell'utente
   */
  static async clearAllNotifications(req, res) {
    try {
      const playerId = req.user.id;

      const deletedCount = await NotificationService.clearAllNotifications(playerId);

      res.json({
        success: true,
        message: `${deletedCount} notifiche eliminate`
      });
    } catch (error) {
      console.error('Errore nell\'eliminazione di tutte le notifiche:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }

  /**
   * Crea una notifica di test (solo per sviluppo)
   */
  static async createTestNotification(req, res) {
    try {
      const playerId = req.user.id;
      const { type = 'general', title = 'Test Notification', message = 'This is a test notification' } = req.body;

      const notification = await Notification.createNotification({
        userId: playerId,
        type,
        title,
        message,
        priority: 'medium'
      });

      // Invia la notifica in tempo reale
      if (websocketServer.wsServer) {
        websocketServer.sendNotification(playerId, {
          type: 'notification',
          data: notification
        });
      }

      res.json({
        success: true,
        data: notification,
        message: 'Notifica di test creata'
      });
    } catch (error) {
      console.error('Errore nella creazione della notifica di test:', error);
      res.status(500).json({
        success: false,
        error: 'Errore interno del server'
      });
    }
  }
}

export default NotificationController;