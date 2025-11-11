import React, { useState, useEffect, useRef } from 'react'
import notificationService from '../../services/notificationService'
import './NotificationCenter.css'

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    // Load initial notifications
    loadNotifications()

    // Set up event listeners
    const handleNotificationsUpdated = (updatedNotifications) => {
      setNotifications(updatedNotifications)
    }

    const handleUnreadCountChanged = (count) => {
      setUnreadCount(count)
    }

    const handleNotificationAdded = (notification) => {
      // Show toast notification for new notifications
      showToastNotification(notification)
    }

    notificationService.on('notificationsUpdated', handleNotificationsUpdated)
    notificationService.on('unreadCountChanged', handleUnreadCountChanged)
    notificationService.on('notificationAdded', handleNotificationAdded)

    // Click outside to close
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      notificationService.off('notificationsUpdated', handleNotificationsUpdated)
      notificationService.off('unreadCountChanged', handleUnreadCountChanged)
      notificationService.off('notificationAdded', handleNotificationAdded)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const loadNotifications = async () => {
    try {
      setIsLoading(true)
      await notificationService.loadNotifications()
      setNotifications(notificationService.getNotifications())
      setUnreadCount(notificationService.getUnreadCount())
    } catch (error) {
      console.error('Errore nel caricamento delle notifiche:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const showToastNotification = (notification) => {
    // Create toast element
    const toast = document.createElement('div')
    toast.className = `notification-toast ${notification.priority}`
    toast.innerHTML = `
      <div class="toast-icon">${notificationService.getNotificationIcon(notification.type)}</div>
      <div class="toast-content">
        <div class="toast-title">${notification.title}</div>
        <div class="toast-message">${notification.message}</div>
      </div>
      <button class="toast-close">×</button>
    `

    // Add to page
    document.body.appendChild(toast)

    // Close button functionality
    const closeBtn = toast.querySelector('.toast-close')
    closeBtn.addEventListener('click', () => {
      toast.remove()
    })

    // Auto remove after 5 seconds
    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove()
      }
    }, 5000)

    // Click to mark as read and open notification center
    toast.addEventListener('click', (e) => {
      if (e.target !== closeBtn) {
        notificationService.markAsRead(notification.id)
        setIsOpen(true)
        toast.remove()
      }
    })
  }

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await notificationService.markAsRead(notification.id)
    }

    // Handle different notification types
    switch (notification.type) {
      case 'building_complete':
        // Navigate to buildings section
        window.dispatchEvent(new CustomEvent('navigateToSection', { detail: 'buildings' }))
        break
      case 'troop_training_complete':
        // Navigate to troops section
        window.dispatchEvent(new CustomEvent('navigateToSection', { detail: 'troops' }))
        break
      case 'research_complete':
        // Navigate to research section
        window.dispatchEvent(new CustomEvent('navigateToSection', { detail: 'research' }))
        break
      case 'alliance_message':
        // Navigate to alliance chat
        window.dispatchEvent(new CustomEvent('navigateToSection', { detail: 'alliance-chat' }))
        break
      case 'private_message':
        // Navigate to private messages
        window.dispatchEvent(new CustomEvent('navigateToSection', { detail: 'private-messages' }))
        break
      default:
        break
    }

    setIsOpen(false)
  }

  const handleMarkAllAsRead = async () => {
    await notificationService.markAllAsRead()
  }

  const handleClearAll = async () => {
    if (window.confirm('Sei sicuro di voler eliminare tutte le notifiche?')) {
      await notificationService.clearAllNotifications()
    }
  }

  const getFilteredNotifications = () => {
    switch (filter) {
      case 'unread':
        return notifications.filter(n => !n.read)
      case 'read':
        return notifications.filter(n => n.read)
      case 'high':
        return notifications.filter(n => n.priority === 'high')
      case 'medium':
        return notifications.filter(n => n.priority === 'medium')
      case 'low':
        return notifications.filter(n => n.priority === 'low')
      default:
        return notifications
    }
  }

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high':
        return 'priority-high'
      case 'medium':
        return 'priority-medium'
      case 'low':
        return 'priority-low'
      default:
        return 'priority-medium'
    }
  }

  const filteredNotifications = getFilteredNotifications()

  return (
    <div className="notification-center" ref={dropdownRef}>
      <button 
        className={`notification-bell ${unreadCount > 0 ? 'has-unread' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Notifiche"
      >
        🔔
        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifiche</h3>
            <div className="notification-actions">
              {unreadCount > 0 && (
                <button 
                  className="btn-mark-all-read"
                  onClick={handleMarkAllAsRead}
                  title="Segna tutte come lette"
                >
                  ✓
                </button>
              )}
              <button 
                className="btn-clear-all"
                onClick={handleClearAll}
                title="Elimina tutte"
              >
                🗑️
              </button>
            </div>
          </div>

          <div className="notification-filters">
            <button 
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              Tutte ({notifications.length})
            </button>
            <button 
              className={filter === 'unread' ? 'active' : ''}
              onClick={() => setFilter('unread')}
            >
              Non lette ({unreadCount})
            </button>
            <button 
              className={filter === 'high' ? 'active' : ''}
              onClick={() => setFilter('high')}
            >
              Priorità Alta
            </button>
          </div>

          <div className="notification-list">
            {isLoading ? (
              <div className="notification-loading">
                <div className="loading-spinner"></div>
                <span>Caricamento notifiche...</span>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="no-notifications">
                <span className="no-notifications-icon">📭</span>
                <p>Nessuna notifica</p>
              </div>
            ) : (
              filteredNotifications.map(notification => (
                <div 
                  key={notification.id}
                  className={`notification-item ${!notification.read ? 'unread' : ''} ${getPriorityClass(notification.priority)}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-icon">
                    {notificationService.getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-content">
                    <div className="notification-title">{notification.title}</div>
                    <div className="notification-message">{notification.message}</div>
                    <div className="notification-time">
                      {notificationService.formatNotificationTime(notification.timestamp)}
                    </div>
                  </div>
                  {!notification.read && (
                    <div className="notification-unread-indicator"></div>
                  )}
                  <button 
                    className="notification-delete"
                    onClick={(e) => {
                      e.stopPropagation()
                      notificationService.deleteNotification(notification.id)
                    }}
                    title="Elimina notifica"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>

          {filteredNotifications.length > 0 && (
            <div className="notification-footer">
              <span className="notification-count">
                {filteredNotifications.length} di {notifications.length} notifiche
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default NotificationCenter