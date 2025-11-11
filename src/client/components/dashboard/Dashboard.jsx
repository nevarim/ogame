import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [playerData, setPlayerData] = useState({
    resources: [],
    buildings: [],
    troops: [],
    researches: []
  });

  const [resourcesMetadata, setResourcesMetadata] = useState({
    icons: {},
    colors: {},
    names: {}
  });

  const fetchResourcesMetadata = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/resources/metadata', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const metadata = await response.json();
        setResourcesMetadata(metadata);
      }
    } catch (error) {
      console.error('Errore nel caricamento dei metadati delle risorse:', error);
    }
  };

  useEffect(() => {
    fetchResourcesMetadata();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    let lastUpdate = Date.now();
    const updateInterval = 30000; // 30 secondi

    const fetchPlayerData = async () => {
      try {
        const now = Date.now();
        if (now - lastUpdate < updateInterval) {
          return;
        }
        lastUpdate = now;

        const response = await fetch('/api/resources/player', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const result = await response.json();
          if (result.success && Array.isArray(result.data)) {
            setPlayerData(prevState => ({
              ...prevState,
              resources: result.data
            }));
          }
        }
      } catch (error) {
        console.error('Errore nel caricamento dei dati:', error);
      }
    };

    fetchPlayerData();
    const interval = setInterval(fetchPlayerData, updateInterval);
    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <div className="game-container">
      <div className="medieval-theme">
        <header className="game-header">
          <h1>REGNO FANTASY</h1>
          <div className="game-navigation">
            <button
              onClick={() => navigate('/market')}
              className="nav-button market-button"
            >
              🏪 Mercato
            </button>
            <button
              onClick={() => navigate('/territories')}
              className="nav-button territories-button"
            >
              🗺️ Territori
            </button>
            <button
              onClick={() => {
                localStorage.removeItem('token');
                navigate('/login');
              }}
              className="nav-button"
            >
              Esci dal Regno
            </button>
          </div>
        </header>

      <div className="resources-bar">
        {playerData.resources.map((resourceData) => {
          const resource = resourceData.resource;
          const color = resourcesMetadata.colors[resource.type] || '#808080';
          
          return (
            <div 
              key={resourceData.id} 
              className={`resource ${resource.type}`} 
              data-tooltip={resource.description}
              style={{
                borderColor: color,
                background: `linear-gradient(135deg, var(--card-background), ${color}40)`
              }}
            >
              <span>
                <img 
                  src={resource.imageUrl || '/images/resources/default-resource.svg'} 
                  alt={resource.name} 
                  className="resource-icon"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/resources/default-resource.svg';
                  }}
                  loading="lazy"
                />
                {resource.name}: {new Intl.NumberFormat('it-IT').format(Math.floor(resourceData.quantity))}
                <br />
                <small>Produzione: {resourceData.production}/h</small>
              </span>
            </div>
          );
        })}
      </div>

      <main className="game-content">
        <section className="buildings-section medieval-theme">
          <h2>Edifici del Regno</h2>
          <div className="grid-container">
            {playerData.buildings.map(building => (
              <div key={building.id} className="grid-item building-card">
                <img src={`/assets/buildings/${building.code}.svg`} alt={building.name} />
                <h3>{building.name}</h3>
                <p>Livello: {building.level}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="troops-section medieval-theme">
          <h2>Legioni: 415Pietra 515Oro 265Cristalli Magici 515</h2>
          <div className="grid-container">
            {playerData.troops.map(troop => (
              <div key={troop.id} className="grid-item troop-card">
                <img src={`/assets/troops/${troop.code}.svg`} alt={troop.name} />
                <h3>{troop.name}</h3>
                <p>Quantità: {troop.quantity}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="research-section medieval-theme">
          <h2>Arti Arcane</h2>
          <div className="grid-container">
            {playerData.researches.map(research => (
              <div key={research.id} className="grid-item research-card">
                <img src={`/assets/researches/${research.code}.svg`} alt={research.name} />
                <h3>{research.name}</h3>
                <p>Livello: {research.level}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
      </div>
    );
};

export default Dashboard;