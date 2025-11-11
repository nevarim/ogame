import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import GameStats from './GameStats';
import PlayerManagement from './PlayerManagement';
import GameConfig from './GameConfig';
import ImageGeneration from './ImageGeneration';
import CreatureGallery from './CreatureGallery';
import UserManagement from './UserManagement';
import SystemLogs from './SystemLogs';
import LoadingSpinner from '../common/LoadingSpinner';
import notificationManager from '../../utils/notifications';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.is_admin) {
      setIsAdmin(true);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="admin-loading">Caricamento...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="admin-unauthorized">
        <h2>Accesso Negato</h2>
        <p>Non hai i permessi per accedere al pannello di amministrazione.</p>
      </div>
    );
  }

  const tabs = [
    { id: 'stats', label: 'Statistiche', icon: '📊' },
    { id: 'players', label: 'Giocatori', icon: '👥' },
    { id: 'users', label: 'Gestione Utenti', icon: '👤' },
    { id: 'logs', label: 'Log Sistema', icon: '📋' },
    { id: 'config', label: 'Configurazione', icon: '⚙️' },
    { id: 'images', label: 'Generazione Immagini', icon: '🎨' },
    { id: 'gallery', label: 'Galleria Creature', icon: '🖼️' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'stats':
        return <GameStats />;
      case 'players':
        return <PlayerManagement />;
      case 'users':
        return <UserManagement />;
      case 'logs':
        return <SystemLogs />;
      case 'config':
        return <GameConfig />;
      case 'images':
        return <ImageGeneration />;
      case 'gallery':
        return <CreatureGallery />;
      default:
        return <GameStats />;
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>🛡️ Pannello di Amministrazione</h1>
        <p>Gestisci il gioco e le sue configurazioni</p>
      </div>

      <div className="admin-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="admin-content">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default AdminPanel;