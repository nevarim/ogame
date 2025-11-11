import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../common/LoadingSpinner';
import Modal from '../common/Modal';
import notificationManager from '../../utils/notifications';
import './UserProfile.css';

const UserProfile = () => {
  const [userProfile, setUserProfile] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [gameHistory, setGameHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editForm, setEditForm] = useState({
    username: '',
    email: '',
    race_id: ''
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const tabs = [
    { id: 'profile', label: 'Profilo', icon: '👤' },
    { id: 'stats', label: 'Statistiche', icon: '📊' },
    { id: 'achievements', label: 'Obiettivi', icon: '🏆' },
    { id: 'history', label: 'Cronologia', icon: '📜' },
    { id: 'settings', label: 'Impostazioni', icon: '⚙️' }
  ];

  const races = [
    { id: 1, name: 'Umani', description: 'Versatili e adattabili' },
    { id: 2, name: 'Elfi', description: 'Magici e saggi' },
    { id: 3, name: 'Nani', description: 'Forti e resistenti' },
    { id: 4, name: 'Orchi', description: 'Aggressivi e potenti' }
  ];

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Carica profilo utente
      const profileResponse = await fetch('/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        setUserProfile(profileData.user);
        setEditForm({
          username: profileData.user.username || '',
          email: profileData.user.email || '',
          race_id: profileData.user.race_id || ''
        });
      }
      
      // Carica statistiche
      const statsResponse = await fetch('/api/user/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setUserStats(statsData.stats);
      }
      
      // Carica achievements
      const achievementsResponse = await fetch('/api/user/achievements', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (achievementsResponse.ok) {
        const achievementsData = await achievementsResponse.json();
        setAchievements(achievementsData.achievements || []);
      }
      
      // Carica cronologia
      const historyResponse = await fetch('/api/user/history', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (historyResponse.ok) {
        const historyData = await historyResponse.json();
        setGameHistory(historyData.history || []);
      }
      
    } catch (error) {
      console.error('Errore nel caricamento dati utente:', error);
      notificationManager.error('Errore nel caricamento del profilo');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editForm)
      });
      
      if (response.ok) {
        notificationManager.success('Profilo aggiornato con successo');
        setShowEditModal(false);
        await loadUserData();
      } else {
        const errorData = await response.json();
        notificationManager.error(errorData.message || 'Errore nell\'aggiornamento del profilo');
      }
    } catch (error) {
      notificationManager.error('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      notificationManager.error('Le password non coincidono');
      return;
    }
    
    if (passwordForm.newPassword.length < 6) {
      notificationManager.error('La password deve essere di almeno 6 caratteri');
      return;
    }
    
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/change-password', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });
      
      if (response.ok) {
        notificationManager.success('Password cambiata con successo');
        setShowPasswordModal(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        const errorData = await response.json();
        notificationManager.error(errorData.message || 'Errore nel cambio password');
      }
    } catch (error) {
      notificationManager.error('Errore di connessione');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('it-IT');
  };

  const getRaceName = (raceId) => {
    const race = races.find(r => r.id === raceId);
    return race ? race.name : 'Non selezionata';
  };

  const getExperienceProgress = () => {
    if (!userProfile) return 0;
    const currentLevel = userProfile.level || 1;
    const currentExp = userProfile.experience_points || 0;
    const expForCurrentLevel = (currentLevel - 1) * 1000;
    const expForNextLevel = currentLevel * 1000;
    const progress = ((currentExp - expForCurrentLevel) / (expForNextLevel - expForCurrentLevel)) * 100;
    return Math.max(0, Math.min(100, progress));
  };

  const renderProfileTab = () => (
    <div className="profile-tab">
      <div className="profile-header">
        <div className="profile-avatar">
          <div className="avatar-circle">
            {userProfile?.username?.charAt(0).toUpperCase() || '?'}
          </div>
          <div className="level-badge">
            Lv. {userProfile?.level || 1}
          </div>
        </div>
        
        <div className="profile-info">
          <h2>{userProfile?.username || 'Utente'}</h2>
          <p className="profile-email">{userProfile?.email}</p>
          <p className="profile-race">Razza: {getRaceName(userProfile?.race_id)}</p>
          <p className="profile-joined">Registrato: {formatDate(userProfile?.created_at)}</p>
        </div>
        
        <div className="profile-actions">
          <button 
            onClick={() => setShowEditModal(true)}
            className="btn btn-primary"
          >
            ✏️ Modifica Profilo
          </button>
        </div>
      </div>
      
      <div className="experience-section">
        <h3>Esperienza</h3>
        <div className="exp-bar-container">
          <div className="exp-bar">
            <div 
              className="exp-fill" 
              style={{ width: `${getExperienceProgress()}%` }}
            ></div>
          </div>
          <div className="exp-text">
            {userProfile?.experience_points || 0} XP
          </div>
        </div>
        <p className="exp-info">
          Livello {userProfile?.level || 1} • 
          {Math.max(0, (userProfile?.level || 1) * 1000 - (userProfile?.experience_points || 0))} XP al prossimo livello
        </p>
      </div>
    </div>
  );

  const renderStatsTab = () => (
    <div className="stats-tab">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🏙️</div>
          <div className="stat-content">
            <h4>Città</h4>
            <p className="stat-value">{userStats?.cities_count || 0}</p>
            <p className="stat-desc">Città possedute</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h4>Popolazione</h4>
            <p className="stat-value">{userStats?.total_population || 0}</p>
            <p className="stat-desc">Popolazione totale</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">⚔️</div>
          <div className="stat-content">
            <h4>Truppe</h4>
            <p className="stat-value">{userStats?.total_troops || 0}</p>
            <p className="stat-desc">Truppe totali</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h4>Oro</h4>
            <p className="stat-value">{userStats?.total_gold || 0}</p>
            <p className="stat-desc">Oro posseduto</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <h4>Vittorie</h4>
            <p className="stat-value">{userStats?.battles_won || 0}</p>
            <p className="stat-desc">Battaglie vinte</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">💀</div>
          <div className="stat-content">
            <h4>Sconfitte</h4>
            <p className="stat-value">{userStats?.battles_lost || 0}</p>
            <p className="stat-desc">Battaglie perse</p>
          </div>
        </div>
      </div>
      
      <div className="detailed-stats">
        <h3>Statistiche Dettagliate</h3>
        <div className="stats-table">
          <div className="stat-row">
            <span>Tempo di gioco totale:</span>
            <span>{userStats?.total_playtime || '0h 0m'}</span>
          </div>
          <div className="stat-row">
            <span>Ultimo accesso:</span>
            <span>{formatDate(userStats?.last_login || userProfile?.updated_at)}</span>
          </div>
          <div className="stat-row">
            <span>Edifici costruiti:</span>
            <span>{userStats?.buildings_built || 0}</span>
          </div>
          <div className="stat-row">
            <span>Mercenari reclutati:</span>
            <span>{userStats?.mercenaries_recruited || 0}</span>
          </div>
          <div className="stat-row">
            <span>Commerci effettuati:</span>
            <span>{userStats?.trades_completed || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAchievementsTab = () => (
    <div className="achievements-tab">
      <div className="achievements-summary">
        <h3>Obiettivi Raggiunti</h3>
        <p>{achievements.filter(a => a.unlocked).length} di {achievements.length} obiettivi completati</p>
      </div>
      
      <div className="achievements-grid">
        {achievements.map(achievement => (
          <div 
            key={achievement.id} 
            className={`achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`}
          >
            <div className="achievement-icon">
              {achievement.unlocked ? achievement.icon : '🔒'}
            </div>
            <div className="achievement-content">
              <h4>{achievement.name}</h4>
              <p>{achievement.description}</p>
              {achievement.unlocked && (
                <p className="achievement-date">
                  Sbloccato: {formatDate(achievement.unlocked_at)}
                </p>
              )}
              {!achievement.unlocked && achievement.progress && (
                <div className="achievement-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
                    ></div>
                  </div>
                  <span>{achievement.progress} / {achievement.target}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderHistoryTab = () => (
    <div className="history-tab">
      <h3>Cronologia Attività</h3>
      <div className="history-list">
        {gameHistory.length === 0 ? (
          <div className="no-history">
            <p>Nessuna attività registrata.</p>
          </div>
        ) : (
          gameHistory.map((entry, index) => (
            <div key={index} className="history-entry">
              <div className="history-icon">
                {entry.type === 'battle' && '⚔️'}
                {entry.type === 'building' && '🏗️'}
                {entry.type === 'trade' && '💰'}
                {entry.type === 'achievement' && '🏆'}
                {entry.type === 'login' && '🔑'}
              </div>
              <div className="history-content">
                <p className="history-action">{entry.description}</p>
                <p className="history-date">{formatDate(entry.created_at)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="settings-tab">
      <div className="settings-section">
        <h3>Sicurezza Account</h3>
        <div className="setting-item">
          <div className="setting-info">
            <h4>Password</h4>
            <p>Cambia la password del tuo account</p>
          </div>
          <button 
            onClick={() => setShowPasswordModal(true)}
            className="btn btn-secondary"
          >
            Cambia Password
          </button>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Preferenze</h3>
        <div className="setting-item">
          <div className="setting-info">
            <h4>Notifiche</h4>
            <p>Gestisci le notifiche del gioco</p>
          </div>
          <label className="toggle-switch">
            <input type="checkbox" defaultChecked />
            <span className="toggle-slider"></span>
          </label>
        </div>
        
        <div className="setting-item">
          <div className="setting-info">
            <h4>Suoni</h4>
            <p>Abilita/disabilita i suoni del gioco</p>
          </div>
          <label className="toggle-switch">
            <input type="checkbox" defaultChecked />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>
      
      <div className="settings-section danger-zone">
        <h3>Zona Pericolosa</h3>
        <div className="setting-item">
          <div className="setting-info">
            <h4>Elimina Account</h4>
            <p>Elimina permanentemente il tuo account e tutti i dati</p>
          </div>
          <button className="btn btn-danger">
            Elimina Account
          </button>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile': return renderProfileTab();
      case 'stats': return renderStatsTab();
      case 'achievements': return renderAchievementsTab();
      case 'history': return renderHistoryTab();
      case 'settings': return renderSettingsTab();
      default: return renderProfileTab();
    }
  };

  if (loading && !userProfile) {
    return (
      <div className="user-profile">
        <LoadingSpinner 
          text="Caricamento profilo..." 
          type="orbit" 
        />
      </div>
    );
  }

  return (
    <div className="user-profile">
      <div className="profile-container">
        <div className="profile-sidebar">
          <nav className="profile-nav">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              >
                <span className="nav-icon">{tab.icon}</span>
                <span className="nav-label">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
        
        <div className="profile-content">
          {renderTabContent()}
        </div>
      </div>

      {/* Modal modifica profilo */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Modifica Profilo"
        size="medium"
      >
        <form onSubmit={handleUpdateProfile} className="edit-form">
          <div className="form-group">
            <label>Username:</label>
            <input
              type="text"
              value={editForm.username}
              onChange={(e) => setEditForm({...editForm, username: e.target.value})}
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({...editForm, email: e.target.value})}
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label>Razza:</label>
            <select
              value={editForm.race_id}
              onChange={(e) => setEditForm({...editForm, race_id: e.target.value})}
              className="form-select"
            >
              <option value="">Seleziona una razza</option>
              {races.map(race => (
                <option key={race.id} value={race.id}>
                  {race.name} - {race.description}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-actions">
            <button type="button" onClick={() => setShowEditModal(false)} className="btn btn-secondary">
              Annulla
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : 'Salva'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal cambio password */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="Cambia Password"
        size="medium"
      >
        <form onSubmit={handleChangePassword} className="password-form">
          <div className="form-group">
            <label>Password Attuale:</label>
            <input
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
              required
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label>Nuova Password:</label>
            <input
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
              required
              minLength={6}
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label>Conferma Nuova Password:</label>
            <input
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
              required
              minLength={6}
              className="form-input"
            />
          </div>
          
          <div className="form-actions">
            <button type="button" onClick={() => setShowPasswordModal(false)} className="btn btn-secondary">
              Annulla
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Cambiando...' : 'Cambia Password'}
            </button>
          </div>
        </form>
      </Modal>

      {loading && (
        <LoadingSpinner
          overlay={true}
          text="Elaborazione..."
          type="orbit"
        />
      )}
    </div>
  );
};

export default UserProfile;