import express from 'express';
import NotificationController from '../controllers/notificationController.js';
import { verifyToken } from '../config/auth.js';

const router = express.Router();

// Tutte le route delle notifiche richiedono autenticazione
router.use(verifyToken);

// GET /api/notifications - Recupera le notifiche del giocatore
router.get('/', NotificationController.getNotifications);

// GET /api/notifications/unread-count - Conta le notifiche non lette
router.get('/unread-count', NotificationController.getUnreadCount);

// PUT /api/notifications/:id/read - Marca una notifica come letta
router.put('/:id/read', NotificationController.markAsRead);

// PUT /api/notifications/mark-all-read - Marca tutte le notifiche come lette
router.put('/mark-all-read', NotificationController.markAllAsRead);

// DELETE /api/notifications/:id - Elimina una notifica specifica
router.delete('/:id', NotificationController.deleteNotification);

// DELETE /api/notifications/clear-all - Elimina tutte le notifiche dell'utente
router.delete('/clear-all', NotificationController.clearAllNotifications);

// POST /api/notifications/test - Crea una notifica di test (solo per sviluppo)
router.post('/test', NotificationController.createTestNotification);

export default router;