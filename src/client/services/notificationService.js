import websocketService from './websocketService'

class NotificationService {
  constructor() {
    this.notifications = []
    this.listeners = new Map()
    this.unreadCount = 0
    this.maxNotifications = 100
    this.baseURL = 'http://localhost:3000/api'
    
    // Initialize WebSocket listeners
    this.initializeWebSocketListeners()
  }

  initializeWebSocketListeners() {
    websocketService.on('notification', (notification) => {
      this.addNotification(notification)
    })

    websocketService.on('resourceUpdate', (data) => {
      this.addNotification({
        id: Date.now(),
        type: 'resource_update',
        title: 'Risorse Aggiornate',
        message: `Le tue risorse sono state aggiornate`,
        data: data,
        timestamp: new Date(),
        read: false,
        priority: 'low'
      })
    })

    websocketService.on('buildingComplete', (data) => {
      this.addNotification({
        id: Date.now(),
        type: 'building_complete',
        title: 'Costruzione Completata',
        message: `${data.buildingName} è stato completato!`,
        data: data,
        timestamp: new Date(),
        read: false,
        priority: 'high'
      })
    })

    websocketService.on('troopTrainingComplete', (data) => {
      this.addNotification({
        id: Date.now(),
        type: 'troop_training_complete',
        title: 'Addestramento Completato',
        message: `${data.quantity} ${data.troopName} sono stati addestrati!`,
        data: data,
        timestamp: new Date(),
        read: false,
        priority: 'medium'
      })
    })

    websocketService.on('researchComplete', (data) => {
      this.addNotification({
        id: Date.now(),
        type: 'research_complete',
        title: 'Ricerca Completata',
        message: `La ricerca ${data.researchName} è stata completata!`,
        data: data,
        timestamp: new Date(),
        read: false,
        priority: 'high'
      })
    })

    websocketService.on('allianceMessage', (data) => {
      this.addNotification({
        id: Date.now(),
        type: 'alliance_message',
        title: 'Nuovo Messaggio Alleanza',
        message: `${data.senderName}: ${data.message.substring(0, 50)}...`,
        data: data,
        timestamp: new Date(),
        read: false,
        priority: 'medium'
      })
    })

    websocketService.on('privateMessage', (data) => {
      this.addNotification({
        id: Date.now(),
        type: 'private_message',
        title: 'Nuovo Messaggio Privato',
        message: `${data.senderName}: ${data.message.substring(0, 50)}...`,
        data: data,
        timestamp: new Date(),
        read: false,
        priority: 'high'
      })
    })

    websocketService.on('systemAnnouncement', (data) => {
      this.addNotification({
        id: Date.now(),
        type: 'system_announcement',
        title: 'Annuncio di Sistema',
        message: data.message,
        data: data,
        timestamp: new Date(),
        read: false,
        priority: 'high'
      })
    })
  }

  async loadNotifications() {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${this.baseURL}/notifications`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Errore nel caricamento delle notifiche')
      }

      const data = await response.json()
      this.notifications = data.notifications || []
      this.updateUnreadCount()
      this.emit('notificationsLoaded', this.notifications)
      
      return this.notifications
    } catch (error) {
      console.error('Errore nel caricamento delle notifiche:', error)
      throw error
    }
  }

  addNotification(notification) {
    // Add timestamp if not present
    if (!notification.timestamp) {
      notification.timestamp = new Date()
    }

    // Add to beginning of array
    this.notifications.unshift(notification)

    // Limit notifications count
    if (this.notifications.length > this.maxNotifications) {
      this.notifications = this.notifications.slice(0, this.maxNotifications)
    }

    // Update unread count
    this.updateUnreadCount()

    // Emit events
    this.emit('notificationAdded', notification)
    this.emit('notificationsUpdated', this.notifications)

    // Show browser notification if permission granted
    this.showBrowserNotification(notification)

    // Play notification sound
    this.playNotificationSound(notification.priority)
  }

  async markAsRead(notificationId) {
    try {
      const notification = this.notifications.find(n => n.id === notificationId)
      if (notification && !notification.read) {
        notification.read = true
        this.updateUnreadCount()
        this.emit('notificationRead', notification)
        this.emit('notificationsUpdated', this.notifications)

        // Mark as read on server
        const token = localStorage.getItem('token')
        await fetch(`${this.baseURL}/notifications/${notificationId}/read`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        // Notify WebSocket
        websocketService.markNotificationAsRead(notificationId)
      }
    } catch (error) {
      console.error('Errore nel segnare la notifica come letta:', error)
    }
  }

  async markAllAsRead() {
    try {
      const unreadNotifications = this.notifications.filter(n => !n.read)
      
      unreadNotifications.forEach(notification => {
        notification.read = true
      })

      this.updateUnreadCount()
      this.emit('allNotificationsRead')
      this.emit('notificationsUpdated', this.notifications)

      // Mark all as read on server
      const token = localStorage.getItem('token')
      await fetch(`${this.baseURL}/notifications/mark-all-read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

    } catch (error) {
      console.error('Errore nel segnare tutte le notifiche come lette:', error)
    }
  }

  async deleteNotification(notificationId) {
    try {
      this.notifications = this.notifications.filter(n => n.id !== notificationId)
      this.updateUnreadCount()
      this.emit('notificationDeleted', notificationId)
      this.emit('notificationsUpdated', this.notifications)

      // Delete on server
      const token = localStorage.getItem('token')
      await fetch(`${this.baseURL}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

    } catch (error) {
      console.error('Errore nell\'eliminazione della notifica:', error)
    }
  }

  async clearAllNotifications() {
    try {
      this.notifications = []
      this.unreadCount = 0
      this.emit('notificationsCleared')
      this.emit('notificationsUpdated', this.notifications)

      // Clear on server
      const token = localStorage.getItem('token')
      await fetch(`${this.baseURL}/notifications/clear`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

    } catch (error) {
      console.error('Errore nella pulizia delle notifiche:', error)
    }
  }

  updateUnreadCount() {
    const oldCount = this.unreadCount
    this.unreadCount = this.notifications.filter(n => !n.read).length
    
    if (oldCount !== this.unreadCount) {
      this.emit('unreadCountChanged', this.unreadCount)
    }
  }

  getNotifications(filter = {}) {
    let filtered = [...this.notifications]

    if (filter.type) {
      filtered = filtered.filter(n => n.type === filter.type)
    }

    if (filter.read !== undefined) {
      filtered = filtered.filter(n => n.read === filter.read)
    }

    if (filter.priority) {
      filtered = filtered.filter(n => n.priority === filter.priority)
    }

    if (filter.limit) {
      filtered = filtered.slice(0, filter.limit)
    }

    return filtered
  }

  getUnreadCount() {
    return this.unreadCount
  }

  // Browser notification
  async requestNotificationPermission() {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      return permission === 'granted'
    }
    return false
  }

  showBrowserNotification(notification) {
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: notification.id,
        requireInteraction: notification.priority === 'high'
      })

      browserNotification.onclick = () => {
        window.focus()
        this.emit('notificationClicked', notification)
        browserNotification.close()
      }

      // Auto close after 5 seconds for non-high priority
      if (notification.priority !== 'high') {
        setTimeout(() => {
          browserNotification.close()
        }, 5000)
      }
    }
  }

  // Sound notification
  playNotificationSound(priority = 'medium') {
    try {
      const audio = new Audio()
      
      switch (priority) {
        case 'high':
          audio.src = '/sounds/notification-high.mp3'
          break
        case 'medium':
          audio.src = '/sounds/notification-medium.mp3'
          break
        case 'low':
          audio.src = '/sounds/notification-low.mp3'
          break
        default:
          audio.src = '/sounds/notification-default.mp3'
      }
      
      audio.volume = 0.3
      audio.play().catch(error => {
        // Ignore audio play errors (user interaction required)
      })
    } catch (error) {
      // Ignore audio errors
    }
  }

  // Event management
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
          console.error('Error in notification event callback:', error)
        }
      })
    }
  }

  // Utility methods
  getNotificationIcon(type) {
    const icons = {
      resource_update: '💰',
      building_complete: '🏗️',
      troop_training_complete: '⚔️',
      research_complete: '🔬',
      alliance_message: '🛡️',
      private_message: '💬',
      system_announcement: '📢',
      achievement: '🏆',
      warning: '⚠️',
      error: '❌',
      success: '✅',
      info: 'ℹ️'
    }
    
    return icons[type] || '🔔'
  }

  formatNotificationTime(timestamp) {
    const now = new Date()
    const notificationTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60))

    if (diffInMinutes < 1) {
      return 'Ora'
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m fa`
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60)
      return `${hours}h fa`
    } else {
      const days = Math.floor(diffInMinutes / 1440)
      return `${days}g fa`
    }
  }
}

// Create singleton instance
const notificationService = new NotificationService()

export default notificationService