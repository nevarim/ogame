// Utility per gestire le notifiche toast

class NotificationManager {
  constructor() {
    this.container = null;
    this.notifications = [];
    this.init();
  }

  init() {
    // Crea il container per le notifiche se non esiste
    if (!document.getElementById('notification-container')) {
      this.container = document.createElement('div');
      this.container.id = 'notification-container';
      this.container.className = 'notification-container';
      document.body.appendChild(this.container);
    } else {
      this.container = document.getElementById('notification-container');
    }
  }

  show(message, type = 'info', duration = 4000) {
    const notification = {
      id: Date.now() + Math.random(),
      message,
      type,
      duration
    };

    this.notifications.push(notification);
    this.render(notification);

    // Auto-remove dopo la durata specificata
    if (duration > 0) {
      setTimeout(() => {
        this.remove(notification.id);
      }, duration);
    }

    return notification.id;
  }

  render(notification) {
    const element = document.createElement('div');
    element.className = `notification notification-${notification.type} fade-in`;
    element.setAttribute('data-id', notification.id);
    
    element.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">${this.getIcon(notification.type)}</span>
        <span class="notification-message">${notification.message}</span>
        <button class="notification-close" onclick="notificationManager.remove(${notification.id})">
          ×
        </button>
      </div>
    `;

    this.container.appendChild(element);

    // Trigger animation
    setTimeout(() => {
      element.classList.add('show');
    }, 10);
  }

  remove(id) {
    const element = document.querySelector(`[data-id="${id}"]`);
    if (element) {
      element.classList.add('fade-out');
      setTimeout(() => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
      }, 300);
    }

    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  getIcon(type) {
    const icons = {
      success: '✓',
      error: '✗',
      warning: '⚠',
      info: 'ℹ'
    };
    return icons[type] || icons.info;
  }

  // Metodi di convenienza
  success(message, duration) {
    return this.show(message, 'success', duration);
  }

  error(message, duration) {
    return this.show(message, 'error', duration);
  }

  warning(message, duration) {
    return this.show(message, 'warning', duration);
  }

  info(message, duration) {
    return this.show(message, 'info', duration);
  }

  clear() {
    this.notifications.forEach(notification => {
      this.remove(notification.id);
    });
  }
}

// Crea un'istanza globale
const notificationManager = new NotificationManager();

// Esporta sia la classe che l'istanza
export { NotificationManager, notificationManager };
export default notificationManager;

// Rendi disponibile globalmente per uso in HTML
if (typeof window !== 'undefined') {
  window.notificationManager = notificationManager;
}