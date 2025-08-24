import React, { useState, useEffect, useCallback } from 'react'
import BuildingCard from './dashboard/BuildingCard'
import TroopCard from './dashboard/TroopCard'
import ResearchCard from './dashboard/ResearchCard'
import MercenaryCard from './dashboard/MercenaryCard'
import ResourceService from '../services/resourceService'
import { mercenaryRaces } from '../data/mercenaryTroops'
import './Dashboard.css'

const Dashboard = () => {
  const [gameState, setGameState] = useState({
    resources: [],
    buildings: [],
    troops: [],
    research: []
  })

  const [activeSection, setActiveSection] = useState('buildings')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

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

  useEffect(() => {
    // Caricamento iniziale delle risorse
    loadInitialResources();

    // Disabilitato temporaneamente l'aggiornamento automatico e gli eventi socket.io
    // per testare solo il caricamento iniziale
    /*
    socket.on('connect', () => {
      console.log('Connesso al server di gioco');
      loadInitialResources();
    });

    socket.on('disconnect', (reason) => {
      console.log('Disconnesso dal server:', reason);
      if (reason === 'io server disconnect') {
        socket.connect();
      }
    });

    socket.on('gameUpdate', handleGameUpdate);

    // Aggiornamento periodico delle risorse
    const updateInterval = setInterval(async () => {
      try {
        const response = await ResourceService.updateResources();
        if (response.success && Array.isArray(response.data)) {
          handleGameUpdate({ resources: response.data });
        }
      } catch (error) {
        console.error('Errore nell\'aggiornamento delle risorse:', error);
      }
    }, UPDATE_INTERVAL);

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('gameUpdate', handleGameUpdate);
      clearInterval(updateInterval);
    };
    */
  }, [loadInitialResources, handleGameUpdate])

  return (
    <div className="game-container">
      <header className="game-header medieval-theme">
        <h1>Regno Fantasy</h1>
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
            className={`nav-button market ${activeSection === 'market' ? 'active' : ''}`}
            onClick={() => setActiveSection('market')}
          >
            Mercato
          </button>
        </nav>

        {activeSection === 'buildings' && (
          <section className="buildings-section">
            <h2>Edifici del Regno</h2>
            <div className="buildings-grid">
              {gameState.buildings.map(building => (
                <BuildingCard key={building.id} building={building} />
              ))}
            </div>
          </section>
        )}
        
        {activeSection === 'troops' && (
          <section className="troops-section">
            <h2>Truppe del Regno</h2>
            <div className="troops-grid">
              {gameState.troops.map(troop => (
                <TroopCard key={troop.id} troop={troop} />
              ))}
            </div>
          </section>
        )}

        {activeSection === 'research' && (
          <section className="research-section">
            <h2>Ricerche Arcane</h2>
            <div className="research-grid">
              {gameState.research.map(research => (
                <ResearchCard key={research.id} research={research} />
              ))}
            </div>
          </section>
        )}

        {activeSection === 'market' && (
          <section className="market-section">
            <h2>Mercato del Regno - Truppe Mercenarie</h2>
            <div className="market-content">
              {Object.entries(mercenaryRaces).map(([raceId, race]) => (
                <div key={raceId} className="mercenary-race-section">
                  <h3 className="race-title">
                    {race.icon} {race.name}
                  </h3>
                  <p className="race-description">{race.description}</p>
                  <div className="mercenary-troops-grid">
                    {race.troops.map(troop => (
                      <MercenaryCard 
                        key={troop.id} 
                        mercenary={troop} 
                        race={race}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default Dashboard