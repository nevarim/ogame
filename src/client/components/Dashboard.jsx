import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import BuildingCard from './dashboard/BuildingCard'
import TroopCard from './dashboard/TroopCard'
import TrainingQueue from './dashboard/TrainingQueue'
import Research from './dashboard/Research'
import MercenaryCard from './dashboard/MercenaryCard'
import MagicalBeastCard from './dashboard/MagicalBeastCard'
import CityManagement from './dashboard/CityManagement'
import MercenaryMarket from './mercenary/MercenaryMarket'
import AllianceManager from './alliance/AllianceManager'
import AllianceChat from './AllianceChat'
import PrivateMessages from './PrivateMessages'
import Leaderboards from './Leaderboards'
import UserProfile from './user/UserProfile'
import LoadingSpinner from './common/LoadingSpinner'
import NotificationCenter from './common/NotificationCenter'
import notificationManager from '../utils/notifications'
import { notificationService } from '../services/notificationService'
import { websocketService } from '../services/websocketService'
import ResourceService from '../services/resourceService'
import TroopService from '../services/troopService'
import MercenaryService from '../services/mercenaryService'
import { mercenaryRaces } from '../data/mercenaryTroops'
import './Dashboard.css'

const Dashboard = () => {
  const navigate = useNavigate()
  const [gameState, setGameState] = useState({
    resources: [],
    availableBuildings: [],
    playerBuildings: [],
    troops: [],
    availableTroops: [],
    research: [],
    magicalBeasts: [],
    availableMercenaries: [],
    playerMercenaries: []
  })

  const [activeSection, setActiveSection] = useState('buildings')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  // Verifica se l'utente è admin
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    setIsAdmin(user.is_admin || false)
  }, [])

    const handleGameUpdate = useCallback((newState) => {
    if (newState.resources && Array.isArray(newState.resources)) {
      setGameState(prevState => ({
        ...prevState,
        resources: newState.resources
      }));
    }
  }, []);

  const loadInitialResources = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await ResourceService.getPlayerResources();

      if (response.success && Array.isArray(response.data)) {
        handleGameUpdate({ resources: response.data });
      } else {
        setError(response.error || 'Errore nel caricamento delle risorse');
      }
    } catch (error) {
      setError('Errore di connessione al server');
      console.error('Errore nel caricamento delle risorse:', error);
    } finally {
      setLoading(false);
    }
  }, [handleGameUpdate]);

  const loadPlayerBuildings = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/buildings/player', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setGameState(prevState => ({
          ...prevState,
          buildings: data.data
        }));
      }
    } catch (error) {
      console.error('Errore nel caricamento degli edifici:', error);
    }
  }, []);

  const loadAvailableBuildings = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/buildings/available', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setGameState(prevState => ({
          ...prevState,
          availableBuildings: data.data
        }));
      }
    } catch (error) {
      console.error('Errore nel caricamento degli edifici disponibili:', error);
    }
  }, []);

  const loadAvailableTroops = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/troops/available', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setGameState(prevState => ({
          ...prevState,
          troops: data.data
        }));
      }
    } catch (error) {
      console.error('Errore nel caricamento delle truppe:', error);
    }
  }, []);

  const loadAvailableMagicalBeasts = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/magical-beasts/available', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setGameState(prevState => ({
          ...prevState,
          magicalBeasts: data.data
        }));
      }
    } catch (error) {
      console.error('Errore nel caricamento dei magical beasts:', error);
    }
  }, []);

  const loadAvailableMercenaries = useCallback(async () => {
    try {
      const response = await MercenaryService.getAvailableMercenaryTroops();
      if (response.success) {
        setGameState(prevState => ({
          ...prevState,
          availableMercenaries: response.data
        }));
      }
    } catch (error) {
      console.error('Errore nel caricamento dei mercenari:', error);
    }
  }, []);

  const loadPlayerMercenaries = useCallback(async () => {
    try {
      const response = await MercenaryService.getPlayerMercenaryTroops();
      if (response.success) {
        setGameState(prevState => ({
          ...prevState,
          playerMercenaries: response.data
        }));
      }
    } catch (error) {
      console.error('Errore nel caricamento dei mercenari del giocatore:', error);
    }
  }, []);

  useEffect(() => {
    // Caricamento iniziale dei dati
    loadInitialResources();
    loadPlayerBuildings();
    loadAvailableBuildings();
    loadAvailableTroops();
    loadAvailableMagicalBeasts();
    loadAvailableMercenaries();
    loadPlayerMercenaries();

    // Initialize notification services
    const initializeNotifications = async () => {
      try {
        // Connect to WebSocket server
        await websocketService.connect()
        
        // Initialize notification service
        await notificationService.initialize()
        
        console.log('Notification services initialized successfully')
      } catch (error) {
        console.error('Failed to initialize notification services:', error)
        notificationManager.error('Errore di connessione alle notifiche')
      }
    }
    
    initializeNotifications()

    // Cleanup on unmount
    return () => {
      websocketService.disconnect()
      notificationService.cleanup()
    }
  }, [loadInitialResources, loadPlayerBuildings, loadAvailableTroops, loadAvailableMagicalBeasts, loadAvailableMercenaries, loadPlayerMercenaries, handleGameUpdate])

  return (
    <div className="game-container">
      <header className="game-header medieval-theme">
        <div className="header-content">
          <h1>Regno Fantasy</h1>
          <div className="header-actions">
            <NotificationCenter />
          </div>
        </div>
        {loading ? (
          <div className="loading-message">Caricamento risorse in corso...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : (
          <div className="resources-bar">
            {Array.isArray(gameState.resources) && gameState.resources.length > 0 ? (
              gameState.resources.map(resource => (
                <div 
                  key={resource.id} 
                  className={`resource ${resource.resource.type}`}
                  data-tooltip={resource.resource.name}
                >
                  <span data-tooltip={resource.resource.name}>
                    <img 
                      src={`/images/resources/${resource.resource.imageUrl}`} 
                      alt={resource.resource.name} 
                      className="resource-icon"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/images/resources/unknown.svg';
                      }}
                      loading="lazy"
                    /> 
                    {Math.floor(resource.quantity)}
                  </span>
                </div>
              ))
            ) : (
              <div className="no-resources">Nessuna risorsa disponibile</div>
            )}
          </div>
        )}
      </header>
      
      <main className="game-content medieval-theme">
        <nav className="game-navigation">
          <button 
            className={`nav-button buildings ${activeSection === 'buildings' ? 'active' : ''}`}
            onClick={() => setActiveSection('buildings')}
          >
            Edifici
          </button>
          <button 
            className={`nav-button troops ${activeSection === 'troops' ? 'active' : ''}`}
            onClick={() => setActiveSection('troops')}
          >
            Truppe
          </button>
          <button 
            className={`nav-button research ${activeSection === 'research' ? 'active' : ''}`}
            onClick={() => setActiveSection('research')}
          >
            Ricerche
          </button>
          <button 
            className={`nav-button magical-beasts ${activeSection === 'magical-beasts' ? 'active' : ''}`}
            onClick={() => setActiveSection('magical-beasts')}
          >
            Creature Magiche
          </button>
          <button 
            className={`nav-button cities ${activeSection === 'cities' ? 'active' : ''}`}
            onClick={() => setActiveSection('cities')}
          >
            Città
          </button>
          <button 
            className={`nav-button market ${activeSection === 'market' ? 'active' : ''}`}
            onClick={() => setActiveSection('market')}
          >
            Mercato
          </button>
          <button 
            className={`nav-button alliances ${activeSection === 'alliances' ? 'active' : ''}`}
            onClick={() => setActiveSection('alliances')}
          >
            Alleanze
          </button>
          <button 
            className={`nav-button alliance-chat ${activeSection === 'alliance-chat' ? 'active' : ''}`}
            onClick={() => setActiveSection('alliance-chat')}
          >
            Chat Alleanza
          </button>
          <button 
            className={`nav-button private-messages ${activeSection === 'private-messages' ? 'active' : ''}`}
            onClick={() => setActiveSection('private-messages')}
          >
            💬 Messaggi Privati
          </button>
          <button 
            className={`nav-button leaderboards ${activeSection === 'leaderboards' ? 'active' : ''}`}
            onClick={() => setActiveSection('leaderboards')}
          >
            🏆 Classifiche
          </button>
          <button 
            className={`nav-button profile ${activeSection === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveSection('profile')}
          >
            👤 Profilo
          </button>
          {isAdmin && (
            <button 
              className="nav-button admin"
              onClick={() => navigate('/admin')}
              title="Pannello di Amministrazione"
            >
              🛡️ Admin
            </button>
          )}
        </nav>

        {activeSection === 'buildings' && (
          <section className="buildings-section">
            <h2>Edifici Disponibili</h2>
            <div className="buildings-grid">
              {gameState.availableBuildings.length > 0 ? (
                gameState.availableBuildings.map(building => (
                  <BuildingCard key={building.id} building={building} />
                ))
              ) : (
                <div className="no-buildings">Nessun edificio disponibile per la tua razza</div>
              )}
            </div>
          </section>
        )}
        
        {activeSection === 'troops' && (
          <section className="troops-section">
            <h2>Truppe del Regno</h2>
            
            <TrainingQueue />
            
            <div className="troops-grid">
              {gameState.troops.map(troop => (
                <TroopCard 
                  key={troop.id} 
                  troop={troop} 
                  onTrainingUpdate={() => {
                    loadAvailableTroops();
                    handleGameUpdate();
                  }}
                />
              ))}
            </div>
          </section>
        )}

        {activeSection === 'research' && (
          <Research />
        )}

        {activeSection === 'magical-beasts' && (
          <section className="magical-beasts-section">
            <h2>Creature Magiche del Regno</h2>
            <div className="magical-beasts-grid">
              {gameState.magicalBeasts.map(beast => (
                <MagicalBeastCard key={beast.id} magicalBeast={beast} />
              ))}
            </div>
          </section>
        )}

        {activeSection === 'cities' && (
          <section className="cities-section fade-in">
            <CityManagement />
          </section>
        )}

        {activeSection === 'market' && (
          <section className="market-section fade-in">
            <MercenaryMarket 
              availableMercenaries={gameState.availableMercenaries}
              playerMercenaries={gameState.playerMercenaries}
              onRecruitmentUpdate={() => {
                loadAvailableMercenaries();
                loadPlayerMercenaries();
                notificationManager.success('Mercenari aggiornati con successo!');
              }}
            />
          </section>
        )}

        {activeSection === 'alliances' && (
          <section className="alliances-section fade-in">
            <AllianceManager />
          </section>
        )}

        {activeSection === 'alliance-chat' && (
          <section className="alliance-chat-section fade-in">
            <AllianceChat 
              allianceId={JSON.parse(localStorage.getItem('user') || '{}').alliance_id}
              playerId={JSON.parse(localStorage.getItem('user') || '{}').id}
            />
          </section>
        )}

        {activeSection === 'private-messages' && (
          <section className="private-messages-section fade-in">
            <PrivateMessages 
              playerId={JSON.parse(localStorage.getItem('user') || '{}').id}
            />
          </section>
        )}

        {activeSection === 'leaderboards' && (
          <section className="leaderboards-section fade-in">
            <Leaderboards />
          </section>
        )}

        {activeSection === 'profile' && (
          <section className="profile-section fade-in">
            <UserProfile />
          </section>
        )}

        {loading && (
          <LoadingSpinner 
            overlay={true} 
            text="Caricamento dashboard..." 
            type="orbit"
          />
        )}
      </main>
    </div>
  )
}

export default Dashboard