import express from 'express';
const router = express.Router();
import ChatController from '../controllers/chatController.js';
import { authenticateToken } from '../middleware/auth.js';

// Middleware di autenticazione per tutte le routes
router.use(authenticateToken);

// ===== ROUTES CHAT ALLEANZA =====

// GET /api/chat/alliance/:allianceId/messages - Ottenere messaggi chat alleanza
router.get('/alliance/:allianceId/messages', ChatController.getAllianceChatMessages);

// POST /api/chat/alliance/:allianceId/messages - Inviare messaggio in chat alleanza
router.post('/alliance/:allianceId/messages', ChatController.sendAllianceChatMessage);

// ===== ROUTES MESSAGGI PRIVATI =====

// GET /api/chat/conversations - Ottenere lista conversazioni
router.get('/conversations', ChatController.getConversations);

// GET /api/chat/conversations/:conversationId/messages - Ottenere messaggi di una conversazione
router.get('/conversations/:conversationId/messages', ChatController.getConversationMessages);

// POST /api/chat/messages - Inviare messaggio privato
router.post('/messages', ChatController.sendPrivateMessage);

// POST /api/chat/conversations - Iniziare nuova conversazione
router.post('/conversations', ChatController.startConversation);

// GET /api/chat/unread-count - Contare messaggi non letti totali
router.get('/unread-count', ChatController.getUnreadMessagesCount);

// ===== ROUTES GESTIONE BLOCCHI =====

// POST /api/chat/block - Bloccare un giocatore
router.post('/block', ChatController.blockPlayer);

// DELETE /api/chat/block/:playerId - Sbloccare un giocatore
router.delete('/block/:playerId', ChatController.unblockPlayer);

// GET /api/chat/blocked - Ottenere lista giocatori bloccati
router.get('/blocked', ChatController.getBlockedPlayers);

export default router;