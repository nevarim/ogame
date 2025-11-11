import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import AllianceChat from '../models/AllianceChat.js';
import PrivateConversation from '../models/PrivateConversation.js';
import PrivateMessage from '../models/PrivateMessage.js';
import PlayerBlock from '../models/PlayerBlock.js';
import Alliance from '../models/Alliance.js';
import AllianceMember from '../models/AllianceMember.js';
import Player from '../models/Player.js';

class ChatController {
  // ===== CHAT ALLEANZA =====
  
  // Ottenere messaggi chat alleanza
  static async getAllianceChatMessages(req, res) {
    try {
      const { allianceId } = req.params;
      const { page = 1, limit = 50 } = req.query;
      const playerId = req.user.id;
      
      // Verifica che il giocatore sia membro dell'alleanza
      const member = await AllianceMember.findOne({
        where: {
          alliance_id: allianceId,
          player_id: playerId
        }
      });
      
      if (!member) {
        return res.status(403).json({
          success: false,
          message: 'Non sei membro di questa alleanza'
        });
      }
      
      const offset = (page - 1) * limit;
      
      const messages = await AllianceChat.findAndCountAll({
        where: { alliance_id: allianceId },
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username']
        }],
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: offset
      });
      
      res.json({
        success: true,
        data: {
          messages: messages.rows.reverse(), // Inverti per mostrare dal più vecchio al più nuovo
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: messages.count,
            totalPages: Math.ceil(messages.count / limit)
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero messaggi alleanza:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // Inviare messaggio in chat alleanza
  static async sendAllianceChatMessage(req, res) {
    try {
      const { allianceId } = req.params;
      const { message, messageType = 'text' } = req.body;
      const playerId = req.user.id;
      
      // Verifica che il giocatore sia membro dell'alleanza
      const member = await AllianceMember.findOne({
        where: {
          alliance_id: allianceId,
          player_id: playerId
        }
      });
      
      if (!member) {
        return res.status(403).json({
          success: false,
          message: 'Non sei membro di questa alleanza'
        });
      }
      
      // Solo leader e officer possono inviare annunci
      if (messageType === 'announcement' && !['leader', 'officer'].includes(member.role)) {
        return res.status(403).json({
          success: false,
          message: 'Solo leader e officer possono inviare annunci'
        });
      }
      
      const chatMessage = await AllianceChat.create({
        alliance_id: allianceId,
        player_id: playerId,
        message: message.trim(),
        message_type: messageType
      });
      
      // Recupera il messaggio con i dati del giocatore
      const messageWithPlayer = await AllianceChat.findByPk(chatMessage.id, {
        include: [{
          model: Player,
          as: 'player',
          attributes: ['id', 'username']
        }]
      });
      
      res.status(201).json({
        success: true,
        message: 'Messaggio inviato con successo',
        data: messageWithPlayer
      });
    } catch (error) {
      console.error('Errore nell\'invio messaggio alleanza:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // ===== MESSAGGI PRIVATI =====
  
  // Ottenere lista conversazioni
  static async getConversations(req, res) {
    try {
      const playerId = req.user.id;
      const { page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;
      
      const conversations = await PrivateConversation.findAndCountAll({
        where: {
          [Op.or]: [
            { participant1_id: playerId },
            { participant2_id: playerId }
          ],
          is_active: true
        },
        include: [
          {
            model: Player,
            as: 'participant1',
            attributes: ['id', 'username']
          },
          {
            model: Player,
            as: 'participant2',
            attributes: ['id', 'username']
          }
        ],
        order: [['last_message_at', 'DESC']],
        limit: parseInt(limit),
        offset: offset
      });
      
      // Aggiungi conteggio messaggi non letti per ogni conversazione
      const conversationsWithUnread = await Promise.all(
        conversations.rows.map(async (conv) => {
          const unreadCount = await PrivateMessage.count({
            where: {
              conversation_id: conv.id,
              receiver_id: playerId,
              is_read: false
            }
          });
          
          return {
            ...conv.toJSON(),
            unread_count: unreadCount
          };
        })
      );
      
      res.json({
        success: true,
        data: {
          conversations: conversationsWithUnread,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: conversations.count,
            totalPages: Math.ceil(conversations.count / limit)
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero conversazioni:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // Ottenere messaggi di una conversazione
  static async getConversationMessages(req, res) {
    try {
      const { conversationId } = req.params;
      const { page = 1, limit = 50 } = req.query;
      const playerId = req.user.id;
      const offset = (page - 1) * limit;
      
      // Verifica che il giocatore sia partecipante della conversazione
      const conversation = await PrivateConversation.findOne({
        where: {
          id: conversationId,
          [Op.or]: [
            { participant1_id: playerId },
            { participant2_id: playerId }
          ]
        }
      });
      
      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversazione non trovata'
        });
      }
      
      const messages = await PrivateMessage.findAndCountAll({
        where: { conversation_id: conversationId },
        include: [
          {
            model: Player,
            as: 'sender',
            attributes: ['id', 'username']
          },
          {
            model: Player,
            as: 'receiver',
            attributes: ['id', 'username']
          }
        ],
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: offset
      });
      
      // Marca come letti i messaggi ricevuti
      await PrivateMessage.update(
        { 
          is_read: true,
          read_at: new Date()
        },
        {
          where: {
            conversation_id: conversationId,
            receiver_id: playerId,
            is_read: false
          }
        }
      );
      
      res.json({
        success: true,
        data: {
          messages: messages.rows.reverse(),
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: messages.count,
            totalPages: Math.ceil(messages.count / limit)
          }
        }
      });
    } catch (error) {
      console.error('Errore nel recupero messaggi conversazione:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // Inviare messaggio privato
  static async sendPrivateMessage(req, res) {
    const transaction = await sequelize.transaction();
    
    try {
      const { receiverId, message } = req.body;
      const senderId = req.user.id;
      
      if (senderId === receiverId) {
        return res.status(400).json({
          success: false,
          message: 'Non puoi inviare messaggi a te stesso'
        });
      }
      
      // Verifica che il ricevente esista
      const receiver = await Player.findByPk(receiverId);
      if (!receiver) {
        return res.status(404).json({
          success: false,
          message: 'Giocatore non trovato'
        });
      }
      
      // Verifica blocchi
      const isBlocked = await PlayerBlock.findOne({
        where: {
          [Op.or]: [
            { blocker_id: receiverId, blocked_id: senderId },
            { blocker_id: senderId, blocked_id: receiverId }
          ]
        }
      });
      
      if (isBlocked) {
        return res.status(403).json({
          success: false,
          message: 'Non puoi inviare messaggi a questo giocatore'
        });
      }
      
      // Trova o crea conversazione (assicura ordine corretto degli ID)
      const [participant1Id, participant2Id] = [senderId, receiverId].sort((a, b) => a - b);
      
      let conversation = await PrivateConversation.findOne({
        where: {
          participant1_id: participant1Id,
          participant2_id: participant2Id
        }
      });
      
      if (!conversation) {
        conversation = await PrivateConversation.create({
          participant1_id: participant1Id,
          participant2_id: participant2Id
        }, { transaction });
      }
      
      // Crea il messaggio
      const privateMessage = await PrivateMessage.create({
        conversation_id: conversation.id,
        sender_id: senderId,
        receiver_id: receiverId,
        message: message.trim()
      }, { transaction });
      
      await transaction.commit();
      
      // Recupera il messaggio con i dati dei giocatori
      const messageWithPlayers = await PrivateMessage.findByPk(privateMessage.id, {
        include: [
          {
            model: Player,
            as: 'sender',
            attributes: ['id', 'username']
          },
          {
            model: Player,
            as: 'receiver',
            attributes: ['id', 'username']
          }
        ]
      });
      
      res.status(201).json({
        success: true,
        message: 'Messaggio inviato con successo',
        data: messageWithPlayers
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Errore nell\'invio messaggio privato:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // Iniziare nuova conversazione
  static async startConversation(req, res) {
    try {
      const { receiverId } = req.body;
      const senderId = req.user.id;
      
      if (senderId === receiverId) {
        return res.status(400).json({
          success: false,
          message: 'Non puoi iniziare una conversazione con te stesso'
        });
      }
      
      // Verifica che il ricevente esista
      const receiver = await Player.findByPk(receiverId);
      if (!receiver) {
        return res.status(404).json({
          success: false,
          message: 'Giocatore non trovato'
        });
      }
      
      // Verifica blocchi
      const isBlocked = await PlayerBlock.findOne({
        where: {
          [Op.or]: [
            { blocker_id: receiverId, blocked_id: senderId },
            { blocker_id: senderId, blocked_id: receiverId }
          ]
        }
      });
      
      if (isBlocked) {
        return res.status(403).json({
          success: false,
          message: 'Non puoi iniziare una conversazione con questo giocatore'
        });
      }
      
      // Trova o crea conversazione
      const [participant1Id, participant2Id] = [senderId, receiverId].sort((a, b) => a - b);
      
      let conversation = await PrivateConversation.findOne({
        where: {
          participant1_id: participant1Id,
          participant2_id: participant2Id
        },
        include: [
          {
            model: Player,
            as: 'participant1',
            attributes: ['id', 'username']
          },
          {
            model: Player,
            as: 'participant2',
            attributes: ['id', 'username']
          }
        ]
      });
      
      if (!conversation) {
        conversation = await PrivateConversation.create({
          participant1_id: participant1Id,
          participant2_id: participant2Id
        });
        
        // Ricarica con le associazioni
        conversation = await PrivateConversation.findByPk(conversation.id, {
          include: [
            {
              model: Player,
              as: 'participant1',
              attributes: ['id', 'username']
            },
            {
              model: Player,
              as: 'participant2',
              attributes: ['id', 'username']
            }
          ]
        });
      }
      
      res.json({
        success: true,
        message: 'Conversazione trovata/creata con successo',
        data: conversation
      });
    } catch (error) {
      console.error('Errore nell\'avvio conversazione:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // ===== GESTIONE BLOCCHI =====
  
  // Bloccare un giocatore
  static async blockPlayer(req, res) {
    try {
      const { playerId, reason } = req.body;
      const blockerId = req.user.id;
      
      if (blockerId === playerId) {
        return res.status(400).json({
          success: false,
          message: 'Non puoi bloccare te stesso'
        });
      }
      
      // Verifica che il giocatore esista
      const player = await Player.findByPk(playerId);
      if (!player) {
        return res.status(404).json({
          success: false,
          message: 'Giocatore non trovato'
        });
      }
      
      // Verifica se già bloccato
      const existingBlock = await PlayerBlock.findOne({
        where: {
          blocker_id: blockerId,
          blocked_id: playerId
        }
      });
      
      if (existingBlock) {
        return res.status(400).json({
          success: false,
          message: 'Giocatore già bloccato'
        });
      }
      
      await PlayerBlock.create({
        blocker_id: blockerId,
        blocked_id: playerId,
        reason: reason || null
      });
      
      res.status(201).json({
        success: true,
        message: 'Giocatore bloccato con successo'
      });
    } catch (error) {
      console.error('Errore nel blocco giocatore:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // Sbloccare un giocatore
  static async unblockPlayer(req, res) {
    try {
      const { playerId } = req.params;
      const blockerId = req.user.id;
      
      const block = await PlayerBlock.findOne({
        where: {
          blocker_id: blockerId,
          blocked_id: playerId
        }
      });
      
      if (!block) {
        return res.status(404).json({
          success: false,
          message: 'Blocco non trovato'
        });
      }
      
      await block.destroy();
      
      res.json({
        success: true,
        message: 'Giocatore sbloccato con successo'
      });
    } catch (error) {
      console.error('Errore nello sblocco giocatore:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // Ottenere lista giocatori bloccati
  static async getBlockedPlayers(req, res) {
    try {
      const blockerId = req.user.id;
      
      const blocks = await PlayerBlock.findAll({
        where: { blocker_id: blockerId },
        include: [{
          model: Player,
          as: 'blocked',
          attributes: ['id', 'username']
        }],
        order: [['created_at', 'DESC']]
      });
      
      res.json({
        success: true,
        data: blocks
      });
    } catch (error) {
      console.error('Errore nel recupero giocatori bloccati:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
  
  // Contare messaggi non letti totali
  static async getUnreadMessagesCount(req, res) {
    try {
      const playerId = req.user.id;
      
      const unreadCount = await PrivateMessage.count({
        where: {
          receiver_id: playerId,
          is_read: false
        }
      });
      
      res.json({
        success: true,
        data: { unread_count: unreadCount }
      });
    } catch (error) {
      console.error('Errore nel conteggio messaggi non letti:', error);
      res.status(500).json({
        success: false,
        message: 'Errore interno del server'
      });
    }
  }
}

export default ChatController;