class WebSocketService {
  constructor() {
    this.ws = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectInterval = 3000
    this.listeners = new Map()
    this.isConnected = false
    this.userId = null
  }

  connect(userId) {
    this.userId = userId
    const token = localStorage.getItem('token')
    
    if (!token) {
      console.error('No token found for WebSocket connection')
      return
    }

    try {
      this.ws = new WebSocket(`ws://localhost:3000/ws?token=${token}&userId=${userId}`)
      
      this.ws.onopen = () => {
        console.log('WebSocket connected')
        this.isConnected = true
        this.reconnectAttempts = 0
        this.emit('connected')
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.handleMessage(data)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      this.ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason)
        this.isConnected = false
        this.emit('disconnected')
        
        if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect()
        }
      }

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        this.emit('error', error)
      }

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close(1000, 'User disconnected')
      this.ws = null
      this.isConnected = false
    }
  }

  scheduleReconnect() {
    this.reconnectAttempts++
    console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
    
    setTimeout(() => {
      if (this.userId) {
        this.connect(this.userId)
      }
    }, this.reconnectInterval * this.reconnectAttempts)
  }

  handleMessage(data) {
    const { type, payload } = data
    
    switch (type) {
      case 'notification':
        this.emit('notification', payload)
        break
      case 'resource_update':
        this.emit('resourceUpdate', payload)
        break
      case 'building_complete':
        this.emit('buildingComplete', payload)
        break
      case 'troop_training_complete':
        this.emit('troopTrainingComplete', payload)
        break
      case 'research_complete':
        this.emit('researchComplete', payload)
        break
      case 'alliance_message':
        this.emit('allianceMessage', payload)
        break
      case 'private_message':
        this.emit('privateMessage', payload)
        break
      case 'system_announcement':
        this.emit('systemAnnouncement', payload)
        break
      default:
        console.log('Unknown message type:', type, payload)
    }
  }

  send(type, payload) {
    if (this.ws && this.isConnected) {
      const message = JSON.stringify({ type, payload })
      this.ws.send(message)
    } else {
      console.warn('WebSocket not connected, cannot send message')
    }
  }

  // Event listener management
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error('Error in WebSocket event callback:', error)
        }
      })
    }
  }

  // Notification methods
  sendNotification(userId, notification) {
    this.send('send_notification', {
      userId,
      notification
    })
  }

  markNotificationAsRead(notificationId) {
    this.send('mark_notification_read', {
      notificationId
    })
  }

  // Chat methods
  sendAllianceMessage(message) {
    this.send('alliance_message', {
      message
    })
  }

  sendPrivateMessage(recipientId, message) {
    this.send('private_message', {
      recipientId,
      message
    })
  }

  // Game state updates
  subscribeToGameUpdates() {
    this.send('subscribe_game_updates', {})
  }

  unsubscribeFromGameUpdates() {
    this.send('unsubscribe_game_updates', {})
  }

  // Utility methods
  getConnectionStatus() {
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts
    }
  }

  // Ping/Pong for connection health
  ping() {
    if (this.isConnected) {
      this.send('ping', { timestamp: Date.now() })
    }
  }

  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      this.ping()
    }, 30000) // Ping every 30 seconds
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }
}

// Create singleton instance
const websocketService = new WebSocketService()

export default websocketService