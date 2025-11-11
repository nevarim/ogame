import { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { logger } from '../utils/logger.js';

/**
 * WebSocket Server for real-time notifications
 */
class GameWebSocketServer {
  constructor() {
    this.wss = null;
    this.clients = new Map(); // userId -> Set of WebSocket connections
    this.heartbeatInterval = null;
  }

  /**
   * Initialize WebSocket server
   */
  init(server) {
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws'
    });

    this.wss.on('connection', this.handleConnection.bind(this));
    this.startHeartbeat();
    
    logger.info('WebSocket server initialized');
  }

  /**
   * Handle new WebSocket connection
   */
  async handleConnection(ws, request) {
    try {
      // Extract token from query parameters or headers
      const url = new URL(request.url, `http://${request.headers.host}`);
      const token = url.searchParams.get('token') || request.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        ws.close(1008, 'Token required');
        return;
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);

      if (!user) {
        ws.close(1008, 'Invalid user');
        return;
      }

      // Store connection
      ws.userId = user._id.toString();
      ws.username = user.username;
      ws.isAlive = true;

      if (!this.clients.has(ws.userId)) {
        this.clients.set(ws.userId, new Set());
      }
      this.clients.get(ws.userId).add(ws);

      logger.info(`WebSocket connected: ${user.username} (${ws.userId})`);

      // Send welcome message
      this.sendToUser(ws.userId, {
        type: 'connection',
        message: 'Connected to game server',
        timestamp: new Date().toISOString()
      });

      // Handle messages
      ws.on('message', (data) => this.handleMessage(ws, data));
      
      // Handle disconnection
      ws.on('close', () => this.handleDisconnection(ws));
      
      // Handle errors
      ws.on('error', (error) => {
        logger.error(`WebSocket error for user ${ws.userId}:`, error);
      });

      // Handle pong for heartbeat
      ws.on('pong', () => {
        ws.isAlive = true;
      });

    } catch (error) {
      logger.error('WebSocket connection error:', error);
      ws.close(1008, 'Authentication failed');
    }
  }

  /**
   * Handle incoming messages from clients
   */
  handleMessage(ws, data) {
    try {
      const message = JSON.parse(data.toString());
      
      switch (message.type) {
        case 'ping':
          ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
          break;
          
        case 'subscribe':
          // Handle subscription to specific channels
          this.handleSubscription(ws, message.channel);
          break;
          
        case 'unsubscribe':
          // Handle unsubscription from channels
          this.handleUnsubscription(ws, message.channel);
          break;
          
        default:
          logger.warn(`Unknown message type: ${message.type}`);
      }
    } catch (error) {
      logger.error('Error handling WebSocket message:', error);
    }
  }

  /**
   * Handle client disconnection
   */
  handleDisconnection(ws) {
    if (ws.userId && this.clients.has(ws.userId)) {
      this.clients.get(ws.userId).delete(ws);
      
      if (this.clients.get(ws.userId).size === 0) {
        this.clients.delete(ws.userId);
      }
      
      logger.info(`WebSocket disconnected: ${ws.username} (${ws.userId})`);
    }
  }

  /**
   * Handle channel subscription
   */
  handleSubscription(ws, channel) {
    if (!ws.subscriptions) {
      ws.subscriptions = new Set();
    }
    ws.subscriptions.add(channel);
    logger.info(`User ${ws.userId} subscribed to channel: ${channel}`);
  }

  /**
   * Handle channel unsubscription
   */
  handleUnsubscription(ws, channel) {
    if (ws.subscriptions) {
      ws.subscriptions.delete(channel);
      logger.info(`User ${ws.userId} unsubscribed from channel: ${channel}`);
    }
  }

  /**
   * Send message to specific user
   */
  sendToUser(userId, message) {
    const userConnections = this.clients.get(userId);
    if (userConnections) {
      const messageStr = JSON.stringify({
        ...message,
        timestamp: message.timestamp || new Date().toISOString()
      });
      
      userConnections.forEach(ws => {
        if (ws.readyState === ws.OPEN) {
          ws.send(messageStr);
        }
      });
    }
  }

  /**
   * Send message to multiple users
   */
  sendToUsers(userIds, message) {
    userIds.forEach(userId => {
      this.sendToUser(userId, message);
    });
  }

  /**
   * Broadcast message to all connected users
   */
  broadcast(message) {
    const messageStr = JSON.stringify({
      ...message,
      timestamp: message.timestamp || new Date().toISOString()
    });
    
    this.clients.forEach((connections) => {
      connections.forEach(ws => {
        if (ws.readyState === ws.OPEN) {
          ws.send(messageStr);
        }
      });
    });
  }

  /**
   * Send message to users subscribed to a specific channel
   */
  sendToChannel(channel, message) {
    const messageStr = JSON.stringify({
      ...message,
      timestamp: message.timestamp || new Date().toISOString()
    });
    
    this.clients.forEach((connections) => {
      connections.forEach(ws => {
        if (ws.readyState === ws.OPEN && ws.subscriptions?.has(channel)) {
          ws.send(messageStr);
        }
      });
    });
  }

  /**
   * Send resource update notification
   */
  sendResourceUpdate(userId, resources) {
    this.sendToUser(userId, {
      type: 'resource_update',
      data: resources,
      priority: 'low'
    });
  }

  /**
   * Send building completion notification
   */
  sendBuildingComplete(userId, building) {
    this.sendToUser(userId, {
      type: 'building_complete',
      title: 'Costruzione Completata',
      message: `${building.name} è stato completato!`,
      data: building,
      priority: 'medium'
    });
  }

  /**
   * Send troop training completion notification
   */
  sendTroopComplete(userId, troop) {
    this.sendToUser(userId, {
      type: 'troop_complete',
      title: 'Addestramento Completato',
      message: `${troop.quantity} ${troop.name} sono pronti per il combattimento!`,
      data: troop,
      priority: 'medium'
    });
  }

  /**
   * Send research completion notification
   */
  sendResearchComplete(userId, research) {
    this.sendToUser(userId, {
      type: 'research_complete',
      title: 'Ricerca Completata',
      message: `${research.name} è stata completata!`,
      data: research,
      priority: 'medium'
    });
  }

  /**
   * Send attack notification
   */
  sendAttackNotification(userId, attack) {
    this.sendToUser(userId, {
      type: 'attack',
      title: 'Attacco in Arrivo!',
      message: `Il tuo pianeta è sotto attacco da ${attack.attacker}!`,
      data: attack,
      priority: 'high'
    });
  }

  /**
   * Send alliance message notification
   */
  sendAllianceMessage(userId, message) {
    this.sendToUser(userId, {
      type: 'alliance_message',
      title: 'Messaggio Alleanza',
      message: `Nuovo messaggio da ${message.sender}`,
      data: message,
      priority: 'medium'
    });
  }

  /**
   * Send private message notification
   */
  sendPrivateMessage(userId, message) {
    this.sendToUser(userId, {
      type: 'private_message',
      title: 'Messaggio Privato',
      message: `Nuovo messaggio da ${message.sender}`,
      data: message,
      priority: 'medium'
    });
  }

  /**
   * Send system announcement
   */
  sendSystemAnnouncement(announcement) {
    this.broadcast({
      type: 'system_announcement',
      title: 'Annuncio di Sistema',
      message: announcement.message,
      data: announcement,
      priority: announcement.priority || 'medium'
    });
  }

  /**
   * Send achievement notification
   */
  sendAchievementUnlocked(userId, achievement) {
    this.sendToUser(userId, {
      type: 'achievement_unlocked',
      title: 'Obiettivo Raggiunto!',
      message: `Hai sbloccato: ${achievement.name}`,
      data: achievement,
      priority: 'medium'
    });
  }

  /**
   * Start heartbeat to keep connections alive
   */
  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      this.clients.forEach((connections) => {
        connections.forEach(ws => {
          if (!ws.isAlive) {
            ws.terminate();
            return;
          }
          
          ws.isAlive = false;
          ws.ping();
        });
      });
    }, 30000); // 30 seconds
  }

  /**
   * Stop heartbeat
   */
  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Get connected users count
   */
  getConnectedUsersCount() {
    return this.clients.size;
  }

  /**
   * Get user connection status
   */
  isUserConnected(userId) {
    return this.clients.has(userId) && this.clients.get(userId).size > 0;
  }

  /**
   * Close all connections and cleanup
   */
  close() {
    this.stopHeartbeat();
    
    if (this.wss) {
      this.wss.clients.forEach(ws => {
        ws.close();
      });
      this.wss.close();
    }
    
    this.clients.clear();
    logger.info('WebSocket server closed');
  }
}

// Create singleton instance
const websocketServer = new GameWebSocketServer();

export default websocketServer;
export { GameWebSocketServer };